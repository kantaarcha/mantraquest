"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BookMarked,
  BookOpen,
  CalendarCheck2,
  Flower2,
  History,
  Home,
  Info,
  Keyboard,
  Landmark,
  MapPin,
  Menu,
  Moon,
  Scale,
  ScrollText,
  Settings,
  ShoppingBag,
  Sparkles,
  Sun,
  Trophy,
  User,
  UserCheck,
  X,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { toThaiDigits } from "@/lib/thai-digits";
import { MalaRingIcon } from "@/components/SacredOrnaments";

const PRIMARY_NAV_ITEMS = [
  { href: "/", label: "หน้าแรก" },
  { href: "/library", label: "คลังบทสวด" },
  { href: "/mala", label: "ลูกประคำ" },
  { href: "/dhamma", label: "หลักธรรม" },
  { href: "/activities", label: "กิจกรรม" },
  { href: "/shop", label: "ร้านค้าธรรมะ" },
];

const MORE_MENU_GROUPS = [
  {
    groupLabel: "สวดมนต์ & กิจกรรมมงคล",
    items: [
      { href: "/mala", label: "ลูกประคำ (๑๐๘ / สีวันเกิด)", icon: MalaRingIcon },
      { href: "/ceremony", label: "พิธีสงฆ์ (สวดตามพระ)", icon: Landmark },
      { href: "/belief", label: "บทสวดตามความเชื่อ", icon: Sparkles },
      { href: "/siamsi", label: "เซียมซี & ปิงปอง (๓๐ ใบ)", icon: ScrollText },
    ],
  },
  {
    groupLabel: "ความรู้ พุทธประวัติ & ตำนาน",
    items: [
      { href: "/buddha-history", label: "พุทธประวัติ & เหตุการณ์สำคัญ", icon: Flower2 },
      { href: "/legends", label: "ตำนานเกจิ & พุทธตำนาน (๓๒)", icon: History },
      { href: "/temple", label: "องค์ประกอบ & แผนผังวัด", icon: MapPin },
      { href: "/proverbs", label: "พุทธสุภาษิต (๑๐๐ บท)", icon: BookMarked },
      { href: "/guide", label: "คู่มือพิมพ์บาลี", icon: Keyboard },
    ],
  },
  {
    groupLabel: "บัญชีผู้เล่น สถิติ & ข้อมูลระบบ",
    items: [
      { href: "/user", label: "บัญชีผู้เล่น & นามบัตร", icon: User },
      { href: "/achievements", label: "ความสำเร็จรวม (๒๔ ป้าย)", icon: Trophy },
      { href: "/progress", label: "สถิติความคืบหน้า", icon: BarChart3 },
      { href: "/info", label: "ประวัติการอัปเดต", icon: Info },
      { href: "/welcome", label: "ตั้งค่าชื่อ–นามสกุล", icon: UserCheck },
    ],
  },
];

const ALL_MORE_HREFS = MORE_MENU_GROUPS.flatMap((g) =>
  g.items.map((i) => i.href)
);

const MOBILE_BOTTOM_TABS = [
  { href: "/", label: "หน้าแรก", icon: Home },
  { href: "/library", label: "บทสวด", icon: BookOpen },
  { href: "/mala", label: "ลูกประคำ", icon: MalaRingIcon },
  { href: "/dhamma", label: "หลักธรรม", icon: Scale },
  { href: "/activities", label: "กิจกรรม", icon: CalendarCheck2 },
  { href: "/shop", label: "ร้านค้า", icon: ShoppingBag },
];

export function Navbar() {
  const { resolvedTheme, toggleTheme, profile, wallet, setIsSettingsOpen, mounted } =
    useApp();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = () => setMenuOpen(false);
    const t = setTimeout(close, 0);
    return () => clearTimeout(t);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(e.target as Node)
      ) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const isMoreRouteActive = ALL_MORE_HREFS.some((href) =>
    pathname.startsWith(href)
  );

  return (
    <header className="sticky top-0 z-40 border-b border-border-hairline bg-bg-primary/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-3 sm:px-6">
        {/* Brand with transparent lotus logo */}
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-2 text-text-primary transition-colors sm:gap-2.5"
        >
          <img
            src="/logo.png"
            alt="โลโก้มนตราเควส ดอกบัวสีทอง"
            className="h-9 w-9 object-contain transition-transform duration-200 group-hover:scale-105 sm:h-10 sm:w-10"
          />
          <div className="flex flex-col">
            <span className="font-[family-name:var(--font-thasadith)] text-base font-bold tracking-tight sm:text-lg">
              มนตราเควส
            </span>
            <span className="hidden font-[family-name:var(--font-thasadith)] text-[11px] font-bold leading-none text-text-muted lg:block">
              ฝึกสติภาวนา
            </span>
          </div>
        </Link>

        {/* Primary Desktop Tabs (6 core destinations - compact responsive padding) */}
        <nav
          className="hidden items-center gap-0.5 md:flex lg:gap-1"
          aria-label="เมนูหลัก"
        >
          {PRIMARY_NAV_ITEMS.map((item) => {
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

        {/* Right Controls: User Profile Tab, Wallet Pill, Settings, Theme, and Grouped 3-Line Menu Drawer */}
        <div
          ref={menuContainerRef}
          className="relative flex shrink-0 items-center gap-1.5 sm:gap-2"
        >
          <Link
            href="/user"
            title="บัญชีผู้เล่น & นามบัตรความสำเร็จรวม"
            aria-label="บัญชีผู้เล่น"
            className={`btn-tactile-secondary h-9 px-2 text-xs sm:h-10 sm:px-2.5 ${
              pathname.startsWith("/user") ? "btn-tactile-active" : ""
            }`}
          >
            <User className="h-4 w-4 shrink-0 text-gold-accent" />
            <span className="hidden max-w-[5.5rem] truncate xl:inline">
              {mounted && profile ? profile.firstName : "บัญชี"}
            </span>
          </Link>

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

          <button
            type="button"
            id="open-settings-btn"
            onClick={() => setIsSettingsOpen(true)}
            aria-label="ตั้งค่า"
            title="ตั้งค่า (รูปแบบอักขระ บาลี/ไทย คำแปล ฟอนต์)"
            className="btn-tactile-secondary h-9 px-2.5 text-xs sm:h-10 sm:px-3"
          >
            <Settings className="h-4 w-4 text-gold-accent" />
            <span className="hidden sm:inline">ตั้งค่า</span>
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

          {/* 3-line Grouped Drawer for all Secondary, Temple, Legends, Siamsi & Stats pages */}
          <button
            type="button"
            id="more-menu-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label="คลังเมนูเพิ่มเติมทั้งหมด"
            title="เมนูเพิ่มเติม (โปรไฟล์ นามบัตร พุทธประวัติ ตำนาน เซียมซี ข้อมูลอัปเดต)"
            className={`btn-tactile-secondary h-9 w-9 px-0 sm:h-10 sm:w-10 ${
              menuOpen || isMoreRouteActive ? "btn-tactile-active" : ""
            }`}
          >
            {menuOpen ? (
              <X className="h-4 w-4 text-gold-accent" />
            ) : (
              <Menu className="h-4 w-4 text-gold-accent" />
            )}
          </button>

          {menuOpen && (
            <div
              role="menu"
              aria-label="เมนูเพิ่มเติมแบ่งตามหมวดหมู่"
              className="card-surface fixed top-[4.25rem] right-3 z-50 max-h-[calc(100dvh-5.5rem)] w-[min(22rem,calc(100vw-1.5rem))] overflow-y-auto border-border-strong p-3 shadow-2xl sm:absolute sm:top-13 sm:right-0 sm:w-[440px]"
            >
              {mounted && profile && (
                <Link
                  href="/user"
                  onClick={() => setMenuOpen(false)}
                  className="mb-2.5 flex items-center justify-between gap-2 rounded-xl border border-gold-accent/40 bg-gold-soft/60 px-3 py-2 text-xs transition-colors hover:border-gold-accent"
                >
                  <span className="inline-flex min-w-0 items-center gap-2 font-bold text-text-primary">
                    <UserCheck className="h-4 w-4 shrink-0 text-gold-accent" />
                    <span className="truncate">
                      คุณ{profile.firstName} {profile.lastName}
                    </span>
                  </span>
                  <span className="shrink-0 font-label text-[11px] text-gold-accent">
                    ดูนามบัตร • {toThaiDigits(wallet.availablePoints)} แต้ม
                  </span>
                </Link>
              )}

              <div className="space-y-3">
                {MORE_MENU_GROUPS.map((group) => (
                  <div key={group.groupLabel} className="space-y-1.5">
                    <div className="px-1 text-[11px] font-bold tracking-wide text-text-muted">
                      {group.groupLabel}
                    </div>
                    <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                      {group.items.map((item) => {
                        const Icon = item.icon;
                        const active = pathname.startsWith(item.href);
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            role="menuitem"
                            onClick={() => setMenuOpen(false)}
                            className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-xs font-bold transition-colors ${
                              active
                                ? "border-gold-accent/60 bg-gold-soft text-gold-accent"
                                : "border-border-hairline/70 bg-bg-primary/50 text-text-primary hover:border-gold-accent/45 hover:bg-bg-subtle"
                            }`}
                          >
                            <Icon className="h-4 w-4 shrink-0 text-gold-accent" />
                            <span className="truncate">{item.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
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
      <div className="grid grid-cols-6">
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
              className={`flex flex-col items-center justify-center gap-0.5 px-0.5 py-2 text-[10px] font-bold transition-colors sm:text-[11px] ${
                isActive
                  ? "text-gold-accent"
                  : "text-text-muted active:text-text-primary"
              }`}
            >
              <span
                className={`flex h-6 w-9 items-center justify-center rounded-full ${
                  isActive ? "bg-gold-soft" : ""
                }`}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span className="truncate">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
