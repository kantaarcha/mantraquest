"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  DailyActivityState,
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
import {
  calculateRelicBonuses,
  DHARMA_SHOP_ITEMS,
  DharmaShopItem,
  evaluateUnlockedSecretRelicIds,
  getShopItemById,
} from "@/data/dharma-shop";
import {
  calculateMindfulnessWallet,
  MindfulnessWallet,
} from "@/lib/mindfulness-points";

export interface MalaCompletionResult {
  earnedPoints: number;
  blessingText: string;
}

interface AppContextValue {
  settings: UserSettings;
  updateSettings: (patch: Partial<UserSettings>) => void;
  resolvedTheme: "light" | "dark";
  toggleTheme: () => void;
  progress: UserProgress;
  wallet: MindfulnessWallet;
  relicBonuses: {
    practiceBonusPoints: number;
    dailyCheckInBonusPoints: number;
    ownedRelics: DharmaShopItem[];
  };
  recordPractice: (params: {
    slug: string;
    mode: PracticeMode;
    wpm?: number;
    accuracy?: number;
  }) => void;
  completeMalaChant: (params: {
    slug: string;
    targetRounds: number;
    dayId?: string;
    dayLabel?: string;
  }) => MalaCompletionResult;
  recordLotusTap: () => number;
  syncDhammaStudiedCount: (count: number) => void;
  purchaseShopItem: (itemId: string) => { ok: boolean; reason?: string };
  toggleEquipShopItem: (itemId: string) => void;
  isItemEquipped: (itemId: string) => boolean;
  claimDailyCheckIn: () => number;
  submitQuizAnswer: (
    questionId: string,
    isCorrect: boolean,
    totalDailyQuestions: number
  ) => number;
  claimProverbMatchReward: () => number;
  claimMalaReward: () => number;
  profile: UserProfile | null;
  updateProfile: (profile: UserProfile) => void;
  recentUnlockedBadges: AchievementBadge[];
  dismissAchievementToast: (badgeId: string) => void;
  recentUnlockedRelics: DharmaShopItem[];
  dismissRelicToast: (relicId: string) => void;
  isSettingsOpen: boolean;
  setIsSettingsOpen: (open: boolean) => void;
  mounted: boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

function normalizeDailyActivity(
  existing: DailyActivityState | undefined,
  today: string
): DailyActivityState {
  if (existing && existing.date === today) {
    return {
      date: today,
      checkInDone: existing.checkInDone ?? false,
      quizAnsweredIds: existing.quizAnsweredIds ?? [],
      quizCorrectCount: existing.quizCorrectCount ?? 0,
      quizBonusClaimed: existing.quizBonusClaimed ?? false,
      proverbMatchDone: existing.proverbMatchDone ?? false,
      malaDone: existing.malaDone ?? false,
    };
  }
  return {
    date: today,
    checkInDone: false,
    quizAnsweredIds: [],
    quizCorrectCount: 0,
    quizBonusClaimed: false,
    proverbMatchDone: false,
    malaDone: false,
  };
}

function advanceStreak(prev: UserProgress, today: string): number {
  if (!prev.lastActiveDate) return 1;
  if (prev.lastActiveDate === today) return prev.streakDays;
  const last = new Date(prev.lastActiveDate);
  const curr = new Date(today);
  const diffDays = Math.round(
    (curr.getTime() - last.getTime()) / (1000 * 60 * 60 * 24)
  );
  return diffDays === 1 ? prev.streakDays + 1 : 1;
}

const YANT_DAY_BLESSINGS: Record<string, string> = {
  monday: "อานุภาพแห่งพระคาถากระทู้เจ็ดแบก (วันจันทร์) จงคุ้มครองทิศบูรพาให้แคล้วคลาดปลอดภัย",
  tuesday: "อานุภาพแห่งพระคาถาฝนแสนห่า (วันอังคาร) จงบันดาลความมั่นคงในทิศอาคเนย์",
  "wednesday-day": "อานุภาพแห่งนารายณ์เกลื่อนสมุทร (วันพุธกลางวัน) จงปกป้องทิศทักษิณให้สวัสดีมีชัย",
  saturday: "อานุภาพแห่งนารายณ์ถอดจักร (วันเสาร์) จงคุ้มครองทิศหรดีและปัดเป่าอุปสรรคทั้งปวง",
  thursday: "อานุภาพแห่งนารายณ์ตรึงไตรภพ (วันพฤหัสบดี) จงประทานสติปัญญารุ่งเรืองในทิศประจิม",
  "wednesday-night": "อานุภาพแห่งนารายณ์พลิกแผ่นดิน (วันพุธกลางคืน) จงแปรร้ายกลายเป็นดีในทิศพายัพ",
  friday: "อานุภาพแห่งตวาดป่าหิมพานต์ (วันศุกร์) จงประทานโภคทรัพย์และความเมตตามหานิยมในทิศอุดร",
  sunday: "อานุภาพแห่งนารายณ์แปลงรูป (วันอาทิตย์) จงเสริมสง่าราศีและตบะบารมีในทิศอีสาน",
};

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [progress, setProgress] = useState<UserProgress>(DEFAULT_PROGRESS);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [recentUnlockedBadges, setRecentUnlockedBadges] = useState<
    AchievementBadge[]
  >([]);
  const [recentUnlockedRelics, setRecentUnlockedRelics] = useState<
    DharmaShopItem[]
  >([]);
  const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">("light");
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const unlockedBaselineRef = useRef<Set<string>>(new Set());
  const unlockedRelicsBaselineRef = useRef<Set<string>>(new Set());
  const baselineReadyRef = useRef(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      const loadedSettings = loadSettings();
      const loadedProgress = loadProgress();
      const evaluatedBadges = evaluateUnlockedBadgeIds(loadedProgress);
      const evaluatedOwnedWithSecrets =
        evaluateUnlockedSecretRelicIds(loadedProgress);
      const syncedEquipped = Array.from(
        new Set([
          ...(loadedProgress.equippedItemIds ?? []),
          ...evaluatedOwnedWithSecrets.filter((id) => id.startsWith("relic-")),
        ])
      );

      const syncedProgress: UserProgress = {
        ...loadedProgress,
        unlockedBadges: evaluatedBadges,
        purchasedItemIds: evaluatedOwnedWithSecrets,
        equippedItemIds: syncedEquipped,
      };
      if (
        evaluatedBadges.length !== (loadedProgress.unlockedBadges?.length ?? 0) ||
        evaluatedOwnedWithSecrets.length !==
          (loadedProgress.purchasedItemIds?.length ?? 0)
      ) {
        saveProgress(syncedProgress);
      }

      unlockedBaselineRef.current = new Set(evaluatedBadges);
      unlockedRelicsBaselineRef.current = new Set(
        evaluatedOwnedWithSecrets.filter((id) => id.startsWith("relic-himmapan-"))
      );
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

  // Watch for newly unlocked achievements and Himmapan Forest offerings after hydration
  useEffect(() => {
    if (!mounted || !baselineReadyRef.current) return;

    const currentUnlockedIds = evaluateUnlockedBadgeIds(progress);
    const newlyUnlocked = ACHIEVEMENT_BADGES.filter(
      (b) =>
        currentUnlockedIds.includes(b.id) &&
        !unlockedBaselineRef.current.has(b.id)
    );

    const currentOwnedWithSecrets = evaluateUnlockedSecretRelicIds(progress);
    const newlyUnlockedRelics = DHARMA_SHOP_ITEMS.filter(
      (item) =>
        item.isSecret &&
        currentOwnedWithSecrets.includes(item.id) &&
        !unlockedRelicsBaselineRef.current.has(item.id)
    );

    if (newlyUnlocked.length > 0 || newlyUnlockedRelics.length > 0) {
      for (const b of newlyUnlocked) {
        unlockedBaselineRef.current.add(b.id);
      }
      for (const r of newlyUnlockedRelics) {
        unlockedRelicsBaselineRef.current.add(r.id);
      }

      const nextEquipped = Array.from(
        new Set([
          ...(progress.equippedItemIds ?? []),
          ...newlyUnlockedRelics.map((r) => r.id),
        ])
      );
      const nextProgress: UserProgress = {
        ...progress,
        unlockedBadges: currentUnlockedIds,
        purchasedItemIds: currentOwnedWithSecrets,
        equippedItemIds: nextEquipped,
      };
      saveProgress(nextProgress);

      const toastTimer = setTimeout(() => {
        setProgress(nextProgress);
        if (newlyUnlocked.length > 0) {
          setRecentUnlockedBadges((prev) => {
            const existingIds = new Set(prev.map((x) => x.id));
            return [
              ...prev,
              ...newlyUnlocked.filter((b) => !existingIds.has(b.id)),
            ];
          });
        }
        if (newlyUnlockedRelics.length > 0) {
          setRecentUnlockedRelics((prev) => {
            const existingIds = new Set(prev.map((x) => x.id));
            return [
              ...prev,
              ...newlyUnlockedRelics.filter((r) => !existingIds.has(r.id)),
            ];
          });
        }
      }, 150);
      return () => clearTimeout(toastTimer);
    }
  }, [progress, mounted]);

  const wallet = useMemo(() => calculateMindfulnessWallet(progress), [progress]);
  const relicBonuses = useMemo(
    () => calculateRelicBonuses(progress.purchasedItemIds ?? []),
    [progress.purchasedItemIds]
  );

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

  const dismissRelicToast = (relicId: string) => {
    setRecentUnlockedRelics((prev) => prev.filter((r) => r.id !== relicId));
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

      const accuracyBonus = mode === "typing" && accuracy >= 95 ? 5 : 0;
      const relicPracticeBonus = calculateRelicBonuses(
        prev.purchasedItemIds ?? []
      ).practiceBonusPoints;

      const next: UserProgress = {
        ...prev,
        streakDays: advanceStreak(prev, today),
        lastActiveDate: today,
        chants: {
          ...prev.chants,
          [slug]: updatedChant,
        },
        unlockedBadges: prev.unlockedBadges ?? [],
        activityPoints:
          (prev.activityPoints ?? 0) + accuracyBonus + relicPracticeBonus,
      };
      saveProgress(next);
      return next;
    });
  };

  const completeMalaChant = ({
    slug,
    targetRounds,
    dayId,
    dayLabel,
  }: {
    slug: string;
    targetRounds: number;
    dayId?: string;
    dayLabel?: string;
  }): MalaCompletionResult => {
    const isYant = slug === "yant-krophet";
    let earnedPoints = 10;
    if (isYant) {
      earnedPoints = 15;
    } else if (targetRounds >= 108) {
      earnedPoints = 50;
    } else if (targetRounds >= 54) {
      earnedPoints = 30;
    } else if (targetRounds >= 27) {
      earnedPoints = 20;
    } else if (targetRounds >= 9) {
      earnedPoints = 10;
    } else {
      earnedPoints = 5;
    }

    const blessingText = isYant
      ? YANT_DAY_BLESSINGS[dayId ?? ""] ??
        `อนุโมทนาสาธุในการเจริญคาถายันต์เกราะเพชร (${dayLabel ?? "ประจำวัน"}) ครบสมบูรณ์`
      : targetRounds >= 108
        ? "สาธุ! พระพุทธคุณ ธรรมคุณ สังฆคุณ ๑๐๘ จบ จงเป็นมหาเกราะคุ้มครองจิตให้ผ่องใสและตั้งมั่น"
        : `สาธุ! ขอพุทธคุณจงบันดาลความสวัสดีและสติอันมั่นคงตลอดวัน`;

    setProgress((prev) => {
      const today = getTodayDateString();
      const prevMala = prev.malaStats ?? {
        itipisoRoundsTotal: 0,
        itipiso108Count: 0,
        yantDaysCompleted: [],
        totalMalaSessions: 0,
      };
      const prevDays = new Set(prevMala.yantDaysCompleted ?? []);
      if (isYant && dayId) {
        prevDays.add(dayId);
      }

      const nextMala = {
        itipisoRoundsTotal: isYant
          ? prevMala.itipisoRoundsTotal
          : (prevMala.itipisoRoundsTotal ?? 0) + targetRounds,
        itipiso108Count:
          !isYant && targetRounds >= 108
            ? (prevMala.itipiso108Count ?? 0) + 1
            : prevMala.itipiso108Count ?? 0,
        yantDaysCompleted: Array.from(prevDays),
        totalMalaSessions: (prevMala.totalMalaSessions ?? 0) + 1,
      };

      const next: UserProgress = {
        ...prev,
        streakDays: advanceStreak(prev, today),
        lastActiveDate: today,
        activityPoints: (prev.activityPoints ?? 0) + earnedPoints,
        malaStats: nextMala,
      };
      saveProgress(next);
      return next;
    });

    return { earnedPoints, blessingText };
  };

  const recordLotusTap = (): number => {
    const nextCount = (progress.secretTriggers?.lotusTaps ?? 0) + 1;
    setProgress((prev) => {
      const current = prev.secretTriggers?.lotusTaps ?? 0;
      const updated = current + 1;
      const next: UserProgress = {
        ...prev,
        secretTriggers: {
          ...(prev.secretTriggers ?? {}),
          lotusTaps: updated,
        },
      };
      saveProgress(next);
      return next;
    });
    return nextCount;
  };

  const syncDhammaStudiedCount = (count: number) => {
    if ((progress.secretTriggers?.dhammaStudiedCount ?? 0) === count) return;
    setProgress((prev) => {
      const next: UserProgress = {
        ...prev,
        secretTriggers: {
          ...(prev.secretTriggers ?? {}),
          dhammaStudiedCount: count,
        },
      };
      saveProgress(next);
      return next;
    });
  };

  const isItemEquipped = (itemId: string) => {
    const item = getShopItemById(itemId);
    if (item?.alwaysActive) {
      return (progress.purchasedItemIds ?? []).includes(itemId);
    }
    return (progress.equippedItemIds ?? []).includes(itemId);
  };

  const equipInList = (
    currentEquipped: string[],
    itemId: string,
    active: boolean
  ) => {
    const item = getShopItemById(itemId);
    let next = [...currentEquipped];
    if (active || item?.alwaysActive) {
      if (item?.exclusiveGroup) {
        const groupIds = new Set(
          DHARMA_SHOP_ITEMS.filter(
            (i) => i.exclusiveGroup === item.exclusiveGroup
          ).map((i) => i.id)
        );
        next = next.filter((id) => !groupIds.has(id));
      }
      if (!next.includes(itemId)) {
        next.push(itemId);
      }
    } else {
      next = next.filter((id) => id !== itemId);
    }
    return next;
  };

  const purchaseShopItem = (
    itemId: string
  ): { ok: boolean; reason?: string } => {
    const item = getShopItemById(itemId);
    if (!item) return { ok: false, reason: "ไม่พบรายการสินค้านี้" };
    if (item.isSecret) {
      return {
        ok: false,
        reason: "ของวิเศษจากป่าหิมพานต์ไม่สามารถซื้อด้วยแต้มสติได้ — ค้นหาวิธีได้มาจากคำใบ้",
      };
    }

    const owned = progress.purchasedItemIds ?? [];
    if (owned.includes(itemId)) {
      return { ok: false, reason: "คุณมีไอเทมนี้ในคลังแล้ว" };
    }
    if (wallet.availablePoints < item.price) {
      return { ok: false, reason: "แต้มสติยังไม่เพียงพอ" };
    }

    setProgress((prev) => {
      const prevOwned = prev.purchasedItemIds ?? [];
      if (prevOwned.includes(itemId)) return prev;
      const currentWallet = calculateMindfulnessWallet(prev);
      if (currentWallet.availablePoints < item.price) return prev;

      const next: UserProgress = {
        ...prev,
        spentPoints: (prev.spentPoints ?? 0) + item.price,
        purchasedItemIds: [...prevOwned, itemId],
        equippedItemIds: equipInList(prev.equippedItemIds ?? [], itemId, true),
      };
      saveProgress(next);
      return next;
    });

    return { ok: true };
  };

  const toggleEquipShopItem = (itemId: string) => {
    const item = getShopItemById(itemId);
    if (item?.alwaysActive) return;
    setProgress((prev) => {
      const owned = prev.purchasedItemIds ?? [];
      if (!owned.includes(itemId)) return prev;
      const currentlyEquipped = (prev.equippedItemIds ?? []).includes(itemId);
      const next: UserProgress = {
        ...prev,
        equippedItemIds: equipInList(
          prev.equippedItemIds ?? [],
          itemId,
          !currentlyEquipped
        ),
      };
      saveProgress(next);
      return next;
    });
  };

  const claimDailyCheckIn = (): number => {
    const today = getTodayDateString();
    const currentDaily = normalizeDailyActivity(progress.dailyActivity, today);
    if (currentDaily.checkInDone) return 0;

    const relicDailyBonus = calculateRelicBonuses(
      progress.purchasedItemIds ?? []
    ).dailyCheckInBonusPoints;
    const reward = 10 + relicDailyBonus;
    setProgress((prev) => {
      const daily = normalizeDailyActivity(prev.dailyActivity, today);
      if (daily.checkInDone) return prev;
      const actualBonus = calculateRelicBonuses(
        prev.purchasedItemIds ?? []
      ).dailyCheckInBonusPoints;
      const actualReward = 10 + actualBonus;
      const next: UserProgress = {
        ...prev,
        streakDays: advanceStreak(prev, today),
        lastActiveDate: today,
        activityPoints: (prev.activityPoints ?? 0) + actualReward,
        dailyActivity: {
          ...daily,
          checkInDone: true,
        },
      };
      saveProgress(next);
      return next;
    });
    return reward;
  };

  const submitQuizAnswer = (
    questionId: string,
    isCorrect: boolean,
    totalDailyQuestions: number
  ): number => {
    const today = getTodayDateString();
    const currentDaily = normalizeDailyActivity(progress.dailyActivity, today);
    const already = currentDaily.quizAnsweredIds ?? [];
    if (already.includes(questionId)) return 0;

    const nextAnsweredCount = already.length + 1;
    const hitCompletionBonus =
      !currentDaily.quizBonusClaimed &&
      nextAnsweredCount >= totalDailyQuestions;
    const reward = (isCorrect ? 10 : 0) + (hitCompletionBonus ? 10 : 0);

    setProgress((prev) => {
      const daily = normalizeDailyActivity(prev.dailyActivity, today);
      const answered = daily.quizAnsweredIds ?? [];
      if (answered.includes(questionId)) return prev;

      const updatedAnswered = [...answered, questionId];
      const earnedBonus =
        !daily.quizBonusClaimed &&
        updatedAnswered.length >= totalDailyQuestions;
      const delta = (isCorrect ? 10 : 0) + (earnedBonus ? 10 : 0);

      const next: UserProgress = {
        ...prev,
        streakDays: advanceStreak(prev, today),
        lastActiveDate: today,
        activityPoints: (prev.activityPoints ?? 0) + delta,
        dailyActivity: {
          ...daily,
          quizAnsweredIds: updatedAnswered,
          quizCorrectCount:
            (daily.quizCorrectCount ?? 0) + (isCorrect ? 1 : 0),
          quizBonusClaimed: Boolean(daily.quizBonusClaimed || earnedBonus),
        },
      };
      saveProgress(next);
      return next;
    });
    return reward;
  };

  const claimProverbMatchReward = (): number => {
    const today = getTodayDateString();
    const currentDaily = normalizeDailyActivity(progress.dailyActivity, today);
    if (currentDaily.proverbMatchDone) return 0;

    const reward = 20;
    setProgress((prev) => {
      const daily = normalizeDailyActivity(prev.dailyActivity, today);
      if (daily.proverbMatchDone) return prev;
      const next: UserProgress = {
        ...prev,
        streakDays: advanceStreak(prev, today),
        lastActiveDate: today,
        activityPoints: (prev.activityPoints ?? 0) + reward,
        dailyActivity: {
          ...daily,
          proverbMatchDone: true,
        },
      };
      saveProgress(next);
      return next;
    });
    return reward;
  };

  const claimMalaReward = (): number => {
    const today = getTodayDateString();
    const currentDaily = normalizeDailyActivity(progress.dailyActivity, today);
    if (currentDaily.malaDone) return 0;

    const reward = 15;
    setProgress((prev) => {
      const daily = normalizeDailyActivity(prev.dailyActivity, today);
      if (daily.malaDone) return prev;
      const next: UserProgress = {
        ...prev,
        streakDays: advanceStreak(prev, today),
        lastActiveDate: today,
        activityPoints: (prev.activityPoints ?? 0) + reward,
        dailyActivity: {
          ...daily,
          malaDone: true,
        },
      };
      saveProgress(next);
      return next;
    });
    return reward;
  };

  return (
    <AppContext.Provider
      value={{
        settings,
        updateSettings,
        resolvedTheme,
        toggleTheme,
        progress,
        wallet,
        relicBonuses,
        recordPractice,
        completeMalaChant,
        recordLotusTap,
        syncDhammaStudiedCount,
        purchaseShopItem,
        toggleEquipShopItem,
        isItemEquipped,
        claimDailyCheckIn,
        submitQuizAnswer,
        claimProverbMatchReward,
        claimMalaReward,
        profile,
        updateProfile,
        recentUnlockedBadges,
        dismissAchievementToast,
        recentUnlockedRelics,
        dismissRelicToast,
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
