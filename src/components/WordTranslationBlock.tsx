"use client";

import React from "react";
import { ChantLine, TranslationMode } from "@/types/chant";

interface WordTranslationBlockProps {
  line: ChantLine;
  mode: TranslationMode;
}

export function WordTranslationBlock({
  line,
  mode,
}: WordTranslationBlockProps) {
  const showWords =
    (mode === "word" || mode === "both") &&
    line.wordMeanings &&
    line.wordMeanings.length > 0;
  const showSentence = mode === "sentence" || mode === "both" || !showWords;

  return (
    <div className="mt-5 space-y-3 border-t border-border-hairline pt-4">
      {showWords && (
        <div className="space-y-2">
          <div className="font-label text-xs text-gold-accent">
            คำแปลศัพท์ทีละคำ (๑ คำ : ๑ แปล)
          </div>
          <div className="flex flex-wrap gap-2.5">
            {line.wordMeanings!.map((wm, idx) => (
              <div
                key={`${wm.word}-${idx}`}
                className="flex flex-col rounded-xl border border-border-hairline bg-bg-primary px-3 py-2"
              >
                <span className="font-[family-name:var(--font-thasadith)] text-sm font-bold text-text-primary">
                  {wm.word}
                </span>
                <span className="mt-0.5 text-xs text-text-secondary">
                  {wm.meaning}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {showSentence && (
        <p className="text-sm leading-relaxed text-text-secondary">
          <span className="font-label text-gold-accent">คำแปลรวม: </span>
          {line.meaning}
        </p>
      )}

      {line.note && (
        <p className="text-xs text-text-muted">
          <span className="font-label text-text-secondary">เกร็ด: </span>
          {line.note}
        </p>
      )}
    </div>
  );
}
