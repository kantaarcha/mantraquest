"use client";

import React from "react";
import { findThaiKeyForChar, THAI_KEDMANEE_ROWS } from "@/lib/thai-keyboard";

interface VirtualKeyboardProps {
  nextChar: string;
}

export function VirtualKeyboard({ nextChar }: VirtualKeyboardProps) {
  const match = findThaiKeyForChar(nextChar);

  return (
    <div className="rounded-2xl border border-border-hairline bg-bg-surface p-3 sm:p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-text-muted">แป้นพิมพ์ไทย (เกษมณี)</span>
        {match ? (
          <div className="flex items-center gap-1.5 rounded-full border border-gold-accent/40 bg-gold-soft px-3 py-1 font-medium text-gold-accent">
            <span>ปุ่มถัดไป:</span>
            <span className="font-[family-name:var(--font-google-sans)] font-semibold">
              {match.label}
            </span>
          </div>
        ) : (
          <span className="text-text-muted">พร้อมพิมพ์</span>
        )}
      </div>

      <div className="space-y-1.5 overflow-x-auto pb-1">
        {THAI_KEDMANEE_ROWS.map((row, rowIdx) => (
          <div key={rowIdx} className="flex min-w-[540px] justify-center gap-1">
            {row.map((key) => {
              const isTarget = match?.keyId === key.id;
              const isShiftHighlight =
                match?.needsShift &&
                (key.id === "ShiftLeft" || key.id === "ShiftRight");
              const isActive = isTarget || isShiftHighlight;

              let widthClass = "w-9 sm:w-10";
              if (key.width === "wide") widthClass = "w-16 sm:w-20";
              if (key.width === "space") widthClass = "w-56 sm:w-72";

              const isShiftKey =
                key.id === "ShiftLeft" || key.id === "ShiftRight";
              const isSpaceKey = key.id === "Space";

              return (
                <div
                  key={key.id}
                  className={`flex h-10 ${widthClass} flex-col items-center justify-center rounded-lg border text-xs transition-all ${
                    isActive
                      ? "border-gold-accent bg-gold-accent text-white shadow-xs dark:text-[#141210]"
                      : "border-border-hairline bg-bg-primary text-text-secondary"
                  }`}
                >
                  {isShiftKey || isSpaceKey ? (
                    <span className="font-[family-name:var(--font-google-sans)] text-[11px] font-medium">
                      {key.normal}
                    </span>
                  ) : (
                    <>
                      <span
                        className={`text-[10px] leading-none ${
                          isActive
                            ? match?.needsShift
                              ? "font-bold opacity-100"
                              : "opacity-60"
                            : "text-text-muted"
                        }`}
                      >
                        {key.shift}
                      </span>
                      <span
                        className={`mt-0.5 text-xs leading-none ${
                          isActive && !match?.needsShift
                            ? "font-bold"
                            : "font-medium"
                        }`}
                      >
                        {key.normal}
                      </span>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
