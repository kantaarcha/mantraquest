"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Crown,
  Flame,
  Flower2,
  Gauge,
  Landmark,
  Lock,
  ScrollText,
  Shield,
  Sparkles,
  Trophy,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import {
  ACHIEVEMENT_BADGES,
  AchievementCategory,
  AchievementIconKey,
} from "@/lib/achievements";
import { MalaRingIcon } from "@/components/SacredOrnaments";
import { toThaiDigits } from "@/lib/thai-digits";

const BADGE_CATEGORIES: ("ทั้งหมด" | AchievementCategory)[] = [
  "ทั้งหมด",
  "เริ่มต้น",
  "ภาวนา & บารมี",
  "คลังบทสวด",
  "สม่ำเสมอ",
  "ทักษะ",
];

function renderBadgeIcon(iconKey: AchievementIconKey, unlocked: boolean) {
  const cls = `h-4.5 w-4.5 ${unlocked ? "text-gold-accent" : "text-text-muted"}`;
  switch (iconKey) {
    case "sprout":
      return <Flower2 className={cls} />;
    case "landmark":
      return <Landmark className={cls} />;
    case "scroll":
      return <ScrollText className={cls} />;
    case "shield":
      return <Shield className={cls} />;
    case "flame":
      return <Flame className={cls} />;
    case "gauge":
      return <Gauge className={cls} />;
    case "target":
      return <CheckCircle2 className={cls} />;
    case "book":
      return <BookOpen className={cls} />;
    case "mala":
      return <MalaRingIcon className={cls} />;
    case "crown":
      return <Crown className={cls} />;
    case "trophy":
      return <Trophy className={cls} />;
    case "sparkles":
    default:
      return <Sparkles className={cls} />;
  }
}

export default function AchievementsPage() {
  const { progress, wallet, mounted } = useApp();
  const [badgeCategory, setBadgeCategory] = useState<
    "ทั้งหมด" | AchievementCategory
  >("ทั้งหมด");
  const [statusFilter, setStatusFilter] = useState<
    "ทั้งหมด" | "ปลดล็อกแล้ว" | "รอปลดล็อก"
  >("ทั้งหมด");

  const badgeStatuses = useMemo(() => {
    return ACHIEVEMENT_BADGES.map((badge) => ({
      ...badge,
      unlocked: mounted && badge.checkUnlocked(progress),
    }));
  }, [progress, mounted]);

  const unlockedCount = badgeStatuses.filter((b) => b.unlocked).length;
  const totalPossiblePoints = ACHIEVEMENT_BADGES.reduce(
    (s, b) => s + b.rewardPoint,
    0
  );

  const filteredBadges = useMemo(() => {
    return badgeStatuses.filter((b) => {
      if (badgeCategory !== "ทั้งหมด" && b.category !== badgeCategory) {
        return false;
      }
      if (statusFilter === "ปลดล็อกแล้ว" && !b.unlocked) return false;
      if (statusFilter === "รอปลดล็อก" && b.unlocked) return false;
      return true;
    });
  }, [badgeStatuses, badgeCategory, statusFilter]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <Link
            href="/progress"
            className="btn-tactile-secondary mb-1 px-3 py-1 text-xs"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            กลับไปหน้าสถิติ
          </Link>
          <h1 className="text-balance-thai text-2xl font-bold text-text-primary sm:text-3xl">
            ความสำเร็จรวมทั้งหมด ({toThaiDigits(ACHIEVEMENT_BADGES.length)} ป้าย)
          </h1>
          <p className="text-balance-thai max-w-2xl text-sm text-text-secondary">
            สะสมความสำเร็จรวมจากการฝึกพิมพ์ ท่องจำ พิธีสงฆ์ คาถามงคล และโหมดลูกประคำเพื่อรับ{" "}
            <strong className="text-gold-accent">แต้มสติ</strong> พิเศษในแต่ละขั้น
          </p>
        </div>

        <Link
          href="/progress"
          className="btn-tactile-secondary px-4 py-2.5 text-xs sm:text-sm"
        >
          <BarChart3 className="h-4 w-4 text-gold-accent" />
          ดูสถิติรายบทสวด
        </Link>
      </div>

      {/* Achievement Progress Banner */}
      <section className="card-surface space-y-3 border-gold-accent/40 bg-gradient-to-br from-bg-surface via-bg-surface to-gold-soft/45 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-gold-accent/45 bg-gold-soft text-gold-accent">
              <Trophy className="h-6 w-6" />
            </span>
            <div>
              <div className="text-xs text-text-muted">ความสำเร็จที่ปลดล็อกแล้ว</div>
              <div className="font-label text-2xl font-bold text-gold-accent sm:text-3xl">
                {toThaiDigits(unlockedCount)} / {toThaiDigits(ACHIEVEMENT_BADGES.length)}{" "}
                <span className="text-sm text-text-secondary">
                  ({toThaiDigits(Math.round((unlockedCount / ACHIEVEMENT_BADGES.length) * 100))}%)
                </span>
              </div>
            </div>
          </div>

          <div className="text-right">
            <div className="text-xs text-text-muted">แต้มสติจากป้ายความสำเร็จ</div>
            <div className="font-label text-xl font-bold text-text-primary">
              +{toThaiDigits(mounted ? wallet.badgePoints : 0)} /{" "}
              {toThaiDigits(totalPossiblePoints)} แต้ม
            </div>
          </div>
        </div>

        <div className="h-2.5 w-full overflow-hidden rounded-full bg-bg-subtle">
          <div
            className="h-full rounded-full bg-gold-accent transition-all duration-300"
            style={{
              width: `${Math.round((unlockedCount / ACHIEVEMENT_BADGES.length) * 100)}%`,
            }}
          />
        </div>
      </section>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {BADGE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setBadgeCategory(cat)}
              className={`btn-tactile-secondary px-3 py-1.5 text-xs ${
                badgeCategory === cat ? "btn-tactile-active" : ""
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(["ทั้งหมด", "ปลดล็อกแล้ว", "รอปลดล็อก"] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`btn-tactile-secondary px-3 py-1.5 text-xs ${
                statusFilter === status ? "btn-tactile-active" : ""
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Achievements Grid */}
      {filteredBadges.length === 0 ? (
        <div className="card-surface p-8 text-center text-sm text-text-muted">
          ยังไม่มีป้ายความสำเร็จในหมวดตัวกรองนี้
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredBadges.map((b) => (
            <div
              key={b.id}
              className={`flex flex-col justify-between rounded-2xl border p-5 transition-colors ${
                b.unlocked
                  ? "border-gold-accent/60 bg-gold-soft shadow-xs"
                  : "border-border-hairline bg-bg-surface opacity-80"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-bg-primary px-2.5 py-1 text-[11px] font-bold text-text-secondary">
                    {renderBadgeIcon(b.iconKey, b.unlocked)}
                    <span>{b.category}</span>
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-label text-[11px] ${
                      b.unlocked
                        ? "bg-gold-accent text-white dark:text-[#141210]"
                        : "bg-bg-subtle text-text-muted"
                    }`}
                  >
                    {b.unlocked ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : (
                      <Lock className="h-3 w-3" />
                    )}
                    {b.unlocked ? "ปลดล็อกแล้ว" : "รอปลดล็อก"}
                  </span>
                </div>

                <h2 className="mt-3 text-base font-bold text-text-primary">
                  {b.title}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-text-secondary text-balance-thai">
                  {b.desc}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-border-hairline/60 pt-2.5 text-[11px] font-bold">
                <span className="text-gold-accent">
                  รางวัล +{toThaiDigits(b.rewardPoint)} แต้มสติ
                </span>
                <span
                  className={
                    b.unlocked ? "text-status-correct" : "text-text-muted"
                  }
                >
                  {b.unlocked ? "✓ ได้รับแต้มแล้ว" : "ยังไม่ปลดล็อก"}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
