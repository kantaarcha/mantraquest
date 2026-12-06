"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CircleDot,
  Minus,
  Plus,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Chant } from "@/types/chant";
import { useApp } from "@/context/AppContext";
import { toThaiDigits } from "@/lib/thai-digits";
import { playTempleBell } from "@/lib/temple-bell";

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
  enableSpaceShortcut = false,
}: MalaBeadCounterProps) {
  const { settings, resolvedTheme } = useApp();
  const isYantKrophet = chant.slug === "yant-krophet";

  const dayLines = useMemo(
    () => chant.lines.filter((l) => Boolean(l.dayColor)),
    [chant.lines]
  );

  const [expanded, setExpanded] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Day-color Mala state (Yant Kroh Phet)
  const [selectedDayId, setSelectedDayId] = useState<string>("monday");
  const [todayDayId, setTodayDayId] = useState<string | null>(null);
  const [dayCounts, setDayCounts] = useState<Record<string, number>>({});

  // 108 Mala state (Itipiso)
  const [target108, setTarget108] = useState<number>(108);
  const [count108, setCount108] = useState<number>(0);

  // Hydrate saved mala progress from localStorage after mount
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
            if (parsed.selectedDayId) {
              setSelectedDayId(parsed.selectedDayId);
            } else {
              setSelectedDayId(detectedToday);
            }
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
      const nextVal = Math.min(target, prev + 1);
      const nextMap = { ...dayCounts, [id]: nextVal };
      setDayCounts(nextMap);
      persistDayState(id, nextMap);
      if (soundEnabled && nextVal !== prev) {
        playTempleBell(nextVal >= target ? "complete" : "bead");
      }
    } else {
      const nextVal = Math.min(target108, count108 + 1);
      setCount108(nextVal);
      persist108State(target108, nextVal);
      if (soundEnabled && nextVal !== count108) {
        playTempleBell(nextVal >= target108 ? "complete" : "bead");
      }
    }
  }, [
    activeDayColor,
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
  };

  // Optional Spacebar tap shortcut only when NOT in Typing mode
  useEffect(() => {
    if (!enableSpaceShortcut || !expanded) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== "Space") return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "BUTTON") return;
      e.preventDefault();
      handleIncrement();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [enableSpaceShortcut, expanded, handleIncrement]);

  // Quarter-strand breakdown for 108-bead mala (27 beads x 4 segments)
  const segmentSize = target108 >= 27 ? 27 : target108;
  const activeSegmentIdx =
    currentCount >= currentTarget
      ? Math.max(0, Math.ceil(currentTarget / segmentSize) - 1)
      : Math.floor(currentCount / segmentSize);
  const beadsInSegment = Math.min(
    segmentSize,
    Math.max(1, currentTarget - activeSegmentIdx * segmentSize)
  );
  const completedInSegment =
    currentCount >= currentTarget
      ? beadsInSegment
      : currentCount % segmentSize;

  return (
    <section
      className="card-surface overflow-hidden transition-all"
      style={
        isYantKrophet
          ? {
              borderColor: `${activeHex}80`,
              boxShadow: `0 2px 12px ${activeHex}18`,
            }
          : undefined
      }
    >
      {/* Header Toggle Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-hairline/70 bg-bg-primary/65 px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-2">
          <CircleDot
            className="h-4 w-4 shrink-0"
            style={{ color: isYantKrophet ? activeHex : "var(--gold-accent)" }}
          />
          <span className="font-label text-xs font-bold text-text-primary sm:text-sm">
            {isYantKrophet
              ? `ลูกประคำสีตามวันเกิด (${activeDayColor?.day ?? "ประจำวัน"} • ${toThaiDigits(currentCount)}/${toThaiDigits(currentTarget)} จบ)`
              : `ลูกประคำภาวนา (${toThaiDigits(currentCount)} / ${toThaiDigits(currentTarget)} จบ)`}
          </span>
          {isCompleted && (
            <span className="inline-flex items-center gap-1 rounded-full bg-status-correct/15 px-2 py-0.5 text-[11px] font-bold text-status-correct">
              <CheckCircle2 className="h-3 w-3" />
              ครบจำนวนรอบแล้ว
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            className="btn-tactile-secondary px-2.5 py-1 text-[11px]"
            title={soundEnabled ? "ปิดเสียงเม็ดประคำ" : "เปิดเสียงเม็ดประคำ"}
          >
            {soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-gold-accent" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-text-muted" />
            )}
            <span className="hidden sm:inline">
              {soundEnabled ? "เสียงระฆัง" : "ปิดเสียง"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            className="btn-tactile-secondary px-2.5 py-1 text-[11px]"
          >
            {expanded ? (
              <>
                ซ่อนประคำ <ChevronUp className="h-3.5 w-3.5" />
              </>
            ) : (
              <>
                เปิดประคำ <ChevronDown className="h-3.5 w-3.5" />
              </>
            )}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="space-y-4 p-4 sm:p-5">
          {/* Mode-specific Controls */}
          {isYantKrophet ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-text-muted">
                  เลือกวันเกิดเพื่อแสดงประคำสีประจำวันและจำนวนรอบตามกำลังวัน:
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
                  const hex =
                    resolvedTheme === "dark" ? dc.darkHex : dc.hex;
                  const countForDay = dayCounts[dc.id] ?? 0;
                  const doneForDay = countForDay >= dc.japaCount;
                  const isToday = todayDayId === dc.id;

                  return (
                    <button
                      key={dc.id}
                      type="button"
                      onClick={() => {
                        setSelectedDayId(dc.id);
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
                          {dc.day.replace(" (กลางวัน)", " กลางวัน").replace(" (กลางคืน)", " กลางคืน")}
                        </span>
                      </span>
                      <span className="shrink-0 font-label text-[10px] text-text-muted">
                        {doneForDay ? "✓ " : isToday ? "วันนี้ • " : ""}
                        {toThaiDigits(dc.japaCount)} จบ
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Active Day Stanza Preview Card */}
              {selectedDayLine && activeDayColor && (
                <div
                  className="rounded-xl border p-3.5 sm:p-4"
                  style={{
                    borderColor: `${activeHex}55`,
                    backgroundColor: `${activeHex}0e`,
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="font-bold" style={{ color: activeHex }}>
                      พระคาถา{activeDayColor.stanzaName} ({activeDayColor.day})
                    </span>
                    <span className="text-text-muted">
                      เป้าหมาย {toThaiDigits(activeDayColor.japaCount)} จบ
                    </span>
                  </div>
                  <p className="mt-1.5 text-lg font-bold text-text-primary sm:text-xl">
                    {settings.scriptMode === "pali"
                      ? selectedDayLine.pali
                      : selectedDayLine.thai}
                  </p>
                  <p className="mt-1 text-xs text-text-secondary">
                    {selectedDayLine.note}
                  </p>
                </div>
              )}

              {/* Day-Colored Mala Beads Strand */}
              <div className="rounded-2xl border border-border-hairline bg-bg-primary/80 p-3.5 sm:p-4">
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {Array.from({ length: currentTarget }).map((_, idx) => {
                    const lit = idx < currentCount;
                    const isCurrent = idx === currentCount && !isCompleted;
                    return (
                      <span
                        key={idx}
                        className={`flex h-7 w-7 items-center justify-center rounded-full font-label text-[11px] transition-all sm:h-8 sm:w-8 ${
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
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-text-muted">
                  ตั้งเป้าหมายจำนวนรอบสวด:
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {ITIPISO_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setTarget108(preset);
                        const clamped = Math.min(count108, preset);
                        setCount108(clamped);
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

              {/* 4 Quarter Indicators when >= 54 */}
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

              {/* Current 27-Bead Strand with Guru Bead */}
              <div className="rounded-2xl border border-border-hairline bg-bg-primary/80 p-3.5 sm:p-4">
                <div className="mb-2 flex items-center justify-between text-[11px] text-text-muted">
                  <span>
                    สายประคำ{target108 > 27 ? `ช่วงที่ ${toThaiDigits(activeSegmentIdx + 1)}` : ""} (
                    {toThaiDigits(completedInSegment)}/{toThaiDigits(beadsInSegment)} เม็ด)
                  </span>
                  <span className="font-bold text-gold-accent">
                    {toThaiDigits(
                      Math.round((currentCount / Math.max(1, currentTarget)) * 100)
                    )}
                    %
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
                  {/* Guru Bead (เม็ดยอดพระเกศ) */}
                  <span
                    title="เม็ดยอดพระเกศ (สุเมรุ)"
                    className={`flex h-7 w-7 items-center justify-center rounded-full border-2 text-[10px] font-bold shadow-xs sm:h-8 sm:w-8 ${
                      isCompleted
                        ? "border-gold-lip bg-gold-accent text-white dark:text-[#141210]"
                        : "border-gold-accent bg-gold-soft text-gold-accent"
                    }`}
                  >
                    ยอด
                  </span>
                  {Array.from({ length: beadsInSegment }).map((_, idx) => {
                    const globalIdx = activeSegmentIdx * segmentSize + idx + 1;
                    const lit = idx < completedInSegment;
                    const isCurrent = idx === completedInSegment && !isCompleted;
                    return (
                      <span
                        key={idx}
                        className={`flex h-6 w-6 items-center justify-center rounded-full border font-label text-[10px] transition-all sm:h-7 sm:w-7 ${
                          lit
                            ? "scale-105 border-gold-lip bg-gold-accent text-white shadow-xs dark:text-[#141210]"
                            : isCurrent
                              ? "scale-110 border-2 border-gold-accent bg-bg-surface text-gold-accent animate-pulse"
                              : "border-border-strong bg-bg-surface text-text-muted"
                        }`}
                      >
                        {toThaiDigits(globalIdx)}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Completion Banner */}
          {isCompleted && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-status-correct/45 bg-status-correct/15 px-3.5 py-2.5 text-xs font-bold text-status-correct">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 shrink-0" />
                สาธุ! สวดภาวนาครบ {toThaiDigits(currentTarget)} จบเรียบร้อยแล้ว
              </span>
              <button
                type="button"
                onClick={handleReset}
                className="underline hover:opacity-80"
              >
                นับรอบใหม่
              </button>
            </div>
          )}

          {/* Action Bar */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleIncrement}
              disabled={isCompleted}
              className={`flex-1 py-3 text-xs sm:text-sm ${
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
              <CircleDot className="h-4 w-4" />
              {isCompleted
                ? `ครบ ${toThaiDigits(currentTarget)} จบแล้ว`
                : `แตะนับประคำ +๑ (จบที่ ${toThaiDigits(currentCount + 1)} / ${toThaiDigits(currentTarget)})`}
            </button>

            <button
              type="button"
              onClick={handleDecrement}
              disabled={currentCount <= 0}
              className="btn-tactile-secondary px-3 py-3 text-xs disabled:opacity-50"
              title="ย้อนกลับ ๑ เม็ด"
            >
              <Minus className="h-4 w-4" />
              ๑
            </button>

            <button
              type="button"
              onClick={handleReset}
              disabled={currentCount <= 0}
              className="btn-tactile-secondary px-3 py-3 text-xs disabled:opacity-50"
              title="ล้างตัวนับเริ่มใหม่"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
          {enableSpaceShortcut && !isCompleted && (
            <div className="text-center text-[11px] text-text-muted">
              เคล็ดลับ: กดปุ่ม <kbd className="rounded border border-border-strong px-1.5 py-0.5">Spacebar</kbd> บนคีย์บอร์ดเพื่อนับประคำทีละเม็ดได้เช่นกัน
            </div>
          )}
        </div>
      )}
    </section>
  );
}
