---
title: 'HTTP/3 与 QUIC 排错：为什么部分网站连接表现不同？'
description: '通过浏览器 Protocol 列和支持 HTTP/3 的 curl 确认实际请求协议，区分回退成功与 QUIC 建连成功，解释代理路径、UDP 与目标差异，并提供可回退的对照步骤。'
pubDate: 2026-12-02T21:50:00+08:00
category: 'network'
tags:
  - '网络架构'
  - '可观测性'
  - 'TUN模式'
  - '机场推荐'
series: 'network-troubleshooting'
seriesOrder: 7
featured: false
draft: false
toc: true
keyTakeaways:
  - 'HTTP/3 使用 QUIC，QUIC 基于 UDP；看到网页打开不代表当次请求使用了 HTTP/3。'
  - 'curl 的 --http3 允许回退，严格验证 HTTP/3 应检查工具能力并使用 --http3-only。'
  - '浏览器、显式 HTTP 代理与 TUN 请求可能采用不同路径，不能混为一个协议对照。'
  - '协议差异只是排错线索；先记录实际协商结果，不直接认定所有 UDP 被阻断或节点限速。'
---

同一个网站，有时很快，有时在首屏等待很久；换浏览器后又恢复正常。这可能涉及连接协议，也可能是缓存、解析、目标分发或应用设置不同。先确认实际请求使用了什么，再决定协议是否值得进一步调查。

本文介绍可复核的协议对照，不包含本站新采集的节点测评。如果需要比较线路，可结合 [机场推荐](/airports/) 选择候选方案，再对自己的目标与应用复测。节点名称里写着“支持 UDP”，不能代替一次实际 HTTP/3 请求的证据。

## 一、HTTP/2、HTTP/3 与 QUIC 分别是什么？

| 名称 | 本文讨论的连接方式 | 排错时容易混淆的地方 |
| :--- | :--- | :--- |
| HTTPS 上的 HTTP/2 | 通常通过 TCP 与 TLS 传输 HTTP 请求 | 不是看到 HTTPS 就一定用了 HTTP/2 |
| HTTP/3 | 把 HTTP 语义映射到 QUIC | 服务宣告支持，不等于每次实际使用 |
| QUIC | 基于 UDP 的安全传输协议，提供流等机制 | 不能因为底层是 UDP，就认为它不处理可靠传输 |

HTTP/3 的协议定义见 [RFC 9114](https://www.rfc-editor.org/rfc/rfc9114.html)，QUIC 的传输机制见 [RFC 9000](https://www.rfc-editor.org/rfc/rfc9000.html)。采用新协议本身不是性能保证；本地实现、网络路径和服务端状态仍会影响结果。

`Alt-Svc` 中出现 `h3` 是发现 HTTP/3 端点的一种线索，不是建连成功的证明。HTTP/3 连接失败时，客户端可能尝试基于 TCP 的 HTTP；所以“页面最终打开了”与“QUIC 当时正常”并不是同一结论。

## 二、先在浏览器里确认实际协议

以提供相应功能的 Chrome DevTools 为例：

1. 打开开发者工具的 Network 面板，再重新请求发生问题的页面或资源。
2. 在请求表格的列标题上右键，显示 **Protocol** 列。
3. 同时记录目标域名、请求时间、状态或错误，以及该列的协议值。
4. 如果首页正常而视频或 API 异常，找到实际失败的资源；不要只看 Document 主请求。

Chrome 的 [Network 官方参考](https://developer.chrome.com/docs/devtools/network/reference) 将 `h2`、`h3` 分别用于表示 HTTP/2、HTTP/3。不同资源可能使用不同协议；某条请求的 Protocol 也不揭示整个代理隧道或 CDN 到源站采用的全部协议。

如果请求在建连前失败，协议字段可能没有可用信息。此时保留错误，不要自行填成 h3。来自缓存的成功结果也不等同于新连接成功；若要改变缓存条件，应让所有对照轮次采用相同设置，并记录是否使用了缓存。

## 三、先检查 curl 能力，再运行协议对照

Windows PowerShell 可以先运行：

```powershell
curl.exe --version
```

查看构建的 Features 是否包含 `HTTP2`、`HTTP3`。缺少对应功能时，工具无法完成该协议对照；“选项不受支持”是本机工具能力问题，不是网络故障证据。无需为了这篇教程自行编译或替换系统组件，也可以先使用浏览器观察法。

下面两条命令仅供**同时支持 HTTP/2 与 HTTP/3 的 curl 构建**使用。以一个公开 HTTPS 页面展示格式，测试前还需要确认目标当时提供 HTTP/3 服务；否则严格 HTTP/3 请求失败有可能只是目标未提供该服务。

```powershell
# 请求 HTTP/2；仍需检查 VERSION，不能只看命令参数
curl.exe --ipv4 --noproxy "*" --http2 --connect-timeout 5 --max-time 15 --output NUL --silent --show-error --write-out "HTTP=%{http_code} VERSION=%{http_version} TOTAL=%{time_total}s\n" https://www.cloudflare.com/

# 只尝试 HTTP/3，不允许用旧版 HTTP 的成功掩盖结果
curl.exe --ipv4 --noproxy "*" --http3-only --connect-timeout 5 --max-time 15 --output NUL --silent --show-error --write-out "HTTP=%{http_code} VERSION=%{http_version} TOTAL=%{time_total}s\n" https://www.cloudflare.com/
```

macOS 使用 `curl` 并将 `NUL` 改为 `/dev/null`，也应先核对构建能力。命令限定 IPv4 是为了减少地址族差异，不会更改系统 IPv6 设置；这组结果不能代表 IPv6 路径。

curl 官方说明区分了 [HTTP/3 严格模式与回退模式](https://curl.se/docs/http3.html)：`--http3` 可以回退到旧版 HTTP，`--http3-only` 则只尝试 HTTP/3。`--http2` 也不能只凭参数认定成功用了 HTTP/2，应检查输出版本；若得到 HTTP/1.1，按该版本记录，不作为 h2 成绩。

这些是新请求的总耗时，不是网络 RTT。`--noproxy "*"` 只排除 curl 的应用层代理，TUN、VPN 或网关仍可能接管流量。如果浏览器使用显式 HTTP 代理，这组命令就不一定与浏览器采用相同路径。

## 四、怎样解释结果，而不扩大结论？

| 观察 | 可以保留的结论 | 还需要核对 |
| :--- | :--- | :--- |
| VERSION 为 3，收到了 HTTP 响应 | 本次完成了对应 HTTP/3 请求 | 业务是否允许、是否持续稳定 |
| 普通 `--http3` 成功，VERSION 为 2 | 本次最终使用 HTTP/2 | QUIC 是失败、未使用还是发生其他选择过程 |
| h2 成功，严格 h3 超时 | 该工具、目标、路径下出现差异 | 目标能力、地址族、UDP 路径、工具与服务状态 |
| 两者都失败 | 目前没有有效协议对照 | DNS、端口、证书、目标和基础连通性 |
| HTTP/3 返回 403 或 429 | 对应请求得到了 HTTP 回答 | 服务拒绝或请求限制，不等同于 QUIC 建连失败 |

`HTTP=000` 不是远端状态码，应同时查看错误文字。一个目标上的 HTTP/3 失败，不足以认定“所有 UDP 都不能用”；其他端口、目标和数据报大小可能不同。反过来，WebRTC/STUN 返回候选，也不能证明 HTTPS 目标的 QUIC 路径正常。

## 五、用一次只改变一个条件的方式复测

先固定客户端版本、公开 URL、地址族、网络与节点，用 h2、严格 h3、h2 的顺序复测，记录实际协议及失败文字。也可以反向排列，观察结果是否随测试顺序变化；不要只保存最快一次。

如果差异可重复，再选择一个条件继续对照：

- **换接入网络**：保持设备、URL 与测试方式一致；结果同时包含路径变化，不只代表某一家运营商的单一因素。
- **换节点**：检查两次是否实际使用相同接管方式，避免一轮走 TUN、一轮走另一种代理。
- **对照浏览器与 curl**：先确认应用层代理与目标一致；不同应用实现本来就可能产生不同结果。

不建议为了一个网站的对照去拦截整机 UDP 或长期关闭 QUIC。使用单次请求的协议选项，通常更容易恢复与解释。如果问题只发生在显式代理与桌面应用之间，可转到 [浏览器与桌面客户端代理路径对照](/blog/browser-works-desktop-app-fails-proxy-path-guide/)。

## 六、什么时候检查 MTU 或视频播放？

QUIC 对路径可承载的数据报大小有要求，但不能据此把“1200”直接填进所有网卡 MTU。大小包概念和分层不同，具体机制见 RFC 9000；遇到可复现的大小相关停滞时，再按 [MTU、MSS 与路径黑洞排查](/blog/large-download-stalls-mtu-mss-pmtud-guide/) 收集证据。

如果已经确认媒体请求使用了某个协议，但视频仍卡顿，还需要比较缓冲、掉帧与实际目标，见 [测速很快但视频卡顿的排查步骤](/blog/fast-speedtest-but-video-buffering-troubleshooting/)。协议标签不能直接解释所有播放问题。

## 七、恢复与反馈清单

本篇的 curl 参数只作用于当次请求，不会持久关闭浏览器协议。测试后关闭开发者工具；若改过缓存选项或临时浏览器设置，恢复记录的原状态。

反馈时注明操作系统、浏览器或 curl 版本、可用 Features、URL 所属服务、时间、接管方式、实际 HTTP 版本及错误。只提供脱敏后的目标信息与日志，不公开 cookie、授权头或带签名 URL。

需要比较时段差异，可以参照 [晚高峰线路对比方法](/blog/reproducible-evening-airport-comparison-guide/) 组织记录。只有在测试条件足够清楚时，协议对照才适合用于选线判断。
