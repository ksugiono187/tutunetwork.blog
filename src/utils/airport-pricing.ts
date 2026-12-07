import { FEATURED_AIRPORT_BRANDS, type AirportBrandItem, type AirportPlanItem } from '@/config/airports';

export type CycleFilterKey = 'all' | 'annual' | 'monthly' | 'onetime';

export interface ComputedPlanRow {
  brandSlug: string;
  brandName: string;
  brandRank: string;
  brandUrl: string;
  couponCode: string;
  discountLabel: string;
  discountRate: number;
  planId: string;
  planName: string;
  period: string;
  cycleKey: Exclude<CycleFilterKey, 'all'>;
  monthlyTrafficLabel: string;
  effectiveMonthlyGB: number;
  totalPeriodGB: number;
  originalPrice: number;
  originalPriceFormatted: string;
  discountedPrice: number;
  discountedMonthlyAvg: number;
  costPerGB: number;
  deviceLimit: string;
  detailHref: string;
  brandOrder: number;
}

/** 从类似 `¥109.00` 或 `¥19.99` 的字符串解析数值 */
export function parsePriceCNY(priceText: string): number {
  const match = priceText.replace(/,/g, '').match(/[\d.]+/);
  return match ? Number.parseFloat(match[0]) : 0;
}

/** 解析 `80GB` / `1.6TB` 等流量描述为 GB 数值（按 1TB = 1000GB 标尺统一换算） */
export function parseTrafficGB(trafficText: string): number {
  const match = trafficText.trim().match(/([\d.]+)\s*(TB|GB)/i);
  if (!match) return 0;
  const num = Number.parseFloat(match[1]);
  return match[2].toUpperCase() === 'TB' ? num * 1000 : num;
}

/** 从优惠码说明文案提取折扣率（例如 `8折 -> 0.8`、`85折 -> 0.85`） */
export function parseDiscountRate(brand: Pick<AirportBrandItem, 'couponLabel' | 'badge'>): {
  rate: number;
  label: string;
} {
  const source = `${brand.couponLabel ?? ''} ${brand.badge ?? ''}`;
  const match = source.match(/(\d+(?:\.\d+)?)\s*折/);
  if (!match) return { rate: 1, label: '原价' };
  const rawNum = Number.parseFloat(match[1]);
  const rate = rawNum >= 10 ? rawNum / 100 : rawNum / 10;
  return { rate, label: `${match[1]}折` };
}

function classifyCycle(plan: AirportPlanItem): Exclude<CycleFilterKey, 'all'> {
  if (plan.period === '年') return 'annual';
  if (plan.period === '一次性' || plan.period === '终身' || plan.categoryKey === 'onetime') {
    return 'onetime';
  }
  return 'monthly';
}

/** 汇总可用于统一比价的套餐，计算折后均价与单 GB 成本。 */
export function buildAllComputedPlans(): ComputedPlanRow[] {
  const rows: ComputedPlanRow[] = [];

  FEATURED_AIRPORT_BRANDS.forEach((brand, brandOrder) => {
    if (brand.plansIntro?.referenceSource) return;
    const { rate, label } = parseDiscountRate(brand);
    const plans = brand.plans ?? [];

    plans.forEach((plan) => {
      const unitGB = parseTrafficGB(plan.monthlyTraffic);
      // 跳过按需定制/无固定流量数字的方案，避免在单 GB 排序中误算成 ¥0.000/GB
      if (unitGB <= 0) return;

      const originalPrice = parsePriceCNY(plan.price);
      const cycleKey = classifyCycle(plan);

      // 年付按 12 个月，季付按 3 个月，月付/永久包按 1 期计算总有效流量与月均成本
      const periodMonths = cycleKey === 'annual' ? 12 : plan.period === '季' ? 3 : 1;
      const totalPeriodGB = unitGB * periodMonths;
      const effectiveMonthlyGB = unitGB;
      const discountedPrice = Number((originalPrice * rate).toFixed(2));
      const discountedMonthlyAvg = Number((discountedPrice / periodMonths).toFixed(2));
      const costPerGB = Number((discountedPrice / totalPeriodGB).toFixed(3));

      rows.push({
        brandSlug: brand.slug,
        brandName: brand.name,
        brandRank: brand.rank.split(' · ')[0],
        brandUrl: brand.url,
        couponCode: brand.couponCode ?? '',
        discountLabel: label,
        discountRate: rate,
        planId: plan.id,
        planName: plan.name,
        period: plan.period,
        cycleKey,
        monthlyTrafficLabel: plan.monthlyTraffic,
        effectiveMonthlyGB,
        totalPeriodGB,
        originalPrice,
        originalPriceFormatted: plan.price,
        discountedPrice,
        discountedMonthlyAvg,
        costPerGB,
        deviceLimit: plan.deviceLimit,
        detailHref: `/airports/${brand.slug}/#plan-${plan.id}`,
        brandOrder,
      });
    });
  });

  return rows;
}
