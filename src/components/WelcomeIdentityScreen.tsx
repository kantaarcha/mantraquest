"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, Sparkles, User } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { GoldFlakesBackground } from "@/components/GoldFlakesBackground";

interface WelcomeIdentityScreenProps {
  mode: "gate" | "page";
}

export function WelcomeIdentityScreen({ mode }: WelcomeIdentityScreenProps) {
  const { profile, updateProfile } = useApp();
  const router = useRouter();

  const [firstName, setFirstName] = useState(profile?.firstName ?? "");
  const [lastName, setLastName] = useState(profile?.lastName ?? "");
  const [error, setError] = useState("");
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fn = firstName.trim();
    const ln = lastName.trim();
    if (!fn || !ln) {
      setError("กรุณากรอกทั้งชื่อและนามสกุลของคุณก่อนเข้าใช้งาน");
      return;
    }
    setError("");
    updateProfile({
      firstName: fn,
      lastName: ln,
      createdAt: profile?.createdAt ?? new Date().toISOString(),
    });
    if (mode === "page") {
      setSavedNotice(true);
      setTimeout(() => {
        router.push("/");
      }, 450);
    }
  };

  return (
    <div
      className={
        mode === "gate"
          ? "fixed inset-0 z-50 flex min-h-dvh items-center justify-center overflow-y-auto bg-bg-primary/98 px-4 py-8 backdrop-blur-md"
          : "relative flex min-h-[78vh] items-center justify-center px-2 py-8"
      }
    >
      <GoldFlakesBackground />

      <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-3xl border border-gold-accent/40 bg-bg-surface/95 p-6 shadow-2xl backdrop-blur-xl sm:p-9">
        {/* Subtle Gold Halo */}
        <div className="pointer-events-none absolute -top-24 left-1/2 h-48 w-72 -translate-x-1/2 rounded-full bg-gold-accent/15 blur-3xl" />

        <div className="relative flex flex-col items-center text-center">
          <div className="mb-4 flex h-24 w-24 items-center justify-center rounded-2xl border border-gold-accent/30 bg-bg-primary p-2 shadow-sm">
            <img
              src="/logo.png"
              alt="โลโก้ MantraQuests"
              className="h-full w-full object-contain"
            />
          </div>

          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-gold-accent/35 bg-gold-soft px-3 py-1 text-xs font-bold text-gold-accent">
            <Sparkles className="h-3.5 w-3.5" />
            <span>ยินดีต้อนรับสู่พื้นที่ฝึกสติผ่านบทสวดมนต์</span>
          </div>

          <h1 className="text-balance-thai text-2xl font-bold text-text-primary sm:text-3xl">
            เจริญพร / สวัสดีผู้ฝึก{"\u200B"}สติ
          </h1>
          <p className="mt-2 max-w-md text-balance-thai text-sm leading-relaxed text-text-secondary">
            กรุณาระบุชื่อและนามสกุลของคุณ เพื่อใช้กล่าวคำทักทายประจำวัน
            และบันทึกสถิติความก้าวหน้ารวมถึงป้ายความสำเร็จบนอุปกรณ์ของคุณ
          </p>
        </div>

        <form onSubmit={handleSubmit} className="relative mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="welcome-first-name"
                className="flex items-center gap-1.5 text-xs font-bold text-text-secondary"
              >
                <User className="h-3.5 w-3.5 text-gold-accent" />
                ชื่อ
              </label>
              <input
                id="welcome-first-name"
                type="text"
                autoFocus
                required
                maxLength={60}
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="เช่น สมชาย / กมลวรรณ"
                className="w-full rounded-xl border border-border-strong bg-bg-primary px-3.5 py-2.5 text-sm font-bold text-text-primary placeholder:text-text-muted focus:border-gold-accent focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="welcome-last-name"
                className="flex items-center gap-1.5 text-xs font-bold text-text-secondary"
              >
                นามสกุล
              </label>
              <input
                id="welcome-last-name"
                type="text"
                required
                maxLength={60}
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="เช่น รักธรรม / ใจสงบ"
                className="w-full rounded-xl border border-border-strong bg-bg-primary px-3.5 py-2.5 text-sm font-bold text-text-primary placeholder:text-text-muted focus:border-gold-accent focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-xl border border-status-error/30 bg-status-error-bg px-3 py-2 text-xs font-bold text-status-error">
              {error}
            </p>
          )}

          {savedNotice && (
            <p className="flex items-center justify-center gap-1.5 rounded-xl border border-status-correct/30 bg-status-correct/10 px-3 py-2 text-xs font-bold text-status-correct">
              <CheckCircle2 className="h-4 w-4" />
              บันทึกชื่อเรียบร้อย กำลังนำคุณเข้าสู่หน้าแรก...
            </p>
          )}

          <button
            type="submit"
            className="btn-tactile-primary w-full justify-center px-6 py-3.5 text-base"
          >
            {profile?.firstName ? "อัปเดตชื่อและเข้าใช้งาน" : "เริ่มต้นฝึกสติผ่านบทสวดมนต์"}
            <ArrowRight className="h-4 w-4" />
          </button>

          <p className="text-center text-xs text-text-muted text-balance-thai">
            ข้อมูลชื่อและประวัติการฝึกทั้งหมดถูกเก็บรักษาไว้ในเครื่องของคุณเท่านั้น
            ไม่มีการส่งข้อมูลออกภายนอก
          </p>
        </form>
      </div>
    </div>
  );
}
