"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarCheck2,
  Crown,
  Flame,
  Gauge,
  ShoppingBag,
  Sparkles,
  Trophy,
  UserCheck,
} from "lucide-react";
import { CHANTS } from "@/data/chants";
import { useApp } from "@/context/AppContext";
import { toThaiDigits } from "@/lib/thai-digits";
import { DifficultyBadge } from "@/components/DifficultyBadge";
import { ACHIEVEMENT_BADGES } from "@/lib/achievements";
import { DHARMA_SHOP_ITEMS } from "@/data/dharma-shop";
import { SacredFrameCornerOrnaments } from "@/components/SacredOrnaments";
import { RelicAltarStrip } from "@/components/RelicAltarStrip";

export default function ProgressPage() {
  const { progress, wallet, profile, isItemEquipped, mounted } = useApp();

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
  const previewBadges = useMemo(() => {
    const unlocked = badgeStatuses.filter((b) => b.unlocked).slice(-3).reverse();
    const upcoming = badgeStatuses.filter((b) => !b.unlocked).slice(0, 3);
    return [...unlocked, ...upcoming].slice(0, 3);
  }, [badgeStatuses]);

  const activeTitle = mounted
    ? DHARMA_SHOP_ITEMS.find(
        (i) => i.exclusiveGroup === "title" && isItemEquipped(i.id)
      )?.titleText
    : undefined;
  const hasSacredFrame = mounted && isItemEquipped("frame-sacred-mandala");

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-text-primary sm:text-3xl">
            สถิติและความคืบหน้า
          </h1>
          <p className="text-balance-thai text-sm text-text-secondary">
            ติดตามความสม่ำเสมอ ความเร็วในการพิมพ์ รอบประคำ และแต้มสติของคุณ (บันทึกไว้ในเครื่องอัตโนมัติ)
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
              <CalendarCheck2 className="h-3.5 w-3.5 text-gold-accent" />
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
            ฝึกต่อเนื่อง (วัน)
          </label>
          <div className="mt-2 font-label text-3xl font-bold text-gold-accent">
            {toThaiDigits(mounted ? progress.streakDays : 0)}
          </div>
        </div>

        <div className="card-surface p-5">
          <label className="flex items-center gap-1.5 text-xs text-text-muted">
            <BookOpen className="h-4 w-4 text-gold-accent" />
            บทที่ฝึกแล้ว
          </label>
          <div className="mt-2 font-label text-3xl font-bold text-text-primary">
            {toThaiDigits(mounted ? completedCount : 0)}/
            {toThaiDigits(CHANTS.length)}
          </div>
        </div>

        <div className="card-surface p-5">
          <label className="flex items-center gap-1.5 text-xs text-text-muted">
            <Gauge className="h-4 w-4 text-gold-accent" />
            ความเร็วสูงสุด (คำ/นาที)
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

      {/* Clean Compact Achievements Card (Full list separated to /achievements) */}
      <section className="card-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-gold-accent/40 bg-gold-soft text-gold-accent">
              <Trophy className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-text-primary sm:text-lg">
                ความสำเร็จรวม ({toThaiDigits(unlockedCount)} /{" "}
                {toThaiDigits(ACHIEVEMENT_BADGES.length)} ป้าย)
              </h2>
              <p className="text-xs text-text-secondary">
                รับแล้ว +{toThaiDigits(mounted ? wallet.badgePoints : 0)} แต้มสติจากความสำเร็จรวม
              </p>
            </div>
          </div>

          <Link
            href="/achievements"
            className="btn-tactile-primary px-4 py-2 text-xs sm:text-sm"
          >
            <Trophy className="h-4 w-4" />
            เปิดดูความสำเร็จรวม ({toThaiDigits(ACHIEVEMENT_BADGES.length)})
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-bg-subtle">
          <div
            className="h-full rounded-full bg-gold-accent transition-all duration-300"
            style={{
              width: `${Math.round((unlockedCount / ACHIEVEMENT_BADGES.length) * 100)}%`,
            }}
          />
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {previewBadges.map((b) => (
            <div
              key={b.id}
              className={`rounded-xl border p-3 text-xs ${
                b.unlocked
                  ? "border-gold-accent/50 bg-gold-soft/55"
                  : "border-border-hairline bg-bg-primary opacity-80"
              }`}
            >
              <div className="flex items-center justify-between gap-2 font-bold">
                <span className="text-gold-accent">
                  {b.unlocked ? "✓ ปลดล็อกแล้ว" : "เป้าหมายถัดไป"}
                </span>
                <span className="text-text-muted">+{toThaiDigits(b.rewardPoint)}</span>
              </div>
              <div className="mt-1 font-bold text-text-primary">{b.title}</div>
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
                <th className="px-4 py-3 font-label">คำ/นาที สูงสุด</th>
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
                        ? `${toThaiDigits(p.bestWpm)} คำ/นาที`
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
