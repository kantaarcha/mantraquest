"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Moon, Settings, Sun, UserCheck, X } from "lucide-react";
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
    profile,
    setIsSettingsOpen,
    mounted,
  } = useApp();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border-hairline bg-bg-primary/95 backdrop-blur-xs">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-3 sm:px-6">
        {/* Brand with transparent lotus logo */}
        <Link
          href="/"
          onClick={() => setMobileMenuOpen(false)}
          className="group flex shrink-0 items-center gap-2 text-text-primary transition-colors sm:gap-2.5"
        >
          <img
            src="/logo.png"
            alt="โลโก้ MantraQuests ดอกบัวสีทอง"
            className="h-9 w-9 object-contain transition-transform group-hover:scale-105 sm:h-10 sm:w-10"
          />
          <div className="flex flex-col">
            <span className="font-[family-name:var(--font-thasadith)] text-base font-bold tracking-tight sm:text-lg">
              MantraQuests
            </span>
            <span className="hidden font-[family-name:var(--font-thasadith)] text-[11px] font-bold leading-none text-text-muted sm:block">
              มนตราเควส
            </span>
          </div>
        </Link>

        {/* Desktop Center Nav Tabs */}
        <nav
          className="hidden items-center gap-1 lg:flex"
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
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {mounted && profile && (
            <Link
              href="/welcome"
              title="แก้ไขชื่อผู้ใช้"
              className="btn-tactile-secondary hidden h-10 max-w-[130px] px-2.5 text-xs xl:inline-flex"
            >
              <UserCheck className="h-3.5 w-3.5 shrink-0 text-gold-accent" />
              <span className="truncate">{profile.firstName}</span>
            </Link>
          )}

          {mounted && (
            <button
              type="button"
              onClick={() =>
                updateSettings({
                  scriptMode: settings.scriptMode === "thai" ? "pali" : "thai",
                })
              }
              title="สลับรูปแบบอักขระบทสวด (คำอ่านไทย / บาลี)"
              className="btn-tactile-secondary inline-flex h-10 px-2.5 text-xs sm:px-3"
            >
              <span className="h-2 w-2 rounded-full bg-gold-accent" />
              <span>
                {settings.scriptMode === "thai" ? "คำอ่านไทย" : "บาลี"}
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

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? "ปิดเมนู" : "เปิดเมนู"}
            aria-expanded={mobileMenuOpen}
            className="btn-tactile-secondary h-10 w-10 px-0 lg:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Responsive Mobile & Tablet Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-border-hairline bg-bg-surface/98 px-4 py-3 shadow-lg backdrop-blur-md lg:hidden">
          <nav
            className="grid grid-cols-2 gap-2 sm:grid-cols-4"
            aria-label="เมนูมือถือ"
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
                  onClick={() => setMobileMenuOpen(false)}
                  className={`rounded-xl px-3 py-2.5 text-center text-sm font-bold transition-all ${
                    isActive
                      ? "btn-tactile-secondary btn-tactile-active"
                      : "border border-border-hairline bg-bg-primary text-text-secondary hover:text-text-primary"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/welcome"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-gold-accent/35 bg-gold-soft px-3 py-2.5 text-center text-sm font-bold text-gold-accent"
            >
              <UserCheck className="h-3.5 w-3.5" />
              <span>{mounted && profile ? profile.firstName : "ตั้งชื่อ"}</span>
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
