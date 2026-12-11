import type { AirportSpeedBenchmark } from '@/config/airports';

const TEST_DATE = '2026-12-11';
const REGIONS = [
  {name: '香港', nodeCount: 20, tone: 'indigo'},
  {name: '日本', nodeCount: 10, tone: 'sky'},
  {name: '新加坡', nodeCount: 10, tone: 'teal'},
  {name: '美国', nodeCount: 10, tone: 'amber'},
  {name: '台湾', nodeCount: 10, tone: 'rose'},
] as const;
const UDP_TYPES = ['FullCone', 'RestrictedCone', 'Unknown'] as const;
type UdpCounts = readonly [number, number, number];

interface RegionalResults {
  latency: string;
  download: string;
  average: number;
  udp: UdpCounts;
}

interface BenchmarkResults {
  name: string;
  time: string;
  averageTls: number;
  averageDownload: number;
  peakDownload: number;
  regions: RegionalResults[];
}

const RESULTS = {
  firefly: {
    name: 'Firefly机场', time: '20:11:22', averageTls: 71.8, averageDownload: 55.46, peakDownload: 155.65,
    regions: [
      { latency: '21–35 / 47–83 ms', download: '60.26–111.99 / 155.65 MB/s', average: 71.72, udp: [12, 5, 3] },
      { latency: '49–75 / 82–123 ms', download: '17.35–63.89 / 79.51 MB/s', average: 50.84, udp: [6, 1, 3] },
      { latency: '63–88 / 96–128 ms', download: '46.45–61.76 / 79.31 MB/s', average: 53.97, udp: [7, 2, 1] },
      { latency: '138–205 / 164–248 ms', download: '11.18–53.92 / 68.89 MB/s', average: 36.88, udp: [7, 2, 1] },
      { latency: '39–63 / 78–107 ms', download: '11.55–60.36 / 79.45 MB/s', average: 47.66, udp: [8, 1, 1] },
    ],
  },
  kuajie: {
    name: '跨界云', time: '21:28:44', averageTls: 71.5, averageDownload: 53.53, peakDownload: 152.02,
    regions: [
      { latency: '24–37 / 52–85 ms', download: '55.06–112.15 / 152.02 MB/s', average: 69.70, udp: [15, 4, 1] },
      { latency: '60–80 / 90–109 ms', download: '7.41–56.50 / 80.79 MB/s', average: 47.61, udp: [6, 1, 3] },
      { latency: '62–96 / 92–129 ms', download: '13.01–61.83 / 75.79 MB/s', average: 39.53, udp: [3, 5, 2] },
      { latency: '146–214 / 183–261 ms', download: '35.77–50.70 / 64.59 MB/s', average: 43.88, udp: [5, 0, 5] },
      { latency: '43–64 / 69–91 ms', download: '38.80–60.35 / 75.20 MB/s', average: 50.77, udp: [9, 1, 0] },
    ],
  },
  wavenet: {
    name: '浪网', time: '21:58:40', averageTls: 68.7, averageDownload: 55.48, peakDownload: 156.72,
    regions: [
      { latency: '24–36 / 54–77 ms', download: '12.25–115.09 / 156.72 MB/s', average: 69.50, udp: [13, 4, 3] },
      { latency: '53–76 / 89–122 ms', download: '17.97–70.37 / 86.02 MB/s', average: 54.47, udp: [6, 4, 0] },
      { latency: '61–92 / 89–127 ms', download: '10.44–52.97 / 70.21 MB/s', average: 45.01, udp: [7, 2, 1] },
      { latency: '144–195 / 177–237 ms', download: '37.63–54.55 / 69.13 MB/s', average: 43.18, udp: [5, 4, 1] },
      { latency: '45–66 / 76–106 ms', download: '41.41–62.96 / 80.18 MB/s', average: 51.21, udp: [8, 2, 0] },
    ],
  },
  lingdong: {
    name: '灵动云', time: '21:28:29', averageTls: 74.7, averageDownload: 53.59, peakDownload: 153.59,
    regions: [
      { latency: '28–41 / 54–83 ms', download: '19.27–111.16 / 153.59 MB/s', average: 65.88, udp: [10, 5, 5] },
      { latency: '54–86 / 82–130 ms', download: '12.72–65.21 / 86.06 MB/s', average: 50.72, udp: [7, 3, 0] },
      { latency: '68–99 / 98–135 ms', download: '39.20–66.94 / 83.13 MB/s', average: 51.50, udp: [6, 2, 2] },
      { latency: '145–208 / 173–249 ms', download: '12.35–54.56 / 67.46 MB/s', average: 36.50, udp: [5, 3, 2] },
      { latency: '46–63 / 81–108 ms', download: '39.28–60.03 / 74.29 MB/s', average: 51.05, udp: [6, 4, 0] },
    ],
  },
  civet: {
    name: '灵猫', time: '20:02:08', averageTls: 69.5, averageDownload: 54.53, peakDownload: 156.46,
    regions: [
      { latency: '24–36 / 53–79 ms', download: '55.51–110.29 / 156.46 MB/s', average: 67.39, udp: [9, 6, 5] },
      { latency: '52–77 / 92–122 ms', download: '42.73–68.68 / 88.98 MB/s', average: 55.27, udp: [7, 3, 0] },
      { latency: '64–93 / 91–138 ms', download: '7.08–58.93 / 84.42 MB/s', average: 44.14, udp: [6, 1, 3] },
      { latency: '138–210 / 170–244 ms', download: '34.31–51.75 / 66.34 MB/s', average: 42.07, udp: [7, 1, 2] },
      { latency: '43–67 / 75–109 ms', download: '16.01–61.74 / 76.17 MB/s', average: 50.94, udp: [6, 2, 2] },
    ],
  },
  muguang: {
    name: '暮光网络', time: '20:38:26', averageTls: 70.8, averageDownload: 53.71, peakDownload: 146.59,
    regions: [
      { latency: '23–35 / 49–81 ms', download: '16.19–106.22 / 146.59 MB/s', average: 68.14, udp: [11, 7, 2] },
      { latency: '48–64 / 79–106 ms', download: '50.91–63.63 / 83.40 MB/s', average: 57.88, udp: [7, 3, 0] },
      { latency: '62–94 / 94–134 ms', download: '41.51–55.03 / 73.30 MB/s', average: 48.15, udp: [5, 3, 2] },
      { latency: '150–211 / 188–251 ms', download: '16.15–49.14 / 63.47 MB/s', average: 39.88, udp: [8, 1, 1] },
      { latency: '42–63 / 73–110 ms', download: '13.75–58.35 / 72.64 MB/s', average: 40.07, udp: [3, 4, 3] },
    ],
  },
  quanqiuyun: {
    name: '全球云', time: '20:27:06', averageTls: 61.6, averageDownload: 67.50, peakDownload: 165.77,
    regions: [
      { latency: '23–37 / 54–80 ms', download: '38.50–105.19 / 144.65 MB/s', average: 71.98, udp: [20, 0, 0] },
      { latency: '48–61 / 84–114 ms', download: '57.38–101.51 / 149.61 MB/s', average: 72.88, udp: [10, 0, 0] },
      { latency: '56–78 / 91–117 ms', download: '23.84–65.51 / 160.34 MB/s', average: 45.33, udp: [7, 0, 3] },
      { latency: '136–162 / 176–220 ms', download: '61.76–112.48 / 165.77 MB/s', average: 83.73, udp: [10, 0, 0] },
      { latency: '39–51 / 76–95 ms', download: '47.98–64.22 / 158.71 MB/s', average: 59.11, udp: [10, 0, 0] },
    ],
  },
  flashleap: {
    name: '闪跃', time: '19:25:04', averageTls: 73.3, averageDownload: 53.00, peakDownload: 150.04,
    regions: [
      { latency: '26–39 / 54–84 ms', download: '53.46–103.05 / 150.04 MB/s', average: 69.23, udp: [12, 6, 2] },
      { latency: '52–81 / 93–119 ms', download: '14.00–59.33 / 83.44 MB/s', average: 44.03, udp: [7, 2, 1] },
      { latency: '66–96 / 96–138 ms', download: '6.48–58.29 / 80.82 MB/s', average: 43.19, udp: [7, 1, 2] },
      { latency: '143–206 / 176–253 ms', download: '37.87–51.27 / 66.62 MB/s', average: 45.26, udp: [5, 3, 2] },
      { latency: '51–66 / 81–108 ms', download: '39.79–56.35 / 76.73 MB/s', average: 47.06, udp: [7, 2, 1] },
    ],
  },
  laddercloud: {
    name: '梯子云', time: '21:16:22', averageTls: 67.4, averageDownload: 60.71, peakDownload: 167.66,
    regions: [
      { latency: '18–32 / 43–78 ms', download: '59.73–119.77 / 167.66 MB/s', average: 75.26, udp: [15, 4, 1] },
      { latency: '46–75 / 90–112 ms', download: '45.24–68.23 / 95.39 MB/s', average: 61.08, udp: [6, 3, 1] },
      { latency: '57–91 / 88–131 ms', download: '12.46–72.81 / 89.42 MB/s', average: 54.51, udp: [3, 5, 2] },
      { latency: '138–207 / 170–257 ms', download: '34.40–57.34 / 70.45 MB/s', average: 47.61, udp: [3, 5, 2] },
      { latency: '37–61 / 73–101 ms', download: '17.50–65.92 / 80.65 MB/s', average: 50.53, udp: [5, 3, 2] },
    ],
  },
  breezenet: {
    name: '微风网络', time: '21:45:15', averageTls: 72.0, averageDownload: 57.23, peakDownload: 162.11,
    regions: [
      { latency: '21–33 / 51–80 ms', download: '16.39–122.32 / 162.11 MB/s', average: 70.87, udp: [13, 4, 3] },
      { latency: '53–75 / 83–116 ms', download: '47.03–67.28 / 90.60 MB/s', average: 58.29, udp: [6, 3, 1] },
      { latency: '60–90 / 95–128 ms', download: '14.07–66.55 / 84.01 MB/s', average: 48.98, udp: [8, 1, 1] },
      { latency: '143–202 / 183–239 ms', download: '7.89–53.53 / 65.67 MB/s', average: 39.54, udp: [9, 0, 1] },
      { latency: '38–63 / 74–110 ms', download: '48.80–64.36 / 80.79 MB/s', average: 54.81, udp: [7, 2, 1] },
    ],
  },
  v2yun: {
    name: '唯兔云', time: '20:45:47', averageTls: 70.2, averageDownload: 73.85, peakDownload: 205.71,
    regions: [
      { latency: '21–35 / 46–81 ms', download: '70.44–150.64 / 205.71 MB/s', average: 91.18, udp: [11, 7, 2] },
      { latency: '49–78 / 80–120 ms', download: '61.95–88.22 / 114.98 MB/s', average: 76.29, udp: [8, 1, 1] },
      { latency: '59–92 / 89–137 ms', download: '6.99–84.98 / 112.26 MB/s', average: 60.30, udp: [6, 3, 1] },
      { latency: '139–201 / 165–238 ms', download: '10.51–69.95 / 91.08 MB/s', average: 55.35, udp: [7, 2, 1] },
      { latency: '40–65 / 71–107 ms', download: '55.64–80.54 / 105.34 MB/s', average: 68.78, udp: [3, 4, 3] },
    ],
  },
  worryfree: {
    name: '无忧链接', time: '19:43:40', averageTls: 74.1, averageDownload: 63.66, peakDownload: 175.63,
    regions: [
      { latency: '25–39 / 54–77 ms', download: '6.60–132.16 / 175.63 MB/s', average: 77.07, udp: [14, 5, 1] },
      { latency: '55–77 / 89–121 ms', download: '53.29–80.26 / 99.45 MB/s', average: 64.43, udp: [5, 3, 2] },
      { latency: '70–97 / 108–144 ms', download: '45.77–75.11 / 93.83 MB/s', average: 61.75, udp: [4, 4, 2] },
      { latency: '142–198 / 181–238 ms', download: '14.05–57.69 / 77.54 MB/s', average: 45.94, udp: [7, 1, 2] },
      { latency: '49–68 / 73–110 ms', download: '20.61–68.26 / 89.59 MB/s', average: 55.70, udp: [6, 4, 0] },
    ],
  },
  yinxingren: {
    name: '隐形人', time: '20:45:18', averageTls: 57.3, averageDownload: 110.22, peakDownload: 226.40,
    regions: [
      { latency: '24–33 / 51–66 ms', download: '109.92–174.97 / 226.40 MB/s', average: 130.56, udp: [19, 1, 0] },
      { latency: '43–58 / 73–89 ms', download: '95.14–126.45 / 160.61 MB/s', average: 110.50, udp: [9, 1, 0] },
      { latency: '52–67 / 82–104 ms', download: '30.66–120.68 / 153.53 MB/s', average: 98.02, udp: [8, 2, 0] },
      { latency: '122–148 / 156–177 ms', download: '74.91–96.34 / 125.68 MB/s', average: 89.22, udp: [9, 1, 0] },
      { latency: '34–46 / 57–81 ms', download: '84.09–117.22 / 149.98 MB/s', average: 102.47, udp: [8, 2, 0] },
    ],
  },
} satisfies Record<string, BenchmarkResults>;

export function decemberBenchmark(slug: keyof typeof RESULTS): AirportSpeedBenchmark {
  const { name, time, averageTls, averageDownload, peakDownload, regions } = RESULTS[slug];
  const nodeCount = REGIONS.reduce((total, region) => total + region.nodeCount, 0);
  const udpStats = UDP_TYPES.map((label, index) => ({
    label,
    value: String(regions.reduce((total, region) => total + region.udp[index], 0)),
  }));

  return {
    eyebrow: '晚高峰测速',
    sampleMeta: `${TEST_DATE} ${time} · ${nodeCount} 个节点 · 12 秒速率序列`,
    title: `${name}晚高峰测速与节点分布`,
    subtitle: '样本覆盖香港、日本、新加坡、美国和台湾。原图可查看每个节点的 TLS RTT、HTTPS 建连延迟、下载均速、峰值、12 秒速率序列和 UDP 类型。',
    sourceImage: {
      src: `/images/airports/${slug}-speedtest-${TEST_DATE}.png`,
      width: 2240,
      height: 3874,
      alt: `${name} ${TEST_DATE} 晚高峰 60 节点测速图，含延迟、下载速度、12 秒速率序列和 UDP 类型。`,
    },
    summaryStats: [
      { label: '节点样本', value: `${nodeCount} 个`, detail: '香港 20 个，日本、新加坡、美国和台湾各 10 个' },
      { label: '平均 TLS RTT', value: `${averageTls.toFixed(1)} ms`, detail: '全表节点的 TLS 握手延迟均值' },
      { label: '全节点平均下载', value: `${averageDownload.toFixed(2)} MB/s`, detail: '全表节点下载均速的算术平均值' },
      { label: '单节点最高下载', value: `${peakDownload.toFixed(2)} MB/s`, detail: '全表记录的最高短时峰值' },
    ],
    regions: REGIONS.map((region, index) => {
      const sample = regions[index];
      return {
        regionName: region.name,
        nodeCount: `${region.nodeCount} 个`,
        verdictTitle: `区域平均下载 ${sample.average.toFixed(2)} MB/s`,
        latencyRange: sample.latency,
        speedRange: sample.download,
        udpAndStability: UDP_TYPES.map((label, type) => `${label} ${sample.udp[type]}`).join(' · '),
        tone: region.tone,
      };
    }),
    udpSummaryBadge: `${nodeCount} 个节点`,
    udpSummaryTitle: `${udpStats[0].value} 个节点标记为 FullCone`,
    udpStats,
    udpSummaryBody: 'Unknown 表示报告未识别 UDP 类型。',
    routingAdvice: '如果用于联机或语音，请用实际应用复测延迟、抖动和连通性。',
    takeawaysTitle: '如何使用这组测速结果',
    takeaways: [
      { title: '查看建连延迟', detail: '交互场景优先比较 HTTPS 建连延迟，再在目标网站或应用验证。' },
      { title: '比较下载均速', detail: '持续下载优先比较节点均速，并用 12 秒速率序列查看短时波动。' },
      { title: '留意地区内差异', detail: '同一地区可选择多个节点，在自己的网络与常用时段复测。' },
    ],
    methodologyNote: '报告工具栏列出 Clash Verge Rev v1.5.x 与 Speedtest.net。图中未标注时区和测试端网络，数值适用于这一轮样本。',
  };
}
