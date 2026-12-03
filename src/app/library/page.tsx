"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { BookOpen, CheckCircle2, Clock, Keyboard, Sparkles } from "lucide-react";
import { CHANTS } from "@/data/chants";
import { ChantCategory } from "@/types/chant";
import { useApp } from "@/context/AppContext";

const CATEGORY_LABELS: Record<"all" | ChantCategory, string> = {
  all: "ทั้งหมด",
  beginner: "บทเริ่มต้น",
  "tri-ratana": "ไตรรัตนคุณ & ชัยมงคล",
  ceremony: "พิธีสงฆ์ (สวดตามพระ)",
  katha: "พระคาถา & ยันต์เกราะเพชร",
  metta: "แผ่เมตตา",
};

export default function LibraryPage() {
  const { settings, progress, mounted } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<"all" | ChantCategory>("all");

  const filteredChants = useMemo(() => {
    if (selectedCategory === "all") return CHANTS;
    return CHANTS.filter((c) => c.category === selectedCategory);
  }, [selectedCategory]);

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-text-primary sm:text-3xl">
          คลังบทสวดมนต์ ({CHANTS.length} บท)
        </h1>
        <p className="text-sm text-text-secondary">
          เลือกหมวดหมู่ที่ต้องการฝึก — รองรับทั้ง{" "}
          <span className="font-bold text-gold-accent">
            {settings.scriptMode === "pali" ? "บาลีมีพินทุ" : "คำอ่านไทย"}
          </span>{" "}
          และคำแปล ๑ คำต่อ ๑ แปล
        </p>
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
              className={`rounded-xl border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                active
                  ? "border-gold-accent bg-gold-soft text-gold-accent"
                  : "border-border-hairline bg-bg-surface text-text-secondary hover:border-border-strong hover:text-text-primary"
              }`}
            >
              {CATEGORY_LABELS[cat]}
            </button>
          );
        })}
      </div>

      {/* Chant Cards */}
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
              className="flex flex-col justify-between rounded-2xl border border-border-hairline bg-bg-surface p-5 transition-colors hover:border-gold-accent/40"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-md border border-border-hairline bg-bg-primary px-2 py-0.5 text-[11px] font-bold text-text-muted">
                    {CATEGORY_LABELS[chant.category]} • {chant.difficulty}
                  </span>
                  {isCompleted && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-status-correct">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      ฝึกแล้ว
                    </span>
                  )}
                </div>

                <h2 className="mt-3 text-lg font-bold text-text-primary">
                  {chant.title}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                  {chant.subtitle}
                </p>

                <div className="mt-4 rounded-xl border border-border-hairline bg-bg-primary px-3.5 py-2.5 font-[family-name:var(--font-thasadith)] text-sm font-bold text-text-primary">
                  {preview}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border-hairline pt-4">
                <div className="flex items-center gap-3 text-xs text-text-muted">
                  <span className="inline-flex items-center gap-1 font-bold">
                    <Clock className="h-3.5 w-3.5" />
                    {chant.estimatedMinutes} นาที
                  </span>
                  {chantProg && chantProg.bestWpm > 0 && (
                    <span className="font-[family-name:var(--font-google-sans)] font-bold text-gold-accent">
                      Best: {chantProg.bestWpm} WPM
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <Link
                    href={`/practice/${chant.slug}?mode=words`}
                    className="inline-flex items-center gap-1 rounded-lg border border-border-hairline bg-bg-primary px-2.5 py-1.5 text-xs font-bold text-text-secondary transition-colors hover:border-gold-accent/50 hover:text-text-primary"
                    title="แปลคำต่อคำ"
                  >
                    <BookOpen className="h-3.5 w-3.5 text-gold-accent" />
                    ศัพท์
                  </Link>
                  <Link
                    href={`/practice/${chant.slug}?mode=memorize`}
                    className="inline-flex items-center gap-1 rounded-lg border border-border-hairline bg-bg-primary px-2.5 py-1.5 text-xs font-bold text-text-primary transition-colors hover:border-gold-accent/50"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-gold-accent" />
                    ท่องจำ
                  </Link>
                  <Link
                    href={`/practice/${chant.slug}?mode=typing`}
                    className="inline-flex items-center gap-1 rounded-lg bg-gold-accent px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-gold-hover dark:text-[#141210]"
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
    </div>
  );
}
