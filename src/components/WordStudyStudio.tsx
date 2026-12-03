"use client";

import React from "react";
import { Chant } from "@/types/chant";
import { useApp } from "@/context/AppContext";
import { WordTranslationBlock } from "@/components/WordTranslationBlock";

interface WordStudyStudioProps {
  chant: Chant;
}

export function WordStudyStudio({ chant }: WordStudyStudioProps) {
  const { settings, resolvedTheme } = useApp();

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border-hairline bg-bg-surface px-5 py-3.5 text-xs text-text-secondary">
        <strong className="text-gold-accent">โหมดศึกษาคำศัพท์ (๑ คำ : ๑ แปล)</strong>{" "}
        — อ่านทำความเข้าใจความหมายของคำบาลีทีละคำก่อนเริ่มฝึกพิมพ์หรือท่องจำ
      </div>

      {chant.lines.map((line, idx) => {
        const displayText =
          settings.scriptMode === "pali" ? line.pali : line.thai;
        const dayAccent = line.dayColor
          ? resolvedTheme === "dark"
            ? line.dayColor.darkHex
            : line.dayColor.hex
          : undefined;

        return (
          <div
            key={line.id}
            className="rounded-2xl border border-border-hairline bg-bg-surface p-5 sm:p-6"
            style={
              dayAccent
                ? { borderLeftWidth: "4px", borderLeftColor: dayAccent }
                : undefined
            }
          >
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-text-muted">
                ท่อนที่ {idx + 1}
                {line.section ? ` • ${line.section}` : ""}
              </span>
              {line.dayColor && (
                <span
                  className="inline-flex items-center gap-1.5 rounded-full border border-border-hairline bg-bg-primary px-2.5 py-0.5 text-[11px] font-bold"
                  style={{ color: dayAccent }}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: dayAccent }}
                  />
                  {line.dayColor.day} ({line.dayColor.colorName})
                </span>
              )}
            </div>

            <p className="font-[family-name:var(--font-thasadith)] text-xl font-bold leading-relaxed text-text-primary sm:text-2xl">
              {displayText}
            </p>

            <WordTranslationBlock line={line} mode="both" />
          </div>
        );
      })}
    </div>
  );
}
