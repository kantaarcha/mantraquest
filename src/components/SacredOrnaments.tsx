"use client";

import React from "react";
import { Sparkles } from "lucide-react";

/**
 * Circular prayer beads icon for Mala mode & counters
 */
export function MalaRingIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle cx="12" cy="3.8" r="1.7" fill="currentColor" />
      <circle cx="17.2" cy="5.6" r="1.45" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="20.2" cy="10.4" r="1.45" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="19.3" cy="15.8" r="1.45" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="15" cy="19.5" r="1.45" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="9" cy="19.5" r="1.45" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="4.7" cy="15.8" r="1.45" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="3.8" cy="10.4" r="1.45" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="6.8" cy="5.6" r="1.45" stroke="currentColor" strokeWidth="1.5" />
      <path d="M12 1.8V1M10.5 3.8L12 1.6L13.5 3.8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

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

/**
 * Custom illustrated Thai sacred icons closely depicting every altar offering
 * (including Sandalwood Incense Sticks in a brass burner & Golden Phan Lotus tray).
 */
export function RelicVisualGlyph({
  relicId,
  sizeClass = "h-6 w-6",
}: {
  relicId: string;
  sizeClass?: string;
}) {
  switch (relicId) {
    // ๑. พวงมาลัยดอกมะลิ (Thai Jasmine Garland with rose ribbon & อุบะ tassel)
    case "relic-jasmine-garland":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={sizeClass}>
          <circle cx="16" cy="12" r="7.5" stroke="#d97706" strokeWidth="3.2" strokeDasharray="2.5 1.8" />
          <circle cx="16" cy="12" r="7.5" stroke="#fef3c7" strokeWidth="2.2" strokeDasharray="2.5 2.5" />
          <path d="M12.5 18.5C14 19.6 18 19.6 19.5 18.5" stroke="#e11d48" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M14 20.5V27.5M16 20.5V29M18 20.5V27.5" stroke="#f59e0b" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="14" cy="27.5" r="1.2" fill="#e11d48" />
          <circle cx="16" cy="29" r="1.3" fill="#e11d48" />
          <circle cx="18" cy="27.5" r="1.2" fill="#e11d48" />
        </svg>
      );

    // ๒. เทียนชัยส่องปัญญา (Tall Temple Pillar Candle with flickering teardrop flame)
    case "relic-golden-candle":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={sizeClass}>
          <path
            d="M16 3C16 3 19.5 7.2 19.5 9.8C19.5 11.7 17.9 13.2 16 13.2C14.1 13.2 12.5 11.7 12.5 9.8C12.5 7.2 16 3 16 3Z"
            fill="#f59e0b"
          />
          <path
            d="M16 6.2C16 6.2 17.5 8.5 17.5 9.8C17.5 10.8 16.8 11.5 16 11.5C15.2 11.5 14.5 10.8 14.5 9.8C14.5 8.5 16 6.2 16 6.2Z"
            fill="#fef08a"
          />
          <line x1="16" y1="13" x2="16" y2="15" stroke="#78350f" strokeWidth="1.4" />
          <rect x="12" y="15" width="8" height="11.5" rx="1.5" fill="#fbbf24" stroke="#b45309" strokeWidth="1.4" />
          <path d="M9.5 27H22.5L21 29.5H11L9.5 27Z" fill="#92400e" />
        </svg>
      );

    // ๓. ธูปไม้จันทน์กฤษณา (Brass Incense Burner + 3 Glowing Sandalwood Sticks + Aroma Smoke)
    case "relic-sandalwood-incense":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={sizeClass}>
          {/* Smoke wisps */}
          <path d="M11 6C10 4.5 12 3 11 1.8" stroke="#a8a29e" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M16 5C15 3.3 17.2 2 16 0.8" stroke="#a8a29e" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M21 6C20 4.5 22 3 21 1.8" stroke="#a8a29e" strokeWidth="1.2" strokeLinecap="round" />
          {/* 3 Sandalwood Incense Sticks */}
          <line x1="13.5" y1="18.5" x2="11.2" y2="7.5" stroke="#92400e" strokeWidth="1.7" strokeLinecap="round" />
          <line x1="16" y1="18.5" x2="16" y2="6.2" stroke="#78350f" strokeWidth="1.7" strokeLinecap="round" />
          <line x1="18.5" y1="18.5" x2="20.8" y2="7.5" stroke="#92400e" strokeWidth="1.7" strokeLinecap="round" />
          {/* Glowing Ember Tips */}
          <circle cx="11.1" cy="7.2" r="1.2" fill="#f97316" />
          <circle cx="16" cy="6" r="1.3" fill="#ef4444" />
          <circle cx="20.9" cy="7.2" r="1.2" fill="#f97316" />
          {/* Brass Incense Burner Bowl */}
          <path d="M7.5 18.5H24.5C24 23.2 21.2 26 16 26C10.8 26 8 23.2 7.5 18.5Z" fill="#d97706" stroke="#92400e" strokeWidth="1.4" />
          <path d="M6.5 18.5H25.5" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" />
          <path d="M12 26L10.5 29H21.5L20 26Z" fill="#b45309" />
        </svg>
      );

    // ๔. พานพุ่มบัวทองพุทธบูชา (Authentic Thai Golden Phan Pedestal Tray with Sacred Golden Lotus Mound)
    case "relic-phra-phuttha-lotus":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={sizeClass}>
          {/* Conical Thai Phum Lotus Crown on the Phan */}
          <path
            d="M16 3.5C18.5 7.5 21 11.5 21.5 16.5H10.5C11 11.5 13.5 7.5 16 3.5Z"
            fill="#fbbf24"
            stroke="#b45309"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d="M16 6.5C17.2 9.5 18.2 12.8 18.4 16.2H13.6C13.8 12.8 14.8 9.5 16 6.5Z" fill="#fef08a" opacity="0.85" />
          {/* Upper Lotus Rim of Golden Phan */}
          <path d="M5.5 16.5H26.5L23.5 21.5H8.5L5.5 16.5Z" fill="#d97706" stroke="#78350f" strokeWidth="1.4" strokeLinejoin="round" />
          {/* Narrow Waisted Stem */}
          <path d="M13 21.5H19L18 24.5H14L13 21.5Z" fill="#b45309" />
          {/* Flared Pedestal Base of Phan */}
          <path d="M11 24.5H21L24.5 29H7.5L11 24.5Z" fill="#d97706" stroke="#78350f" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      );

    // ๕. ธรรมจักรแก้วหมุนเวียน (8-Spoked Golden Dhammacakka Wheel)
    case "relic-dhammacakka":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={sizeClass}>
          <circle cx="16" cy="16" r="10.5" stroke="#d97706" strokeWidth="2.4" />
          <circle cx="16" cy="16" r="3" fill="#fbbf24" stroke="#92400e" strokeWidth="1.4" />
          <line x1="16" y1="3" x2="16" y2="29" stroke="#b45309" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="3" y1="16" x2="29" y2="16" stroke="#b45309" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="6.8" y1="6.8" x2="25.2" y2="25.2" stroke="#b45309" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="25.2" y1="6.8" x2="6.8" y2="25.2" stroke="#b45309" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );

    // ๖. แก้วมณีพญานาคราช (Radiant Emerald Naga Jewel on Golden Stand)
    case "relic-naga-crystal":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={sizeClass}>
          <circle cx="16" cy="13.5" r="8" fill="#10b981" stroke="#047857" strokeWidth="1.5" />
          <ellipse cx="13.5" cy="10.8" rx="2.6" ry="1.8" transform="rotate(-25 13.5 10.8)" fill="#a7f3d0" opacity="0.85" />
          <path d="M8.5 22C10.5 24 21.5 24 23.5 22L21.5 28H10.5L8.5 22Z" fill="#d97706" stroke="#92400e" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      );

    // ๗. ประคำหยกอิติปิโสมงคล (Secret Easter Egg #1: Emerald 108-Bead Mala with Gold Guru Bead)
    case "relic-secret-jade-mala":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={sizeClass}>
          <circle cx="16" cy="6" r="2.2" fill="#f59e0b" stroke="#92400e" strokeWidth="1.2" />
          <path d="M16 1.5V3.8" stroke="#d97706" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="22.5" cy="8.5" r="2" fill="#10b981" stroke="#065f46" strokeWidth="1" />
          <circle cx="25.5" cy="15" r="2" fill="#10b981" stroke="#065f46" strokeWidth="1" />
          <circle cx="23" cy="21.5" r="2" fill="#10b981" stroke="#065f46" strokeWidth="1" />
          <circle cx="16" cy="24.5" r="2" fill="#10b981" stroke="#065f46" strokeWidth="1" />
          <circle cx="9" cy="21.5" r="2" fill="#10b981" stroke="#065f46" strokeWidth="1" />
          <circle cx="6.5" cy="15" r="2" fill="#10b981" stroke="#065f46" strokeWidth="1" />
          <circle cx="9.5" cy="8.5" r="2" fill="#10b981" stroke="#065f46" strokeWidth="1" />
        </svg>
      );

    // ๘. บุษบกพระเกศแก้วจุฬามณี (Secret Easter Egg #2: Golden Thai Spired Pavilion with Reliquary Flame)
    case "relic-secret-chulamani-mondop":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={sizeClass}>
          <path d="M16 2L19 10H13L16 2Z" fill="#fbbf24" stroke="#92400e" strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M9 14L16 9.5L23 14H9Z" fill="#d97706" stroke="#78350f" strokeWidth="1.3" strokeLinejoin="round" />
          <rect x="10.5" y="14" width="11" height="10.5" fill="#fef3c7" stroke="#b45309" strokeWidth="1.3" />
          <circle cx="16" cy="19.2" r="2.4" fill="#38bdf8" stroke="#0369a1" strokeWidth="1.1" />
          <path d="M7.5 24.5H24.5L26 28.5H6L7.5 24.5Z" fill="#b45309" stroke="#78350f" strokeWidth="1.3" />
        </svg>
      );

    // ๙. ขันน้ำพระพุทธมนต์ทองคำ (Secret Easter Egg #3: Golden Holy Water Bowl + Leaf Sprinkler)
    case "relic-secret-holy-vessel":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={sizeClass}>
          {/* Leaf sprinkler & water drops */}
          <path d="M19 14L25.5 5.5" stroke="#15803d" strokeWidth="2" strokeLinecap="round" />
          <path d="M22.5 9C24.5 7 27 7 27.5 9C25.5 10.5 23.5 10.5 22.5 9Z" fill="#22c55e" />
          <circle cx="12" cy="7.5" r="1.3" fill="#38bdf8" />
          <circle cx="9" cy="11" r="1.1" fill="#38bdf8" />
          {/* Golden Blessing Bowl */}
          <ellipse cx="15" cy="15.5" rx="8.5" ry="2.5" fill="#bae6fd" stroke="#b45309" strokeWidth="1.5" />
          <path d="M6.5 15.5C6.5 22.5 9.8 26.5 15 26.5C20.2 26.5 23.5 22.5 23.5 15.5" fill="#f59e0b" stroke="#92400e" strokeWidth="1.5" />
          <path d="M10.5 26.5H19.5L21 29H9L10.5 26.5Z" fill="#92400e" />
        </svg>
      );

    default:
      return <Sparkles className={`${sizeClass} text-gold-accent`} />;
  }
}
