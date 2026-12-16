"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Award,
  BarChart3,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Crown,
  Edit3,
  Flame,
  Flower2,
  Gauge,
  Landmark,
  Lock,
  ScrollText,
  Shield,
  ShoppingBag,
  Sparkles,
  Trophy,
  UserCheck,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import {
  ACHIEVEMENT_BADGES,
  AchievementBadge,
  AchievementIconKey,
} from "@/lib/achievements";
import {
  CALLING_CARD_PRESETS,
  DEFAULT_CALLING_CARD,
  UserCallingCardConfig,
  calculatePlayerRank,
  getEquippedShopTitleText,
  loadCallingCardConfig,
  saveCallingCardConfig,
} from "@/lib/calling-card";
import {
  MalaRingIcon,
  SacredFrameCornerOrnaments,
} from "@/components/SacredOrnaments";
import { toThaiDigits } from "@/lib/thai-digits";

function renderBadgeIcon(iconKey: AchievementIconKey, className = "h-4 w-4") {
  switch (iconKey) {
    case "sprout":
      return <Flower2 className={className} />;
    case "landmark":
      return <Landmark className={className} />;
    case "scroll":
      return <ScrollText className={className} />;
    case "shield":
      return <Shield className={className} />;
    case "flame":
      return <Flame className={className} />;
    case "gauge":
      return <Gauge className={className} />;
    case "target":
      return <CheckCircle2 className={className} />;
    case "book":
      return <BookOpen className={className} />;
    case "mala":
      return <MalaRingIcon className={className} />;
    case "crown":
      return <Crown className={className} />;
    case "trophy":
      return <Trophy className={className} />;
    case "sparkles":
    default:
      return <Sparkles className={className} />;
  }
}

export default function UserProfilePage() {
  const { progress, wallet, profile, updateProfile, mounted } = useApp();
  const [cardConfig, setCardConfig] =
    useState<UserCallingCardConfig>(DEFAULT_CALLING_CARD);
  const [copiedCard, setCopiedCard] = useState(false);

  // Inline name edit controls
  const [isEditingName, setIsEditingName] = useState(false);
  const [firstNameInput, setFirstNameInput] = useState("");
  const [lastNameInput, setLastNameInput] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setCardConfig(loadCallingCardConfig());
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const badgeStatuses = useMemo(() => {
    return ACHIEVEMENT_BADGES.map((badge) => ({
      ...badge,
      unlocked: mounted && badge.checkUnlocked(progress),
    }));
  }, [progress, mounted]);

  const unlockedBadges = useMemo(
    () => badgeStatuses.filter((b) => b.unlocked),
    [badgeStatuses]
  );
  const unlockedBadgeIds = useMemo(
    () => unlockedBadges.map((b) => b.id),
    [unlockedBadges]
  );

  const playerRank = useMemo(
    () =>
      mounted
        ? calculatePlayerRank(progress, wallet, unlockedBadges.length)
        : calculatePlayerRank(
            { streakDays: 0, lastActiveDate: null, chants: {} },
            {
              badgePoints: 0,
              practicePoints: 0,
              activityPoints: 0,
              totalEarned: 0,
              spentPoints: 0,
              availablePoints: 0,
            },
            0
          ),
    [mounted, progress, wallet, unlockedBadges.length]
  );

  const purchasedIds = useMemo(
    () => (mounted ? progress.purchasedItemIds ?? [] : []),
    [mounted, progress.purchasedItemIds]
  );
  const hasPermanentFrame = purchasedIds.includes("frame-sacred-mandala");
  const shopTitle = mounted ? getEquippedShopTitleText(progress) : null;
  const activeDisplayTitle = shopTitle || playerRank.title;

  const activePreset = useMemo(() => {
    const found = CALLING_CARD_PRESETS.find(
      (p) => p.id === cardConfig.cardThemeId
    );
    if (
      found &&
      found.isUnlocked({
        level: playerRank.level,
        unlockedBadges: unlockedBadgeIds,
        purchasedItems: purchasedIds,
      })
    ) {
      return found;
    }
    return CALLING_CARD_PRESETS[0];
  }, [
    cardConfig.cardThemeId,
    playerRank.level,
    unlockedBadgeIds,
    purchasedIds,
  ]);

  const activeEmblem: AchievementBadge | null = useMemo(() => {
    if (cardConfig.emblemBadgeId) {
      const found = unlockedBadges.find(
        (b) => b.id === cardConfig.emblemBadgeId
      );
      if (found) return found;
    }
    return unlockedBadges[0] ?? null;
  }, [cardConfig.emblemBadgeId, unlockedBadges]);

  const showcaseBadges: AchievementBadge[] = useMemo(() => {
    const selected = cardConfig.showcaseBadgeIds
      .map((id) => unlockedBadges.find((b) => b.id === id))
      .filter((b): b is AchievementBadge & { unlocked: boolean } => Boolean(b));
    if (selected.length > 0) return selected.slice(0, 3);
    return unlockedBadges.slice(0, 3);
  }, [cardConfig.showcaseBadgeIds, unlockedBadges]);

  // Gameplay summary metrics
  const chantValues = Object.values(progress.chants ?? {});
  const completedChantsCount = mounted
    ? chantValues.filter(
        (c) => (c.completedTyping ?? 0) > 0 || (c.completedMemorize ?? 0) > 0
      ).length
    : 0;
  const bestWpm = mounted
    ? Math.max(0, ...chantValues.map((c) => c.bestWpm ?? 0))
    : 0;
  const bestAccuracy = mounted
    ? Math.max(0, ...chantValues.map((c) => c.bestAccuracy ?? 0))
    : 0;
  const relicsOwnedCount = purchasedIds.filter((id) =>
    id.startsWith("relic-")
  ).length;
  const itipiso108Count = mounted
    ? progress.malaStats?.itipiso108Count ?? 0
    : 0;

  const updateCardConfig = (next: UserCallingCardConfig) => {
    setCardConfig(next);
    saveCallingCardConfig(next);
  };

  const toggleShowcaseBadge = (badgeId: string) => {
    const exists = cardConfig.showcaseBadgeIds.includes(badgeId);
    const nextIds = exists
      ? cardConfig.showcaseBadgeIds.filter((id) => id !== badgeId)
      : [...cardConfig.showcaseBadgeIds.slice(-2), badgeId];
    updateCardConfig({
      ...cardConfig,
      showcaseBadgeIds: nextIds,
    });
  };

  const handleCopyCallingCard = async () => {
    const fullName = profile
      ? `คุณ${profile.firstName} ${profile.lastName}`
      : "ผู้ฝึกสติแห่งมนตราเควส";
    const showcaseLine =
      showcaseBadges.length > 0
        ? showcaseBadges.map((b) => `[${b.title}]`).join(" ")
        : "กำลังสะสมความสำเร็จรวม";
    const text = `🪪 นามบัตรความสำเร็จรวม มนตราเควส\nผู้บำเพ็ญเพียร: ${fullName}\nระดับ: ${toThaiDigits(playerRank.level)} • ฉายา: ${activeDisplayTitle}\nป้ายความสำเร็จโชว์: ${showcaseLine}\nสถิติ: จบ ${toThaiDigits(completedChantsCount)} บท • ความสำเร็จรวม ${toThaiDigits(unlockedBadges.length)}/${toThaiDigits(ACHIEVEMENT_BADGES.length)} • ประคำ ๑๐๘: ${toThaiDigits(itipiso108Count)} ครั้ง`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCard(true);
      setTimeout(() => setCopiedCard(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const fn = firstNameInput.trim();
    const ln = lastNameInput.trim();
    if (!fn || !ln) return;
    updateProfile({
      firstName: fn,
      lastName: ln,
      createdAt: profile?.createdAt ?? new Date().toISOString(),
    });
    setIsEditingName(false);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-balance-thai flex items-center gap-2.5 text-2xl font-bold text-text-primary sm:text-3xl">
            <UserCheck className="h-7 w-7 shrink-0 text-gold-accent" />
            <span>บัญชีผู้เล่นและนามบัตรความสำเร็จรวม</span>
          </h1>
          <p className="text-balance-thai max-w-2xl text-sm leading-relaxed text-text-secondary">
            ตรวจสอบระดับความเพียร พลังบารมี สถิติการฝึกทุกโหมด และปรับแต่ง{" "}
            <strong className="text-gold-accent">“นามบัตรความสำเร็จรวม”</strong>{" "}
            ด้วยป้ายเกียรติยศที่คุณปลดล็อกได้เอง
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/achievements"
            className="btn-tactile-secondary px-3.5 py-2 text-xs sm:text-sm"
          >
            <Trophy className="h-4 w-4 text-gold-accent" />
            ความสำเร็จรวม ({toThaiDigits(unlockedBadges.length)}/
            {toThaiDigits(ACHIEVEMENT_BADGES.length)})
          </Link>
          <Link
            href="/progress"
            className="btn-tactile-secondary px-3.5 py-2 text-xs sm:text-sm"
          >
            <BarChart3 className="h-4 w-4 text-gold-accent" />
            สถิติละเอียด
          </Link>
        </div>
      </div>

      {/* Interactive Game Calling Card Preview */}
      <section
        aria-label="นามบัตรผู้เล่นและความสำเร็จรวม"
        className={`relative overflow-hidden rounded-3xl border-2 p-5 shadow-md transition-all duration-300 sm:p-7 ${activePreset.gradientClass} ${
          hasPermanentFrame
            ? "border-gold-accent ring-2 ring-gold-accent/35"
            : activePreset.borderClass
        }`}
      >
        {hasPermanentFrame && <SacredFrameCornerOrnaments />}

        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          {/* Left Side: Avatar Emblem + Name + Rank + EXP */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            {/* Crest Avatar Box */}
            <div className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-2 border-gold-accent/70 bg-bg-surface/90 shadow-inner sm:h-24 sm:w-24">
              {activeEmblem ? (
                renderBadgeIcon(
                  activeEmblem.iconKey,
                  "h-10 w-10 text-gold-accent sm:h-12 sm:w-12"
                )
              ) : (
                <Flower2 className="h-10 w-10 text-gold-accent sm:h-12 sm:w-12" />
              )}
              <span className="absolute -bottom-2.5 rounded-full border border-gold-lip bg-gold-accent px-2.5 py-0.5 font-label text-[11px] font-bold text-white shadow-xs">
                ระดับ {toThaiDigits(playerRank.level)}
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1 rounded-full border border-gold-accent/40 bg-bg-surface/80 px-2.5 py-0.5 text-[11px] font-bold ${activePreset.accentTextClass}`}
                >
                  <Award className="h-3 w-3" />
                  {activePreset.name}
                </span>
                <span className="rounded-full bg-gold-soft px-2.5 py-0.5 font-label text-[11px] text-gold-accent">
                  ฉายา: {activeDisplayTitle}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-2xl font-bold text-text-primary sm:text-3xl">
                  {mounted && profile
                    ? `คุณ${profile.firstName} ${profile.lastName}`
                    : "ผู้ฝึกสติแห่งมนตราเควส"}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setFirstNameInput(profile?.firstName ?? "");
                    setLastNameInput(profile?.lastName ?? "");
                    setIsEditingName((s) => !s);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-border-hairline bg-bg-surface/80 px-2 py-1 text-[11px] font-bold text-text-secondary transition-colors hover:border-gold-accent hover:text-gold-accent"
                  title="แก้ไขชื่อบนนามบัตร"
                >
                  <Edit3 className="h-3 w-3" />
                  เปลี่ยนชื่อ
                </button>
              </div>

              {isEditingName && (
                <form
                  onSubmit={handleSaveName}
                  className="flex flex-wrap items-center gap-2 pt-1"
                >
                  <input
                    type="text"
                    required
                    value={firstNameInput}
                    onChange={(e) => setFirstNameInput(e.target.value)}
                    placeholder="ชื่อ"
                    className="w-32 rounded-lg border border-border-strong bg-bg-surface px-2.5 py-1.5 text-xs text-text-primary focus:border-gold-accent focus:outline-none"
                  />
                  <input
                    type="text"
                    required
                    value={lastNameInput}
                    onChange={(e) => setLastNameInput(e.target.value)}
                    placeholder="นามสกุล"
                    className="w-36 rounded-lg border border-border-strong bg-bg-surface px-2.5 py-1.5 text-xs text-text-primary focus:border-gold-accent focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="btn-tactile-primary px-3 py-1.5 text-xs"
                  >
                    บันทึก
                  </button>
                </form>
              )}

              {/* EXP Bar */}
              <div className="max-w-md space-y-1 pt-0.5">
                <div className="flex items-center justify-between text-[11px] font-bold text-text-secondary">
                  <span>พลังบารมีสะสม</span>
                  <span className="font-label text-gold-accent">
                    {playerRank.nextLevelExpRequired > 0
                      ? `${toThaiDigits(playerRank.currentLevelExp)} / ${toThaiDigits(
                          playerRank.nextLevelExpRequired
                        )} แต้มพลัง (${toThaiDigits(playerRank.progressPercent)}%)`
                      : `ระดับสูงสุด • รวม ${toThaiDigits(playerRank.totalExp)} แต้มพลัง`}
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-bg-surface/90 ring-1 ring-border-hairline">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-500 to-gold-accent transition-all duration-500"
                    style={{ width: `${playerRank.progressPercent}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Side: 3 Showcase Achievement Slots + Copy Button */}
          <div className="flex flex-col gap-3 sm:min-w-[290px]">
            <div className="flex items-center justify-between text-xs font-bold text-text-secondary">
              <span className="inline-flex items-center gap-1.5">
                <Award className="h-4 w-4 text-gold-accent" />
                ป้ายความสำเร็จโชว์บนนามบัตร (๓ ช่อง)
              </span>
              <button
                type="button"
                onClick={handleCopyCallingCard}
                className="btn-tactile-secondary px-2.5 py-1 text-[11px]"
              >
                {copiedCard ? (
                  <Check className="h-3 w-3 text-status-correct" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
                {copiedCard ? "คัดลอกแล้ว" : "คัดลอกนามบัตร"}
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[0, 1, 2].map((slotIdx) => {
                const badge = showcaseBadges[slotIdx];
                return badge ? (
                  <div
                    key={badge.id}
                    className="flex flex-col items-center justify-center rounded-2xl border border-gold-accent/45 bg-bg-surface/85 p-2.5 text-center shadow-xs transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gold-soft text-gold-accent">
                      {renderBadgeIcon(badge.iconKey, "h-4 w-4")}
                    </div>
                    <span className="mt-1.5 line-clamp-2 text-[10px] font-bold leading-tight text-text-primary">
                      {badge.title}
                    </span>
                  </div>
                ) : (
                  <div
                    key={`empty-${slotIdx}`}
                    className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border-strong bg-bg-surface/40 p-2.5 text-center text-text-muted"
                  >
                    <Lock className="h-4 w-4 opacity-50" />
                    <span className="mt-1 text-[10px]">
                      ว่าง ({toThaiDigits(slotIdx + 1)})
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Player RPG Stat Matrix */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="card-surface p-4">
          <div className="flex items-center gap-1.5 text-xs font-bold text-text-muted">
            <BookOpen className="h-3.5 w-3.5 text-gold-accent" />
            บทสวดที่สำเร็จ
          </div>
          <div className="mt-1 font-label text-2xl font-bold text-text-primary">
            {toThaiDigits(completedChantsCount)} บท
          </div>
        </div>
        <div className="card-surface p-4">
          <div className="flex items-center gap-1.5 text-xs font-bold text-text-muted">
            <Gauge className="h-3.5 w-3.5 text-gold-accent" />
            ความเร็วพิมพ์สูงสุด
          </div>
          <div className="mt-1 font-label text-2xl font-bold text-text-primary">
            {toThaiDigits(bestWpm)} คำ/นาที
          </div>
          <div className="text-[11px] text-text-muted">
            แม่นยำสูงสุด {toThaiDigits(bestAccuracy)}%
          </div>
        </div>
        <div className="card-surface p-4">
          <div className="flex items-center gap-1.5 text-xs font-bold text-text-muted">
            <MalaRingIcon className="h-3.5 w-3.5 text-gold-accent" />
            ประคำ ๑๐๘ จบ
          </div>
          <div className="mt-1 font-label text-2xl font-bold text-text-primary">
            {toThaiDigits(itipiso108Count)} ครั้ง
          </div>
          <div className="text-[11px] text-text-muted">
            ความต่อเนื่อง {toThaiDigits(mounted ? progress.streakDays : 0)} วัน
          </div>
        </div>
        <div className="card-surface p-4">
          <div className="flex items-center gap-1.5 text-xs font-bold text-text-muted">
            <ShoppingBag className="h-3.5 w-3.5 text-gold-accent" />
            ของบูชา & แต้มสติ
          </div>
          <div className="mt-1 font-label text-2xl font-bold text-gold-accent">
            {toThaiDigits(relicsOwnedCount)}/๙ ชิ้น
          </div>
          <div className="text-[11px] text-text-muted">
            คงเหลือ {toThaiDigits(mounted ? wallet.availablePoints : 0)} แต้ม
          </div>
        </div>
      </section>

      {/* Calling Card Customization Studio */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Background Banner Picker */}
        <section className="card-surface space-y-4 p-5 lg:col-span-5">
          <div>
            <h3 className="text-base font-bold text-text-primary">
              ๑. เลือกลายพื้นหลังนามบัตร
            </h3>
            <p className="text-xs text-text-muted">
              ปลดล็อกลายใหม่เมื่อเลื่อนระดับหรือสะสมป้ายความสำเร็จ
            </p>
          </div>

          <div className="space-y-2.5">
            {CALLING_CARD_PRESETS.map((preset) => {
              const unlocked = preset.isUnlocked({
                level: playerRank.level,
                unlockedBadges: unlockedBadgeIds,
                purchasedItems: purchasedIds,
              });
              const isSelected = activePreset.id === preset.id;

              return (
                <button
                  key={preset.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() =>
                    updateCardConfig({
                      ...cardConfig,
                      cardThemeId: preset.id,
                    })
                  }
                  className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-3 text-left transition-all ${
                    isSelected
                      ? "border-2 border-gold-accent ring-2 ring-gold-accent/25"
                      : unlocked
                        ? "border-border-hairline hover:border-gold-accent/55"
                        : "cursor-not-allowed border-border-hairline/60 opacity-60"
                  } ${preset.gradientClass}`}
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-text-primary sm:text-sm">
                      {!unlocked && <Lock className="h-3.5 w-3.5 text-text-muted" />}
                      <span>{preset.name}</span>
                    </div>
                    <div className="text-[11px] text-text-secondary">
                      {unlocked
                        ? preset.subtitle
                        : `เงื่อนไข: ${preset.unlockRequirementLabel}`}
                    </div>
                  </div>
                  {isSelected && (
                    <span className="shrink-0 rounded-full bg-gold-accent px-2.5 py-0.5 text-[10px] font-bold text-white">
                      กำลังใช้
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Emblem + 3 Showcase Achievement Selector */}
        <section className="card-surface space-y-5 p-5 lg:col-span-7">
          <div>
            <h3 className="text-base font-bold text-text-primary">
              ๒. เลือกตราประจำตัว & ป้ายโชว์บนนามบัตร (สูงสุด ๓ ช่อง)
            </h3>
            <p className="text-xs text-text-muted">
              เลือกป้ายความสำเร็จที่ปลดล็อกแล้วมาประดับเป็น “ตราหลัก” หรือติดใน “๓ ช่องโชว์”
            </p>
          </div>

          {unlockedBadges.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border-strong bg-bg-primary/60 p-6 text-center text-xs text-text-muted">
              คุณยังไม่ได้ปลดล็อกป้ายความสำเร็จใด ๆ — ลองฝึกสวดบทแรก หรือนับลูกประคำ เพื่อรับป้ายแรกของคุณ!
            </div>
          ) : (
            <div className="grid gap-2.5 sm:grid-cols-2">
              {unlockedBadges.map((badge) => {
                const isEmblem = activeEmblem?.id === badge.id;
                const isShowcased = showcaseBadges.some(
                  (b) => b.id === badge.id
                );

                return (
                  <div
                    key={badge.id}
                    className={`flex flex-col justify-between gap-2 rounded-2xl border p-3 ${
                      isEmblem || isShowcased
                        ? "border-gold-accent/60 bg-gold-soft/35"
                        : "border-border-hairline bg-bg-primary/60"
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gold-soft text-gold-accent">
                        {renderBadgeIcon(badge.iconKey, "h-4 w-4")}
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-xs font-bold text-text-primary">
                          {badge.title}
                        </div>
                        <div className="line-clamp-1 text-[11px] text-text-muted">
                          {badge.category}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          updateCardConfig({
                            ...cardConfig,
                            emblemBadgeId: badge.id,
                          })
                        }
                        className={`flex-1 rounded-lg border px-2 py-1 text-[11px] font-bold transition-colors ${
                          isEmblem
                            ? "border-gold-accent bg-gold-accent text-white"
                            : "border-border-strong bg-bg-surface text-text-secondary hover:border-gold-accent"
                        }`}
                      >
                        {isEmblem ? "✓ ตราหลัก" : "ตั้งเป็นตราหลัก"}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleShowcaseBadge(badge.id)}
                        className={`flex-1 rounded-lg border px-2 py-1 text-[11px] font-bold transition-colors ${
                          isShowcased
                            ? "border-emerald-600 bg-emerald-600 text-white"
                            : "border-border-strong bg-bg-surface text-text-secondary hover:border-gold-accent"
                        }`}
                      >
                        {isShowcased ? "✓ โชว์บนบัตร" : "+ โชว์บนบัตร"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Quick Shortcuts */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-hairline/70 pt-3 text-xs">
            <span className="inline-flex items-center gap-1.5 text-text-muted">
              <Calendar className="h-3.5 w-3.5 text-gold-accent" />
              เข้าร่วมเมื่อ:{" "}
              {mounted && profile?.createdAt
                ? new Date(profile.createdAt).toLocaleDateString("th-TH")
                : "วันนี้"}
            </span>
            <Link
              href="/shop"
              className="font-bold text-gold-accent hover:underline"
            >
              เลือกซื้อฉายา & กรอบอัญมณีในร้านค้าธรรมะ →
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
