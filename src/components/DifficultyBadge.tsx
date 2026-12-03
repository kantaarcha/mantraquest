"use client";

import React from "react";
import { Star } from "lucide-react";
import { ChantDifficulty } from "@/types/chant";
import { toThaiDigits } from "@/lib/thai-digits";

interface DifficultyBadgeProps {
  difficulty: ChantDifficulty;
  rating: 1 | 2 | 3 | 4 | 5;
  compact?: boolean;
}

export function DifficultyBadge({
  difficulty,
  rating,
  compact = false,
}: DifficultyBadgeProps) {
  let badgeClass = "";
  let starActiveClass = "";

  if (difficulty === "ง่าย") {
    // Green
    badgeClass =
      "border-emerald-600/40 bg-emerald-600/12 text-emerald-800 dark:border-emerald-400/40 dark:bg-emerald-400/15 dark:text-emerald-300";
    starActiveClass =
      "fill-emerald-600 text-emerald-600 dark:fill-emerald-400 dark:text-emerald-400";
  } else if (difficulty === "ปานกลาง") {
    // Blue
    badgeClass =
      "border-sky-600/40 bg-sky-600/12 text-sky-800 dark:border-sky-400/40 dark:bg-sky-400/15 dark:text-sky-300";
    starActiveClass =
      "fill-sky-600 text-sky-600 dark:fill-sky-400 dark:text-sky-400";
  } else if (difficulty === "ท้าทาย") {
    // Purple
    badgeClass =
      "border-violet-600/45 bg-violet-600/12 text-violet-800 dark:border-violet-400/45 dark:bg-violet-400/15 dark:text-violet-300";
    starActiveClass =
      "fill-violet-600 text-violet-600 dark:fill-violet-400 dark:text-violet-400";
  } else {
    // ยาก -> Orange
    badgeClass =
      "border-orange-600/45 bg-orange-600/12 text-orange-800 dark:border-orange-400/45 dark:bg-orange-400/15 dark:text-orange-300";
    starActiveClass =
      "fill-orange-600 text-orange-600 dark:fill-orange-400 dark:text-orange-400";
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-0.5 font-label text-[11px] ${badgeClass}`}
      title={`ระดับความยาก ${difficulty} (${toThaiDigits(rating)} จาก ๕ ดาว)`}
    >
      <span>{difficulty}</span>
      <span className="inline-flex items-center gap-0.5" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((n) => (
          <Star
            key={n}
            className={`h-3 w-3 ${
              n <= rating ? starActiveClass : "text-text-muted/30"
            }`}
          />
        ))}
      </span>
      {!compact && (
        <span className="opacity-85">{toThaiDigits(rating)}/๕</span>
      )}
    </span>
  );
}
