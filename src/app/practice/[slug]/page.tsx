"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { ArrowLeft, BookOpen, Brain, Keyboard } from "lucide-react";
import { getChantBySlug } from "@/data/chants";
import { PracticeMode } from "@/types/chant";
import { useApp } from "@/context/AppContext";
import { TypingStudio } from "@/components/TypingStudio";
import { MemorizeStudio } from "@/components/MemorizeStudio";
import { WordStudyStudio } from "@/components/WordStudyStudio";
import { DifficultyBadge } from "@/components/DifficultyBadge";
import { MalaBeadCounter } from "@/components/MalaBeadCounter";
import { MalaRingIcon } from "@/components/SacredOrnaments";

const MALA_ENABLED_SLUGS = new Set([
  "itipiso-full",
  "itipiso-reverse",
  "yant-krophet",
]);

function PracticeContent() {
  const params = useParams<{ slug: string }>();
  const searchParams = useSearchParams();
  const modeParam = searchParams.get("mode");
  const chant = getChantBySlug(params.slug);
  const supportsMala = chant ? MALA_ENABLED_SLUGS.has(chant.slug) : false;

  const initialMode: PracticeMode =
    modeParam === "mala" && supportsMala
      ? "mala"
      : modeParam === "memorize"
        ? "memorize"
        : modeParam === "words"
          ? "words"
          : "typing";

  const [mode, setMode] = useState<PracticeMode>(initialMode);
  const { settings } = useApp();

  if (!chant) {
    return (
      <div className="card-surface p-8 text-center">
        <h1 className="text-xl font-bold text-text-primary">ไม่พบบทสวดนี้</h1>
        <p className="mt-2 text-sm text-text-secondary">
          บทสวดที่คุณค้นหาอาจยังไม่ได้เพิ่มเข้าในคลัง
        </p>
        <Link
          href="/library"
          className="btn-tactile-primary mt-5 px-4 py-2 text-sm"
        >
          กลับไปคลังบทสวด
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <Link
            href={
              chant.category === "ceremony"
                ? "/ceremony"
                : chant.category === "belief"
                  ? "/belief"
                  : "/library"
            }
            className="btn-tactile-secondary mb-1 px-3 py-1 text-xs"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {chant.category === "ceremony"
              ? "กลับไปหน้าพิธีสงฆ์"
              : chant.category === "belief"
                ? "กลับไปบทสวดตามความเชื่อ"
                : "กลับไปคลังบทสวด"}
          </Link>
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <h1 className="text-balance-thai text-2xl font-bold text-text-primary sm:text-3xl">
              {chant.title}
            </h1>
            <DifficultyBadge
              difficulty={chant.difficulty}
              rating={chant.rating}
            />
            {chant.speakerRole && (
              <span className="inline-flex items-center rounded-full border border-gold-accent/35 bg-gold-accent/10 px-2.5 py-0.5 text-xs font-bold text-gold-accent">
                {chant.speakerRole}
              </span>
            )}
          </div>
          <p className="text-balance-thai max-w-2xl text-sm text-text-secondary">
            {chant.subtitle}
          </p>
          <p className="text-balance-thai max-w-2xl rounded-xl border border-border-hairline bg-bg-surface px-3.5 py-2 text-xs text-text-secondary">
            <strong className="font-label text-gold-accent">สวดเพื่ออะไร: </strong>
            {chant.purpose}
          </p>
          {chant.ceremonyNote && (
            <p className="text-balance-thai max-w-2xl rounded-xl border border-gold-accent/25 bg-gold-accent/5 px-3.5 py-2 text-xs text-text-primary">
              <strong className="font-label text-gold-accent">จังหวะในพิธี: </strong>
              {chant.ceremonyNote}
            </p>
          )}
        </div>

        {/* Mode Tactile Controls (Separate clean Mala Mode for Itipiso & Yant Kroh Phet) */}
        <div className="w-full lg:w-auto">
          <div
            className={`grid gap-1.5 sm:flex sm:items-center ${
              supportsMala ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3"
            }`}
          >
            <button
              type="button"
              onClick={() => setMode("typing")}
              className={`px-2 py-2 text-xs sm:px-3.5 ${
                mode === "typing"
                  ? "btn-tactile-primary"
                  : "btn-tactile-secondary"
              }`}
            >
              <Keyboard className="h-3.5 w-3.5 shrink-0" />
              ฝึกพิมพ์
            </button>
            <button
              type="button"
              onClick={() => setMode("memorize")}
              className={`px-2 py-2 text-xs sm:px-3.5 ${
                mode === "memorize"
                  ? "btn-tactile-primary"
                  : "btn-tactile-secondary"
              }`}
            >
              <Brain className="h-3.5 w-3.5 shrink-0" />
              ฝึกท่องจำ
            </button>
            <button
              type="button"
              onClick={() => setMode("words")}
              className={`px-2 py-2 text-xs sm:px-3.5 ${
                mode === "words"
                  ? "btn-tactile-primary"
                  : "btn-tactile-secondary"
              }`}
            >
              <BookOpen className="h-3.5 w-3.5 shrink-0" />
              อ่าน & แปล
            </button>
            {supportsMala && (
              <button
                type="button"
                onClick={() => setMode("mala")}
                className={`px-2 py-2 text-xs sm:px-3.5 ${
                  mode === "mala"
                    ? "btn-tactile-primary"
                    : "btn-tactile-secondary"
                }`}
              >
                <MalaRingIcon className="h-3.5 w-3.5 shrink-0" />
                โหมดลูกประคำ
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Dedicated Studios (strictly separated modes) */}
      {mode === "typing" && (
        <TypingStudio
          key={`${chant.slug}-${settings.scriptMode}`}
          chant={chant}
        />
      )}
      {mode === "memorize" && (
        <MemorizeStudio
          key={`${chant.slug}-${settings.scriptMode}`}
          chant={chant}
        />
      )}
      {mode === "words" && <WordStudyStudio chant={chant} />}
      {mode === "mala" && supportsMala && (
        <MalaBeadCounter chant={chant} enableSpaceShortcut />
      )}
    </div>
  );
}

export default function PracticePage() {
  return (
    <Suspense
      fallback={
        <div className="card-surface p-8 text-center text-sm text-text-muted">
          กำลังเตรียมบทสวด...
        </div>
      }
    >
      <PracticeContent />
    </Suspense>
  );
}
