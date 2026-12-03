"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  CalendarDays,
  Clock,
  Flame,
  Keyboard,
  RefreshCw,
  Shield,
  Sparkles,
  Sun,
} from "lucide-react";
import { CHANTS } from "@/data/chants";
import { BUDDHIST_PROVERBS } from "@/data/proverbs";
import { useApp } from "@/context/AppContext";
import { GoldFlakesBackground } from "@/components/GoldFlakesBackground";
import { DifficultyBadge } from "@/components/DifficultyBadge";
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

export default function HomePage() {
  const { settings, progress, profile, mounted, setIsSettingsOpen } = useApp();

  const [dailyIndex, setDailyIndex] = React.useState(0);
  const [proverbIndex, setProverbIndex] = React.useState(0);
  const [nowDate, setNowDate] = React.useState<Date | null>(null);

  React.useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setNowDate(now);
      const start = new Date(now.getFullYear(), 0, 0);
      const dayOfYear = Math.floor(
        (now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
      );
      setDailyIndex(dayOfYear % CHANTS.length);
      setProverbIndex((prev) =>
        prev === 0 ? dayOfYear % BUDDHIST_PROVERBS.length : prev
      );
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  const dailyChant = CHANTS[dailyIndex] ?? CHANTS[0];
  const activeProverb = BUDDHIST_PROVERBS[proverbIndex] ?? BUDDHIST_PROVERBS[0];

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
    <>
      <GoldFlakesBackground />

      <div className="relative z-10 space-y-8">
        {/* Hero Section */}
        <section className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div className="space-y-4">
            <h1 className="text-balance-thai max-w-2xl text-3xl font-bold leading-snug tracking-tight text-text-primary sm:text-4xl">
              ฝึกพิมพ์อย่างมีสติ{" "}
              <span className="text-gold-accent">ซึมซับคำสอน</span>{" "}
              ทีละคำอย่างสงบ
            </h1>

            <p className="text-balance-thai max-w-xl text-base leading-relaxed text-text-secondary">
              ครบทั้งบทสวดพื้นฐาน อิติปิโส ๓ ห้อง พาหุงมหากา บทถวายพรพระ
              ธัมมจักกัปปวัตตนสูตร อนัตตลักขณสูตร พิธีสงฆ์สวด{"\u200B"}ตาม{"\u200B"}พระ{" "}
              ป้องกันภัย ๑๐ ทิศ อิติปิโส นพเคราะห์ และคำแปลศัพท์ใต้แต่ละคำ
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
              <Link
                href="/belief"
                className="btn-tactile-secondary px-4 py-3 text-sm"
              >
                บทสวดตามความเชื่อ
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

        {/* Device Greeting, Date/Time & Daily Buddhist Proverb (Below Hero) */}
        <section className="card-surface overflow-hidden border-gold-accent/35 p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-2 rounded-full border border-gold-accent/35 bg-gold-soft px-3 py-1 text-xs font-bold text-gold-accent">
                  <Sun className="h-3.5 w-3.5" />
                  <span>{greetingText} • ยินดีต้อนรับสู่ MantraQuests</span>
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

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-sm text-text-primary">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="h-4 w-4 text-gold-accent" />
                  <span>{formattedThaiDate}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-gold-accent">
                  <Clock className="h-4 w-4" />
                  <span>{formattedThaiTime}</span>
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setProverbIndex((prev) => (prev + 1) % BUDDHIST_PROVERBS.length)
                }
                className="btn-tactile-secondary px-3 py-1.5 text-xs"
                title="สุ่มเปลี่ยนพุทธสุภาษิต"
              >
                <RefreshCw className="h-3.5 w-3.5 text-gold-accent" />
                เปลี่ยนพุทธสุภาษิต
              </button>
              <Link
                href="/proverbs"
                className="btn-tactile-secondary px-3 py-1.5 text-xs"
              >
                <BookMarked className="h-3.5 w-3.5 text-gold-accent" />
                คลังพุทธสุภาษิต ({toThaiDigits(BUDDHIST_PROVERBS.length)} บท)
              </Link>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-border-hairline bg-bg-primary/90 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-text-muted">
              <span className="text-gold-accent">
                พุทธสุภาษิตประจำวัน (บทที่ {toThaiDigits(activeProverb.order)} /{" "}
                {toThaiDigits(BUDDHIST_PROVERBS.length)})
              </span>
              <span className="rounded-md border border-border-hairline bg-bg-surface px-2 py-0.5 text-text-primary">
                ที่มา: {activeProverb.reference}
              </span>
            </div>
            <p className="text-balance-thai mt-2 text-lg font-bold text-text-primary sm:text-xl">
              “
              {settings.scriptMode === "pali"
                ? activeProverb.pali
                : activeProverb.thai}
              ”
            </p>
            <p className="text-balance-thai mt-1 text-sm text-gold-accent">
              แปล: {activeProverb.meaning}
            </p>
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
                พิธีสงฆ์ (สวด{"\u200B"}ตาม{"\u200B"}พระ)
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
                บทถวายพรพระ (ครบชุด)
              </h3>
              <p className="text-balance-thai mt-1 text-xs leading-relaxed text-text-secondary">
                ชุดใหญ่ครบสมบูรณ์: นะโม ไตรสรณคมน์ อิติปิโส ๓ ห้อง ต่อด้วยพาหุงและมหากาฯ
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
