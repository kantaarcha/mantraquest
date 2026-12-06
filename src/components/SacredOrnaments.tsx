"use client";

import React from "react";
import { Flower2, Flame, Gem, Orbit, Sparkles, Sun } from "lucide-react";

/**
 * Intricate Thai lotus & kanok filigree SVG corner ornaments
 * used by the permanent masterpiece Frame and Sanctuary Theme.
 */
function LotusCornerSvg({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M3 22V6C3 4.34315 4.34315 3 6 3H22"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M8 15C8 10.5 10.5 8 15 8"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.75"
      />
      <path
        d="M6 6C9.5 6 12.5 9 12.5 12.5C9 12.5 6 9.5 6 6Z"
        fill="currentColor"
        opacity="0.85"
      />
      <circle cx="24" cy="4.5" r="1.5" fill="#10b981" />
      <circle cx="28" cy="4.5" r="1.3" fill="#f59e0b" />
      <circle cx="4.5" cy="24" r="1.5" fill="#e11d48" />
    </svg>
  );
}

export function SacredFrameCornerOrnaments({
  compact = false,
}: {
  compact?: boolean;
}) {
  const size = compact ? "h-5 w-5" : "h-7 w-7 sm:h-8 sm:w-8";
  return (
    <>
      {/* Soft luminous radiance */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(217,180,90,0.18),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(156,111,24,0.12),transparent_55%)]"
      />
      <LotusCornerSvg
        className={`pointer-events-none absolute top-1.5 left-1.5 ${size} text-gold-accent/80`}
      />
      <LotusCornerSvg
        className={`pointer-events-none absolute top-1.5 right-1.5 ${size} rotate-90 text-gold-accent/80`}
      />
      <LotusCornerSvg
        className={`pointer-events-none absolute bottom-1.5 left-1.5 ${size} -rotate-90 text-gold-accent/80`}
      />
      <LotusCornerSvg
        className={`pointer-events-none absolute right-1.5 bottom-1.5 ${size} rotate-180 text-gold-accent/80`}
      />
    </>
  );
}

export function SacredSanctuaryAmbientLayer({
  compact = false,
}: {
  compact?: boolean;
}) {
  return (
    <>
      {/* Candlelight sanctuary glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-2xl bg-[radial-gradient(circle_at_50%_0%,rgba(245,196,81,0.20),transparent_60%),radial-gradient(circle_at_85%_90%,rgba(156,111,24,0.14),transparent_50%)]"
      />
      <SacredFrameCornerOrnaments compact={compact} />
      {!compact && (
        <div className="pointer-events-none mb-3 flex items-center justify-end">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-accent/40 bg-gold-soft/80 px-2.5 py-0.5 text-[11px] font-bold text-gold-accent shadow-xs">
            <Sparkles className="h-3 w-3" />
            อุโบสถสุวรรณวิหาร • สติตั้งมั่น
          </span>
        </div>
      )}
    </>
  );
}

export function RelicVisualGlyph({
  relicId,
  sizeClass = "h-5 w-5",
}: {
  relicId: string;
  sizeClass?: string;
}) {
  switch (relicId) {
    case "relic-jasmine-garland":
      return <Flower2 className={`${sizeClass} text-amber-600 dark:text-amber-300`} />;
    case "relic-golden-candle":
      return <Flame className={`${sizeClass} text-orange-500 dark:text-amber-400`} />;
    case "relic-sandalwood-incense":
      return <Sun className={`${sizeClass} text-amber-700 dark:text-amber-300`} />;
    case "relic-phra-phuttha-lotus":
      return <Sparkles className={`${sizeClass} text-gold-accent`} />;
    case "relic-dhammacakka":
      return <Orbit className={`${sizeClass} text-gold-accent`} />;
    case "relic-naga-crystal":
      return <Gem className={`${sizeClass} text-emerald-600 dark:text-emerald-400`} />;
    default:
      return <Sparkles className={`${sizeClass} text-gold-accent`} />;
  }
}
