import { FEATURED_AIRPORT_BRANDS } from '@/config/airports';
import type { AccentTone } from '@/config/taxonomy';

export type FaqCategoryKey = 'brands' | 'selection' | 'coupon' | 'nextin' | 'clients' | 'policy';

export interface FaqCategoryMeta {
  key: FaqCategoryKey;
  label: string;
  description: string;
  tone: AccentTone;
}

export interface FaqItem {
  id: string;
  category: FaqCategoryKey;
  question: string;
  answer: string;
  copyChip?: {
    label: string;
    value: string;
  };
  relatedLink?: {
    label: string;
    href: string;
  };
  secondaryLink?: {
    label: string;
    href: string;
  };
  defaultOpen?: boolean;
}

export const FAQ_CATEGORIES: FaqCategoryMeta[] = [
  {
    key: 'brands',
    label: '品牌比较与测速',
    description: '按地区、延迟、下载速度和套餐条件比较品牌。',
    tone: 'indigo',
  },
  {
    key: 'selection',
    label: '购买与套餐选型',
    description: '周期订阅与买断流量包差异、年付入门成本、单 GB 性价比与防失联跳板指引。',
    tone: 'teal',
  },
  {
    key: 'coupon',
    label: '优惠码与折扣规则',
    description: '各品牌优惠码、流量刷新周期与计费倍率说明。',
    tone: 'sky',
  },
  {
    key: 'nextin',
    label: 'iOS Nextin (yxr)',
    description: '苹果端 Nextin 下载安全、站点识别码 yxr 登录及节点测速问题。',
    tone: 'amber',
  },
  {
    key: 'clients',
    label: '多端客户端与排错',
    description: 'Windows / macOS / Android 官方渠道、url-test 自动避坑、TUN 与 DNS 防泄漏。',
    tone: 'indigo',
  },
  {
    key: 'policy',
    label: '使用规范与售后说明',
    description: '设备并发风控、1–2 台限设备档与不限设备区别、晚高峰波动处理与售后参考。',
    tone: 'rose',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  // 品牌比较与测速
  {
    id: 'faq-9-brands-overview',
    category: 'brands',
    question: '如何按预算、常用地区和测速记录选择机场？',
    answer:
      '先列出每月流量、设备数和常用地区，再从能按月试用的方案中挑选。低频备用可以看无忧链接或唯兔云的年付与一次性方案。常用地区固定时，按品牌详情页的同地区节点均速和建连延迟对比，再用自己的网络在晚高峰复测。',
    relatedLink: { label: '在机场推荐榜单查看品牌详情', href: '/airports/' },
    secondaryLink: { label: '打开折后单 GB 性价比计算器', href: '/projects/#cost-calculator' },
    defaultOpen: true,
  },
  {
    id: 'faq-yinxingren-official-site',
    category: 'brands',
    question: '本站收录的隐形人域名是什么？推广入口和优惠码如何核对？',
    answer:
      '本站收录域名为 yinxingren.blog，当前未随站点公开可确认品牌授权或唯一性关系的材料。本站部分入口含推广参数，例如 varnexa.invisibleaff.com/#/?code=0OBCs4tt；访问前请独立核对服务方来源。优惠码 tutunetwork888 和折扣为历史收录信息，是否有效、适用次数与实际金额以结算页为准。',
    copyChip: { label: '复制隐形人 8 折码', value: 'tutunetwork888' },
    relatedLink: { label: '查看隐形人资料与九档方案', href: '/airports/yinxingren/' },
    defaultOpen: true,
  },
  {
    id: 'faq-peak-benchmark-ranking',
    category: 'brands',
    question: '12 月 11 日的晚高峰样本里，哪些品牌延迟低、下载快？',
    answer:
      '这批截图覆盖 13 家品牌，每家 60 个节点。隐形人样本的平均 TLS RTT 为 57.3 ms，平均下载 110.22 MB/s，最高短时峰值 226.40 MB/s。唯兔云平均下载 73.85 MB/s，全球云平均 TLS RTT 为 61.6 ms。各品牌测量时刻不同，选购时应比较自己常用地区的均速、峰值和 HTTPS 建连延迟。单次测速无法评估长期稳定性。',
    relatedLink: { label: '查看机场推荐各品牌测速解析汇总', href: '/airports/' },
    secondaryLink: { label: '对比路线技术与梯队矩阵', href: '/airports/compare/' },
  },
  {
    id: 'faq-budget-annual-picks',
    category: 'brands',
    question: '平时用量不大，哪些年付入门方案值得对照？',
    answer:
      '可以先比较无忧链接 MINI（¥79/年，40 GB/月）、唯兔云年付限量款（参考 ¥79.90/年，45 GB/月）、飞猫云学生版（¥84/年，50 GB/月）和梯子云（¥89/年，60 GB/月）。确认流量刷新日、限量档是否在售、设备数和首年实付后，再比较长期成本。',
    relatedLink: { label: '在计算器对比全部年付折后均价', href: '/projects/#cost-calculator' },
    secondaryLink: { label: '前往机场推荐榜单挑选', href: '/airports/' },
  },
  {
    id: 'faq-high-traffic-value',
    category: 'brands',
    question: '如果每月需要 300GB～2TB 超大流量看 4K 视频或团队开发下载，哪几家大流量月付单 GB 最划算？',
    answer:
      '按官方定价与本站优惠规则实测换算：月租 1.8TB 超低单价亮点看「跨界云」旗舰巨无霸 1.8TB（月付原价仅 ¥130，配合年付八折仅 ¥104/月即约 ¥0.058/GB，且可核验叠加 kuajie）及「浪网 WaveNet」商业级 2.0TB 档（原价 ¥200/月，配合 8 折码 lw888 折后 ¥160，折合仅 ¥0.080/GB）；1TB 大流量性价比还有「无忧链接」1TB 超级大包（¥117/月，可用 wuyou666）与「闪跃 FlashLeap」1TB 超大包（¥134/月）；中等主力 300GB–600GB 可比对「大佬云」凌云 300GB（7 折码 dly88 实付 ¥30.10/月）与御云 600GB（折后 ¥51.10/月）、「微风网络」500GB（9 折实付 ¥49.50）及「飞V」「隐形人」「暮光/灵动云」1.5TB–1.8TB 旗舰档。',
    relatedLink: { label: '按流量与单 GB 成本实时排序', href: '/projects/#cost-calculator' },
    secondaryLink: { label: '查看跨界云 1.8TB 与浪网 2.0TB 专页', href: '/airports/kuajie/#plans' },
  },
  {
    id: 'faq-native-isp-ai-streaming',
    category: 'brands',
    question: '需要长期调用 ChatGPT / Claude、运营 TikTok 或对原生双 ISP / 独享 IP 有刚需，应该重点选哪几家？',
    answer:
      '对 IP 纯净度与风控敏感场景可按需求对应挑选：1）日常低风控原生双 ISP 路线可优先对比「微风网络 Breezenet」（全 IPLC + 原生双 ISP 纯净出口）与「飞猫云」（15+ 地区原生双 ISP，且 60 节点测速中美国 10 条与新加坡 10 条 100% 无慢点），以及「隐形人」（全系标注支持 Netflix / Disney+ / ChatGPT / GitHub Copilot 原生解锁）与 AI 特化路线「灵猫」「跨界云」「Firefly机场」；2）若需要独享商业/原生 IP 用于直播、跨境店铺或团队隔离，可重点核对「隐形人」王者定制版（¥680/月 · 500GB）、「飞V」原生 IP 独享黄金专线（¥680/月 · 500GB）、「无忧链接」专业级定制（¥680/月 · 500GB）、「浪网 / 梯子云」（¥680/月）以及「灵猫」极速定制档（¥999/月）。',
    relatedLink: { label: '查看微风网络双 ISP 详情与测速', href: '/airports/breezenet/' },
    secondaryLink: { label: '查看飞V 原生 IP 独享黄金专线', href: '/airports/flyv/#plans' },
  },
  {
    id: 'faq-fullcone-gaming-nat',
    category: 'brands',
    question: '外服联机或语音通话时，如何看测速图里的 FullCone？',
    answer:
      'FullCone 是该节点在报告里的 UDP 探测结果，主机的 NAT 状态还受家用路由、运营商和客户端影响。先在目标地区挑两三个节点，用同一个游戏或语音应用验证联机，再比较往返延迟、抖动和丢包。标为 Unknown 的节点需要用实际应用复测。',
    relatedLink: { label: '查看 Firefly UDP 测速记录', href: '/airports/firefly/#benchmark' },
    secondaryLink: { label: '查看飞V UDP 测速记录', href: '/airports/flyv/#benchmark' },
  },

  // 2. 购买与套餐选型
  {
    id: 'faq-plan-choice',
    category: 'selection',
    question: '隐形人共有 9 档配套方案，新手和日常主力应该如何挑选不浪费？',
    answer:
      '如果主要用于轻度检索、查阅资料或长期备用，首选入门年付「星耀风暴 365天不熄」（¥109/年，每月 80GB，全节点 1x 不限速）；若每天观看高清视频、使用网课与 AI 工具，可按月消耗选择「白银纪元」（¥24/月·144GB）或均衡主力「黄金序列」（¥48/月·360GB）；高并发下载、团队共享或跨境电商建议直选「铂金至臻」（750GB）、「钻石穹顶」（1.6TB）或商业独享「王者定制版」（¥680/月·500GB）。',
    relatedLink: { label: '对照隐形人九档 3×3 对比框架', href: '/airports/yinxingren/#plans' },
  },
  {
    id: 'faq-cycle-vs-onetime',
    category: 'selection',
    question: '月付/年付「周期订阅」和「一次性不限时流量包」有什么核心区别？',
    answer:
      '周期订阅按月或按每 30 天刷新流量，单 GB 成本更低，适合每天都稳定上网、追剧或开发的长期使用者（14 家主流周期订阅绝大部分不限制同时在线设备数，仅跨界云季付轻云 Lite 特例限 2 台）；一次性不限时/永久流量包则一次性买断总流量、无过期时间限制、用完为止，非常适合出差应急、冷备替补或几个月才用一次的低频用户（需留意隐形人买断包限 1/2/3 台、浪网 180GB 独立 IP 包限 1 台）。',
    relatedLink: { label: '查看隐形人三款一次性买断包详情', href: '/airports/yinxingren/#plan-onetime-mini' },
  },
  {
    id: 'faq-onetime-all-brands',
    category: 'selection',
    question: '想买一次性流量包，应该比较哪些规格？',
    answer:
      '先看总流量、有效期、设备数和用完后的处理方式。本站收录的入门示例有无忧链接 100 GB（¥98）、Firefly 100 GB（¥100）、灵猫 100 GB（¥100），也可以看唯兔云的 100、200 或 500 GB 一次性包。购买前确认结算页面是否写明有效期与设备限制。',
    relatedLink: { label: '在计算器切换「永久 / 一次性不限时」比价', href: '/projects/#cost-calculator' },
  },
  {
    id: 'faq-portal-domain-detection',
    category: 'selection',
    question: '点击直达链接后先跳出「多线测速」、域名列表或「验证码访问检查」，是否正常？',
    answer:
      '完全正常，这是各品牌官方为绕过域名阻断并保留邀请/优惠追踪所部署的防失联机制：1）「暮光」「微风」「大佬云」「飞V」「浪网」「灵动云」「梯子云」「Firefly机场（3 线）」「灵猫（7 线）」「无忧链接（10 线）」「跨界云（6 线）」普遍使用自动探针跳转页，稍候数秒即自动进入最快可用注册面板并带入邀请码；2）「飞猫云」会展示 5 条域名由您手动点击「访问」再点「进入」；3）「闪跃 FlashLeap」会在 6 线自动测速跳转前加设 1 次 4 位数字验证码安全人机验证，正确填写即可顺利注册。建议收藏本站原始链接以防域名轮换失联。',
    relatedLink: { label: '查看各品牌注册步骤指引', href: '/airports/' },
  },
  {
    id: 'faq-iepl-vs-transit',
    category: 'selection',
    question: 'IEPL、IPLC 与公网中转在晚高峰有什么差别？',
    answer:
      'IEPL 和 IPLC 描述线路的交付方式，公网中转的路径则受上下游网络和路由影响。接入运营商、终端和出口负载也会影响实际表现。对比时保持同一设备、运营商、目标地区和应用，分别记录建连延迟、下载均速与波动。',
    relatedLink: { label: '阅读四种线路技术原理深度对比', href: '/airports/compare/' },
  },

  // 3. 优惠码与折扣规则
  {
    id: 'faq-all-brand-coupons',
    category: 'coupon',
    question: '本站收录的机场优惠码有哪些？',
    answer:
      '本站整理的结算码包括' + FEATURED_AIRPORT_BRANDS.filter((brand) => brand.couponCode && !brand.couponLabel?.includes('邀请')).map((brand) => `${brand.name}「${brand.couponCode}」`).join('、') + '。适用套餐、抵扣金额和有效期请以结算页为准。',
    relatedLink: { label: '打开全部品牌折后价格计算器', href: '/projects/#cost-calculator' },
    secondaryLink: { label: '返回排行榜一键复制优惠码', href: '/airports/' },
    defaultOpen: true,
  },
  {
    id: 'faq-coupon-usage',
    category: 'coupon',
    question: '隐形人专属 8 折优惠码 tutunetwork888 怎么使用？有使用次数限制吗？',
    answer:
      '隐形人专属优惠码 tutunetwork888 可享受 8 折优惠，并且无使用次数限制（首单购买、加购或后续再次续费下单均可无限次复用）。点击本站卡片「复制优惠码」保存后，通过专属链接（varnexa.invisibleaff.com/#/?code=0OBCs4tt）进入官方控制台结算页输入粘贴并核验，确认 8 折折扣生效后再付款即可；收录域名（请独立核验）为 yinxingren.blog。',
    copyChip: { label: '复制 8 折不限次码', value: 'tutunetwork888' },
    relatedLink: { label: '查看隐形人三步注册开通步骤', href: '/airports/yinxingren/' },
  },
  {
    id: 'faq-traffic-refresh',
    category: 'coupon',
    question: '年付、月付套餐的流量是每月 1 号固定清零，还是从购买日算每 30 天刷新？',
    answer:
      '周期包可能按账单日、固定日期或固定天数刷新，具体看套餐规则。确认刷新日以及买年付后流量是按月发放还是一次到账。如流量提前用完，再核对控制台能否重置或升级。',
    relatedLink: { label: '核对星耀风暴流量规则', href: '/airports/yinxingren/#plan-starlight-365' },
  },
  {
    id: 'faq-multiplier-rule',
    category: 'coupon',
    question: '节点名称里常说的「1x 计费倍率」是什么意思？可以用什么工具排查自己节点有没有被 2x–5x 扣流？',
    answer:
      '1× 通常表示传输多少就扣多少，2× 表示以两倍计入套餐额度。客户端节点名可能没有标注倍率，可先用本站的本地体检查节点文字，再用少量测试流量与控制台扣量对照。',
    relatedLink: { label: '使用订阅节点本地体检工具排查倍率', href: '/projects/#sub-inspector' },
    secondaryLink: { label: '了解 Rule 规则分流节流技巧', href: '/blog/proxy-protocols-and-routing-basics/' },
  },

  // 4. iOS Nextin (yxr)
  {
    id: 'faq-nextin-site-code',
    category: 'nextin',
    question: '苹果手机用 Nextin 客户端里的站点识别码 yxr 是什么？怎么用最省事？',
    answer:
      'Nextin 是基于 Clash Meta (Mihomo) 内核开发的 iOS 客户端（NEXTIN INC 出品）。它支持「站点识别码」免配置接入：无需在浏览器和客户端之间来回复制粘贴长长的订阅链接，首次打开 App 输入隐形人专属站点识别码 yxr 并点击下一步，即可直接在 App 内注册或输入邮箱密码登入，自动同步节点与 Rule 分流规则。',
    copyChip: { label: '复制识别码', value: 'yxr' },
    relatedLink: { label: '查看 Nextin 8 步完整图文教程', href: '/blog/ios-nextin-yinxingren-guide/' },
    defaultOpen: true,
  },
  {
    id: 'faq-apple-id-safety',
    category: 'nextin',
    question: '国内 App Store 搜不到 Nextin / Shadowrocket，切换外区 Apple ID 安全吗？',
    answer:
      '下载这类工具需要登录美区、港区、日区等非中国大陆区 Apple ID。切记严格遵循一条原则：只打开桌面【App Store】右上角头像下滑【退出登录】并切换外区 ID；绝对不要在手机系统【设置】最顶部的 iCloud 账户处登录陌生共享账号，否则存在同步相册或锁机风险。下载好 App 后可随时切回原国区 ID，软件照常更新与使用。',
    relatedLink: { label: '查看 App Store 正确切换图示步骤', href: '/blog/ios-nextin-yinxingren-guide/#第-1-步仅在蓝色app-store内退出当前国区账号并登录外区-id' },
  },
  {
    id: 'faq-nextin-vpn-and-failed',
    category: 'nextin',
    question: 'Nextin 首次连接提示「想添加 VPN 配置」及节点列表显示 Failed 怎么办？',
    answer:
      '1）VPN 权限提示为苹果系统正常安全机制，先在应用内「VPN 设置与隐私」点击【继续】，再在系统弹窗点【允许】并验证面容 ID 或锁屏密码即可，后续不会重复询问；2）进入【选择节点】后若看到节点右侧显示 Failed 或为空，点击右上角「⚡ 闪电图标」执行延迟测速即可刷新真实绿标毫秒值（如 47 ms / 48 ms），再选用「自动选择 Url-Test」或低延迟香港/日本节点。',
    relatedLink: { label: '查看权限弹窗与节点测速截图示范', href: '/blog/ios-nextin-yinxingren-guide/#第-6-步依次通过应用内继续与-ios-系统级允许授权' },
  },

  // 5. 多端客户端与排错
  {
    id: 'faq-subscription-update-failed',
    category: 'clients',
    question: '订阅更新出现 401、403、429、超时或证书错误，应该先检查什么？',
    answer:
      '先保留当前配置，区分下载失败、格式解析失败与节点连接失败。401 优先核对官方订阅地址和鉴权；403 核对权限与访问策略；429 暂停连续刷新并按服务端提示重试。超时检查下载路径，TLS 错误检查时间、域名与证书，不要跳过证书验证。HTTP 200 也可能返回登录页，更新成功后还需确认配置加载与实际应用访问。',
    relatedLink: { label: '按错误类型排查订阅更新失败', href: '/blog/subscription-update-failed-troubleshooting/' },
    secondaryLink: { label: '了解本地订阅体检的能力边界', href: '/blog/subscription-health-check-and-multiplier-audit/' },
  },
  {
    id: 'faq-internet-after-proxy-exit',
    category: 'clients',
    question: '退出代理客户端后普通网页也打不开，怎样恢复 Windows 或 Mac 网络？',
    answer:
      '检查系统手动代理或 PAC 是否仍指向已经停止的本地客户端，只撤回自己添加的设置。Windows 在网络和 Internet 的代理页面检查，macOS 在当前网络服务的详细信息中检查代理。浏览器独立设置、终端环境变量与 TUN 需分别核对；先验证普通网页恢复，再逐项启用客户端，不要一开始就卸载网卡或清空全部网络配置。',
    relatedLink: { label: '查看 Windows 与 macOS 网络恢复步骤', href: '/blog/internet-not-working-after-closing-proxy/' },
  },
  {
    id: 'faq-latency-normal-pages-fail',
    category: 'clients',
    question: '节点延迟显示正常，但目标网页一直打不开，延迟数字能证明什么？',
    answer:
      '延迟只反映特定目标在测试时的结果。先确认本地代理端口和应用接管，再查看实际规则、节点、DNS、TLS 与 HTTP 响应。公开网页请求成功不能证明登录或业务可用；收到 403、429 与完全连接超时也不是同一问题。对照时保持目标与节点不变，每次只改一个设置。',
    relatedLink: { label: '按请求层次定位网页打不开的问题', href: '/blog/proxy-latency-normal-websites-not-loading/' },
    secondaryLink: { label: '查看 IP 与泄漏检测结果的边界', href: '/blog/professional-ip-purity-native-broadcast-leak-audit-guide/' },
  },
  {
    id: 'faq-client-downloads',
    category: 'clients',
    question: '如何选择支持 VLESS 或 AnyTLS 的客户端？',
    answer:
      '按操作系统和订阅格式筛选，先核对客户端当前版本所用内核的协议支持，再通过官网或官方仓库下载。导入后分别测试普通网页和目标应用，遇到未知协议报错时先核对订阅与内核版本。',
    relatedLink: { label: '获取全平台官方安全下载直达链接', href: '/tutorials/' },
    defaultOpen: true,
  },
  {
    id: 'faq-browser-vs-terminal',
    category: 'clients',
    question: '为什么开启代理后浏览器访问正常，但终端 Git / Docker 或部分桌面程序连不上？',
    answer:
      '桌面客户端开启「系统代理（System Proxy）」后默认只对浏览器及显式读取系统代理的软件生效；命令行工具（git、npm、curl、Docker）及部分应用会绕过系统代理。解决办法有两种：一是临时在客户端开启 TUN 虚拟网卡模式接管底层三层流量；二是关闭 TUN 并在终端导出对应的 HTTP/SOCKS5 代理端口环境变量。',
    relatedLink: { label: '查看系统代理与 TUN 模式对比详情', href: '/blog/clash-verge-rev-singbox-client-guide/' },
  },
  {
    id: 'faq-urltest-avoid-slow-nodes',
    category: 'clients',
    question: '实测数据里看到某家机场在晚高峰偶有 2–6 条降速节点，如何在客户端自动避开这些慢节点？',
    answer:
      '绝大多数 60 节点专线都有 86%–97% 的健康高稳池，偶发 2–8 条慢点属于正常并发负载波动。您无需手动逐条排查，只需在 Clash Verge Rev / Mihomo / Nextin 中为香港、日本、美国、台湾分组配置 `type: url-test`（建议间隔 300s、容差 50ms），客户端就会定时筛选最低延迟可达节点。也可直接使用本站生成的标准 YAML 分流片段一键覆盖。',
    relatedLink: { label: '一键生成 Clash url-test 防慢点配置', href: '/projects/#clash-generator' },
    secondaryLink: { label: '前往网络环境延迟自检工具', href: '/projects/#network-check' },
  },
  {
    id: 'faq-slow-and-dns-leak',
    category: 'clients',
    question: '连上高速节点后反而打开某些网页很慢、甚至国内网站变卡，应该怎么排查？',
    answer:
      '先比较受影响的应用和目标，再检查实际命中的规则与节点。国内资源被错误代理、DNS 解析路径、目标服务负载、本地网络与接管冲突都可能造成变慢；Rule、DoH 或 Fake-IP 单个设置不能保证修复。结合客户端日志与相同目标的请求对照逐步定位，不要仅凭浏览器耗时或中间跳丢包断言线路故障。',
    relatedLink: { label: '查看网页访问分层排查步骤', href: '/blog/proxy-latency-normal-websites-not-loading/' },
    secondaryLink: { label: '打开网络排错工具箱', href: '/tools/' },
  },

  // 6. 使用规范与售后说明
  {
    id: 'faq-device-limit-safety',
    category: 'policy',
    question: '多台手机、电脑共用同一个账号会封号吗？各品牌的设备数限制规则有什么不同？',
    answer:
      '购买前确认服务方限制的是登录设备、同时在线设备还是并发 IP。部分一次性或独享 IP 套餐有单独的设备上限。多个设备共用时，请按结算页和服务条款核对，并妥善保管订阅地址。',
    relatedLink: { label: '核对品牌套餐规格与设备限制', href: '/airports/' },
  },
  {
    id: 'faq-peak-node-fluctuation',
    category: 'policy',
    question: '晚高峰遇到某条节点突然无法解锁 ChatGPT 或速度变慢，第一时间应该怎么做？',
    answer:
      '可按以下三步快速定位：1）先点击客户端测速刷新（⚡ 闪电图标），切换同一地区内延迟较低、实测吞吐稳定的备用编号（例如隐形人/飞猫/浪网/灵猫等均有 20 条香港及美日新台各 10 条备用）；2）通过本站「实用工具实验室」运行多站点 HTTP 握手自检并核查是否错用了全局/非原生地区节点；3）若经常依赖低降速全稳环境，建议在机场推荐榜单中重点留意 95%–96.7% 稳健率的大佬云、梯子云、灵猫或主力隐形人。',
    relatedLink: { label: '打开多站点浏览器延迟自检', href: '/projects/#network-check' },
    secondaryLink: { label: '查看如何配置 Url-Test 自动容灾', href: '/blog/clash-verge-rev-singbox-client-guide/' },
  },
  {
    id: 'faq-refund-and-support',
    category: 'policy',
    question: '购买套餐前担心本地电信/联通/移动宽带不匹配，如何降低试错成本与了解售后规则？',
    answer:
      '不同省市的三网运营商入口与家庭光猫/路由器兼容度存在一定差异。最稳妥的方法是：初次尝试任意一家品牌时，先用对应专属优惠码（如大佬云 dly88、隐形人 tutunetwork888、灵动云 ld888 等，部分支持 ¥13.99–¥25 起月付，且大佬云官网着陆页提及新人体验规则）选择 1 个月短周期实测当地晚高峰表现，确认满血稳连后再续费季度或年付；具体退款与工单 SLA 请以下单前官网服务条款与在线客服为准。',
    relatedLink: { label: '进入机场推荐榜单选择短期尝鲜档', href: '/airports/' },
    defaultOpen: true,
  },
];
