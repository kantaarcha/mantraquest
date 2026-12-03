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
  Search,
  Sparkles,
  X,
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
  sutta: "พระสูตร (ธัมมจักรฯ – อนัตตลักขณฯ)",
  katha: "พระคาถา & ยันต์เกราะเพชร",
  belief: "บทสวดตามความเชื่อ",
  metta: "แผ่เมตตา",
};

export default function LibraryPage() {
  const { settings, progress, mounted } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<"all" | ChantCategory>(
    "all"
  );
  const [query, setQuery] = useState("");
  const [viewMode, setViewMode] = useState<LayoutViewMode>("card");

  const filteredChants = useMemo(() => {
    const byCategory =
      selectedCategory === "all"
        ? CHANTS
        : CHANTS.filter((c) => c.category === selectedCategory);
    const q = query.trim().toLowerCase();
    if (!q) return byCategory;
    return byCategory.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.paliTitle.toLowerCase().includes(q) ||
        c.purpose.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q) ||
        c.lines.some(
          (l) =>
            l.thai.toLowerCase().includes(q) ||
            l.pali.toLowerCase().includes(q) ||
            l.meaning.toLowerCase().includes(q)
        )
    );
  }, [selectedCategory, query]);

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-balance-thai text-2xl font-bold text-text-primary sm:text-3xl">
            คลังบทสวดมนต์ ({toThaiDigits(CHANTS.length)} บท)
          </h1>
          <p className="text-balance-thai max-w-2xl text-sm text-text-secondary">
            เลือกหมวดหมู่หรือพิมพ์ค้นหา — แสดงเลขนับลำดับ ระดับความยาก ๕ ดาว จุดประสงค์การสวด และคำแปลทั้งบรรทัด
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

      {/* Fast Search Box */}
      <div className="relative max-w-lg">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-text-muted" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ค้นหาบทสวด (เช่น อิติปิโส, พาหุง, ธัมมจักร, ป้องกันภัย ๑๐ ทิศ, นพเคราะห์)..."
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

      {filteredChants.length === 0 ? (
        <div className="card-surface p-8 text-center text-sm text-text-muted">
          ไม่พบบทสวดที่ตรงกับคำค้นหา “{query}”
        </div>
      ) : viewMode === "row" ? (
        <div className="space-y-2.5">
          {filteredChants.map((chant, idx) => {
            const chantProg = mounted ? progress.chants[chant.slug] : undefined;
            const isCompleted =
              (chantProg?.completedTyping ?? 0) > 0 ||
              (chantProg?.completedMemorize ?? 0) > 0;

            return (
              <div
                key={chant.slug}
                className="card-surface flex flex-col justify-between gap-3 p-4 transition-colors hover:border-gold-accent/45 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-gold-accent/40 bg-gold-soft text-xs font-bold text-gold-accent">
                    {toThaiDigits(idx + 1)}
                  </span>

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
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <Link
                    href={`/practice/${chant.slug}?mode=words`}
                    className="btn-tactile-secondary px-2.5 py-1.5 text-xs"
                  >
                    คำแปล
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
          {filteredChants.map((chant, idx) => {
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
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-gold-accent/40 bg-gold-soft text-xs font-bold text-gold-accent">
                        {toThaiDigits(idx + 1)}
                      </span>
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

                  <div className="grid w-full grid-cols-3 gap-1.5 sm:flex sm:w-auto sm:items-center">
                    <Link
                      href={`/practice/${chant.slug}?mode=words`}
                      className="btn-tactile-secondary px-2 py-2 text-xs sm:px-2.5 sm:py-1.5"
                      title="อ่านและคำแปลทั้งบรรทัด"
                    >
                      <BookOpen className="h-3.5 w-3.5 text-gold-accent" />
                      คำแปล
                    </Link>
                    <Link
                      href={`/practice/${chant.slug}?mode=memorize`}
                      className="btn-tactile-secondary px-2 py-2 text-xs sm:px-2.5 sm:py-1.5"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-gold-accent" />
                      ท่องจำ
                    </Link>
                    <Link
                      href={`/practice/${chant.slug}?mode=typing`}
                      className="btn-tactile-primary px-2 py-2 text-xs sm:px-3 sm:py-1.5"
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
