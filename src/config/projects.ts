export interface ProjectItem {
  title: string;
  slug: string;
  summary: string;
  category: '测算比价' | '分流配置' | '本地体检' | '连通诊断';
  status: '已上线' | '规划中';
  href: string;
  external?: boolean;
  tags: string[];
}

/**
 * 科学上网实用工具实验室注册表（`/projects/` 与 `/tools/` 共用索引）
 */
export const PROJECTS_LIST: ProjectItem[] = [
  {
    title: '机场优惠折后价 & 单 GB 成本计算器',
    slug: 'cost-calculator',
    summary:
      '自动汇总全站收录品牌全部量化套餐与专属优惠码，按流量门槛、月均预算与计费周期筛选折后单 GB 最低方案。',
    category: '测算比价',
    status: '已上线',
    href: '/projects/#cost-calculator',
    tags: ['Pricing', 'Published Plans', 'Coupons'],
  },
  {
    title: 'Clash / Mihomo 分流与 url-test 生成器',
    slug: 'clash-generator',
    summary:
      '一键勾选 AI 大模型、流媒体精选、香港/日本自动容错测速组及 DNS 防泄漏配置，直接复制或下载现成 YAML 片段。',
    category: '分流配置',
    status: '已上线',
    href: '/projects/#clash-generator',
    tags: ['Mihomo', 'YAML', 'url-test'],
  },
  {
    title: '订阅文本 & 节点列表本地体检工具',
    slug: 'sub-inspector',
    summary:
      '纯浏览器内存解析 Base64 订阅内容或代理 URI / YAML 节点段，统计地区分布、协议占比与高倍率节点警告（零上传）。',
    category: '本地体检',
    status: '已上线',
    href: '/projects/#sub-inspector',
    tags: ['Zero Upload', 'Base64', 'Audit'],
  },
  {
    title: '浏览器端多站点连通性与延迟自检',
    slug: 'network-check',
    summary:
      '手动触发浏览器本地多域名 HTTPS 握手连通与响应耗时自检，快速区分国内基准直连与海外开发/AI 访问状态。',
    category: '连通诊断',
    status: '已上线',
    href: '/projects/#network-check',
    tags: ['HTTP RTT', 'Self-Check', 'Client-side'],
  },
];
