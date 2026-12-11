---
title: '改了 DNS 还有人访问旧站？域名切换、TTL 与回滚实战'
description: '按权威 DNS、递归缓存、IPv4/IPv6 与 HTTPS 四层验证域名切换，解释降低 TTL 的时机、负缓存和新旧站并行策略。'
pubDate: 2026-12-11
category: 'network'
tags:
  - 'DNS'
  - 'TTL'
  - '静态部署'
series: 'dns-and-privacy'
seriesOrder: 6
keyTakeaways:
  - '迁移前提前降低旧记录 TTL，并等待原 TTL 的缓存窗口过去。'
  - '分别核对权威应答、递归应答、IPv4/IPv6 和实际 HTTPS 正文。'
  - 'DNS 回滚仍然受缓存影响。保留旧服务与基线记录，直到主要访问路径已验证。'
---

切换一个博客的访问地址后，维护者已经看到新站，另一台设备却继续请求旧服务器。有人因此重新签证书，有人连续更改 DNS，使故障时间线越来越难读。实际排查可以将证据分四层记录。权威 DNS 是否已发布新记录，递归解析器还剩多少旧缓存，浏览器实际走 IPv4 还是 IPv6，以及连上目标之后拿到哪个发布版本。

## 一、迁移前先读旧记录的 TTL

TTL 是 DNS 资源记录可被缓存的时间，通常以秒表示。假设原 `A` 记录 TTL 为 `86400`，即 24 小时。你在周一 10:00 把它降到 300 秒，刚刚缓存旧应答的解析器仍可能按原先的 24 小时窗口处理。计划周二 10:00 或更晚再切地址，才给此前生成的缓存留足时间。服务商可能使用固定 TTL，递归解析器也可能施加自己的缓存策略，因此这个计算适合规划和确定观察窗口。 [RFC 1035 资源记录格式及 TTL](https://www.rfc-editor.org/rfc/rfc1035.html#section-3.2.1)

切换前把旧 `A`、`AAAA`、`CNAME` 和 TTL 写入发布记录，并标记哪些是 DNS 服务面板直接配置，哪些由 CDN 或托管平台生成。如果实际工作是更换权威服务商，还需要确认父区委派、相应的 NS，以及使用 DNSSEC 时父区的 DS 记录。改站点的 `A` 记录和改父区委派是两次不同范围的变更，初次迁移时尽量分别安排验证窗口。

新机器应在切流量前完成 HTTPS 证书、站点路由、内容和外部依赖检查。写入型服务还应明确迁移时哪些端点接受写操作，以免一部分用户向旧站提交数据。举例来说，为[机场推荐](/airports/)更换托管环境时，可以提前验证首页、推荐页、一个品牌详情和该页的关键图片，保存成功响应与版本号作为切流量的基线。

## 二、权威、递归和 HTTPS 分开测

以下以 `example.com` 下的 `blog.example.com` 为文档示例。`ns1.example.net` 需替换为已核对的权威服务器。首先逐台读取可用的权威服务器，再通过实际设备所用解析器和一个公共递归解析器作对照。`+norecurse` 有助于避免向权威服务器请求递归处理，仍需要查看响应中的 `aa` 标志和应答内容。 [ISC dig 使用说明](https://bind9.readthedocs.io/en/stable/manpages.html#dig-dns-lookup-utility)

```bash
dig blog.example.com A @ns1.example.net +norecurse +noall +comments +answer +authority
dig blog.example.com AAAA @ns1.example.net +norecurse +noall +comments +answer +authority
dig blog.example.com A +noall +comments +answer +authority
dig blog.example.com A @1.1.1.1 +noall +comments +answer +authority
```

Windows 可以用 `Resolve-DnsName -Name blog.example.com -Type A -Server ns1.example.net -DnsOnly -NoRecursion` 查看一条权威查询，再省略 `-Server` 和 `-NoRecursion` 检查设备配置的 DNS。浏览器可能使用自己的 DoH，代理客户端也可能另走一个解析路径。如果终端查到新地址而浏览器仍访问旧站，应从出现问题的客户端检查实际连接目标。 [Microsoft Resolve-DnsName](https://learn.microsoft.com/en-us/powershell/module/dnsclient/resolve-dnsname)

| 观察 | 可以优先判断什么 | 下一步 |
| :--- | :--- | :--- |
| 两台权威服务器各报一个地址 | 权威层发布、同步或配置仍有差异 | 检查区域配置、权威应答和 SOA 序列信息 |
| 所有权威返回新地址，某递归解析器仍返回旧地址 | 该解析路径仍见旧答案 | 记录 TTL 和时刻，等到预计缓存窗口后再复查 |
| 递归回答有新 `A`，旧 `AAAA` 仍存在 | 双栈访问可能选择不同服务器 | 单独校验 IPv4 和 IPv6 的 HTTPS 版本 |
| 解析一致，但正式网页版本错误 | 进入 HTTPS 和内容交付层排查 | 查看最终请求主机、证书、重定向和发布标记 |

对自己控制的直接 HTTPS 端点，如果已知正确的新地址，可用 `--resolve` 暂时指定目标 IP。这条命令保留访问域名及 TLS 校验，适合验证新服务器是否正确配置正式域名。文档 IP `192.0.2.20` 需要替换。站点依赖 CDN 前置时，直接访问源站可能只验证了回源通路，仍应通过正式域名核对 CDN 规则与真实内容。 [curl --resolve](https://curl.se/docs/manpage.html#--resolve)

```bash
curl -fsS --max-time 15 --resolve blog.example.com:443:192.0.2.20 https://blog.example.com/build-info.json
```

## 三、刚新增的记录为何还返回不存在

一个此前不存在的子域名可能已经被查询过。递归服务器可以缓存「域名不存在」的 `NXDOMAIN`，也可以缓存「域名存在但这个类型没有记录」的否定答案。此时权威服务器上新增了 `A` 后，已缓存的否定答案仍可能持续一段时间。否定缓存期限取决于相关 SOA 字段及实现策略，刚新增的 `A` 记录 TTL 不能改变已经缓存的否定答案。 [RFC 2308 否定应答与缓存](https://www.rfc-editor.org/rfc/rfc2308.html#section-5)

例子中，某递归服务器在 09:58 取得旧的否定答案，其有效期为 900 秒。10:00 添加子域名之后，同一递归路径可能到约 10:13 才重新查询。先向权威确认记录已经存在，再对照递归响应码和 SOA。遇到 `SERVFAIL`、解析超时或没有预期的委派时，可按[DNS 失败响应排查](/blog/dns-nxdomain-servfail-timeout-diagnostic-guide/)继续找原因。

## 四、用回滚时间线决定旧站何时下线

切换后保留新旧服务在线，按记录检查不同递归路径、IPv4、IPv6 和正式 HTTPS 版本。出现明确的异常时，将记录恢复到之前的目标，并沿着同一条验证路线确认。已缓存新地址的用户可能还需要等待，因此新机器也应尽量继续服务或提供可预测的恢复响应。服务切流完成后，再恢复正常 TTL，并只在确定剩余旧请求可接受时下线旧站。

可以在工单里保存这几项。变更前后记录、是否等待过旧 TTL、成功和失败的网络、浏览器所用地址族、正式 URL 的响应状态、确认恢复的时刻。对于纯 Pages 发布故障，DNS 通常保持原样，可优先比较[部署验收与回滚](/blog/cloudflare-pages-release-verification-rollback-runbook/)中的版本标记。将 DNS 和应用发布合在一个时间点时，更需要保存两条独立的变更记录。
