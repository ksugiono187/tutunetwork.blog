export interface SocialLink {
  label: string;
  href: string;
  icon: 'github' | 'telegram' | 'mail' | 'rss' | 'globe';
  external?: boolean;
}

export interface GiscusConfig {
  enabled: boolean;
  repo: string;
  repoId: string;
  category: string;
  categoryId: string;
  mapping?: 'pathname' | 'url' | 'title' | 'og:title';
  lang?: string;
}

export const SITE_CONFIG = {
  /** 主站核心信息 */
  name: '菟菟博客',
  enName: 'Tutu Blog',
  domain: 'tutunetwork.blog',
  url: 'https://tutunetwork.blog',
  indexNowKey: 'af28938d27131ea31f41cca237312124',
  tagline: '机场推荐 · 科学上网 · VPN评测与网络工具',
  description:
    '菟菟博客专注于科学上网指南、VPN服务测评、网络工具与网络知识分享，提供实用配置教程、网络服务体验及专业技术参考。',
  heroEyebrow: '菟菟博客 · 科学上网、VPN测评与网络知识主站',
  heroTitle: '科学上网指南与网络资源分享',
  heroIntro:
    '菟菟博客专注于科学上网指南、VPN服务测评、网络工具与网络知识分享，提供实用配置教程、网络服务体验及专业技术参考。通过系统化的实操指南与多维度观察，帮助读者高效完成配置与工具选型。',
  seo: {
    homeTitle: '菟菟博客｜科学上网指南、VPN测评与网络工具',
    homeDescription:
      '菟菟博客专注于科学上网指南、VPN服务测评、网络工具与网络知识分享，提供实用配置教程、网络服务体验及专业技术参考。',
    homeKeywords: '机场推荐,科学上网,科学上网指南,VPN测评,网络工具,网络知识,菟菟博客',
    airportsTitle: '机场推荐排行榜（2026）：优质机场与线路对比',
    airportsDescription:
      '精选优质机场推荐，整理不同机场的线路质量、节点表现、套餐价格与稳定性，为用户提供实用的机场选择与横向对比参考。',
    airportsKeywords: '机场推荐,优质机场推荐,稳定机场,性价比机场,顶级机场,高端机场,机场测评',
  },
  language: 'zh-CN',
  locale: 'zh_CN',
  /** 每页文章数量 */
  postsPerPage: 9,
  /** 首页展示最新文章数量 */
  homeLatestCount: 6,
  /** 建站年份（用于页脚版权） */
  sinceYear: 2026,
  icp: '', // 可选：如需备案号可在此填写
  /** 作者信息 */
  author: {
    name: '菟菟',
    role: '科学上网指南与网络技术作者',
    bio: '专注于科学上网配置教程、VPN 服务测评、网络诊断工具整理与跨境网络基础知识沉淀，坚持提供可复现、清晰实用的技术参考。',
    avatar: '/images/tutu-logo.png',
    location: 'tutunetwork.blog',
    email: 'ksugiono187@gmail.com',
    principles: [
      {
        title: '实测与可复现',
        description: '每篇配置教程与网络评测尽量附带操作环境、前置条件与验证命令，拒绝无依据的空泛结论。',
      },
      {
        title: '清晰与结构化分工',
        description: '将入门指南、VPN 横向对比、机场推荐榜单与排错工具清晰拆分，便于按实际需求快速检索。',
      },
      {
        title: '轻量、实用、安全优先',
        description: '整理网络工具与传输安全基础知识，帮助读者理解原理并稳妥完成日常客户端配置。',
      },
    ],
  },
  /** 社交链接 */
  telegram: {
    label: 'Telegram',
    href: 'https://t.me/tutunetwork',
  },
  socials: [
    {
      label: 'Telegram',
      href: 'https://t.me/tutunetwork',
      icon: 'telegram',
      external: true,
    },
    {
      label: 'GitHub',
      href: 'https://github.com/ksugiono187/tutunetwork.blog',
      icon: 'github',
      external: true,
    },
    {
      label: 'Email',
      href: 'mailto:ksugiono187@gmail.com',
      icon: 'mail',
      external: false,
    },
    {
      label: 'RSS 订阅',
      href: '/rss.xml',
      icon: 'rss',
      external: false,
    },
  ] as SocialLink[],
  /** 评论系统配置（开箱即用 Giscus 适配器，填入仓库信息并设 enabled: true 即可启用） */
  comments: {
    enabled: false,
    repo: 'ksugiono187/tutunetwork.blog',
    repoId: '',
    category: 'Announcements',
    categoryId: '',
    mapping: 'pathname',
    lang: 'zh-CN',
  } satisfies GiscusConfig,
};
