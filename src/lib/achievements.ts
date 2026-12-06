import { UserProgress } from "@/types/chant";

export interface AchievementBadge {
  id: string;
  title: string;
  desc: string;
  category: "เริ่มต้น" | "สม่ำเสมอ" | "คลังบทสวด" | "ทักษะ";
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

const CEREMONY_SLUGS = [
  "arathana-sila",
  "samatana-sila-5",
  "arathana-dhamma",
  "arathana-paritta",
  "sakkhe-chumnum-thewada",
  "pahung-mahaka",
  "tawai-khaophraphut",
  "sanghadana",
  "yatha-sabpi",
  "kruat-nam",
  "la-khaophraphut",
];

const GUARDIAN_KATHA_SLUGS = [
  "yant-krophet",
  "chinnabanchon",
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
  {
    id: "first-step",
    title: "ผู้เริ่มต้นแห่งสติ",
    desc: "ฝึกพิมพ์หรือท่องจำจบอย่างน้อย ๑ บท",
    category: "เริ่มต้น",
    rewardPoint: 10,
    checkUnlocked: (p) => completedSlugs(p).length >= 1,
  },
  {
    id: "ceremony-ready",
    title: "พร้อมร่วมพิธีสงฆ์",
    desc: "ฝึกบทในหมวดพิธีสงฆ์ครบอย่างน้อย ๓ บท",
    category: "คลังบทสวด",
    rewardPoint: 25,
    checkUnlocked: (p) =>
      CEREMONY_SLUGS.filter((slug) => isDone(p, slug)).length >= 3,
  },
  {
    id: "ceremony-master",
    title: "เจ้าภาพงานบุญครบพิธี",
    desc: "ฝึกบทสวดในหมวดพิธีสงฆ์ครบ ๖ บทขึ้นไป",
    category: "คลังบทสวด",
    rewardPoint: 50,
    checkUnlocked: (p) =>
      CEREMONY_SLUGS.filter((slug) => isDone(p, slug)).length >= 6,
  },
  {
    id: "sutta-explorer",
    title: "นักสวดพระสูตรสำคัญ",
    desc: "ฝึกธัมมจักกัปปวัตตนสูตร หรือ อนัตตลักขณสูตร สำเร็จ",
    category: "คลังบทสวด",
    rewardPoint: 45,
    checkUnlocked: (p) => SUTTA_SLUGS.some((slug) => isDone(p, slug)),
  },
  {
    id: "katha-guardian",
    title: "ผู้ทรงจำพระคาถามงคล",
    desc: "ฝึกบทในหมวดพระคาถา (เช่น ป้องกันภัย ๑๐ ทิศ, อิติปิโส นพเคราะห์) ครบ ๒ บท",
    category: "คลังบทสวด",
    rewardPoint: 35,
    checkUnlocked: (p) =>
      GUARDIAN_KATHA_SLUGS.filter((slug) => isDone(p, slug)).length >= 2,
  },
  {
    id: "belief-devotee",
    title: "ศรัทธาประเพณีไทย",
    desc: "ฝึกบทสวดตามความเชื่อ (พญานาค, หลวงพ่อสำเร็จ, ขันธปริตร) ครบ ๒ บทขึ้นไป",
    category: "คลังบทสวด",
    rewardPoint: 30,
    checkUnlocked: (p) =>
      BELIEF_SLUGS.filter((slug) => isDone(p, slug)).length >= 2,
  },
  {
    id: "streak-3",
    title: "ความเพียรต่อเนื่อง ๓ วัน",
    desc: "เข้ามาฝึกสวดมนต์ต่อเนื่อง ๓ วันติดกัน",
    category: "สม่ำเสมอ",
    rewardPoint: 30,
    checkUnlocked: (p) => p.streakDays >= 3,
  },
  {
    id: "streak-7",
    title: "วิริยะมั่นคง ๗ วัน",
    desc: "สะสมวันฝึกต่อเนื่องครบ ๗ วัน (ครบสัปดาห์)",
    category: "สม่ำเสมอ",
    rewardPoint: 70,
    checkUnlocked: (p) => p.streakDays >= 7,
  },
  {
    id: "speed-25",
    title: "พิมพ์ด้วยสติที่คล่องแคล่ว",
    desc: "ทำสถิติความเร็วพิมพ์ได้อย่างน้อย ๒๕ คำต่อนาที (WPM)",
    category: "ทักษะ",
    rewardPoint: 30,
    checkUnlocked: (p) =>
      Object.values(p.chants).some((c) => c.bestWpm >= 25),
  },
  {
    id: "accuracy-95",
    title: "สมาธิแน่วแน่แม่นยำ",
    desc: "ฝึกพิมพ์บทสวดด้วยความแม่นยำตั้งแต่ ๙๕% ขึ้นไป",
    category: "ทักษะ",
    rewardPoint: 35,
    checkUnlocked: (p) =>
      Object.values(p.chants).some((c) => c.bestAccuracy >= 95),
  },
  {
    id: "master-5",
    title: "ผู้ทรงจำบทสวด",
    desc: "ฝึกบทสวดครบ ๕ บทขึ้นไป",
    category: "เริ่มต้น",
    rewardPoint: 40,
    checkUnlocked: (p) => completedSlugs(p).length >= 5,
  },
  {
    id: "grand-master-12",
    title: "ปราชญ์คลังบทสวด",
    desc: "ฝึกบทสวดครบ ๑๒ บทขึ้นไปอย่างสม่ำเสมอ",
    category: "เริ่มต้น",
    rewardPoint: 100,
    checkUnlocked: (p) => completedSlugs(p).length >= 12,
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
