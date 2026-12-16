"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  History,
  MapPin,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { DHARMA_LEGENDS, LegendCategory } from "@/data/legends";
import { toThaiDigits } from "@/lib/thai-digits";

const LEGEND_CATEGORIES: ("ทั้งหมด" | LegendCategory)[] = [
  "ทั้งหมด",
  "ตำนานพระเกจิ & ธุดงค์",
  "ตำนานพระพุทธรูป & สิ่งศักดิ์สิทธิ์",
  "พุทธตำนาน & วรรณคดีธรรม",
];

export default function LegendsPage() {
  const [selectedCategory, setSelectedCategory] = useState<
    "ทั้งหมด" | LegendCategory
  >("ทั้งหมด");
  const [query, setQuery] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(
    DHARMA_LEGENDS[0].id
  );

  const filteredLegends = useMemo(() => {
    const byCat =
      selectedCategory === "ทั้งหมด"
        ? DHARMA_LEGENDS
        : DHARMA_LEGENDS.filter((l) => l.category === selectedCategory);
    const q = query.trim().toLowerCase();
    if (!q) return byCat;
    return byCat.filter(
      (l) =>
        l.title.toLowerCase().includes(q) ||
        l.subtitle.toLowerCase().includes(q) ||
        l.regionOrOrigin.toLowerCase().includes(q) ||
        l.summary.toLowerCase().includes(q) ||
        l.narrative.some((p) => p.toLowerCase().includes(q))
    );
  }, [selectedCategory, query]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-balance-thai text-2xl font-bold text-text-primary sm:text-3xl">
            คลังตำนานพระเกจิ พุทธตำนาน & เรื่องเล่าศักดิ์สิทธิ์ ({toThaiDigits(DHARMA_LEGENDS.length)} เรื่อง)
          </h1>
          <p className="text-balance-thai max-w-2xl text-sm leading-relaxed text-text-secondary">
            รวมมุขปาฐะและตำนานอันทรงคุณค่า อาทิ{" "}
            <strong className="text-gold-accent">ตำนานเกจิไสไม้</strong>,{" "}
            <strong className="text-gold-accent">ภูเขาควาย</strong>,{" "}
            <strong className="text-gold-accent">ดงพญาเย็น</strong>,{" "}
            <strong className="text-gold-accent">หลวงตาดำ</strong>,{" "}
            <strong className="text-gold-accent">หลวงปู่ทวดเหยียบน้ำทะเลจืด</strong>, และ{" "}
            <strong className="text-gold-accent">พระพุทธรูปลอยน้ำทวนกระแส ๕ พี่น้อง</strong>{" "}
            พร้อมแก่นธรรมสอนใจ
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/buddha-history"
            className="btn-tactile-primary px-4 py-2 text-xs sm:text-sm"
          >
            <BookOpen className="h-4 w-4" />
            พุทธประวัติ & เหตุการณ์สำคัญ
          </Link>
          <Link
            href="/belief"
            className="btn-tactile-secondary px-4 py-2 text-xs sm:text-sm"
          >
            <Sparkles className="h-4 w-4 text-gold-accent" />
            บทสวดตามความเชื่อ
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Category & Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {LEGEND_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`btn-tactile-secondary px-3.5 py-2 text-xs sm:text-sm ${
                selectedCategory === cat ? "btn-tactile-active" : ""
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-text-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ค้นหาตำนาน (เช่น ภูเขาควาย, ดงพญาเย็น, ลอยน้ำ, ไสไม้)..."
            className="w-full rounded-xl border border-border-strong bg-bg-surface py-2 pr-9 pl-10 text-sm text-text-primary placeholder:text-text-muted focus:border-gold-accent focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-text-muted hover:text-text-primary"
              aria-label="ล้างคำค้นหา"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Legends Cards */}
      {filteredLegends.length === 0 ? (
        <div className="card-surface p-8 text-center text-sm text-text-muted">
          ไม่พบตำนานที่ตรงกับคำค้นหา “{query}”
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {filteredLegends.map((legend) => {
            const isExpanded = expandedId === legend.id;
            return (
              <article
                key={legend.id}
                className={`card-surface flex flex-col justify-between p-5 transition-all sm:p-6 ${
                  isExpanded ? "border-gold-accent/55" : ""
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-soft px-3 py-0.5 font-label text-xs text-gold-accent">
                      <History className="h-3.5 w-3.5" />
                      ตำนานที่ {toThaiDigits(legend.order)} • {legend.category}
                    </span>
                  </div>

                  <h2 className="text-balance-thai mt-3 text-lg font-bold text-text-primary sm:text-xl">
                    {legend.title}
                  </h2>
                  <p className="mt-0.5 text-xs font-bold text-gold-accent">
                    {legend.subtitle}
                  </p>
                  <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-text-muted">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-gold-accent" />
                    <span>{legend.regionOrOrigin}</span>
                  </div>

                  <p className="text-balance-thai mt-3 text-xs leading-relaxed text-text-secondary sm:text-sm">
                    {legend.summary}
                  </p>

                  {isExpanded && (
                    <div className="mt-4 space-y-2.5 rounded-2xl border border-border-hairline bg-bg-primary/75 p-4 text-xs leading-relaxed text-text-primary sm:text-sm">
                      {legend.narrative.map((para, i) => (
                        <p key={i} className="text-balance-thai">
                          {para}
                        </p>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-4 space-y-3 border-t border-border-hairline pt-3 text-xs">
                  <div className="rounded-xl bg-gold-soft/55 px-3 py-2 text-text-primary text-balance-thai">
                    <strong className="text-gold-accent">แก่นธรรมจากตำนาน: </strong>
                    {legend.moralLesson}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedId(isExpanded ? null : legend.id)
                      }
                      className="btn-tactile-secondary px-3 py-1.5 text-xs"
                    >
                      <BookOpen className="h-3.5 w-3.5 text-gold-accent" />
                      {isExpanded ? "ย่อเนื้อเรื่อง" : "อ่านตำนานฉบับเต็ม"}
                    </button>

                    {legend.relatedChantSlug && (
                      <Link
                        href={`/practice/${legend.relatedChantSlug}`}
                        className="font-bold text-gold-accent hover:underline"
                      >
                        ฝึกสวด: {legend.relatedChantTitle} →
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
