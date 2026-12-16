import { UserProgress } from "@/types/chant";
import { DHARMA_SHOP_ITEMS } from "@/data/dharma-shop";
import { MindfulnessWallet } from "@/lib/mindfulness-points";

export const CALLING_CARD_STORAGE_KEY = "mantraquest_calling_card_v1";

export interface CallingCardPreset {
  id: string;
  name: string;
  subtitle: string;
  gradientClass: string;
  borderClass: string;
  accentTextClass: string;
  unlockRequirementLabel: string;
  isUnlocked: (ctx: {
    level: number;
    unlockedBadges: string[];
    purchasedItems: string[];
  }) => boolean;
}

export interface UserCallingCardConfig {
  cardThemeId: string;
  emblemBadgeId: string | null;
  showcaseBadgeIds: string[];
}

export const DEFAULT_CALLING_CARD: UserCallingCardConfig = {
  cardThemeId: "card-golden-lotus",
  emblemBadgeId: null,
  showcaseBadgeIds: [],
};

export const CALLING_CARD_PRESETS: CallingCardPreset[] = [
  {
    id: "card-golden-lotus",
    name: "นามบัตรปทุมทองคำ",
    subtitle: "ลายมาตรฐานแห่งผู้เริ่มต้นฝึกสติ",
    gradientClass:
      "bg-gradient-to-br from-amber-50 via-[#fbf6ea] to-amber-100/80 dark:from-[#261f12] dark:via-[#1c1813] dark:to-[#2e2310]",
    borderClass: "border-gold-accent/60",
    accentTextClass: "text-gold-accent",
    unlockRequirementLabel: "ปลดล็อกเริ่มต้นทันที",
    isUnlocked: () => true,
  },
  {
    id: "card-emerald-anodat",
    name: "นามบัตรมรกตสระอโนดาต",
    subtitle: "สายธารเย็นแห่งความสงบและการภาวนา",
    gradientClass:
      "bg-gradient-to-br from-emerald-50 via-teal-50/70 to-amber-50/60 dark:from-[#0f241c] dark:via-[#12201b] dark:to-[#1d2215]",
    borderClass: "border-emerald-500/55",
    accentTextClass: "text-emerald-700 dark:text-emerald-300",
    unlockRequirementLabel: "ระดับ ๒ ขึ้นไป หรือปลดล็อกป้ายความสำเร็จ ๓ ป้าย",
    isUnlocked: ({ level, unlockedBadges }) =>
      level >= 2 || unlockedBadges.length >= 3,
  },
  {
    id: "card-sapphire-chinnabanchorn",
    name: "นามบัตรไพลินชินบัญชร",
    subtitle: "รัศมีสีน้ำเงินเข้มขรึมดุจกำแพงแก้ว ๗ ชั้น",
    gradientClass:
      "bg-gradient-to-br from-sky-50 via-indigo-50/70 to-amber-50/60 dark:from-[#111b2e] dark:via-[#141a29] dark:to-[#231d14]",
    borderClass: "border-sky-500/55",
    accentTextClass: "text-sky-700 dark:text-sky-300",
    unlockRequirementLabel: "ระดับ ๓ ขึ้นไป หรือปลดล็อกป้ายความสำเร็จ ๖ ป้าย",
    isUnlocked: ({ level, unlockedBadges }) =>
      level >= 3 || unlockedBadges.length >= 6,
  },
  {
    id: "card-crimson-bodhi",
    name: "นามบัตรชาดศรีมหาโพธิ์",
    subtitle: "สีแดงชาดทรงพลังดุจงานประติมากรรมวัดหลวง",
    gradientClass:
      "bg-gradient-to-br from-rose-50 via-amber-50/80 to-orange-50/70 dark:from-[#2b1318] dark:via-[#221714] dark:to-[#291b10]",
    borderClass: "border-rose-600/55",
    accentTextClass: "text-rose-700 dark:text-rose-300",
    unlockRequirementLabel: "ระดับ ๔ ขึ้นไป หรือปลดล็อกป้ายความสำเร็จ ๑๐ ป้าย",
    isUnlocked: ({ level, unlockedBadges }) =>
      level >= 4 || unlockedBadges.length >= 10,
  },
  {
    id: "card-imperial-mandala",
    name: "นามบัตรจักรพรรดิสุวรรณวิหาร",
    subtitle: "เกียรติยศสูงสุดของผู้สะสมบารมีและกรอบถาวร",
    gradientClass:
      "bg-gradient-to-br from-amber-100/90 via-yellow-50 to-orange-100/80 dark:from-[#32240d] dark:via-[#1f1910] dark:to-[#38270d]",
    borderClass: "border-gold-accent",
    accentTextClass: "text-gold-accent",
    unlockRequirementLabel: "ครอบครองกรอบอัญมณีถาวร หรือถึงระดับ ๕ ขึ้นไป",
    isUnlocked: ({ level, purchasedItems }) =>
      level >= 5 || purchasedItems.includes("frame-sacred-mandala"),
  },
];

export interface PlayerRankInfo {
  level: number;
  title: string;
  totalExp: number;
  currentLevelExp: number;
  nextLevelExpRequired: number;
  progressPercent: number;
}

const RANK_THRESHOLDS = [
  { level: 1, minExp: 0, title: "ผู้เริ่มต้นแห่งสติ" },
  { level: 2, minExp: 120, title: "ศิษย์ใฝ่ธรรมะ" },
  { level: 3, minExp: 320, title: "นักฝึกมนตรา" },
  { level: 4, minExp: 650, title: "ผู้ทรงจำพุทธคุณ" },
  { level: 5, minExp: 1100, title: "บัณฑิตแห่งปัญญา" },
  { level: 6, minExp: 1700, title: "ธรรมเสนาบดี" },
  { level: 7, minExp: 2500, title: "มหาอุบาสก–อุบาสิกาแห่งยุค" },
];

export function calculatePlayerRank(
  progress: UserProgress,
  wallet: MindfulnessWallet,
  unlockedCount: number
): PlayerRankInfo {
  const chantValues = Object.values(progress.chants ?? {});
  const totalSessions = chantValues.reduce(
    (sum, c) => sum + (c.completedTyping ?? 0) + (c.completedMemorize ?? 0),
    0
  );
  const malaBeadsExp =
    (progress.malaStats?.itipisoRoundsTotal ?? 0) * 2 +
    (progress.malaStats?.totalMalaSessions ?? 0) * 25;
  const relicsOwned = (progress.purchasedItemIds ?? []).filter((id) =>
    id.startsWith("relic-")
  ).length;

  const totalExp =
    wallet.totalEarned +
    totalSessions * 15 +
    unlockedCount * 35 +
    relicsOwned * 50 +
    malaBeadsExp;

  let current = RANK_THRESHOLDS[0];
  let next = RANK_THRESHOLDS[1];

  for (let i = 0; i < RANK_THRESHOLDS.length; i++) {
    if (totalExp >= RANK_THRESHOLDS[i].minExp) {
      current = RANK_THRESHOLDS[i];
      next = RANK_THRESHOLDS[i + 1] ?? null;
    }
  }

  if (!next) {
    return {
      level: current.level,
      title: current.title,
      totalExp,
      currentLevelExp: totalExp - current.minExp,
      nextLevelExpRequired: 0,
      progressPercent: 100,
    };
  }

  const span = Math.max(1, next.minExp - current.minExp);
  const gainedInLevel = totalExp - current.minExp;

  return {
    level: current.level,
    title: current.title,
    totalExp,
    currentLevelExp: gainedInLevel,
    nextLevelExpRequired: span,
    progressPercent: Math.min(100, Math.round((gainedInLevel / span) * 100)),
  };
}

export function loadCallingCardConfig(): UserCallingCardConfig {
  if (typeof window === "undefined") return DEFAULT_CALLING_CARD;
  try {
    const raw = localStorage.getItem(CALLING_CARD_STORAGE_KEY);
    if (!raw) return DEFAULT_CALLING_CARD;
    const parsed = JSON.parse(raw) as Partial<UserCallingCardConfig>;
    return {
      cardThemeId: parsed.cardThemeId || DEFAULT_CALLING_CARD.cardThemeId,
      emblemBadgeId: parsed.emblemBadgeId ?? null,
      showcaseBadgeIds: Array.isArray(parsed.showcaseBadgeIds)
        ? parsed.showcaseBadgeIds.slice(0, 3)
        : [],
    };
  } catch {
    return DEFAULT_CALLING_CARD;
  }
}

export function saveCallingCardConfig(config: UserCallingCardConfig): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(CALLING_CARD_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // ignore storage quota errors
  }
}

export function getEquippedShopTitleText(progress: UserProgress): string | null {
  const equipped = progress.equippedItemIds ?? [];
  const item = DHARMA_SHOP_ITEMS.find(
    (i) => i.exclusiveGroup === "title" && equipped.includes(i.id)
  );
  return item?.titleText ?? null;
}
