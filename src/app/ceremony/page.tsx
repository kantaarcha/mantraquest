"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  Flame,
  Keyboard,
  Search,
  Sparkles,
  UserCheck,
  X,
} from "lucide-react";
import { CEREMONY_SEQUENCE } from "@/data/chants";
import { useApp } from "@/context/AppContext";
import { DifficultyBadge } from "@/components/DifficultyBadge";
import { toThaiDigits } from "@/lib/thai-digits";

const RITUAL_PREP_STEPS = [
  {
    step: "๑",
    title: "จุดเทียนและธูปบูชาพระรัตนตรัย",
    detail:
      "เจ้าภาพจุดเทียน ๒ เล่ม (จากขวาไปซ้ายของพระพุทธรูป) แล้วจุดธูป ๓ ดอก ปักในกระถางธูป จากนั้นกราบเบญจางคประดิษฐ์ ๓ ครั้ง",
  },
  {
    step: "๒",
    title: "อาราธนาศีลและสมาทานศีล ๕",
    detail:
      "ผู้เข้าพิธีกล่าวคำอาราธนาศีล ๕ แล้วพระสงฆ์นำสมาทานไตรสรณคมน์และศีล ๕ (ผู้เข้าพิธีกล่าวตามทีละข้อ)",
  },
  {
    step: "๓",
    title: "อาราธนาพระปริตร • ชุมนุมเทวดา & พาหุงฯ",
    detail:
      "ผู้เข้าพิธีกล่าวอาราธนาพระปริตร พระสงฆ์สวดชุมนุมเทวดา (สัคเคฯ) เจริญพระพุทธมนต์ จุดเทียนน้ำมนต์ และสวดพุทธชัยมงคลคาถา (พาหุงมหากาฯ)",
  },
  {
    step: "๔",
    title: "ถวายข้าวพระพุทธ & สังฆทาน",
    detail:
      "กล่าวคำถวายข้าวพระพุทธหน้าโต๊ะหมู่ แล้วประนมมือกล่าวคำถวายสังฆทานพร้อมกัน ก่อนประเคนภัตตาหารและไทยธรรม",
  },
  {
    step: "๕",
    title: "พระสงฆ์อนุโมทนา (ยะถา–สัพพี) & กรวดน้ำ",
    detail:
      "พระประธานสวด 'ยะถา วาริวะหาฯ' ผู้เข้าพิธีเริ่มรินน้ำกรวด; พอพระสงฆ์รับ 'สัพพีติโยฯ' รีบเทน้ำให้หมดแล้วพนมมือรับพร",
  },
  {
    step: "๖",
    title: "ลาข้าวพระพุทธ & เทน้ำกรวดลงดิน",
    detail:
      "หลังพระฉันเสร็จ กล่าวคำลาข้าวพระพุทธ 'เสสัง มังคะลัง ยาจามิ' และนำน้ำกรวดไปเทลงดินใต้ต้นไม้กลางแจ้ง",
  },
];

export default function CeremonyPage() {
  const { settings, progress, mounted } = useApp();
  const [query, setQuery] = useState("");

  const filteredSequence = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CEREMONY_SEQUENCE;
    return CEREMONY_SEQUENCE.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.paliTitle.toLowerCase().includes(q) ||
        c.purpose.toLowerCase().includes(q) ||
        (c.speakerRole ?? "").toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-gold-accent/40 bg-gold-soft px-3 py-1 font-label text-xs text-gold-accent">
          โหมดแยก: ศาสนพิธี & ลำดับพิธีสงฆ์ครบวงจร
        </div>
        <h1 className="text-balance-thai text-2xl font-bold text-text-primary sm:text-3xl">
          ลำดับพิธีสงฆ์และบทสวด{"\u200B"}ตาม{"\u200B"}พระ (ตั้งแต่เริ่มจนจบพิธี)
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-text-secondary text-balance-thai">
          คู่มือการปฏิบัติและบทสวดในงานบุญมงคลเรียงตามลำดับจริง ครบทั้งบทของ
          <strong className="text-gold-accent"> ผู้เข้าพิธีสวด</strong> และบทที่
          <strong className="text-gold-accent"> พระสงฆ์สวด</strong> (เช่น ชุมนุมเทวดา พาหุงมหากาฯ ยะถา–สัพพี)
        </p>
        <div className="rounded-xl border border-gold-accent/35 bg-gold-soft/70 px-4 py-2.5 text-xs leading-relaxed text-text-secondary text-balance-thai">
          <strong className="text-gold-accent">เกร็ดความต่าง: </strong>
          ในพิธีสงฆ์หรือการสวดทำวัตรที่รวม{" "}
          <Link href="/practice/itipiso-full" className="text-gold-accent underline">
            อิติปิโส ๓ ห้อง
          </Link>{" "}
          ต่อด้วย{" "}
          <Link href="/practice/pahung-mahaka" className="text-gold-accent underline">
            พาหุงมหากาฯ
          </Link>{" "}
          เรียกรวมว่า{" "}
          <Link href="/practice/chaimongkol-full" className="font-bold text-gold-accent underline">
            บทถวายพรพระ (อิติปิโส – พาหุงมหากาฯ)
          </Link>{" "}
          ส่วน “พาหุงมหากาฯ” เดี่ยวจะเริ่มที่บท <em>พาหุง สะหัสสะฯ</em> โดยไม่ซ้ำอิติปิโส
        </div>
      </div>

      {/* Ritual Flow Overview (including Candle/Incense Lighting) */}
      <section className="card-surface p-5 sm:p-6">
        <div className="mb-4 flex items-center gap-2 text-base font-bold text-text-primary">
          <Flame className="h-4 w-4 text-gold-accent" />
          <h2>ลำดับการปฏิบัติตนในพิธี (เริ่มจากจุดธูปเทียนจนจบพิธี)</h2>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {RITUAL_PREP_STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-xl border border-border-hairline bg-bg-primary p-4"
            >
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-gold-soft text-xs text-gold-accent">
                  {item.step}
                </span>
                <h3 className="text-sm font-bold text-text-primary">
                  {item.title}
                </h3>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-text-secondary text-balance-thai">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Search in Ceremony */}
      <div className="relative max-w-lg">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-text-muted" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ค้นหาบทในพิธีสงฆ์ (เช่น ชุมนุมเทวดา, พาหุง, ยะถา, พระสงฆ์สวด)..."
          className="w-full rounded-xl border border-border-strong bg-bg-surface py-2.5 pr-9 pl-10 text-sm text-text-primary placeholder:text-text-muted focus:border-gold-accent focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-text-muted hover:text-text-primary"
            aria-label="ล้างคำค้นหา"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Ordered Chants List with Speaker Role */}
      <div className="space-y-4">
        {filteredSequence.map((chant, idx) => {
          const order = idx + 1;
          const prog = mounted ? progress.chants[chant.slug] : undefined;
          const done =
            (prog?.completedTyping ?? 0) > 0 ||
            (prog?.completedMemorize ?? 0) > 0;
          const preview =
            settings.scriptMode === "pali"
              ? chant.lines[0].pali
              : chant.lines[0].thai;

          const isMonkOnly = chant.speakerRole === "พระสงฆ์สวด";

          return (
            <div key={chant.slug} className="card-surface p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-gold-accent/40 bg-gold-soft font-label text-sm font-bold text-gold-accent">
                    {toThaiDigits(order)}
                  </span>
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-bold text-text-primary">
                        {chant.title}
                      </h2>
                      <DifficultyBadge
                        difficulty={chant.difficulty}
                        rating={chant.rating}
                        compact
                      />
                      {chant.speakerRole && (
                        <span
                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-0.5 text-[11px] ${
                            isMonkOnly
                              ? "border-amber-700/40 bg-amber-700/12 text-amber-800 dark:border-amber-400/40 dark:bg-amber-400/15 dark:text-amber-300"
                              : "border-gold-accent/40 bg-gold-soft text-gold-accent"
                          }`}
                        >
                          <UserCheck className="h-3 w-3" />
                          {chant.speakerRole}
                        </span>
                      )}
                      {done && (
                        <span className="inline-flex items-center gap-1 font-label text-xs text-status-correct">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          ฝึกแล้ว
                        </span>
                      )}
                    </div>

                    <p className="max-w-2xl text-xs text-text-secondary text-balance-thai">
                      <strong className="font-label text-gold-accent">
                        สวดเพื่อ:{" "}
                      </strong>
                      {chant.purpose}
                    </p>

                    {chant.ceremonyNote && (
                      <p className="max-w-2xl text-xs text-text-muted text-balance-thai">
                        <strong className="text-text-secondary">วิธีปฏิบัติ: </strong>
                        {chant.ceremonyNote}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-border-hairline bg-bg-primary px-4 py-3 font-[family-name:var(--font-thasadith)] text-base font-bold text-text-primary text-balance-thai">
                {preview}
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:items-center sm:justify-end">
                <Link
                  href={`/practice/${chant.slug}?mode=words`}
                  className="btn-tactile-secondary px-2 py-2 text-xs sm:px-3 sm:py-1.5"
                >
                  <BookOpen className="h-3.5 w-3.5 shrink-0 text-gold-accent" />
                  <span className="truncate">แปลคำ</span>
                </Link>
                <Link
                  href={`/practice/${chant.slug}?mode=memorize`}
                  className="btn-tactile-secondary px-2 py-2 text-xs sm:px-3 sm:py-1.5"
                >
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-gold-accent" />
                  <span className="truncate">ท่องจำ</span>
                </Link>
                <Link
                  href={`/practice/${chant.slug}?mode=typing`}
                  className="btn-tactile-primary px-2 py-2 text-xs sm:px-3.5 sm:py-1.5"
                >
                  <Keyboard className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">ฝึกพิมพ์</span>
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
