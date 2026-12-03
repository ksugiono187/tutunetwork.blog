---
title: '关闭代理后无法上网怎么办？Windows 与 macOS 残留代理恢复步骤'
description: '按系统代理、PAC、浏览器独立设置、终端环境变量和 TUN 状态排查退出客户端后的断网，先恢复基础连接，再逐项启用代理并验证。'
pubDate: 2026-12-02
category: 'network'
tags:
  - 'Windows'
  - 'macOS'
  - 'Clash'
  - 'TUN模式'
  - '机场推荐'
series: 'network-troubleshooting'
seriesOrder: 2
featured: false
draft: false
toc: true
keyTakeaways:
  - '本地代理进程退出后，系统或应用仍可能指向它原来监听的地址和端口。'
  - '系统手动代理、PAC、浏览器设置、终端环境变量和 TUN 属于不同层面，需要分别核对。'
  - '先撤回自己添加的设置，再验证普通网页；不必一上来卸载网卡或重置整个网络。'
  - '恢复后按系统代理、TUN、规则覆写的顺序分别测试，定位是哪一步重新引入问题。'
---

如果退出客户端后出现 `ERR_PROXY_CONNECTION_FAILED`，而重新打开客户端又恢复，很值得先检查系统是否仍指向已经停止的本地代理。它只是常见原因之一：浏览器插件、PAC、终端变量和网络接管也可能影响结果。

本文先帮助你恢复普通网络访问。确认基础连接正常后，再结合 [机场推荐](/airports/) 评估线路是否适合需求，避免把本机残留设置误认为订阅服务失效。

## 一、先看影响范围

| 现象 | 优先检查 |
| :--- | :--- |
| 只有一个浏览器打不开 | 该浏览器的独立代理、扩展和配置 |
| 多个浏览器都报代理连接错误 | 系统手动代理、PAC 与本地端口 |
| 浏览器恢复，但终端仍报连接 127.0.0.1 失败 | 当前终端的代理变量、工具自己的代理配置 |
| 开启 TUN 后异常，关闭后正常 | 客户端服务、当前出口网卡、路由与其他 VPN |
| 其他设备在同一 Wi-Fi 下也打不开普通网站 | 家庭网络、路由器或运营商，而不只是本机代理 |

先记录原设置，尤其是代理端口、PAC 地址和手动 DNS。由单位管理的网络配置应按其要求处理，不要将组织代理当成本地客户端残留删除。

## 二、Windows：检查系统手动代理与 PAC

1. 打开“设置 → 网络和 Internet → 代理”。
2. 查看“使用代理服务器”是否仍启用，地址是否指向你自己的本地客户端，例如 `127.0.0.1`。
3. 如果现在希望恢复直连，并确认这是自己为客户端添加的设置，关闭该手动代理。
4. 如果曾设置 PAC，核对“使用设置脚本”；只有确认脚本来自已停用的本地工具时才撤回。
5. 重新打开浏览器，访问一个在当前网络本就应能直连的普通网站。

自动检测、设置脚本和手动代理不是同一个开关，不应为了排错全部盲目关闭。微软说明见 [Windows 代理设置](https://support.microsoft.com/en-us/windows/experience/connectivity-networking/use-a-proxy-server-in-windows)。

如果你仍需要通过客户端上网，可以先重新启动客户端，确认内核正常且监听端口与系统设置一致，再在客户端中关闭系统代理并正常退出。进程存在本身不代表端口已监听成功。

Clash Verge Rev 官方 FAQ 也记录了异常退出后系统代理未关闭的情况，可参照 [Windows 常见问题](https://www.clashverge.dev/faq/windows.html)。不要把删除客户端当成清除所有代理设置的保证。

## 三、macOS：在当前网络服务中检查代理

打开“系统设置 → 网络”，选择当前实际使用的 Wi-Fi 或以太网服务，进入“详细信息 → 代理”。不同系统版本的文字可能略有变化。

核对 Web 代理、Secure Web 代理、SOCKS 代理与自动代理配置。只撤回自己为已停用客户端添加的项目；Wi-Fi 与有线网络可能保存了不同配置，切换网卡后也要确认正在检查哪一个服务。

可在本机终端运行只读命令辅助核对：

```bash
scutil --proxy
```

这能查看系统当前汇总的代理信息，但不能证明所有应用都采用相同设置。输出中如果包含私有 PAC 地址或其他敏感信息，不要原样公开。

菜单路径可参照 [Apple 的 Mac 代理设置说明](https://support.apple.com/en-euro/guide/mac-help/-mchlp2591/mac)。更改后，先复测普通网页，再决定是否重新开启客户端。

## 四、浏览器恢复了，为什么终端还在报错？

终端工具可能使用 `HTTP_PROXY`、`HTTPS_PROXY`、`ALL_PROXY` 等环境变量，也可能读取 Git、npm 或其他工具自己的配置；大小写变量是否生效取决于具体工具。

若错误仍指向已经停止的本地端口，先检查该终端会话和相关工具是否设置过代理。关闭旧终端再打开，可能清除仅在旧会话中临时设置的变量，但不会撤回启动脚本、用户环境变量或工具的持久配置。

想用 curl 辅助比较时，可仅对这一次公开网页请求禁用 curl 的应用层代理。在 Windows PowerShell 中使用：

```powershell
curl.exe --noproxy "*" --connect-timeout 5 --max-time 15 --output NUL --silent --show-error --write-out "HTTP=%{http_code}\n" https://example.com/
```

macOS 终端使用：

```bash
curl --noproxy "*" --connect-timeout 5 --max-time 15 --output /dev/null --silent --show-error --write-out 'HTTP=%{http_code}\n' https://example.com/
```

`example.com` 只是公开测试地址，可以换成当前网络应能正常访问的 HTTPS 网站。`--noproxy` 只影响这次 curl 请求的应用层代理选择，不能绕开 TUN、系统 VPN 或网络网关，因此结果仍需结合接管状态解释。参数见 [curl 官方手册](https://curl.se/docs/manpage.html)。

## 五、TUN、VPN 和 DNS 还需要怎样检查？

如果网页仍无法恢复，先在客户端界面确认 TUN 已关闭或对应服务已正常停止，不要仅凭主窗口消失判断接管结束。曾同时使用多个 VPN 或代理工具时，逐个确认其状态。

若问题只在 TUN 开启时复现，检查客户端日志、当前物理出口网卡与是否存在旧的手动网卡绑定。Wi-Fi 切换到网线后，原先指定的网卡可能已不适用；不要直接删除所有虚拟网卡。

如果曾将系统 DNS 手动指向一个已经停止的本地解析服务，应根据之前记录恢复适合当前网络的 DNS 设置。不要把公网 DNS、关闭 IPv6或清除所有网络配置当成通用修复。

改完相关设置后，保存工作并重新连接网络；必要时正常重启设备，再检查结果。若所有设备都受影响，应转向家庭网络或运营商排查。

## 六、恢复成功后，按什么顺序重新开启？

先确认普通网页能访问，然后每次只开启一层：

1. 启动一个客户端，确认配置能加载与端口能正常使用；
2. 仅开启系统代理，测试需要代理的浏览器请求；
3. 确实需要 TUN 的应用，再单独测试 TUN 接管；
4. 最后恢复自定义覆写、自动选择和其他扩展设置。

某一步重新出现故障，就保留该步的日志，撤回刚才的改动。安装和接管方式可继续参考 [Windows 教程](/blog/windows-clash-verge-rev-tun-and-autostart-guide/) 与 [macOS 教程](/blog/macos-mihomo-party-tun-and-terminal-setup/)。

若只有订阅更新失败，继续看 [订阅更新错误排查](/blog/subscription-update-failed-troubleshooting/)；如果延迟显示正常但目标网页依旧打不开，使用 [网页访问分层排查](/blog/proxy-latency-normal-websites-not-loading/)，不要反复重置已经恢复的系统网络。
