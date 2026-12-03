"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { PracticeMode, UserProgress, UserSettings } from "@/types/chant";
import {
  DEFAULT_PROGRESS,
  DEFAULT_SETTINGS,
  getTodayDateString,
  loadProgress,
  loadSettings,
  saveProgress,
  saveSettings,
} from "@/lib/storage";
import { ambientAudio } from "@/lib/ambient-audio";

interface AppContextValue {
  settings: UserSettings;
  updateSettings: (patch: Partial<UserSettings>) => void;
  resolvedTheme: "light" | "dark";
  toggleTheme: () => void;
  toggleAmbientAudio: () => void;
  progress: UserProgress;
  recordPractice: (params: {
    slug: string;
    mode: PracticeMode;
    wpm?: number;
    accuracy?: number;
  }) => void;
  isSettingsOpen: boolean;
  setIsSettingsOpen: (open: boolean) => void;
  mounted: boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [progress, setProgress] = useState<UserProgress>(DEFAULT_PROGRESS);
  const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">("light");
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSettings(loadSettings());
      setProgress(loadProgress());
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

  // Sync ambient audio volume/track when settings change
  useEffect(() => {
    if (!mounted) return;
    if (settings.ambientAudio) {
      ambientAudio.start(settings.ambientTrack, settings.ambientVolume);
    } else {
      ambientAudio.stop();
    }
  }, [settings.ambientAudio, settings.ambientTrack, mounted]);

  useEffect(() => {
    if (!mounted) return;
    ambientAudio.setVolume(settings.ambientVolume);
  }, [settings.ambientVolume, mounted]);

  const updateSettings = (patch: Partial<UserSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
  };

  const toggleTheme = () => {
    updateSettings({ theme: resolvedTheme === "dark" ? "light" : "dark" });
  };

  const toggleAmbientAudio = () => {
    const nextState = !settings.ambientAudio;
    if (nextState) {
      ambientAudio.start(settings.ambientTrack, settings.ambientVolume);
    } else {
      ambientAudio.stop();
    }
    updateSettings({ ambientAudio: nextState });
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
          mode === "typing" ? existing.completedTyping + 1 : existing.completedTyping,
        completedMemorize:
          mode === "memorize"
            ? existing.completedMemorize + 1
            : existing.completedMemorize,
        bestWpm: mode === "typing" ? Math.max(existing.bestWpm, wpm) : existing.bestWpm,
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
        toggleAmbientAudio,
        progress,
        recordPractice,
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
