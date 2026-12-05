---
title: 'Traceroute 与 MTR 丢包怎么看？用终点和业务证据定位线路异常'
description: '用 Windows tracert、pathping 与 Linux MTR 区分中间跳不回包、端到端异常和应用故障，解释 ICMP 限速、回程路径与 ECMP 如何影响读数。'
pubDate: 2026-12-05
category: 'network'
tags:
  - '线路诊断'
  - '丢包'
  - 'Traceroute'
  - 'MTR'
series: 'speedtest-and-line-diagnostics'
seriesOrder: 7
keyTakeaways:
  - '中间跳出现星号、高丢包率或高 RTT，应先看后续跳和终点是否出现同类异常。'
  - '同一跳的 RTT 包含探测和应答两个方向，相邻两跳的 RTT 差值无法直接给出那段链路的单向延迟。'
  - '固定地址族、目标地址、探测协议和时间窗口，再用实际业务的超时或重传记录交叉验证。'
---

视频会议卡住时跑一次 MTR，某个中间跳显示 `60%` 丢包，但终点看起来正常。这种结果在运营商或代理线路比较中很容易被误判。排查应从实际业务出发：先确定连接打到了哪里，记录故障出现的时段，再判断逐跳探测有没有提供额外线索。

## 一、每一跳的数字是怎样得到的？

IPv4 的 TTL 和 IPv6 的 Hop Limit 会随转发递减。路由跟踪向同一目标发送一批生存跳数递增的探测包，尝试收集每个过期点返回的 ICMP Time Exceeded 消息。Windows `tracert` 使用 ICMP 探测，MTR 可以使用 ICMP，也可以用 TCP 或 UDP 发送探测。不同探测方式可能经过不同路径。

中间路由器转发用户流量与生成自己的 ICMP 错误消息是两件事。设备可能限制后者的速率，返回消息也可能在回程被过滤。`*` 表示本次等待期间没有收到相应答复，MTR 的 `Loss%` 也统计未收到答复的探测比例。读数反映的是探测结果，不能直接套用到用户流量。[Microsoft 的 tracert 文档](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/tracert)与 [RFC 1812 第 4.3.2.8 节](https://www.rfc-editor.org/rfc/rfc1812.html#section-4.3.2.8)分别说明了探测方式与 IPv4 路由器的 ICMP 错误限速要求。

## 二、先看终点，再从终点回看中间跳

下表为判读示例。比例和症状用于展示推理过程，未引用实际线路数据。

| 探测和业务表现 | 可以得出的结论 | 下一步 |
| :--- | :--- | :--- |
| 第 5 跳 `60%`，后续跳与终点 `0%`，应用正常 | 当前证据指向第 5 跳的探测回包行为 | 保留样本，业务正常时无需改线路 |
| 第 5 跳 RTT `250 ms`，终点 RTT `80 ms` | 两个应答的生成和返回条件不同 | 比较同一终点在故障时段和正常时段的 RTT |
| 第 5 跳起多跳和终点都出现约 `8%`，同时 HTTPS 超时 | 同时段出现端到端异常迹象 | 用相同目标复测，增加网络对照。有条件时从另一端取证 |
| 终点不回 ICMP，但目标服务端口和实际请求均正常 | 本轮缺少终点 ICMP 观测，业务在样本窗口内正常 | 改用匹配业务端口的探测，并保留实际请求结果 |
| 各跳和终点都正常，会议仍断续 | 当前探测没有复现会议症状 | 从会议客户端收集媒体 RTT、抖动、丢包与时间戳 |

如果异常从某一跳延续到终点，可以把该位置附近列为调查范围。每一行仍对应独立探测，各跳的回包可能沿不同回程返回。逐跳 RTT 不能相加，也不能用 `RTT 第 6 跳 − RTT 第 5 跳` 推算某段光纤的延迟。

等价多路径（ECMP）进一步影响结果。路由器可能用流的地址、端口等字段做哈希，不同探测和实际连接可能进入不同分支。重复看到同一跳换地址，可以先检查探测方式和目标地址。经典 traceroute 也可能将不同分支的回复并列成看似连续的路径。[Paris traceroute 的测量研究](https://arxiv.org/abs/0904.2733)解释了这种路径伪影。

## 三、采集能对应到业务的样本

先记录应用、时区、故障起止时间、IPv4 或 IPv6、直连或代理，以及业务实际使用的远端地址。CDN 域名可能在两次查询中落到不同边缘节点。用于逐跳对照的是同一个 IP，如果地址确实发生变化，把每个地址的样本分开记录。以下的 `203.0.113.10` 和 `service.example` 都是文档占位值。

Windows 可以先用 `tracert` 获取路径，再用 `pathping` 采样。`pathping` 完成逐跳发现后还要等统计阶段结束，初次输出的地址列表并非最终报告。[Microsoft pathping 参数说明](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/pathping)

```powershell
tracert /d /4 203.0.113.10
pathping /n /4 /q 30 203.0.113.10
```

Linux 的 MTR 可在同一时段分别记录 ICMP 与 TCP 443 的报告。只对自己的目标或获准测试的服务运行。出现少量失败时保留分母，例如 `2/50`，并在下一轮确认是否重现。TCP 探测即使匹配目标端口也只产生网络层和传输层线索，仍需实际应用请求确认服务表现。[MTR 命令手册](https://manpages.debian.org/stable/mtr/mtr.8.en.html)

```bash
mtr -4 -n -r -c 50 203.0.113.10
mtr -4 -n -r -c 50 --tcp --port 443 203.0.113.10
```

对可直连的 HTTPS 服务，可在同一个时间窗口补一次小资源请求，固定连接 IP，同时保留域名、TLS SNI 和证书校验。以下命令适用于 Linux 或 macOS，示例中强制 HTTP/1.1，便于和 TCP 443 样本对照。实际故障发生在 HTTP/3 时，另保留应用的 HTTP/3 样本。

```bash
curl --noproxy '*' --resolve service.example:443:203.0.113.10 --http1.1 \
  --max-time 10 -sS -o /dev/null \
  -w 'code=%{http_code} ip=%{remote_ip} tcp=%{time_connect} tls=%{time_appconnect} ttfb=%{time_starttransfer} total=%{time_total}\n' \
  https://service.example/health
```

这些耗时都是从请求开始累计的秒数。TLS 阶段可用 `time_appconnect − time_connect` 估计，前提是两项都成功取得。先检查 curl 的退出状态，连接失败时 `0` 值不能当成零延迟。若应用走代理，应用可能只对本地客户端或代理入口建立可见连接。应核对代理日志中的出口目标。从本机绕过代理跑出的路由只能作为直连对照。[curl 命令手册](https://curl.se/docs/manpage.html)

## 四、怎样写出维护者能用的结论？

同一设备先采一次正常时段基线，再在故障时段对同一目标重复。条件允许时，做一次同设备换接入网络的对照。每一轮保留目标、地址族、探测方式、样本数、终点结果，以及同一窗口内的应用超时、错误码或重传。分享日志时可以按[诊断材料脱敏指南](/blog/network-diagnostic-evidence-har-curl-log-redaction-guide/)处理订阅地址、令牌和私网信息，同时保留时间与结果之间的对应关系。

一份可用的反馈可以写成：“晚间 21:10–21:20（UTC+8），同一 IPv4 目标连续两轮 TCP 443 探测出现终点无应答，期间实际 HTTPS 请求也多次连接超时。换用手机热点后，同一设备对相同目标恢复。现有记录无法确定异常发生于正向还是回程。” 如果你正在结合[机场推荐](/airports/)比较备用线路，沿用同一业务目标和时间窗口，优先比较应用成功率和终点波动，再用逐跳报告补充说明。
