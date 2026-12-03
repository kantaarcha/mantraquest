"use client";

import React, { useEffect } from "react";
import { Volume2, X } from "lucide-react";
import { useApp } from "@/context/AppContext";
import {
  AmbientTrack,
  FontSizeOption,
  ScriptMode,
  ThemePreference,
  TranslationMode,
  TypingFont,
} from "@/types/chant";

export function SettingsModal() {
  const {
    settings,
    updateSettings,
    toggleAmbientAudio,
    isSettingsOpen,
    setIsSettingsOpen,
  } = useApp();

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
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border-hairline bg-bg-surface p-6 shadow-sm"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between border-b border-border-hairline pb-3">
          <div>
            <h2
              id="settings-modal-title"
              className="text-lg font-bold text-text-primary"
            >
              ตั้งค่าการฝึกฝน — MantraQuests
            </h2>
            <p className="text-xs text-text-muted">
              ปรับแต่งรูปแบบอักขระ คำแปล เสียงดนตรีคลอ และสภาพแวดล้อม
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
            <label className="mb-2 block text-sm font-bold text-text-primary">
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
                      className={`text-sm font-bold ${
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

          {/* Translation Mode */}
          <div>
            <label className="mb-2 block text-sm font-bold text-text-primary">
              รูปแบบการแปลคำศัพท์
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { value: "word", label: "คำต่อคำ (๑:๑)" },
                  { value: "sentence", label: "ประโยคเต็ม" },
                  { value: "both", label: "ทั้งสองแบบ" },
                ] as { value: TranslationMode; label: string }[]
              ).map((opt) => {
                const active = settings.translationMode === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => updateSettings({ translationMode: opt.value })}
                    className={`rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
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

          {/* Typing Font & Size */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-bold text-text-primary">
                ฟอนต์กล่องฝึกพิมพ์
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
                      className={`rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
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

            <div>
              <label className="mb-2 block text-sm font-bold text-text-primary">
                ขนาดตัวอักษร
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
                      className={`rounded-xl border px-2 py-2 text-xs font-bold transition-colors ${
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
          </div>

          {/* Ambient Audio Controls */}
          <div className="rounded-xl border border-border-hairline bg-bg-primary p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Volume2 className="h-4 w-4 text-gold-accent" />
                <span className="text-sm font-bold text-text-primary">
                  ดนตรีคลอแนวอินเดีย–พุทธ
                </span>
              </div>
              <button
                type="button"
                onClick={toggleAmbientAudio}
                className={`rounded-lg px-3 py-1 text-xs font-bold transition-colors ${
                  settings.ambientAudio
                    ? "bg-gold-accent text-white dark:text-[#141210]"
                    : "border border-border-hairline bg-bg-surface text-text-secondary"
                }`}
              >
                {settings.ambientAudio ? "เปิดอยู่" : "ปิดอยู่"}
              </button>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2">
              {(
                [
                  { value: "tanpura", label: "ตัมปุระ (Tanpura)" },
                  { value: "bowl", label: "ขันทิเบต (Bowl)" },
                  { value: "raga", label: "ภารตะ (Raga)" },
                ] as { value: AmbientTrack; label: string }[]
              ).map((t) => {
                const active = settings.ambientTrack === t.value;
                return (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => updateSettings({ ambientTrack: t.value })}
                    className={`rounded-lg border px-2 py-1.5 text-[11px] font-bold transition-colors ${
                      active
                        ? "border-gold-accent bg-gold-soft text-gold-accent"
                        : "border-border-hairline bg-bg-surface text-text-secondary"
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 flex items-center gap-3">
              <span className="text-xs text-text-muted">ความดัง</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.ambientVolume}
                onChange={(e) =>
                  updateSettings({ ambientVolume: parseFloat(e.target.value) })
                }
                className="w-full accent-[var(--gold-accent)]"
              />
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
                    className={`rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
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
              <span className="text-sm font-medium text-text-primary">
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
              <span className="text-sm font-medium text-text-primary">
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
            <label className="flex cursor-pointer items-center justify-between">
              <span className="text-sm font-medium text-text-primary">
                เสียงเคาะเบาๆ เมื่อพิมพ์ถูกตัว (Zen Chime)
              </span>
              <input
                type="checkbox"
                checked={settings.keystrokeSound}
                onChange={(e) =>
                  updateSettings({ keystrokeSound: e.target.checked })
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
