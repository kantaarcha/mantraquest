import { UserProgress } from "@/types/chant";

export type AchievementCategory =
  | "เริ่มต้น"
  | "สม่ำเสมอ"
  | "คลังบทสวด"
  | "ทักษะ"
  | "ภาวนา & บารมี";

export type AchievementIconKey =
  | "sprout"
  | "landmark"
  | "scroll"
  | "shield"
  | "flame"
  | "gauge"
  | "target"
  | "book"
  | "mala"
  | "crown"
  | "sparkles"
  | "trophy";

export interface AchievementBadge {
  id: string;
  title: string;
  desc: string;
  category: AchievementCategory;
  iconKey: AchievementIconKey;
  rewardPoint: number;
  checkUnlocked: (progress: UserProgress) => boolean;
}

const isDone = (progress: UserProgress, slug: string): boolean => {
  const p = progress.chants[slug];
  return (p?.completedTyping ?? 0) > 0 || (p?.completedMemorize ?? 0) > 0;
};

const completedSlugs = (progress: UserProgress): string[] =>
  Object.entries(progress.chants)
    .filter(([, p]) => p.completedTyping > 0 || p.completedMemorize > 0)
    .map(([slug]) => slug);

const BEGINNER_SLUGS = [
  "namo-tassa",
  "ratanattaya-puja",
  "ratanattaya-vandana",
  "tisarana",
  "metta-sutta-short",
];

const CEREMONY_SLUGS = [
  "arathana-sila",
  "samatana-sila-5",
  "arathana-dhamma",
  "arathana-paritta",
  "chumnum-thewada",
  "pahung-mahaka",
  "thawai-khao-phra",
  "sanghadana",
  "yatha-sabbhi",
  "kruat-nam",
  "la-khao-phra",
];

const GUARDIAN_KATHA_SLUGS = [
  "yant-krophet",
  "chinnabanchorn",
  "thao-wessuwan",
  "mongkut-phraphutthachao",
  "itipiso-reverse",
  "pongkan-phai-10-thit",
  "mongkol-chakkawan-8-thit",
  "itipiso-noppakhro",
  "kaew-saraphat-nuek",
];

const BELIEF_SLUGS = [
  "phaya-nak-naga",
  "luang-por-samret-saksit",
  "khandha-paritta",
  "phra-ket-kaew-chulamani",
];

const SUTTA_SLUGS = ["dhammacakkappavattana", "anattalakkhana"];

export const ACHIEVEMENT_BADGES: AchievementBadge[] = [
  // ==================== หมวดเริ่มต้น ====================
  {
    id: "first-step",
    title: "ผู้เริ่มต้นแห่งสติ",
    desc: "ฝึกพิมพ์หรือท่องจำจบอย่างน้อย ๑ บท",
    category: "เริ่มต้น",
    iconKey: "sprout",
    rewardPoint: 10,
    checkUnlocked: (p) => completedSlugs(p).length >= 1,
  },
  {
    id: "beginner-foundation",
    title: "รากฐานศรัทธา ๕ บทแรก",
    desc: "ฝึกบทสวดพื้นฐาน (นะโมฯ บูชา–กราบพระ ไตรสรณคมน์ แผ่เมตตา) ครบ ๓ บทขึ้นไป",
    category: "เริ่มต้น",
    iconKey: "book",
    rewardPoint: 25,
    checkUnlocked: (p) =>
      BEGINNER_SLUGS.filter((slug) => isDone(p, slug)).length >= 3,
  },
  {
    id: "master-5",
    title: "ผู้ทรงจำบทสวด",
    desc: "ฝึกบทสวดครบ ๕ บทขึ้นไป",
    category: "เริ่มต้น",
    iconKey: "trophy",
    rewardPoint: 40,
    checkUnlocked: (p) => completedSlugs(p).length >= 5,
  },
  {
    id: "grand-master-12",
    title: "ปราชญ์คลังบทสวด",
    desc: "ฝึกบทสวดครบ ๑๒ บทขึ้นไปอย่างสม่ำเสมอ",
    category: "เริ่มต้น",
    iconKey: "crown",
    rewardPoint: 100,
    checkUnlocked: (p) => completedSlugs(p).length >= 12,
  },
  {
    id: "grand-library-24",
    title: "ธรรมทายาทแห่งคลังมนตรา",
    desc: "ฝึกบทสวดผ่านครบ ๒๔ บทขึ้นไปในคลังทั้งหมด",
    category: "เริ่มต้น",
    iconKey: "crown",
    rewardPoint: 150,
    checkUnlocked: (p) => completedSlugs(p).length >= 24,
  },

  // ==================== หมวดคลังบทสวด ====================
  {
    id: "ceremony-ready",
    title: "พร้อมร่วมพิธีสงฆ์",
    desc: "ฝึกบทในหมวดพิธีสงฆ์ครบอย่างน้อย ๓ บท",
    category: "คลังบทสวด",
    iconKey: "landmark",
    rewardPoint: 25,
    checkUnlocked: (p) =>
      CEREMONY_SLUGS.filter((slug) => isDone(p, slug)).length >= 3,
  },
  {
    id: "ceremony-master",
    title: "เจ้าภาพงานบุญครบพิธี",
    desc: "ฝึกบทสวดในหมวดพิธีสงฆ์ครบ ๖ บทขึ้นไป",
    category: "คลังบทสวด",
    iconKey: "landmark",
    rewardPoint: 50,
    checkUnlocked: (p) =>
      CEREMONY_SLUGS.filter((slug) => isDone(p, slug)).length >= 6,
  },
  {
    id: "sutta-explorer",
    title: "นักสวดพระสูตรสำคัญ",
    desc: "ฝึกธัมมจักกัปปวัตตนสูตร หรือ อนัตตลักขณสูตร สำเร็จ",
    category: "คลังบทสวด",
    iconKey: "scroll",
    rewardPoint: 45,
    checkUnlocked: (p) => SUTTA_SLUGS.some((slug) => isDone(p, slug)),
  },
  {
    id: "katha-guardian",
    title: "ผู้ทรงจำพระคาถามงคล",
    desc: "ฝึกบทในหมวดพระคาถา (เช่น ป้องกันภัย ๑๐ ทิศ, อิติปิโส นพเคราะห์) ครบ ๒ บท",
    category: "คลังบทสวด",
    iconKey: "shield",
    rewardPoint: 35,
    checkUnlocked: (p) =>
      GUARDIAN_KATHA_SLUGS.filter((slug) => isDone(p, slug)).length >= 2,
  },
  {
    id: "chinnabanchorn-champion",
    title: "มหาเถรานุภาพชินบัญชร",
    desc: "ฝึกพระคาถาชินบัญชร (๑๕ บทเต็ม) จบสมบูรณ์",
    category: "คลังบทสวด",
    iconKey: "shield",
    rewardPoint: 50,
    checkUnlocked: (p) => isDone(p, "chinnabanchorn"),
  },
  {
    id: "pahung-victorious",
    title: "ชัยมงคลพาหุงมหากา",
    desc: "ฝึกบทพาหุงมหากา (ระดับ ๕ ดาว) สำเร็จตลอดบท",
    category: "คลังบทสวด",
    iconKey: "trophy",
    rewardPoint: 60,
    checkUnlocked: (p) => isDone(p, "pahung-mahaka"),
  },
  {
    id: "belief-devotee",
    title: "ศรัทธาประเพณีไทย",
    desc: "ฝึกบทสวดตามความเชื่อ (พญานาค, หลวงพ่อสำเร็จ, ขันธปริตร, พระเกศแก้วจุฬามณี) ครบ ๒ บทขึ้นไป",
    category: "คลังบทสวด",
    iconKey: "sparkles",
    rewardPoint: 30,
    checkUnlocked: (p) =>
      BELIEF_SLUGS.filter((slug) => isDone(p, slug)).length >= 2,
  },

  // ==================== หมวดสม่ำเสมอ ====================
  {
    id: "streak-3",
    title: "ความเพียรต่อเนื่อง ๓ วัน",
    desc: "เข้ามาฝึกสวดมนต์ต่อเนื่อง ๓ วันติดกัน",
    category: "สม่ำเสมอ",
    iconKey: "flame",
    rewardPoint: 30,
    checkUnlocked: (p) => p.streakDays >= 3,
  },
  {
    id: "streak-7",
    title: "วิริยะมั่นคง ๗ วัน",
    desc: "สะสมวันฝึกต่อเนื่องครบ ๗ วัน (ครบสัปดาห์)",
    category: "สม่ำเสมอ",
    iconKey: "flame",
    rewardPoint: 70,
    checkUnlocked: (p) => p.streakDays >= 7,
  },
  {
    id: "streak-14",
    title: "สัปปุริสธรรม ๑๔ วัน",
    desc: "เข้าฝึกสวดหรือร่วมกิจกรรมต่อเนื่องครบ ๑๔ วัน (ทวิสัปดาห์)",
    category: "สม่ำเสมอ",
    iconKey: "flame",
    rewardPoint: 90,
    checkUnlocked: (p) => p.streakDays >= 14,
  },
  {
    id: "streak-30",
    title: "อธิษฐานบารมี ๓๐ วัน",
    desc: "รักษาความต่อเนื่องครบ ๓๐ วันเต็มตลอดหนึ่งเดือน",
    category: "สม่ำเสมอ",
    iconKey: "crown",
    rewardPoint: 150,
    checkUnlocked: (p) => p.streakDays >= 30,
  },

  // ==================== หมวดทักษะ ====================
  {
    id: "speed-25",
    title: "พิมพ์ด้วยสติที่คล่องแคล่ว",
    desc: "ทำสถิติความเร็วพิมพ์ได้อย่างน้อย ๒๕ คำต่อนาที (WPM)",
    category: "ทักษะ",
    iconKey: "gauge",
    rewardPoint: 30,
    checkUnlocked: (p) =>
      Object.values(p.chants).some((c) => c.bestWpm >= 25),
  },
  {
    id: "speed-45",
    title: "นิ้วทิพย์คล่องแคล่ว ๔๕ WPM",
    desc: "ทำความเร็วพิมพ์บทสวดได้อย่างน้อย ๔๕ คำต่อนาที (WPM)",
    category: "ทักษะ",
    iconKey: "gauge",
    rewardPoint: 55,
    checkUnlocked: (p) =>
      Object.values(p.chants).some((c) => c.bestWpm >= 45),
  },
  {
    id: "accuracy-95",
    title: "สมาธิแน่วแน่แม่นยำ",
    desc: "ฝึกพิมพ์บทสวดด้วยความแม่นยำตั้งแต่ ๙๕% ขึ้นไป",
    category: "ทักษะ",
    iconKey: "target",
    rewardPoint: 35,
    checkUnlocked: (p) =>
      Object.values(p.chants).some((c) => c.bestAccuracy >= 95),
  },
  {
    id: "accuracy-100",
    title: "จิตบริสุทธิ์ไร้ที่ติ (๑๐๐%)",
    desc: "ฝึกพิมพ์บทสวดจบโดยมีความแม่นยำเต็ม ๑๐๐% (ไม่ผิดเลยสักตัว)",
    category: "ทักษะ",
    iconKey: "target",
    rewardPoint: 65,
    checkUnlocked: (p) =>
      Object.values(p.chants).some((c) => c.bestAccuracy >= 100),
  },

  // ==================== หมวดภาวนา & บารมี ====================
  {
    id: "itipiso-108-mala",
    title: "ศรัทธาประคำ ๑๐๘ จบ",
    desc: "ใช้โหมดลูกประคำในบทอิติปิโสภาวนาครบ ๑๐๘ จบสำเร็จ",
    category: "ภาวนา & บารมี",
    iconKey: "mala",
    rewardPoint: 40,
    checkUnlocked: (p) => (p.malaStats?.itipiso108Count ?? 0) >= 1,
  },
  {
    id: "yant-krophet-mala",
    title: "เกราะเพชรประจำวันเกิด",
    desc: "สวดประคำสีประจำวันในคาถายันต์เกราะเพชรครบตามกำลังวันอย่างน้อย ๑ วัน",
    category: "ภาวนา & บารมี",
    iconKey: "mala",
    rewardPoint: 35,
    checkUnlocked: (p) => (p.malaStats?.yantDaysCompleted?.length ?? 0) >= 1,
  },
  {
    id: "yant-8-days-all",
    title: "มหาเกราะเพชรครบทั้ง ๘ ทิศ",
    desc: "สวดประคำสีคาถายันต์เกราะเพชรครบทุกวันทั้ง ๗ วัน (รวมพุธกลางคืน = ๘ วาระ)",
    category: "ภาวนา & บารมี",
    iconKey: "shield",
    rewardPoint: 80,
    checkUnlocked: (p) => (p.malaStats?.yantDaysCompleted?.length ?? 0) >= 8,
  },
  {
    id: "altar-nine-blessings",
    title: "แท่นบูชานพเคราะห์ ๙ มงคล",
    desc: "รวบรวมของบูชาสั่งสมบารมีบนแท่นบูชาส่วนตัวครบทั้ง ๙ ชิ้น (รวมของจากป่าหิมพานต์)",
    category: "ภาวนา & บารมี",
    iconKey: "sparkles",
    rewardPoint: 100,
    checkUnlocked: (p) =>
      (p.purchasedItemIds ?? []).filter((id) => id.startsWith("relic-"))
        .length >= 9,
  },
];

export function evaluateUnlockedBadgeIds(progress: UserProgress): string[] {
  const existing = new Set(progress.unlockedBadges ?? []);
  for (const badge of ACHIEVEMENT_BADGES) {
    if (badge.checkUnlocked(progress)) {
      existing.add(badge.id);
    }
  }
  return Array.from(existing);
}

export function getNewlyUnlockedBadges(
  previousUnlockedIds: string[],
  nextUnlockedIds: string[]
): AchievementBadge[] {
  const prevSet = new Set(previousUnlockedIds);
  const newIds = nextUnlockedIds.filter((id) => !prevSet.has(id));
  return ACHIEVEMENT_BADGES.filter((b) => newIds.includes(b.id));
}
