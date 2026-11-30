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
    name: 'Astro 官方文档',
    url: 'https://docs.astro.build',
    description: '现代内容驱动型 Web 框架，以零冗余 JS 和岛屿架构著称。',
    tag: '框架基石',
  },
  {
    name: 'Tailwind CSS',
    url: 'https://tailwindcss.com',
    description: '原子化 CSS 工具集，助力构建高一致性、可维护的响应式界面。',
    tag: '样式引擎',
  },
];

export const FRIEND_EXCHANGE_INFO = {
  name: '菟菟博客',
  url: 'https://tutunetwork.blog',
  description: '技术笔记、网络架构与高信噪比数字花园',
  avatar: 'https://tutunetwork.blog/images/tutu-logo.png',
  rss: 'https://tutunetwork.blog/rss.xml',
  requirements: [
    '以原创技术、工程、工具或独立思考文章为主，内容健康且稳定可访问；',
    '支持 HTTPS 访问，页面简洁无恶意弹窗广告；',
    '建议先添加本站友链，再通过邮件或 GitHub Issue 提交您的站点信息。',
  ],
};
