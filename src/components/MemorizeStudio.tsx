"use client";

import React, { useMemo, useState } from "react";
import {
  Check,
  Eye,
  EyeOff,
  HelpCircle,
  LayoutGrid,
  List,
  RotateCcw,
} from "lucide-react";
import { Chant, HintMode } from "@/types/chant";
import { useApp } from "@/context/AppContext";
import { DharmaBiteCard } from "@/components/DharmaBiteCard";
import { findWordMeaning } from "@/lib/word-gloss";
import { toThaiDigits } from "@/lib/thai-digits";
import { getChantCheckpoints } from "@/lib/chant-checkpoints";

interface MemorizeStudioProps {
  chant: Chant;
}

type ClozeLevel = 25 | 50 | 80 | 100;

function shouldHideWord(
  lineIndex: number,
  wordIndex: number,
  level: ClozeLevel
): boolean {
  if (level === 100) return true;
  const hash = ((lineIndex + 1) * 31 + (wordIndex + 1) * 17) % 100;
  return hash < level;
}

export function MemorizeStudio({ chant }: MemorizeStudioProps) {
  const { settings, recordPractice, resolvedTheme } = useApp();
  const [clozeLevel, setClozeLevel] = useState<ClozeLevel>(50);
  const [hintMode, setHintMode] = useState<HintMode>("word");
  const [pickerStyle, setPickerStyle] = useState<"chip" | "row">("row");
  const [activeLineIdx, setActiveLineIdx] = useState<number>(0);
  const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({});
  const [peekAll, setPeekAll] = useState(false);
  const [completed, setCompleted] = useState(false);

  const checkpoints = useMemo(() => getChantCheckpoints(chant), [chant]);
  const activeLine = chant.lines[activeLineIdx] ?? chant.lines[0];

  const visibleLines = useMemo(() => {
    return [{ line: activeLine, originalIndex: activeLineIdx }];
  }, [activeLine, activeLineIdx]);

  const toggleRevealWord = (key: string) => {
    setRevealedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleRestart = () => {
    setActiveLineIdx(0);
    setRevealedKeys({});
    setPeekAll(false);
    setCompleted(false);
  };

  const handleNextOrFinish = () => {
    if (activeLineIdx < chant.lines.length - 1) {
      setActiveLineIdx((prev) => prev + 1);
      setRevealedKeys({});
      setPeekAll(false);
    } else {
      setCompleted(true);
      recordPractice({
        slug: chant.slug,
        mode: "memorize",
      });
    }
  };

  const fontClass =
    settings.typingFont === "sarabun"
      ? "font-[family-name:var(--font-sarabun)] font-bold"
      : "font-[family-name:var(--font-thasadith)] font-bold";

  const fontSizeClass =
    settings.fontSize === "xlarge"
      ? "text-2xl sm:text-3xl"
      : settings.fontSize === "large"
        ? "text-xl sm:text-2xl"
        : "text-lg sm:text-xl";

  if (completed) {
    return (
      <DharmaBiteCard
        chant={chant}
        mode="memorize"
        onRestart={handleRestart}
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Clean Toolbar (no cluttered chunk toggle) */}
      <div className="card-surface flex flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Cloze Level */}
          <div className="flex flex-wrap items-center gap-1.5">
            <label className="mr-1 text-xs text-text-muted">ระดับการปิดคำ:</label>
            {([25, 50, 80, 100] as ClozeLevel[]).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => {
                  setClozeLevel(lvl);
                  setRevealedKeys({});
                }}
                className={`btn-tactile-secondary px-2.5 py-1 text-xs ${
                  clozeLevel === lvl ? "btn-tactile-active" : ""
                }`}
              >
                {lvl === 100 ? "ปิดหมด" : `${toThaiDigits(lvl)}%`}
              </button>
            ))}
          </div>

          {/* Peek / Restart */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPeekAll((prev) => !prev)}
              className={`btn-tactile-secondary px-3 py-1.5 text-xs ${
                peekAll ? "btn-tactile-active" : ""
              }`}
            >
              {peekAll ? (
                <EyeOff className="h-3.5 w-3.5" />
              ) : (
                <Eye className="h-3.5 w-3.5" />
              )}
              {peekAll ? "ซ่อนเฉลย" : "เปิดเฉลยทั้งหมด"}
            </button>

            <button
              type="button"
              onClick={handleRestart}
              title="เริ่มใหม่"
              className="btn-tactile-secondary px-3 py-1.5 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Hint Mode Selector */}
        <div className="flex flex-wrap items-center gap-2 border-t border-border-hairline pt-3">
          <label className="inline-flex items-center gap-1 text-xs text-text-muted">
            <HelpCircle className="h-3.5 w-3.5 text-gold-accent" />
            ตัวช่วยความจำ:
          </label>
          {(
            [
              { value: "off", label: "ไม่แสดง" },
              { value: "word", label: "แปลใต้แต่ละคำ" },
              { value: "sentence", label: "แปลทั้งบรรทัด" },
            ] as { value: HintMode; label: string }[]
          ).map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setHintMode(opt.value)}
              className={`btn-tactile-secondary px-3 py-1 text-xs ${
                hintMode === opt.value ? "btn-tactile-active" : ""
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Quick section checkpoint jump with Row or Chip View */}
        {checkpoints.length > 1 && (
          <div className="border-t border-border-hairline pt-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <label className="text-xs text-text-muted">
                เลือกช่วง (Section / Checkpoint) ที่จะฝึกท่อง:
              </label>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setPickerStyle("row")}
                  className={`btn-tactile-secondary px-2 py-1 text-[11px] ${
                    pickerStyle === "row" ? "btn-tactile-active" : ""
                  }`}
                >
                  <List className="h-3 w-3" />
                  แบบแถว
                </button>
                <button
                  type="button"
                  onClick={() => setPickerStyle("chip")}
                  className={`btn-tactile-secondary px-2 py-1 text-[11px] ${
                    pickerStyle === "chip" ? "btn-tactile-active" : ""
                  }`}
                >
                  <LayoutGrid className="h-3 w-3" />
                  แบบปุ่ม
                </button>
              </div>
            </div>

            {pickerStyle === "row" ? (
              <div className="space-y-1.5">
                {checkpoints.map((cp) => {
                  const isActive =
                    activeLineIdx >= cp.startLineIndex &&
                    activeLineIdx <= cp.endLineIndex;
                  return (
                    <button
                      key={cp.id}
                      type="button"
                      onClick={() => {
                        setActiveLineIdx(cp.startLineIndex);
                        setRevealedKeys({});
                        setPeekAll(false);
                      }}
                      className={`btn-tactile-secondary w-full justify-between px-3 py-2 text-left text-xs ${
                        isActive ? "btn-tactile-active" : ""
                      }`}
                    >
                      <span className="truncate">{cp.title}</span>
                      <span className="shrink-0 pl-2 text-[11px]">
                        {cp.lineCount > 1
                          ? `${toThaiDigits(cp.lineCount)} บรรทัด • `
                          : ""}
                        {isActive ? "กำลังฝึก" : "เลือกช่วงนี้ →"}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {checkpoints.map((cp) => {
                  const isActive =
                    activeLineIdx >= cp.startLineIndex &&
                    activeLineIdx <= cp.endLineIndex;
                  const cHex = cp.dayColor
                    ? resolvedTheme === "dark"
                      ? cp.dayColor.darkHex
                      : cp.dayColor.hex
                    : undefined;
                  return (
                    <button
                      key={cp.id}
                      type="button"
                      onClick={() => {
                        setActiveLineIdx(cp.startLineIndex);
                        setRevealedKeys({});
                        setPeekAll(false);
                      }}
                      className={`btn-tactile-secondary px-2.5 py-1 text-xs ${
                        isActive ? "btn-tactile-active" : ""
                      }`}
                    >
                      {cp.dayColor ? (
                        <span className="inline-flex items-center gap-1.5">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: cHex }}
                          />
                          {cp.dayColor.day}
                        </span>
                      ) : (
                        <>
                          {cp.title}
                          {cp.lineCount > 1
                            ? ` (${toThaiDigits(cp.lineCount)})`
                            : ""}
                        </>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Memorize Canvas */}
      <div className="card-surface p-6 sm:p-8">
        <div className="mb-4 flex items-center justify-between text-xs text-text-muted">
          <span>คลิกที่ช่องปิด (••••) เพื่อเปิดดูคำตอบทีละคำ</span>
          <span className="font-label text-gold-accent">
            {toThaiDigits(activeLineIdx + 1)} / {toThaiDigits(chant.lines.length)}
          </span>
        </div>

        <div className="space-y-6">
          {visibleLines.map(({ line, originalIndex }) => {
            const text = settings.scriptMode === "pali" ? line.pali : line.thai;
            const words = text.split(" ");
            const dayAccent = line.dayColor
              ? resolvedTheme === "dark"
                ? line.dayColor.darkHex
                : line.dayColor.hex
              : undefined;

            const lineHasWordGloss =
              !line.isCipher &&
              words.some((w, idx) =>
                Boolean(findWordMeaning(w, line.wordMeanings, idx))
              );

            return (
              <div
                key={line.id}
                className="rounded-xl border border-border-hairline bg-bg-primary p-5"
              >
                {(line.section || line.dayColor) && (
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-border-hairline pb-3">
                    {line.section && (
                      <span className="font-label text-xs text-gold-accent text-balance-thai">
                        {line.section}
                      </span>
                    )}
                    {line.dayColor && (
                      <div
                        className="inline-flex items-center gap-2 rounded-xl px-3 py-1 text-xs text-white shadow-xs"
                        style={{ backgroundColor: dayAccent }}
                      >
                        <span className="h-2.5 w-2.5 rounded-full bg-white/90" />
                        <span>
                          {line.dayColor.day} • {line.dayColor.colorName}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap items-start gap-x-3 gap-y-4">
                  {words.map((word, wIdx) => {
                    const key = `${originalIndex}-${wIdx}`;
                    const hidden = shouldHideWord(
                      originalIndex,
                      wIdx,
                      clozeLevel
                    );
                    const isRevealed = peekAll || Boolean(revealedKeys[key]);
                    const wordHint =
                      hintMode === "word" && !line.isCipher
                        ? findWordMeaning(word, line.wordMeanings, wIdx)
                        : null;

                    const maskDots = "•".repeat(
                      Math.min(7, Math.max(3, Math.round(word.length * 0.6)))
                    );

                    return (
                      <div
                        key={key}
                        className="flex flex-col items-start whitespace-nowrap"
                      >
                        {!hidden ? (
                          <span className={`${fontClass} ${fontSizeClass} text-text-primary`}>
                            {word}
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => toggleRevealWord(key)}
                            className={`${
                              isRevealed ? "cloze-revealed-btn" : "cloze-hidden-btn"
                            } ${fontClass} ${fontSizeClass} px-3 py-0.5`}
                            style={{ minWidth: `${Math.max(3.2, word.length * 0.62)}rem` }}
                            title={isRevealed ? "คลิกเพื่อซ่อน" : "คลิกเพื่อเปิดดูคำตอบ"}
                          >
                            {isRevealed ? word : maskDots}
                          </button>
                        )}

                        {/* No "คำใบ้:" prefix! Show clean meaning directly */}
                        {hintMode === "word" && lineHasWordGloss && (
                          <span
                            className={`mt-1 min-h-[24px] rounded-md border px-2 py-0.5 text-[11px] ${
                              wordHint
                                ? "border-border-hairline bg-bg-surface text-text-secondary"
                                : "border-dashed border-border-hairline/70 bg-bg-surface/40 text-text-muted/60"
                            }`}
                          >
                            {wordHint ?? "—"}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {(hintMode === "sentence" ||
                  (hintMode === "word" && line.isCipher)) && (
                  <p className="mt-4 max-w-3xl border-t border-border-hairline pt-3 text-xs leading-relaxed text-text-secondary text-balance-thai sm:text-sm">
                    {line.meaning}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer Action */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={activeLineIdx === 0}
            onClick={() => {
              if (activeLineIdx > 0) {
                setActiveLineIdx((prev) => prev - 1);
                setRevealedKeys({});
                setPeekAll(false);
              }
            }}
            className="btn-tactile-secondary px-4 py-2 text-xs disabled:opacity-40"
          >
            ← บรรทัดก่อนหน้า
          </button>

          <button
            type="button"
            onClick={handleNextOrFinish}
            className="btn-tactile-primary px-5 py-2.5 text-sm"
          >
            <Check className="h-4 w-4" />
            {activeLineIdx < chant.lines.length - 1
              ? "ท่องบรรทัดนี้ได้แล้ว → ถัดไป"
              : "ท่องจำจบบทนี้แล้ว"}
          </button>
        </div>
      </div>
    </div>
  );
}
