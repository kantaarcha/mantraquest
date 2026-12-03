"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Moon, Settings, Sun } from "lucide-react";
import { useApp } from "@/context/AppContext";

const NAV_ITEMS = [
  { href: "/", label: "หน้าแรก" },
  { href: "/library", label: "คลังบทสวด" },
  { href: "/proverbs", label: "พุทธสุภาษิต" },
  { href: "/ceremony", label: "พิธีสงฆ์" },
  { href: "/belief", label: "ตามความเชื่อ" },
  { href: "/guide", label: "คู่มือบาลี" },
  { href: "/progress", label: "สถิติ" },
];

export function Navbar() {
  const {
    settings,
    updateSettings,
    resolvedTheme,
    toggleTheme,
    setIsSettingsOpen,
    mounted,
  } = useApp();
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-border-hairline bg-bg-primary/95 backdrop-blur-xs">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
        {/* Brand with transparent lotus logo */}
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-2.5 text-text-primary transition-colors"
        >
          <img
            src="/logo.png"
            alt="โลโก้ MantraQuests ดอกบัวสีทอง"
            className="h-10 w-10 object-contain transition-transform group-hover:scale-105"
          />
          <div className="flex flex-col">
            <span className="font-[family-name:var(--font-thasadith)] text-lg font-bold tracking-tight">
              MantraQuests
            </span>
            <span className="hidden font-[family-name:var(--font-thasadith)] text-[11px] font-bold leading-none text-text-muted sm:block">
              มนตราเควส
            </span>
          </div>
        </Link>

        {/* Center Nav Tabs */}
        <nav
          className="flex items-center gap-1 overflow-x-auto"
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
                className={`shrink-0 rounded-xl px-3 py-1.5 font-[family-name:var(--font-thasadith)] text-sm font-bold transition-all ${
                  isActive
                    ? "btn-tactile-secondary btn-tactile-active"
                    : "text-text-secondary hover:bg-bg-subtle hover:text-text-primary"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Tactile Controls (uniform h-10 sizing) */}
        <div className="flex shrink-0 items-center gap-2">
          {mounted && (
            <button
              type="button"
              onClick={() =>
                updateSettings({
                  scriptMode: settings.scriptMode === "thai" ? "pali" : "thai",
                })
              }
              title="สลับรูปแบบอักขระบทสวด (คำอ่านไทย / บาลี)"
              className="btn-tactile-secondary hidden h-10 px-3 text-xs sm:inline-flex"
            >
              <span className="h-2 w-2 rounded-full bg-gold-accent" />
              <span>
                {settings.scriptMode === "thai" ? "คำอ่านไทย" : "บาลี (พินทุ)"}
              </span>
            </button>
          )}

          <button
            type="button"
            id="open-settings-btn"
            onClick={() => setIsSettingsOpen(true)}
            aria-label="ตั้งค่า"
            title="ตั้งค่า"
            className="btn-tactile-secondary h-10 w-10 px-0"
          >
            <Settings className="h-4 w-4" />
          </button>

          <button
            type="button"
            id="toggle-theme-btn"
            onClick={toggleTheme}
            aria-label="สลับโหมดมืด/สว่าง"
            title="สลับโหมดมืด/สว่าง"
            className="btn-tactile-secondary h-10 w-10 px-0 text-gold-accent"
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
