"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { BookMarked, CalendarDays, Clock, RefreshCw, Sun } from "lucide-react";
import { BUDDHIST_PROVERBS } from "@/data/proverbs";
import { useApp } from "@/context/AppContext";
import { toThaiDigits } from "@/lib/thai-digits";

const THAI_DAYS = [
  "วันอาทิตย์",
  "วันจันทร์",
  "วันอังคาร",
  "วันพุธ",
  "วันพฤหัสบดี",
  "วันศุกร์",
  "วันเสาร์",
];

const THAI_MONTHS = [
  "มกราคม",
  "กุมภาพันธ์",
  "มีนาคม",
  "เมษายน",
  "พฤษภาคม",
  "มิถุนายน",
  "กรกฎาคม",
  "สิงหาคม",
  "กันยายน",
  "ตุลาคม",
  "พฤศจิกายน",
  "ธันวาคม",
];

function getGreetingByHour(hour: number): string {
  if (hour >= 5 && hour < 12) return "สวัสดีตอนเช้า";
  if (hour >= 12 && hour < 16) return "สวัสดีตอนกลางวัน";
  if (hour >= 16 && hour < 19) return "สวัสดีตอนเย็น";
  return "สวัสดีตอนค่ำ";
}

function padTwo(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

export function HomeGreetingCard({ initialProverbIndex }: { initialProverbIndex: number }) {
  const { settings, profile, mounted } = useApp();
  const [nowDate, setNowDate] = useState<Date | null>(null);
  const [manualOffset, setManualOffset] = useState(0);

  useEffect(() => {
    const updateClock = () => setNowDate(new Date());
    const initTimer = setTimeout(updateClock, 0);
    const timer = setInterval(updateClock, 1000);
    return () => {
      clearTimeout(initTimer);
      clearInterval(timer);
    };
  }, []);

  const proverbIndex =
    (initialProverbIndex + manualOffset) % BUDDHIST_PROVERBS.length;
  const activeProverb = BUDDHIST_PROVERBS[proverbIndex] ?? BUDDHIST_PROVERBS[0];

  const baseGreeting = nowDate
    ? getGreetingByHour(nowDate.getHours())
    : "สวัสดีผู้ใฝ่ธรรม";

  const greetingText =
    mounted && profile?.firstName
      ? `${baseGreeting} คุณ${profile.firstName} ${profile.lastName}`
      : baseGreeting;

  const formattedThaiDate = nowDate
    ? `${THAI_DAYS[nowDate.getDay()]}ที่ ${toThaiDigits(nowDate.getDate())} ${
        THAI_MONTHS[nowDate.getMonth()]
      } พ.ศ. ${toThaiDigits(nowDate.getFullYear() + 543)}`
    : "กำลังเทียบเวลาจากอุปกรณ์...";

  const formattedThaiTime = nowDate
    ? `เวลา ${toThaiDigits(padTwo(nowDate.getHours()))}:${toThaiDigits(
        padTwo(nowDate.getMinutes())
      )}:${toThaiDigits(padTwo(nowDate.getSeconds()))} น.`
    : "--:--:-- น.";

  return (
    <section className="card-surface overflow-hidden border-gold-accent/35 p-4 sm:p-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-gold-accent/35 bg-gold-soft px-3 py-1 text-xs font-bold text-gold-accent">
              <Sun className="h-3.5 w-3.5 shrink-0" />
              <span className="text-balance-thai">{greetingText}</span>
            </div>
            {mounted && profile && (
              <Link
                href="/welcome"
                className="text-xs font-bold text-text-muted underline-offset-2 hover:text-gold-accent hover:underline"
              >
                แก้ไขชื่อ
              </Link>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs text-text-primary sm:text-sm">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-4 w-4 shrink-0 text-gold-accent" />
              <span>{formattedThaiDate}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-gold-accent">
              <Clock className="h-4 w-4 shrink-0" />
              <span>{formattedThaiTime}</span>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
          <button
            type="button"
            onClick={() => setManualOffset((prev) => prev + 1)}
            className="btn-tactile-secondary px-3 py-2 text-xs"
            title="สุ่มเปลี่ยนพุทธสุภาษิต"
          >
            <RefreshCw className="h-3.5 w-3.5 shrink-0 text-gold-accent" />
            <span>สุ่มสุภาษิต</span>
          </button>
          <Link
            href="/proverbs"
            className="btn-tactile-secondary px-3 py-2 text-xs"
          >
            <BookMarked className="h-3.5 w-3.5 shrink-0 text-gold-accent" />
            <span>คลัง ({toThaiDigits(BUDDHIST_PROVERBS.length)} บท)</span>
          </Link>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-border-hairline bg-bg-primary/90 p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-text-muted">
          <span className="text-gold-accent">
            พุทธสุภาษิตประจำวัน (บทที่ {toThaiDigits(activeProverb.order)} /{" "}
            {toThaiDigits(BUDDHIST_PROVERBS.length)})
          </span>
          <span className="rounded-md border border-border-hairline bg-bg-surface px-2 py-0.5 text-text-primary">
            ที่มา: {activeProverb.reference}
          </span>
        </div>
        <p className="text-balance-thai mt-2 text-base font-bold text-text-primary sm:text-xl">
          “
          {settings.scriptMode === "pali"
            ? activeProverb.pali
            : activeProverb.thai}
          ”
        </p>
        <p className="text-balance-thai mt-1 text-xs text-gold-accent sm:text-sm">
          แปล: {activeProverb.meaning}
        </p>
      </div>
    </section>
  );
}
