"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, RotateCcw, Sparkles } from "lucide-react";
import { Chant, PracticeMode } from "@/types/chant";
import { getNextChant } from "@/data/chants";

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
  const nextChant = getNextChant(chant.slug);

  const topMistakes = mistypedChars
    ? Object.entries(mistypedChars)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4)
    : [];

  return (
    <div className="rounded-2xl border border-gold-accent/40 bg-bg-surface p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-hairline pb-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold-soft text-gold-accent">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-lg font-bold text-text-primary">
              {mode === "typing"
                ? "ฝึกพิมพ์จบบทเรียบร้อยแล้ว"
                : "ฝึกท่องจำจบบทเรียบร้อยแล้ว"}
            </h3>
            <p className="text-xs text-text-muted">{chant.title}</p>
          </div>
        </div>
      </div>

      {/* Typing Stats */}
      {mode === "typing" && (
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-border-hairline bg-bg-primary p-3.5">
            <div className="text-xs text-text-muted">ความเร็ว (WPM)</div>
            <div className="mt-1 font-[family-name:var(--font-google-sans)] text-2xl font-bold text-gold-accent">
              {wpm ?? 0}
            </div>
          </div>
          <div className="rounded-xl border border-border-hairline bg-bg-primary p-3.5">
            <div className="text-xs text-text-muted">ความแม่นยำ</div>
            <div className="mt-1 font-[family-name:var(--font-google-sans)] text-2xl font-bold text-text-primary">
              {accuracy ?? 100}%
            </div>
          </div>
          <div className="col-span-2 rounded-xl border border-border-hairline bg-bg-primary p-3.5 sm:col-span-1">
            <div className="text-xs text-text-muted">เวลาที่ใช้</div>
            <div className="mt-1 font-[family-name:var(--font-google-sans)] text-2xl font-bold text-text-primary">
              {elapsedSeconds ?? 0}s
            </div>
          </div>
        </div>
      )}

      {/* Top Mistyped Characters */}
      {topMistakes.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-text-muted">ตัวอักษรที่ควรฝึกเพิ่ม:</span>
          {topMistakes.map(([ch, count]) => (
            <span
              key={ch}
              className="rounded-md border border-border-hairline bg-bg-subtle px-2 py-0.5 font-medium text-text-primary"
            >
              {ch === " " ? "Space" : ch} ({count} ครั้ง)
            </span>
          ))}
        </div>
      )}

      {/* Dharma Bite Commentary */}
      <div className="mt-6 rounded-xl border border-border-hairline bg-bg-primary p-5">
        <div className="mb-3 flex items-center gap-2 text-xs font-semibold tracking-wide text-gold-accent">
          <BookOpen className="h-3.5 w-3.5" />
          <span>เกร็ดความรู้และแก่นธรรม (Dharma Bite)</span>
        </div>
        <div className="space-y-2.5 text-sm leading-relaxed text-text-secondary">
          <p>
            <strong className="text-text-primary">ที่มา:</strong>{" "}
            {chant.dharmaBite.origin}
          </p>
          <p>
            <strong className="text-text-primary">แก่นธรรม:</strong>{" "}
            {chant.dharmaBite.essence}
          </p>
          <p className="border-l-2 border-gold-accent pl-3 italic text-text-primary">
            “{chant.dharmaBite.keyTakeaway}”
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onRestart}
          className="inline-flex items-center gap-2 rounded-xl border border-border-hairline bg-bg-primary px-4 py-2.5 text-sm font-medium text-text-primary transition-colors hover:border-gold-accent/50"
        >
          <RotateCcw className="h-4 w-4" />
          ฝึกบทนี้อีกครั้ง
        </button>

        <Link
          href={`/practice/${nextChant.slug}`}
          className="inline-flex items-center gap-2 rounded-xl bg-gold-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-gold-hover dark:text-[#141210]"
        >
          บทถัดไป: {nextChant.paliTitle}
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
