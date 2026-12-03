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
          <div className="text-[11px] font-bold tracking-wide text-gold-accent">
            แปลความหมายคำต่อคำ (๑ คำ : ๑ แปล)
          </div>
          <div className="flex flex-wrap gap-2">
            {line.wordMeanings!.map((wm, idx) => (
              <div
                key={`${wm.word}-${idx}`}
                className="rounded-xl border border-border-hairline bg-bg-primary px-3 py-1.5"
              >
                <span className="text-xs font-bold text-text-primary">
                  {wm.word}
                </span>
                <span className="mx-1.5 text-xs text-gold-accent">→</span>
                <span className="text-xs text-text-secondary">
                  {wm.meaning}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {showSentence && (
        <p className="text-sm leading-relaxed text-text-secondary">
          <span className="font-bold text-gold-accent">คำแปลรวม: </span>
          {line.meaning}
        </p>
      )}

      {line.note && (
        <p className="text-xs text-text-muted">
          <span className="font-bold text-text-secondary">เกร็ด: </span>
          {line.note}
        </p>
      )}
    </div>
  );
}
