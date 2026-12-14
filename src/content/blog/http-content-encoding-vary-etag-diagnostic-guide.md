---
title: '同一 URL 为什么只有部分客户端打不开？排查 HTTP 压缩与缓存变体'
description: '用 identity 和 gzip 的 GET 对照检查 Content-Encoding、Vary 与 ETag，验证 CDN 是否把压缩表示交付给了正确的客户端。'
pubDate: 2026-12-14
category: 'selfhost'
tags:
  - 'HTTP 缓存'
  - 'Content-Encoding'
  - 'CDN'
keyTakeaways:
  - '同一 URL 可能按 Accept-Encoding 返回不同表示，应分别记录响应头和实际下载字节。'
  - '缓存选择看 Vary，版本验证看 ETag，判断业务内容则要比较解码后的正文。'
  - '修改压缩或缓存规则后，先预览，再用冷、热缓存对照验收，最后复测已受影响的 URL。'
---

站点更新后，桌面浏览器可以打开网页，某个集成客户端却在读取相同地址时报告解压失败。维护者清浏览器缓存后没能复现，也没有发现源站报错。此时可以先固定 URL、HTTP 方法和请求路径，只改变客户端接受的内容编码，观察每种请求最终拿到什么。

这个方法尤其适合公开的 HTML、JSON 或下载索引。以[机场推荐](/airports/)这样的静态目录为例，两个客户端可以拿到不同的压缩字节，但解码后应该看到同一版目录。为了让比较成立，先选公开、无登录、无个性化的资源，并尽量在同一发布版本内完成两次请求。

## 一、把协商、缓存匹配和版本验证分开

| 字段 | 观察点 | 常见误读 |
| --- | --- | --- |
| `Accept-Encoding` | 客户端声明可以接受哪些内容编码 | 客户端声明接受 gzip，服务端仍可选择不压缩 |
| `Content-Encoding` | 响应正文实际用了什么内容编码 | 响应为 gzip 时，文件里保存的未必是可直接阅读的正文 |
| `Vary: Accept-Encoding` | HTTP 缓存复用响应时，需要考虑这个请求头 | 看到 `Vary` 仍应验证 CDN 的实际缓存键和边缘策略 |
| `ETag` | 响应表示的验证器 | 两份解码后内容相同，不代表不同编码应共享同一个强标签 |

当服务同一时刻对同一 URL 交付 gzip 和未压缩的表示时，这两种表示的字节通常不同。按 HTTP 语义，强 `ETag` 应能区分这些表示。若同时拿到一个相同的强标签，应回查验证器在压缩前还是压缩后生成，或由哪一层改写。弱标签可以表达适当的语义等价，无法用于需要强验证器的 `If-Range` 场景。 [RFC 9110 §8.8.3](https://www.rfc-editor.org/rfc/rfc9110.html#section-8.8.3) · [RFC 9111 §4.1](https://www.rfc-editor.org/rfc/rfc9111.html#section-4.1)

## 二、对同一资源保存两组 GET

把示例地址替换为自己的可测试资源。用 `-D` 把响应头单独保存，用 `-o` 保存正文。这里手工发送 `Accept-Encoding`，并省去 `--compressed`，便于保留服务器返回的内容编码字节。Windows PowerShell 中可使用 `curl.exe`。若收到重定向，先核对 `Location`，然后对最终地址重新执行两次。 [curl 命令手册](https://curl.se/docs/manpage.html)

```bash
curl -fsS --max-time 15 -H 'Accept-Encoding: identity' -D identity.headers -o identity.body https://example.com/assets/catalog.json
curl -fsS --max-time 15 -H 'Accept-Encoding: gzip' -D gzip.headers -o gzip.body https://example.com/assets/catalog.json
```

读完两份响应头后再决定是否解码。若第一份未声明内容编码，第二份明确返回 `Content-Encoding: gzip`，可用下列命令检查第二份能否解压，随后比较解码结果。以下命令适用于带 gzip 和 cmp 的 shell。若第二份也未压缩，可以直接比较原始正文。若响应头声明了其他编码，先使用相应的解码器。

```bash
gzip -t gzip.body && gzip -dc gzip.body > gzip.decoded
cmp identity.body gzip.decoded
```

`cmp` 无输出且退出码为 0，表示这两份解码后的文件字节一致。这还不足以验证缓存命中路径，需要按下一节复测。若内容不同，先比较两份正文的构建标记。不同请求可能跨过一次发布，也可能命中了不同业务内容。对于带动态时间戳、用户配置或随机字段的资源，应改用公开静态文件做基线。

## 三、用结果缩小故障范围

- **请求 gzip，响应也声明 gzip，但本地无法解压。** 检查源站、反代和 CDN 是否各自处理了压缩。先查哪个环节输出了与响应头不一致的字节，或返回了不完整正文。
- **identity 请求拿到了 gzip 正文。** 先确认实际出站请求头和最终响应头，再核对按编码选择表示的机制。若只有边缘缓存命中时复现，重点对照边缘规则、缓存键和 `Vary`。
- **两份都能解码，但静态内容的版本不同。** 检查各表示是否分别落入不同的缓存生命周期，比较 `Age`、缓存状态、正文版本与 `ETag`。这些字段要结合起来读。缓存状态为 HIT 只能说明该响应由相应缓存提供。
- **普通 GET 正常，只有条件 GET 或续传出问题。** 先用相同编码取得当前验证器，再复测相同变体的条件请求。收到 `304` 时，应查看客户端实际复用了哪份旧正文。续传涉及偏移和强验证器，参看[断点续传与 If-Range](/blog/http-range-if-range-resume-download-guide/)。

## 四、发布时验证冷缓存和热缓存

先在独立的预览环境准备两份内容固定的测试资源。对第一份先取 identity、再取 gzip。对第二份反过来。每种编码都再访问一次，用缓存状态确认是否覆盖了预期的热缓存场景。每次都记录状态码、实际编码、验证器和解码后正文。若测试环境没有提供缓存命中，则只确认交付与协商，再在生产按既有发布流程复核真实命中。

确认来源后只调整必要的那一层。修正边缘配置后，可按影响范围清理原有缓存，再用原来的正式 URL 检查。**可验收的结果是：两类客户端收到可解码的正文、都能得到预期版本，缓存预热顺序不会改变结果。** 若所有编码都一致地拿到旧版本，则继续查[部署版本与旧 HTML 缓存](/blog/cloudflare-stale-html-cache-revalidation-guide/)，把排查重点转回发布版本和缓存新鲜度。
