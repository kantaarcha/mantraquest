"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Keyboard, Sparkles } from "lucide-react";
import { getChantBySlug } from "@/data/chants";
import { MalaBeadCounter } from "@/components/MalaBeadCounter";
import { MalaRingIcon } from "@/components/SacredOrnaments";
import { useApp } from "@/context/AppContext";
import { toThaiDigits } from "@/lib/thai-digits";

const MALA_TABS = [
  {
    slug: "itipiso-full",
    label: "อิติปิโส (๑๐๘ ลูก • ห้องพุทธคุณ)",
    desc: "ตารางลูกประคำครบ ๑๐๘ ลูกพร้อมกัน สวดเฉพาะห้องพุทธคุณ",
  },
  {
    slug: "yant-krophet",
    label: "ยันต์เกราะเพชร (ประคำสี)",
    desc: "ลูกประคำสีประจำวันเกิด ๘ วัน (รวมพุธกลางคืน) นับรอบตามกำลังวัน",
  },
  {
    slug: "itipiso-reverse",
    label: "อิติปิโสถอยหลัง (๑๐๘ ลูก)",
    desc: "ภาวนาทวนอักขระ เสริมสติสมาธิและปัญญาความจำ",
  },
] as const;

export default function MalaPage() {
  const [selectedSlug, setSelectedSlug] = useState<string>("itipiso-full");
  const { progress, mounted } = useApp();

  const activeChant = useMemo(
    () => getChantBySlug(selectedSlug) ?? getChantBySlug("itipiso-full"),
    [selectedSlug]
  );

  const itipiso108Count = mounted ? progress.malaStats?.itipiso108Count ?? 0 : 0;
  const yantDaysDone = mounted
    ? progress.malaStats?.yantDaysCompleted?.length ?? 0
    : 0;
  const itipisoRoundsTotal = mounted
    ? progress.malaStats?.itipisoRoundsTotal ?? 0
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-balance-thai flex items-center gap-2.5 text-2xl font-bold text-text-primary sm:text-3xl">
            <MalaRingIcon className="h-7 w-7 shrink-0 text-gold-accent" />
            <span>ลูกประคำภาวนา (๑๐๘ ลูก & สีประจำวันเกิด)</span>
          </h1>
          <p className="text-balance-thai max-w-2xl text-sm leading-relaxed text-text-secondary">
            เลือกบทสวดสำหรับภาวนานับลูกประคำได้โดยตรง ทั้งตารางลูกประคำอิติปิโสครบ{" "}
            <strong className="text-gold-accent">๑๐๘ ลูก (เฉพาะห้องพุทธคุณ)</strong>{" "}
            และประคำสีประจำวันเกิด ๘ วันสำหรับพระคาถายันต์เกราะเพชร
          </p>
        </div>

        {activeChant && (
          <Link
            href={`/practice/${activeChant.slug}`}
            className="btn-tactile-secondary px-4 py-2 text-xs sm:text-sm"
          >
            <Keyboard className="h-4 w-4 text-gold-accent" />
            สลับไปฝึกพิมพ์บทนี้
            <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </div>

      {/* Compact Stats Bar */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        <div className="card-surface p-3 sm:p-4">
          <div className="text-[11px] font-bold text-text-muted">
            อิติปิโสครบ ๑๐๘ จบ
          </div>
          <div className="mt-0.5 font-label text-xl font-bold text-gold-accent sm:text-2xl">
            {toThaiDigits(itipiso108Count)} ครั้ง
          </div>
        </div>
        <div className="card-surface p-3 sm:p-4">
          <div className="text-[11px] font-bold text-text-muted">
            ยันต์เกราะเพชรสีวันเกิด
          </div>
          <div className="mt-0.5 font-label text-xl font-bold text-gold-accent sm:text-2xl">
            {toThaiDigits(yantDaysDone)} / ๘ วัน
          </div>
        </div>
        <div className="card-surface p-3 sm:p-4">
          <div className="text-[11px] font-bold text-text-muted">
            รอบอิติปิโสสะสมรวม
          </div>
          <div className="mt-0.5 font-label text-xl font-bold text-gold-accent sm:text-2xl">
            {toThaiDigits(itipisoRoundsTotal)} จบ
          </div>
        </div>
      </div>

      {/* Chant Selector for Mala Mode */}
      <div
        role="tablist"
        aria-label="เลือกบทสวดลูกประคำ"
        className="grid gap-2.5 sm:grid-cols-3"
      >
        {MALA_TABS.map((tab) => {
          const active = selectedSlug === tab.slug;
          return (
            <button
              key={tab.slug}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedSlug(tab.slug)}
              className={`card-surface flex flex-col items-start gap-1 p-3.5 text-left transition-all ${
                active
                  ? "border-2 border-gold-accent bg-gold-soft/55 shadow-sm"
                  : "hover:border-gold-accent/55"
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-text-primary">
                  <Sparkles
                    className={`h-4 w-4 shrink-0 ${
                      active ? "text-gold-accent" : "text-text-muted"
                    }`}
                  />
                  {tab.label}
                </span>
              </div>
              <p className="text-balance-thai text-xs text-text-secondary">
                {tab.desc}
              </p>
            </button>
          );
        })}
      </div>

      {/* Active Mala Bead Counter */}
      {activeChant && <MalaBeadCounter key={activeChant.slug} chant={activeChant} />}
    </div>
  );
}
