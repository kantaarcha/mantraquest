export type ScriptMode = "thai" | "pali";
export type PracticeMode = "typing" | "memorize";
export type TypingSubMode = "relax" | "timed";
export type ThemePreference = "light" | "dark" | "system";
export type TypingFont = "thasadith" | "sarabun";

export type ChantCategory = "beginner" | "daily" | "metta";
export type ChantDifficulty = "ง่าย" | "ปานกลาง" | "ท้าทาย";

export interface ChantLine {
  id: string;
  thai: string;
  pali: string;
  meaning: string;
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
  category: ChantCategory;
  difficulty: ChantDifficulty;
  estimatedMinutes: number;
  lines: ChantLine[];
  dharmaBite: DharmaBite;
}

export interface UserSettings {
  theme: ThemePreference;
  scriptMode: ScriptMode;
  typingFont: TypingFont;
  showTranslation: boolean;
  showKeyboard: boolean;
}

export interface ChantProgress {
  completedTyping: number;
  completedMemorize: number;
  bestWpm: number;
  bestAccuracy: number;
  lastPracticedAt: string;
}

export interface UserProgress {
  streakDays: number;
  lastActiveDate: string | null;
  chants: Record<string, ChantProgress>;
}
