"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Flame, Keyboard, Sparkles, Volume2 } from "lucide-react";
import { CHANTS } from "@/data/chants";
import { useApp } from "@/context/AppContext";

export default function HomePage() {
  const {
    settings,
    progress,
    mounted,
    setIsSettingsOpen,
    toggleAmbientAudio,
  } = useApp();

  const [dailyIndex, setDailyIndex] = React.useState(0);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      const now = new Date();
      const start = new Date(now.getFullYear(), 0, 0);
      const dayOfYear = Math.floor(
        (now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
      );
      setDailyIndex(dayOfYear % CHANTS.length);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const dailyChant = CHANTS[dailyIndex] ?? CHANTS[0];

  const completedChantsCount = Object.values(progress.chants).filter(
    (c) => c.completedTyping > 0 || c.completedMemorize > 0
  ).length;

  const totalSessions = Object.values(progress.chants).reduce(
    (sum, c) => sum + c.completedTyping + c.completedMemorize,
    0
  );

  const previewLine =
    settings.scriptMode === "pali"
      ? dailyChant.lines[0].pali
      : dailyChant.lines[0].thai;

  return (
    <div className="space-y-10">
      {/* Hero Section */}
      <section className="flex flex-col justify-between gap-6 pt-2 md:flex-row md:items-center">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-border-hairline bg-bg-surface px-3.5 py-1 text-xs font-bold text-text-secondary">
            <span className="h-1.5 w-1.5 rounded-full bg-gold-accent" />
            <span>MantraQuests (มนตราเควส) • ฝึกพิมพ์ & ท่องบทสวดมนต์</span>
          </div>

          <h1 className="max-w-2xl text-3xl font-bold leading-snug tracking-tight text-text-primary sm:text-4xl">
            ฝึกพิมพ์อย่างมีสติ{" "}
            <span className="text-gold-accent">ซึมซับคำสอน</span>{" "}
            ทีละคำอย่างสงบ
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-text-secondary">
            ครบทั้งบทสวดพื้นฐาน อิติปิโส ๓ ห้อง พาหุงมหากา พิธีสงฆ์สวดตามพระ
            และพระคาถาสำคัญ พร้อมคำแปลแบบ ๑ คำต่อ ๑ แปล และเสียงดนตรีคลอแนวอินเดีย–พุทธ
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href={`/practice/${dailyChant.slug}`}
              className="inline-flex items-center gap-2 rounded-xl bg-gold-accent px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-gold-hover dark:text-[#141210]"
            >
              เริ่มฝึกบทแนะนำวันนี้
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/library"
              className="inline-flex items-center gap-2 rounded-xl border border-border-hairline bg-bg-surface px-5 py-3 text-sm font-bold text-text-primary transition-colors hover:border-gold-accent/50"
            >
              คลังบทสวด ({CHANTS.length} บท)
            </Link>
            <button
              type="button"
              onClick={toggleAmbientAudio}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold transition-colors ${
                mounted && settings.ambientAudio
                  ? "border-gold-accent bg-gold-soft text-gold-accent"
                  : "border-border-hairline bg-bg-surface text-text-secondary hover:border-gold-accent/50"
              }`}
            >
              <Volume2 className="h-4 w-4" />
              {mounted && settings.ambientAudio ? "ปิดเสียงคลอ" : "เปิดเสียงอินเดียคลอ"}
            </button>
          </div>
        </div>

        <div className="hidden shrink-0 md:block">
          <img
            src="/logo.jpg"
            alt="MantraQuests ดอกบัวสีทอง"
            className="h-36 w-36 rounded-2xl border border-border-hairline object-cover"
          />
        </div>
      </section>

      {/* Daily Quest Card + Mini Progress */}
      <section className="grid gap-5 md:grid-cols-3">
        <div className="rounded-2xl border border-border-hairline bg-bg-surface p-6 md:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold tracking-wide text-gold-accent">
              บทสวดแนะนำประจำวัน (Daily Quest)
            </span>
            <span className="rounded-md border border-border-hairline bg-bg-primary px-2.5 py-0.5 text-xs font-bold text-text-muted">
              ระดับ: {dailyChant.difficulty} • ~{dailyChant.estimatedMinutes} นาที
            </span>
          </div>

          <h2 className="mt-3 text-xl font-bold text-text-primary">
            {dailyChant.title}
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            {dailyChant.subtitle}
          </p>

          <div className="mt-4 rounded-xl border border-border-hairline bg-bg-primary p-4">
            <div className="mb-1 text-[11px] font-bold text-text-muted">
              ตัวอย่าง ({settings.scriptMode === "pali" ? "บาลีมีพินทุ" : "คำอ่านไทย"}):
            </div>
            <p className="font-[family-name:var(--font-thasadith)] text-lg font-bold text-text-primary">
              {previewLine}
            </p>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setIsSettingsOpen(true)}
              className="text-xs font-bold text-text-muted underline decoration-border-strong underline-offset-4 transition-colors hover:text-gold-accent"
            >
              สลับโหมดคำอ่านไทย / บาลีในการตั้งค่า
            </button>

            <div className="flex items-center gap-2">
              <Link
                href={`/practice/${dailyChant.slug}?mode=words`}
                className="rounded-xl border border-border-hairline bg-bg-primary px-3.5 py-2 text-xs font-bold text-text-primary transition-colors hover:border-gold-accent/50"
              >
                แปลคำต่อคำ
              </Link>
              <Link
                href={`/practice/${dailyChant.slug}?mode=memorize`}
                className="rounded-xl border border-border-hairline bg-bg-primary px-3.5 py-2 text-xs font-bold text-text-primary transition-colors hover:border-gold-accent/50"
              >
                ฝึกท่องจำ
              </Link>
              <Link
                href={`/practice/${dailyChant.slug}?mode=typing`}
                className="rounded-xl bg-gold-accent px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-gold-hover dark:text-[#141210]"
              >
                ฝึกพิมพ์ทันที
              </Link>
            </div>
          </div>
        </div>

        {/* Progress Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-border-hairline bg-bg-surface p-6">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-text-muted">
                ความคืบหน้าของคุณ
              </span>
              <Flame className="h-4 w-4 text-gold-accent" />
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <div className="font-[family-name:var(--font-google-sans)] text-3xl font-bold text-gold-accent">
                  {mounted ? progress.streakDays : 0}{" "}
                  <span className="text-sm font-medium text-text-secondary">
                    วันต่อเนื่อง
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 border-t border-border-hairline pt-4">
                <div>
                  <div className="text-xs font-bold text-text-muted">บทที่ฝึกแล้ว</div>
                  <div className="mt-0.5 font-[family-name:var(--font-google-sans)] text-xl font-bold text-text-primary">
                    {mounted ? completedChantsCount : 0}/{CHANTS.length}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-bold text-text-muted">รอบที่ฝึกจบ</div>
                  <div className="mt-0.5 font-[family-name:var(--font-google-sans)] text-xl font-bold text-text-primary">
                    {mounted ? totalSessions : 0}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <Link
            href="/progress"
            className="mt-5 inline-flex items-center justify-between rounded-xl border border-border-hairline bg-bg-primary px-3.5 py-2.5 text-xs font-bold text-text-secondary transition-colors hover:border-gold-accent/50 hover:text-text-primary"
          >
            <span>ดูสถิติและป้ายความสำเร็จ</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* Quick Shortcuts to Ceremony & Special Katha */}
      <section className="grid gap-4 sm:grid-cols-3">
        <Link
          href="/ceremony"
          className="rounded-2xl border border-border-hairline bg-bg-surface p-5 transition-colors hover:border-gold-accent/50"
        >
          <BookOpen className="h-5 w-5 text-gold-accent" />
          <h3 className="mt-3 text-base font-bold text-text-primary">
            โหมดพิธีสงฆ์ (สวดตามพระ)
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-text-secondary">
            เรียงลำดับ ๑–๕: อาราธนาศีล ธรรม พระปริตร ถวายสังฆทาน และกรวดน้ำ
          </p>
        </Link>

        <Link
          href="/practice/yant-krophet"
          className="rounded-2xl border border-border-hairline bg-bg-surface p-5 transition-colors hover:border-gold-accent/50"
        >
          <Sparkles className="h-5 w-5 text-gold-accent" />
          <h3 className="mt-3 text-base font-bold text-text-primary">
            ยันต์เกราะเพชร ๗ วัน (๘ สี)
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-text-secondary">
            ฝึกคาถาประจำวันเกิดครบทั้ง ๗ วันรวมพุธกลางคืน พร้อมสีมงคลประจำวัน
          </p>
        </Link>

        <Link
          href="/practice/itipiso-full"
          className="rounded-2xl border border-border-hairline bg-bg-surface p-5 transition-colors hover:border-gold-accent/50"
        >
          <Keyboard className="h-5 w-5 text-gold-accent" />
          <h3 className="mt-3 text-base font-bold text-text-primary">
            อิติปิโส ๓ ห้อง & พาหุงมหากา
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-text-secondary">
            พุทธคุณ ธรรมคุณ สังฆคุณ ฉบับเต็ม พร้อมคำแปล ๑ คำต่อ ๑ ความหมาย
          </p>
        </Link>
      </section>
    </div>
  );
}
