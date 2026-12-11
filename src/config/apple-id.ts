import type { AccentTone } from '@/config/taxonomy';

export type AppleAccountRegion = 'tw' | 'hk' | 'us' | 'jp';

export interface SharedAppleAccount {
  id: string;
  region: AppleAccountRegion;
  regionLabel: string;
  account: string;
  password: string;
  status: 'active' | 'locked' | 'maintenance';
  statusLabel: string;
  note?: string;
}

export interface AppleRegionSlotMeta {
  key: AppleAccountRegion;
  code: string;
  label: string;
  flagLabel: string;
  typicalApps: string;
  tone: AccentTone;
}

export interface AppleIdStepItem {
  step: string;
  title: string;
  detail: string;
  image?: string;
  imageAlt?: string;
  imageWidth?: number;
  imageHeight?: number;
  tone: AccentTone;
}

export interface AppleIdFaqItem {
  question: string;
  answer: string;
}

/**
 * 将邮箱账号打码为前两位 + 六个星号 + @域名，避免明文直接暴露（如 De******@icloud.com）
 */
export function maskAppleEmail(email: string): string {
  const [localPart = '', domain = ''] = email.trim().split('@');
  if (!domain) return '********';
  const prefix = localPart.length > 2 ? localPart.slice(0, 2) : localPart.slice(0, 1);
  return `${prefix}******@${domain}`;
}

/**
 * 将登录密码全量以星号隐藏（必须点击复制按钮通过安全倒计时后才可获得完整密码）
 */
export function maskApplePassword(password: string): string {
  const len = Math.min(Math.max(password.length, 8), 12);
  return '*'.repeat(len);
}

export const APPLE_REGION_SLOTS: AppleRegionSlotMeta[] = [
  {
    key: 'tw',
    code: 'TW',
    label: '台湾区 Apple ID',
    flagLabel: '台湾区 · 台区',
    typicalApps: 'Nextin · 繁体软件与海外客户端',
    tone: 'amber',
  },
  {
    key: 'hk',
    code: 'HK',
    label: '香港区 Apple ID',
    flagLabel: '香港区 · 港区',
    typicalApps: 'Nextin · 亚太地区工具与应用',
    tone: 'teal',
  },
  {
    key: 'us',
    code: 'US',
    label: '美国区 Apple ID',
    flagLabel: '美国区 · 美区',
    typicalApps: 'Nextin · 美区商店工具与应用',
    tone: 'indigo',
  },
  {
    key: 'jp',
    code: 'JP',
    label: '日本区 Apple ID',
    flagLabel: '日本区 · 日区',
    typicalApps: 'Nextin · 日区软件与工具应用',
    tone: 'sky',
  },
];

const RAW_ACCOUNTS: Array<{
  region: AppleAccountRegion;
  account: string;
  password: string;
}> = [
  // 台湾区 (9)
  { region: 'tw', account: 'yanxia0213@icloud.com', password: 'Qc114425' },
  { region: 'tw', account: 'RubyAce57g8452@icloud.com', password: 'Qw251214' },
  { region: 'tw', account: 'FinnSue060g4451@icloud.com', password: 'Qw251214' },
  { region: 'tw', account: 'LeviMax934t882i@icloud.com', password: 'Qw251214' },
  { region: 'tw', account: 'jplec730rvi9347@126.com', password: 'Gg336699' },
  { region: 'tw', account: 'gaoc86ogl06177@126.com', password: 'Gg336699' },
  { region: 'tw', account: 'jtd55992prp753880@126.com', password: 'Gg336699' },
  { region: 'tw', account: 'lhnltry523941yth@126.com', password: 'Gg336699' },
  { region: 'tw', account: 'oysf235aji7994@126.com', password: 'Gg336699' },

  // 香港区 (6)
  { region: 'hk', account: 'rahilamirza16@gmail.com', password: 'Sz773369' },
  { region: 'hk', account: 'dreqav53350@hotmail.com', password: 'Xz250814' },
  { region: 'hk', account: 'sjptl56956@hotmail.com', password: 'Xz250814' },
  { region: 'hk', account: 'uepaoee38714@hotmail.com', password: 'Xz250814' },
  { region: 'hk', account: 'cacsygi05676@hotmail.com', password: 'Cc250829' },
  { region: 'hk', account: 'jwqpcoylr17113@hotmail.com', password: 'Cc250829' },

  // 美国区 (53)
  { region: 'us', account: 'ognjenkosic91@gmail.com', password: 'Qc119953' },
  { region: 'us', account: 'zyc1397@163.com', password: 'zPWQWB4sZD2j' },
  { region: 'us', account: 'lxh1661@163.com', password: '1utt6EMKRZzC' },
  { region: 'us', account: 'WynnAimee9362@hotmail.com', password: 'Vk442273' },
  { region: 'us', account: 'zheng634491@163.com', password: '6JV2SU2N29tm' },
  { region: 'us', account: 'benson987654321@163.com', password: '3rBNgrD8weaC' },
  { region: 'us', account: 'zxl6022@163.com', password: 'hfCbnhAmU7qH' },
  { region: 'us', account: 'zhangkedi0@163.com', password: '5Ch8B2zQhbNM' },
  { region: 'us', account: 'hu321121@163.com', password: 'rg6crsUNbsaG' },
  { region: 'us', account: 'luojiale1999@163.com', password: '5fTCTUQqNkeM' },
  { region: 'us', account: 'dmq1123123@163.com', password: 'ynQ7x3f8wuMe' },
  { region: 'us', account: 'shajj1234@163.com', password: 'J1zXPeY2chqN' },
  { region: 'us', account: 'lxh23567@163.com', password: '4WGh7d2ZV7YB' },
  { region: 'us', account: 'yangli196311@163.com', password: 'FM2qFJhPVdUg' },
  { region: 'us', account: 'sun90809080@163.com', password: 'qTvKmKWM3fxE' },
  { region: 'us', account: 'leeloser@163.com', password: 'KWa6M2axk8Hw' },
  { region: 'us', account: 'dell7575@163.com', password: 'wUKCwnBq5uun' },
  { region: 'us', account: 'iloveipad3@163.com', password: 'NWk6sqUHFmhT' },
  { region: 'us', account: 'wm7263@163.com', password: 'J5mJDQe9yFNG' },
  { region: 'us', account: 'liuyiqing011116@163.com', password: 'NSWU1GStZbyb' },
  { region: 'us', account: 'xuhuaxin30@163.com', password: '8APth5aev7hf' },
  { region: 'us', account: 'tangshuhua12345@163.com', password: 'QkWshgRTtt4A' },
  { region: 'us', account: 'gwh196604@163.com', password: 'eA2xSZabfyH7' },
  { region: 'us', account: 'DeborazpiHarr967@icloud.com', password: 'VG7j2eeg4C' },
  { region: 'us', account: 'david7zksmunoz@hotmail.com', password: 'x5Qt9ch9m9' },
  { region: 'us', account: 'jarvarisrivetteuf3409@gmail.com', password: '44s41NP3MD5pf3' },
  { region: 'us', account: 'quodonnell@gmail.com', password: 'Dd10096da' },
  { region: 'us', account: 'kwopigk3809@163.com', password: 'Dd128c2e6' },
  { region: 'us', account: 'PerezBettyzzd@gmail.com', password: '98uXd9NR7w' },
  { region: 'us', account: 'cic7519@163.com', password: 'g3zyPwYvhyrz' },
  { region: 'us', account: 'owengkmkmoreno@hotmail.com', password: '9dEHlMCu0026' },
  { region: 'us', account: 'AllenMilliepyl879@gmail.com', password: '44s41NP3MD5pf3' },
  { region: 'us', account: 'hvtnhj@163.com', password: 'pJx6ZyKdbJqS' },
  { region: 'us', account: 'nivoci@163.com', password: 'V1hK3YDWQeNN' },
  { region: 'us', account: 'bradtnrosalbav39153@gmail.com', password: '6jRNZT41Bm' },
  { region: 'us', account: 'tnl5575@163.com', password: 'KrQ41sSDrMrD' },
  { region: 'us', account: 'robertwang380@gmail.com', password: 'fgKXq3uWA6' },
  { region: 'us', account: 'qgb477203@163.com', password: 'cZK7zCHkFF' },
  { region: 'us', account: 'michelleqmrwi3@gmail.com', password: 'gM7H6p96py' },
  { region: 'us', account: 'yz19890814@163.com', password: 'ayWSadB3wXbw' },
  { region: 'us', account: 'KevizpiMe644@icloud.com', password: 'jBh1Vj8EH3' },
  { region: 'us', account: 'zhang356105@163.com', password: 'M83gVXvu1vZn' },
  { region: 'us', account: 'vgilesgh42@gmail.com', password: '4HWwRkya6B' },
  { region: 'us', account: '1341938286@qq.com', password: 'ckaVk6CXcVxC' },
  { region: 'us', account: 'niuguadan31016@hotmail.com', password: 'nMF#Bhs0' },
  { region: 'us', account: 'bsg0932@163.com', password: '2B6ku6FcsZKd' },
  { region: 'us', account: 'rosskennedyjreg5953@gmail.com', password: 'De1Hm1h7a9' },
  { region: 'us', account: 'zyk2836@163.com', password: '3bNZZR743exd' },
  { region: 'us', account: 'ly901@163.com', password: 'efB9g8caa7vN' },
  { region: 'us', account: 'jy359840651@163.com', password: 'Dd1927013' },
  { region: 'us', account: 'lambertruth282@gmail.com', password: '2fCnKFRFKR' },
  { region: 'us', account: 'madelyncravenlgzx5364@gmail.com', password: 'vN151Vd7Dy' },
  { region: 'us', account: 'REBELPRIDE79@hotmail.com', password: '6CFTdyJpNA' },

  // 日本区 (6)
  { region: 'jp', account: 'iiu888066@163.com', password: 'Aw223322' },
  { region: 'jp', account: 'nrblbd@163.com', password: 'Aw223322' },
  { region: 'jp', account: 'zd86443161@163.com', password: 'Aw223322' },
  { region: 'jp', account: 'njdlb43@icloud.com', password: 'Au112211' },
  { region: 'jp', account: 'chshpm6@icloud.com', password: 'Au112211' },
  { region: 'jp', account: 'uu_fgdpfx@outlook.com', password: 'Gts911r8' },
];

const REGION_LABEL_MAP: Record<AppleAccountRegion, string> = {
  tw: '台湾区',
  hk: '香港区',
  us: '美国区',
  jp: '日本区',
};

const regionSequence: Record<AppleAccountRegion, number> = {
  tw: 0,
  hk: 0,
  us: 0,
  jp: 0,
};

const dedupedSet = new Set<string>();

export const SHARED_APPLE_ACCOUNTS: SharedAppleAccount[] = RAW_ACCOUNTS.filter((entry) => {
  const key = entry.account.trim().toLowerCase();
  if (dedupedSet.has(key)) return false;
  dedupedSet.add(key);
  return true;
}).map((entry) => {
  regionSequence[entry.region] += 1;
  return {
    id: `${entry.region}-${regionSequence[entry.region]}`,
    region: entry.region,
    regionLabel: REGION_LABEL_MAP[entry.region],
    account: entry.account.trim(),
    password: entry.password.trim(),
    status: 'active' as const,
    statusLabel: '可用',
    note: '仅在 App Store 内登录；若提示 Apple ID 安全，选「其他选项」→「不升级」',
  };
});

export const APPLE_ID_SWITCH_STEPS: AppleIdStepItem[] = [
  {
    step: 'STEP 01',
    title: '只点桌面【App Store】退出原国区 ID',
    detail:
      '打开蓝色 App Store 商店 → 点右上角头像 → 滑到页面最底端点「退出登录」。严禁进入系统【设置】退出或登录共享 iCloud！',
    image: '/images/tutorials/nextin/step-01-apple-id.jpg',
    imageWidth: 797,
    imageHeight: 558,
    imageAlt: '在 iPhone 打开 App Store、点击右上角头像并滑至底部点击退出登录',
    tone: 'indigo',
  },
  {
    step: 'STEP 02',
    title: '单独复制共享账号与密码登入（跳过安全升级）',
    detail:
      '按提示等待 2 分钟确认安全须知后分别单独复制邮箱与密码登录。若弹出「Apple ID 安全」提示，务必点击左下角「其他选项」→「不升级」。',
    tone: 'sky',
  },
  {
    step: 'STEP 03',
    title: '搜索下载所需软件（如 Nextin）',
    detail:
      '点击右下角搜索「nextin」（核对开发者 NEXTIN INC），点击「Get」免费下载。软件下载完毕切勿在共享号内绑定银行卡或购买付费应用。',
    image: '/images/tutorials/nextin/step-02-appstore-get.jpg',
    imageWidth: 319,
    imageHeight: 633,
    imageAlt: '在 App Store 搜索 Nextin 并点击 Get 获取下载',
    tone: 'teal',
  },
  {
    step: 'STEP 04',
    title: '安装完成立刻退回原国区 ID',
    detail:
      '桌面出现 App 图标后，马上再进入 App Store 右上角退掉共享号换回自己的国区 ID；打开 Nextin 输入隐形人识别码 yxr 即可使用。',
    tone: 'amber',
  },
];

export const APPLE_ID_FAQS: AppleIdFaqItem[] = [
  {
    question: '为什么复制账号前需要等待 2 分钟？切换另一个账号为什么还要等？',
    answer:
      '同一公共外区账号如果在短时间内被大量访客并发登录，极易立刻触发苹果安全锁导致全员失效。设置 2 分钟阅读安全须知与防刷冷却时间可以显著保护号池存活率；在您成功解锁某一个账号后，该账号的邮箱和密码可以分别直接复制，只有当您准备更换拷贝另一个不同账号时才需要再次等待 2 分钟。',
  },
  {
    question: '登录共享账号时弹出「Apple ID 安全 / 升级双重认证」怎么办？',
    answer:
      '点击弹窗下方灰色字样「其他选项」，再选「不升级」即可直接跳过。严禁将自己的手机号码绑定到共享账号上，以免产生隐私风险或被锁定。',
  },
  {
    question: '下载好 Nextin 并切回我自己的国区账号后，还能正常上网和更新订阅吗？',
    answer:
      '可以正常使用。App 一旦下载进手机就会正常保留，且订阅更新和节点切换都在软件内完成，与 App Store 当前账号无关，立刻切回国区 ID 最安全。',
  },
  {
    question: '可以在系统「设置」最上面的 iCloud 登录这些共享号吗？',
    answer:
      '绝对不可以！只在桌面蓝色「App Store」商店内登录即可。系统设置中的 iCloud 一旦绑定他人账号，可能造成手机被远程锁死或同步个人照片通讯录。',
  },
];
