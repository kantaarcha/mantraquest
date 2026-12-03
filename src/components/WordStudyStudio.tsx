"use client";

import React, { useState } from "react";
import { LayoutGrid, List } from "lucide-react";
import { Chant } from "@/types/chant";
import { useApp } from "@/context/AppContext";
import { findWordMeaning } from "@/lib/word-gloss";
import { toThaiDigits } from "@/lib/thai-digits";

interface WordStudyStudioProps {
  chant: Chant;
}

export function WordStudyStudio({ chant }: WordStudyStudioProps) {
  const { settings, resolvedTheme } = useApp();
  const [viewLayout, setViewLayout] = useState<"card" | "row">("card");
  const [selectedLineIdx, setSelectedLineIdx] = useState<number | null>(null);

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

  const showWordBlocks =
    settings.showTranslation &&
    (settings.translationMode === "word" || settings.translationMode === "both");
  const showSentence =
    settings.showTranslation &&
    (settings.translationMode === "sentence" || settings.translationMode === "both");

  const linesToRender =
    viewLayout === "row" && selectedLineIdx !== null
      ? [{ line: chant.lines[selectedLineIdx], idx: selectedLineIdx }]
      : chant.lines.map((line, idx) => ({ line, idx }));

  return (
    <div className="space-y-4">
      <div className="card-surface flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
        <div className="text-xs text-text-secondary">
          <strong className="font-label text-gold-accent">
            โหมดอ่านและศึกษาคำศัพท์
          </strong>{" "}
          — กดเปลี่ยนคำอ่านไทย/บาลี ฟอนต์ หรือขนาดตัวอักษรในการตั้งค่าได้ทันที
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setViewLayout("card");
              setSelectedLineIdx(null);
            }}
            className={`btn-tactile-secondary px-2.5 py-1.5 text-xs ${
              viewLayout === "card" ? "btn-tactile-active" : ""
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            แสดงทั้งหมด
          </button>
          <button
            type="button"
            onClick={() => {
              setViewLayout("row");
              if (selectedLineIdx === null) setSelectedLineIdx(0);
            }}
            className={`btn-tactile-secondary px-2.5 py-1.5 text-xs ${
              viewLayout === "row" ? "btn-tactile-active" : ""
            }`}
          >
            <List className="h-3.5 w-3.5" />
            เลือกกดทีละแถว
          </button>
        </div>
      </div>

      {/* Compact Row Selector */}
      {viewLayout === "row" && (
        <div className="card-surface max-h-56 space-y-1.5 overflow-y-auto p-3">
          {chant.lines.map((l, i) => {
            const active = selectedLineIdx === i;
            const txt = settings.scriptMode === "pali" ? l.pali : l.thai;
            return (
              <button
                key={l.id}
                type="button"
                onClick={() => setSelectedLineIdx(i)}
                className={`btn-tactile-secondary w-full justify-between px-3 py-2 text-left text-xs ${
                  active ? "btn-tactile-active" : ""
                }`}
              >
                <span className="line-clamp-1">
                  <strong className="font-label">
                    {l.section ? `${l.section}: ` : ""}
                  </strong>
                  {txt}
                </span>
                <span className="shrink-0 pl-2 font-label text-[11px]">
                  {active ? "กำลังอ่าน" : "เปิดอ่าน →"}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Rendered Lines */}
      {linesToRender.map(({ line, idx }) => {
        const displayText =
          settings.scriptMode === "pali" ? line.pali : line.thai;
        const words = displayText.split(" ");
        const dayAccent = line.dayColor
          ? resolvedTheme === "dark"
            ? line.dayColor.darkHex
            : line.dayColor.hex
          : undefined;

        const hasPerWordMeanings =
          !line.isCipher &&
          words.some((w, wIdx) =>
            Boolean(findWordMeaning(w, line.wordMeanings, wIdx))
          );

        return (
          <div
            key={line.id}
            className="card-surface p-5 sm:p-6"
            style={
              dayAccent
                ? { borderLeftWidth: "4px", borderLeftColor: dayAccent }
                : undefined
            }
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              {line.section ? (
                <label className="text-xs text-gold-accent">{line.section}</label>
              ) : (
                <label className="text-xs text-text-muted">
                  บรรทัดที่ {toThaiDigits(idx + 1)}
                </label>
              )}

              {line.dayColor && (
                <span
                  className="inline-flex items-center gap-1.5 rounded-full border border-border-hairline bg-bg-primary px-2.5 py-0.5 font-label text-[11px]"
                  style={{ color: dayAccent }}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: dayAccent }}
                  />
                  {line.dayColor.day} ({line.dayColor.colorName}) •{" "}
                  {toThaiDigits(line.dayColor.japaCount)} จบ
                </span>
              )}
            </div>

            {/* Word-by-word blocks with equal height */}
            {showWordBlocks && hasPerWordMeanings ? (
              <div className="flex flex-wrap items-start gap-3">
                {words.map((word, wIdx) => {
                  const meaning = findWordMeaning(word, line.wordMeanings, wIdx);
                  return (
                    <div
                      key={`${line.id}-w-${wIdx}`}
                      className="flex flex-col rounded-xl border border-border-hairline bg-bg-primary px-3 py-2"
                    >
                      <span className={`${fontClass} ${fontSizeClass} text-text-primary`}>
                        {word}
                      </span>
                      <span
                        className={`mt-1 min-h-[20px] text-xs ${
                          meaning ? "text-gold-accent" : "text-text-muted/60"
                        }`}
                      >
                        {meaning ?? "—"}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className={`${fontClass} ${fontSizeClass} leading-relaxed text-text-primary`}>
                {displayText}
              </p>
            )}

            {(showSentence || line.isCipher || line.note) && (
              <div className="mt-4 space-y-1.5 border-t border-border-hairline pt-3">
                {(showSentence || line.isCipher) && (
                  <p className="text-sm leading-relaxed text-text-secondary">
                    <strong className="font-label text-gold-accent">
                      {line.isCipher ? "คำแปลภาพรวม: " : "คำแปลรวม: "}
                    </strong>
                    {line.meaning}
                  </p>
                )}
                {line.note && (
                  <p className="text-xs text-text-muted">
                    <strong className="font-label text-text-secondary">
                      เกร็ด:{" "}
                    </strong>
                    {line.note}
                  </p>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
