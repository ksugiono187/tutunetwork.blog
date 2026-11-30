export interface FriendItem {
  name: string;
  url: string;
  description: string;
  avatar?: string;
  tag?: string;
}

export const FRIENDS_LIST: FriendItem[] = [
  {
    name: '隐形人官网认证主站',
    url: 'https://yinxingren.blog',
    description: '本站 TOP 1 主推主力机场「隐形人」唯一官方认证发布与防假冒主站，全 IEPL 专线覆盖与 iOS Nextin (yxr) 生态支持。',
    tag: '官方认证',
  },
  {
    name: 'MetaCubeX (Mihomo) Wiki',
    url: 'https://wiki.metacubex.one/',
    description: '现代 Clash.Meta（Mihomo）核心官方文档，详解 DNS 分流、Fake-IP、GEOSITE 与代理组技术标准。',
    tag: '内核规范',
  },
  {
    name: 'Clash Verge Rev 官网',
    url: 'https://www.clashverge.dev/',
    description: '主流跨平台桌面开源代理客户端主页，支持规则覆写、url-test 自动切换与 TUN 虚拟网卡接管。',
    tag: '开源客户端',
  },
  {
    name: 'SagerNet sing-box',
    url: 'https://sing-box.sagernet.org/',
    description: '新一代通用网络代理平台规范文档与源码主页，统一覆盖路由分流、协议栈与轻量内核部署。',
    tag: '通用内核',
  },
  {
    name: 'OpenWrt 官方网站',
    url: 'https://openwrt.org/',
    description: '开源路由器与嵌入式网络操作系统主页，家用软路由与全屋透明代理网关（PassWall/HomeProxy）基石。',
    tag: '软路由系统',
  },
  {
    name: 'Cloudflare Radar',
    url: 'https://radar.cloudflare.com/',
    description: '全球互联网路由变化、TLS 1.3 采纳度、HTTP/3 趋势与骨干延迟权威观测中心。',
    tag: '网络观测',
  },
  {
    name: 'APNIC（亚太互联网络信息中心）',
    url: 'https://www.apnic.net/',
    description: '负责亚太地区 IP 地址、ASN 自治系统编号与 BGP 路由资源分配及测量研究的核心机构。',
    tag: '路由标准',
  },
  {
    name: 'Astro 官方文档',
    url: 'https://docs.astro.build',
    description: '现代内容驱动型 Web 框架，以零冗余 JS 和岛屿架构著称，支撑本站静态高速渲染。',
    tag: '框架基石',
  },
  {
    name: 'Tailwind CSS',
    url: 'https://tailwindcss.com',
    description: '原子化 CSS 工具集，助力构建高一致性、可维护的响应式双主题界面。',
    tag: '样式引擎',
  },
];

export const FRIEND_EXCHANGE_INFO = {
  name: '菟菟博客',
  url: 'https://tutunetwork.blog',
  description: '聚焦机场推荐、IEPL/IPLC 专线实测、科学上网教程与网络诊断工具的独立技术站点',
  avatar: 'https://tutunetwork.blog/images/tutu-logo.png',
  rss: 'https://tutunetwork.blog/rss.xml',
  requirements: [
    '以网络技术、自托管（OpenWrt/Docker/Linux）、代理开源工具或原创独立思考为主，长期更新且访问稳定；',
    '全站开启 HTTPS 访问，页面干净无赌博/色情/恶意弹窗广告，且未接入高风险垃圾链轮；',
    '申请互换请先贵站添加本站友链，再通过底部 Email（ksugiono187@gmail.com）或 GitHub Issue 提交站点信息。',
  ],
};
