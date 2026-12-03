"use client";

import React from "react";
import Link from "next/link";
import { BookOpen, CheckCircle2, Keyboard, Sparkles } from "lucide-react";
import { CEREMONY_SEQUENCE } from "@/data/chants";
import { useApp } from "@/context/AppContext";

const CEREMONY_HINTS: Record<number, string> = {
  1: "ใช้กล่าวนำก่อนพระสงฆ์ให้ศีล ๕ ในงานทำบุญบ้าน งานมงคล หรือก่อนฟังธรรม",
  2: "ใช้กล่าวเมื่อจะนิมนต์พระสงฆ์ขึ้นแสดงพระธรรมเทศนา",
  3: "ใช้กล่าวในงานมงคล (เช่น ขึ้นบ้านใหม่ วันเกิด) เพื่อนิมนต์พระสงฆ์เจริญพระพุทธมนต์",
  4: "ใช้กล่าวพร้อมกันเมื่อน้อมถวายภัตตาหารและเครื่องไทยธรรมแด่พระสงฆ์",
  5: "ใช้ตั้งจิตกรวดน้ำอุทิศส่วนกุศลในขณะที่พระสงฆ์เริ่มสวดอนุโมทนา (ยะถา วาริวะหา...)",
};

export default function CeremonyPage() {
  const { settings, progress, mounted } = useApp();

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-gold-accent/40 bg-gold-soft px-3 py-1 text-xs font-bold text-gold-accent">
          โหมดแยก: พิธีสงฆ์ & สวดตามพระ (เรียงตามลำดับ)
        </div>
        <h1 className="text-2xl font-bold text-text-primary sm:text-3xl">
          ลำดับบทสวดตามพระในพิธีสงฆ์
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-text-secondary">
          รวบรวมบทสวดที่ฆราวาสมักต้องกล่าวนำหรือสวดตามพระในงานบุญเรียงตามลำดับขั้นตอน
          ตั้งแต่ต้นจนจบพิธี พร้อมคำแปลศัพท์ ๑ คำต่อ ๑ แปล
        </p>
      </div>

      {/* Ordered Timeline List */}
      <div className="space-y-4">
        {CEREMONY_SEQUENCE.map((chant, idx) => {
          const order = chant.ceremonyOrder ?? idx + 1;
          const prog = mounted ? progress.chants[chant.slug] : undefined;
          const done =
            (prog?.completedTyping ?? 0) > 0 ||
            (prog?.completedMemorize ?? 0) > 0;
          const preview =
            settings.scriptMode === "pali"
              ? chant.lines[0].pali
              : chant.lines[0].thai;

          return (
            <div
              key={chant.slug}
              className="rounded-2xl border border-border-hairline bg-bg-surface p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gold-soft font-[family-name:var(--font-google-sans)] text-sm font-bold text-gold-accent">
                    {order}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-bold text-text-primary">
                        {chant.title}
                      </h2>
                      {done && (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-status-correct">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          ฝึกแล้ว
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-text-secondary">
                      {CEREMONY_HINTS[order] ?? chant.subtitle}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-border-hairline bg-bg-primary px-4 py-3 font-[family-name:var(--font-thasadith)] text-base font-bold text-text-primary">
                {preview}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
                <Link
                  href={`/practice/${chant.slug}?mode=words`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border-hairline bg-bg-primary px-3 py-1.5 text-xs font-bold text-text-secondary transition-colors hover:border-gold-accent/50 hover:text-text-primary"
                >
                  <BookOpen className="h-3.5 w-3.5 text-gold-accent" />
                  แปลคำต่อคำ
                </Link>
                <Link
                  href={`/practice/${chant.slug}?mode=memorize`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border-hairline bg-bg-primary px-3 py-1.5 text-xs font-bold text-text-primary transition-colors hover:border-gold-accent/50"
                >
                  <Sparkles className="h-3.5 w-3.5 text-gold-accent" />
                  ฝึกท่องจำ
                </Link>
                <Link
                  href={`/practice/${chant.slug}?mode=typing`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-gold-accent px-3.5 py-1.5 text-xs font-bold text-white transition-colors hover:bg-gold-hover dark:text-[#141210]"
                >
                  <Keyboard className="h-3.5 w-3.5" />
                  ฝึกพิมพ์
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
