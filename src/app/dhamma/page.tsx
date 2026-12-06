"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BookMarked,
  BookOpen,
  CalendarCheck2,
  CheckCircle2,
  Circle,
  Search,
  X,
} from "lucide-react";
import {
  DHAMMA_LEVEL_DESCRIPTIONS,
  DHAMMA_TEACHINGS,
  DhammaCurriculumLevel,
} from "@/data/dhamma-teachings";
import { toThaiDigits } from "@/lib/thai-digits";
import { useApp } from "@/context/AppContext";

const LEVELS: ("ทั้งหมด" | DhammaCurriculumLevel)[] = [
  "ทั้งหมด",
  "ชั้นตรี",
  "ชั้นโท",
  "ชั้นเอก",
];

const LEVEL_RANK: Record<DhammaCurriculumLevel, number> = {
  ชั้นตรี: 0,
  ชั้นโท: 1,
  ชั้นเอก: 2,
};

const DHAMMA_STUDIED_KEY = "mantraquest_dhamma_studied_v1";

export default function DhammaPage() {
  const { syncDhammaStudiedCount } = useApp();
  const [selectedLevel, setSelectedLevel] = useState<
    "ทั้งหมด" | DhammaCurriculumLevel
  >("ทั้งหมด");
  const [query, setQuery] = useState("");
  const [studiedIds, setStudiedIds] = useState<string[]>([]);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const raw = localStorage.getItem(DHAMMA_STUDIED_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            const valid = parsed.filter((x) => typeof x === "string");
            setStudiedIds(valid);
            syncDhammaStudiedCount(valid.length);
          }
        }
      } catch {
        // ignore storage error
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [syncDhammaStudiedCount]);

  const toggleStudied = (topicId: string) => {
    const next = studiedIds.includes(topicId)
      ? studiedIds.filter((id) => id !== topicId)
      : [...studiedIds, topicId];
    setStudiedIds(next);
    syncDhammaStudiedCount(next.length);
    try {
      localStorage.setItem(DHAMMA_STUDIED_KEY, JSON.stringify(next));
    } catch {
      // ignore quota errors
    }
  };

  const studiedSet = useMemo(() => new Set(studiedIds), [studiedIds]);

  const filteredTopics = useMemo(() => {
    const byLevel =
      selectedLevel === "ทั้งหมด"
        ? [...DHAMMA_TEACHINGS]
        : DHAMMA_TEACHINGS.filter((t) => t.level === selectedLevel);

    byLevel.sort(
      (a, b) => LEVEL_RANK[a.level] - LEVEL_RANK[b.level] || a.order - b.order
    );

    const q = query.trim().toLowerCase();
    if (!q) return byLevel;
    return byLevel.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.paliTitle.toLowerCase().includes(q) ||
        t.summary.toLowerCase().includes(q) ||
        t.reference.toLowerCase().includes(q) ||
        t.points.some(
          (p) =>
            p.term.toLowerCase().includes(q) ||
            p.meaning.toLowerCase().includes(q)
        )
    );
  }, [selectedLevel, query]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-balance-thai text-2xl font-bold text-text-primary sm:text-3xl">
            หลักธรรมคำสอน (ครบ {toThaiDigits(DHAMMA_TEACHINGS.length)} หมวด • ชั้นตรี – ชั้นโท – ชั้นเอก)
          </h1>
          <p className="text-balance-thai max-w-2xl text-sm leading-relaxed text-text-secondary">
            สรุปหลักธรรมคำสอนทางพระพุทธศาสนาตามลำดับขั้นธรรมศึกษา–นักธรรม
            ตั้งแต่พื้นฐาน{" "}
            <strong className="text-gold-accent">ชั้นตรี</strong> และ{" "}
            <strong className="text-gold-accent">ชั้นโท</strong>{" "}
            ไปจนถึงหลักธรรมชั้นสูง{" "}
            <strong className="text-gold-accent">ระดับชั้นเอก</strong>{" "}
            ครบทุกหมวดสำคัญพร้อมแนวทางปฏิบัติและที่มาจากพระไตรปิฎก
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link href="/proverbs" className="btn-tactile-secondary px-4 py-2 text-xs">
            <BookMarked className="h-3.5 w-3.5 text-gold-accent" />
            พุทธสุภาษิต ๑๐๐ บท
          </Link>
          <Link href="/activities" className="btn-tactile-primary px-4 py-2 text-xs">
            <CalendarCheck2 className="h-3.5 w-3.5" />
            ทดสอบความรู้ประจำวัน
          </Link>
        </div>
      </div>

      {/* Curriculum Level Overview + Studied Progress */}
      <div className="grid gap-3 sm:grid-cols-3">
        {(["ชั้นตรี", "ชั้นโท", "ชั้นเอก"] as DhammaCurriculumLevel[]).map((lvl) => {
          const info = DHAMMA_LEVEL_DESCRIPTIONS[lvl];
          const levelTopics = DHAMMA_TEACHINGS.filter((t) => t.level === lvl);
          const count = levelTopics.length;
          const studiedInLevel = levelTopics.filter((t) =>
            studiedSet.has(t.id)
          ).length;
          const active = selectedLevel === lvl;

          return (
            <button
              key={lvl}
              type="button"
              onClick={() => setSelectedLevel(active ? "ทั้งหมด" : lvl)}
              className={`card-surface p-4 text-left transition-all ${
                active
                  ? "border-gold-accent bg-gold-soft/55 ring-1 ring-gold-accent/40"
                  : "hover:border-gold-accent/50"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-base font-bold text-gold-accent">
                  หลักธรรม{lvl}
                </span>
                <span className="rounded-full bg-bg-subtle px-2.5 py-0.5 font-label text-[11px] text-text-muted">
                  {info.badge} • {toThaiDigits(count)} หมวด
                </span>
              </div>
              <p className="text-balance-thai mt-1.5 text-xs leading-relaxed text-text-secondary">
                {info.subtitle}
              </p>
              <div className="mt-2.5 flex items-center justify-between text-[11px] font-bold text-gold-accent">
                <span>
                  อ่านแล้ว {toThaiDigits(studiedInLevel)}/{toThaiDigits(count)} หมวด
                </span>
                <span>
                  {toThaiDigits(Math.round((studiedInLevel / Math.max(1, count)) * 100))}%
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {LEVELS.map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setSelectedLevel(lvl)}
              className={`btn-tactile-secondary px-3.5 py-2 text-xs sm:text-sm ${
                selectedLevel === lvl ? "btn-tactile-active" : ""
              }`}
            >
              {lvl === "ทั้งหมด"
                ? `ทุกระดับชั้น (${toThaiDigits(DHAMMA_TEACHINGS.length)})`
                : `ระดับ${lvl}`}
            </button>
          ))}
        </div>

        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-text-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ค้นหาหลักธรรม (เช่น ทิศ ๖, พรหมวิหาร, สติปัฏฐาน)..."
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

      {/* Teachings List */}
      <div className="grid gap-5 lg:grid-cols-2">
        {filteredTopics.map((topic, idx) => {
          const isStudied = studiedSet.has(topic.id);
          return (
            <article
              key={topic.id}
              className={`card-surface flex flex-col justify-between p-5 transition-all sm:p-6 ${
                isStudied ? "border-status-correct/45" : ""
              }`}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-3 py-0.5 font-label text-xs ${
                      topic.level === "ชั้นเอก"
                        ? "bg-gold-accent text-white dark:text-[#141210]"
                        : topic.level === "ชั้นโท"
                          ? "border border-gold-accent/45 bg-gold-soft text-gold-accent"
                          : "bg-bg-subtle text-text-secondary"
                    }`}
                  >
                    ระดับ{topic.level} • หมวดที่ {toThaiDigits(idx + 1)}
                  </span>
                  <span className="font-label text-xs text-text-muted">
                    {topic.paliTitle}
                  </span>
                </div>

                <h2 className="text-balance-thai mt-3 text-lg font-bold text-text-primary">
                  {topic.title}
                </h2>
                <p className="text-balance-thai mt-1.5 text-xs leading-relaxed text-text-secondary sm:text-sm">
                  {topic.summary}
                </p>

                <div className="mt-4 space-y-2">
                  {topic.points.map((pt, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-border-hairline bg-bg-primary px-3.5 py-2.5 text-xs"
                    >
                      <div className="font-bold text-gold-accent">{pt.term}</div>
                      <div className="mt-0.5 leading-relaxed text-text-secondary">
                        {pt.meaning}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 space-y-2.5 border-t border-border-hairline pt-3 text-xs">
                <div className="rounded-xl bg-gold-soft/55 px-3 py-2 text-text-primary">
                  <strong className="text-gold-accent">แนวทางปฏิบัติจริง: </strong>
                  {topic.practiceTip}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-[11px] text-text-muted">
                    <BookOpen className="h-3.5 w-3.5 shrink-0 text-gold-accent" />
                    <span>ที่มา: {topic.reference}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleStudied(topic.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold transition-colors ${
                      isStudied
                        ? "border-status-correct/50 bg-status-correct/15 text-status-correct"
                        : "border-border-strong bg-bg-primary text-text-secondary hover:border-gold-accent hover:text-gold-accent"
                    }`}
                  >
                    {isStudied ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        ศึกษาแล้ว
                      </>
                    ) : (
                      <>
                        <Circle className="h-3.5 w-3.5" />
                        บันทึกว่าศึกษาแล้ว
                      </>
                    )}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
