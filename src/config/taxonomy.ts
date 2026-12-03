export type AccentTone = 'indigo' | 'teal' | 'rose' | 'amber' | 'sky';

export interface CategoryMeta {
  slug: string;
  name: string;
  description: string;
  tone: AccentTone;
}

export interface SeriesMeta {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  tone: AccentTone;
  order?: number;
  readingGuide?: string;
  related?: string[];
}

/**
 * 分类元数据配置：
 * - slug 为 URL 路径与 frontmatter 中 `category` 推荐使用的标识（也支持直接使用中文或任意新分类）
 * - 未在此显式声明的新分类也会自动生成默认展示样式与专属路由
 */
export const CATEGORIES: Record<string, CategoryMeta> = {
  engineering: {
    slug: 'engineering',
    name: '工程架构',
    description: '前端框架选型、网站性能工程、开发工作流与架构设计思考。',
    tone: 'indigo',
  },
  network: {
    slug: 'network',
    name: '网络与协议',
    description: 'DNS、路由策略、HTTPS/TLS、网络诊断与跨境连接基础知识。',
    tone: 'teal',
  },
  selfhost: {
    slug: 'selfhost',
    name: '自托管实践',
    description: 'Docker 容器化、Linux 运维、反向代理与高可用个人服务部署。',
    tone: 'sky',
  },
  tools: {
    slug: 'tools',
    name: '工具与效率',
    description: '高效率软件、命令行工作流、自动化脚本与个人数字工具箱。',
    tone: 'amber',
  },
  notes: {
    slug: 'notes',
    name: '随笔思考',
    description: '长期主义写作、读书笔记、产品观察与数字花园维护记录。',
    tone: 'rose',
  },
};

export const SERIES_META: Record<string, SeriesMeta> = {
  'airport-selection-guide': {
    slug: 'airport-selection-guide',
    title: '机场选型与资料核验',
    subtitle: 'Airport Selection',
    description:
      '围绕选购流程、预算与套餐比较、入口核对和资料来源展开；历史资料中的价格与性能描述需要结合原文证据说明及服务方现行信息核验。',
    tone: 'amber',
    order: 1,
    readingGuide: '新用户先读选购与订阅导入教程，再查看资料来源说明；比较线路表现时，转到测速与线路诊断专栏建立自己的对照记录。',
    related: ['client-tutorials', 'speedtest-and-line-diagnostics'],
  },
  'blog-architecture': {
    slug: 'blog-architecture',
    title: '主站博客架构实战',
    subtitle: 'Site Architecture',
    description: '从技术选型、信息架构、阅读体验到 SEO 与部署上线的完整主站搭建指南。',
    tone: 'indigo',
    order: 8,
    readingGuide: '先了解主站结构与内容规范，再阅读静态部署和边缘托管实践，按自己的托管环境选择章节。',
    related: ['developer-crossborder-ops', 'network-handbook'],
  },
  'network-handbook': {
    slug: 'network-handbook',
    title: '网络协议与线路原理',
    subtitle: 'Network Handbook',
    description: '解释代理订阅、传输协议、跨境路由与互联机制，为客户端配置和线路诊断提供基础概念。',
    tone: 'teal',
    order: 7,
    readingGuide: '从代理与路由基础开始，再阅读协议比较和跨境互联。需要实际操作时，可继续进入客户端、测速或故障排查专栏。',
    related: ['client-tutorials', 'dns-and-privacy', 'speedtest-and-line-diagnostics', 'network-troubleshooting'],
  },
  'client-tutorials': {
    slug: 'client-tutorials',
    title: '客户端安装与配置',
    subtitle: 'Client Guides',
    description:
      '按桌面、手机与路由器平台整理安装、订阅导入、TUN 接管、规则分流和配置覆写教程。',
    tone: 'sky',
    order: 2,
    readingGuide: '先选择与你设备对应的安装教程，完成基本连接后再学习规则与覆写；订阅已经报错时，直接进入网络故障排查专栏。',
    related: ['network-troubleshooting', 'dns-and-privacy'],
  },
  'dns-and-privacy': {
    slug: 'dns-and-privacy',
    title: 'DNS、双栈与隐私检查',
    subtitle: 'DNS & Privacy',
    description: '梳理 DNS 解析路径、IPv4/IPv6 双栈、WebRTC 与出口信息检查，区分可见线索、接管范围和结论边界。',
    tone: 'teal',
    order: 3,
    readingGuide: '先确认谁在解析与转发，再检查 IPv6、WebRTC 和出口信息；不要把单个检测标签当成匿名或安全认证。',
    related: ['client-tutorials', 'network-troubleshooting'],
  },
  'speedtest-and-line-diagnostics': {
    slug: 'speedtest-and-line-diagnostics',
    title: '测速与线路诊断',
    subtitle: 'Speed & Line Diagnostics',
    description: '从浏览器测速、本地接入和游戏联机，到晚高峰交错对照与工具边界，学习如何记录并解释线路表现。',
    tone: 'amber',
    order: 4,
    readingGuide: '先读测速方法，排除 Wi-Fi 或有线接入差异，再安排晚高峰对照；游戏场景另看 UDP、NAT 与抖动排查。',
    related: ['airport-selection-guide', 'network-troubleshooting'],
  },
  'network-troubleshooting': {
    slug: 'network-troubleshooting',
    title: '网络故障排查',
    subtitle: 'Network Troubleshooting',
    description: '按订阅失败、断网、网页异常、视频卡顿、流式中断、证书与连接复用等症状定位问题，并整理可复核的诊断材料。',
    tone: 'rose',
    order: 5,
    readingGuide: '直接选择与你症状相符的章节；不必从头通读。完成最小对照后，再用末章取证流程整理需要提交给维护者的材料。',
    related: ['client-tutorials', 'dns-and-privacy', 'speedtest-and-line-diagnostics'],
  },
  'developer-crossborder-ops': {
    slug: 'developer-crossborder-ops',
    title: '终端与跨境应用实践',
    subtitle: 'Workflow & Ops',
    description:
      '整理 Git、包管理器、Docker 与 NAS 出网，以及科研、电商和流媒体使用场景；各项能力与限制以原文说明和实际业务验证为准。',
    tone: 'rose',
    order: 6,
    readingGuide: '开发与自托管用户从终端代理、NAS 出网开始；其他读者按自己的科研、电商或媒体场景选择阅读，并核对历史资料的适用条件。',
    related: ['client-tutorials', 'network-troubleshooting', 'blog-architecture'],
  },
};

export function getCategoryMeta(key: string): CategoryMeta {
  if (CATEGORIES[key]) {
    return CATEGORIES[key];
  }
  const byName = Object.values(CATEGORIES).find((item) => item.name === key);
  if (byName) return byName;

  return {
    slug: key.toLowerCase().replace(/\s+/g, '-'),
    name: key,
    description: `${key} 分类下的全部技术文章与笔记。`,
    tone: 'indigo',
  };
}

export function getSeriesMeta(key: string): SeriesMeta {
  if (SERIES_META[key]) {
    return SERIES_META[key];
  }
  return {
    slug: key.toLowerCase().replace(/\s+/g, '-'),
    title: key,
    subtitle: 'Topic Series',
    description: `${key} 专题系列文章合集，按阅读顺序系统呈现。`,
    tone: 'teal',
  };
}
