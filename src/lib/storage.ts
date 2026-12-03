import { UserProgress, UserSettings } from "@/types/chant";

const SETTINGS_KEY = "mantraquest_settings_v1";
const PROGRESS_KEY = "mantraquest_progress_v1";

export const DEFAULT_SETTINGS: UserSettings = {
  theme: "light",
  scriptMode: "thai",
  typingFont: "thasadith",
  showTranslation: true,
  translationMode: "both",
  showKeyboard: true,
  fontSize: "normal",
  ambientAudio: false,
  ambientTrack: "tanpura",
  ambientVolume: 0.35,
  keystrokeSound: false,
};

export const DEFAULT_PROGRESS: UserProgress = {
  streakDays: 0,
  lastActiveDate: null,
  chants: {},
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
    return { ...DEFAULT_PROGRESS, ...JSON.parse(raw) };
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

export function getTodayDateString(): string {
  const now = new Date();
  return now.toISOString().slice(0, 10);
}
