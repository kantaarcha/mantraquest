export type ScriptMode = "thai" | "pali";
export type PracticeMode = "typing" | "memorize" | "words" | "mala";
export type TypingSubMode = "relax" | "timed" | "blind";
export type TypingScopeMode = "partial" | "full";
export type ThemePreference = "light" | "dark" | "system";
export type TypingFont =
  | "thasadith"
  | "sarabun"
  | "chulacharas"
  | "google-sans-thai"
  | "noto-serif-thai"
  | "noto-sans-thai-looped"
  | "ibm-plex-thai"
  | "prompt";
export type TranslationMode = "word" | "sentence" | "both";
export type HintMode = "off" | "word" | "sentence";
export type FontSizeOption = "normal" | "large" | "xlarge";
export type LayoutViewMode = "card" | "row";
export type SpeakerRole =
  | "ผู้เข้าพิธีสวด"
  | "พระสงฆ์สวด"
  | "พระนำ • ผู้เข้าพิธีสวดตาม";

export type ChantCategory =
  | "beginner"
  | "tri-ratana"
  | "ceremony"
  | "sutta"
  | "katha"
  | "belief"
  | "metta";

export type ChantDifficulty = "ง่าย" | "ปานกลาง" | "ท้าทาย" | "ยาก";

export interface WordMeaning {
  word: string;
  meaning: string;
}

export interface DayColorInfo {
  id: string;
  day: string;
  direction: string;
  japaCount: number;
  stanzaName: string;
  colorName: string;
  hex: string;
  darkHex: string;
}

export interface ChantLine {
  id: string;
  section?: string;
  dayColor?: DayColorInfo;
  thai: string;
  pali: string;
  meaning: string;
  wordMeanings?: WordMeaning[];
  isCipher?: boolean;
  note?: string;
}

export interface DharmaBite {
  origin: string;
  essence: string;
  keyTakeaway: string;
}

export interface Chant {
  slug: string;
  title: string;
  paliTitle: string;
  subtitle: string;
  purpose: string;
  category: ChantCategory;
  difficulty: ChantDifficulty;
  rating: 1 | 2 | 3 | 4 | 5;
  estimatedMinutes: number;
  ceremonyOrder?: number;
  speakerRole?: SpeakerRole;
  ceremonyNote?: string;
  hasDayColors?: boolean;
  lines: ChantLine[];
  dharmaBite: DharmaBite;
}

export interface UserSettings {
  theme: ThemePreference;
  scriptMode: ScriptMode;
  typingFont: TypingFont;
  showTranslation: boolean;
  translationMode: TranslationMode;
  showKeyboard: boolean;
  fontSize: FontSizeOption;
}

export interface UserProfile {
  firstName: string;
  lastName: string;
  createdAt?: string;
}

export interface ChantProgress {
  completedTyping: number;
  completedMemorize: number;
  bestWpm: number;
  bestAccuracy: number;
  lastPracticedAt: string;
}

export interface DailyActivityState {
  date: string;
  checkInDone?: boolean;
  quizAnsweredIds?: string[];
  quizCorrectCount?: number;
  quizBonusClaimed?: boolean;
  proverbMatchDone?: boolean;
  malaDone?: boolean;
}

export interface MalaPracticeStats {
  itipisoRoundsTotal: number;
  itipiso108Count: number;
  yantDaysCompleted: string[];
  totalMalaSessions: number;
}

export interface SecretTriggerProgress {
  lotusTaps?: number;
  dhammaStudiedCount?: number;
}

export interface UserProgress {
  streakDays: number;
  lastActiveDate: string | null;
  chants: Record<string, ChantProgress>;
  unlockedBadges?: string[];
  activityPoints?: number;
  spentPoints?: number;
  purchasedItemIds?: string[];
  equippedItemIds?: string[];
  dailyActivity?: DailyActivityState;
  malaStats?: MalaPracticeStats;
  secretTriggers?: SecretTriggerProgress;
}
