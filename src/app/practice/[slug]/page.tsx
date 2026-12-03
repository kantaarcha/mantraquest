"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { ArrowLeft, BookOpen, Keyboard, Sparkles } from "lucide-react";
import { getChantBySlug } from "@/data/chants";
import { PracticeMode } from "@/types/chant";
import { useApp } from "@/context/AppContext";
import { TypingStudio } from "@/components/TypingStudio";
import { MemorizeStudio } from "@/components/MemorizeStudio";
import { WordStudyStudio } from "@/components/WordStudyStudio";

function PracticeContent() {
  const params = useParams<{ slug: string }>();
  const searchParams = useSearchParams();
  const modeParam = searchParams.get("mode");
  const initialMode: PracticeMode =
    modeParam === "memorize"
      ? "memorize"
      : modeParam === "words"
        ? "words"
        : "typing";

  const [mode, setMode] = useState<PracticeMode>(initialMode);
  const { settings, updateSettings } = useApp();

  const chant = getChantBySlug(params.slug);

  if (!chant) {
    return (
      <div className="rounded-2xl border border-border-hairline bg-bg-surface p-8 text-center">
        <h1 className="text-xl font-bold text-text-primary">ไม่พบบทสวดนี้</h1>
        <p className="mt-2 text-sm text-text-secondary">
          บทสวดที่คุณค้นหาอาจยังไม่ได้เพิ่มเข้าในคลัง
        </p>
        <Link
          href="/library"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gold-accent px-4 py-2 text-sm font-bold text-white dark:text-[#141210]"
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
        <div className="space-y-1.5">
          <Link
            href={chant.category === "ceremony" ? "/ceremony" : "/library"}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-text-muted transition-colors hover:text-gold-accent"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {chant.category === "ceremony"
              ? "กลับไปหน้าพิธีสงฆ์ (สวดตามพระ)"
              : "กลับไปคลังบทสวด"}
          </Link>
          <h1 className="text-2xl font-bold text-text-primary sm:text-3xl">
            {chant.title}
          </h1>
          <p className="text-sm text-text-secondary">{chant.subtitle}</p>
        </div>

        {/* Mode & Script Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Script Mode Quick Switch */}
          <div className="flex items-center rounded-xl border border-border-hairline bg-bg-surface p-1 text-xs">
            <button
              type="button"
              onClick={() => updateSettings({ scriptMode: "thai" })}
              className={`rounded-lg px-2.5 py-1.5 font-bold transition-colors ${
                settings.scriptMode === "thai"
                  ? "bg-gold-soft text-gold-accent"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              คำอ่านไทย
            </button>
            <button
              type="button"
              onClick={() => updateSettings({ scriptMode: "pali" })}
              className={`rounded-lg px-2.5 py-1.5 font-bold transition-colors ${
                settings.scriptMode === "pali"
                  ? "bg-gold-soft text-gold-accent"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              บาลี (พินทุ)
            </button>
          </div>

          {/* 3 Functional Tabs: ฝึกพิมพ์ / ฝึกท่องจำ / แปลคำต่อคำ */}
          <div className="flex items-center rounded-xl border border-border-hairline bg-bg-surface p-1 text-xs">
            <button
              type="button"
              onClick={() => setMode("typing")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-bold transition-colors ${
                mode === "typing"
                  ? "bg-gold-accent text-white dark:text-[#141210]"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              <Keyboard className="h-3.5 w-3.5" />
              ฝึกพิมพ์
            </button>
            <button
              type="button"
              onClick={() => setMode("memorize")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-bold transition-colors ${
                mode === "memorize"
                  ? "bg-gold-accent text-white dark:text-[#141210]"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              ฝึกท่องจำ
            </button>
            <button
              type="button"
              onClick={() => setMode("words")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-bold transition-colors ${
                mode === "words"
                  ? "bg-gold-accent text-white dark:text-[#141210]"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              แปลคำต่อคำ
            </button>
          </div>
        </div>
      </div>

      {/* Studio */}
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
    </div>
  );
}

export default function PracticePage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-border-hairline bg-bg-surface p-8 text-center text-sm text-text-muted">
          กำลังเตรียมบทสวด...
        </div>
      }
    >
      <PracticeContent />
    </Suspense>
  );
}
