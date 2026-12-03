import { UserProfile, UserProgress, UserSettings } from "@/types/chant";

const SETTINGS_KEY = "mantraquest_settings_v2";
const PROGRESS_KEY = "mantraquest_progress_v1";
const PROFILE_KEY = "mantraquest_profile_v1";

export const DEFAULT_SETTINGS: UserSettings = {
  theme: "light",
  scriptMode: "thai",
  typingFont: "thasadith",
  showTranslation: true,
  translationMode: "word",
  showKeyboard: true,
  fontSize: "normal",
};

export const DEFAULT_PROGRESS: UserProgress = {
  streakDays: 0,
  lastActiveDate: null,
  chants: {},
  unlockedBadges: [],
};

export function loadSettings(): UserSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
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

export function loadProgress(): UserProgress {
  if (typeof window === "undefined") return DEFAULT_PROGRESS;
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      chants: parsed.chants ?? {},
      unlockedBadges: parsed.unlockedBadges ?? [],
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
  return now.toISOString().slice(0, 10);
}
