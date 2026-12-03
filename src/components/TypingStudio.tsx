"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Eye, EyeOff, Keyboard, RotateCcw, Timer, Wind } from "lucide-react";
import { Chant, TypingSubMode } from "@/types/chant";
import { useApp } from "@/context/AppContext";
import { VirtualKeyboard } from "@/components/VirtualKeyboard";
import { DharmaBiteCard } from "@/components/DharmaBiteCard";
import { WordTranslationBlock } from "@/components/WordTranslationBlock";
import { ambientAudio } from "@/lib/ambient-audio";

interface TypingStudioProps {
  chant: Chant;
}

export function TypingStudio({ chant }: TypingStudioProps) {
  const { settings, updateSettings, recordPractice, resolvedTheme } = useApp();
  const [subMode, setSubMode] = useState<TypingSubMode>("relax");
  const [lineIndex, setLineIndex] = useState(0);
  const [typed, setTyped] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [totalKeystrokes, setTotalKeystrokes] = useState(0);
  const [correctKeystrokes, setCorrectKeystrokes] = useState(0);
  const [mistypedChars, setMistypedChars] = useState<Record<string, number>>({});
  const [completed, setCompleted] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);

  const currentLine = chant.lines[lineIndex];
  const targetText = useMemo(() => {
    if (!currentLine) return "";
    return settings.scriptMode === "pali" ? currentLine.pali : currentLine.thai;
  }, [currentLine, settings.scriptMode]);

  const totalCharsAllLines = useMemo(() => {
    return chant.lines.reduce((acc, l) => {
      const txt = settings.scriptMode === "pali" ? l.pali : l.thai;
      return acc + txt.length;
    }, 0);
  }, [chant.lines, settings.scriptMode]);

  const handleRestart = useCallback(() => {
    setLineIndex(0);
    setTyped("");
    setStartTime(null);
    setElapsedSeconds(0);
    setTotalKeystrokes(0);
    setCorrectKeystrokes(0);
    setMistypedChars({});
    setCompleted(false);
    setTimeout(() => inputRef.current?.focus(), 50);
  }, []);

  useEffect(() => {
    if (!startTime || completed) return;
    const interval = setInterval(() => {
      setElapsedSeconds(Math.max(1, Math.floor((Date.now() - startTime) / 1000)));
    }, 500);
    return () => clearInterval(interval);
  }, [startTime, completed]);

  const currentAccuracy =
    totalKeystrokes === 0
      ? 100
      : Math.max(0, Math.min(100, Math.round((correctKeystrokes / totalKeystrokes) * 100)));

  const currentWpm =
    elapsedSeconds === 0
      ? 0
      : Math.round((correctKeystrokes / 5 / elapsedSeconds) * 60);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (completed) return;
    const nextVal = e.target.value;

    if (!startTime && nextVal.length > 0) {
      setStartTime(Date.now());
    }

    if (nextVal.length > typed.length) {
      const addedIndex = nextVal.length - 1;
      const typedChar = nextVal[addedIndex];
      const expectedChar = targetText[addedIndex];

      setTotalKeystrokes((prev) => prev + 1);
      if (typedChar === expectedChar) {
        setCorrectKeystrokes((prev) => prev + 1);
        if (settings.keystrokeSound) {
          ambientAudio.playKeystrokeTap();
        }
      } else if (expectedChar) {
        setMistypedChars((prev) => ({
          ...prev,
          [expectedChar]: (prev[expectedChar] ?? 0) + 1,
        }));
      }
    }

    if (nextVal === targetText) {
      if (lineIndex < chant.lines.length - 1) {
        setLineIndex((prev) => prev + 1);
        setTyped("");
      } else {
        const finalElapsed = startTime
          ? Math.max(1, Math.floor((Date.now() - startTime) / 1000))
          : 1;
        const finalCorrect =
          nextVal.length > typed.length ? correctKeystrokes + 1 : correctKeystrokes;
        const finalTotal =
          nextVal.length > typed.length ? totalKeystrokes + 1 : totalKeystrokes;
        const finalAcc =
          finalTotal === 0
            ? 100
            : Math.max(0, Math.min(100, Math.round((finalCorrect / finalTotal) * 100)));
        const finalWpm = Math.round((finalCorrect / 5 / finalElapsed) * 60);

        setElapsedSeconds(finalElapsed);
        setTyped(nextVal);
        setCompleted(true);

        recordPractice({
          slug: chant.slug,
          mode: "typing",
          wpm: finalWpm,
          accuracy: finalAcc,
        });
      }
      return;
    }

    if (nextVal.length <= targetText.length + 5) {
      setTyped(nextVal);
    }
  };

  const nextChar = targetText[typed.length] ?? "";
  const typingFontClass =
    settings.typingFont === "sarabun"
      ? "font-[family-name:var(--font-sarabun)] font-medium"
      : "font-[family-name:var(--font-thasadith)] font-bold";

  const fontSizeClass =
    settings.fontSize === "xlarge"
      ? "text-3xl leading-[2.1] sm:text-4xl sm:leading-[2.1]"
      : settings.fontSize === "large"
        ? "text-2xl leading-[2.1] sm:text-3xl sm:leading-[2.1]"
        : "text-xl leading-[2.0] sm:text-2xl sm:leading-[2.0]";

  const dayAccent = currentLine?.dayColor
    ? resolvedTheme === "dark"
      ? currentLine.dayColor.darkHex
      : currentLine.dayColor.hex
    : undefined;

  if (completed) {
    return (
      <DharmaBiteCard
        chant={chant}
        mode="typing"
        wpm={currentWpm}
        accuracy={currentAccuracy}
        elapsedSeconds={elapsedSeconds}
        mistypedChars={mistypedChars}
        onRestart={handleRestart}
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* 8-Day Color Selector for Yant Krophet */}
      {chant.hasDayColors && (
        <div className="rounded-2xl border border-border-hairline bg-bg-surface p-3.5">
          <div className="mb-2 text-xs font-bold text-text-muted">
            เลือกวันประจำคาถา (๗ วัน รวมพุธกลางคืน):
          </div>
          <div className="flex flex-wrap gap-1.5">
            {chant.lines.map((l, idx) => {
              if (!l.dayColor) return null;
              const active = idx === lineIndex;
              const cHex =
                resolvedTheme === "dark" ? l.dayColor.darkHex : l.dayColor.hex;
              return (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => {
                    setLineIndex(idx);
                    setTyped("");
                    inputRef.current?.focus();
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold transition-all ${
                    active
                      ? "bg-bg-primary text-text-primary shadow-2xs"
                      : "border-border-hairline bg-bg-primary/50 text-text-secondary hover:text-text-primary"
                  }`}
                  style={
                    active
                      ? { borderColor: cHex, color: cHex }
                      : undefined
                  }
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: cHex }}
                  />
                  {l.dayColor.day}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border-hairline bg-bg-surface px-4 py-3">
        <div className="flex items-center gap-1.5 rounded-xl bg-bg-subtle p-1">
          <button
            type="button"
            onClick={() => setSubMode("relax")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
              subMode === "relax"
                ? "bg-bg-surface text-gold-accent shadow-2xs"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            <Wind className="h-3.5 w-3.5" />
            โหมดสมาธิ (Relax)
          </button>
          <button
            type="button"
            onClick={() => setSubMode("timed")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
              subMode === "timed"
                ? "bg-bg-surface text-gold-accent shadow-2xs"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            <Timer className="h-3.5 w-3.5" />
            จับเวลา (WPM)
          </button>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <span className="text-text-muted">
            ท่อนที่{" "}
            <strong className="font-[family-name:var(--font-google-sans)] text-text-primary">
              {lineIndex + 1}/{chant.lines.length}
            </strong>
          </span>
          {subMode === "timed" && (
            <>
              <span className="text-text-muted">
                WPM:{" "}
                <strong className="font-[family-name:var(--font-google-sans)] text-gold-accent">
                  {currentWpm}
                </strong>
              </span>
              <span className="text-text-muted">
                แม่นยำ:{" "}
                <strong className="font-[family-name:var(--font-google-sans)] text-text-primary">
                  {currentAccuracy}%
                </strong>
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() =>
              updateSettings({ showTranslation: !settings.showTranslation })
            }
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-colors ${
              settings.showTranslation
                ? "border-gold-accent/40 bg-gold-soft text-gold-accent"
                : "border-border-hairline bg-bg-primary text-text-secondary"
            }`}
          >
            {settings.showTranslation ? (
              <Eye className="h-3.5 w-3.5" />
            ) : (
              <EyeOff className="h-3.5 w-3.5" />
            )}
            คำแปล
          </button>

          <button
            type="button"
            onClick={() => updateSettings({ showKeyboard: !settings.showKeyboard })}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-colors ${
              settings.showKeyboard
                ? "border-gold-accent/40 bg-gold-soft text-gold-accent"
                : "border-border-hairline bg-bg-primary text-text-secondary"
            }`}
          >
            <Keyboard className="h-3.5 w-3.5" />
            แป้นพิมพ์
          </button>

          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center gap-1 rounded-lg border border-border-hairline bg-bg-primary px-2.5 py-1.5 text-xs font-bold text-text-secondary transition-colors hover:border-gold-accent/50 hover:text-text-primary"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            เริ่มใหม่
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-1 w-full overflow-hidden rounded-full bg-bg-subtle">
        <div
          className="h-full transition-all duration-300"
          style={{
            backgroundColor: dayAccent ?? "var(--gold-accent)",
            width: `${Math.min(
              100,
              Math.round(
                ((chant.lines
                  .slice(0, lineIndex)
                  .reduce(
                    (acc, l) =>
                      acc + (settings.scriptMode === "pali" ? l.pali : l.thai).length,
                    0
                  ) +
                  typed.length) /
                  Math.max(1, totalCharsAllLines)) *
                  100
              )
            )}%`,
          }}
        />
      </div>

      {/* Typing Canvas */}
      <div
        onClick={() => inputRef.current?.focus()}
        className={`relative cursor-text rounded-2xl border bg-bg-surface p-6 transition-colors sm:p-10 ${
          isFocused
            ? "border-gold-accent/60"
            : "border-border-hairline hover:border-border-strong"
        }`}
        style={
          dayAccent
            ? { borderTopWidth: "3px", borderTopColor: dayAccent }
            : undefined
        }
      >
        <input
          ref={inputRef}
          type="text"
          value={typed}
          onChange={handleInputChange}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          autoFocus
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-label="ช่องพิมพ์บทสวดมนต์"
          className="pointer-events-none absolute inset-0 opacity-0"
        />

        {/* Section & Day Badge */}
        {(currentLine?.section || currentLine?.dayColor) && (
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            {currentLine.section && (
              <span className="text-xs font-bold text-gold-accent">
                {currentLine.section}
              </span>
            )}
            {currentLine.dayColor && (
              <span
                className="inline-flex items-center gap-1.5 rounded-full border border-border-hairline bg-bg-primary px-2.5 py-0.5 text-xs font-bold"
                style={{ color: dayAccent }}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: dayAccent }}
                />
                {currentLine.dayColor.colorName}
              </span>
            )}
          </div>
        )}

        {!isFocused && (
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-gold-accent/30 bg-gold-soft px-3 py-1 text-xs font-bold text-gold-accent">
            คลิกที่นี่เพื่อเริ่มพิมพ์บทสวด
          </div>
        )}

        <div className={`${typingFontClass} ${fontSizeClass} tracking-wide select-none`}>
          {targetText.split("").map((char, idx) => {
            const isTyped = idx < typed.length;
            const isCurrent = idx === typed.length;
            const isCorrect = isTyped && typed[idx] === char;
            const isWrong = isTyped && typed[idx] !== char;

            return (
              <span
                key={idx}
                className={`relative transition-colors ${
                  isCorrect
                    ? "text-status-correct"
                    : isWrong
                      ? "rounded-xs bg-status-error-bg text-status-error underline decoration-status-error"
                      : isCurrent
                        ? "rounded-xs bg-bg-highlight text-text-primary"
                        : "text-text-muted/65"
                }`}
              >
                {isCurrent && (
                  <span
                    aria-hidden="true"
                    className="animate-zen-cursor absolute -bottom-0.5 left-0 right-0 h-0.5"
                    style={{ backgroundColor: dayAccent ?? "var(--gold-accent)" }}
                  />
                )}
                {char}
              </span>
            );
          })}
        </div>

        {/* Word-by-word & Sentence Translation */}
        {settings.showTranslation && currentLine && (
          <WordTranslationBlock
            line={currentLine}
            mode={settings.translationMode}
          />
        )}
      </div>

      {/* Virtual Keyboard */}
      {settings.showKeyboard && <VirtualKeyboard nextChar={nextChar} />}
    </div>
  );
}
