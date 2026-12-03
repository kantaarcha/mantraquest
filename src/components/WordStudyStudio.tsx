"use client";

import React from "react";
import { Chant } from "@/types/chant";
import { useApp } from "@/context/AppContext";
import { findWordMeaning } from "@/lib/word-gloss";

interface WordStudyStudioProps {
  chant: Chant;
}

export function WordStudyStudio({ chant }: WordStudyStudioProps) {
  const { settings, resolvedTheme } = useApp();

  return (
    <div className="space-y-4">
      <div className="card-surface px-5 py-3.5 text-xs text-text-secondary">
        <strong className="font-label text-gold-accent">
          โหมดศึกษาคำศัพท์ทีละคำ (๑ คำ : ๑ แปล)
        </strong>{" "}
        — อ่านคำแปลตรงใต้แต่ละคำโดยตรง เพื่อเข้าใจความหมายอย่างถ่องแท้ก่อนเริ่มฝึกพิมพ์
      </div>

      {chant.lines.map((line, idx) => {
        const displayText =
          settings.scriptMode === "pali" ? line.pali : line.thai;
        const words = displayText.split(" ");
        const dayAccent = line.dayColor
          ? resolvedTheme === "dark"
            ? line.dayColor.darkHex
            : line.dayColor.hex
          : undefined;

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
              <label className="text-xs text-text-muted">
                ท่อนที่ {idx + 1}
                {line.section ? ` • ${line.section}` : ""}
              </label>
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
                  {line.dayColor.japaCount} จบ
                </span>
              )}
            </div>

            {/* Stacked Word -> Meaning directly underneath each word (no arrows) */}
            <div className="flex flex-wrap items-start gap-3">
              {words.map((word, wIdx) => {
                const meaning = findWordMeaning(
                  word,
                  line.wordMeanings,
                  wIdx,
                  words.length
                );
                return (
                  <div
                    key={`${line.id}-w-${wIdx}`}
                    className="flex flex-col rounded-xl border border-border-hairline bg-bg-primary px-3 py-2"
                  >
                    <span className="font-[family-name:var(--font-thasadith)] text-lg font-bold text-text-primary sm:text-xl">
                      {word}
                    </span>
                    {meaning && (
                      <span className="mt-0.5 text-xs text-gold-accent">
                        {meaning}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-4 space-y-1.5 border-t border-border-hairline pt-3">
              <p className="text-sm leading-relaxed text-text-secondary">
                <strong className="font-label text-gold-accent">คำแปลรวม: </strong>
                {line.meaning}
              </p>
              {line.note && (
                <p className="text-xs text-text-muted">
                  <strong className="font-label text-text-secondary">เกร็ด: </strong>
                  {line.note}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
