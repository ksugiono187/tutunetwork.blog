export interface NavItem {
  label: string;
  href: string;
  description?: string;
  external?: boolean;
  children?: NavItem[];
}

export interface FooterColumn {
  title: string;
  links: { label: string; href: string; external?: boolean }[];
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
      { label: '精选机场推荐', href: '/airports/' },
      { label: '线路与选型对比', href: '/airports/compare/' },
      { label: '热门机场测评', href: '/reviews/' },
      { label: '科学上网教程', href: '/tutorials/' },
      { label: '苹果共享账号', href: '/apple-id/' },
      { label: '网络工具箱', href: '/tools/' },
    ],
  },
  {
    title: '博客档案',
    links: [
      { label: '全部文章', href: '/blog/' },
      { label: '专题专栏', href: '/series/' },
      { label: '分类目录', href: '/categories/' },
      { label: '标签索引', href: '/tags/' },
      { label: '时间归档', href: '/archives/' },
    ],
  },
  {
    title: '站点与订阅',
    links: [
      { label: '常见问题 FAQ', href: '/faq/' },
      { label: '实用工具实验室', href: '/projects/' },
      { label: '友情链接', href: '/friends/' },
      { label: '站内搜索', href: '/search/' },
      { label: '关于我们', href: '/about/' },
      { label: '站点地图', href: '/sitemap/' },
      { label: 'RSS 2.0 订阅', href: '/rss.xml' },
    ],
  },
];
