"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  BookOpen,
  Flame,
  Home,
  Menu,
  Moon,
  Settings,
  Sparkles,
  Sun,
  UserCheck,
  X,
} from "lucide-react";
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

const MOBILE_BOTTOM_TABS = [
  { href: "/", label: "หน้าแรก", icon: Home },
  { href: "/library", label: "บทสวด", icon: BookOpen },
  { href: "/ceremony", label: "พิธีสงฆ์", icon: Flame },
  { href: "/belief", label: "ความเชื่อ", icon: Sparkles },
  { href: "/progress", label: "สถิติ", icon: Award },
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
    <>
      <header className="sticky top-0 z-40 border-b border-border-hairline bg-bg-primary">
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
              <span className="hidden font-[family-name:var(--font-thasadith)] text-[11px] font-bold leading-none text-text-muted xl:block">
                มนตราเควส
              </span>
            </div>
          </Link>

          {/* Desktop & Laptop Nav Tabs (Always visible on computers: md+ / >=768px, NO hamburger icon) */}
          <nav
            className="hidden items-center gap-0.5 md:flex lg:gap-1"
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
                  className={`shrink-0 rounded-xl px-2 py-1.5 font-[family-name:var(--font-thasadith)] text-xs font-bold transition-colors lg:px-3 lg:text-sm ${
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

          {/* Right Tactile Controls */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {mounted && profile && (
              <Link
                href="/welcome"
                title="แก้ไขชื่อผู้ใช้"
                className="btn-tactile-secondary hidden h-9 max-w-[120px] px-2.5 text-xs xl:inline-flex"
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
                className="btn-tactile-secondary inline-flex h-9 px-2.5 text-xs sm:h-10 sm:px-3"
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
              className="btn-tactile-secondary h-9 w-9 px-0 sm:h-10 sm:w-10"
            >
              <Settings className="h-4 w-4" />
            </button>

            <button
              type="button"
              id="toggle-theme-btn"
              onClick={toggleTheme}
              aria-label="สลับโหมดมืด/สว่าง"
              title="สลับโหมดมืด/สว่าง"
              className="btn-tactile-secondary h-9 w-9 px-0 text-gold-accent sm:h-10 sm:w-10"
            >
              {mounted && resolvedTheme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            {/* Mobile-only menu button (< 768px, hidden on computers) */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? "ปิดเมนู" : "เปิดเมนูเพิ่มเติม"}
              aria-expanded={mobileMenuOpen}
              className="btn-tactile-secondary h-9 w-9 px-0 md:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile-only overlay & solid dropdown sheet (outside sticky header to prevent backdrop-filter bugs) */}
      {mobileMenuOpen && (
        <>
          <div
            className="fixed inset-0 top-16 z-40 bg-black/40 md:hidden"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="fixed inset-x-0 top-16 z-50 border-b border-border-strong bg-bg-surface px-4 py-4 shadow-xl md:hidden">
            <nav
              className="grid grid-cols-2 gap-2"
              aria-label="เมนูทั้งหมดบนมือถือ"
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
                    className={`rounded-xl px-3 py-2.5 text-center text-sm font-bold transition-colors ${
                      isActive
                        ? "btn-tactile-secondary btn-tactile-active"
                        : "border border-border-hairline bg-bg-primary text-text-primary active:bg-bg-subtle"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <Link
                href="/welcome"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-gold-accent/40 bg-gold-soft px-3 py-2.5 text-center text-sm font-bold text-gold-accent"
              >
                <UserCheck className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">
                  {mounted && profile ? profile.firstName : "ตั้งชื่อ"}
                </span>
              </Link>
            </nav>
          </div>
        </>
      )}
    </>
  );
}

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="แถบนำทางล่างสำหรับมือถือ"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border-hairline bg-bg-surface pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_14px_rgba(0,0,0,0.06)] md:hidden"
    >
      <div className="grid grid-cols-5">
        {MOBILE_BOTTOM_TABS.map((tab) => {
          const isActive =
            tab.href === "/"
              ? pathname === "/"
              : pathname.startsWith(tab.href);
          const Icon = tab.icon;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-bold transition-colors ${
                isActive
                  ? "text-gold-accent"
                  : "text-text-muted active:text-text-primary"
              }`}
            >
              <span
                className={`flex h-7 w-11 items-center justify-center rounded-full ${
                  isActive ? "bg-gold-soft" : ""
                }`}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
