"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  CalendarCheck2,
  Check,
  Coins,
  Copy,
  Heart,
  HeartPulse,
  History,
  Lock,
  ScrollText,
  Sparkles,
} from "lucide-react";
import {
  SIAMSI_FORTUNES,
  SiamsiFortune,
  SiamsiLuckLevel,
} from "@/data/siamsi";
import { getTodayDateString } from "@/lib/storage";
import { toThaiDigits } from "@/lib/thai-digits";
import { playTempleBell } from "@/lib/temple-bell";

const SIAMSI_HISTORY_KEY = "mantraquest_siamsi_history_v1";
const SIAMSI_DAILY_KEY = "mantraquest_siamsi_daily_v1";

type OracleMode = "siamsi" | "pingpong";

interface SiamsiHistoryEntry {
  number: number;
  title: string;
  luckLevel: SiamsiLuckLevel;
  drawnAt: string;
  mode?: OracleMode;
}

interface DailyOracleRecord {
  date: string;
  siamsiNumber?: number;
  siamsiAt?: string;
  pingpongNumber?: number;
  pingpongAt?: string;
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

function PingpongJarSvg({
  drawnNumber,
  isDrawing,
}: {
  drawnNumber: number | null;
  isDrawing: boolean;
}) {
  const jarBalls = [
    { cx: 56, cy: 59, r: 7.2, fill: "#fef3c7", stroke: "#b45309", label: "๒" },
    { cx: 68, cy: 56, r: 7.4, fill: "#ffffff", stroke: "#78350f", label: "๙" },
    { cx: 81, cy: 55, r: 7.6, fill: "#fde68a", stroke: "#92400e", label: "๑๔" },
    { cx: 94, cy: 57, r: 7.2, fill: "#fffbeb", stroke: "#78350f", label: "๒๑" },
    { cx: 105, cy: 60, r: 7.0, fill: "#fed7aa", stroke: "#9a3412", label: "๗" },
    { cx: 63, cy: 64, r: 7.3, fill: "#fef08a", stroke: "#854d0e", label: "๑๙" },
    { cx: 76, cy: 63, r: 7.5, fill: "#fff7ed", stroke: "#78350f", label: "๒๘" },
    { cx: 90, cy: 64, r: 7.3, fill: "#fde68a", stroke: "#92400e", label: "๓" },
  ];

  return (
    <svg
      viewBox="0 0 160 175"
      fill="none"
      aria-hidden="true"
      className={`h-48 w-40 drop-shadow-md transition-transform duration-300 ${
        isDrawing ? "rotate-6 scale-105" : "rotate-0"
      }`}
    >
      <defs>
        <linearGradient id="jarClayBody" x1="28" y1="90" x2="132" y2="90" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6e2c0b" />
          <stop offset="22%" stopColor="#b85a22" />
          <stop offset="48%" stopColor="#d97c38" />
          <stop offset="78%" stopColor="#9c4518" />
          <stop offset="100%" stopColor="#582107" />
        </linearGradient>
        <radialGradient id="luckyBallGrad" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="55%" stopColor="#fef3c7" />
          <stop offset="100%" stopColor="#d9a441" />
        </radialGradient>
        <clipPath id="jarMouthClip">
          <ellipse cx="80" cy="56" rx="33" ry="18" />
        </clipPath>
      </defs>

      {/* Ground shadow */}
      <ellipse cx="80" cy="161" rx="41" ry="7.5" fill="rgba(90, 45, 12, 0.22)" />

      {/* Layer 1: Dark Interior Mouth & Back Rim of Clay Jar */}
      <ellipse cx="80" cy="60" rx="33" ry="10" fill="#231006" />
      <path
        d="M 47 60 A 33 10 0 0 1 113 60"
        stroke="#e7a668"
        strokeWidth="2.8"
        fill="none"
      />

      {/* Layer 2: Numbered Ping-Pong Balls Resting INSIDE the Jar Mouth */}
      <g clipPath="url(#jarMouthClip)">
        {jarBalls.map((b, i) => (
          <g key={i}>
            <circle
              cx={b.cx}
              cy={b.cy}
              r={b.r}
              fill={b.fill}
              stroke={b.stroke}
              strokeWidth="0.9"
            />
            <circle cx={b.cx - 2.2} cy={b.cy - 2.2} r="1.6" fill="#ffffff" opacity="0.85" />
            <text
              x={b.cx}
              y={b.cy + 2.5}
              textAnchor="middle"
              fill="#5c2b0a"
              fontSize="5.8"
              fontWeight="700"
            >
              {b.label}
            </text>
          </g>
        ))}
      </g>

      {/* Drawn / Lifted Lucky Ping-Pong Ball Above the Jar */}
      <g
        transform={
          drawnNumber && !isDrawing ? "translate(0 -16)" : "translate(0 16) scale(0.75)"
        }
        style={{
          transformOrigin: "80px 36px",
          opacity: drawnNumber && !isDrawing ? 1 : 0,
        }}
        className="transition-all duration-500"
      >
        <circle cx="80" cy="40" r="17.5" fill="rgba(217, 164, 65, 0.28)" />
        <circle
          cx="80"
          cy="40"
          r="14"
          fill="url(#luckyBallGrad)"
          stroke="#925810"
          strokeWidth="1.5"
        />
        <ellipse
          cx="74.5"
          cy="34"
          rx="3.8"
          ry="2.1"
          transform="rotate(-25 74.5 34)"
          fill="#ffffff"
          opacity="0.9"
        />
        <text
          x="80"
          y="44.5"
          textAnchor="middle"
          fill="#5c2c08"
          fontSize="12"
          fontWeight="800"
        >
          {drawnNumber ? toThaiDigits(drawnNumber) : ""}
        </text>
      </g>

      {/* Layer 3: Glazed Curved Belly of Thai Dragon/Earthenware Jar (โอ่งมงคล) */}
      <path
        d="M 47 60 A 33 10 0 0 0 113 60 C 122 72, 134 90, 132 114 C 130 136, 118 148, 112 156 A 32 9 0 0 1 48 156 C 42 148, 30 136, 28 114 C 26 90, 38 72, 47 60 Z"
        fill="url(#jarClayBody)"
        stroke="#4f1e07"
        strokeWidth="2.1"
      />

      {/* Ceramic Glaze Specular Highlight */}
      <path
        d="M 42 82 C 36 98, 36 120, 44 138"
        stroke="#f7c896"
        strokeWidth="3.2"
        strokeLinecap="round"
        opacity="0.34"
      />

      {/* Front Rolled Mouth Lip Overlapping Interior Ping-Pong Balls */}
      <path
        d="M 45 60 A 35 10.5 0 0 0 115 60"
        stroke="#eaa86a"
        strokeWidth="3.6"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M 47 64.5 A 33 9.5 0 0 0 113 64.5"
        stroke="#5c2308"
        strokeWidth="1.6"
        fill="none"
      />

      {/* Traditional Shoulder Wave Band Motif */}
      <path
        d="M 38 82 Q 52 88, 66 82 T 94 82 T 122 82"
        stroke="#f1be82"
        strokeWidth="1.6"
        opacity="0.72"
        fill="none"
      />
      <path
        d="M 35 88 Q 52 94, 68 88 T 96 88 T 125 88"
        stroke="#5c2308"
        strokeWidth="1.2"
        opacity="0.55"
        fill="none"
      />

      {/* Base Foot Ring */}
      <path
        d="M 48 156 A 32 9 0 0 0 112 156"
        stroke="#451905"
        strokeWidth="2.4"
        fill="none"
      />

      {/* Center Embossed Gold Seal Medallion */}
      <circle
        cx="80"
        cy="118"
        r="15.5"
        fill="#4f1e07"
        stroke="#eab96a"
        strokeWidth="2.2"
      />
      <text
        x="80"
        y="123"
        textAnchor="middle"
        fill="#fbe7b2"
        fontSize="12"
        fontWeight="700"
      >
        {drawnNumber && !isDrawing ? toThaiDigits(drawnNumber) : "โอ่ง"}
      </text>
    </svg>
  );
}

export default function SiamsiPage() {
  const [mode, setMode] = useState<OracleMode>("siamsi");
  const [todayDate, setTodayDate] = useState<string>("");
  const [dailyRecord, setDailyRecord] = useState<DailyOracleRecord>({ date: "" });
  const [isShaking, setIsShaking] = useState(false);
  const [previewFortune, setPreviewFortune] = useState<SiamsiFortune | null>(null);
  const [copied, setCopied] = useState(false);
  const [showAllIndex, setShowAllIndex] = useState(false);
  const [history, setHistory] = useState<SiamsiHistoryEntry[]>([]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const today = getTodayDateString();
      setTodayDate(today);

      try {
        const rawDaily = localStorage.getItem(SIAMSI_DAILY_KEY);
        if (rawDaily) {
          const parsedDaily = JSON.parse(rawDaily) as DailyOracleRecord;
          if (parsedDaily && parsedDaily.date === today) {
            setDailyRecord(parsedDaily);
          } else {
            setDailyRecord({ date: today });
          }
        } else {
          setDailyRecord({ date: today });
        }
      } catch {
        setDailyRecord({ date: today });
      }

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

  const currentDailyNumber =
    todayDate && dailyRecord.date === todayDate
      ? mode === "siamsi"
        ? dailyRecord.siamsiNumber
        : dailyRecord.pingpongNumber
      : undefined;

  const currentDailyFortune =
    typeof currentDailyNumber === "number"
      ? (SIAMSI_FORTUNES.find((f) => f.number === currentDailyNumber) ?? null)
      : null;

  const displayedFortune = previewFortune ?? currentDailyFortune;
  const hasDrawnTodayInMode = typeof currentDailyNumber === "number";

  const handleDrawOracle = () => {
    if (isShaking || hasDrawnTodayInMode) return;
    setIsShaking(true);
    setCopied(false);
    setPreviewFortune(null);
    playTempleBell("bead");

    setTimeout(() => {
      playTempleBell("bead");
    }, 320);

    setTimeout(() => {
      const today = getTodayDateString();
      const idx = Math.floor(Math.random() * SIAMSI_FORTUNES.length);
      const chosen = SIAMSI_FORTUNES[idx] ?? SIAMSI_FORTUNES[0];
      const drawnAt = new Date().toLocaleTimeString("th-TH", {
        hour: "2-digit",
        minute: "2-digit",
      });

      setTodayDate(today);
      setDailyRecord((prev) => {
        const base: DailyOracleRecord =
          prev.date === today ? { ...prev } : { date: today };
        const updated: DailyOracleRecord =
          mode === "siamsi"
            ? { ...base, siamsiNumber: chosen.number, siamsiAt: drawnAt }
            : { ...base, pingpongNumber: chosen.number, pingpongAt: drawnAt };
        try {
          localStorage.setItem(SIAMSI_DAILY_KEY, JSON.stringify(updated));
        } catch {
          // ignore
        }
        return updated;
      });

      setIsShaking(false);
      playTempleBell("complete");

      const entry: SiamsiHistoryEntry = {
        number: chosen.number,
        title: chosen.title,
        luckLevel: chosen.luckLevel,
        drawnAt,
        mode,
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
    if (!displayedFortune) return;
    const text = `${displayedFortune.title} (${displayedFortune.luckLevel})\n${displayedFortune.poem.join("\n")}\nคำทำนาย: ${displayedFortune.overall}\nข้อแนะนำ: ${displayedFortune.luckyAdvice}`;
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
            เสี่ยงเซียมซี & ล้วงปิงปองในโอ่ง (๓๐ ใบ)
          </h1>
          <p className="text-balance-thai max-w-2xl text-sm leading-relaxed text-text-secondary">
            ตั้งจิตอธิษฐานให้สงบ เลือกเขย่ากระบอกไม้ไผ่เซียมซีหรือล้วงลูกปิงปองในโอ่งมงคล
            ใช้ใบทำนายชุดเดียวกันครบ{" "}
            <strong className="text-gold-accent">๓๐ ใบ</strong>{" "}
            จำกัดการเสี่ยง{" "}
            <strong className="text-gold-accent">วันละ ๑ ครั้งต่อรูปแบบ</strong>{" "}
            เพื่อให้ยึดคำทำนายเป็นเครื่องเตือนสติตลอดวัน
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAllIndex((s) => !s)}
          className="btn-tactile-secondary px-4 py-2 text-xs sm:text-sm"
        >
          <ScrollText className="h-4 w-4 text-gold-accent" />
          {showAllIndex ? "ซ่อนสารบัญทั้ง ๓๐ ใบ" : "เปิดอ่านสารบัญทั้ง ๓๐ ใบ"}
        </button>
      </div>

      {/* Mode Switcher Tabs: Siamsi Bamboo Cup vs Ping-Pong Ball Jar */}
      <div
        role="tablist"
        aria-label="เลือกรูปแบบการเสี่ยงทายประจำวัน"
        className="flex flex-wrap gap-2"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "siamsi"}
          onClick={() => {
            setMode("siamsi");
            setPreviewFortune(null);
            setCopied(false);
          }}
          className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition-all sm:text-sm ${
            mode === "siamsi"
              ? "border-gold-accent bg-gold-accent text-white shadow-sm"
              : "border-border-hairline bg-bg-surface text-text-secondary hover:border-gold-accent/60 hover:text-text-primary"
          }`}
        >
          <ScrollText className="h-4 w-4" />
          <span>เสี่ยงเซียมซี (กระบอกไม้ไผ่)</span>
          {todayDate &&
            dailyRecord.date === todayDate &&
            typeof dailyRecord.siamsiNumber === "number" && (
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] ${
                  mode === "siamsi"
                    ? "bg-white/20 text-white"
                    : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                }`}
              >
                ✓ ใบที่ {toThaiDigits(dailyRecord.siamsiNumber)}
              </span>
            )}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={mode === "pingpong"}
          onClick={() => {
            setMode("pingpong");
            setPreviewFortune(null);
            setCopied(false);
          }}
          className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition-all sm:text-sm ${
            mode === "pingpong"
              ? "border-gold-accent bg-gold-accent text-white shadow-sm"
              : "border-border-hairline bg-bg-surface text-text-secondary hover:border-gold-accent/60 hover:text-text-primary"
          }`}
        >
          <Sparkles className="h-4 w-4" />
          <span>ล้วงปิงปองในโอ่ง (๓๐ ลูก)</span>
          {todayDate &&
            dailyRecord.date === todayDate &&
            typeof dailyRecord.pingpongNumber === "number" && (
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] ${
                  mode === "pingpong"
                    ? "bg-white/20 text-white"
                    : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                }`}
              >
                ✓ ลูกที่ {toThaiDigits(dailyRecord.pingpongNumber)}
              </span>
            )}
        </button>
      </div>

      {/* Main Interactive Siamsi Studio */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Shaker / Jar Panel */}
        <section className="card-surface flex flex-col items-center justify-between space-y-5 border-gold-accent/40 bg-gradient-to-br from-bg-surface via-bg-surface to-gold-soft/45 p-6 text-center lg:col-span-5">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-gold-accent">
              <CalendarCheck2 className="h-4 w-4" />
              <span>เสี่ยงได้วันละ ๑ ครั้ง • นึกถึงคุณพระรัตนตรัย</span>
            </div>
            <h2 className="text-lg font-bold text-text-primary">
              {mode === "siamsi"
                ? "กระบอกไม้ไผ่เซียมซีมงคล"
                : "โอ่งมงคลล้วงปิงปองเสี่ยงทาย"}
            </h2>
          </div>

          {/* Authentic Interactive Oracle Vessel SVG: Bamboo Cup OR Ping-Pong Jar */}
          <div
            className={`relative flex h-52 w-44 items-center justify-center transition-transform ${
              isShaking ? "animate-bounce" : ""
            }`}
          >
            {mode === "siamsi" ? (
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
                    currentDailyFortune && !isShaking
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
                  {currentDailyFortune && !isShaking
                    ? toThaiDigits(currentDailyFortune.number)
                    : "๓๐"}
                </text>
              </svg>
            ) : (
              <PingpongJarSvg
                drawnNumber={currentDailyFortune?.number ?? null}
                isDrawing={isShaking}
              />
            )}
          </div>

          <div className="w-full space-y-2">
            <button
              type="button"
              disabled={isShaking || hasDrawnTodayInMode}
              onClick={handleDrawOracle}
              className={`w-full py-3.5 text-sm ${
                hasDrawnTodayInMode
                  ? "btn-tactile-secondary cursor-not-allowed opacity-85"
                  : "btn-tactile-primary"
              }`}
            >
              {hasDrawnTodayInMode ? (
                <Lock className="h-4 w-4 text-gold-accent" />
              ) : (
                <ScrollText className="h-4 w-4" />
              )}
              {isShaking
                ? mode === "siamsi"
                  ? "กำลังเขย่าติ้วเซียมซี..."
                  : "กำลังอธิษฐานล้วงปิงปองในโอ่ง..."
                : hasDrawnTodayInMode
                  ? mode === "siamsi"
                    ? `วันนี้เสี่ยงเซียมซีแล้ว (ใบที่ ${toThaiDigits(currentDailyNumber!)})`
                    : `วันนี้ล้วงปิงปองแล้ว (หมายเลข ${toThaiDigits(currentDailyNumber!)})`
                  : mode === "siamsi"
                    ? "ตั้งจิตอธิษฐาน • เขย่ากระบอกเซียมซี"
                    : "ตั้งจิตอธิษฐาน • ล้วงปิงปองในโอ่ง"}
            </button>

            {hasDrawnTodayInMode && (
              <p className="text-[11px] font-bold text-text-muted">
                กำหนดสิทธิ์เสี่ยงได้วันละ ๑ ครั้งต่อรูปแบบ • กลับมาเสี่ยงใหม่ได้พรุ่งนี้
                {previewFortune && currentDailyFortune && (
                  <button
                    type="button"
                    onClick={() => setPreviewFortune(null)}
                    className="ml-2 text-gold-accent underline underline-offset-2"
                  >
                    กลับดูผลวันนี้
                  </button>
                )}
              </p>
            )}
          </div>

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
                      if (found) setPreviewFortune(found);
                    }}
                    className="rounded-lg border border-border-hairline bg-bg-primary px-2.5 py-1 text-[11px] font-bold text-text-secondary hover:border-gold-accent hover:text-gold-accent"
                  >
                    {h.mode === "pingpong" ? "ปิงปอง" : "เซียมซี"}{" "}
                    {toThaiDigits(h.number)} ({h.drawnAt})
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Fortune Slip Result Card */}
        <section className="lg:col-span-7">
          {displayedFortune ? (
            <article className="card-surface relative overflow-hidden border-2 border-rose-700/40 bg-gradient-to-b from-bg-surface to-rose-500/5 p-5 shadow-md sm:p-7">
              {previewFortune && (
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gold-accent/40 bg-gold-soft/55 px-3 py-2 text-[11px] font-bold text-text-secondary">
                  <span>
                    กำลังอ่านคำทำนายจากสารบัญ/ประวัติ (ไม่เปลี่ยนผลเสี่ยงประจำวันนี้)
                  </span>
                  {currentDailyFortune && (
                    <button
                      type="button"
                      onClick={() => setPreviewFortune(null)}
                      className="text-gold-accent underline underline-offset-2"
                    >
                      ดูผลวันนี้ (ใบที่ {toThaiDigits(currentDailyFortune.number)})
                    </button>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border-hairline pb-4">
                <div>
                  <span className="text-xs font-bold text-rose-700 dark:text-rose-400">
                    {previewFortune
                      ? "คำทำนายอ้างอิง • วัดมณฑลธรรม (ชุด ๓๐ ใบ)"
                      : mode === "pingpong"
                        ? "ผลล้วงปิงปองในโอ่งประจำวันนี้ • ชุด ๓๐ ใบ"
                        : "ผลเสี่ยงเซียมซีประจำวันนี้ • ชุด ๓๐ ใบ"}
                  </span>
                  <h2 className="mt-1 text-xl font-bold text-text-primary sm:text-2xl">
                    {displayedFortune.title}
                  </h2>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full border px-3 py-1 font-label text-xs ${getLuckBadgeStyle(
                      displayedFortune.luckLevel
                    )}`}
                  >
                    ระดับดวง: {displayedFortune.luckLevel}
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
                {displayedFortune.poem.map((line, i) => (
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
                {displayedFortune.overall}
              </p>

              {/* 4 Aspect Grid */}
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-border-hairline bg-bg-primary/80 p-3 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-gold-accent">
                    <Briefcase className="h-3.5 w-3.5" />
                    การงาน & การเรียน
                  </div>
                  <p className="mt-1 leading-relaxed text-text-secondary">
                    {displayedFortune.work}
                  </p>
                </div>

                <div className="rounded-xl border border-border-hairline bg-bg-primary/80 p-3 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-gold-accent">
                    <Coins className="h-3.5 w-3.5" />
                    การเงิน & โชคลาภ
                  </div>
                  <p className="mt-1 leading-relaxed text-text-secondary">
                    {displayedFortune.finance}
                  </p>
                </div>

                <div className="rounded-xl border border-border-hairline bg-bg-primary/80 p-3 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-gold-accent">
                    <Heart className="h-3.5 w-3.5" />
                    ความรัก & ครอบครัว
                  </div>
                  <p className="mt-1 leading-relaxed text-text-secondary">
                    {displayedFortune.love}
                  </p>
                </div>

                <div className="rounded-xl border border-border-hairline bg-bg-primary/80 p-3 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-gold-accent">
                    <HeartPulse className="h-3.5 w-3.5" />
                    สุขภาพ & จิตใจ
                  </div>
                  <p className="mt-1 leading-relaxed text-text-secondary">
                    {displayedFortune.health}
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
                    {displayedFortune.luckyAdvice}
                  </div>
                </div>

                <Link
                  href={`/practice/${displayedFortune.recommendedChantSlug}`}
                  className="btn-tactile-primary px-3.5 py-2 text-xs"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  สวด {displayedFortune.recommendedChantTitle}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ) : (
            <div className="card-surface flex h-full min-h-72 flex-col items-center justify-center p-8 text-center">
              <ScrollText className="h-12 w-12 text-gold-accent/70" />
              <h2 className="mt-3 text-lg font-bold text-text-primary">
                {mode === "siamsi"
                  ? "พร้อมเสี่ยงเซียมซีประจำวัน (วันละ ๑ ครั้ง)"
                  : "พร้อมล้วงปิงปองในโอ่งประจำวัน (วันละ ๑ ครั้ง)"}
              </h2>
              <p className="text-balance-thai mt-1.5 max-w-md text-xs leading-relaxed text-text-secondary sm:text-sm">
                กดปุ่ม{" "}
                <strong className="text-gold-accent">
                  {mode === "siamsi"
                    ? "“เขย่ากระบอกเซียมซี”"
                    : "“ล้วงปิงปองในโอ่ง”"}
                </strong>{" "}
                ด้านซ้าย เพื่อรับคำทำนายจากใบทำนายชุดเดียวกันทั้ง ๓๐ ใบ
                (จำกัดเสี่ยงวันละ ๑ ครั้งต่อรูปแบบ)
              </p>
            </div>
          )}
        </section>
      </div>

      {/* Expandable Full 30-Slip Directory */}
      {showAllIndex && (
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-text-primary">
            สารบัญคำทำนายทั้ง ๓๐ ใบ (แตะเพื่ออ่านประกอบ — ไม่เปลี่ยนผลเสี่ยงประจำวัน)
          </h2>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-5">
            {SIAMSI_FORTUNES.map((f) => (
              <button
                key={f.number}
                type="button"
                onClick={() => {
                  setPreviewFortune(f);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className={`card-surface p-3 text-left text-xs transition-all hover:border-gold-accent ${
                  displayedFortune?.number === f.number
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
