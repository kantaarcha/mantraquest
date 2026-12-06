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

          {/* Authentic Segmented Bamboo Siamsi Shaker Cup SVG */}
          <div
            className={`relative flex h-52 w-44 items-center justify-center transition-transform ${
              isShaking ? "animate-bounce" : ""
            }`}
          >
            <svg
              viewBox="0 0 160 175"
              fill="none"
              aria-hidden="true"
              className={`h-48 w-40 drop-shadow-md transition-transform duration-300 ${
                isShaking ? "-rotate-12 scale-105" : "rotate-0"
              }`}
            >
              <defs>
                <linearGradient id="bambooBodyGrad" x1="48" y1="64" x2="112" y2="64" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#7c561f" />
                  <stop offset="28%" stopColor="#c5974f" />
                  <stop offset="55%" stopColor="#deb66e" />
                  <stop offset="82%" stopColor="#a77935" />
                  <stop offset="100%" stopColor="#6a4718" />
                </linearGradient>
                <linearGradient id="bambooStickGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#dcc48e" />
                  <stop offset="50%" stopColor="#f3e5bf" />
                  <stop offset="100%" stopColor="#c5a66a" />
                </linearGradient>
              </defs>

              {/* Layer 1: Hollow Interior Shadow & Back Rim */}
              <ellipse cx="80" cy="64" rx="32" ry="8.5" fill="#2e1c09" />
              <path
                d="M48 64 A 32 8.5 0 0 1 112 64"
                stroke="#dcb56c"
                strokeWidth="2.5"
                fill="none"
              />

              {/* Layer 2: Bundle of Slender Bamboo Sticks Seated INSIDE the Hollow Cup */}
              {[
                { x: 58, y: 26, rot: -11 },
                { x: 63, y: 21, rot: -7 },
                { x: 68, y: 27, rot: -4 },
                { x: 72, y: 19, rot: -2 },
                { x: 78, y: 25, rot: 1 },
                { x: 84, y: 20, rot: 3 },
                { x: 90, y: 26, rot: 7 },
                { x: 95, y: 22, rot: 10 },
                { x: 100, y: 29, rot: 13 },
              ].map((s, idx) => (
                <g key={idx} transform={`rotate(${s.rot} ${s.x} 68)`}>
                  <rect
                    x={s.x - 2.2}
                    y={s.y}
                    width="4.4"
                    height={70 - s.y}
                    rx="1.8"
                    fill="url(#bambooStickGrad)"
                    stroke="#8b6429"
                    strokeWidth="0.7"
                  />
                  {/* Traditional vermilion dipped tip */}
                  <rect
                    x={s.x - 2.2}
                    y={s.y}
                    width="4.4"
                    height="7.5"
                    rx="1.6"
                    fill="#9e3529"
                  />
                </g>
              ))}

              {/* Highlighted Rising Drawn Stick */}
              <g
                transform={
                  drawnFortune && !isShaking
                    ? "rotate(4 81 66) translate(0 -14)"
                    : "rotate(4 81 66)"
                }
                className="transition-transform duration-300"
              >
                <rect
                  x="78"
                  y="14"
                  width="6"
                  height="58"
                  rx="2.2"
                  fill="#faeec7"
                  stroke="#784f18"
                  strokeWidth="1"
                />
                <rect x="78" y="14" width="6" height="9" rx="2" fill="#b43426" />
              </g>

              {/* Layer 3: Front Curved Bamboo Exterior Covering Lower Stick Stems */}
              <path
                d="M 48 64 A 32 8.5 0 0 0 112 64 L 110 152 A 30 8.5 0 0 1 50 152 Z"
                fill="url(#bambooBodyGrad)"
                stroke="#5c3c11"
                strokeWidth="2"
              />

              {/* Subtle Vertical Bamboo Fibers */}
              <path d="M58 72L59 154" stroke="#5c3c11" strokeWidth="0.7" opacity="0.25" />
              <path d="M98 71L97 154" stroke="#5c3c11" strokeWidth="0.7" opacity="0.25" />

              {/* Front Bamboo Rim Lip */}
              <path
                d="M 48 64 A 32 8.5 0 0 0 112 64"
                stroke="#e7c67f"
                strokeWidth="2.4"
                fill="none"
              />

              {/* Authentic Carved Bamboo Node Joint Ring (ข้อปล้องไม้ไผ่) */}
              <path
                d="M 49 114 A 31 6 0 0 0 111 114"
                stroke="#4e320d"
                strokeWidth="2.6"
                fill="none"
              />
              <path
                d="M 49 116.5 A 31 6 0 0 0 111 116.5"
                stroke="#e3bd73"
                strokeWidth="1.2"
                fill="none"
              />

              {/* Base Shadow Rim */}
              <path
                d="M 50 152 A 30 8.5 0 0 0 110 152"
                stroke="#4a2e0b"
                strokeWidth="2.2"
                fill="none"
              />

              {/* Carved Wooden Medallion Showing Drawn Number */}
              <circle
                cx="80"
                cy="93"
                r="13.5"
                fill="#4a2e0d"
                stroke="#e5bd6c"
                strokeWidth="2"
              />
              <text
                x="80"
                y="98"
                textAnchor="middle"
                fill="#fae6b1"
                fontSize="12.5"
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
