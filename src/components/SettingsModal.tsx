"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";
import { useApp } from "@/context/AppContext";
import {
  FontSizeOption,
  ScriptMode,
  ThemePreference,
  TranslationMode,
  TypingFont,
} from "@/types/chant";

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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      onClick={() => setIsSettingsOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div
        className="card-surface max-h-[90vh] w-full max-w-lg overflow-y-auto p-6 shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between border-b border-border-hairline pb-3">
          <div>
            <h2
              id="settings-modal-title"
              className="text-xl font-bold text-text-primary"
            >
              ตั้งค่าการฝึกฝน — MantraQuests
            </h2>
            <p className="text-balance-thai text-xs text-text-muted">
              ปรับแต่งรูปแบบอักขระ การแปลใต้คำ ขนาดตัวอักษร และโหมดสีหน้าจอ
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsSettingsOpen(false)}
            aria-label="ปิดหน้าต่างตั้งค่า"
            className="btn-tactile-secondary h-9 w-9 px-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5">
          {/* Script Mode */}
          <div>
            <label className="mb-2 block text-sm font-bold text-text-primary">
              รูปแบบอักขระบทสวด
            </label>
            <div className="grid grid-cols-2 gap-2.5">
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
                    className={`btn-tactile-secondary flex-col items-start p-3 text-left ${
                      active ? "btn-tactile-active" : ""
                    }`}
                  >
                    <div className="text-sm font-bold">{opt.title}</div>
                    <div className="text-xs font-bold text-text-muted">
                      {opt.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Translation Mode */}
          <div>
            <label className="mb-2 block text-sm font-bold text-text-primary">
              การแสดงคำแปล (ใช้ได้ทั้งโหมดพิมพ์และโหมดอ่าน)
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { value: "word", label: "แปลใต้คำ (๑:๑)" },
                  { value: "sentence", label: "แปลทั้งบรรทัด" },
                  { value: "both", label: "ทั้งสองแบบ" },
                ] as { value: TranslationMode; label: string }[]
              ).map((opt) => {
                const active = settings.translationMode === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => updateSettings({ translationMode: opt.value })}
                    className={`btn-tactile-secondary px-3 py-2 text-xs ${
                      active ? "btn-tactile-active" : ""
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Typing Font & Size */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-bold text-text-primary">
                ฟอนต์ในกล่องฝึกพิมพ์
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { value: "thasadith", label: "Thasadith หนา" },
                    { value: "sarabun", label: "Sarabun" },
                  ] as { value: TypingFont; label: string }[]
                ).map((opt) => {
                  const active = settings.typingFont === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => updateSettings({ typingFont: opt.value })}
                      className={`btn-tactile-secondary px-3 py-2 text-xs ${
                        active ? "btn-tactile-active" : ""
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-text-primary">
                ขนาดตัวอักษรฝึกพิมพ์
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { value: "normal", label: "ปกติ" },
                    { value: "large", label: "ใหญ่" },
                    { value: "xlarge", label: "ใหญ่มาก" },
                  ] as { value: FontSizeOption; label: string }[]
                ).map((opt) => {
                  const active = settings.fontSize === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => updateSettings({ fontSize: opt.value })}
                      className={`btn-tactile-secondary px-2 py-2 text-xs ${
                        active ? "btn-tactile-active" : ""
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Theme Preference */}
          <div>
            <label className="mb-2 block text-sm font-bold text-text-primary">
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
                    className={`btn-tactile-secondary px-3 py-2 text-xs ${
                      active ? "btn-tactile-active" : ""
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Default Toggles */}
          <div className="space-y-3 border-t border-border-hairline pt-4">
            <label className="flex cursor-pointer items-center justify-between text-sm">
              <span>แสดงคำแปลระหว่างฝึกพิมพ์</span>
              <input
                type="checkbox"
                checked={settings.showTranslation}
                onChange={(e) =>
                  updateSettings({ showTranslation: e.target.checked })
                }
                className="h-4 w-4 cursor-pointer accent-[var(--gold-accent)]"
              />
            </label>
            <label className="flex cursor-pointer items-center justify-between text-sm">
              <span>แสดงคีย์บอร์ดจำลองด้านล่าง</span>
              <input
                type="checkbox"
                checked={settings.showKeyboard}
                onChange={(e) =>
                  updateSettings({ showKeyboard: e.target.checked })
                }
                className="h-4 w-4 cursor-pointer accent-[var(--gold-accent)]"
              />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
