---
title: '家庭 NAS（群晖 / Unraid / 飞牛）与 Docker 运维：安全出网拉取镜像、TMDB 刮削与反向代理隔离'
description: '针对 Homelab 玩家与自托管运维人员的实操手册：解决 NAS 拉取 Docker Hub / ghcr.io 失败与电影库 TMDB API 刮削超时，详解只配出站代理而不破坏内网穿透、DDNS 与 Caddy 反代的架构方案。'
pubDate: 2026-09-16T21:00:00+08:00
category: 'selfhost'
series: 'developer-crossborder-ops'
seriesOrder: 2
tags:
  - 'Docker代理'
  - 'NAS运维'
  - '自托管'
  - '机场推荐'
featured: false
draft: false
toc: true
keyTakeaways:
  - '千万不要把生产级 NAS 或家用 Linux 服务器的默认网关粗暴改为海外代理，否则极易引起内网 DDNS 上报海外节点 IP、国内端口转发或反向代理回包失败导致远程失联！'
  - '更稳健的做法是在局域网开启可控的 HTTP/SOCKS 端口，只对 Docker Engine 守护进程、Jellyfin/Emby 容器环境变量按需指派代理并严格写好 NO_PROXY 局域网段。'
  - '大体积 AI/影视服务器容器镜像拉取会持续跑满宽带，挑选兼容多线程稳定输出的专线服务商时可先参阅机场推荐页对高并发通道的分析。'
  - '外网访问家中 NAS 服务建议搭配独立域名 + Caddy 自动 HTTPS 反代，保持出网代理与入网服务端完全解耦。'
---

很多自托管爱好者（Homelab 玩家）一旦在家里搭了群晖 Synology、Unraid、飞牛 fnOS 或 Debian 小主机，马上就会遇上两个日常高频硬伤：**Docker Pull 镜像卡死进度条**，以及 **Jellyfin / Emby / Plex 影音库抓取不到 TMDB 海报简介**。

但是如果直接给 NAS 挂上全局 VPN 或强行把网关指过去，往往立刻带来更严重的新麻烦：阿里云/腾讯云动态域名解析（DDNS）把你家的域名绑到了香港节点 IP 上，手机外面再也连不回家里的 Web 页面！**想要既能极速更新镜像、刮削电影墙，又绝对不断家里的外网接入，关键在于「容器级精准出站代理」而非全局粗暴改路由。**

如果你在寻找一条具备超高下行带宽冗余、能流畅扛起几个 GB 的 Docker 镜像稳定不掉线的专线底盘，先去 [机场推荐](/airports/) 对比各家 12 秒连续下载能力再搭配下面的运维结构非常划算。

## 一、出网代理 vs 入网反代：为什么不要全局改 NAS 默认网关？

在标准自托管服务器（参考 [Caddy Server 官方反向代理文档](https://caddyserver.com/docs/) 与 [Jellyfin 官方网络拓扑指引](https://jellyfin.org/docs/general/networking/)）中，流入家庭公网的 DDNS 探针与反向代理握手包必须顺着你家本土宽带的原本网关原路返回（Symmetric Return）。如果一刀切开启整机 TUN 或旁路由全局出国：

- `curl myip.ipip.net` 或 DDNS 脚本会把你的公网解析记录篡改写成机场香港出口 IP，导致家里的服务立刻瘫痪失联；
- 解决思路很简单：**保留主路由直连作为 NAS 的唯一系统网关，只给需要海外拉取的单个后台守护进程或容器单独喂入局域网 HTTP 代理地址（例如软路由或同网段一台常开客户端电脑的 `192.168.1.2:7897`）**。

## 二、单独给 NAS / Linux 上的 Docker Daemon 配置环境变量

参考 [Docker Engine 官方 systemd 代理配置文档](https://docs.docker.com/engine/daemon/proxy/) 与 [Linux systemd.exec 手册](https://www.freedesktop.org/software/systemd/man/latest/systemd.exec.html)，通过 `override` 片段精确注入代理（**务必写清 `NO_PROXY`**）：

```ini
# /etc/systemd/system/docker.service.d/http-proxy.conf
[Service]
Environment="HTTP_PROXY=http://192.168.1.2:7897"
Environment="HTTPS_PROXY=http://192.168.1.2:7897"
Environment="NO_PROXY=localhost,127.0.0.1,192.168.0.0/16,10.0.0.0/8,172.16.0.0/12,.local"
```

- **群晖 DSM 提示**：在群晖【控制面板 → 网络 → 常规】可以直接勾配系统 HTTP 代理（注意仅部分系统套件遵循），或者直接在 Container Manager 里针对指定容器设置环境变量。
- 配置完成后执行 `sudo systemctl daemon-reload && sudo systemctl restart docker && docker info | grep -i proxy`，即可在**完全不影响宿主机本地服务入网响应**的同时满速从 Docker Hub / `ghcr.io` 拉取镜像！

## 三、Jellyfin / Emby / Media 刮削 TMDB 与 GitHub 镜像更新

对于部署影视管理与自动化下载套件的 Docker 容器（以 `docker-compose.yml` 为例），千万别让整台 NAS 绕道——直接在对应那一个需要访问 `api.themoviedb.org`（参看 [TMDB 开发者 API 官方文档](https://developer.themoviedb.org/docs/getting-started)）或拉取字幕插件的容器 `environment:` 下单独声明即可：

```yaml
services:
  jellyfin:
    image: jellyfin/jellyfin:latest
    environment:
      - TZ=Asia/Shanghai
      - HTTP_PROXY=http://192.168.1.2:7897
      - HTTPS_PROXY=http://192.168.1.2:7897
      - NO_PROXY=localhost,127.0.0.1,192.168.0.0/16,172.16.0.0/12
```

这样设置后，局域网内电视盒子与手机端直连 Jellyfin 播放 4K 原盘电影依然走千兆内网**零延迟、零流量消耗**，只有该容器往外去向 TMDB 拉海报、更新元数据或校验外挂字幕库时才丝滑通过局域网代理口出网，一个周期几百 MB 流量都不到。

> **选线备忘**：家中多设备或 NAS 协同运行时，别忘了优先挑选周期套餐明确标注**不限制同时在线设备数**的专线（如在 [精选机场推荐](/airports/) 对比过的大型专线品牌）；如果还有客户端安装疑问，请前往 [客户端软件下载与教程](/tutorials/) 核对官方源。


## 四、进阶运维痛点：`docker compose build` 构建期代理与 containerd 隔离

许多 Homelab 运维者踩过这样一个隐藏深坑：明明按照前文给 `/etc/systemd/system/docker.service.d/http-proxy.conf` 配好了守护进程代理，`docker pull` 下载镜像也确实跑满了百兆千兆带宽，可一旦执行 **`docker compose build`** 或 **`docker buildx build`** 编译自定义项目（例如在 Dockerfile 里跑 `apt-get update`、`pip install`、`npm install` 或 `curl -fsSL https://github.com/...`），容器构建阶段却依然全程 `Timeout`！

### 4.1 为什么 `docker pull` 走代理，而 `docker build` 不走？

原因在于两者属于**完全不同的网络发起主体**：
- `docker pull` 由宿主机上的 `dockerd` 守护进程发起，读取 systemd `Environment` 变量；
- **`docker build` 期间执行的 `RUN` 指令**是在临时隔离容器网络命名空间内执行的，它既不自动继承宿主机的 systemd 环境变量，也不会把宿主机敏感的代理配置默认硬编码进最终构建出来的镜像层里（依据 [Docker Build HTTP Proxy 官方文档](https://docs.docker.com/engine/cli/proxy/)）。

### 4.2 正确无污染的构建期代理传递方案

**切忌直接在 `Dockerfile` 里写死 `ENV HTTP_PROXY=...`**（否则以后分发或重启该容器时会带着写死的局域网代理地址崩溃）。正确规范是在执行命令行通过 `--build-arg` 临时注入，或在 Docker CLI 客户端配置 `~/.docker/config.json`：

```json
{
  "proxies": {
    "default": {
      "httpProxy": "http://192.168.1.2:7897",
      "httpsProxy": "http://192.168.1.2:7897",
      "noProxy": "localhost,127.0.0.1,192.168.0.0/16,10.0.0.0/8,172.16.0.0/12,.internal"
    }
  }
}
```

配置 `~/.docker/config.json` 后：
1. 你不需要修改任何业务 `Dockerfile` 或 `compose.yml`，所有新启动的业务容器和 `docker build` 会话都会在构建/运行瞬间自动注入标准代理变量；
2. 必须留意一个常见网络拓扑坑：**如果代理服务运行在同一个宿主机的 Clash / mihomo 容器内，普通 bridge 容器里填 `127.0.0.1:7897` 会指向容器自己，务必改写为宿主机内网静态 IP（如 `192.168.1.2:7897`）或 OpenWrt 旁路由 IP，并在代理客户端中打开 `allow-lan: true`**。

## 五、影音自动化（*arr 套件）与 BT 做种流量严格分离架构

对于跑通了 Radarr、Sonarr、Bazarr、Prowlarr 搭配 qBittorrent / Transmission 的重度 NAS 玩家，如果不做好精细流量分工，很容易在一天之内把宝贵的 [机场推荐](/airports/) 专线月付额度全耗在 PT/BT 上传做种上：

1. **BT/PT 下载与上传软件（qBittorrent / Transmission）必须零代理直连**：
   - 保持其宿主网络或独立 macvlan 直走主路由本土宽带（甚至直走公网 IPv6 / UPnP 映射端口提高连接性）。绝大多数商业机场明确严禁 BT/PT 大流量长期占用专线隧道，一旦误导流会瞬间触发连接数风控或刷空当月流量包。
2. **元数据刮削与索引器（Prowlarr / Jellyfin / Emby / Plex）定向走 HTTP 代理**：
   - Prowlarr 内建 **Proxy 标签支持**（`Settings -> General -> Proxy`），填入局域网代理网关端口后，可只针对海外 Tracker API 查询请求自动转发；
   - 国内站点（如国产动漫站或私有 PT 站点域名）则勾选 `Ignored Addresses` 走直连，既能毫秒级连上国内校验服务器，又能顺畅抓回 TheTVDB、TMDB 与 Fanart.tv 高清海报。
3. **验证容器内代理实效的单一命令**：
   - 使用 `docker exec -it jellyfin curl -I -s -o /dev/null -w "http_code:%{http_code} total:%{time_total}s\n" https://api.themoviedb.org/3/configuration` 验证代理端口已真正连通且响应在 `0.3s` 以内。

## 六、外网安全回连：Caddy 反代、DDNS 与尾端组网解耦指南

很多玩家担心“我既要 NAS 稳步拉境外 Docker 镜像，又要外面用手机浏览器、Infuse、Tailscale 或自建网盘安全访问家里文件”，这完全不矛盾——只要牢记 **「出网代理找接口，入网服务找主网关」** 原则：

- **DDNS（如 ddns-go）直连禁代理**：运行 `ddns-go` 容器时**显式清空代理变量**，或者使用国内本土检测源（如 `ipw.cn` / 光猫网卡接口获取），确保 Cloudflare / 阿里云解析记录始终忠实绑定你家真实公网宽带 IP，而不是机场香港落地 IP；
- **Caddy 自动 HTTPS 反向代理入网**：参考 [Caddy Server 自动 HTTPS 文档](https://caddyserver.com/docs/automatic-https)，将家里多个 Web 管理面板通过非标准端口或 Cloudflare Origin CA 统一收口到单网关后转发内网服务（`reverse_proxy 127.0.0.1:8096`），确保外网回包原路穿过光猫回传客户端；
- **Homelab 大流量线路挑选参考**：若家庭中常驻 AI Ollama/vLLM 镜像同步、Immich 原图备份库同步海外云对象存储以及多台电脑协作拉代码，周期消耗往往在 `200GB–600GB/月`。建议结合 [折后单价精算器](/projects/#cost-calculator) 到 [机场推荐](/airports/) 挑选全节点 `1.0x` 不限设备数、且港日美晚高峰连续下载稳态突破 `80–120 MB/s` 的大流量专线档位作为全家固定出网网关。
