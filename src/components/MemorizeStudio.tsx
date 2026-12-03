"use client";

import React, { useMemo, useState } from "react";
import {
  Check,
  Eye,
  EyeOff,
  HelpCircle,
  Layers,
  LayoutGrid,
  List,
  RotateCcw,
} from "lucide-react";
import { Chant, HintMode } from "@/types/chant";
import { useApp } from "@/context/AppContext";
import { DharmaBiteCard } from "@/components/DharmaBiteCard";
import { findWordMeaning } from "@/lib/word-gloss";
import { toThaiDigits } from "@/lib/thai-digits";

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
  const [chunkMode, setChunkMode] = useState<boolean>(true);
  const [pickerStyle, setPickerStyle] = useState<"chip" | "row">("row");
  const [chunkIndex, setChunkIndex] = useState<number>(0);
  const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({});
  const [peekAll, setPeekAll] = useState(false);
  const [completed, setCompleted] = useState(false);

  const visibleLines = useMemo(() => {
    if (chunkMode) {
      return [{ line: chant.lines[chunkIndex], originalIndex: chunkIndex }];
    }
    return chant.lines.map((line, idx) => ({ line, originalIndex: idx }));
  }, [chant.lines, chunkMode, chunkIndex]);

  const toggleRevealWord = (key: string) => {
    setRevealedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleRestart = () => {
    setChunkIndex(0);
    setRevealedKeys({});
    setPeekAll(false);
    setCompleted(false);
  };

  const handleNextOrFinish = () => {
    if (chunkMode && chunkIndex < chant.lines.length - 1) {
      setChunkIndex((prev) => prev + 1);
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
      ? "font-[family-name:var(--font-sarabun)] font-medium"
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
      {/* Toolbar */}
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

          {/* Chunk / Peek / Restart */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setChunkMode((prev) => !prev);
                setChunkIndex(0);
                setRevealedKeys({});
              }}
              className={`btn-tactile-secondary px-3 py-1.5 text-xs ${
                chunkMode ? "btn-tactile-active" : ""
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              {chunkMode ? "ท่องทีละบรรทัด" : "แสดงทั้งหมด"}
            </button>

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
            คำใบ้ (จากคำแปล):
          </label>
          {(
            [
              { value: "off", label: "ปิดคำใบ้" },
              { value: "word", label: "คำใบ้ทีละคำ" },
              { value: "sentence", label: "คำใบ้ทั้งบรรทัด" },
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

        {/* Quick verse jump with Row or Chip View */}
        {chunkMode && chant.lines.length > 1 && (
          <div className="border-t border-border-hairline pt-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <label className="text-xs text-text-muted">
                เลือกบรรทัดที่จะฝึกท่อง:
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
              <div className="max-h-40 space-y-1.5 overflow-y-auto pr-1">
                {chant.lines.map((l, idx) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => {
                      setChunkIndex(idx);
                      setRevealedKeys({});
                      setPeekAll(false);
                    }}
                    className={`btn-tactile-secondary w-full justify-between px-3 py-2 text-left text-xs ${
                      chunkIndex === idx ? "btn-tactile-active" : ""
                    }`}
                  >
                    <span className="truncate">
                      {l.dayColor
                        ? `${l.dayColor.day} (${l.dayColor.colorName})`
                        : l.section ?? `บรรทัดที่ ${toThaiDigits(idx + 1)}`}
                    </span>
                    <span className="shrink-0 pl-2 text-[11px]">
                      {chunkIndex === idx ? "กำลังฝึก" : "เลือก →"}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {chant.lines.map((l, idx) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => {
                      setChunkIndex(idx);
                      setRevealedKeys({});
                      setPeekAll(false);
                    }}
                    className={`btn-tactile-secondary px-2.5 py-1 text-xs ${
                      chunkIndex === idx ? "btn-tactile-active" : ""
                    }`}
                  >
                    {l.dayColor
                      ? l.dayColor.day
                      : l.section ?? `บรรทัด ${toThaiDigits(idx + 1)}`}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Memorize Canvas */}
      <div className="card-surface p-6 sm:p-8">
        <div className="mb-4 flex items-center justify-between text-xs text-text-muted">
          <span>คลิกที่ช่องปิด (••••) เพื่อเปิดดูคำตอบทีละคำ</span>
          {chunkMode && (
            <span className="font-label text-gold-accent">
              {toThaiDigits(chunkIndex + 1)} / {toThaiDigits(chant.lines.length)}
            </span>
          )}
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
                style={
                  dayAccent
                    ? { borderLeftWidth: "4px", borderLeftColor: dayAccent }
                    : undefined
                }
              >
                {line.section && (
                  <div className="mb-3 font-label text-xs text-gold-accent">
                    {line.section}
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
                      <div key={key} className="flex flex-col items-start">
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

                        {hintMode === "word" && lineHasWordGloss && (
                          <span
                            className={`mt-1 min-h-[24px] rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                              wordHint
                                ? "border-border-hairline bg-bg-surface text-text-secondary"
                                : "border-dashed border-border-hairline/70 bg-bg-surface/40 text-text-muted/60"
                            }`}
                          >
                            {wordHint ? `คำใบ้: ${wordHint}` : "—"}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {(hintMode === "sentence" ||
                  (hintMode === "word" && line.isCipher)) && (
                  <p className="mt-4 border-t border-border-hairline pt-3 text-xs leading-relaxed text-text-secondary sm:text-sm">
                    <strong className="font-label text-gold-accent">
                      คำใบ้ภาพรวม:{" "}
                    </strong>
                    {line.meaning}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer Action */}
        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={handleNextOrFinish}
            className="btn-tactile-primary px-5 py-2.5 text-sm"
          >
            <Check className="h-4 w-4" />
            {chunkMode && chunkIndex < chant.lines.length - 1
              ? "ท่องบรรทัดนี้ได้แล้ว → ถัดไป"
              : "ท่องจำจบบทนี้แล้ว"}
          </button>
        </div>
      </div>
    </div>
  );
}
