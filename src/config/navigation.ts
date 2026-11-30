export interface NavItem {
  label: string;
  href: string;
  description?: string;
  external?: boolean;
  children?: NavItem[];
}

export interface FooterColumn {
  title: string;
  links: { label: string; href: string; emoji?: string; external?: boolean }[];
}

export const HEADER_NAV: NavItem[] = [
  {
    label: '首页',
    href: '/',
  },
  {
    label: '机场推荐',
    href: '/airports/',
  },
  {
    label: '机场测评',
    href: '/reviews/',
  },
  {
    label: '科学上网',
    href: '/tutorials/',
  },
  {
    label: '网络工具',
    href: '/tools/',
  },
  {
    label: '苹果共享账号',
    href: '/apple-id/',
  },
  {
    label: '关于我们',
    href: '/about/',
  },
];

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: '内容导览',
    links: [
      { label: '精选机场推荐', href: '/airports/', emoji: '👑' },
      { label: '线路与选型对比', href: '/airports/compare/', emoji: '📈' },
      { label: '热门机场测评', href: '/reviews/', emoji: '⚡' },
      { label: '科学上网教程', href: '/tutorials/', emoji: '📖' },
      { label: '苹果共享账号', href: '/apple-id/', emoji: '🍎' },
      { label: '网络工具箱', href: '/tools/', emoji: '🧰' },
    ],
  },
  {
    title: '博客档案',
    links: [
      { label: '全部文章', href: '/blog/', emoji: '📝' },
      { label: '专题专栏', href: '/series/', emoji: '📚' },
      { label: '分类目录', href: '/categories/', emoji: '📂' },
      { label: '标签索引', href: '/tags/', emoji: '🔖' },
      { label: '时间归档', href: '/archives/', emoji: '📅' },
    ],
  },
  {
    title: '站点与订阅',
    links: [
      { label: '常见问题 FAQ', href: '/faq/', emoji: '💡' },
      { label: '实用工具实验室', href: '/projects/', emoji: '🧪' },
      { label: '友情链接', href: '/friends/', emoji: '🤝' },
      { label: '站内搜索', href: '/search/', emoji: '🔍' },
      { label: '关于我们', href: '/about/', emoji: '🐰' },
      { label: '站点地图', href: '/sitemap/', emoji: '🧭' },
      { label: 'RSS 2.0 订阅', href: '/rss.xml', emoji: '📡' },
    ],
  },
];
