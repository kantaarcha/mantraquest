"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { BookMarked, BookOpen, Check, Copy, Search, Sparkles, X } from "lucide-react";
import {
  BUDDHIST_PROVERBS,
  PROVERB_REFERENCE_GUIDE,
  ProverbCategory,
} from "@/data/proverbs";
import { useApp } from "@/context/AppContext";
import { toThaiDigits } from "@/lib/thai-digits";

const CATEGORIES: ("ทั้งหมด" | ProverbCategory)[] = [
  "ทั้งหมด",
  "ตนและสติ",
  "จิตและความสงบ",
  "ปัญญาและความเพียร",
  "ศีล วาจา และความอดทน",
  "กรรม ความดี และการให้",
];

export default function ProverbsPage() {
  const { settings } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<
    "ทั้งหมด" | ProverbCategory
  >("ทั้งหมด");
  const [query, setQuery] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredProverbs = useMemo(() => {
    const byCat =
      selectedCategory === "ทั้งหมด"
        ? BUDDHIST_PROVERBS
        : BUDDHIST_PROVERBS.filter((p) => p.category === selectedCategory);
    const q = query.trim().toLowerCase();
    if (!q) return byCat;
    return byCat.filter(
      (p) =>
        p.pali.toLowerCase().includes(q) ||
        p.thai.toLowerCase().includes(q) ||
        p.meaning.toLowerCase().includes(q) ||
        p.reference.toLowerCase().includes(q) ||
        p.reflection.toLowerCase().includes(q)
    );
  }, [selectedCategory, query]);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // Ignore clipboard failure silently
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-gold-accent/35 bg-gold-soft px-3 py-1 text-xs font-bold text-gold-accent">
            <Sparkles className="h-3.5 w-3.5" />
            <span>
              คลังพุทธศาสนสุภาษิต {toThaiDigits(BUDDHIST_PROVERBS.length)} บท พร้อมแหล่งอ้างอิงพระไตรปิฎก
            </span>
          </div>
          <h1 className="text-balance-thai text-2xl font-bold text-text-primary sm:text-3xl">
            คลังพุทธสุภาษิต ({toThaiDigits(BUDDHIST_PROVERBS.length)} บท)
          </h1>
          <p className="text-balance-thai max-w-2xl text-sm leading-relaxed text-text-secondary">
            รวบรวมพุทธศาสนสุภาษิตที่สำคัญทั้งภาษาบาลี คำอ่านภาษาไทย คำแปล
            และที่มาโดยตรงจากคัมภีร์พระไตรปิฎก เช่น{" "}
            <strong className="text-gold-accent">สังยุตตนิกาย สคาถวรรค</strong>,{" "}
            <strong className="text-gold-accent">ขุททกนิกาย ธรรมบท</strong>,{" "}
            <strong className="text-gold-accent">สุตตนิบาต</strong> และ{" "}
            <strong className="text-gold-accent">ชาดก</strong>
          </p>
        </div>

        <Link href="/library" className="btn-tactile-secondary px-4 py-2 text-xs">
          <BookOpen className="h-3.5 w-3.5 text-gold-accent" />
          ไปคลังบทสวดมนต์
        </Link>
      </div>

      {/* Reference Explanation Box */}
      <section className="card-surface p-5">
        <div className="mb-3 flex items-center gap-2 text-sm font-bold text-gold-accent">
          <BookMarked className="h-4 w-4" />
          <h2>วิธีอ่านแหล่งอ้างอิงในพระไตรปิฎก</h2>
        </div>
        <p className="text-balance-thai mb-4 max-w-3xl text-xs leading-relaxed text-text-secondary">
          อักษรย่อและตัวเลขหน้า–หลังเครื่องหมายทับ (เช่น{" "}
          <span className="text-text-primary">สํ. ส. ๑๕/๕๗</span>) หมายถึง{" "}
          <span className="text-text-primary">ชื่อคัมภีร์</span> และ{" "}
          <span className="text-text-primary">เล่มที่/หน้าที่</span>{" "}
          ในพระไตรปิฎกภาษาไทยฉบับสยามรัฐ เพื่อให้ตรวจสอบต้นฉบับได้จริงครับ
        </p>

        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {PROVERB_REFERENCE_GUIDE.map((item) => (
            <div
              key={item.abbr}
              className="rounded-xl border border-border-hairline bg-bg-primary p-3"
            >
              <div className="flex items-center gap-2">
                <span className="rounded-md border border-gold-accent/35 bg-gold-soft px-2 py-0.5 text-xs font-bold text-gold-accent">
                  {item.abbr}
                </span>
                <span className="text-xs font-bold text-text-primary">
                  {item.fullName}
                </span>
              </div>
              <p className="text-balance-thai mt-1.5 text-[11px] leading-relaxed text-text-secondary">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Search Box */}
      <div className="relative max-w-lg">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-text-muted" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ค้นหาพุทธสุภาษิต คำแปล หรือคัมภีร์ที่มา (เช่น สคาถวรรค, ธรรมบท, สติ)..."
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

      {/* Category Filters */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => {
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
              {cat}
            </button>
          );
        })}
      </div>

      {filteredProverbs.length === 0 && (
        <div className="card-surface p-8 text-center text-sm text-text-muted">
          ไม่พบพุทธสุภาษิตที่ตรงกับคำค้นหา “{query}”
        </div>
      )}

      {/* Proverbs List */}
      <div className="grid gap-4 md:grid-cols-2">
        {filteredProverbs.map((item) => {
          const mainText =
            settings.scriptMode === "pali" ? item.pali : item.thai;
          const secondaryText =
            settings.scriptMode === "pali" ? item.thai : item.pali;
          const isCopied = copiedId === item.id;

          return (
            <article
              key={item.id}
              className="card-surface flex flex-col justify-between p-5 transition-colors hover:border-gold-accent/50"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-gold-accent/40 bg-gold-soft text-xs font-bold text-gold-accent">
                      {toThaiDigits(item.order)}
                    </span>
                    <span className="rounded-md border border-border-hairline bg-bg-primary px-2.5 py-0.5 text-[11px] text-text-muted">
                      {item.category}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(
                        item.id,
                        `${item.pali}\n(${item.thai})\n“${item.meaning}”\nที่มา: ${item.reference}`
                      )
                    }
                    className="btn-tactile-secondary px-2.5 py-1 text-[11px]"
                    title="คัดลอกพุทธสุภาษิต"
                  >
                    {isCopied ? (
                      <>
                        <Check className="h-3 w-3 text-status-correct" />
                        คัดลอกแล้ว
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        คัดลอก
                      </>
                    )}
                  </button>
                </div>

                <h2 className="text-balance-thai mt-3.5 text-xl font-bold text-text-primary">
                  {mainText}
                </h2>
                <p className="text-balance-thai mt-1 text-xs text-text-muted">
                  {settings.scriptMode === "pali" ? "คำอ่านไทย: " : "บาลี: "}
                  {secondaryText}
                </p>

                <div className="mt-3 rounded-xl border border-gold-accent/25 bg-gold-accent/5 px-3.5 py-2.5">
                  <p className="text-balance-thai text-sm font-bold text-gold-accent">
                    “{item.meaning}”
                  </p>
                </div>

                <p className="text-balance-thai mt-3 text-xs leading-relaxed text-text-secondary">
                  <strong className="text-text-primary">ข้อคิดนำใช้: </strong>
                  {item.reflection}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border-hairline pt-3 text-xs">
                <span className="text-text-muted">แหล่งอ้างอิง:</span>
                <span className="rounded-md border border-border-hairline bg-bg-primary px-2.5 py-1 text-[11px] font-bold text-text-primary">
                  {item.reference}
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
