import { decemberBenchmark } from '@/config/december-benchmarks';
import type { AirportBrandItem, AirportPlanItem } from '@/config/airports';

const entryHost = 'fast.v2yunvipaff.com';
const inviteCode = 'xYEe8gyb';
const couponCode = 'rabbit';

const referenceSpecs = {
  speedLimit: '不限速（参考）',
  deviceLimit: '不限（参考）',
  lineArchitecture: 'IPLC / IEPL（参考）',
  multiplierNote: '1.0×（参考）',
};

const annualTiers = [
  { id: 'annual-limited', name: '年付版限量款', price: '79.90', traffic: 45, monthlyPrice: '6.66' },
  { id: 'annual-enhanced', name: '年付加强专线', price: '120', traffic: 75, monthlyPrice: '10.00' },
];

const monthlyTiers = [
  { id: 'monthly-standard', name: '普通版', price: '19.90', traffic: 150, use: '日常浏览、办公和首次试用' },
  { id: 'monthly-advanced', name: '进阶版', price: '29.90', traffic: 200, use: '日常多设备使用或经常看视频' },
  { id: 'monthly-professional', name: '专业版', price: '59.90', traffic: 500, use: '频繁观看视频或下载大文件' },
  { id: 'monthly-ultimate', name: '至尊版', price: '119.90', traffic: 1000, use: '每月有较大流量需求的个人或团队' },
];

const prepaidTiers = [
  { id: 'prepaid-100', price: '100', traffic: 100, use: '偶尔出差或低频备用' },
  { id: 'prepaid-200', price: '160', traffic: 200, use: '使用时段不固定，需要较多备用流量' },
  { id: 'prepaid-500', price: '340', traffic: 500, use: '间歇性大流量，预计能用完总额度' },
];

const plans: AirportPlanItem[] = [
  ...annualTiers.map((tier): AirportPlanItem => ({
    ...referenceSpecs,
    id: tier.id,
    tierTag: '年付订阅',
    name: tier.name,
    tagline: '按年付款，参考流量按月列示。',
    price: `¥${tier.price}`,
    period: '年',
    priceNote: `每月折合约 ¥${tier.monthlyPrice}，下单时一次付清当期年费。`,
    monthlyTraffic: `${tier.traffic} GB`,
    billingCycles: ['年付'],
    suitableFor: '月用量较低且已验证线路的用户',
    categoryKey: 'daily',
    tone: 'sky',
    features: [{ label: '购买前确认', value: '核对是否在售、每月额度如何刷新，以及到期后是否按同价续订。' }],
  })),
  ...monthlyTiers.map((tier): AirportPlanItem => ({
    ...referenceSpecs,
    id: tier.id,
    tierTag: '周期订阅',
    name: tier.name,
    tagline: '选择所需周期，参考额度按月列示。',
    price: `¥${tier.price}`,
    period: '月',
    monthlyTraffic: `${tier.traffic} GB`,
    billingCycles: ['月付', '季付', '年付'],
    suitableFor: tier.use,
    categoryKey: tier.traffic >= 500 ? 'pro' : 'daily',
    tone: 'indigo',
    features: [{ label: '不同周期', value: '卡片列月付参考价，季付与年付的选项和总价以面板为准。' }],
  })),
  ...prepaidTiers.map((tier): AirportPlanItem => ({
    ...referenceSpecs,
    id: tier.id,
    tierTag: '一次性流量包',
    name: `不限时流量包（${tier.traffic} GB）`,
    tagline: '一次付费购买固定总量。',
    price: `¥${tier.price}`,
    period: '一次性',
    trafficLabel: '总流量',
    monthlyTraffic: `${tier.traffic} GB`,
    billingCycles: ['一次性'],
    suitableFor: tier.use,
    categoryKey: 'onetime',
    tone: 'teal',
    features: [{ label: '额度与有效期', value: '总量不按月重置。下单前确认当前有效期与用完后的处理方式。' }],
  })),
];

export const V2YUN_BRAND: AirportBrandItem = {
  slug: 'v2yun',
  rank: '新增收录',
  name: '唯兔云（V2云）',
  logo: '/images/airports/v2yun-logo.png',
  monogram: '唯兔',
  tone: 'indigo',
  badge: '9 档套餐参考',
  tagline: '年付、周期订阅与一次性流量包',
  cardSummary: '月付参考 ¥19.90 起，每月 150 GB。轻量年付参考 ¥79.90，每月 45 GB。',
  description: '唯兔云收录两档年付、四档周期订阅和三档一次性流量包。可通过线路检测入口进入服务面板核对当前售价和计费条款。',
  url: `https://${entryHost}/#/?code=${inviteCode}`,
  entryLabel: '访问唯兔云线路检测入口',
  couponCode,
  couponLabel: '结算优惠码',
  highlights: [
    '年付档的参考流量为每月 45 GB 或 75 GB。',
    '四档周期订阅的参考月流量为 150–1,000 GB。',
    '一次性流量包为 100、200 或 500 GB 总量。',
  ],
  plansIntro: {
    eyebrow: '套餐与计费',
    title: '唯兔云 9 档套餐价格与流量',
    subtitle: '选择订阅档时比较单次付款金额与月度流量。选择一次性包时比较总流量、有效期和是否需要重置。',
    note: '表中价格与规格供选购参考。实际售价、流量刷新、设备数和倍率以服务面板为准。',
    referenceSource: { href: 'https://jichangtuijian2027.blog/airports/v2yun/' },
  },
  plans,
  speedBenchmark: decemberBenchmark('v2yun'),
  detail: {
    seoTitle: '唯兔云（V2云）9 档套餐、60 节点测速与订阅指南',
    seoDescription: '查看唯兔云年付 45 GB／75 GB、周期档 150–1,000 GB 与一次性流量包的参考价格、晚高峰测速和导入订阅步骤。',
    seoKeywords: '唯兔云,V2云,唯兔云套餐,唯兔云价格,唯兔云订阅,机场推荐',
    whyChooseHeading: '唯兔云套餐怎么选？',
    overview: '首次试用可以先对照普通版的 ¥19.90 月付和每月 150 GB。使用量低且已经验证线路时，再看两档年付。若只在出差或备用时使用，可以比较一次性包的总额度与有效期。',
    specs: [
      { label: '品牌名称', value: '唯兔云（V2云）' },
      { label: '线路检测入口', value: entryHost },
      { label: '邀请参数', value: `${inviteCode}（已附在访问链接中）` },
      { label: '结算优惠码', value: `${couponCode}（适用套餐、抵扣金额及有效期以结算页为准）` },
      { label: '流量口径', value: '周期订阅列每月额度，一次性流量包列总额度。' },
      { label: '测速样本', value: '2026-12-11 晚高峰，覆盖五个地区的 60 个节点。', href: '#benchmark', linkText: '查看测速图与分地区摘要' },
    ],
    onboardingSteps: [
      { step: '01', title: '打开线路检测入口', detail: '等页面完成检测，再打开推荐目标。若结果为空，可使用入口页的重新检测功能，并核对实际打开的域名。' },
      { step: '02', title: '核对套餐并输入优惠码', detail: `如注册页显示邀请信息，检查是否带入 ${inviteCode}。选购时核对计费周期、流量刷新、设备数和退款条件，再在结算页输入 ${couponCode}，确认优惠是否适用及实际付款金额。` },
      { step: '03', title: '导入订阅并验证连接', detail: '开通后在服务面板选择与客户端匹配的订阅格式。导入成功后，使用常用网站或应用测试连接，再核对面板上的流量扣减。' },
    ],
    usageTips: [
      '线路检测页的延迟对应访问入口。订阅节点的实际速度应在客户端和常用业务中分别验证。',
      '订阅地址可能带有账户凭证，分享截图或日志前请遮盖完整链接。',
    ],
    disclaimer: '下单前请核对实际付款、流量刷新、有效期与退款条件。邀请链接可能产生推荐收益。',
  },
};
