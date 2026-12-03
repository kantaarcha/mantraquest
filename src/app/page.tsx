"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Flame, Keyboard, Shield, Sparkles } from "lucide-react";
import { CHANTS } from "@/data/chants";
import { useApp } from "@/context/AppContext";
import { GoldFlakesBackground } from "@/components/GoldFlakesBackground";
import { DifficultyBadge } from "@/components/DifficultyBadge";
import { toThaiDigits } from "@/lib/thai-digits";

export default function HomePage() {
  const { settings, progress, mounted, setIsSettingsOpen } = useApp();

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
    <>
      <GoldFlakesBackground />

      <div className="relative z-10 space-y-10">
        {/* Hero Section */}
        <section className="flex flex-col justify-between gap-8 pt-2 md:flex-row md:items-center">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-border-hairline bg-bg-surface/90 px-3.5 py-1 font-label text-xs text-text-secondary">
              <span className="h-2 w-2 rounded-full bg-gold-accent" />
              <span>MantraQuests (มนตราเควส) • ฝึกสติผ่านบทสวดมนต์</span>
            </div>

            <h1 className="text-balance-thai max-w-2xl text-3xl font-bold leading-snug tracking-tight text-text-primary sm:text-4xl">
              ฝึกพิมพ์อย่างมีสติ{" "}
              <span className="text-gold-accent">ซึมซับคำสอน</span>{" "}
              ทีละคำอย่างสงบ
            </h1>

            <p className="text-balance-thai max-w-xl text-base leading-relaxed text-text-secondary">
              ครบทั้งบทสวดพื้นฐาน อิติปิโส ๓ ห้อง พาหุงมหากา ชัยมงคลคาถาฉบับเต็ม
              พิธีสงฆ์สวดตามพระ ชินบัญชร ๑๕ บท ยันต์เกราะเพชร และท้าวเวสสุวรรณ
              พร้อมคำแปลใต้แต่ละคำแบบ ๑ ต่อ ๑
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href={`/practice/${dailyChant.slug}`}
                className="btn-tactile-primary px-5 py-3 text-sm"
              >
                เริ่มฝึกบทแนะนำวันนี้
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/library"
                className="btn-tactile-secondary px-5 py-3 text-sm"
              >
                คลังบทสวด ({toThaiDigits(CHANTS.length)} บท)
              </Link>
              <Link
                href="/ceremony"
                className="btn-tactile-secondary px-4 py-3 text-sm"
              >
                โหมดพิธีสงฆ์
              </Link>
            </div>
          </div>

          <div className="hidden shrink-0 md:flex md:items-center md:justify-center">
            <img
              src="/logo.png"
              alt="MantraQuests ดอกบัวสีทอง"
              className="h-40 w-40 object-contain drop-shadow-sm"
            />
          </div>
        </section>

        {/* Daily Quest Card + Progress */}
        <section className="grid gap-5 md:grid-cols-3">
          <div className="card-surface p-6 md:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs tracking-wide text-gold-accent">
                บทสวดแนะนำประจำวัน (Daily Quest)
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <DifficultyBadge
                  difficulty={dailyChant.difficulty}
                  rating={dailyChant.rating}
                />
                <span className="rounded-md border border-border-hairline bg-bg-primary px-2.5 py-0.5 font-label text-xs text-text-muted">
                  ~{toThaiDigits(dailyChant.estimatedMinutes)} นาที
                </span>
              </div>
            </div>

            <h2 className="text-balance-thai mt-3 text-xl font-bold text-text-primary">
              {dailyChant.title}
            </h2>
            <p className="text-balance-thai mt-1 text-sm text-text-secondary">
              {dailyChant.purpose}
            </p>

            <div className="mt-4 rounded-xl border border-border-hairline bg-bg-primary p-4">
              <label className="mb-1 block text-[11px] text-text-muted">
                ตัวอย่าง ({settings.scriptMode === "pali" ? "บาลีมีพินทุ" : "คำอ่านไทย"}):
              </label>
              <p className="text-balance-thai font-[family-name:var(--font-thasadith)] text-lg font-bold text-text-primary">
                {previewLine}
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setIsSettingsOpen(true)}
                className="btn-tactile-secondary px-3 py-1.5 text-xs"
              >
                สลับคำอ่านไทย / บาลี
              </button>

              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/practice/${dailyChant.slug}?mode=words`}
                  className="btn-tactile-secondary px-3.5 py-2 text-xs"
                >
                  แปลทีละคำ
                </Link>
                <Link
                  href={`/practice/${dailyChant.slug}?mode=memorize`}
                  className="btn-tactile-secondary px-3.5 py-2 text-xs"
                >
                  ฝึกท่องจำ
                </Link>
                <Link
                  href={`/practice/${dailyChant.slug}?mode=typing`}
                  className="btn-tactile-primary px-4 py-2 text-xs"
                >
                  ฝึกพิมพ์ทันที
                </Link>
              </div>
            </div>
          </div>

          {/* Progress Card */}
          <div className="card-surface flex flex-col justify-between p-6">
            <div>
              <div className="flex items-center justify-between">
                <label className="text-xs text-text-muted">
                  ความคืบหน้าของคุณ
                </label>
                <Flame className="h-4 w-4 text-gold-accent" />
              </div>

              <div className="mt-4 space-y-4">
                <div>
                  <div className="font-label text-3xl font-bold text-gold-accent">
                    {toThaiDigits(mounted ? progress.streakDays : 0)}{" "}
                    <span className="text-sm text-text-secondary">
                      วันต่อเนื่อง
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 border-t border-border-hairline pt-4">
                  <div>
                    <label className="text-xs text-text-muted">บทที่ฝึกแล้ว</label>
                    <div className="mt-0.5 font-label text-xl font-bold text-text-primary">
                      {toThaiDigits(mounted ? completedChantsCount : 0)}/
                      {toThaiDigits(CHANTS.length)}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-text-muted">รอบที่ฝึกจบ</label>
                    <div className="mt-0.5 font-label text-xl font-bold text-text-primary">
                      {toThaiDigits(mounted ? totalSessions : 0)}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <Link
              href="/progress"
              className="btn-tactile-secondary mt-5 w-full justify-between px-3.5 py-2.5 text-xs"
            >
              <span>ดูสถิติและป้ายความสำเร็จ</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>

        {/* Featured Paths */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            href="/ceremony"
            className="card-surface flex flex-col justify-between p-5 transition-all hover:-translate-y-0.5 hover:border-gold-accent/60"
          >
            <div>
              <BookOpen className="h-5 w-5 text-gold-accent" />
              <h3 className="text-balance-thai mt-3 text-base font-bold text-text-primary">
                พิธีสงฆ์ (สวดตามพระ)
              </h3>
              <p className="text-balance-thai mt-1 text-xs leading-relaxed text-text-secondary">
                ครบทุกขั้นตอน: จุดธูปเทียน อาราธนา-สมาทานศีล ถวายสังฆทาน ยะถา-สัพพี และกรวดน้ำ
              </p>
            </div>
            <span className="mt-4 font-label text-xs text-gold-accent">
              เปิดดูลำดับบทสวด →
            </span>
          </Link>

          <Link
            href="/practice/yant-krophet"
            className="card-surface flex flex-col justify-between p-5 transition-all hover:-translate-y-0.5 hover:border-gold-accent/60"
          >
            <div>
              <Shield className="h-5 w-5 text-gold-accent" />
              <h3 className="text-balance-thai mt-3 text-base font-bold text-text-primary">
                ยันต์เกราะเพชร ๘ ทิศ
              </h3>
              <p className="text-balance-thai mt-1 text-xs leading-relaxed text-text-secondary">
                ตรงตามตำราครบ ๗ วัน (รวมพุธกลางคืน) พร้อมสี ทิศ และจำนวนจบประจำวัน
              </p>
            </div>
            <span className="mt-4 font-label text-xs text-gold-accent">
              เลือกวันเกิดของคุณ →
            </span>
          </Link>

          <Link
            href="/practice/chinnabanchorn"
            className="card-surface flex flex-col justify-between p-5 transition-all hover:-translate-y-0.5 hover:border-gold-accent/60"
          >
            <div>
              <Sparkles className="h-5 w-5 text-gold-accent" />
              <h3 className="text-balance-thai mt-3 text-base font-bold text-text-primary">
                ชินบัญชร (๑๕ บทเต็ม)
              </h3>
              <p className="text-balance-thai mt-1 text-xs leading-relaxed text-text-secondary">
                แยกบทที่ ๑–๑๕ ชัดเจน ฝึกพิมพ์หรือท่องทีละบทพร้อมคำแปลทีละคำ
              </p>
            </div>
            <span className="mt-4 font-label text-xs text-gold-accent">
              เริ่มฝึกทีละบท →
            </span>
          </Link>

          <Link
            href="/practice/chaimongkol-full"
            className="card-surface flex flex-col justify-between p-5 transition-all hover:-translate-y-0.5 hover:border-gold-accent/60"
          >
            <div>
              <Keyboard className="h-5 w-5 text-gold-accent" />
              <h3 className="text-balance-thai mt-3 text-base font-bold text-text-primary">
                ชัยมงคลคาถา (บทยาก)
              </h3>
              <p className="text-balance-thai mt-1 text-xs leading-relaxed text-text-secondary">
                ชุดใหญ่ครบสมบูรณ์: นะโม ไตรสรณคมน์ อิติปิโส ๓ ห้อง พาหุง และมหากาฯ
              </p>
            </div>
            <span className="mt-4 font-label text-xs text-gold-accent">
              ท้าทายพิมพ์ทั้งบท →
            </span>
          </Link>
        </section>
      </div>
    </>
  );
}
