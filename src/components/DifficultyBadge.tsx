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
  const isChallenge = difficulty === "ท้าทาย";
  const isHard = difficulty === "ยาก";

  const badgeClass = isChallenge
    ? "border-violet-600/40 bg-violet-600/12 text-violet-700 dark:border-violet-400/40 dark:bg-violet-400/15 dark:text-violet-300"
    : isHard
      ? "border-amber-700/45 bg-amber-700/12 text-amber-800 dark:border-amber-400/45 dark:bg-amber-400/15 dark:text-amber-300"
      : "border-border-hairline bg-bg-primary text-text-secondary";

  const starActiveClass = isChallenge
    ? "fill-violet-600 text-violet-600 dark:fill-violet-400 dark:text-violet-400"
    : "fill-gold-accent text-gold-accent";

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
              n <= rating ? starActiveClass : "text-text-muted/35"
            }`}
          />
        ))}
      </span>
      {!compact && (
        <span className="opacity-75">{toThaiDigits(rating)}/๕</span>
      )}
    </span>
  );
}
