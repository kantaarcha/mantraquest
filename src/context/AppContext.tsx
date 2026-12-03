"use client";

import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import {
  PracticeMode,
  UserProfile,
  UserProgress,
  UserSettings,
} from "@/types/chant";
import {
  DEFAULT_PROGRESS,
  DEFAULT_SETTINGS,
  getTodayDateString,
  loadProfile,
  loadProgress,
  loadSettings,
  saveProfile,
  saveProgress,
  saveSettings,
} from "@/lib/storage";
import {
  ACHIEVEMENT_BADGES,
  AchievementBadge,
  evaluateUnlockedBadgeIds,
} from "@/lib/achievements";

interface AppContextValue {
  settings: UserSettings;
  updateSettings: (patch: Partial<UserSettings>) => void;
  resolvedTheme: "light" | "dark";
  toggleTheme: () => void;
  progress: UserProgress;
  recordPractice: (params: {
    slug: string;
    mode: PracticeMode;
    wpm?: number;
    accuracy?: number;
  }) => void;
  profile: UserProfile | null;
  updateProfile: (profile: UserProfile) => void;
  recentUnlockedBadges: AchievementBadge[];
  dismissAchievementToast: (badgeId: string) => void;
  isSettingsOpen: boolean;
  setIsSettingsOpen: (open: boolean) => void;
  mounted: boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [progress, setProgress] = useState<UserProgress>(DEFAULT_PROGRESS);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [recentUnlockedBadges, setRecentUnlockedBadges] = useState<
    AchievementBadge[]
  >([]);
  const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">("light");
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const unlockedBaselineRef = useRef<Set<string>>(new Set());
  const baselineReadyRef = useRef(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      const loadedSettings = loadSettings();
      const loadedProgress = loadProgress();
      const evaluated = evaluateUnlockedBadgeIds(loadedProgress);
      const syncedProgress: UserProgress = {
        ...loadedProgress,
        unlockedBadges: evaluated,
      };
      if (evaluated.length !== (loadedProgress.unlockedBadges?.length ?? 0)) {
        saveProgress(syncedProgress);
      }
      unlockedBaselineRef.current = new Set(evaluated);
      baselineReadyRef.current = true;

      setSettings(loadedSettings);
      setProgress(syncedProgress);
      setProfile(loadProfile());
      setMounted(true);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const applyTheme = () => {
      let target: "light" | "dark" = "light";
      if (settings.theme === "dark") {
        target = "dark";
      } else if (settings.theme === "system") {
        target = window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light";
      }
      setResolvedTheme(target);
      const root = document.documentElement;
      if (target === "dark") {
        root.classList.add("dark");
      } else {
        root.classList.remove("dark");
      }
    };

    applyTheme();

    if (settings.theme === "system") {
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      mq.addEventListener("change", applyTheme);
      return () => mq.removeEventListener("change", applyTheme);
    }
  }, [settings.theme, mounted]);

  // Watch for newly unlocked achievements after initial hydration
  useEffect(() => {
    if (!mounted || !baselineReadyRef.current) return;
    const currentUnlockedIds = evaluateUnlockedBadgeIds(progress);
    const newlyUnlocked = ACHIEVEMENT_BADGES.filter(
      (b) =>
        currentUnlockedIds.includes(b.id) &&
        !unlockedBaselineRef.current.has(b.id)
    );

    if (newlyUnlocked.length > 0) {
      for (const b of newlyUnlocked) {
        unlockedBaselineRef.current.add(b.id);
      }
      const nextProgress: UserProgress = {
        ...progress,
        unlockedBadges: currentUnlockedIds,
      };
      saveProgress(nextProgress);
      const toastTimer = setTimeout(() => {
        setProgress(nextProgress);
        setRecentUnlockedBadges((prev) => {
          const existingIds = new Set(prev.map((x) => x.id));
          return [
            ...prev,
            ...newlyUnlocked.filter((b) => !existingIds.has(b.id)),
          ];
        });
      }, 150);
      return () => clearTimeout(toastTimer);
    }
  }, [progress, mounted]);

  const updateSettings = (patch: Partial<UserSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
  };

  const updateProfile = (nextProfile: UserProfile) => {
    const cleaned: UserProfile = {
      firstName: nextProfile.firstName.trim(),
      lastName: nextProfile.lastName.trim(),
      createdAt: nextProfile.createdAt ?? new Date().toISOString(),
    };
    saveProfile(cleaned);
    setProfile(cleaned);
  };

  const dismissAchievementToast = (badgeId: string) => {
    setRecentUnlockedBadges((prev) => prev.filter((b) => b.id !== badgeId));
  };

  const toggleTheme = () => {
    updateSettings({ theme: resolvedTheme === "dark" ? "light" : "dark" });
  };

  const recordPractice = ({
    slug,
    mode,
    wpm = 0,
    accuracy = 100,
  }: {
    slug: string;
    mode: PracticeMode;
    wpm?: number;
    accuracy?: number;
  }) => {
    setProgress((prev) => {
      const today = getTodayDateString();
      const existing = prev.chants[slug] ?? {
        completedTyping: 0,
        completedMemorize: 0,
        bestWpm: 0,
        bestAccuracy: 0,
        lastPracticedAt: today,
      };

      const updatedChant = {
        ...existing,
        completedTyping:
          mode === "typing"
            ? existing.completedTyping + 1
            : existing.completedTyping,
        completedMemorize:
          mode === "memorize"
            ? existing.completedMemorize + 1
            : existing.completedMemorize,
        bestWpm:
          mode === "typing" ? Math.max(existing.bestWpm, wpm) : existing.bestWpm,
        bestAccuracy:
          mode === "typing"
            ? Math.max(existing.bestAccuracy, accuracy)
            : existing.bestAccuracy,
        lastPracticedAt: new Date().toISOString(),
      };

      let streakDays = prev.streakDays;
      if (!prev.lastActiveDate) {
        streakDays = 1;
      } else if (prev.lastActiveDate !== today) {
        const last = new Date(prev.lastActiveDate);
        const curr = new Date(today);
        const diffDays = Math.round(
          (curr.getTime() - last.getTime()) / (1000 * 60 * 60 * 24)
        );
        streakDays = diffDays === 1 ? prev.streakDays + 1 : 1;
      }

      const next: UserProgress = {
        streakDays,
        lastActiveDate: today,
        chants: {
          ...prev.chants,
          [slug]: updatedChant,
        },
        unlockedBadges: prev.unlockedBadges ?? [],
      };
      saveProgress(next);
      return next;
    });
  };

  return (
    <AppContext.Provider
      value={{
        settings,
        updateSettings,
        resolvedTheme,
        toggleTheme,
        progress,
        recordPractice,
        profile,
        updateProfile,
        recentUnlockedBadges,
        dismissAchievementToast,
        isSettingsOpen,
        setIsSettingsOpen,
        mounted,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used within AppProvider");
  }
  return ctx;
}
