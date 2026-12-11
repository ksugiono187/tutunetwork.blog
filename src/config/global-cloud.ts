import { decemberBenchmark } from '@/config/december-benchmarks';
import type { AirportBrandItem, AirportPlanItem } from '@/config/airports';

export const GLOBAL_CLOUD_COUPON_CODE = 'tt88';

const referenceUrl = 'https://jichangtuijian2027.blog/airports/quanqiuyun/';
const subscriptionCycles = ['月付', '季付', '年付'];
const referenceLimits = {
  speedLimit: '不限速（参考）',
  deviceLimit: '不限（参考）',
  multiplierNote: '1.0×（参考）',
};

const monthlyTiers = [
  { id: 'entry', name: '入门方案', price: 20, traffic: 120, use: '首次试用、网页与日常办公' },
  { id: 'advanced', name: '进阶方案', price: 40, traffic: 300, use: '经常观看视频或在多台设备上使用' },
  { id: 'high', name: '高端方案', price: 100, traffic: 700, use: '高频视频和大文件传输' },
  { id: 'business', name: '商业方案', price: 180, traffic: 1500, use: '月流量需求较高的个人或团队' },
];

const prepaidTiers = [
  { id: 'prepaid-light', name: '不限时轻量包', price: 100, traffic: 100, use: '低频使用或备用' },
  { id: 'prepaid-standard', name: '不限时标准包', price: 360, traffic: 400, use: '使用频率不固定且有一定用量' },
  { id: 'prepaid-large', name: '不限时大容量包', price: 700, traffic: 800, use: '间歇性大流量使用' },
];

const plans: AirportPlanItem[] = [
  {
    ...referenceLimits,
    id: 'annual-light',
    tierTag: '轻量年付',
    name: '轻量版',
    tagline: '按年付款，按月获得流量额度。',
    price: '约 ¥99',
    period: '年',
    priceNote: '参考年价除以 12 约为 ¥8.25/月，结算时按年付款。',
    monthlyTraffic: '59 GB',
    billingCycles: ['年付'],
    lineArchitecture: 'IPLC（参考页标注）',
    suitableFor: '月用量低于 59 GB，且已验证线路符合需求的用户',
    categoryKey: 'daily',
    tone: 'sky',
    features: [{ label: '流量周期', value: '参考为每月 59 GB，具体刷新日期以面板显示为准。' }],
  },
  ...monthlyTiers.map((tier): AirportPlanItem => ({
    ...referenceLimits,
    id: tier.id,
    tierTag: '周期订阅',
    name: tier.name,
    tagline: '参考按月分配流量，按所选周期付款。',
    price: `¥${tier.price}`,
    period: '月',
    monthlyTraffic: `${tier.traffic} GB`,
    billingCycles: subscriptionCycles,
    lineArchitecture: 'BGP 优化（参考页标注）',
    suitableFor: tier.use,
    categoryKey: tier.traffic >= 700 ? 'pro' : 'daily',
    tone: 'indigo',
    features: [{ label: '购买周期', value: '此处列月付参考价，季付和年付总额请在选定周期后核对。' }],
  })),
  ...prepaidTiers.map((tier): AirportPlanItem => ({
    ...referenceLimits,
    id: tier.id,
    tierTag: '一次性流量',
    name: tier.name,
    tagline: '一次购买固定总量，按使用量扣减。',
    price: `¥${tier.price}`,
    period: '一次性',
    trafficLabel: '总流量',
    monthlyTraffic: `${tier.traffic} GB`,
    billingCycles: ['一次性'],
    lineArchitecture: 'BGP 优化（参考页标注）',
    suitableFor: tier.use,
    categoryKey: 'onetime',
    tone: 'teal',
    features: [{ label: '额度与有效期', value: '表中为总量，不按月刷新。参考页标为不限时，购买前确认当前条款。' }],
  })),
  {
    ...referenceLimits,
    id: 'dedicated-ip',
    tierTag: '独享公网 IP',
    name: '独享私人专线',
    tagline: '面向需要独立出口的使用场景。',
    price: '¥680',
    period: '月',
    priceNote: '指定参考页列 ¥680/月，另有公开记录列 ¥600/月。请以当前结算价为准。',
    monthlyTraffic: '500 GB',
    billingCycles: subscriptionCycles,
    lineArchitecture: '独立公网 IP（参考页标注）',
    suitableFor: '有固定出口需求，且已确认 IP 和带宽条款的用户',
    categoryKey: 'pro',
    tone: 'rose',
    features: [{ label: '独享范围', value: '购买前确认 IP 地区、是否固定、是否独享带宽，以及更换 IP 的条件。' }],
  },
];

export const GLOBAL_CLOUD_BRAND: AirportBrandItem = {
  slug: 'quanqiuyun',
  rank: '新增收录',
  name: '全球云',
  logo: '/images/airports/quanqiuyun-logo.png',
  monogram: '全球',
  tone: 'sky',
  badge: '9 档套餐参考 · 60 节点测速',
  tagline: '提供年付、周期订阅、一次性流量与独享 IP 方案参考',
  cardSummary: `参考入门月付 ¥20／120 GB，轻量年付约 ¥99／每月 59 GB。结算可输入优惠码 ${GLOBAL_CLOUD_COUPON_CODE} 核对抵扣。`,
  description: `全球云的公开资料列出 9 档套餐，包含周期订阅、一次性流量包和独享 IP。访问入口包含邀请码 NE1AcNIX。结算可输入 ${GLOBAL_CLOUD_COUPON_CODE}，适用套餐和金额以服务方结算页为准。`,
  url: 'https://sswdh.gcvipaff.com/#/?code=NE1AcNIX',
  entryLabel: '访问全球云收录入口',
  couponCode: GLOBAL_CLOUD_COUPON_CODE,
  couponLabel: '结算优惠码',
  highlights: [
    '入门月付参考为 ¥20，每月 120 GB。',
    '一次性流量包列有 100 GB、400 GB、800 GB 三档。',
    `邀请码 NE1AcNIX 已带入访问链接，优惠码 ${GLOBAL_CLOUD_COUPON_CODE} 在结算页输入。`,
  ],
  isPrimary: false,
  plansIntro: {
    eyebrow: '套餐与计费',
    title: '全球云 9 档套餐价格与流量',
    subtitle: '周期档按月给出额度，一次性流量包按总量列示。下表价格均为优惠前参考价，季付与年付总价以实际选择的结算周期为准。',
    note: '规格来自第三方公开资料。参考页标注不限速、不限设备且为 1.0× 流量倍率，实际限制、额度刷新和优惠以当前服务条款及结算页为准。',
    referenceSource: { href: referenceUrl, label: '查看 2027 机场推荐的全球云参考页' },
  },
  plans,
  speedBenchmark: decemberBenchmark('quanqiuyun'),
  detail: {
    seoTitle: `全球云套餐价格、60 节点测速与使用指南 · 优惠码 ${GLOBAL_CLOUD_COUPON_CODE}`,
    seoDescription: `查看全球云 9 档套餐参考价格、60 个节点的晚高峰测速原图、结算优惠码 ${GLOBAL_CLOUD_COUPON_CODE} 和订阅导入步骤。`,
    seoKeywords: `全球云,全球云机场,全球云入口,全球云优惠码,${GLOBAL_CLOUD_COUPON_CODE},NE1AcNIX,机场推荐`,
    whyChooseHeading: '全球云套餐怎么选？',
    overview: '想先验证兼容性，可以从每月 120 GB 的入门档开始。轻量年付每月 59 GB，适合用量可预估且已验证线路的用户。使用集中在差旅等少数时段时，可以对比一次性总量与有效期。需要固定出口时，再向服务方确认独享专线的 IP 与带宽条款。',
    specs: [
      { label: '品牌名称', value: '全球云（维护者提供）' },
      { label: '收录日期', value: '2026-12-04' },
      { label: '访问入口', value: 'sswdh.gcvipaff.com（含邀请参数）' },
      { label: '邀请码', value: 'NE1AcNIX（链接内保留）' },
      { label: '结算优惠码', value: `${GLOBAL_CLOUD_COUPON_CODE}（适用套餐、抵扣金额及有效期以结算页为准）` },
      { label: '公开候选域名', value: '入口列出 3 个，可能随服务方调整' },
      { label: '流量口径', value: '订阅档列月额度，一次性档列总额度。刷新时间与有效期以面板为准。' },
      { label: '独享专线异价记录', value: '另一份公开资料刊载 ¥600/月，本文采用指定参考页所列的 ¥680/月。', href: 'https://clashhubs.co/reviews/quanqiuyun/', linkText: '查看异价来源' },
      { label: '线路与设备限制', value: '参考资料的线路、设备和倍率规格需以选定套餐的当前条款核对。' },
      { label: '测速样本', value: '2026-12-11 晚高峰，覆盖五个地区的 60 个 VLESS 节点。', href: '#benchmark', linkText: '查看原图和分地区结果' },
    ],
    onboardingSteps: [
      { step: '01', title: '打开入口并注册或登录', detail: '通过本页访问入口，核对候选域名和服务条款后进入账户面板。首次注册时确认入口是否带入邀请码 NE1AcNIX。' },
      { step: '02', title: '选套餐并验证优惠', detail: `在账户面板选定套餐及周期，核对流量的刷新或到期条件。在结算页输入 ${GLOBAL_CLOUD_COUPON_CODE}，确认抵扣与应付金额后再付款。` },
      { step: '03', title: '复制并导入订阅', detail: '开通后在面板找到订阅或客户端配置入口。选择与客户端匹配的订阅格式，复制链接并在客户端的订阅管理中导入和更新。订阅链接含账户凭证，请妥善保管。' },
      { step: '04', title: '验证连接和用量统计', detail: '先启用规则分流并连接一个常用地区，打开实际使用的网站或应用。再回到面板确认流量扣减，并在自己的常用时段复测速度与稳定性。' },
    ],
    usageTips: [
      '桌面可按下方教程使用 Clash Verge Rev。移动端先核对面板支持的订阅格式，再选择兼容客户端。',
      '订阅更新失败时，先检查套餐是否已生效、订阅是否过期和客户端格式是否匹配。分享截图前遮盖订阅地址和账号信息。',
      '对比一次性包时看总量和有效期限，对比年付时看一次实付金额和每月额度。',
    ],
    disclaimer: '套餐信息整理自第三方公开资料，当前价格、适用优惠及权益以服务方结算页和条款为准。邀请链接可能产生推荐收益。',
  },
};
