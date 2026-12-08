---
title: '视频会议卡顿怎么取证？用 WebRTC 统计定位丢包、缓冲和掉帧'
description: '从 WebRTC 的收发方向、RTP 计数和 ICE 路径入手，使用十秒统计差分复算丢包、码率与抖动缓冲，定位视频会议卡住或声音断续的原因。'
pubDate: 2026-12-08
category: 'network'
tags:
  - 'WebRTC'
  - '视频会议'
  - '丢包'
  - '网络故障排查'
series: 'network-troubleshooting'
seriesOrder: 12
keyTakeaways:
  - '先记录谁看不清、谁听不清，再选同方向、同媒体轨道的统计。浏览器测速无法提供这组证据。'
  - '用两个时间点的计数差分计算区间丢包、码率和缓冲时间。缺失字段、重连与统计对象切换需单独标记。'
  - '把冻结时间与媒体指标、候选路径变化和编码降质记录对齐，再通过单变量复测验证判断。'
---

会议里「卡」可能有好几种表现。你看到对方不动，对方听你说话断续，或者屏幕共享只有在打开视频时变模糊。三种现象可能同时发生，也可能分别来自接收路径、发送端或设备负载。先记录故障方向，再把故障发生的十秒与正常十秒放在同一张表上。即使测速页面显示几百 Mbps，这一步仍值得做，因为会议客户端记录的是这场通话实际使用的媒体流。

## 一、从听到和看到的现象确定统计方向

| 实际现象 | 优先记录什么 | 需要谁配合 |
| :--- | :--- | :--- |
| 你看到某个人的视频冻结 | 你这端该参与者对应的视频 `inbound-rtp`，以及冻结时间和声音是否仍在 | 请对方记录同一时段的发出帧率和编码限制 |
| 对方说听不清你的声音 | 你这端音频 `outbound-rtp` 及其对应的 `remote-inbound-rtp`（如果暴露） | 让对方记录其接收音频的丢包或补音事件 |
| 你分享的屏幕只在打开摄像头后变糊 | 分开跟踪共享和摄像头的出站视频，记录帧率、码率、分辨率和 `qualityLimitationReason` | 请接收者确认只有共享变差，还是两路视频都变差 |
| 所有人同时卡住或发生重连 | 当前连接状态、候选对 ID、故障时间和是否换过网络 | 比较其他参与者同一时段的记录，区分本地问题和共同路径 |

很多会议由媒体服务器转发。在这种架构中，本地候选对往返延迟可能对应浏览器到媒体服务器之间的路径。你这端的 `remote-inbound-rtp` 也可能只反映接收你媒体的相邻对端。终端之间的整体体验要结合另一端的接收统计和共同时间线。`RTCPeerConnection.getStats()` 返回的对象按媒体、传输和远端视角区分，可按 `type`、`id`、`kind` 及引用字段关联。 [W3C WebRTC 统计规范草案](https://www.w3.org/TR/webrtc-stats/#stats-dictionaries)

## 二、怎样采集一份有对照的样本

在会议应用有「通话健康」或「统计信息」界面时，先用应用内数据，记录 UTC 偏移、设备、接入网络、会议角色和具体症状。开发自己的应用时，可对已建立的 `RTCPeerConnection` 调用 `getStats()`。通常从每秒一次开始，提供 30–60 秒的正常窗口和一段故障窗口。采样由同一个页面或日志组件进行，计算时采用实际的统计时间戳。刷新报告时，重复的时间戳不构成新样本。 [MDN getStats() 参考](https://developer.mozilla.org/en-US/docs/Web/API/RTCPeerConnection/getStats) · [W3C 统计缓存与采样说明](https://www.w3.org/TR/webrtc-stats/#getstats-caching-throttling)

每次记录都带上同一条媒体流的统计 `id` 和 `kind`。重新入会、切换共享、换成另一条视频层或流重建以后，应检查对象是否变化。新对象建立自己的起点。把两条轨道的累计值直接相减，会把启动时的差异误算成瞬间丢包或码率尖峰。产品只给汇总状态时保留原口径，无法取得的字段写「未提供」，以应用内症状与前后对照作为补充。

## 三、用十秒区间计算四类指标

下面是同一条接收视频流的**演算样例**，数字仅用于说明怎么算。两次统计快照的时间戳相差 10 秒。`packetsLost` 的语义来自 RTP 接收报告规则，迟到与重复包可能影响累计值，所以对出现负增量的窗口保留原记录并单独标注，不将其改成零丢包。 [RFC 3550 接收报告](https://www.rfc-editor.org/rfc/rfc3550.html#section-6.4.1)

| 统计字段 | 正常末尾 | 卡顿窗口末尾 | 十秒内的解读 |
| :--- | ---: | ---: | :--- |
| `packetsReceived` | 12,000 | 13,470 | 新收到 1,470 个包 |
| `packetsLost` | 80 | 110 | 丢包估算增量 30，约为 `30 ÷ (1,470 + 30) = 2%` |
| `bytesReceived` | 3,102,000 | 3,570,000 | 增加 468,000 字节，媒体载荷口径约 `374.4 kbps` |
| `jitter` | 0.006 | 0.023 | 两次读数由 6 ms 到 23 ms，用秒乘 1,000 换算 |
| `jitterBufferDelay` | 72.0 | 81.6 | 新增 9.6 秒的累计停留时间 |
| `jitterBufferEmittedCount` | 1,800 | 2,040 | 240 帧离开缓冲区，该区间平均停留 `9.6 ÷ 240 = 40 ms` |
| `freezeCount` | 1 | 3 | 浏览器在该流上又记录了两次符合统计定义的冻结 |

`jitter` 是接收包到达间隔波动的估计量，读取当前值时无需做累计差分。`jitterBufferDelay` 是各媒体单位停留时间的累加，区间均值要除以同区间新增的 `jitterBufferEmittedCount`。视频的计数单位是帧，音频按样本计数。40 ms 描述的是缓冲环节，通话整体延迟还受采集、编解码、排队和传输影响。`bytesReceived` 与网卡计费口径也不同，报告中应注明数据来源。 [W3C 入站 RTP 字段](https://www.w3.org/TR/webrtc-stats/#dom-rtcinboundrtpstreamstats)

自己的浏览器端应用可以用下面的代码整理接收统计。两次调用之间保留一段正常采样间隔，并从同一报告中按已知 ID 取同一流。示例在字段缺失、统计倒退或分母为零时返回 `null`，便于把待核对的样本保留下来。

```js
function summarizeInbound(previous, current) {
  if (!previous || !current || previous.id !== current.id ||
      current.type !== 'inbound-rtp' || previous.type !== current.type) return null;

  const seconds = (current.timestamp - previous.timestamp) / 1000;
  if (!Number.isFinite(seconds) || seconds <= 0) return null;

  function delta(field) {
    if (!Number.isFinite(previous[field]) || !Number.isFinite(current[field])) return null;
    const difference = current[field] - previous[field];
    return difference >= 0 ? difference : null;
  }

  const received = delta('packetsReceived');
  const lost = delta('packetsLost');
  const bytes = delta('bytesReceived');
  const delay = delta('jitterBufferDelay');
  const emitted = delta('jitterBufferEmittedCount');

  return {
    intervalSeconds: seconds,
    lossPercent: received !== null && lost !== null && received + lost > 0
      ? 100 * lost / (received + lost) : null,
    mediaKbps: bytes !== null ? bytes * 8 / seconds / 1000 : null,
    jitterMs: Number.isFinite(current.jitter) ? current.jitter * 1000 : null,
    bufferMs: delay !== null && emitted !== null && emitted > 0
      ? delay * 1000 / emitted : null,
    newFreezes: delta('freezeCount'),
  };
}
```

## 四、结合候选路径与编码状态缩小范围

应用提供统计时，沿 `transport.selectedCandidatePairId` 查当前 `candidate-pair`，读取它关联的本地和远端候选类型，以及候选对的 `currentRoundTripTime`。该 RTT 以秒表示。候选类型出现 `relay` 表示使用了中继候选。它可以帮助判断路径何时变更，但还要看变更前后的时间线和业务表现。有些产品的转发服务器与 ICE 中继是不同组件，不能仅靠是否出现 `relay` 判断会议有没有经过媒体服务器。 [RFC 8445 ICE 候选类型](https://www.rfc-editor.org/rfc/rfc8445.html#section-2.1) · [W3C ICE 候选对统计](https://www.w3.org/TR/webrtc-stats/#dom-rtcicecandidatepairstats)

| 同时出现的迹象 | 可以优先验证的方向 | 下一轮对照 |
| :--- | :--- | :--- |
| 入站丢包、抖动和缓冲时间同步增加，冻结也增加 | 接收路径或远端发送路径出现波动 | 让远端保留同期发出指标，本机只换一次接入方式 |
| 音频正常，出站视频降分辨率并持续报告 `cpu` | 发送端编码资源可能不足 | 关闭本机背景效果或降低采集分辨率，比较出站帧率 |
| 出站码率下滑并持续报告 `bandwidth`，上传时 RTT 同步升高 | 带宽估计下降或上行排队 | 暂停同步程序，在空载和受控上传下各测一次 |
| 候选对 ID 改变，几秒后画面恢复 | 路径重选与症状时间重合 | 对照改选前后的候选类型、RTT 和网卡变化 |
| 网侧读数变化很小，但本机掉帧上升或只有一端看见冻结 | 接收端解码、渲染或应用处理异常 | 对照同端另一浏览器，记录帧率与本机负载 |

`qualityLimitationReason` 描述的是出站视频在实现可识别的情况下为什么降低质量，常见值包括 `cpu` 和 `bandwidth`。瞬间切换一次并不充分，可以同时看 `qualityLimitationDurations` 的区间变化，以及实际分辨率和帧率。怀疑上行队列时，可按[上行负载与缓冲膨胀诊断](/blog/upload-bufferbloat-video-call-latency-diagnostic-guide/)单独做负载对照。 [W3C 出站 RTP 字段](https://www.w3.org/TR/webrtc-stats/#dom-rtcoutboundrtpstreamstats)

## 五、用同一场景复测并保存可分享的结果

选一个可反复进行的短测试，例如两台设备在同一个测试房间相互读数字并共享固定画面。先保留一段正常通话，再只改变一个条件，例如 Wi-Fi 换网线、暂停后台上传或关闭摄像头特效。两端把症状时刻记到秒，对照故障前后同一条流的变化。每次切换后重新确认统计对象，避免将重连窗口计为常态。

如果你在[机场推荐](/airports/)比较备用线路，就在相同设备、同一会议服务和接近的时段，用同样的摄像头分辨率各跑一轮。记录音频是否连续、冻结次数与时长，以及哪个方向出现异常。把稳定复现的结果写为条件结论，例如「暂停同步后，上行受控负载下的 RTT 恢复，远端也不再听到断续」。准备交给维护者时，仅分享必要的时间线和汇总指标。ICE 地址、会议信息和完整浏览器诊断转储可以按[诊断日志脱敏指南](/blog/network-diagnostic-evidence-har-curl-log-redaction-guide/)处理。
