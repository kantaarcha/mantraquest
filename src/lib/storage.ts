import { UserProfile, UserProgress, UserSettings } from "@/types/chant";
import { resolveTypingFont } from "@/lib/typing-fonts";

const SETTINGS_KEY = "mantraquest_settings_v2";
const PROGRESS_KEY = "mantraquest_progress_v1";
const PROFILE_KEY = "mantraquest_profile_v1";

export const DEFAULT_SETTINGS: UserSettings = {
  theme: "light",
  scriptMode: "thai",
  typingFont: "thasadith",
  showTranslation: true,
  translationMode: "sentence",
  showKeyboard: true,
  fontSize: "normal",
};

export const DEFAULT_PROGRESS: UserProgress = {
  streakDays: 0,
  lastActiveDate: null,
  chants: {},
  unlockedBadges: [],
  activityPoints: 0,
  spentPoints: 0,
  purchasedItemIds: [],
  equippedItemIds: [],
  malaStats: {
    itipisoRoundsTotal: 0,
    itipiso108Count: 0,
    yantDaysCompleted: [],
    totalMalaSessions: 0,
  },
  secretTriggers: {
    lotusTaps: 0,
    dhammaStudiedCount: 0,
  },
};

export function loadSettings(): UserSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const merged = { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    return {
      ...merged,
      typingFont: resolveTypingFont(merged.typingFont),
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: UserSettings): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage quota errors
  }
}

const LEGACY_FRAME_IDS = new Set([
  "frame-golden-lotus",
  "frame-emerald-jade",
  "frame-royal-sapphire",
]);
const LEGACY_THEME_IDS = new Set([
  "theme-golden-pavilion",
  "theme-lotus-pond",
]);

const LEGACY_RELIC_MAP: Record<string, string> = {
  "relic-secret-jade-mala": "relic-himmapan-anodard",
  "relic-secret-chulamani-mondop": "relic-himmapan-kalapapruek",
  "relic-secret-holy-vessel": "relic-himmapan-sattabongkot",
};

function migrateShopItemList(ids: unknown): string[] {
  if (!Array.isArray(ids)) return [];
  const next = new Set<string>();
  for (const id of ids) {
    if (typeof id !== "string") continue;
    if (LEGACY_FRAME_IDS.has(id)) {
      next.add("frame-sacred-mandala");
    } else if (LEGACY_THEME_IDS.has(id)) {
      next.add("theme-sacred-sanctuary");
    } else if (LEGACY_RELIC_MAP[id]) {
      next.add(LEGACY_RELIC_MAP[id]);
    } else {
      next.add(id);
    }
  }
  return Array.from(next);
}

export function loadProgress(): UserProgress {
  if (typeof window === "undefined") return DEFAULT_PROGRESS;
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    const purchased = migrateShopItemList(parsed.purchasedItemIds);
    const equipped = new Set(migrateShopItemList(parsed.equippedItemIds));
    for (const id of purchased) {
      if (
        id === "frame-sacred-mandala" ||
        id === "theme-sacred-sanctuary" ||
        id.startsWith("relic-")
      ) {
        equipped.add(id);
      }
    }
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      chants: parsed.chants ?? {},
      unlockedBadges: parsed.unlockedBadges ?? [],
      activityPoints: typeof parsed.activityPoints === "number" ? parsed.activityPoints : 0,
      spentPoints: typeof parsed.spentPoints === "number" ? parsed.spentPoints : 0,
      purchasedItemIds: purchased,
      equippedItemIds: Array.from(equipped),
      malaStats: {
        itipisoRoundsTotal: parsed.malaStats?.itipisoRoundsTotal ?? 0,
        itipiso108Count: parsed.malaStats?.itipiso108Count ?? 0,
        yantDaysCompleted: Array.isArray(parsed.malaStats?.yantDaysCompleted)
          ? parsed.malaStats.yantDaysCompleted
          : [],
        totalMalaSessions: parsed.malaStats?.totalMalaSessions ?? 0,
      },
      secretTriggers: {
        lotusTaps: parsed.secretTriggers?.lotusTaps ?? 0,
        dhammaStudiedCount: parsed.secretTriggers?.dhammaStudiedCount ?? 0,
      },
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: UserProgress): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // ignore storage quota errors
  }
}

export function loadProfile(): UserProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as UserProfile;
    if (!parsed.firstName?.trim()) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveProfile(profile: UserProfile): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // ignore storage quota errors
  }
}

export function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

const TYPING_DRAFT_PREFIX = "mantraquest_typing_draft_v1::";

export interface TypingDraft {
  lineIndex: number;
  elapsedSeconds: number;
  totalKeystrokes: number;
  correctKeystrokes: number;
  mistypedChars: Record<string, number>;
  updatedAt: string;
}

export function loadTypingDraft(draftKey: string): TypingDraft | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(TYPING_DRAFT_PREFIX + draftKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as TypingDraft;
    if (typeof parsed.lineIndex !== "number" || parsed.lineIndex < 0) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveTypingDraft(draftKey: string, draft: TypingDraft): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(TYPING_DRAFT_PREFIX + draftKey, JSON.stringify(draft));
  } catch {
    // ignore storage quota errors
  }
}

export function clearTypingDraft(draftKey: string): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(TYPING_DRAFT_PREFIX + draftKey);
  } catch {
    // ignore storage errors
  }
}
