import type { AccentTone } from '@/config/taxonomy';

export interface ShowcaseCard {
  badge: string;
  title: string;
  summary: string;
  highlights: string[];
  href: string;
  ctaLabel: string;
  tone: AccentTone;
}

export interface WikiConceptItem {
  term: string;
  subtitle: string;
  summary: string;
  href: string;
  tone: AccentTone;
}

/**
 * 首页精选摘要（仅作简明导览与分流入口，完整排行榜与深度分析集中承载于 /airports/）
 */
export const HOME_AIRPORT_TEASERS: ShowcaseCard[] = [
  {
    badge: '稳定主力方向',
    title: 'IPLC / IEPL 专线与多线中转方案概览',
    summary:
      '针对远程开发、跨境会议与晚高峰高稳定诉求，对比专线入口与常规公网链路在延迟抖动上的核心差异。',
    highlights: ['晚高峰抗拥堵特征', '多入口容灾切换思路', '主流客户端规则兼容'],
    href: '/airports/#ranking',
    ctaLabel: '前往排行榜查看详情',
    tone: 'indigo',
  },
  {
    badge: '选型对比参考',
    title: '日常流媒体、性价比与纯净出口挑选维度',
    summary:
      '围绕月付灵活度、按量套餐、地区节点覆盖及流媒体/AI 连通性，快速定位适合自己预算与习惯的方案类型。',
    highlights: ['计费方式避坑重点', '节点分布与解锁特征', '完整方案横向对比表'],
    href: '/airports/#comparison',
    ctaLabel: '查看机场推荐排行榜',
    tone: 'teal',
  },
];

export const AIRPORT_REVIEWS: ShowcaseCard[] = [
  {
    badge: '速率与丢包',
    title: '晚高峰 20:00–23:00 节点测速观察维度',
    summary:
      '持续梳理不同运营商宽带下的单线程/多线程吞吐、TCP 握手 RTT 与抖动指标，直观呈现高峰期实际承载能力。',
    highlights: ['三网延迟对比方法', '单线程峰值监测', '丢包率跟踪指标'],
    href: '/reviews/',
    ctaLabel: '进入测评体系',
    tone: 'amber',
  },
  {
    badge: '解锁与兼容',
    title: '流媒体与 AI 服务连通性评估框架',
    summary:
      '分析不同出口 IP 对常用视频平台、AI 服务接口及日常开发资源的访问可用性与 DNS 分流正确性。',
    highlights: ['DNS 分流准确性', 'IPv4/IPv6 双栈核查', '跨区解锁验证'],
    href: '/tags/%E7%BD%91%E7%BB%9C%E6%9E%B6%E6%9E%84/',
    ctaLabel: '阅读技术说明',
    tone: 'rose',
  },
  {
    badge: '运营健康度',
    title: '订阅可用性与长期服务维护观察清单',
    summary:
      '从备用订阅域名、客户端一键导入兼容度、工单响应机制与长期维护透明度评估服务可靠度。',
    highlights: ['备用域名容灾', '客户端适配完整度', '维护公告透明度'],
    href: '/reviews/',
    ctaLabel: '查看完整测评标准',
    tone: 'indigo',
  },
];

export const BEGINNER_TUTORIALS: ShowcaseCard[] = [
  {
    badge: 'Step 01 · 基础入门',
    title: '科学上网原理与常见协议全解',
    summary:
      '快速弄懂订阅链接、代理节点、IPLC/IEPL 专线与 TLS 1.3 / DoH 安全标准之间的协作关系，少走配置弯路。',
    highlights: ['节点与订阅机制', '常见传输协议与专线差异', 'Rule 智能分流原则'],
    href: '/blog/proxy-protocols-and-routing-basics/',
    ctaLabel: '阅读原理详解',
    tone: 'indigo',
  },
  {
    badge: 'Step 02 · 客户端实战',
    title: '多平台客户端导入与规则分流指南',
    summary:
      '涵盖 Windows、macOS、iOS 与 Android 正版官方下载渠道、一键导入订阅、url-test 自动测速与 TUN 模式实战避坑。',
    highlights: ['官方安全渠道清单', 'url-test 自动测速择优', '系统代理与 TUN 选择'],
    href: '/blog/clash-verge-rev-singbox-client-guide/',
    ctaLabel: '查看配置实战',
    tone: 'teal',
  },
  {
    badge: 'Step 03 · 排错进阶',
    title: 'DNS 泄漏排查与连接延迟优化',
    summary:
      '通过 DoH（RFC 8484）加密解析、Fake-IP 配置及 dig / openssl / mtr 诊断命令，快速定位打不开网页或延迟过高原因。',
    highlights: ['DoH 与 Fake-IP 原理', 'dig / mtr 命令实战', '系统代理冲突恢复'],
    href: '/blog/dns-leak-prevention-and-latency-tuning/',
    ctaLabel: '学习排错方法',
    tone: 'sky',
  },
];

export const NETWORK_WIKI_ITEMS: WikiConceptItem[] = [
  {
    term: 'DNS 解析与 DoH / DoT',
    subtitle: 'Domain Name System',
    summary: '理解域名解析污染、加密 DNS 查询与国内外分流解析的核心原理。',
    href: '/tags/dns/',
    tone: 'indigo',
  },
  {
    term: 'TLS 握手与传输安全',
    subtitle: 'Transport Layer Security',
    summary: '了解 HTTPS 加密握手过程、ALPN 协商与证书链校对方式。',
    href: '/blog/network-framework-roadmap/',
    tone: 'teal',
  },
  {
    term: '路由跃点与 RTT 延迟',
    subtitle: 'Routing & Latency',
    summary: '分清直连线路、BGP 优化线路与专线中转在延迟与丢包上的本质差异。',
    href: '/categories/network/',
    tone: 'sky',
  },
  {
    term: '静态站点与边缘分发',
    subtitle: 'CDN & Edge Hosting',
    summary: '探索如何利用 Cloudflare Pages 与 Nginx 构建高速稳定的个人站点。',
    href: '/blog/selfhost-static-deploy-guide/',
    tone: 'amber',
  },
];
