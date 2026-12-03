"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { ScriptMode, ThemePreference, TypingFont } from "@/types/chant";

export function SettingsModal() {
  const { settings, updateSettings, isSettingsOpen, setIsSettingsOpen } = useApp();

  useEffect(() => {
    if (!isSettingsOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsSettingsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isSettingsOpen, setIsSettingsOpen]);

  if (!isSettingsOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      onClick={() => setIsSettingsOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div
        className="w-full max-w-md rounded-2xl border border-border-hairline bg-bg-surface p-6 shadow-sm"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between border-b border-border-hairline pb-3">
          <div>
            <h2
              id="settings-modal-title"
              className="text-lg font-bold text-text-primary"
            >
              ตั้งค่าการฝึกฝน
            </h2>
            <p className="text-xs text-text-muted">
              ปรับแต่งรูปแบบตัวอักษรและสภาพแวดล้อมให้เหมาะกับคุณ
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsSettingsOpen(false)}
            aria-label="ปิดหน้าต่างตั้งค่า"
            className="rounded-lg p-1.5 text-text-muted transition-colors hover:bg-bg-subtle hover:text-text-primary"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5">
          {/* Script Mode */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-text-primary">
              รูปแบบอักขระบทสวด
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  {
                    value: "thai",
                    title: "คำอ่านภาษาไทย",
                    desc: "เช่น นะโม ตัสสะ",
                  },
                  {
                    value: "pali",
                    title: "บาลี (พินทุ / นิคหิต)",
                    desc: "เช่น นโม ตสฺส พุทฺธํ",
                  },
                ] as { value: ScriptMode; title: string; desc: string }[]
              ).map((opt) => {
                const active = settings.scriptMode === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => updateSettings({ scriptMode: opt.value })}
                    className={`rounded-xl border p-3 text-left transition-colors ${
                      active
                        ? "border-gold-accent bg-gold-soft"
                        : "border-border-hairline bg-bg-primary hover:border-border-strong"
                    }`}
                  >
                    <div
                      className={`text-sm font-semibold ${
                        active ? "text-gold-accent" : "text-text-primary"
                      }`}
                    >
                      {opt.title}
                    </div>
                    <div className="mt-0.5 text-xs text-text-muted">{opt.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Typing Box Font */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-text-primary">
              ฟอนต์ในกล่องฝึกพิมพ์
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  {
                    value: "thasadith",
                    title: "Thasadith (ทศทิศ)",
                    desc: "สงบ นุ่มนวล สไตล์ไทย",
                  },
                  {
                    value: "sarabun",
                    title: "Sarabun (สารบรรณ)",
                    desc: "หัวชัด แยกสระ/พินทุง่าย",
                  },
                ] as { value: TypingFont; title: string; desc: string }[]
              ).map((opt) => {
                const active = settings.typingFont === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => updateSettings({ typingFont: opt.value })}
                    className={`rounded-xl border p-3 text-left transition-colors ${
                      active
                        ? "border-gold-accent bg-gold-soft"
                        : "border-border-hairline bg-bg-primary hover:border-border-strong"
                    }`}
                  >
                    <div
                      className={`text-sm font-semibold ${
                        active ? "text-gold-accent" : "text-text-primary"
                      }`}
                    >
                      {opt.title}
                    </div>
                    <div className="mt-0.5 text-xs text-text-muted">{opt.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Theme Preference */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-text-primary">
              โหมดสีหน้าจอ
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { value: "light", label: "สว่าง (กระดาษสา)" },
                  { value: "dark", label: "มืด (ไม้สัก)" },
                  { value: "system", label: "ตามระบบ" },
                ] as { value: ThemePreference; label: string }[]
              ).map((opt) => {
                const active = settings.theme === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => updateSettings({ theme: opt.value })}
                    className={`rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
                      active
                        ? "border-gold-accent bg-gold-soft text-gold-accent"
                        : "border-border-hairline bg-bg-primary text-text-secondary hover:border-border-strong"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Default Toggles */}
          <div className="space-y-2.5 border-t border-border-hairline pt-4">
            <label className="flex cursor-pointer items-center justify-between">
              <span className="text-sm text-text-primary">
                แสดงคำแปลภาษาไทยระหว่างฝึก
              </span>
              <input
                type="checkbox"
                checked={settings.showTranslation}
                onChange={(e) =>
                  updateSettings({ showTranslation: e.target.checked })
                }
                className="h-4 w-4 accent-[var(--gold-accent)]"
              />
            </label>
            <label className="flex cursor-pointer items-center justify-between">
              <span className="text-sm text-text-primary">
                แสดงคีย์บอร์ดจำลองด้านล่าง
              </span>
              <input
                type="checkbox"
                checked={settings.showKeyboard}
                onChange={(e) =>
                  updateSettings({ showKeyboard: e.target.checked })
                }
                className="h-4 w-4 accent-[var(--gold-accent)]"
              />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
