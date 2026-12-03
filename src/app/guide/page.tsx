"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Keyboard } from "lucide-react";
import { PALI_SPECIAL_CHARS, PALI_VOCABULARY } from "@/data/pali-guide";
import { toThaiDigits } from "@/lib/thai-digits";
import { useApp } from "@/context/AppContext";

export default function GuidePage() {
  const { settings } = useApp();

  const fontClass =
    settings.typingFont === "sarabun"
      ? "font-[family-name:var(--font-sarabun)] font-medium"
      : "font-[family-name:var(--font-thasadith)] font-bold";

  return (
    <div className="space-y-10">
      <div className="space-y-2">
        <h1 className="text-balance-thai text-2xl font-bold text-text-primary sm:text-3xl">
          คู่มือการพิมพ์บาลีและคำศัพท์พื้นฐาน
        </h1>
        <p className="text-balance-thai max-w-2xl text-sm leading-relaxed text-text-secondary">
          บทสวดมนต์ฉบับบาลีมักใช้อักขระพิเศษที่ไม่ได้พิมพ์บ่อยในชีวิตประจำวัน เช่น{" "}
          <strong className="font-label text-gold-accent">พินทุ (ฺ)</strong> และ{" "}
          <strong className="font-label text-gold-accent">นิคหิต (ํ)</strong>{" "}
          หน้านี้รวบรวมตำแหน่งแป้นพิมพ์เกษมณีและความหมายของคำศัพท์ที่พบบ่อยครับ
        </p>
      </div>

      {/* Special Characters Grid */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-base font-bold text-text-primary">
          <Keyboard className="h-4 w-4 text-gold-accent" />
          <h2 className="text-balance-thai">อักขระพิเศษบนแป้นพิมพ์ไทย (เกษมณี)</h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PALI_SPECIAL_CHARS.map((item) => (
            <div key={item.name} className="card-surface p-5">
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-gold-accent/40 bg-gold-soft font-[family-name:var(--font-thasadith)] text-2xl font-bold text-gold-accent">
                  {item.char === "ฺ" || item.char === "ํ" ? `อ${item.char}` : item.char}
                </span>
                <span className="rounded-lg border border-border-hairline bg-bg-primary px-2.5 py-1 font-label text-xs font-bold text-text-primary">
                  {toThaiDigits(item.keyHint)}
                </span>
              </div>

              <h3 className="text-balance-thai mt-4 text-base font-bold text-text-primary">
                {item.name}
              </h3>
              <p className="text-balance-thai mt-1 text-xs leading-relaxed text-text-secondary">
                {item.explanation}
              </p>
              <div className="mt-3 border-t border-border-hairline pt-2.5 text-xs text-text-muted">
                ตัวอย่าง:{" "}
                <span className={`${fontClass} text-text-primary`}>
                  {item.example}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Common Pali Vocabulary */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-base font-bold text-text-primary">
          <BookOpen className="h-4 w-4 text-gold-accent" />
          <h2>คำศัพท์บาลีที่พบบ่อยในบทสวด</h2>
        </div>

        <div className="card-surface overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border-hairline bg-bg-primary text-xs text-text-muted">
              <tr>
                <th className="px-4 py-3 font-label">คำบาลี</th>
                <th className="px-4 py-3 font-label">คำอ่าน</th>
                <th className="px-4 py-3 font-label">ความหมาย</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-hairline">
              {PALI_VOCABULARY.map((v) => (
                <tr key={v.pali} className="hover:bg-bg-primary/60">
                  <td className={`px-4 py-3 ${fontClass} text-gold-accent`}>
                    {v.pali}
                  </td>
                  <td className="px-4 py-3 text-text-secondary">{v.thaiRead}</td>
                  <td className="px-4 py-3 text-text-primary">{v.meaning}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* CTA */}
      <div className="flex justify-end">
        <Link href="/library" className="btn-tactile-primary px-5 py-2.5 text-sm">
          ไปเลือกบทสวดเพื่อเริ่มฝึก
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
