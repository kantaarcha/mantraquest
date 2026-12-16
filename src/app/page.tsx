"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck2,
  Flame,
  History,
  Keyboard,
  Landmark,
  MapPin,
  ScrollText,
  Shield,
  ShoppingBag,
  Sparkles,
  Trophy,
} from "lucide-react";
import { CHANTS } from "@/data/chants";
import { BUDDHIST_PROVERBS } from "@/data/proverbs";
import { useApp } from "@/context/AppContext";
import { GoldFlakesBackground } from "@/components/GoldFlakesBackground";
import { HomeGreetingCard } from "@/components/HomeGreetingCard";
import { DifficultyBadge } from "@/components/DifficultyBadge";
import { RelicAltarStrip } from "@/components/RelicAltarStrip";
import { toThaiDigits } from "@/lib/thai-digits";

function getDayOfYear(): number {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  return Math.floor(
    (now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
  );
}

export default function HomePage() {
  const { settings, progress, wallet, mounted, setIsSettingsOpen, recordLotusTap } =
    useApp();

  const dayOfYear = useMemo(() => (mounted ? getDayOfYear() : 0), [mounted]);
  const dailyChant = CHANTS[dayOfYear % CHANTS.length] ?? CHANTS[0];
  const initialProverbIndex = dayOfYear % BUDDHIST_PROVERBS.length;

  const { completedChantsCount, totalSessions } = useMemo(() => {
    const values = Object.values(progress.chants);
    return {
      completedChantsCount: values.filter(
        (c) => c.completedTyping > 0 || c.completedMemorize > 0
      ).length,
      totalSessions: values.reduce(
        (sum, c) => sum + c.completedTyping + c.completedMemorize,
        0
      ),
    };
  }, [progress.chants]);

  const previewLine =
    settings.scriptMode === "pali"
      ? dailyChant.lines[0].pali
      : dailyChant.lines[0].thai;

  return (
    <>
      <GoldFlakesBackground />

      <div className="relative z-10 space-y-6 sm:space-y-8">
        {/* Hero Section */}
        <section className="flex flex-col justify-between gap-6 md:flex-row md:items-center md:gap-8">
          <div className="w-full space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h1 className="text-balance-thai flex-1 text-2xl font-bold leading-snug tracking-tight text-text-primary sm:text-4xl">
                ฝึกพิมพ์อย่างมีสติ{" "}
                <span className="text-gold-accent">ซึมซับคำสอน</span>{" "}
                ทีละคำอย่างสงบ
              </h1>

              {/* Mobile Golden Lotus beside H1 */}
              <button
                type="button"
                onClick={() => recordLotusTap()}
                aria-label="ดอกบัวสีทองแห่ง MantraQuests"
                className="shrink-0 cursor-pointer rounded-full p-0.5 transition-transform active:scale-90 md:hidden"
              >
                <img
                  src="/logo.png"
                  alt="MantraQuests ดอกบัวสีทอง"
                  className="h-20 w-20 object-contain drop-shadow-sm sm:h-24 sm:w-24"
                />
              </button>
            </div>

            <p className="text-balance-thai max-w-xl text-sm leading-relaxed text-text-secondary sm:text-base">
              ครบทั้งบทสวดพื้นฐาน อิติปิโส (ประคำ ๑๐๘ จบ) พาหุงมหากา ยันต์เกราะเพชร (ประคำสีตามวัน)
              พิธีสงฆ์สวด{"\u200B"}ตาม{"\u200B"}พระ ไหว้พระเกศแก้วจุฬามณี พุทธสุภาษิต ๑๐๐ บท และหลักธรรม ๒๗ หมวดถึงชั้นเอก
            </p>

            {/* Symmetric grid on phones, wrap row on desktop */}
            <div className="grid grid-cols-2 gap-2.5 pt-1 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
              <Link
                href={`/practice/${dailyChant.slug}`}
                className="btn-tactile-primary col-span-2 px-5 py-3 text-sm sm:col-span-1"
              >
                เริ่มฝึกบทแนะนำวันนี้
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/library"
                className="btn-tactile-secondary px-4 py-2.5 text-xs sm:px-5 sm:py-3 sm:text-sm"
              >
                คลังบทสวด ({toThaiDigits(CHANTS.length)} บท)
              </Link>
              <Link
                href="/dhamma"
                className="btn-tactile-secondary px-4 py-2.5 text-xs sm:py-3 sm:text-sm"
              >
                หลักธรรม (ชั้นตรี–เอก)
              </Link>
              <Link
                href="/ceremony"
                className="btn-tactile-secondary col-span-2 px-4 py-2.5 text-xs sm:col-span-1 sm:py-3 sm:text-sm"
              >
                พิธีสงฆ์สวด{"\u200B"}ตาม{"\u200B"}พระ
              </Link>
            </div>
          </div>

          <div className="hidden shrink-0 md:flex md:items-center md:justify-center">
            <button
              type="button"
              onClick={() => recordLotusTap()}
              aria-label="ดอกบัวสีทองแห่ง MantraQuests"
              className="group cursor-pointer rounded-full p-1 transition-transform active:scale-90"
            >
              <img
                src="/logo.png"
                alt="MantraQuests ดอกบัวสีทอง"
                className="h-40 w-40 object-contain drop-shadow-sm transition-transform group-hover:scale-105"
              />
            </button>
          </div>
        </section>

        {/* Isolated Greeting, Clock & Daily Buddhist Proverb (No parent re-render per second) */}
        <HomeGreetingCard initialProverbIndex={initialProverbIndex} />

        {/* Cumulative Relic Offerings Altar */}
        <RelicAltarStrip compact showShopLink />

        {/* Daily Quest Card + Progress */}
        <section className="grid gap-4 md:grid-cols-3 md:gap-5">
          <div className="card-surface p-4 sm:p-6 md:col-span-2">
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

            <h2 className="text-balance-thai mt-3 text-lg font-bold text-text-primary sm:text-xl">
              {dailyChant.title}
            </h2>
            <p className="text-balance-thai mt-1 text-xs text-text-secondary sm:text-sm">
              {dailyChant.purpose}
            </p>

            <div className="mt-4 rounded-xl border border-border-hairline bg-bg-primary p-3.5 sm:p-4">
              <label className="mb-1 block text-[11px] text-text-muted">
                ตัวอย่าง ({settings.scriptMode === "pali" ? "บาลีมีพินทุ" : "คำอ่านไทย"}):
              </label>
              <p className="text-balance-thai font-[family-name:var(--font-thasadith)] text-base font-bold text-text-primary sm:text-lg">
                {previewLine}
              </p>
            </div>

            <div className="mt-4 flex flex-col gap-2.5 sm:mt-5 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={() => setIsSettingsOpen(true)}
                className="btn-tactile-secondary w-full px-3 py-2 text-xs sm:w-auto sm:py-1.5"
              >
                เปิดการตั้งค่า (คำอ่าน / บาลี)
              </button>

              <div className="grid grid-cols-3 gap-2 sm:flex sm:items-center">
                <Link
                  href={`/practice/${dailyChant.slug}?mode=words`}
                  className="btn-tactile-secondary px-2 py-2 text-xs sm:px-3.5"
                >
                  อ่าน & แปล
                </Link>
                <Link
                  href={`/practice/${dailyChant.slug}?mode=memorize`}
                  className="btn-tactile-secondary px-2 py-2 text-xs sm:px-3.5"
                >
                  ท่องจำ
                </Link>
                <Link
                  href={`/practice/${dailyChant.slug}?mode=typing`}
                  className="btn-tactile-primary px-2 py-2 text-xs sm:px-4"
                >
                  ฝึกพิมพ์
                </Link>
              </div>
            </div>
          </div>

          {/* Progress Card */}
          <div className="card-surface flex flex-col justify-between p-4 sm:p-6">
            <div>
              <div className="flex items-center justify-between">
                <label className="text-xs text-text-muted">
                  ความคืบหน้า & แต้มสติ
                </label>
                <Flame className="h-4 w-4 text-gold-accent" />
              </div>

              <div className="mt-3 space-y-3 sm:mt-4 sm:space-y-4">
                <div className="flex items-baseline justify-between gap-2">
                  <div className="font-label text-3xl font-bold text-gold-accent">
                    {toThaiDigits(mounted ? progress.streakDays : 0)}{" "}
                    <span className="text-sm text-text-secondary">
                      วันต่อเนื่อง
                    </span>
                  </div>
                  <Link
                    href="/shop"
                    className="inline-flex items-center gap-1 rounded-full border border-gold-accent/40 bg-gold-soft px-2.5 py-0.5 font-label text-xs text-gold-accent"
                  >
                    <Sparkles className="h-3 w-3" />
                    {toThaiDigits(mounted ? wallet.availablePoints : 0)} แต้ม
                  </Link>
                </div>

                <div className="grid grid-cols-2 gap-3 border-t border-border-hairline pt-3 sm:pt-4">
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

            <div className="mt-4 grid grid-cols-2 gap-2 sm:mt-5">
              <Link
                href="/progress"
                className="btn-tactile-secondary justify-between px-3 py-2 text-xs"
              >
                <span>ดูสถิติ</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/achievements"
                className="btn-tactile-secondary justify-between px-3 py-2 text-xs"
              >
                <span className="inline-flex items-center gap-1">
                  <Trophy className="h-3.5 w-3.5 text-gold-accent" />
                  ความสำเร็จ
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>

        {/* Daily Activities & Dharma Shop Highlight */}
        <section className="grid gap-3.5 sm:grid-cols-2 sm:gap-4">
          <Link
            href="/activities"
            className="card-surface flex items-center justify-between gap-4 border-gold-accent/35 bg-gradient-to-br from-bg-surface to-gold-soft/45 p-4 transition-colors hover:border-gold-accent sm:p-5"
          >
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-gold-accent">
                <CalendarCheck2 className="h-4 w-4" />
                <span>กิจกรรมเก็บแต้มสติประจำวัน (สูงสุด +๘๕ แต้ม/วัน)</span>
              </div>
              <h3 className="text-base font-bold text-text-primary sm:text-lg">
                ตอบคำถามธรรมะ • จับคู่สุภาษิต • นับลูกประคำ
              </h3>
              <p className="text-balance-thai text-xs text-text-secondary">
                เล่นสนุกได้ทุกวัน สะสมแต้มสติไว้แลกของสะสมบารมีและสกิลในร้านค้า
              </p>
            </div>
            <ArrowRight className="h-5 w-5 shrink-0 text-gold-accent" />
          </Link>

          <Link
            href="/shop"
            className="card-surface flex items-center justify-between gap-4 border-gold-accent/35 bg-gradient-to-br from-bg-surface to-gold-soft/45 p-4 transition-colors hover:border-gold-accent sm:p-5"
          >
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-gold-accent">
                <ShoppingBag className="h-4 w-4" />
                <span>
                  ร้านค้าธรรมะ • คงเหลือ {toThaiDigits(mounted ? wallet.availablePoints : 0)} แต้มสติ
                </span>
              </div>
              <h3 className="text-base font-bold text-text-primary sm:text-lg">
                ของสะสมสั่งสมบารมี สกิล & วิหารถาวร
              </h3>
              <p className="text-balance-thai text-xs text-text-secondary">
                ทุกชิ้นบนแท่นบูชารวมพลังทบแต้มสติร่วมกันถาวร กรอบและวิหารชิ้นเดียวตลอดชีพ
              </p>
            </div>
            <ArrowRight className="h-5 w-5 shrink-0 text-gold-accent" />
          </Link>
        </section>

        {/* Featured Paths */}
        <section className="grid gap-3.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
          <Link
            href="/ceremony"
            className="card-surface flex flex-col justify-between p-4 transition-colors hover:border-gold-accent/60 sm:p-5"
          >
            <div>
              <Landmark className="h-5 w-5 text-gold-accent" />
              <h3 className="text-balance-thai mt-3 text-base font-bold text-text-primary">
                พิธีสงฆ์ (สวด{"\u200B"}ตาม{"\u200B"}พระ)
              </h3>
              <p className="text-balance-thai mt-1 text-xs leading-relaxed text-text-secondary">
                ครบทุกขั้นตอน: จุดธูปเทียน อาราธนา-สมาทานศีล ถวายสังฆทาน ยะถา-สัพพี และกรวดน้ำ
              </p>
            </div>
            <span className="mt-3 font-label text-xs text-gold-accent sm:mt-4">
              เปิดดูลำดับบทสวด →
            </span>
          </Link>

          <Link
            href="/mala"
            className="card-surface flex flex-col justify-between p-4 transition-colors hover:border-gold-accent/60 sm:p-5"
          >
            <div>
              <Shield className="h-5 w-5 text-gold-accent" />
              <h3 className="text-balance-thai mt-3 text-base font-bold text-text-primary">
                ลูกประคำ ๑๐๘ & ประคำสี
              </h3>
              <p className="text-balance-thai mt-1 text-xs leading-relaxed text-text-secondary">
                ตารางลูกประคำอิติปิโสครบ ๑๐๘ ลูก และประคำสีตามวันเกิดสำหรับคาถายันต์เกราะเพชร
              </p>
            </div>
            <span className="mt-3 font-label text-xs text-gold-accent sm:mt-4">
              เปิดแท็บลูกประคำ →
            </span>
          </Link>

          <Link
            href="/practice/chinnabanchorn"
            className="card-surface flex flex-col justify-between p-4 transition-colors hover:border-gold-accent/60 sm:p-5"
          >
            <div>
              <Sparkles className="h-5 w-5 text-gold-accent" />
              <h3 className="text-balance-thai mt-3 text-base font-bold text-text-primary">
                ชินบัญชร (๑๕ บทเต็ม)
              </h3>
              <p className="text-balance-thai mt-1 text-xs leading-relaxed text-text-secondary">
                แยกบทที่ ๑–๑๕ ชัดเจน ฝึกพิมพ์หรือท่องทีละบทพร้อมคำแปลทั้งบรรทัด
              </p>
            </div>
            <span className="mt-3 font-label text-xs text-gold-accent sm:mt-4">
              เริ่มฝึกทีละบท →
            </span>
          </Link>

          <Link
            href="/practice/pahung-mahaka"
            className="card-surface flex flex-col justify-between p-4 transition-colors hover:border-gold-accent/60 sm:p-5"
          >
            <div>
              <Keyboard className="h-5 w-5 text-gold-accent" />
              <h3 className="text-balance-thai mt-3 text-base font-bold text-text-primary">
                พาหุงมหากา (๕ ดาว)
              </h3>
              <p className="text-balance-thai mt-1 text-xs leading-relaxed text-text-secondary">
                พุทธชัยมงคลคาถา ๘ บท ต่อด้วยมหากาฯ และภะวะตุฯ ครบ ๒๕ ท่อน
              </p>
            </div>
            <span className="mt-3 font-label text-xs text-gold-accent sm:mt-4">
              ท้าทายพิมพ์ทั้งบท →
            </span>
          </Link>
        </section>

        {/* New Cultural & Knowledge Explorations */}
        <section className="grid gap-3.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
          <Link
            href="/siamsi"
            className="card-surface flex flex-col justify-between border-gold-accent/35 p-4 transition-colors hover:border-gold-accent sm:p-5"
          >
            <div>
              <ScrollText className="h-5 w-5 text-gold-accent" />
              <h3 className="mt-3 text-base font-bold text-text-primary">
                เซียมซี & ล้วงปิงปอง (๓๐ ใบ)
              </h3>
              <p className="text-balance-thai mt-1 text-xs leading-relaxed text-text-secondary">
                เขย่ากระบอกไม้ไผ่หรือล้วงปิงปองในโอ่งรับกลอนทำนายวันละ ๑ ครั้ง พร้อมบทสวดประจำใบ
              </p>
            </div>
            <span className="mt-3 font-label text-xs text-gold-accent">
              ไปเสี่ยงเซียมซี / ปิงปอง →
            </span>
          </Link>

          <Link
            href="/temple"
            className="card-surface flex flex-col justify-between border-gold-accent/35 p-4 transition-colors hover:border-gold-accent sm:p-5"
          >
            <div>
              <MapPin className="h-5 w-5 text-gold-accent" />
              <h3 className="mt-3 text-base font-bold text-text-primary">
                องค์ประกอบวัด & แผนผังวัด
              </h3>
              <p className="text-balance-thai mt-1 text-xs leading-relaxed text-text-secondary">
                เรียนรู้ส่วนประกอบ ๑๐ ส่วนในวัด พร้อมแผนที่ชี้จุดของวัดโพธิ์ วัดใหญ่ และดอยสุเทพ
              </p>
            </div>
            <span className="mt-3 font-label text-xs text-gold-accent">
              เปิดดูแผนผังวัด →
            </span>
          </Link>

          <Link
            href="/legends"
            className="card-surface flex flex-col justify-between border-gold-accent/35 p-4 transition-colors hover:border-gold-accent sm:p-5"
          >
            <div>
              <History className="h-5 w-5 text-gold-accent" />
              <h3 className="mt-3 text-base font-bold text-text-primary">
                ตำนานเกจิ & พุทธตำนาน
              </h3>
              <p className="text-balance-thai mt-1 text-xs leading-relaxed text-text-secondary">
                ตำนานเกจิไสไม้ ภูเขาควาย ดงพญาเย็น หลวงปู่ทวด และเรื่องเล่าศักดิ์สิทธิ์ครบชุด
              </p>
            </div>
            <span className="mt-3 font-label text-xs text-gold-accent">
              อ่านตำนานทั้ง ๓๒ เรื่อง →
            </span>
          </Link>

          <Link
            href="/buddha-history"
            className="card-surface flex flex-col justify-between border-gold-accent/35 p-4 transition-colors hover:border-gold-accent sm:p-5"
          >
            <div>
              <Sparkles className="h-5 w-5 text-gold-accent" />
              <h3 className="mt-3 text-base font-bold text-text-primary">
                พุทธประวัติ & วันสำคัญ
              </h3>
              <p className="text-balance-thai mt-1 text-xs leading-relaxed text-text-secondary">
                เหตุการณ์ประสูติ ตรัสรู้ วันมาฆะ–วิสาขะ–อาสาฬหะ–ออกพรรษา จนถึงปรินิพพาน
              </p>
            </div>
            <span className="mt-3 font-label text-xs text-gold-accent">
              ศึกษาพุทธประวัติ →
            </span>
          </Link>
        </section>
      </div>
    </>
  );
}
