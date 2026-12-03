"use client";

import React from "react";
import Link from "next/link";
import { Award, CheckCircle2, Flame, Keyboard, Sparkles } from "lucide-react";
import { CHANTS } from "@/data/chants";
import { useApp } from "@/context/AppContext";
import { toThaiDigits } from "@/lib/thai-digits";
import { DifficultyBadge } from "@/components/DifficultyBadge";

export default function ProgressPage() {
  const { progress, mounted } = useApp();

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

  const badges = [
    {
      id: "first-step",
      title: "ผู้เริ่มต้นแห่งสติ",
      desc: "ฝึกพิมพ์หรือท่องจำจบอย่างน้อย ๑ บท",
      unlocked: mounted && completedCount >= 1,
    },
    {
      id: "ceremony-ready",
      title: "พร้อมร่วมพิธีสงฆ์",
      desc: "ฝึกบทสวด\u200Bตาม\u200Bพระครบอย่างน้อย ๓ บท",
      unlocked:
        mounted &&
        [
          "arathana-sila",
          "arathana-dhamma",
          "arathana-paritta",
          "sanghadana",
          "kruat-nam",
        ].filter(
          (slug) =>
            (progress.chants[slug]?.completedTyping ?? 0) > 0 ||
            (progress.chants[slug]?.completedMemorize ?? 0) > 0
        ).length >= 3,
    },
    {
      id: "streak-3",
      title: "ความเพียรต่อเนื่อง ๓ วัน",
      desc: "เข้ามาฝึกสวดต่อเนื่อง ๓ วันติดกัน",
      unlocked: mounted && progress.streakDays >= 3,
    },
    {
      id: "master-5",
      title: "ผู้ทรงจำบทสวด",
      desc: "ฝึกบทสวดครบ ๕ บทขึ้นไป",
      unlocked: mounted && completedCount >= 5,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-text-primary sm:text-3xl">
          สถิติและความคืบหน้า
        </h1>
        <p className="text-sm text-text-secondary">
          ติดตามความสม่ำเสมอ ความเร็วในการพิมพ์ และป้ายความสำเร็จของคุณ (บันทึกไว้ในเครื่องอัตโนมัติ)
        </p>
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
            รอบฝึกทั้งหมด
          </label>
          <div className="mt-2 font-label text-3xl font-bold text-text-primary">
            {toThaiDigits(mounted ? totalTyping + totalMemorize : 0)}
          </div>
        </div>
      </div>

      {/* Badges */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-base font-bold text-text-primary">
          <Award className="h-4 w-4 text-gold-accent" />
          <h2>ป้ายความสำเร็จ (Quests)</h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {badges.map((b) => (
            <div
              key={b.id}
              className={`rounded-2xl border p-5 transition-colors ${
                b.unlocked
                  ? "border-gold-accent/50 bg-gold-soft"
                  : "border-border-hairline bg-bg-surface opacity-75"
              }`}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-text-primary">
                  {b.title}
                </h3>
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
              <p className="mt-1 text-xs text-text-secondary">{b.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Per-Chant Table */}
      <section className="space-y-4">
        <h2 className="text-base font-bold text-text-primary">
          รายละเอียดรายบทสวด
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
