"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Minus,
  Plus,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Chant } from "@/types/chant";
import { useApp } from "@/context/AppContext";
import { toThaiDigits } from "@/lib/thai-digits";
import { playTempleBell } from "@/lib/temple-bell";
import { MalaRingIcon } from "@/components/SacredOrnaments";

interface MalaBeadCounterProps {
  chant: Chant;
  enableSpaceShortcut?: boolean;
}

const ITIPISO_PRESETS = [3, 9, 27, 54, 108];

const DAY_INDEX_TO_ID = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday-day",
  "thursday",
  "friday",
  "saturday",
];

export function MalaBeadCounter({
  chant,
  enableSpaceShortcut = true,
}: MalaBeadCounterProps) {
  const { settings, resolvedTheme, progress, completeMalaChant, mounted } =
    useApp();
  const isYantKrophet = chant.slug === "yant-krophet";

  const dayLines = useMemo(
    () => chant.lines.filter((l) => Boolean(l.dayColor)),
    [chant.lines]
  );

  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showChantText, setShowChantText] = useState(true);

  // Day-color Mala state (Yant Kroh Phet)
  const [selectedDayId, setSelectedDayId] = useState<string>("monday");
  const [todayDayId, setTodayDayId] = useState<string | null>(null);
  const [dayCounts, setDayCounts] = useState<Record<string, number>>({});

  // 108 Mala state (Itipiso)
  const [target108, setTarget108] = useState<number>(108);
  const [count108, setCount108] = useState<number>(0);

  // Reward feedback after finishing a mala session
  const [rewardCard, setRewardCard] = useState<{
    earnedPoints: number;
    blessingText: string;
    roundsCompleted: number;
  } | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        if (isYantKrophet) {
          const detectedToday = DAY_INDEX_TO_ID[new Date().getDay()] ?? "monday";
          setTodayDayId(detectedToday);
          const raw = localStorage.getItem("mantraquest_yant_mala_v1");
          if (raw) {
            const parsed = JSON.parse(raw) as {
              selectedDayId?: string;
              dayCounts?: Record<string, number>;
            };
            setSelectedDayId(parsed.selectedDayId || detectedToday);
            if (parsed.dayCounts) {
              setDayCounts(parsed.dayCounts);
            }
          } else {
            setSelectedDayId(detectedToday);
          }
        } else {
          const raw = localStorage.getItem(
            `mantraquest_mala_108_v1::${chant.slug}`
          );
          if (raw) {
            const parsed = JSON.parse(raw) as {
              target?: number;
              count?: number;
            };
            if (typeof parsed.target === "number" && parsed.target >= 1) {
              setTarget108(parsed.target);
            }
            if (typeof parsed.count === "number" && parsed.count >= 0) {
              setCount108(parsed.count);
            }
          }
        }
      } catch {
        // ignore malformed storage
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [chant.slug, isYantKrophet]);

  const persistDayState = useCallback(
    (nextDayId: string, nextCounts: Record<string, number>) => {
      try {
        localStorage.setItem(
          "mantraquest_yant_mala_v1",
          JSON.stringify({ selectedDayId: nextDayId, dayCounts: nextCounts })
        );
      } catch {
        // ignore quota errors
      }
    },
    []
  );

  const persist108State = useCallback(
    (nextTarget: number, nextCount: number) => {
      try {
        localStorage.setItem(
          `mantraquest_mala_108_v1::${chant.slug}`,
          JSON.stringify({ target: nextTarget, count: nextCount })
        );
      } catch {
        // ignore quota errors
      }
    },
    [chant.slug]
  );

  const selectedDayLine = useMemo(() => {
    return (
      dayLines.find((l) => l.dayColor?.id === selectedDayId) ?? dayLines[0]
    );
  }, [dayLines, selectedDayId]);

  const activeDayColor = selectedDayLine?.dayColor;
  const activeHex = activeDayColor
    ? resolvedTheme === "dark"
      ? activeDayColor.darkHex
      : activeDayColor.hex
    : "#9c6f18";

  const currentCount = isYantKrophet
    ? dayCounts[activeDayColor?.id ?? "monday"] ?? 0
    : count108;
  const currentTarget = isYantKrophet
    ? activeDayColor?.japaCount ?? 15
    : target108;
  const isCompleted = currentCount >= currentTarget && currentTarget > 0;

  const handleIncrement = useCallback(() => {
    if (isYantKrophet && activeDayColor) {
      const id = activeDayColor.id;
      const target = activeDayColor.japaCount;
      const prev = dayCounts[id] ?? 0;
      if (prev >= target) return;

      const nextVal = Math.min(target, prev + 1);
      const nextMap = { ...dayCounts, [id]: nextVal };
      setDayCounts(nextMap);
      persistDayState(id, nextMap);

      const justFinished = nextVal >= target;
      if (soundEnabled) {
        playTempleBell(justFinished ? "complete" : "bead");
      }
      if (justFinished) {
        const res = completeMalaChant({
          slug: chant.slug,
          targetRounds: target,
          dayId: id,
          dayLabel: activeDayColor.day,
        });
        setRewardCard({ ...res, roundsCompleted: target });
      }
    } else {
      if (count108 >= target108) return;
      const nextVal = Math.min(target108, count108 + 1);
      setCount108(nextVal);
      persist108State(target108, nextVal);

      const justFinished = nextVal >= target108;
      if (soundEnabled) {
        playTempleBell(justFinished ? "complete" : "bead");
      }
      if (justFinished) {
        const res = completeMalaChant({
          slug: chant.slug,
          targetRounds: target108,
        });
        setRewardCard({ ...res, roundsCompleted: target108 });
      }
    }
  }, [
    activeDayColor,
    chant.slug,
    completeMalaChant,
    count108,
    dayCounts,
    isYantKrophet,
    persist108State,
    persistDayState,
    soundEnabled,
    target108,
  ]);

  const handleDecrement = () => {
    if (isYantKrophet && activeDayColor) {
      const id = activeDayColor.id;
      const nextVal = Math.max(0, (dayCounts[id] ?? 0) - 1);
      const nextMap = { ...dayCounts, [id]: nextVal };
      setDayCounts(nextMap);
      persistDayState(id, nextMap);
    } else {
      const nextVal = Math.max(0, count108 - 1);
      setCount108(nextVal);
      persist108State(target108, nextVal);
    }
    setRewardCard(null);
  };

  const handleReset = () => {
    if (isYantKrophet && activeDayColor) {
      const id = activeDayColor.id;
      const nextMap = { ...dayCounts, [id]: 0 };
      setDayCounts(nextMap);
      persistDayState(id, nextMap);
    } else {
      setCount108(0);
      persist108State(target108, 0);
    }
    setRewardCard(null);
  };

  useEffect(() => {
    if (!enableSpaceShortcut) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== "Space") return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "BUTTON") return;
      e.preventDefault();
      handleIncrement();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [enableSpaceShortcut, handleIncrement]);

  const yantDaysDoneSet = new Set(
    mounted ? progress.malaStats?.yantDaysCompleted ?? [] : []
  );

  return (
    <div className="space-y-5">
      <section
        className="card-surface overflow-hidden transition-all"
        style={
          isYantKrophet
            ? {
                borderColor: `${activeHex}80`,
                boxShadow: `0 4px 16px ${activeHex}18`,
              }
            : undefined
        }
      >
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-hairline/70 bg-bg-primary/65 px-4 py-3.5 sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <MalaRingIcon
              className="h-5 w-5 shrink-0"
            />
            <span className="font-label text-sm font-bold text-text-primary sm:text-base">
              {isYantKrophet
                ? `โหมดลูกประคำสีตามวันเกิด (${activeDayColor?.day ?? "ประจำวัน"} • ${toThaiDigits(currentCount)}/${toThaiDigits(currentTarget)} จบ)`
                : `โหมดลูกประคำภาวนา (${toThaiDigits(currentCount)} / ${toThaiDigits(currentTarget)} จบ)`}
            </span>
            {isCompleted && (
              <span className="inline-flex items-center gap-1 rounded-full bg-status-correct/15 px-2.5 py-0.5 text-[11px] font-bold text-status-correct">
                <CheckCircle2 className="h-3.5 w-3.5" />
                ครบจำนวนรอบแล้ว
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {mounted && (
              <span className="hidden rounded-full bg-gold-soft px-3 py-1 font-label text-xs text-gold-accent sm:inline-flex">
                {isYantKrophet
                  ? `ครบแล้ว ${toThaiDigits(yantDaysDoneSet.size)}/๘ วัน`
                  : `สะสมครบ ๑๐๘ จบ: ${toThaiDigits(progress.malaStats?.itipiso108Count ?? 0)} ครั้ง`}
              </span>
            )}
            <button
              type="button"
              onClick={() => setSoundEnabled((s) => !s)}
              className="btn-tactile-secondary px-2.5 py-1.5 text-xs"
              title={soundEnabled ? "ปิดเสียงเม็ดประคำ" : "เปิดเสียงเม็ดประคำ"}
            >
              {soundEnabled ? (
                <Volume2 className="h-3.5 w-3.5 text-gold-accent" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-text-muted" />
              )}
              <span>{soundEnabled ? "เสียงระฆัง" : "ปิดเสียง"}</span>
            </button>
          </div>
        </div>

        <div className="space-y-4 p-4 sm:p-6">
          {/* Mode-specific Controls */}
          {isYantKrophet ? (
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-text-muted">
                  เลือกวันเกิดเพื่อแสดงประคำสีประจำวันและสวดครบตามกำลังวัน (รับ +๑๕ แต้มสติ/วัน):
                </span>
                {activeDayColor && (
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-[11px] font-bold text-white shadow-xs"
                    style={{ backgroundColor: activeHex }}
                  >
                    <span className="h-2 w-2 rounded-full bg-white" />
                    {activeDayColor.colorName} • {activeDayColor.direction}
                  </span>
                )}
              </div>

              {/* 8 Day Selector Pills (including Wednesday Night) */}
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                {dayLines.map((line) => {
                  const dc = line.dayColor!;
                  const active = dc.id === activeDayColor?.id;
                  const hex = resolvedTheme === "dark" ? dc.darkHex : dc.hex;
                  const countForDay = dayCounts[dc.id] ?? 0;
                  const doneEarlier = yantDaysDoneSet.has(dc.id);
                  const doneCurrent = countForDay >= dc.japaCount;
                  const isToday = todayDayId === dc.id;

                  return (
                    <button
                      key={dc.id}
                      type="button"
                      onClick={() => {
                        setSelectedDayId(dc.id);
                        setRewardCard(null);
                        persistDayState(dc.id, dayCounts);
                      }}
                      className={`flex items-center justify-between gap-1.5 rounded-xl border px-2.5 py-2 text-left text-xs transition-all ${
                        active
                          ? "bg-bg-primary shadow-sm ring-2"
                          : "border-border-hairline bg-bg-surface hover:border-border-strong"
                      }`}
                      style={
                        active
                          ? {
                              borderColor: hex,
                              boxShadow: `0 0 0 2px ${hex}45`,
                            }
                          : undefined
                      }
                    >
                      <span className="flex min-w-0 items-center gap-1.5">
                        <span
                          className="h-3 w-3 shrink-0 rounded-full border border-black/15"
                          style={{ backgroundColor: hex }}
                        />
                        <span className="truncate font-bold text-text-primary">
                          {dc.day
                            .replace(" (กลางวัน)", " กลางวัน")
                            .replace(" (กลางคืน)", " กลางคืน")}
                        </span>
                      </span>
                      <span className="shrink-0 font-label text-[10px] text-text-muted">
                        {doneEarlier || doneCurrent
                          ? "✓ "
                          : isToday
                            ? "วันนี้ • "
                            : ""}
                        {toThaiDigits(dc.japaCount)} จบ
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Active Day Stanza Preview Card */}
              {selectedDayLine && activeDayColor && (
                <div
                  className="rounded-xl border p-4"
                  style={{
                    borderColor: `${activeHex}55`,
                    backgroundColor: `${activeHex}0e`,
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold" style={{ color: activeHex }}>
                      พระคาถา{activeDayColor.stanzaName} ({activeDayColor.day})
                    </span>
                    <span className="text-text-muted">
                      เป้าหมาย {toThaiDigits(activeDayColor.japaCount)} จบ
                    </span>
                  </div>
                  <p className="mt-2 text-xl font-bold text-text-primary sm:text-2xl">
                    {settings.scriptMode === "pali"
                      ? selectedDayLine.pali
                      : selectedDayLine.thai}
                  </p>
                  <p className="mt-1.5 text-xs text-text-secondary">
                    {selectedDayLine.note}
                  </p>
                </div>
              )}

              {/* Day-Colored Mala Beads Strand */}
              <div className="rounded-2xl border border-border-hairline bg-bg-primary/80 p-4">
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {Array.from({ length: currentTarget }).map((_, idx) => {
                    const lit = idx < currentCount;
                    const isCurrent = idx === currentCount && !isCompleted;
                    return (
                      <span
                        key={idx}
                        className={`flex h-8 w-8 items-center justify-center rounded-full font-label text-xs transition-all sm:h-9 sm:w-9 ${
                          lit
                            ? "scale-105 text-white shadow-sm"
                            : isCurrent
                              ? "scale-110 border-2 bg-bg-surface text-text-primary shadow-xs animate-pulse"
                              : "border bg-bg-surface text-text-muted opacity-70"
                        }`}
                        style={{
                          backgroundColor: lit ? activeHex : undefined,
                          borderColor: activeHex,
                        }}
                      >
                        {toThaiDigits(idx + 1)}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            /* 108-Round Itipiso Mala */
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs text-text-secondary">
                  ตั้งเป้าหมายจำนวนรอบ:{" "}
                  <strong className="text-gold-accent">
                    (สวดครบ ๑๐๘ จบ รับ +๕๐ แต้มสติ & สะสมพลังสติภาวนา!)
                  </strong>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {ITIPISO_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setTarget108(preset);
                        const clamped = Math.min(count108, preset);
                        setCount108(clamped);
                        setRewardCard(null);
                        persist108State(preset, clamped);
                      }}
                      className={`btn-tactile-secondary px-2.5 py-1 text-xs ${
                        target108 === preset ? "btn-tactile-active" : ""
                      }`}
                    >
                      {toThaiDigits(preset)} จบ
                    </button>
                  ))}
                  <div className="inline-flex items-center gap-1 rounded-xl border border-border-strong bg-bg-surface px-1.5 py-0.5 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        const nextT = Math.max(1, target108 - 1);
                        const clamped = Math.min(count108, nextT);
                        setTarget108(nextT);
                        setCount108(clamped);
                        persist108State(nextT, clamped);
                      }}
                      className="rounded p-1 hover:bg-bg-subtle"
                      aria-label="ลดเป้าหมาย"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="px-1 font-label text-gold-accent">
                      {toThaiDigits(target108)}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const nextT = Math.min(300, target108 + 1);
                        setTarget108(nextT);
                        persist108State(nextT, count108);
                      }}
                      className="rounded p-1 hover:bg-bg-subtle"
                      aria-label="เพิ่มเป้าหมาย"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>

              {/* 4 Quarter Indicators */}
              {target108 > 27 && (
                <div className="grid grid-cols-4 gap-1.5 text-center text-[11px]">
                  {[0, 1, 2, 3].map((q) => {
                    const start = q * 27 + 1;
                    const end = Math.min(target108, (q + 1) * 27);
                    if (start > target108) return null;
                    const qDone = currentCount >= end;
                    const qActive =
                      !qDone && currentCount >= q * 27 && currentCount < end;
                    return (
                      <div
                        key={q}
                        className={`rounded-lg border px-2 py-1 font-label ${
                          qDone
                            ? "border-status-correct/50 bg-status-correct/15 text-status-correct"
                            : qActive
                              ? "border-gold-accent bg-gold-soft text-gold-accent"
                              : "border-border-hairline bg-bg-primary text-text-muted"
                        }`}
                      >
                        ช่วง {toThaiDigits(q + 1)} ({toThaiDigits(start)}–
                        {toThaiDigits(end)})
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Full Simultaneous 108-Bead Grid */}
              <div className="rounded-2xl border border-border-hairline bg-bg-primary/80 p-3.5 sm:p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-text-muted">
                  <span>
                    ตารางลูกประคำทั้งหมด ({toThaiDigits(currentCount)}/
                    {toThaiDigits(currentTarget)} ลูก)
                  </span>
                  <span className="font-bold text-gold-accent">
                    {toThaiDigits(
                      Math.round((currentCount / Math.max(1, currentTarget)) * 100)
                    )}
                    %
                  </span>
                </div>

                <div
                  className={
                    currentTarget <= 12
                      ? "flex flex-wrap items-center justify-center gap-2"
                      : "grid grid-cols-6 gap-1.5 sm:grid-cols-9 sm:gap-2 md:grid-cols-12"
                  }
                >
                  {Array.from({ length: currentTarget }).map((_, idx) => {
                    const globalIdx = idx + 1;
                    const lit = idx < currentCount;
                    const isCurrent = idx === currentCount && !isCompleted;
                    const isQuarterMilestone =
                      currentTarget > 27 && globalIdx % 27 === 0;
                    const beadSizeClass =
                      currentTarget <= 12
                        ? "h-8 w-8 sm:h-9 sm:w-9"
                        : "aspect-square w-full max-w-[2.25rem] mx-auto";

                    if (isCurrent) {
                      return (
                        <button
                          key={globalIdx}
                          type="button"
                          onClick={handleIncrement}
                          title={`แตะเพื่อนับลูกประคำเม็ดที่ ${toThaiDigits(globalIdx)}`}
                          className={`flex items-center justify-center rounded-full border-2 border-gold-accent bg-bg-surface font-label text-[10px] font-bold text-gold-accent transition-transform hover:scale-110 animate-pulse sm:text-[11px] ${beadSizeClass}`}
                        >
                          {toThaiDigits(globalIdx)}
                        </button>
                      );
                    }

                    return (
                      <span
                        key={globalIdx}
                        title={
                          isQuarterMilestone
                            ? `ครบช่วงที่ ${toThaiDigits(globalIdx / 27)} (${toThaiDigits(globalIdx)} จบ)`
                            : `ลูกประคำเม็ดที่ ${toThaiDigits(globalIdx)}`
                        }
                        className={`flex items-center justify-center rounded-full border font-label text-[10px] transition-all sm:text-[11px] ${beadSizeClass} ${
                          lit
                            ? "border-gold-lip bg-gold-accent text-white shadow-xs dark:text-[#141210]"
                            : isQuarterMilestone
                              ? "border-gold-accent/70 bg-gold-soft/45 font-bold text-gold-accent"
                              : "border-border-strong bg-bg-surface text-text-muted"
                        }`}
                      >
                        {toThaiDigits(globalIdx)}
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Integrated Itipiso Chant Text (Only ห้องพุทธคุณ for itipiso-full Mala) */}
              <div className="rounded-xl border border-border-hairline bg-bg-primary/65">
                <button
                  type="button"
                  onClick={() => setShowChantText((s) => !s)}
                  className="flex w-full items-center justify-between px-4 py-2.5 text-xs font-bold text-gold-accent"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <BookOpen className="h-3.5 w-3.5" />
                    {chant.slug === "itipiso-full"
                      ? "บทสวดประกอบระหว่างนับประคำ (อิติปิโส เฉพาะห้องพุทธคุณ)"
                      : `บทสวดประกอบระหว่างนับประคำ (${chant.paliTitle})`}
                  </span>
                  {showChantText ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </button>
                {showChantText && (
                  <div className="space-y-2 border-t border-border-hairline/70 px-4 py-3 text-sm leading-relaxed text-text-primary">
                    {chant.slug === "itipiso-full" && (
                      <p className="rounded-lg border border-gold-accent/35 bg-gold-soft/50 px-3 py-1.5 text-xs font-bold text-gold-accent">
                        การสวดอิติปิโส ๑๐๘ จบ (หรือเท่าอายุ+๑) สวดเฉพาะ “ห้องพุทธคุณ” เพียงห้องเดียวต่อ ๑ เม็ดประคำ
                      </p>
                    )}
                    {(chant.slug === "itipiso-full"
                      ? chant.lines.filter((l) => l.id.startsWith("iti-buddha-"))
                      : chant.lines
                    ).map((line) => (
                      <p key={line.id} className="text-balance-thai">
                        {line.section && (
                          <span className="mr-1.5 text-[11px] text-gold-accent">
                            [{line.section}]
                          </span>
                        )}
                        {settings.scriptMode === "pali" ? line.pali : line.thai}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Reward & Blessing Card Upon Completing Rounds */}
          {isCompleted && (
            <div className="rounded-2xl border-2 border-status-correct/50 bg-status-correct/12 p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-status-correct">
                    <Sparkles className="h-4 w-4 shrink-0" />
                    <span>
                      สาธุ! ภาวนาครบ {toThaiDigits(currentTarget)} จบเรียบร้อยแล้ว
                    </span>
                  </div>
                  {rewardCard && (
                    <div className="space-y-1">
                      <div className="inline-flex items-center gap-1.5 rounded-full border border-gold-accent/45 bg-gold-soft px-3 py-0.5 text-xs font-bold text-gold-accent">
                        <Trophy className="h-3.5 w-3.5" />
                        ได้รับรางวัล +{toThaiDigits(rewardCard.earnedPoints)} แต้มสติ & บันทึกสถิติแล้ว!
                      </div>
                      <p className="text-balance-thai text-xs leading-relaxed text-text-primary sm:text-sm">
                        “{rewardCard.blessingText}”
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href="/achievements"
                    className="btn-tactile-secondary px-3 py-1.5 text-xs"
                  >
                    <Trophy className="h-3.5 w-3.5 text-gold-accent" />
                    ดูความสำเร็จ
                  </Link>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="btn-tactile-primary px-3.5 py-1.5 text-xs"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    สวดรอบถัดไป
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Action Bar */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleIncrement}
              disabled={isCompleted}
              className={`flex-1 py-3.5 text-xs sm:text-sm ${
                isCompleted
                  ? "btn-tactile-secondary cursor-default text-status-correct"
                  : "btn-tactile-primary"
              }`}
              style={
                isYantKrophet && !isCompleted
                  ? {
                      backgroundColor: activeHex,
                      borderColor: activeHex,
                      color: "#ffffff",
                    }
                  : undefined
              }
            >
              <MalaRingIcon className="h-4 w-4" />
              {isCompleted
                ? `สวดครบ ${toThaiDigits(currentTarget)} จบสมบูรณ์`
                : `แตะนับประคำ +๑ (จบที่ ${toThaiDigits(currentCount + 1)} / ${toThaiDigits(currentTarget)})`}
            </button>

            <button
              type="button"
              onClick={handleDecrement}
              disabled={currentCount <= 0}
              className="btn-tactile-secondary px-3.5 py-3.5 text-xs disabled:opacity-50"
              title="ย้อนกลับ ๑ เม็ด"
            >
              <Minus className="h-4 w-4" />
              ๑
            </button>

            <button
              type="button"
              onClick={handleReset}
              disabled={currentCount <= 0}
              className="btn-tactile-secondary px-3.5 py-3.5 text-xs disabled:opacity-50"
              title="ล้างตัวนับเริ่มใหม่"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
          {enableSpaceShortcut && !isCompleted && (
            <div className="text-center text-[11px] text-text-muted">
              เคล็ดลับ: กดปุ่ม{" "}
              <kbd className="rounded border border-border-strong px-1.5 py-0.5">
                แป้นเว้นวรรค
              </kbd>{" "}
              บนคีย์บอร์ดเพื่อนับประคำทีละเม็ดได้เช่นกัน
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
