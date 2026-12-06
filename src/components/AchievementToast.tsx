"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight, Sparkles, Trophy, X } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { toThaiDigits } from "@/lib/thai-digits";
import { RelicVisualGlyph } from "@/components/SacredOrnaments";

export function AchievementToast() {
  const {
    recentUnlockedBadges,
    dismissAchievementToast,
    recentUnlockedRelics,
    dismissRelicToast,
  } = useApp();

  if (recentUnlockedBadges.length === 0 && recentUnlockedRelics.length === 0) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed right-4 bottom-20 left-4 z-50 mx-auto max-w-md space-y-2.5 sm:bottom-4 sm:left-auto"
    >
      {recentUnlockedRelics.map((relic) => (
        <div
          key={relic.id}
          className="relative overflow-hidden rounded-2xl border-2 border-gold-accent bg-bg-surface p-4 shadow-xl ring-2 ring-gold-accent/35 transition-all"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-gold-accent/45 bg-gold-soft">
              <RelicVisualGlyph relicId={relic.id} sizeClass="h-6 w-6" />
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-gold-accent">
                <Sparkles className="h-3.5 w-3.5" />
                <span>ค้นพบของบูชาลับ (Easter Egg)!</span>
              </div>
              <h3 className="text-balance-thai text-base font-bold text-text-primary">
                {relic.name}
              </h3>
              <p className="text-balance-thai text-xs text-text-secondary">
                {relic.effectDetail}
              </p>

              <div className="pt-1.5">
                <Link
                  href="/shop#altar"
                  onClick={() => dismissRelicToast(relic.id)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-gold-accent hover:underline"
                >
                  ไปชมบนแท่นบูชา ๙ มงคล
                  <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <button
              type="button"
              onClick={() => dismissRelicToast(relic.id)}
              className="rounded-lg p-1 text-text-muted transition-colors hover:bg-bg-subtle hover:text-text-primary"
              aria-label="ปิดการแจ้งเตือน"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      ))}

      {recentUnlockedBadges.map((badge) => (
        <div
          key={badge.id}
          className="relative overflow-hidden rounded-2xl border border-gold-accent/60 bg-bg-surface p-4 shadow-xl ring-1 ring-gold-accent/25 transition-all"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gold-accent/40 bg-gold-soft text-gold-accent">
              <Trophy className="h-5 w-5" />
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-gold-accent">
                <Sparkles className="h-3.5 w-3.5" />
                <span>ปลดล็อกป้ายความสำเร็จใหม่!</span>
              </div>
              <h3 className="text-balance-thai text-base font-bold text-text-primary">
                {badge.title}
              </h3>
              <p className="text-balance-thai text-xs text-text-secondary">
                {badge.desc} (+{toThaiDigits(badge.rewardPoint)} แต้มสติ)
              </p>

              <div className="pt-1.5">
                <Link
                  href="/achievements"
                  onClick={() => dismissAchievementToast(badge.id)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-gold-accent hover:underline"
                >
                  ดูป้ายความสำเร็จทั้งหมด
                  <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <button
              type="button"
              onClick={() => dismissAchievementToast(badge.id)}
              className="rounded-lg p-1 text-text-muted transition-colors hover:bg-bg-subtle hover:text-text-primary"
              aria-label="ปิดการแจ้งเตือน"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
