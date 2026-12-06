"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Award, CheckCircle2, Crown, Flame, HelpCircle, Keyboard, ShoppingBag, Sparkles, UserCheck } from "lucide-react";
import { CHANTS } from "@/data/chants";
import { useApp } from "@/context/AppContext";
import { toThaiDigits } from "@/lib/thai-digits";
import { DifficultyBadge } from "@/components/DifficultyBadge";
import { ACHIEVEMENT_BADGES, AchievementBadge } from "@/lib/achievements";
import { DHARMA_SHOP_ITEMS } from "@/data/dharma-shop";
import { SacredFrameCornerOrnaments } from "@/components/SacredOrnaments";
import { RelicAltarStrip } from "@/components/RelicAltarStrip";

const BADGE_CATEGORIES: ("ทั้งหมด" | AchievementBadge["category"])[] = [
  "ทั้งหมด",
  "เริ่มต้น",
  "สม่ำเสมอ",
  "คลังบทสวด",
  "ทักษะ",
];

export default function ProgressPage() {
  const { progress, wallet, profile, isItemEquipped, mounted } = useApp();
  const [badgeCategory, setBadgeCategory] = useState<
    "ทั้งหมด" | AchievementBadge["category"]
  >("ทั้งหมด");

  const entries = Object.entries(progress.chants);
  const completedCount = entries.filter(
    ([, p]) => p.completedTyping > 0 || p.completedMemorize > 0
  ).length;

  const totalTyping = entries.reduce((sum, [, p]) => sum + p.completedTyping, 0);
  const totalMemorize = entries.reduce(
    (sum, [, p]) => sum + p.completedMemorize,
    0
  );
  const bestWpmOverall = entries.reduce(
    (max, [, p]) => Math.max(max, p.bestWpm),
    0
  );

  const badgeStatuses = useMemo(() => {
    return ACHIEVEMENT_BADGES.map((badge) => ({
      ...badge,
      unlocked: mounted && badge.checkUnlocked(progress),
    }));
  }, [progress, mounted]);

  const unlockedCount = badgeStatuses.filter((b) => b.unlocked).length;
  const activeTitle = mounted
    ? DHARMA_SHOP_ITEMS.find(
        (i) => i.exclusiveGroup === "title" && isItemEquipped(i.id)
      )?.titleText
    : undefined;
  const hasSacredFrame = mounted && isItemEquipped("frame-sacred-mandala");

  const filteredBadges =
    badgeCategory === "ทั้งหมด"
      ? badgeStatuses
      : badgeStatuses.filter((b) => b.category === badgeCategory);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-text-primary sm:text-3xl">
            สถิติและความคืบหน้า
          </h1>
          <p className="text-balance-thai text-sm text-text-secondary">
            ติดตามความสม่ำเสมอ ความเร็วในการพิมพ์ แต้มสติ และป้ายความสำเร็จของคุณ (บันทึกไว้ในเครื่องอัตโนมัติ)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {mounted && profile && (
            <div
              className={`relative flex items-center gap-3 overflow-hidden rounded-2xl border px-4 py-2.5 ${
                hasSacredFrame
                  ? "border-2 border-gold-accent bg-gradient-to-br from-bg-surface to-gold-soft/75 ring-2 ring-gold-accent/30 shadow-md"
                  : "border-gold-accent/40 bg-gold-soft"
              }`}
            >
              {hasSacredFrame && <SacredFrameCornerOrnaments compact />}
              <UserCheck className="relative z-10 h-5 w-5 text-gold-accent" />
              <div className="relative z-10 text-xs">
                <div className="font-bold text-text-primary">
                  คุณ{profile.firstName} {profile.lastName}
                </div>
                {activeTitle && (
                  <div className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-bold text-gold-accent">
                    <Crown className="h-3 w-3" />
                    {activeTitle}
                  </div>
                )}
                <div>
                  <Link
                    href="/welcome"
                    className="font-bold text-gold-accent hover:underline"
                  >
                    เปลี่ยนชื่อ–นามสกุล
                  </Link>
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center gap-2">
            <Link href="/activities" className="btn-tactile-secondary px-3 py-2 text-xs">
              <HelpCircle className="h-3.5 w-3.5 text-gold-accent" />
              กิจกรรม
            </Link>
            <Link href="/shop" className="btn-tactile-primary px-3 py-2 text-xs">
              <ShoppingBag className="h-3.5 w-3.5" />
              ร้านค้าธรรมะ
            </Link>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="card-surface p-5">
          <label className="flex items-center gap-1.5 text-xs text-text-muted">
            <Flame className="h-4 w-4 text-gold-accent" />
            วันต่อเนื่อง (Streak)
          </label>
          <div className="mt-2 font-label text-3xl font-bold text-gold-accent">
            {toThaiDigits(mounted ? progress.streakDays : 0)}
          </div>
        </div>

        <div className="card-surface p-5">
          <label className="flex items-center gap-1.5 text-xs text-text-muted">
            <CheckCircle2 className="h-4 w-4 text-gold-accent" />
            บทที่ฝึกแล้ว
          </label>
          <div className="mt-2 font-label text-3xl font-bold text-text-primary">
            {toThaiDigits(mounted ? completedCount : 0)}/
            {toThaiDigits(CHANTS.length)}
          </div>
        </div>

        <div className="card-surface p-5">
          <label className="flex items-center gap-1.5 text-xs text-text-muted">
            <Keyboard className="h-4 w-4 text-gold-accent" />
            ความเร็วสูงสุด (WPM)
          </label>
          <div className="mt-2 font-label text-3xl font-bold text-text-primary">
            {toThaiDigits(mounted ? bestWpmOverall : 0)}
          </div>
        </div>

        <div className="card-surface p-5">
          <label className="flex items-center gap-1.5 text-xs text-text-muted">
            <Sparkles className="h-4 w-4 text-gold-accent" />
            แต้มสติคงเหลือ • รอบฝึก
          </label>
          <div className="mt-2 flex items-baseline gap-2 font-label text-2xl font-bold text-gold-accent sm:text-3xl">
            <span>{toThaiDigits(mounted ? wallet.availablePoints : 0)}</span>
            <span className="text-xs text-text-muted">
              ({toThaiDigits(mounted ? totalTyping + totalMemorize : 0)} รอบ)
            </span>
          </div>
        </div>
      </div>

      {/* Cumulative Relic Offerings */}
      <RelicAltarStrip compact showShopLink />

      {/* Badges */}
      <section id="badges" className="space-y-4 scroll-mt-20">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-base font-bold text-text-primary">
            <Award className="h-5 w-5 text-gold-accent" />
            <h2>
              ป้ายความสำเร็จ (ปลดล็อกแล้ว {toThaiDigits(unlockedCount)} /{" "}
              {toThaiDigits(badgeStatuses.length)})
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {BADGE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setBadgeCategory(cat)}
                className={`btn-tactile-secondary px-3 py-1 text-xs ${
                  badgeCategory === cat ? "btn-tactile-active" : ""
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredBadges.map((b) => (
            <div
              key={b.id}
              className={`flex flex-col justify-between rounded-2xl border p-5 transition-colors ${
                b.unlocked
                  ? "border-gold-accent/55 bg-gold-soft"
                  : "border-border-hairline bg-bg-surface opacity-75"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-bg-primary px-2 py-0.5 text-[11px] font-bold text-text-muted">
                    {b.category}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-label text-[11px] ${
                      b.unlocked
                        ? "bg-gold-accent text-white dark:text-[#141210]"
                        : "bg-bg-subtle text-text-muted"
                    }`}
                  >
                    {b.unlocked ? "ปลดล็อกแล้ว" : "ยังไม่ปลดล็อก"}
                  </span>
                </div>

                <h3 className="mt-2.5 text-base font-bold text-text-primary">
                  {b.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-text-secondary text-balance-thai">
                  {b.desc}
                </p>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-border-hairline/60 pt-2.5 text-[11px] font-bold">
                <span className="text-gold-accent">
                  รางวัล +{toThaiDigits(b.rewardPoint)} แต้มสติ
                </span>
                <span className="text-text-muted">
                  {b.unlocked ? "ได้รับแล้ว" : "รอปลดล็อก"}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Per-Chant Table */}
      <section className="space-y-4">
        <h2 className="text-base font-bold text-text-primary">
          รายละเอียดรายบทสวด ({toThaiDigits(CHANTS.length)} บท)
        </h2>
        <div className="card-surface overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border-hairline bg-bg-primary text-xs text-text-muted">
              <tr>
                <th className="px-4 py-3 font-label">บทสวด</th>
                <th className="px-4 py-3 font-label">ระดับ</th>
                <th className="px-4 py-3 font-label">ฝึกพิมพ์</th>
                <th className="px-4 py-3 font-label">ฝึกท่องจำ</th>
                <th className="px-4 py-3 font-label">WPM สูงสุด</th>
                <th className="px-4 py-3 font-label">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-hairline">
              {CHANTS.map((c) => {
                const p = mounted ? progress.chants[c.slug] : undefined;
                return (
                  <tr key={c.slug} className="hover:bg-bg-primary/60">
                    <td className="px-4 py-3 font-label text-text-primary">
                      {c.title}
                    </td>
                    <td className="px-4 py-3">
                      <DifficultyBadge
                        difficulty={c.difficulty}
                        rating={c.rating}
                        compact
                      />
                    </td>
                    <td className="px-4 py-3 text-text-secondary">
                      {toThaiDigits(p?.completedTyping ?? 0)} รอบ
                    </td>
                    <td className="px-4 py-3 text-text-secondary">
                      {toThaiDigits(p?.completedMemorize ?? 0)} รอบ
                    </td>
                    <td className="px-4 py-3 font-label text-gold-accent">
                      {p && p.bestWpm > 0
                        ? `${toThaiDigits(p.bestWpm)} WPM`
                        : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/practice/${c.slug}`}
                        className="btn-tactile-secondary px-3 py-1 text-xs"
                      >
                        เข้าฝึก →
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
