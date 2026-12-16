"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  History,
  MapPin,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import {
  BUDDHA_HISTORY_EVENTS,
  BuddhaHistoryPhase,
} from "@/data/buddha-history";
import { toThaiDigits } from "@/lib/thai-digits";

const PHASES: ("ทั้งหมด" | BuddhaHistoryPhase)[] = [
  "ทั้งหมด",
  "ปฐมวัย & ออกผนวช",
  "ตรัสรู้ & ประกาศธรรม",
  "วันสำคัญทางพุทธศาสนา",
  "ปัจฉิมกาล & สังคายนา",
];

export default function BuddhaHistoryPage() {
  const [selectedPhase, setSelectedPhase] = useState<
    "ทั้งหมด" | BuddhaHistoryPhase
  >("ทั้งหมด");
  const [query, setQuery] = useState("");
  const [expandedId, setExpandedId] = useState<string>(
    BUDDHA_HISTORY_EVENTS[0].id
  );

  const filteredEvents = useMemo(() => {
    const byPhase =
      selectedPhase === "ทั้งหมด"
        ? BUDDHA_HISTORY_EVENTS
        : BUDDHA_HISTORY_EVENTS.filter((e) => e.phase === selectedPhase);
    const q = query.trim().toLowerCase();
    if (!q) return byPhase;
    return byPhase.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.holyDayOrPeriod.toLowerCase().includes(q) ||
        e.location.toLowerCase().includes(q) ||
        e.summary.toLowerCase().includes(q) ||
        e.details.some((d) => d.toLowerCase().includes(q))
    );
  }, [selectedPhase, query]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-balance-thai text-2xl font-bold text-text-primary sm:text-3xl">
            พุทธประวัติ & เหตุการณ์สำคัญทางพระพุทธศาสนา
          </h1>
          <p className="text-balance-thai max-w-2xl text-sm leading-relaxed text-text-secondary">
            เรียนรู้ลำดับเหตุการณ์สำคัญตั้งแต่{" "}
            <strong className="text-gold-accent">ประสูติ ณ ลุมพินี</strong>,{" "}
            <strong className="text-gold-accent">ตรัสรู้</strong>,{" "}
            <strong className="text-gold-accent">
              วันสำคัญทางพุทธศาสนา (มาฆะ–วิสาขะ–อาสาฬหะ–ออกพรรษา)
            </strong>{" "}
            จนถึง{" "}
            <strong className="text-gold-accent">
              ปรินิพพาน & ปฐมสังคายนา
            </strong>{" "}
            ครบ {toThaiDigits(BUDDHA_HISTORY_EVENTS.length)} วาระสำคัญ
          </p>
        </div>

        <Link
          href="/legends"
          className="btn-tactile-secondary px-4 py-2 text-xs sm:text-sm"
        >
          <History className="h-4 w-4 text-gold-accent" />
          ไปคลังตำนาน ๓๒ เรื่อง
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Phase Filter & Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {PHASES.map((phase) => (
            <button
              key={phase}
              type="button"
              onClick={() => setSelectedPhase(phase)}
              className={`btn-tactile-secondary px-3.5 py-2 text-xs sm:text-sm ${
                selectedPhase === phase ? "btn-tactile-active" : ""
              }`}
            >
              {phase}
            </button>
          ))}
        </div>

        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-text-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ค้นหาเหตุการณ์ (เช่น วิสาขบูชา, มาฆบูชา, เทวทูต)..."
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

      {/* Chronological Timeline List */}
      {filteredEvents.length === 0 ? (
        <div className="card-surface p-8 text-center text-sm text-text-muted">
          ไม่พบเหตุการณ์พุทธประวัติที่ตรงกับคำค้นหา “{query}”
        </div>
      ) : (
        <div className="space-y-4">
          {filteredEvents.map((ev) => {
            const isOpen = expandedId === ev.id;
            return (
              <article
                key={ev.id}
                className={`card-surface p-5 transition-all sm:p-6 ${
                  isOpen ? "border-gold-accent/60 shadow-sm" : ""
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-gold-soft px-3 py-0.5 font-label text-xs text-gold-accent">
                        เหตุการณ์ที่ {toThaiDigits(ev.order)} • {ev.phase}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                        <Calendar className="h-3 w-3" />
                        {ev.holyDayOrPeriod}
                      </span>
                    </div>

                    <h2 className="text-balance-thai text-lg font-bold text-text-primary sm:text-xl">
                      {ev.title}
                    </h2>

                    <div className="flex items-center gap-1.5 text-xs text-text-muted">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-gold-accent" />
                      <span>{ev.location}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? "" : ev.id)}
                    className="btn-tactile-secondary px-3.5 py-1.5 text-xs"
                  >
                    {isOpen ? "ย่อรายละเอียด" : "อ่านเหตุการณ์"}
                  </button>
                </div>

                <p className="text-balance-thai mt-3 text-xs leading-relaxed text-text-secondary sm:text-sm">
                  {ev.summary}
                </p>

                {isOpen && (
                  <div className="mt-4 space-y-3 border-t border-border-hairline/70 pt-4">
                    {ev.details.map((para, i) => (
                      <p
                        key={i}
                        className="text-balance-thai text-xs leading-relaxed text-text-primary sm:text-sm"
                      >
                        {para}
                      </p>
                    ))}

                    <div className="rounded-xl border border-gold-accent/40 bg-gold-soft/45 p-3.5 text-xs text-text-secondary">
                      <span className="inline-flex items-center gap-1.5 font-bold text-gold-accent">
                        <Sparkles className="h-3.5 w-3.5" />
                        แก่นธรรมประจำเหตุการณ์:
                      </span>{" "}
                      {ev.dharmaEssence}
                    </div>
                  </div>
                )}

                {ev.relatedChantSlug && (
                  <div className="mt-4 flex justify-end border-t border-border-hairline/60 pt-3">
                    <Link
                      href={`/practice/${ev.relatedChantSlug}`}
                      className="btn-tactile-primary px-3.5 py-2 text-xs"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      สวดบทที่เกี่ยวข้อง: {ev.relatedChantTitle}
                    </Link>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
