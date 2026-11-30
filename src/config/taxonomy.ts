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
    title: '2026 机场推荐选型与实测百科',
    subtitle: 'Airport Selection',
    description:
      '聚焦全站核心「机场推荐」方向，系统梳理 14 家主流 IEPL/IPLC 专线机场的 60 节点晚高峰测速对比、官方认证防伪、年付保活与大流量折后单价精算。',
    tone: 'amber',
  },
  'blog-architecture': {
    slug: 'blog-architecture',
    title: '主站博客架构实战',
    subtitle: 'Site Architecture',
    description: '从技术选型、信息架构、阅读体验到 SEO 与部署上线的完整主站搭建指南。',
    tone: 'indigo',
  },
  'network-handbook': {
    slug: 'network-handbook',
    title: '现代网络工程手册',
    subtitle: 'Network Handbook',
    description: '面向开发者的网络底层原理、排错清单与安全连接实践。',
    tone: 'teal',
  },
  'client-tutorials': {
    slug: 'client-tutorials',
    title: '全端客户端实战教程',
    subtitle: 'Client Guides',
    description:
      '覆盖 Windows、macOS、Android、iOS、OpenWrt 软路由及主机游戏联机的全平台客户端安装、TUN 接管与规则配置实战。',
    tone: 'sky',
  },
  'developer-crossborder-ops': {
    slug: 'developer-crossborder-ops',
    title: '科研外贸与终端效率专栏',
    subtitle: 'Workflow & Ops',
    description:
      '针对 Git/Docker 终端代理、外贸多账号独立 IP 防关联、流媒体分流与高性价比长期预算规划的实用实战合集。',
    tone: 'rose',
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
