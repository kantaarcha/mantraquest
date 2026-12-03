"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Keyboard,
  LayoutGrid,
  List,
  Sparkles,
} from "lucide-react";
import { CHANTS } from "@/data/chants";
import { ChantCategory, LayoutViewMode } from "@/types/chant";
import { useApp } from "@/context/AppContext";
import { DifficultyBadge } from "@/components/DifficultyBadge";
import { toThaiDigits } from "@/lib/thai-digits";

const CATEGORY_LABELS: Record<"all" | ChantCategory, string> = {
  all: "ทั้งหมด",
  beginner: "บทเริ่มต้น",
  "tri-ratana": "ไตรรัตนคุณ & ชัยมงคล",
  ceremony: "พิธีสงฆ์ (สวด\u200Bตาม\u200Bพระ)",
  katha: "พระคาถา & ยันต์เกราะเพชร",
  metta: "แผ่เมตตา",
};

export default function LibraryPage() {
  const { settings, progress, mounted } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<"all" | ChantCategory>("all");
  const [viewMode, setViewMode] = useState<LayoutViewMode>("card");

  const filteredChants = useMemo(() => {
    if (selectedCategory === "all") return CHANTS;
    return CHANTS.filter((c) => c.category === selectedCategory);
  }, [selectedCategory]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-balance-thai text-2xl font-bold text-text-primary sm:text-3xl">
            คลังบทสวดมนต์ ({toThaiDigits(CHANTS.length)} บท)
          </h1>
          <p className="text-balance-thai max-w-2xl text-sm text-text-secondary">
            เลือกหมวดหมู่ที่ต้องการฝึก — แสดงครบทั้งความยาก ๕ ดาว จุดประสงค์ของการสวด และคำแปลทีละคำ
          </p>
        </div>

        {/* Card vs Row View Switch */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setViewMode("card")}
            className={`btn-tactile-secondary px-3 py-1.5 text-xs ${
              viewMode === "card" ? "btn-tactile-active" : ""
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            แบบการ์ด
          </button>
          <button
            type="button"
            onClick={() => setViewMode("row")}
            className={`btn-tactile-secondary px-3 py-1.5 text-xs ${
              viewMode === "row" ? "btn-tactile-active" : ""
            }`}
          >
            <List className="h-3.5 w-3.5" />
            แบบแถว
          </button>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {(Object.keys(CATEGORY_LABELS) as ("all" | ChantCategory)[]).map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`btn-tactile-secondary px-3.5 py-2 text-xs ${
                active ? "btn-tactile-active" : ""
              }`}
            >
              {CATEGORY_LABELS[cat]}
            </button>
          );
        })}
      </div>

      {/* Row List View vs Card Grid View */}
      {viewMode === "row" ? (
        <div className="space-y-2.5">
          {filteredChants.map((chant) => {
            const chantProg = mounted ? progress.chants[chant.slug] : undefined;
            const isCompleted =
              (chantProg?.completedTyping ?? 0) > 0 ||
              (chantProg?.completedMemorize ?? 0) > 0;

            return (
              <div
                key={chant.slug}
                className="card-surface flex flex-col justify-between gap-3 p-4 transition-colors hover:border-gold-accent/45 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-balance-thai text-base font-bold text-text-primary">
                      {chant.title}
                    </h2>
                    <DifficultyBadge
                      difficulty={chant.difficulty}
                      rating={chant.rating}
                      compact
                    />
                    {chant.speakerRole && (
                      <span className="rounded-md border border-gold-accent/30 bg-gold-accent/10 px-2 py-0.5 text-[11px] font-bold text-gold-accent">
                        {chant.speakerRole}
                      </span>
                    )}
                    {isCompleted && (
                      <span className="inline-flex items-center gap-1 font-label text-xs text-status-correct">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        ฝึกแล้ว
                      </span>
                    )}
                  </div>
                  <p className="text-balance-thai text-xs text-text-secondary">
                    <strong className="font-label text-gold-accent">สวดเพื่อ: </strong>
                    {chant.purpose}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <Link
                    href={`/practice/${chant.slug}?mode=words`}
                    className="btn-tactile-secondary px-2.5 py-1.5 text-xs"
                  >
                    ศัพท์
                  </Link>
                  <Link
                    href={`/practice/${chant.slug}?mode=memorize`}
                    className="btn-tactile-secondary px-2.5 py-1.5 text-xs"
                  >
                    ท่องจำ
                  </Link>
                  <Link
                    href={`/practice/${chant.slug}?mode=typing`}
                    className="btn-tactile-primary px-3 py-1.5 text-xs"
                  >
                    ฝึกพิมพ์
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {filteredChants.map((chant) => {
            const chantProg = mounted ? progress.chants[chant.slug] : undefined;
            const isCompleted =
              (chantProg?.completedTyping ?? 0) > 0 ||
              (chantProg?.completedMemorize ?? 0) > 0;
            const preview =
              settings.scriptMode === "pali"
                ? chant.lines[0].pali
                : chant.lines[0].thai;

            return (
              <div
                key={chant.slug}
                className="card-surface flex flex-col justify-between p-5 transition-colors hover:border-gold-accent/45"
              >
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-md border border-border-hairline bg-bg-primary px-2 py-0.5 font-label text-[11px] text-text-muted">
                        {CATEGORY_LABELS[chant.category]}
                      </span>
                      <DifficultyBadge
                        difficulty={chant.difficulty}
                        rating={chant.rating}
                      />
                      {chant.speakerRole && (
                        <span className="rounded-md border border-gold-accent/30 bg-gold-accent/10 px-2 py-0.5 text-[11px] font-bold text-gold-accent">
                          {chant.speakerRole}
                        </span>
                      )}
                    </div>
                    {isCompleted && (
                      <span className="inline-flex items-center gap-1 font-label text-xs text-status-correct">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        ฝึกแล้ว
                      </span>
                    )}
                  </div>

                  <h2 className="text-balance-thai mt-3 text-lg font-bold text-text-primary">
                    {chant.title}
                  </h2>
                  <p className="text-balance-thai mt-1 text-xs leading-relaxed text-text-secondary">
                    <strong className="font-label text-gold-accent">
                      สวดเพื่อ:{" "}
                    </strong>
                    {chant.purpose}
                  </p>

                  <div className="text-balance-thai mt-3.5 rounded-xl border border-border-hairline bg-bg-primary px-3.5 py-2.5 font-[family-name:var(--font-thasadith)] text-sm font-bold text-text-primary">
                    {preview}
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border-hairline pt-4">
                  <div className="flex items-center gap-3 text-xs text-text-muted">
                    <span className="inline-flex items-center gap-1 font-label">
                      <Clock className="h-3.5 w-3.5" />
                      {toThaiDigits(chant.estimatedMinutes)} นาที (
                      {toThaiDigits(chant.lines.length)} บรรทัด)
                    </span>
                    {chantProg && chantProg.bestWpm > 0 && (
                      <span className="font-label text-gold-accent">
                        สูงสุด: {toThaiDigits(chantProg.bestWpm)} WPM
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <Link
                      href={`/practice/${chant.slug}?mode=words`}
                      className="btn-tactile-secondary px-2.5 py-1.5 text-xs"
                      title="แปลคำต่อคำ"
                    >
                      <BookOpen className="h-3.5 w-3.5 text-gold-accent" />
                      ศัพท์
                    </Link>
                    <Link
                      href={`/practice/${chant.slug}?mode=memorize`}
                      className="btn-tactile-secondary px-2.5 py-1.5 text-xs"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-gold-accent" />
                      ท่องจำ
                    </Link>
                    <Link
                      href={`/practice/${chant.slug}?mode=typing`}
                      className="btn-tactile-primary px-3 py-1.5 text-xs"
                    >
                      <Keyboard className="h-3.5 w-3.5" />
                      ฝึกพิมพ์
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
