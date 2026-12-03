"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Moon, Settings, Sun, Volume2, VolumeX } from "lucide-react";
import { useApp } from "@/context/AppContext";

const NAV_ITEMS = [
  { href: "/", label: "หน้าแรก" },
  { href: "/library", label: "คลังบทสวด" },
  { href: "/ceremony", label: "พิธีสงฆ์" },
  { href: "/guide", label: "คู่มือบาลี" },
  { href: "/progress", label: "สถิติ" },
];

export function Navbar() {
  const pathname = usePathname();
  const {
    settings,
    updateSettings,
    resolvedTheme,
    toggleTheme,
    toggleAmbientAudio,
    setIsSettingsOpen,
    mounted,
  } = useApp();

  return (
    <header className="sticky top-0 z-40 border-b border-border-hairline bg-bg-primary/95 backdrop-blur-xs">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-2 px-4 sm:px-6">
        {/* Brand */}
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-2.5 text-text-primary transition-colors"
        >
          <img
            src="/logo.jpg"
            alt="โลโก้ MantraQuests ดอกบัวสีทอง"
            className="h-9 w-9 rounded-lg border border-border-hairline object-cover transition-transform group-hover:scale-105"
          />
          <div className="flex flex-col">
            <span className="font-[family-name:var(--font-google-sans)] text-base font-bold tracking-tight">
              MantraQuests
            </span>
            <span className="hidden text-[11px] font-medium leading-none text-text-muted sm:block">
              มนตราเควส • ฝึกสติผ่านบทสวด
            </span>
          </div>
        </Link>

        {/* Center Nav Tabs */}
        <nav
          className="flex items-center gap-0.5 overflow-x-auto sm:gap-1"
          aria-label="เมนูหลัก"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors sm:px-3 sm:text-sm ${
                  isActive
                    ? "bg-gold-soft text-gold-accent"
                    : "text-text-secondary hover:bg-bg-subtle hover:text-text-primary"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex shrink-0 items-center gap-1.5">
          {/* Quick Script Mode Switch */}
          {mounted && (
            <button
              type="button"
              onClick={() =>
                updateSettings({
                  scriptMode: settings.scriptMode === "thai" ? "pali" : "thai",
                })
              }
              title="สลับรูปแบบอักขระบทสวด (คำอ่านไทย / บาลี)"
              className="hidden items-center gap-1.5 rounded-lg border border-border-hairline bg-bg-surface px-2.5 py-1.5 text-xs font-bold text-text-secondary transition-colors hover:border-gold-accent/50 hover:text-text-primary md:flex"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-gold-accent" />
              {settings.scriptMode === "thai" ? "คำอ่านไทย" : "บาลี (พินทุ)"}
            </button>
          )}

          {/* Ambient Indian/Buddhist Audio Toggle */}
          <button
            type="button"
            id="toggle-ambient-audio-btn"
            onClick={toggleAmbientAudio}
            title={
              mounted && settings.ambientAudio
                ? "ปิดเสียงดนตรีคลอแนวอินเดีย-พุทธ"
                : "เปิดเสียงดนตรีคลอแนวอินเดีย-พุทธ"
            }
            aria-label="เปิด/ปิดเสียงดนตรีคลอ"
            className={`flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-bold transition-colors ${
              mounted && settings.ambientAudio
                ? "border-gold-accent bg-gold-soft text-gold-accent"
                : "border-border-hairline bg-bg-surface text-text-secondary hover:border-gold-accent/50 hover:text-text-primary"
            }`}
          >
            {mounted && settings.ambientAudio ? (
              <Volume2 className="h-4 w-4" />
            ) : (
              <VolumeX className="h-4 w-4" />
            )}
            <span className="hidden lg:inline">
              {mounted && settings.ambientAudio ? "เสียงคลอ: เปิด" : "เสียงคลอ"}
            </span>
          </button>

          {/* Settings Modal Trigger */}
          <button
            type="button"
            id="open-settings-btn"
            onClick={() => setIsSettingsOpen(true)}
            aria-label="ตั้งค่า"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-border-hairline bg-bg-surface text-text-secondary transition-colors hover:border-gold-accent/50 hover:text-text-primary"
          >
            <Settings className="h-4 w-4" />
          </button>

          {/* Theme Toggle */}
          <button
            type="button"
            id="toggle-theme-btn"
            onClick={toggleTheme}
            aria-label="สลับโหมดมืด/สว่าง"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-border-hairline bg-bg-surface text-text-secondary transition-colors hover:border-gold-accent/50 hover:text-gold-accent"
          >
            {mounted && resolvedTheme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
