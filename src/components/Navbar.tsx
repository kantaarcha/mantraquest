"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Moon, Settings, Sun } from "lucide-react";
import { useApp } from "@/context/AppContext";

const NAV_ITEMS = [
  { href: "/", label: "หน้าแรก" },
  { href: "/library", label: "คลังบทสวด" },
  { href: "/guide", label: "คู่มือบาลี" },
];

export function Navbar() {
  const pathname = usePathname();
  const {
    settings,
    updateSettings,
    resolvedTheme,
    toggleTheme,
    setIsSettingsOpen,
    mounted,
  } = useApp();

  return (
    <header className="sticky top-0 z-40 border-b border-border-hairline bg-bg-primary/95 backdrop-blur-xs">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
        {/* Brand */}
        <Link
          href="/"
          className="group flex items-center gap-2.5 text-text-primary transition-colors"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-border-hairline bg-bg-surface text-gold-accent transition-colors group-hover:border-gold-accent/50">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path d="M12 3c2 3.5 3 6.5 3 9.5a3 3 0 0 1-6 0C9 9.5 10 6.5 12 3Z" />
              <path d="M6.5 8.5C4.5 11 4 14 5.5 16.5c1.5 2 4 2.5 6.5 1.5" />
              <path d="M17.5 8.5c2 2.5 2.5 5.5 1 8-1.5 2-4 2.5-6.5 1.5" />
              <path d="M4 20h16" />
            </svg>
          </span>
          <div className="flex flex-col">
            <span className="font-[family-name:var(--font-google-sans)] text-base font-semibold tracking-tight">
              MantraQuest
            </span>
            <span className="hidden text-[11px] leading-none text-text-muted sm:block">
              ฝึกพิมพ์และท่องบทสวดมนต์
            </span>
          </div>
        </Link>

        {/* Center Nav */}
        <nav className="flex items-center gap-1 sm:gap-2" aria-label="เมนูหลัก">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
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
        <div className="flex items-center gap-1.5 sm:gap-2">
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
              className="hidden items-center gap-1.5 rounded-lg border border-border-hairline bg-bg-surface px-2.5 py-1.5 text-xs font-medium text-text-secondary transition-colors hover:border-gold-accent/50 hover:text-text-primary sm:flex"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-gold-accent" />
              {settings.scriptMode === "thai" ? "คำอ่านไทย" : "บาลี (พินทุ)"}
            </button>
          )}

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
