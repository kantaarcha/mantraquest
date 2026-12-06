"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  BookMarked,
  BookOpen,
  Flame,
  GraduationCap,
  HelpCircle,
  Home,
  Moon,
  Settings,
  ShoppingBag,
  Sparkles,
  Sun,
  UserCheck,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { toThaiDigits } from "@/lib/thai-digits";

const NAV_ITEMS = [
  { href: "/", label: "หน้าแรก" },
  { href: "/library", label: "คลังบทสวด" },
  { href: "/proverbs", label: "พุทธสุภาษิต" },
  { href: "/ceremony", label: "พิธีสงฆ์" },
  { href: "/belief", label: "ความเชื่อ" },
  { href: "/activities", label: "กิจกรรม" },
  { href: "/shop", label: "ร้านค้าธรรมะ" },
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
  const { resolvedTheme, toggleTheme, profile, wallet, setIsSettingsOpen, mounted } =
    useApp();
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-border-hairline bg-bg-primary">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-3 sm:px-6">
        {/* Brand with transparent lotus logo */}
        <Link
          href="/"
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

        {/* Desktop & Tablet Nav Tabs */}
        <nav
          className="hidden items-center gap-0.5 md:flex"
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
                className={`shrink-0 rounded-xl px-2 py-1.5 font-[family-name:var(--font-thasadith)] text-xs font-bold transition-colors lg:px-2.5 lg:text-sm ${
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
          <Link
            href="/shop"
            title="แต้มสติคงเหลือ • แตะเพื่อเข้าร้านค้าธรรมะ"
            className="btn-tactile-secondary h-9 border-gold-accent/45 bg-gold-soft/75 px-2.5 text-xs text-gold-accent sm:h-10"
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span className="font-label">
              {toThaiDigits(mounted ? wallet.availablePoints : 0)}
            </span>
          </Link>

          {mounted && profile && (
            <Link
              href="/welcome"
              title="แก้ไขชื่อผู้ใช้"
              className="btn-tactile-secondary hidden h-9 max-w-[115px] px-2.5 text-xs xl:inline-flex sm:h-10"
            >
              <UserCheck className="h-3.5 w-3.5 shrink-0 text-gold-accent" />
              <span className="truncate">{profile.firstName}</span>
            </Link>
          )}

          <button
            type="button"
            id="open-settings-btn"
            onClick={() => setIsSettingsOpen(true)}
            aria-label="ตั้งค่า"
            title="ตั้งค่า (รูปแบบอักขระ บาลี/ไทย คำแปล ฟอนต์)"
            className="btn-tactile-secondary h-9 px-2.5 text-xs sm:h-10 sm:px-3"
          >
            <Settings className="h-4 w-4 text-gold-accent" />
            <span>ตั้งค่า</span>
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
        </div>
      </div>

      {/* Compact Mobile Secondary Links Strip */}
      <nav
        aria-label="เมนูลัดบนมือถือ"
        className="grid grid-cols-4 gap-1 border-t border-border-hairline/70 bg-bg-surface/75 px-2 py-1.5 md:hidden"
      >
        <Link
          href="/proverbs"
          className={`flex items-center justify-center gap-1 rounded-lg py-1 text-[11px] font-bold ${
            pathname.startsWith("/proverbs")
              ? "bg-gold-soft text-gold-accent"
              : "text-text-secondary"
          }`}
        >
          <BookMarked className="h-3.5 w-3.5 shrink-0 text-gold-accent" />
          <span>สุภาษิต</span>
        </Link>
        <Link
          href="/activities"
          className={`flex items-center justify-center gap-1 rounded-lg py-1 text-[11px] font-bold ${
            pathname.startsWith("/activities")
              ? "bg-gold-soft text-gold-accent"
              : "text-text-secondary"
          }`}
        >
          <HelpCircle className="h-3.5 w-3.5 shrink-0 text-gold-accent" />
          <span>กิจกรรม</span>
        </Link>
        <Link
          href="/shop"
          className={`flex items-center justify-center gap-1 rounded-lg py-1 text-[11px] font-bold ${
            pathname.startsWith("/shop")
              ? "bg-gold-soft text-gold-accent"
              : "text-text-secondary"
          }`}
        >
          <ShoppingBag className="h-3.5 w-3.5 shrink-0 text-gold-accent" />
          <span>ร้านค้า</span>
        </Link>
        <Link
          href="/guide"
          className={`flex items-center justify-center gap-1 rounded-lg py-1 text-[11px] font-bold ${
            pathname.startsWith("/guide")
              ? "bg-gold-soft text-gold-accent"
              : "text-text-secondary"
          }`}
        >
          <GraduationCap className="h-3.5 w-3.5 shrink-0 text-gold-accent" />
          <span>คู่มือบาลี</span>
        </Link>
      </nav>
    </header>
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
