---
title: '网页能打开，AI 回答却中途停止？SSE、WebSocket 与流式连接排查'
description: '区分 AI 流式回答的首段等待、传输中断与页面渲染问题，通过浏览器事件和消息记录核对实际请求，并提供不需要 API 密钥的本机 SSE 演示、代理缓冲与超时检查思路。'
pubDate: 2026-12-02T21:57:00+08:00
updatedDate: 2026-12-03
category: 'network'
tags:
  - '网络架构'
  - '可观测性'
  - '客户端教程'
  - '机场推荐'
series: 'network-troubleshooting'
seriesOrder: 6
featured: false
draft: false
toc: true
keyTakeaways:
  - '网页首页、登录与流式回答可能访问不同目标；首页成功不能证明持续传输正常。'
  - '先区分首段等待、数据停止到达与界面停止更新，不根据一个 HTTP 200 就认定回答完整。'
  - 'SSE、WebSocket 与其他流式实现不能混为一谈，完成条件应以应用协议为准。'
  - '本机 SSE 演示只用于理解逐段接收，不调用模型、不验证海外链路，也不需要 API 密钥。'
---

页面和历史对话都能打开，点击发送后却一直等待，或者回答写到一半就不再更新，不能只用“节点延迟正常”解释。首页资源、登录服务和生成请求可能采用不同连接；传输还在进行时，页面也可能暂时没有显示新文字。

这篇文章按“请求是否发出 → 数据是否到达 → 应用是否完成”的顺序排查。若最终确实需要更换线路，再结合 [机场推荐](/airports/) 选择候选方案，以实际应用复测。本文不提供平台解锁保证，也不包含新的服务商实测记录。

## 一、先分清中断发生在哪一步

| 现象 | 需要记录的证据 | 先别下的结论 |
| :--- | :--- | :--- |
| 点击后长时间没有首段内容 | 请求是否出现、状态与错误、是否已有事件或响应数据 | 不立即认定是带宽不足 |
| 已有文字，随后不再增长 | 最后收到数据的时间、连接是否结束、应用错误 | 不仅凭停止显示就认定断网 |
| 请求仍有新数据，界面不更新 | 事件或消息时间、页面错误与设备状态 | 不把前端显示问题当成节点故障 |
| 内容结束但仍显示“生成中” | 是否收到了应用定义的完成事件 | 不把连接关闭当成业务成功 |

长时间保持 Pending 对持续流式请求可能是正常的。反过来，HTTP 200 只表明响应开始时的状态；响应体中仍可能携带应用错误，连接也可能在完整结果到达前结束。

先记下应用版本、错误时间与时区、接管方式、是否切换后台，以及问题是偶发还是每次都发生。避免不断点击重试而制造重复任务；先保存当前错误和请求标识，再决定下一轮对照。

## 二、SSE 和 WebSocket 不要混为一谈

SSE 通常使用 `text/event-stream` 响应，把事件作为文本块持续送给客户端；格式与基本行为可参考 [MDN 的 SSE 说明](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events)。应用既可能使用 EventSource，也可能使用 Fetch 等方式读取数据，不能仅凭界面外观判断实现。

WebSocket 则提供双向消息通信，见 [MDN WebSocket 文档](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket)。还有应用采用其他响应流或自定义协议，所以不是所有 AI 回答都属于 SSE，也不是没有 WebSocket 就“不支持流式”。

完成事件、错误事件与是否重连，由应用的协议和实现决定。不要把某个服务使用的结束字符串当成所有产品的通用标准，也不要推断连接自动恢复后一定会接着生成原来的回答。

## 三、在浏览器中找实际生成请求

以 Chrome DevTools 为例，先打开 Network 面板，再发送一次不包含敏感内容的简短测试。用该次操作的时间定位新请求，不要只看加载首页的 Document。

1. 核对请求目标、状态或错误，以及是否不断收到数据。
2. 对能够识别的事件流，查看 **EventStream** 标签中的事件和时间。
3. 若实际使用 WebSocket，查看对应连接的消息记录与关闭情况。
4. 同时观察页面是否报错，以及请求结束时应用给出的提示。

这些查看功能见 [Chrome Network 官方参考](https://developer.chrome.com/docs/devtools/network/reference)。看不到 EventStream 标签不代表没有流式数据；应结合响应类型、应用实现与可用的消息视图判断，不要从一个空白面板直接推断服务端没有发送。

如果需要保留证据，记录状态、错误文字和脱敏请求标识即可。HAR、请求头、响应体和聊天内容可能包含账号数据；不要直接把完整抓包或“复制为 curl”的带凭证命令发到公开讨论区。

## 四、用少量、单变量对照缩小范围

保持同一应用、账号与简短测试内容，先重现原故障，再只改变一项：

- **另一个浏览器或干净的临时配置**：观察是否与扩展、页面状态或浏览器实现有关；不要同时换节点。
- **另一条线路**：保持接管方式不变，核对生成请求实际命中的策略组。
- **另一种接入网络**：保持设备与应用不变，同时记录路径变化；一次恢复不足以证明原网络有单一故障。
- **前台持续观察**：记录切后台、休眠或网络切换的时刻，不把这些变化遗漏在失败记录之外。

回答长短和服务端处理时间本身可能变化，不宜把两次不同任务的总耗时直接当成线路速度比较。结果随某项变化而改善，是继续核查的线索，不是已经确定的根因。

浏览器正常而桌面客户端失败时，接着核对 [应用代理路径与登录、更新进程差异](/blog/browser-works-desktop-app-fails-proxy-path-guide/)。若怀疑协议差异，先按 [HTTP/3 与 QUIC 指南](/blog/http3-quic-connection-troubleshooting-guide/) 确认实际协议，不要直接长期禁用 QUIC。

## 五、可选：在本机观察“逐段收到数据”

下面是一个独立的学习演示，不连接 AI 服务、不使用 API 密钥，也不能验证你的海外线路。需要已安装 Python 3；不打算运行代码时可以跳过。

将以下代码保存为 `sse-demo.py`，在它所在目录运行 `python sse-demo.py`。它只监听本机回环地址的 8765 端口，每次 `/events` 请求发送 5 个带序号的演示事件；如果该端口被其他程序占用，先停止本次演示，不要终止不认识的进程。

```python
from http.server import BaseHTTPRequestHandler, HTTPServer
import json
import time


class DemoHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path != "/events":
            self.send_error(404)
            return
        self.send_response(200)
        self.send_header("Content-Type", "text/event-stream; charset=utf-8")
        self.send_header("Cache-Control", "no-cache")
        self.send_header("Connection", "close")
        self.end_headers()
        try:
            for sequence in range(1, 6):
                payload = json.dumps({"sequence": sequence, "demo": True})
                self.wfile.write(f"data: {payload}\n\n".encode("utf-8"))
                self.wfile.flush()
                time.sleep(1)
        except (BrokenPipeError, ConnectionResetError):
            pass


HTTPServer(("127.0.0.1", 8765), DemoHandler).serve_forever()
```

在另一个 Windows PowerShell 窗口运行：

```powershell
curl.exe --noproxy "*" --no-buffer --connect-timeout 3 --max-time 15 http://127.0.0.1:8765/events
```

macOS 使用 `curl`。命令不经过 curl 的应用层代理；本机安全软件或其他系统配置仍可能影响连接。按照演示代码的设计，应逐段看到序号 1 到 5，之后这次响应结束。这是预期行为，不是文章附带的远端服务实测数据。

`--no-buffer` 关闭的是 curl 自己的输出缓冲，含义见 [curl 官方手册](https://curl.se/docs/manpage.html#--no-buffer)；它不能关闭服务端、反向代理或 CDN 的缓冲。本机演示正常，只说明这个最小路径能够逐段接收，不能证明真实应用的认证、生成或跨境链路正常。

测试结束后在运行 Python 的窗口按 `Ctrl+C` 退出。演示不写配置、不安装后台服务，也不需要修改防火墙或开放路由器端口。

## 六、只有自建反向代理的维护者才需要检查缓冲与超时

如果你维护自己的网关，可比较应用源服务与经过网关后的事件到达节奏，同时核对缓冲、压缩、上游读取与超时设置。先备份配置，只在测试入口做单变量验证，再恢复原状态；访问第三方网站的普通用户无法替对方修改这些参数。

以 NGINX 为例，官方文档分别说明了 [代理响应缓冲](https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_buffering) 和 [proxy_read_timeout](https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_read_timeout)。后者讨论相邻读取操作之间的超时，不是整段回答必须在某个固定总时长内完成。因此“每次差不多在某一时刻停住”值得记录，但不能直接认定命中了 NGINX 默认值，也不能靠无限延长超时解决所有中断。

## 七、把可复核的信息交给支持人员

反馈时提供时间与时区、应用和版本、生成请求的目标服务、代理接管方式、是否收到首段、最后事件时间、连接状态、错误原文，以及唯一改变的对照条件。明确区分“网络事件停止”与“页面文字停止更新”。

[网络工具箱](/tools/) 可补充浏览器 HTTP 吞吐与延迟观察，但不会模拟该应用的生成任务或完成协议。停止测速后再测试流式回答，避免额外流量干扰；把这些证据与实际生成请求记录放在一起，才更容易定位问题。

如果中断发生在手动或自动换节点之后，可结合 [切换节点与旧连接生命周期指南](/blog/proxy-node-switch-dns-cache-connection-reuse-guide/) 区分已有连接和新请求，再决定是否需要重建对应应用连接。
