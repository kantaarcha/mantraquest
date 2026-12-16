"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Info, Sparkles } from "lucide-react";
import { CHANGELOG_ENTRIES } from "@/data/changelog";

export default function InfoChangelogPage() {
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-balance-thai flex items-center gap-2.5 text-2xl font-bold text-text-primary sm:text-3xl">
            <Info className="h-7 w-7 shrink-0 text-gold-accent" />
            <span>บันทึกการอัปเดต & ประวัติแต่ละเวอร์ชัน</span>
          </h1>
          <p className="text-balance-thai max-w-2xl text-sm leading-relaxed text-text-secondary">
            ติดตามพัฒนาการและรายละเอียดการปรับปรุงของ{" "}
            <strong className="text-gold-accent">MantraQuests (มนตราเควส)</strong>{" "}
            ตั้งแต่รุ่นแรกจนถึงรุ่นปัจจุบัน เพื่อดูฟีเจอร์ใหม่และการแก้ไขทั้งหมดที่ผ่านมา
          </p>
        </div>

        <Link
          href="/user"
          className="btn-tactile-primary px-4 py-2 text-xs sm:text-sm"
        >
          <Sparkles className="h-4 w-4" />
          ไปโปรไฟล์ผู้เล่น
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Changelog Timeline */}
      <div className="space-y-5">
        {CHANGELOG_ENTRIES.map((entry, idx) => (
          <section
            key={entry.version}
            className={`card-surface p-5 sm:p-6 ${
              idx === 0
                ? "border-2 border-gold-accent/65 bg-gradient-to-br from-bg-surface to-gold-soft/45 shadow-sm"
                : ""
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-hairline/80 pb-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-full bg-gold-accent px-3 py-0.5 font-label text-xs font-bold text-white">
                  {entry.version}
                </span>
                <h2 className="text-balance-thai text-lg font-bold text-text-primary sm:text-xl">
                  {entry.title}
                </h2>
              </div>
              <span className="rounded-full border border-gold-accent/45 bg-gold-soft px-2.5 py-0.5 font-label text-[11px] text-gold-accent">
                {entry.badge}
              </span>
            </div>

            <ul className="mt-4 space-y-2.5">
              {entry.highlights.map((item, i) => (
                <li
                  key={i}
                  className="text-balance-thai flex items-start gap-2.5 text-xs leading-relaxed text-text-secondary sm:text-sm"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-status-correct" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            {entry.quickLinks && entry.quickLinks.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2 border-t border-border-hairline/60 pt-3">
                {entry.quickLinks.map((ql) => (
                  <Link
                    key={ql.href}
                    href={ql.href}
                    className="btn-tactile-secondary px-3 py-1.5 text-xs"
                  >
                    {ql.label}
                    <ArrowRight className="h-3.5 w-3.5 text-gold-accent" />
                  </Link>
                ))}
              </div>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
