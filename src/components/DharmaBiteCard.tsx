"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, RotateCcw, Sparkles } from "lucide-react";
import { Chant, PracticeMode } from "@/types/chant";
import { getNextChant } from "@/data/chants";
import { toThaiDigits } from "@/lib/thai-digits";
import { useApp } from "@/context/AppContext";

interface DharmaBiteCardProps {
  chant: Chant;
  mode: PracticeMode;
  wpm?: number;
  accuracy?: number;
  elapsedSeconds?: number;
  mistypedChars?: Record<string, number>;
  onRestart: () => void;
}

export function DharmaBiteCard({
  chant,
  mode,
  wpm,
  accuracy,
  elapsedSeconds,
  mistypedChars,
  onRestart,
}: DharmaBiteCardProps) {
  const { relicBonuses, mounted } = useApp();
  const nextChant = getNextChant(chant.slug);
  const basePts = mode === "typing" ? 10 : 8;
  const relicBonus = mounted ? relicBonuses.practiceBonusPoints : 0;

  const topMistakes = mistypedChars
    ? Object.entries(mistypedChars)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4)
    : [];

  return (
    <div className="card-surface border-gold-accent/45 p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-hairline pb-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-soft text-gold-accent">
            <Sparkles className="h-5 w-5" />
          </span>
          <div>
            <div className="mb-1 flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-status-correct/40 bg-status-correct/10 px-2.5 py-0.5 text-[11px] font-bold text-status-correct">
                ✓ พิมพ์/ฝึกเสร็จสมบูรณ์ — บันทึกสถิติเรียบร้อยแล้ว
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-gold-accent/40 bg-gold-soft px-2.5 py-0.5 text-[11px] font-bold text-gold-accent">
                +{toThaiDigits(basePts + relicBonus)} แต้มสติ
                {relicBonus > 0 ? ` (รวมโบนัสของสะสม +${toThaiDigits(relicBonus)})` : ""}
              </span>
            </div>
            <h3 className="text-balance-thai text-xl font-bold text-text-primary">
              {mode === "typing"
                ? "ฝึกพิมพ์เสร็จเรียบร้อยแล้ว"
                : "ฝึกท่องจำจบบทเรียบร้อยแล้ว"}
            </h3>
            <p className="text-balance-thai text-xs text-text-muted">{chant.title}</p>
          </div>
        </div>
      </div>

      {/* Typing Stats in Thai Numerals */}
      {mode === "typing" && (
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-border-hairline bg-bg-primary p-3.5">
            <label className="text-xs text-text-muted">ความเร็ว (WPM)</label>
            <div className="mt-1 font-label text-2xl font-bold text-gold-accent">
              {toThaiDigits(wpm ?? 0)}
            </div>
          </div>
          <div className="rounded-xl border border-border-hairline bg-bg-primary p-3.5">
            <label className="text-xs text-text-muted">ความแม่นยำ</label>
            <div className="mt-1 font-label text-2xl font-bold text-text-primary">
              {toThaiDigits(accuracy ?? 100)}%
            </div>
          </div>
          <div className="col-span-2 rounded-xl border border-border-hairline bg-bg-primary p-3.5 sm:col-span-1">
            <label className="text-xs text-text-muted">เวลาที่ใช้</label>
            <div className="mt-1 font-label text-2xl font-bold text-text-primary">
              {toThaiDigits(elapsedSeconds ?? 0)} วินาที
            </div>
          </div>
        </div>
      )}

      {/* Top Mistyped Characters */}
      {topMistakes.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <label className="text-text-muted">ตัวอักษรที่ควรฝึกเพิ่ม:</label>
          {topMistakes.map(([ch, count]) => (
            <span
              key={ch}
              className="rounded-lg border border-border-hairline bg-bg-subtle px-2.5 py-1 font-bold text-text-primary"
            >
              {ch === " " ? "Space" : ch} ({toThaiDigits(count)} ครั้ง)
            </span>
          ))}
        </div>
      )}

      {/* Dharma Bite Commentary */}
      <div className="mt-6 rounded-xl border border-border-hairline bg-bg-primary p-5">
        <div className="mb-3 flex items-center gap-2 font-label text-xs text-gold-accent">
          <BookOpen className="h-3.5 w-3.5" />
          <span>เกร็ดความรู้และแก่นธรรม (Dharma Bite)</span>
        </div>
        <div className="space-y-2.5 text-sm leading-relaxed text-text-secondary">
          <p className="text-balance-thai">
            <strong className="font-label text-text-primary">สวดเพื่อ:</strong>{" "}
            {chant.purpose}
          </p>
          <p className="text-balance-thai">
            <strong className="font-label text-text-primary">ที่มา:</strong>{" "}
            {chant.dharmaBite.origin}
          </p>
          <p className="text-balance-thai">
            <strong className="font-label text-text-primary">แก่นธรรม:</strong>{" "}
            {chant.dharmaBite.essence}
          </p>
          <p className="text-balance-thai border-l-2 border-gold-accent pl-3 text-text-primary">
            “{chant.dharmaBite.keyTakeaway}”
          </p>
        </div>
      </div>

      {/* Tactile Actions */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onRestart}
          className="btn-tactile-secondary px-4 py-2.5 text-sm"
        >
          <RotateCcw className="h-4 w-4" />
          ฝึกบทนี้อีกครั้ง
        </button>

        <Link
          href={`/practice/${nextChant.slug}`}
          className="btn-tactile-primary px-5 py-2.5 text-sm"
        >
          บทถัดไป: {nextChant.paliTitle}
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
