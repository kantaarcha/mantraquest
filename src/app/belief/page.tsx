"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Keyboard,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { CHANTS } from "@/data/chants";
import { useApp } from "@/context/AppContext";
import { DifficultyBadge } from "@/components/DifficultyBadge";
import { toThaiDigits } from "@/lib/thai-digits";

const BELIEF_SLUGS_RELATED = new Set([
  "phaya-nak-naga",
  "luang-por-samret-saksit",
  "khandha-paritta",
  "pongkan-phai-10-thit",
  "mongkol-chakkawan-8-thit",
  "itipiso-noppakhro",
  "thao-wessuwan",
  "yant-krophet",
]);

export default function BeliefPage() {
  const { settings, progress, mounted } = useApp();
  const [query, setQuery] = useState("");

  const beliefChants = useMemo(() => {
    const base = CHANTS.filter(
      (c) => c.category === "belief" || BELIEF_SLUGS_RELATED.has(c.slug)
    );
    const q = query.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.paliTitle.toLowerCase().includes(q) ||
        c.purpose.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q) ||
        c.lines.some(
          (l) =>
            l.thai.toLowerCase().includes(q) ||
            l.pali.toLowerCase().includes(q)
        )
    );
  }, [query]);

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-gold-accent/40 bg-gold-soft px-3 py-1 font-label text-xs text-gold-accent">
          <Sparkles className="h-3.5 w-3.5" />
          <span>หมวดศรัทธาและประเพณีไทย</span>
        </div>
        <h1 className="text-balance-thai text-2xl font-bold text-text-primary sm:text-3xl">
          บทสวดตามความเชื่อ ({toThaiDigits(beliefChants.length)} บท)
        </h1>
        <p className="text-balance-thai max-w-2xl text-sm leading-relaxed text-text-secondary">
          รวมคาถาบูชาและพระปริตรคุ้มครองตามความเชื่อศรัทธาไทย
          อาทิ <strong className="text-gold-accent">คาถาบูชาพญานาคราช (นะติตัง พญามะ)</strong>,{" "}
          <strong className="text-gold-accent">ขันธปริตร (วิรูปักเขหิ เม เมตตัง)</strong>,{" "}
          <strong className="text-gold-accent">คาถาบูชาหลวงพ่อสำเร็จศักดิ์สิทธิ์</strong>,{" "}
          <strong className="text-gold-accent">ป้องกันภัย ๑๐ ทิศ</strong>,{" "}
          <strong className="text-gold-accent">มงคลจักรวาฬ ๘ ทิศ</strong> และ{" "}
          <strong className="text-gold-accent">อิติปิโส นพเคราะห์</strong>
        </p>
      </div>

      {/* Quick Search */}
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-text-muted" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ค้นหาบทสวดตามความเชื่อ (เช่น พญานาค, วิรูปักเข, นพเคราะห์, ๑๐ ทิศ)..."
          className="w-full rounded-xl border border-border-strong bg-bg-surface py-2.5 pr-9 pl-10 text-sm text-text-primary placeholder:text-text-muted focus:border-gold-accent focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-text-muted hover:text-text-primary"
            aria-label="ล้างคำค้นหา"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {beliefChants.length === 0 ? (
        <div className="card-surface p-8 text-center text-sm text-text-muted">
          ไม่พบบทสวดที่ตรงกับคำค้นหา “{query}”
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {beliefChants.map((chant, idx) => {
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
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-gold-accent/40 bg-gold-soft text-xs font-bold text-gold-accent">
                        {toThaiDigits(idx + 1)}
                      </span>
                      <DifficultyBadge
                        difficulty={chant.difficulty}
                        rating={chant.rating}
                      />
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
                    <strong className="font-label text-gold-accent">สวดเพื่อ: </strong>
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
                  </div>

                  <div className="grid w-full grid-cols-3 gap-1.5 sm:flex sm:w-auto sm:items-center">
                    <Link
                      href={`/practice/${chant.slug}?mode=words`}
                      className="btn-tactile-secondary px-2 py-2 text-xs sm:px-2.5 sm:py-1.5"
                    >
                      <BookOpen className="h-3.5 w-3.5 shrink-0 text-gold-accent" />
                      คำแปล
                    </Link>
                    <Link
                      href={`/practice/${chant.slug}?mode=memorize`}
                      className="btn-tactile-secondary px-2 py-2 text-xs sm:px-2.5 sm:py-1.5"
                    >
                      <Sparkles className="h-3.5 w-3.5 shrink-0 text-gold-accent" />
                      ท่องจำ
                    </Link>
                    <Link
                      href={`/practice/${chant.slug}?mode=typing`}
                      className="btn-tactile-primary px-2 py-2 text-xs sm:px-3 sm:py-1.5"
                    >
                      <Keyboard className="h-3.5 w-3.5 shrink-0" />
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
