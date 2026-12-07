import type { AccentTone } from '@/config/taxonomy';
import { PARTNER_AIRPORT_BRANDS } from '@/config/partner-airports';
import { GLOBAL_CLOUD_BRAND } from '@/config/global-cloud';

export interface AirportRankTier {
  rank: string;
  categoryLabel: string;
  title: string;
  routeType: string;
  billingPattern: string;
  protocols: string;
  peakStability: string;
  streamAndAi: string;
  summary: string;
  pros: string[];
  caveats: string;
  suitableFor: string;
  tone: AccentTone;
}

export interface AirportLineAnalysis {
  type: string;
  badge: string;
  hopsNote: string;
  peakBehavior: string;
  description: string;
  tone: AccentTone;
}

export interface SelectionTip {
  title: string;
  detail: string;
}

export interface AirportBrandSpec {
  label: string;
  value: string;
  href?: string;
  linkText?: string;
}

export interface AirportBrandStep {
  step: string;
  title: string;
  detail: string;
}

export type AirportPlanCategory = 'daily' | 'pro' | 'onetime';

export interface AirportPlanFeature {
  label: string;
  value: string;
}

export interface AirportPlanItem {
  id: string;
  tierTag: string;
  badgeLabel?: string;
  name: string;
  tagline: string;
  price: string;
  period: string;
  priceNote?: string;
  trafficLabel?: string;
  monthlyTraffic: string;
  speedLimit: string;
  deviceLimit: string;
  billingCycles: string[];
  lineArchitecture: string;
  multiplierNote: string;
  suitableFor: string;
  categoryKey: AirportPlanCategory;
  tone: AccentTone;
  featured?: boolean;
  features: AirportPlanFeature[];
  nodeCoverage?: string;
}

export interface AirportBenchmarkStat {
  label: string;
  value: string;
  detail: string;
}

export interface AirportRegionBenchmark {
  regionName: string;
  nodeCount: string;
  verdictTitle: string;
  latencyRange: string;
  speedRange: string;
  udpAndStability: string;
  analysis: string;
  recommendedFor: string;
  tone: AccentTone;
}

export interface AirportBenchmarkTakeaway {
  title: string;
  detail: string;
}

export interface AirportSpeedBenchmark {
  eyebrow: string;
  sampleMeta: string;
  title: string;
  subtitle: string;
  sourceImage?: { src: string; width: number; height: number; alt: string };
  summaryStats: AirportBenchmarkStat[];
  regions: AirportRegionBenchmark[];
  udpSummaryBadge: string;
  udpSummaryTitle: string;
  udpStats: Array<{ label: string; value: string }>;
  udpSummaryBody: string;
  routingAdvice: string;
  takeawaysTitle: string;
  takeaways: AirportBenchmarkTakeaway[];
  methodologyNote: string;
}

export interface AirportBrandItem {
  slug: string;
  rank: string;
  name: string;
  logo?: string;
  monogram?: string;
  tone?: AccentTone;
  badge: string;
  tagline: string;
  cardSummary?: string;
  description: string;
  url: string;
  entryLabel?: string;
  entryOnly?: boolean;
  officialUrl?: string;
  officialDomain?: string;
  officialLabel?: string;
  couponCode?: string;
  couponLabel?: string;
  couponShortLabel?: string;
  highlights: string[];
  isPrimary?: boolean;
  plansIntro?: {
    eyebrow: string;
    title: string;
    subtitle: string;
    note?: string;
    referenceSource?: { href: string; label: string };
  };
  plans?: AirportPlanItem[];
  speedBenchmark?: AirportSpeedBenchmark;
  detail?: {
    seoTitle: string;
    seoDescription: string;
    seoKeywords: string;
    whyChooseHeading?: string;
    overview: string;
    specs: AirportBrandSpec[];
    onboardingSteps: AirportBrandStep[];
    usageTips: string[];
    disclaimer?: string;
  };
}

/**
 * 机场品牌推荐位（主推与合作品牌集中配置，仅填写已确认的真实链接与优惠码）
 */
export const FEATURED_AIRPORT_BRANDS: AirportBrandItem[] = [
  {
    slug: 'yinxingren',
    rank: 'TOP 1 · 本站主推',
    name: '隐形人',
    logo: '/images/airports/yinxingren-logo.png',
    badge: '主力机场推荐',
    tagline: '菟菟博客主推主力机场品牌 · 收录域名（请独立核验） yinxingren.blog',
    description:
      '收录域名（请独立核验）为 yinxingren.blog（站内收录入口）。作为本站重点推荐的主力机场品牌，现已完整收录九档官方配套：覆盖 ¥109/年 入门年付、¥24~¥185/月 个人与团队周期档、¥680/月 独立带宽商业定制档，以及 160GB~1.0TB 一次性不限时买断包；点击专属直达通道前往官网下单可使用 8 折优惠码 tutunetwork888（无使用次数限制）。',
    url: 'https://varnexa.invisibleaff.com/#/?code=0OBCs4tt',
    officialUrl: 'https://yinxingren.blog',
    officialDomain: 'yinxingren.blog',
    officialLabel: '收录域名（请独立核验）',
    couponCode: 'tutunetwork888',
    couponLabel: '专属8折优惠码 · 无次数限制',
    highlights: [
      '收录域名 yinxingren.blog；域名身份及推广入口请独立核对',
      '完整收录九档官方方案：年/月周期、商业独享与不限时买断全覆盖',
      '官网下单支持本站专属 8 折优惠码 tutunetwork888，不限使用次数',
    ],
    isPrimary: true,
    plansIntro: {
      eyebrow: 'PACKAGE MATRIX · 3×3',
      title: '隐形人九档配套方案详解与对比框架',
      subtitle:
        '按三排九宫格结构清晰划分全部官方在售档位：第一排为入门年付与个人主力，第二排为大流量团队与商业独立带宽定制，第三排为永不过期的一次性买断专区。',
      note: '说明：本框架专注套餐规格整理与跨档对比，各卡片不单独设置订阅按钮；确定合适档位后，可复制 8 折不限次优惠码 tutunetwork888 前往官网控制台按需开通。',
    },
    plans: [
      {
        id: 'starlight-365',
        tierTag: '主推套餐 · 入门年付',
        badgeLabel: '年付高性价比',
        name: '星耀风暴 365天不熄',
        tagline:
          '面向小流量与新手入门的年付主推方案，每月 80GB 全 IPLC 专线额度（官方标示折算约 8 元/月）。',
        price: '¥109.00',
        period: '年',
        priceNote: '官方标示年付折算约 8 元/月',
        trafficLabel: '月流量',
        monthlyTraffic: '80GB',
        speedLimit: '不限速',
        deviceLimit: '不限',
        billingCycles: ['年付'],
        lineArchitecture: '全 IPLC 专线（最高 2.5Gbps）',
        multiplierNote: '全节点 1x 倍率',
        suitableFor: '小流量检索、新手入门与长期备用',
        categoryKey: 'daily',
        tone: 'indigo',
        featured: true,
        features: [
          {
            label: '流量与刷新',
            value:
              '每月 80GB 高速流量（全节点 1x 倍率，晚高峰不限速），购买日起每 30 天自动刷新重置。',
          },
          {
            label: '专线带宽能力',
            value: '采用全 IPLC 专线接入保持低延迟，单节点峰值带宽最高可达 2.5Gbps。',
          },
          {
            label: '解锁与并发',
            value:
              '原生 IP 支持 Netflix / Disney+ / ChatGPT / TikTok，不限同时在线设备数并配备高效客服支持。',
          },
        ],
        nodeCoverage:
          '香港 ×20、台湾 ×10、日本 ×10、新加坡 ×10、美国 ×10、韩国 ×2、阿根廷 ×2，另含马来西亚、越南、菲律宾、泰国、印度、德国、法国、英国等节点',
      },
      {
        id: 'silver-era',
        tierTag: '推荐选择 · 进阶日常',
        badgeLabel: 'AI 开发与网课优选',
        name: '隐形人 白银纪元',
        tagline:
          '面向深度网课、全高清视频会议、短视频运营与 AI 开发者的全天候月付方案，多国节点自由切换。',
        price: '¥24.00',
        period: '月',
        trafficLabel: '月流量',
        monthlyTraffic: '144GB',
        speedLimit: '不限速',
        deviceLimit: '不限',
        billingCycles: ['月付', '季付', '半年付', '年付'],
        lineArchitecture: '云端多链路优化 + 全链路专线',
        multiplierNote: '全节点 1x 倍率',
        suitableFor: '网课、高清会议与 AI API 调用',
        categoryKey: 'daily',
        tone: 'sky',
        features: [
          {
            label: '全天候流量配额',
            value:
              '每月提供约 144GB 高速可用流量，满足深度网课、全高清视频会议与短视频长期运营需求。',
          },
          {
            label: '多链路专线调度',
            value:
              '云端多链路即时优化配合全链路专线架构实现秒级响应，全节点统一 1x 计费倍率。',
          },
          {
            label: '流媒体与 AI 支持',
            value:
              '原生 IP 解锁 Netflix / Prime Video / BBC / Abema / TVer，并完整支持 ChatGPT 4、GitHub Copilot 与 Hugging Face 低延迟调用。',
          },
        ],
      },
      {
        id: 'golden-sequence',
        tierTag: '推荐选择 · 主力首选',
        badgeLabel: '个人主力推荐',
        name: '隐形人 黄金序列',
        tagline:
          '兼顾 360GB 充沛月流量与 BGP 三网 + 纯专线稳连体验，适合作为中高频观影与日常主力首选。',
        price: '¥48.00',
        period: '月',
        trafficLabel: '月流量',
        monthlyTraffic: '360GB',
        speedLimit: '不限速',
        deviceLimit: '不限',
        billingCycles: ['月付', '季付', '半年付', '年付'],
        lineArchitecture: 'BGP 三网智能优化 + 纯专线出口',
        multiplierNote: '纯专线不限速',
        suitableFor: '高频 4K/8K 观影与个人主力稳连',
        categoryKey: 'daily',
        tone: 'teal',
        featured: true,
        features: [
          {
            label: '主力均衡流量池',
            value:
              '每月配置 360GB 高速流量，兼顾单价性价比与高频流媒体、日常工作学习的全天候稳定消耗。',
          },
          {
            label: 'BGP 三网 + 纯专线',
            value:
              'BGP 三网智能优化搭配纯专线出口架构，连接稳定优先，保障夜间高峰时段同样流畅不卡顿。',
          },
          {
            label: '超清播放与多端',
            value:
              '纯专线不限速支撑 4K 起播与 8K 超清画质播放，不限制同时在线客户端设备数量。',
          },
        ],
      },
      {
        id: 'platinum-supreme',
        tierTag: '推荐选择 · 高频重度',
        badgeLabel: '大流量生产力档',
        name: '隐形人 铂金至臻',
        tagline:
          '每月 750GB 大容量高速配额搭配 BGP 多线融合与专线出口，专为高频下载与远程办公大文件打造。',
        price: '¥105.00',
        period: '月',
        trafficLabel: '月流量',
        monthlyTraffic: '750GB',
        speedLimit: '不限速',
        deviceLimit: '不限',
        billingCycles: ['月付', '季付', '半年付', '年付'],
        lineArchitecture: 'BGP 多线融合调度 + 专线级出口',
        multiplierNote: '全节点 1x 计费',
        suitableFor: '高频流媒体下载、远程办公与大文件传输',
        categoryKey: 'pro',
        tone: 'amber',
        features: [
          {
            label: '750GB 高冗余额度',
            value:
              '每月包含 750GB 高速可用流量，满足高频影音下载、远程协同办公与云端大文件同步需求。',
          },
          {
            label: '多线融合与 1x 计费',
            value:
              '采用 BGP 多线融合调度与专线级网络出口，带宽充裕且全节点统一按 1x 计费不虚耗。',
          },
          {
            label: '全平台 4K/8K 解锁',
            value: '主流流媒体平台稳定解锁，长期播放 4K/8K 超清内容不卡顿，且不限在线设备数。',
          },
        ],
      },
      {
        id: 'diamond-dome',
        tierTag: '推荐选择 · 团队旗舰',
        badgeLabel: '1.6TB 团队高并发',
        name: '隐形人 钻石穹顶',
        tagline:
          '面向团队协作、跨境电商与海外自媒体的 1.6TB 企业级流量池方案，高强度下载与多端 8K 并发兼备。',
        price: '¥185.00',
        period: '月',
        priceNote: '每月 1600GB（1.6TB）超大流量池',
        trafficLabel: '月流量',
        monthlyTraffic: '1.6TB',
        speedLimit: '不限速',
        deviceLimit: '不限',
        billingCycles: ['月付', '季付', '半年付', '年付'],
        lineArchitecture: '企业级 BGP 智能路由 + 专线出口',
        multiplierNote: '不限速 · 流量不放大',
        suitableFor: '团队协作、跨境电商与自媒体矩阵',
        categoryKey: 'pro',
        tone: 'indigo',
        features: [
          {
            label: '1.6TB 超大流量池',
            value:
              '每月提供 1600GB（1.6TB）充裕配额，专为多人团队共享与高并发网络访问场景设计。',
          },
          {
            label: '企业级路由与不放大',
            value:
              '基于企业级 BGP 智能路由加专线出口方案，全程保持不限速，节点流量严格不放大消耗。',
          },
          {
            label: '跨境与多端 8K 并发',
            value:
              '适配跨境电商与海外自媒体团队日常高强度下载，并支持多台设备并发播放高码率 8K 视频。',
          },
        ],
      },
      {
        id: 'king-custom',
        tierTag: '推荐选择 · 商业定制',
        badgeLabel: '独立带宽商业级',
        name: '王者定制版',
        tagline:
          '面向跨境企业与高净值商业业务的顶级定制方案，以 500GB/月 独立带宽承载高并发核心业务。',
        price: '¥680.00',
        period: '月',
        priceNote: '商业级独立带宽方案',
        trafficLabel: '月流量',
        monthlyTraffic: '500GB',
        speedLimit: '不限速',
        deviceLimit: '不限',
        billingCycles: ['月付'],
        lineArchitecture: '商业级独立带宽专线',
        multiplierNote: '全程不限速 · 独立资源',
        suitableFor: '跨境企业核心业务与高净值商业团队',
        categoryKey: 'pro',
        tone: 'rose',
        featured: true,
        features: [
          {
            label: '告别普通共享拥挤',
            value:
              '专为对线路纯净度与可用性要求极高的跨境企业打造，避免普通共享节点在业务峰值期相互抢占。',
          },
          {
            label: '500GB/月 独立带宽',
            value:
              '提供顶级商业级独立带宽解决方案，每月含 500GB 高规格独享配额，吞吐稳定有保障。',
          },
          {
            label: '全程不限速高并发',
            value:
              '全程不限制传输速率与在线客户端数，确保企业高频同步、跨境业务协同等高并发场景顺畅运行。',
          },
        ],
      },
      {
        id: 'onetime-mini',
        tierTag: '推荐选择 · 一次性买断',
        badgeLabel: '永不过期轻备用',
        name: '一次性小流量',
        tagline:
          '160GB 独立买断专区方案，不设到期时间限制，作为低频突发与纯备用线路省心持久。',
        price: '¥229.00',
        period: '一次性',
        priceNote: '无时间限制，独立买断专区',
        trafficLabel: '买断流量',
        monthlyTraffic: '160GB',
        speedLimit: '不限速',
        deviceLimit: '限 1 台',
        billingCycles: ['一次性'],
        lineArchitecture: '独立买断区专属节点',
        multiplierNote: '永不过期 · 限 1 台设备',
        suitableFor: '纯备用线路、无月租低频使用',
        categoryKey: 'onetime',
        tone: 'sky',
        features: [
          {
            label: '160GB 永不过期买断',
            value:
              '一次性买断 160GB 独立可用流量且没有时间有效期限制，避免每月固定扣费与过期浪费焦虑。',
          },
          {
            label: '独立买断专属区',
            value:
              '接入独立买断区专属节点资源池，节点负载独立管控，与常规月付共享通道隔离。',
          },
          {
            label: '单设备纯净约束',
            value:
              '按套餐详情规则严格限制 1 台设备在线使用，专注保障单台主力终端的纯净连接与不挤兑体验。',
          },
        ],
      },
      {
        id: 'onetime-standard',
        tierTag: '推荐选择 · 一次性买断',
        badgeLabel: '商旅双端优选',
        name: '一次性标准流量包',
        tagline:
          '420GB 不限时独立买断专线方案，兼顾进阶带宽质量与手机、电脑双端同步，适配海外商旅跨周期使用。',
        price: '¥549.00',
        period: '一次性',
        priceNote: '无过期时间，预算精准可控',
        trafficLabel: '买断流量',
        monthlyTraffic: '420GB',
        speedLimit: '不限速',
        deviceLimit: '限 2 台',
        billingCycles: ['一次性'],
        lineArchitecture: '进阶优质专线带宽',
        multiplierNote: '永不过期 · 限 2 台设备',
        suitableFor: '海外出差、商旅跨周期与双端同步',
        categoryKey: 'onetime',
        tone: 'teal',
        features: [
          {
            label: '420GB 无过期买断',
            value:
              '一次性买断 420GB 独立专线流量且无过期时间约束，特别适合海外出差、跨年商旅与阶段性重度使用。',
          },
          {
            label: '双设备同时在线',
            value:
              '支持 2 台设备同时在线运行，方便用户日常携带的手机与笔记本电脑之间无缝同步访问。',
          },
          {
            label: '进阶带宽保障高峰',
            value:
              '配备进阶优质带宽支持，有效应对晚高峰时段，流畅覆盖追剧、日常办公与远程视频会议需求。',
          },
        ],
      },
      {
        id: 'onetime-elite',
        tierTag: '推荐选择 · 一次性旗舰',
        badgeLabel: '1TB 商务买断专区',
        name: '一次性精英流量包',
        tagline:
          '1000GB（1TB）旗舰独享不限时买断方案，搭载极速高优先级带宽，专为高净值金融、跨境业务与工作室打造。',
        price: '¥1199.00',
        period: '一次性',
        priceNote: '1000GB（1TB）一口价买断，永不过期',
        trafficLabel: '买断流量',
        monthlyTraffic: '1.0TB',
        speedLimit: '不限速',
        deviceLimit: '限 3 台',
        billingCycles: ['一次性'],
        lineArchitecture: '极速旗舰高优先级带宽（商务专区）',
        multiplierNote: '永不过期 · 限 3 台设备',
        suitableFor: '高净值金融、跨境业务与高端工作室',
        categoryKey: 'onetime',
        tone: 'amber',
        featured: true,
        features: [
          {
            label: '1TB 旗舰独享大容量',
            value:
              '一次性买断 1000GB（1TB）旗舰级独享流量池，无任何时间限制，兼顾长周期留存与重度生产力消耗。',
          },
          {
            label: '高优先级三端并发',
            value:
              '享有极速旗舰级最高优先级带宽调度，支持最多 3 台设备同时高速稳定在线，降低业务卡顿风险。',
          },
          {
            label: '专属商务隔离分区',
            value:
              '面向高净值金融分析、跨境核心业务与高端工作室设立商务专区，为高强度长期使用者提供省心选择。',
          },
        ],
      },
    ],
    detail: {
      seoTitle: '隐形人机场详情、九档套餐框架与 8 折优惠码使用指南',
      seoDescription:
        '菟菟博客主推主力机场品牌「隐形人」专页：完整收录年/月周期（星耀风暴至钻石穹顶）、王者定制版及 3 款一次性不限时买断包共九档套餐规格对比，含 8 折不限次数优惠码 tutunetwork888 使用指引。',
      seoKeywords:
        '隐形人,隐形人机场,隐形人套餐,星耀风暴,白银纪元,黄金序列,铂金至臻,钻石穹顶,王者定制版,一次性流量包,tutunetwork888,机场推荐',
      whyChooseHeading: '为什么选择隐形人机场？',
      overview:
        '「隐形人」站内收录的机场品牌（收录域名：yinxingren.blog），客户端兼容性与实际表现请自行复测，也是菟菟博客当前主推的主力机场品牌。本专页为您系统整理官方全部九档配套（涵盖年付轻量、个人及团队周期档、商业独立带宽与不限时买断专区），配合本站直达注册通道与专属 8 折优惠码 tutunetwork888（无使用次数限制），兼顾日常稳连与多场景弹性选型；实际延迟会因本地宽带运营商有所差异，最终状态以官网控制台为准。',
      specs: [
        {
          label: '收录域名（请独立核验）',
          value: '（隐形人 TOP 1 主推 · 防假冒官方主站）',
          href: 'https://yinxingren.blog',
          linkText: 'yinxingren.blog',
        },
        { label: '九档配套体系', value: '周期订阅（¥109/年~¥680/月）+ 一次性不限时买断（¥229~¥1199）' },
        { label: '速率与设备规则', value: '全系不限速；周期档不限设备数，一次性买断档按规格限 1 / 2 / 3 台' },
        { label: '线路与计费标准', value: 'IPLC / BGP 专线、商业独立带宽与买断专区，主力节点 1x 不放大' },
        { label: '本站专属优惠码', value: 'tutunetwork888（享 8 折优惠 · 无使用次数限制）' },
        { label: '推荐配合客户端', value: 'Clash Verge Rev / Mihomo / Sing-box / Shadowrocket / Nextin (iOS 识别码 yxr)' },
      ],
      onboardingSteps: [
        {
          step: 'STEP 01',
          title: '对照九档三排框架选定目标档位',
          detail:
            '先在上方三排九宫格矩阵核对周期型（年付/月付）、独立带宽商业版或一次性买断型的流量、周期与设备数限制，明确最匹配使用节奏的档位。',
        },
        {
          step: 'STEP 02',
          title: '核对收录域名 yinxingren.blog 并进入注册',
          detail:
            '认准收录域名（请独立核验） yinxingren.blog，点击本页「复制优惠码」保存 tutunetwork888（享 8 折且无次数限制），再通过「立即前往 隐形人 官网」专属直达通道自动带入邀请码完成注册。',
        },
        {
          step: 'STEP 03',
          title: '结账核验 8 折优惠并导入客户端分流',
          detail:
            '在官方控制台选定对应套餐并填入优惠码 tutunetwork888 核验 8 折完成开通（后续复购或续费均可无限次使用）；随后将订阅一键导入 Clash / Sing-box 等客户端，启用 Rule 规则分流即可。',
        },
      ],
      usageTips: [
        '本站收录隐形人域名 yinxingren.blog，相关身份与服务条件请独立核对；同时建议直接通过本页「立即前往 隐形人 官网」专属邀请直达链接开户，结账配合 tutunetwork888 享 8 折不限次优惠。',
        '轻量新手与长期备用可看第一排的「星耀风暴 365天不熄」（¥109/年、每月 80GB）；重度传输与商业业务可看「铂金至臻」（750GB）、「钻石穹顶」（1.6TB）与「王者定制版」（¥680/月、500GB）。',
        '无固定月消耗或出差备用建议查看第三排 3 款一次性不限时买断包（160GB / 420GB / 1.0TB），并留意官方规则对买断专区分别限 1 台、2 台、3 台同时在线设备的规定。',
      ],
    },
    speedBenchmark: {
      eyebrow: 'IEPL BENCHMARK ANALYSIS',
      sampleMeta: '2026-11-30 20:01（晚高峰） · Clash Verge Rev v1.5.x / Speedtest.net · 12s 连续采样',
      title: '隐形人全节点 IEPL 专线晚高峰测速深度解析',
      subtitle:
        '围绕晚高峰时段（20:01）对 60 条 IEPL 专线节点的 TLS 握手往返延迟、HTTPS 体验延迟、12 秒连续下载速率与 UDP NAT 状态进行统计归因，提炼五大地区真实表现与可落地的客户端选点建议。',
      summaryStats: [
        {
          label: '采样时段与节点数',
          value: '60 节点',
          detail: '2026-11-30 20:01 晚高峰（港 20 · 日/新/美/台各 10）',
        },
        {
          label: '全场平均 TLS 延迟',
          value: '73.8 ms',
          detail: '单次握手往返均值，亚太近端主力节点多数位于 23–83 ms',
        },
        {
          label: '全场最高下载峰值',
          value: '152.82 MB/s',
          detail: '折合约 1.22 Gbps 吞吐表现（出自 HK香港12 IEPL）',
        },
        {
          label: '持续高速节点占比',
          value: '93.3%',
          detail: '56 / 60 条维持高吞吐输出，仅 4 条当轮出现单点峰值波动',
        },
      ],
      regions: [
        {
          regionName: '香港 IEPL 专区',
          nodeCount: '20 节点 · 全数稳健',
          verdictTitle: '超低延迟核心主力，全区满速无掉队',
          latencyRange: '23–34 ms / 41–95 ms',
          speedRange: '56.61–107.98 / 152.82 MB/s',
          udpAndStability: '15 条 FullCone · 5 条 Restricted；20 条零低速告警',
          analysis:
            '20 条港线 TLS RTT 全部压在 34 ms 以内（HK13 低至 23 ms），HTTPS 请求延迟集中在 41–95 ms；12 秒连续下载均速普遍跑在 70–108 MB/s（HK17 均速达 107.98 MB/s，HK12 峰值 152.82 MB/s），全时段序列饱满平直。',
          recommendedFor: '日常网页秒开、实时游戏低抖动联机、4K/8K 高码率影音主力',
          tone: 'indigo',
        },
        {
          regionName: '日本 IEPL 专区',
          nodeCount: '10 节点 · 8 稳 2 波动',
          verdictTitle: '主力高吞吐均衡，个别节点晚高峰见负载',
          latencyRange: '56–83 ms / 81–130 ms',
          speedRange: '46.95–79.11 / 96.19 MB/s',
          udpAndStability: '7 条 FullCone · 2 Restricted · 1 未知；JP06/JP08 降速',
          analysis:
            '8 条正常日区节点 TLS RTT 稳定于 56–83 ms，12 秒均速保持在 46.95–79.11 MB/s（JP03 均速 79.11 MB/s，JP09 峰值 96.19 MB/s）；实测当轮 JP06（均速 6.13 MB/s）与 JP08（19.29 MB/s）出现明显降速，存在局部争抢。',
          recommendedFor: '日区流媒体、AI 服务与日语开发生态（建议开启测速组自动择优）',
          tone: 'sky',
        },
        {
          regionName: '新加坡 IEPL 专区',
          nodeCount: '10 节点 · 9 稳 1 波动',
          verdictTitle: '亚太稳定均衡输出，高并发吞吐表现扎实',
          latencyRange: '62–107 ms / 88–148 ms',
          speedRange: '53.24–77.10 / 110.26 MB/s',
          udpAndStability: '7 条 FullCone · 2 Restricted · 1 未知；SG02 偏慢',
          analysis:
            '除 SG02 当轮呈现较高负载（TLS 107 ms、均速 12.55 MB/s）外，其余 9 条新加坡专线 TLS RTT 落在 62–99 ms，12 秒连续均速维持在 53.24–77.10 MB/s 之间（SG10 峰值 110.26 MB/s、SG08 峰值 102.20 MB/s）。',
          recommendedFor: 'TikTok 等东南亚跨境业务、AI 接口备选与亚太访问调度',
          tone: 'teal',
        },
        {
          regionName: '美国 IEPL 专区',
          nodeCount: '10 节点 · 全线高速',
          verdictTitle: '跨洋高吞吐零掉队，10 条均跑出 46+ MB/s',
          latencyRange: '145–231 ms / 185–272 ms',
          speedRange: '46.25–79.42 / 111.38 MB/s',
          udpAndStability: '6 条 FullCone · 4 条 Restricted；10 条全线无慢点',
          analysis:
            '受跨太平洋海缆物理距离决定，TLS 握手往返处于 145–231 ms 正常物理范围；但 10 条美线带宽承载力表现突出——晚高峰 12 秒均速全数位于 46.25–79.42 MB/s（US03 均速 79.42 MB/s，US01 峰值 111.38 MB/s），全区无掉队。',
          recommendedFor: 'ChatGPT / Claude 美区 AI、北美 4K 流媒体与跨洋大文件拉取',
          tone: 'amber',
        },
        {
          regionName: '台湾 IEPL 专区',
          nodeCount: '10 节点 · 9 稳 1 波动',
          verdictTitle: '近距中低延迟平稳，九成节点输出一致',
          latencyRange: '46–66 ms / 75–129 ms',
          speedRange: '47.46–55.79 / 82.25 MB/s',
          udpAndStability: '7 条 FullCone · 3 条 Restricted；仅 TW04 出现降速',
          analysis:
            '10 条台区 IEPL 线路 TLS RTT 整体落在 46–66 ms 紧凑区间（TW07、TW10 低至 46 ms），其中 9 条主力节点 12 秒均速稳定维持于 47.46–55.79 MB/s（TW09 峰值 82.25 MB/s），仅 TW04 当轮降速至 12.56 MB/s。',
          recommendedFor: '港线之外的高性价比亚太备选、繁体站点与日常超清影音',
          tone: 'rose',
        },
      ],
      udpSummaryBadge: 'FullCone 占比 70%',
      udpSummaryTitle: '42 条 FullCone NAT · 零对称型拥堵阻塞',
      udpStats: [
        { label: 'FullCone', value: '42 条' },
        { label: 'Restricted', value: '16 条' },
        { label: '未知/待判', value: '2 条' },
      ],
      udpSummaryBody:
        '全表 60 个测试节点中，42 条实测支持对语音、P2P 与联机友好的 FullCone，16 条为 RestrictedCone，仅 2 条标示 Unknown，全组未见严格受限的对称型 NAT。',
      routingAdvice: '为日本 / 新加坡 / 台湾分组配置 url-test 自动择优，即可自动绕过偶发单节点并发波谷。',
      takeawaysTitle: '从晚高峰测速序列看懂隐形人 IEPL 专线的 3 个重点',
      takeaways: [
        {
          title: '12 秒持续均值扎实，而非仅看首秒爆发',
          detail:
            '报告记录了连续 12 秒每秒下载速率序列：港线主力均速普遍在 70–108 MB/s（约 560–864 Mbps），美日新台主流均速达 46–79 MB/s，说明晚高峰持续下载时速并未被限流压低。',
        },
        {
          title: '物理 RTT 与专线稳定性需分开看待',
          detail:
            '美线 TLS RTT 为 145–231 ms 是跨洋光缆物理距离所致，真正决定加载卡不卡的是专线零拥堵与持续吞吐——10 条美线在 20:01 全线维持 46+ MB/s 即是有力佐证。',
        },
        {
          title: '客观正视 4 条波动节点（6.7%）与避坑策略',
          detail:
            '该轮全量压测中 JP06（6.13 MB/s）、JP08（19.29 MB/s）、SG02（12.55 MB/s）与 TW04（12.56 MB/s）出现临时降速。通过 Clash url-test 自动测速或挑选高分号段即可轻松避开。',
        },
      ],
      methodologyNote:
        '说明：本解析基于 2026-11-30 20:01（晚高峰）使用 Clash Verge Rev v1.5.x / Speedtest.net 导出的 60 条 IEPL 节点 12 秒连续测速样本提炼整理，下载速度单位均为 MB/s；实际连通体验会因本地宽带运营商、时段并发及服务端策略而变化，仅作客观选型参考。',
    },
  },
  ...PARTNER_AIRPORT_BRANDS,
  GLOBAL_CLOUD_BRAND,
];

export const BRAND_MONOGRAM_GRADIENTS: Record<AccentTone, string> = {
  indigo: 'from-indigo-600 via-violet-600 to-indigo-500',
  teal: 'from-teal-600 via-emerald-600 to-teal-500',
  amber: 'from-amber-500 via-orange-600 to-amber-600',
  sky: 'from-sky-500 via-blue-600 to-cyan-500',
  rose: 'from-rose-500 via-pink-600 to-rose-600',
};

/**
 * /airports/ 专页结构化数据：
 * 严格基于真实技术特征与选型维度构建排行榜与对比信息，不虚构未实测价格、跑分或虚高评分。
 */
export const AIRPORT_RANK_TIERS: AirportRankTier[] = [
  {
    rank: 'NO.01',
    categoryLabel: '顶级机场 · 高端机场推荐',
    title: 'IPLC / IEPL 全专线主力型（高可用旗舰梯队）',
    routeType: '端到端内网专线（IEPL / IPLC）',
    billingPattern: '标准月付 / 年付大流量档位为主，通常设多入口冗余',
    protocols: 'Clash / Mihomo / Sing-box / Shadowrocket',
    peakStability: '晚高峰低抖动、极少受公网跨境出口波动影响',
    streamAndAi: '通常配置独立落地与地区分流，流媒体及 AI 连通性友好',
    summary:
      '位于机场推荐排行榜第一梯队的方案类型，核心优势在于入口直达海外落地不经过拥堵公网边界，适合对连接中断零容忍的重度用户。',
    pros: [
      '晚高峰 20:00–23:00 丢包率与延迟波动明显低于公网链路',
      '通常具备华东、华南、华北多区域 BGP 入口自动容灾',
      '长连接（SSH、远程桌面、AI 流式响应）稳定不易断流',
    ],
    caveats: '专线带宽采购成本较高，单 GB 流量单价高于普通中转方案，建议按实际月流量需求选档。',
    suitableFor: '全职远程办公、高频开发者、高画质流媒体及主力稳连刚需用户',
    tone: 'indigo',
  },
  {
    rank: 'NO.02',
    categoryLabel: '稳定机场推荐 · 均衡中坚',
    title: '国内多线 BGP 中转均衡型（主力常用梯队）',
    routeType: '国内三网 BGP 入口 + 加密隧道中转',
    billingPattern: '月付 / 季付主流档位，部分支持按量叠加包',
    protocols: 'Trojan / Shadowsocks / VLESS（全端客户端兼容）',
    peakStability: '白天表现极佳，晚高峰随运营商负载存在小幅波动但整体可用',
    streamAndAi: '港/台/日/新/美节点覆盖齐全，主流流媒体与 AI 接口支持较好',
    summary:
      '兼顾稳定机场表现与合理订阅成本的均衡型结构，通过国内多线 BGP 机房优化三大运营商接入质量，是日常办公和学习使用率最高的梯队。',
    pros: [
      '电信、联通、移动三网适配相对均衡，较少出现单一运营商卡顿',
      '地区节点选择丰富，方便配合客户端自动测速组切换',
      '订阅倍率结构清晰，主流节点通常按 1x 基础倍率计费',
    ],
    caveats: '极少数高峰时段普通入口可能出现瞬时提速较慢，推荐优先选用带多入口备用的节点组。',
    suitableFor: '日常网页检索、学术研究、多端协同与中等流量用户',
    tone: 'teal',
  },
  {
    rank: 'NO.03',
    categoryLabel: '性价比机场 · 优质机场推荐',
    title: '高性价比轻量流媒体与按量计费型',
    routeType: '精选优化中转 + 区域负载均衡节点',
    billingPattern: '入门月付 / 不限时按量计费包（适合低频与备用）',
    protocols: 'Clash / Sing-box / v2rayNG / Shadowrocket',
    peakStability: '中轻度并发表现稳定，高倍率专线节点通常限量配额',
    streamAndAi: '满足常规海外视频播放与基础跨区访问需求',
    summary:
      '适合预算敏感型读者或需要第二条备用线路的场景。重点通过精简冗余冷门地区、保留高频核心节点来控制整体套餐成本。',
    pros: [
      '按量不限时或轻量月付门槛较低，闲置浪费少',
      '非常适合作为主线路异常时的冷备份订阅源',
      '基础配置简单，主流一键订阅客户端即可快速使用',
    ],
    caveats: '选购性价比机场时务必避开异常低价的“无限流量”宣传，警惕节点超售导致的晚高峰严重卡顿。',
    suitableFor: '轻度查资料用户、学生群体及多订阅备份需求',
    tone: 'sky',
  },
  {
    rank: 'NO.04',
    categoryLabel: 'AI 与低风控专属梯队',
    title: '原生住宅 / 高纯净落地节点机场',
    routeType: '优化中转入口 + 低风控静态/住宅属性落地 IP',
    billingPattern: '定向流量套餐，部分高纯净落地节点计费倍率略高',
    protocols: 'Mihomo / Sing-box（推荐配合自定义域名分流）',
    peakStability: '稳定性良好，核心价值在于出口 IP 信誉度',
    streamAndAi: '重点适配 AI 服务接口、电商后台、海外账号防风控场景',
    summary:
      '不同于单纯拼吞吐测速的榜单维度，此类节点专注于解决常规机房 IP 频繁触发验证码或服务封禁的痛点。',
    pros: [
      '显著降低海外账号登录、支付验证与 AI 接口访问的风控概率',
      '可作为分流规则中的“特定域名指定出口”，不必全量消耗该节点流量',
      '常见美区、日区、英区及冷门落地地区质量较高',
    ],
    caveats: '不建议用此类纯净节点下载大文件或挂机，应搭配日常中转节点实现分流最大化利用。',
    suitableFor: '跨境运营、AI 重度开发者、海外账号安全维护用户',
    tone: 'amber',
  },
];

export const AIRPORT_LINE_ANALYSES: AirportLineAnalysis[] = [
  {
    type: '公网直连线路',
    badge: '基础架构',
    hopsNote: '本地宽带 → 公网国际出口 → 目标机房',
    peakBehavior: '晚高峰易受国际出口丢包影响，延迟波动大',
    description:
      '流量直接经由民用公网跨越跨境网关，成本最低但抗干扰与抗拥堵能力最弱，目前已很少作为主力稳定机场架构。',
    tone: 'rose',
  },
  {
    type: '优化直连（CN2 GIA / 9929 / CMI）',
    badge: '精品直连',
    hopsNote: '本地宽带 → 运营商精品骨干网 → 海外目标机房',
    peakBehavior: '三网对应匹配时表现良好，跨网走线会折损体验',
    description:
      '依靠运营商高优先级精品回国/出海路由减少绕路，但对用户自身宽带归属运营商敏感度较高，更常见于自建 VPS 或特定直连方案。',
    tone: 'amber',
  },
  {
    type: '国内 BGP 多线中转',
    badge: '主流性价比',
    hopsNote: '本地宽带 → 国内 BGP 机房 → 加密隧道至海外落地',
    peakBehavior: '三网接入友好，整体吞吐与延迟处于较优平衡区间',
    description:
      '目前大多数优质机场推荐方案采用的核心架构。通过国内中转节点接管第一跳，大幅改善个人宽带直连海外的丢包与握手慢问题。',
    tone: 'teal',
  },
  {
    type: 'IPLC / IEPL 专线传输',
    badge: '高端旗舰',
    hopsNote: '国内入口机房 → 私有物理/以太网专线 → 海外落地',
    peakBehavior: '全天低延迟、低抖动，晚高峰稳定性处于第一梯队',
    description:
      '跨境核心段运行在企业级私有专线通道上，不参与公网拥塞竞争，是高端机场与顶级机场确保高 SLA 体验的关键基础设施。',
    tone: 'indigo',
  },
];

export const AIRPORT_SELECTION_GUIDES: SelectionTip[] = [
  {
    title: '1. 先看适用场景，再决定是否上高端专线',
    detail:
      '如果只是日常查资料或偶尔看视频，国内 BGP 中转的性价比机场已足够流畅；只有高频远程办公、会议或全天低抖动需求才建议优先考虑 IEPL/IPLC 专线梯队。',
  },
  {
    title: '2. 坚持“先短周期试用、再长期续费”原则',
    detail:
      '无论榜单口碑多好，不同城市与运营商（电信/联通/移动/广电）的接入路由存在客观差异，建议优先月付或小流量包实测一周晚高峰后再做长期决定。',
  },
  {
    title: '3. 核对客户端生态与流量倍率规则',
    detail:
      '确认服务原生支持 Clash Meta (Mihomo) 或 Sing-box 订阅格式，并仔细查看节点名称中的倍率标识（如 1x、2x、0.5x），避免高倍率落地节点快速耗尽配额。',
  },
  {
    title: '4. 准备分流规则与冷备用订阅策略',
    detail:
      '合理开启国内外智能分流不仅能避免国内网站变慢，还能节省一半以上流量；重要工作场景建议保留一个不限时按量机场作为应急备用。',
  },
];
