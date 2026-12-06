"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Check,
  Coins,
  Copy,
  Heart,
  HeartPulse,
  History,
  ScrollText,
  Sparkles,
} from "lucide-react";
import {
  SIAMSI_FORTUNES,
  SiamsiFortune,
  SiamsiLuckLevel,
} from "@/data/siamsi";
import { toThaiDigits } from "@/lib/thai-digits";
import { playTempleBell } from "@/lib/temple-bell";

const SIAMSI_HISTORY_KEY = "mantraquest_siamsi_history_v1";

interface SiamsiHistoryEntry {
  number: number;
  title: string;
  luckLevel: SiamsiLuckLevel;
  drawnAt: string;
}

function getLuckBadgeStyle(luck: SiamsiLuckLevel): string {
  switch (luck) {
    case "ดีมาก":
      return "border-emerald-500/50 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300";
    case "ดี":
      return "border-gold-accent/55 bg-gold-soft text-gold-accent";
    case "ปานกลาง":
      return "border-sky-500/50 bg-sky-500/12 text-sky-700 dark:text-sky-300";
    case "ระวัง & เสริมบุญ":
    default:
      return "border-rose-500/50 bg-rose-500/15 text-rose-700 dark:text-rose-300";
  }
}

export default function SiamsiPage() {
  const [isShaking, setIsShaking] = useState(false);
  const [drawnFortune, setDrawnFortune] = useState<SiamsiFortune | null>(null);
  const [copied, setCopied] = useState(false);
  const [showAllIndex, setShowAllIndex] = useState(false);
  const [history, setHistory] = useState<SiamsiHistoryEntry[]>([]);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const raw = localStorage.getItem(SIAMSI_HISTORY_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) setHistory(parsed.slice(0, 6));
        }
      } catch {
        // ignore
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const handleDrawSiamsi = () => {
    if (isShaking) return;
    setIsShaking(true);
    setCopied(false);
    playTempleBell("bead");

    setTimeout(() => {
      playTempleBell("bead");
    }, 320);

    setTimeout(() => {
      const idx = Math.floor(Math.random() * SIAMSI_FORTUNES.length);
      const chosen = SIAMSI_FORTUNES[idx] ?? SIAMSI_FORTUNES[0];
      setDrawnFortune(chosen);
      setIsShaking(false);
      playTempleBell("complete");

      const entry: SiamsiHistoryEntry = {
        number: chosen.number,
        title: chosen.title,
        luckLevel: chosen.luckLevel,
        drawnAt: new Date().toLocaleTimeString("th-TH", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
      setHistory((prev) => {
        const next = [entry, ...prev].slice(0, 6);
        try {
          localStorage.setItem(SIAMSI_HISTORY_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
    }, 950);
  };

  const handleCopyFortune = async () => {
    if (!drawnFortune) return;
    const text = `${drawnFortune.title} (${drawnFortune.luckLevel})\n${drawnFortune.poem.join("\n")}\nคำทำนาย: ${drawnFortune.overall}\nข้อแนะนำ: ${drawnFortune.luckyAdvice}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-balance-thai text-2xl font-bold text-text-primary sm:text-3xl">
            เสี่ยงเซียมซี ๓๐ ใบ — ใบบอกชะตาและบทสวดเสริมสิริมงคล
          </h1>
          <p className="text-balance-thai max-w-2xl text-sm leading-relaxed text-text-secondary">
            ตั้งจิตอธิษฐานให้สงบ นึกถึงพระรัตนตรัย แล้วกดเขย่ากระบอกไม้ไผ่เซียมซี
            เพื่อรับใบบอกชะตาครบทั้ง{" "}
            <strong className="text-gold-accent">๓๐ ใบ</strong>{" "}
            พร้อมกลอนทำนายและบทสวดมนต์แนะนำประจำใบ
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAllIndex((s) => !s)}
          className="btn-tactile-secondary px-4 py-2 text-xs sm:text-sm"
        >
          <ScrollText className="h-4 w-4 text-gold-accent" />
          {showAllIndex ? "ซ่อนสารบัญทั้ง ๓๐ ใบ" : "เปิดดูครบทั้ง ๓๐ ใบ"}
        </button>
      </div>

      {/* Main Interactive Siamsi Studio */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Bamboo Shaker Panel */}
        <section className="card-surface flex flex-col items-center justify-between space-y-5 border-gold-accent/40 bg-gradient-to-br from-bg-surface via-bg-surface to-gold-soft/45 p-6 text-center lg:col-span-5">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-gold-accent">
              <Sparkles className="h-4 w-4" />
              <span>ตั้งจิตให้มั่น • นึกถึงคุณพระพุทธ พระธรรม พระสงฆ์</span>
            </div>
            <h2 className="text-lg font-bold text-text-primary">
              กระบอกไม้ไผ่เซียมซีมงคล
            </h2>
          </div>

          {/* Animated Bamboo Cup SVG */}
          <div
            className={`relative flex h-48 w-40 items-center justify-center transition-transform ${
              isShaking ? "animate-bounce" : ""
            }`}
          >
            <svg
              viewBox="0 0 140 165"
              fill="none"
              aria-hidden="true"
              className={`h-44 w-36 drop-shadow-md transition-transform duration-300 ${
                isShaking ? "-rotate-12 scale-105" : "rotate-0"
              }`}
            >
              {/* Rising Fortune Sticks */}
              <rect
                x="44"
                y="22"
                width="8"
                height="62"
                rx="2"
                transform="rotate(-10 44 22)"
                fill="#fde68a"
                stroke="#b45309"
                strokeWidth="1.6"
              />
              <rect
                x="59"
                y="14"
                width="9"
                height="68"
                rx="2"
                transform="rotate(-3 59 14)"
                fill="#fef08a"
                stroke="#b45309"
                strokeWidth="1.6"
              />
              <rect
                x="76"
                y={drawnFortune && !isShaking ? "4" : "18"}
                width="10"
                height="72"
                rx="2"
                transform="rotate(5 76 18)"
                fill="#f59e0b"
                stroke="#78350f"
                strokeWidth="1.8"
              />
              <rect
                x="91"
                y="24"
                width="8"
                height="60"
                rx="2"
                transform="rotate(11 91 24)"
                fill="#fde68a"
                stroke="#b45309"
                strokeWidth="1.6"
              />

              {/* Red & Gold Lacquered Bamboo Cylinder */}
              <path
                d="M34 56H106L98 148C97.5 153 93.5 156 88 156H52C46.5 156 42.5 153 42 148L34 56Z"
                fill="#991b1b"
                stroke="#78350f"
                strokeWidth="2.5"
              />
              <ellipse
                cx="70"
                cy="56"
                rx="36"
                ry="8"
                fill="#450a0a"
                stroke="#fbbf24"
                strokeWidth="2.5"
              />
              {/* Gold ornamental bands */}
              <path d="M37 86H103" stroke="#fbbf24" strokeWidth="3.5" />
              <path d="M40 132H100" stroke="#fbbf24" strokeWidth="3.5" />
              <circle cx="70" cy="109" r="14" fill="#7f1d1d" stroke="#fbbf24" strokeWidth="2.2" />
              <text
                x="70"
                y="114"
                textAnchor="middle"
                fill="#fde68a"
                fontSize="13"
                fontWeight="700"
              >
                {drawnFortune && !isShaking
                  ? toThaiDigits(drawnFortune.number)
                  : "๓๐"}
              </text>
            </svg>
          </div>

          <button
            type="button"
            disabled={isShaking}
            onClick={handleDrawSiamsi}
            className="btn-tactile-primary w-full py-3.5 text-sm"
          >
            <ScrollText className="h-4 w-4" />
            {isShaking
              ? "กำลังเขย่าติ้วเซียมซี..."
              : drawnFortune
                ? "อธิษฐานเขย่าเสี่ยงเซียมซีอีกครั้ง"
                : "ตั้งจิตอธิษฐาน • เขย่ากระบอกเซียมซี"}
          </button>

          {history.length > 0 && (
            <div className="w-full border-t border-border-hairline/70 pt-3 text-left">
              <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold text-text-muted">
                <History className="h-3.5 w-3.5 text-gold-accent" />
                <span>ประวัติการเสี่ยงล่าสุด</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {history.map((h, i) => (
                  <button
                    key={`${h.number}-${i}`}
                    type="button"
                    onClick={() => {
                      const found = SIAMSI_FORTUNES.find(
                        (f) => f.number === h.number
                      );
                      if (found) setDrawnFortune(found);
                    }}
                    className="rounded-lg border border-border-hairline bg-bg-primary px-2.5 py-1 text-[11px] font-bold text-text-secondary hover:border-gold-accent hover:text-gold-accent"
                  >
                    ใบที่ {toThaiDigits(h.number)} ({h.drawnAt})
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Fortune Slip Result Card */}
        <section className="lg:col-span-7">
          {drawnFortune ? (
            <article className="card-surface relative overflow-hidden border-2 border-rose-700/40 bg-gradient-to-b from-bg-surface to-rose-500/5 p-5 shadow-md sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border-hairline pb-4">
                <div>
                  <span className="text-xs font-bold text-rose-700 dark:text-rose-400">
                    ใบทำนายโชคชะตา • วัดมณฑลธรรม (ชุด ๓๐ ใบ)
                  </span>
                  <h2 className="mt-1 text-xl font-bold text-text-primary sm:text-2xl">
                    {drawnFortune.title}
                  </h2>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full border px-3 py-1 font-label text-xs ${getLuckBadgeStyle(
                      drawnFortune.luckLevel
                    )}`}
                  >
                    ระดับดวง: {drawnFortune.luckLevel}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyFortune}
                    className="btn-tactile-secondary px-2.5 py-1.5 text-xs"
                    title="คัดลอกใบเซียมซี"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5 text-status-correct" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {copied ? "คัดลอกแล้ว" : "คัดลอก"}
                  </button>
                </div>
              </div>

              {/* Traditional Poem */}
              <div className="mt-4 rounded-2xl border border-gold-accent/40 bg-gold-soft/45 p-4 text-center">
                {drawnFortune.poem.map((line, i) => (
                  <p
                    key={i}
                    className="text-balance-thai text-base font-bold leading-relaxed text-text-primary sm:text-lg"
                  >
                    {line}
                  </p>
                ))}
              </div>

              {/* Overall Reading */}
              <p className="text-balance-thai mt-4 text-sm leading-relaxed text-text-secondary">
                <strong className="text-text-primary">คำทำนายภาพรวม: </strong>
                {drawnFortune.overall}
              </p>

              {/* 4 Aspect Grid */}
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-border-hairline bg-bg-primary/80 p-3 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-gold-accent">
                    <Briefcase className="h-3.5 w-3.5" />
                    การงาน & การเรียน
                  </div>
                  <p className="mt-1 leading-relaxed text-text-secondary">
                    {drawnFortune.work}
                  </p>
                </div>

                <div className="rounded-xl border border-border-hairline bg-bg-primary/80 p-3 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-gold-accent">
                    <Coins className="h-3.5 w-3.5" />
                    การเงิน & โชคลาภ
                  </div>
                  <p className="mt-1 leading-relaxed text-text-secondary">
                    {drawnFortune.finance}
                  </p>
                </div>

                <div className="rounded-xl border border-border-hairline bg-bg-primary/80 p-3 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-gold-accent">
                    <Heart className="h-3.5 w-3.5" />
                    ความรัก & ครอบครัว
                  </div>
                  <p className="mt-1 leading-relaxed text-text-secondary">
                    {drawnFortune.love}
                  </p>
                </div>

                <div className="rounded-xl border border-border-hairline bg-bg-primary/80 p-3 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-gold-accent">
                    <HeartPulse className="h-3.5 w-3.5" />
                    สุขภาพ & จิตใจ
                  </div>
                  <p className="mt-1 leading-relaxed text-text-secondary">
                    {drawnFortune.health}
                  </p>
                </div>
              </div>

              {/* Advice + Recommended Chant */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gold-accent/45 bg-bg-surface p-3.5 text-xs">
                <div className="max-w-md space-y-0.5 text-balance-thai">
                  <div className="font-bold text-gold-accent">
                    ข้อคิดเสริมมงคล:
                  </div>
                  <div className="text-text-secondary">
                    {drawnFortune.luckyAdvice}
                  </div>
                </div>

                <Link
                  href={`/practice/${drawnFortune.recommendedChantSlug}`}
                  className="btn-tactile-primary px-3.5 py-2 text-xs"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  สวด {drawnFortune.recommendedChantTitle}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ) : (
            <div className="card-surface flex h-full min-h-72 flex-col items-center justify-center p-8 text-center">
              <ScrollText className="h-12 w-12 text-gold-accent/70" />
              <h2 className="mt-3 text-lg font-bold text-text-primary">
                พร้อมรับใบบอกชะตาประจำวันทั้ง ๓๐ ใบ
              </h2>
              <p className="text-balance-thai mt-1.5 max-w-md text-xs leading-relaxed text-text-secondary sm:text-sm">
                กดปุ่ม <strong className="text-gold-accent">“เขย่ากระบอกเซียมซี”</strong>{" "}
                ด้านซ้าย เพื่อเสี่ยงติ้วไม้ไผ่รับคำทำนาย กลอนมงคล และบทสวดมนต์ที่เหมาะกับคุณวันนี้
                (หรือเปิดดูทั้ง ๓๐ ใบจากสารบัญด้านบน)
              </p>
            </div>
          )}
        </section>
      </div>

      {/* Expandable Full 30-Slip Directory */}
      {showAllIndex && (
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">
            สารบัญใบเซียมซีครบทั้ง ๓๐ ใบ (แตะเพื่อเปิดอ่าน)
          </h2>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-5">
            {SIAMSI_FORTUNES.map((f) => (
              <button
                key={f.number}
                type="button"
                onClick={() => {
                  setDrawnFortune(f);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className={`card-surface p-3 text-left text-xs transition-all hover:border-gold-accent ${
                  drawnFortune?.number === f.number
                    ? "border-2 border-gold-accent bg-gold-soft/55"
                    : ""
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-label text-gold-accent">
                    ใบที่ {toThaiDigits(f.number)}
                  </span>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${getLuckBadgeStyle(
                      f.luckLevel
                    )}`}
                  >
                    {f.luckLevel}
                  </span>
                </div>
                <div className="mt-1 line-clamp-1 font-bold text-text-primary">
                  {f.title.replace(/^ใบที่ [๐-๙]+ — /, "")}
                </div>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
