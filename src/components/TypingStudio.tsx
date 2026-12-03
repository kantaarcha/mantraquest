"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpenCheck,
  Eye,
  EyeOff,
  EyeClosed,
  Keyboard,
  Layers,
  List,
  LayoutGrid,
  RotateCcw,
  Timer,
  Wind,
} from "lucide-react";
import { Chant, TypingScopeMode, TypingSubMode } from "@/types/chant";
import { useApp } from "@/context/AppContext";
import { VirtualKeyboard } from "@/components/VirtualKeyboard";
import { DharmaBiteCard } from "@/components/DharmaBiteCard";
import { findWordMeaning } from "@/lib/word-gloss";
import { toThaiDigits } from "@/lib/thai-digits";

interface TypingStudioProps {
  chant: Chant;
}

interface WordToken {
  word: string;
  startIdx: number;
  meaning: string | null;
}

export function TypingStudio({ chant }: TypingStudioProps) {
  const { settings, updateSettings, recordPractice, resolvedTheme } = useApp();
  const [subMode, setSubMode] = useState<TypingSubMode>("relax");
  const [scopeMode, setScopeMode] = useState<TypingScopeMode>("full");
  const [pickerStyle, setPickerStyle] = useState<"chip" | "row">("row");
  const [selectedPartIndex, setSelectedPartIndex] = useState(0);
  const [lineIndex, setLineIndex] = useState(0);
  const [typed, setTyped] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [peekBlind, setPeekBlind] = useState(false);

  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [totalKeystrokes, setTotalKeystrokes] = useState(0);
  const [correctKeystrokes, setCorrectKeystrokes] = useState(0);
  const [mistypedChars, setMistypedChars] = useState<Record<string, number>>({});
  const [completed, setCompleted] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);

  const activeLines = useMemo(() => {
    if (scopeMode === "partial") {
      return [chant.lines[selectedPartIndex] ?? chant.lines[0]];
    }
    return chant.lines;
  }, [chant.lines, scopeMode, selectedPartIndex]);

  const currentLine = activeLines[lineIndex] ?? activeLines[0];

  const upcomingLines = useMemo(() => {
    if (scopeMode === "partial" || subMode === "blind") return [];
    return activeLines.slice(lineIndex + 1, lineIndex + 5);
  }, [activeLines, lineIndex, scopeMode, subMode]);

  const targetText = useMemo(() => {
    if (!currentLine) return "";
    return settings.scriptMode === "pali" ? currentLine.pali : currentLine.thai;
  }, [currentLine, settings.scriptMode]);

  const wordTokens = useMemo<WordToken[]>(() => {
    if (!targetText || !currentLine) return [];
    const rawWords = targetText.split(" ");
    const tokens: WordToken[] = [];
    let cursor = 0;
    rawWords.forEach((word, i) => {
      const meaning = currentLine.isCipher
        ? null
        : findWordMeaning(word, currentLine.wordMeanings, i);
      tokens.push({ word, startIdx: cursor, meaning });
      cursor += word.length + 1;
    });
    return tokens;
  }, [targetText, currentLine]);

  const hasAnyWordGloss = useMemo(
    () => wordTokens.some((t) => Boolean(t.meaning)),
    [wordTokens]
  );

  const totalCharsAllLines = useMemo(() => {
    return activeLines.reduce((acc, l) => {
      const txt = settings.scriptMode === "pali" ? l.pali : l.thai;
      return acc + txt.length;
    }, 0);
  }, [activeLines, settings.scriptMode]);

  const handleRestart = useCallback(() => {
    setLineIndex(0);
    setTyped("");
    setStartTime(null);
    setElapsedSeconds(0);
    setTotalKeystrokes(0);
    setCorrectKeystrokes(0);
    setMistypedChars({});
    setCompleted(false);
    setPeekBlind(false);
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
      : Math.max(
          0,
          Math.min(100, Math.round((correctKeystrokes / totalKeystrokes) * 100))
        );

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
      } else if (expectedChar) {
        setMistypedChars((prev) => ({
          ...prev,
          [expectedChar]: (prev[expectedChar] ?? 0) + 1,
        }));
      }
    }

    if (nextVal === targetText) {
      if (lineIndex < activeLines.length - 1) {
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
            : Math.max(
                0,
                Math.min(100, Math.round((finalCorrect / finalTotal) * 100))
              );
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
      ? "text-3xl sm:text-4xl"
      : settings.fontSize === "large"
        ? "text-2xl sm:text-3xl"
        : "text-xl sm:text-2xl";

  const dayAccent = currentLine?.dayColor
    ? resolvedTheme === "dark"
      ? currentLine.dayColor.darkHex
      : currentLine.dayColor.hex
    : undefined;

  const showInterlinearWordGloss =
    settings.showTranslation &&
    hasAnyWordGloss &&
    (settings.translationMode === "word" || settings.translationMode === "both");
  const showSentenceTranslation =
    settings.showTranslation &&
    (settings.translationMode === "sentence" ||
      settings.translationMode === "both" ||
      !hasAnyWordGloss);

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
      {/* Scope & Submode Controls */}
      <div className="card-surface flex flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Partial vs Full Chant */}
          <div className="flex flex-wrap items-center gap-2">
            <label className="text-xs text-text-muted">ขอบเขต:</label>
            <button
              type="button"
              onClick={() => {
                setScopeMode("partial");
                setLineIndex(0);
                setTyped("");
                inputRef.current?.focus();
              }}
              className={`btn-tactile-secondary px-3 py-1.5 text-xs ${
                scopeMode === "partial" ? "btn-tactile-active" : ""
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              พิมพ์บางส่วน (เลือกบรรทัด)
            </button>
            <button
              type="button"
              onClick={() => {
                setScopeMode("full");
                setLineIndex(0);
                setTyped("");
                inputRef.current?.focus();
              }}
              className={`btn-tactile-secondary px-3 py-1.5 text-xs ${
                scopeMode === "full" ? "btn-tactile-active" : ""
              }`}
            >
              <BookOpenCheck className="h-3.5 w-3.5" />
              พิมพ์ทั้งบท ({toThaiDigits(chant.lines.length)} บรรทัด • ยาก)
            </button>
          </div>

          {/* Relax / Timed / Blind Recall */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSubMode("relax")}
              className={`btn-tactile-secondary px-3 py-1.5 text-xs ${
                subMode === "relax" ? "btn-tactile-active" : ""
              }`}
            >
              <Wind className="h-3.5 w-3.5" />
              สมาธิ
            </button>
            <button
              type="button"
              onClick={() => setSubMode("timed")}
              className={`btn-tactile-secondary px-3 py-1.5 text-xs ${
                subMode === "timed" ? "btn-tactile-active" : ""
              }`}
            >
              <Timer className="h-3.5 w-3.5" />
              จับเวลา
            </button>
            <button
              type="button"
              onClick={() => setSubMode("blind")}
              className={`btn-tactile-secondary px-3 py-1.5 text-xs ${
                subMode === "blind" ? "btn-tactile-active" : ""
              }`}
              title="ปิดข้อความบทสวดเพื่อทดสอบพิมพ์จากความจำ"
            >
              <EyeClosed className="h-3.5 w-3.5" />
              จำพิมพ์เอง
            </button>
          </div>
        </div>

        {/* Specific Verse/Line Picker (Row or Chip View) */}
        {(scopeMode === "partial" || chant.hasDayColors || chant.lines.length > 3) && (
          <div className="border-t border-border-hairline pt-3">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs text-text-muted">
                {chant.hasDayColors
                  ? "เลือกวันเกิดประจำคาถา (๗ วัน รวมพุธกลางคืน):"
                  : "กดเลือกบรรทัดที่ต้องการฝึกได้ทันที:"}
              </label>

              {!chant.hasDayColors && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setPickerStyle("row")}
                    className={`btn-tactile-secondary px-2 py-1 text-[11px] ${
                      pickerStyle === "row" ? "btn-tactile-active" : ""
                    }`}
                  >
                    <List className="h-3 w-3" />
                    แบบแถว
                  </button>
                  <button
                    type="button"
                    onClick={() => setPickerStyle("chip")}
                    className={`btn-tactile-secondary px-2 py-1 text-[11px] ${
                      pickerStyle === "chip" ? "btn-tactile-active" : ""
                    }`}
                  >
                    <LayoutGrid className="h-3 w-3" />
                    แบบปุ่ม
                  </button>
                </div>
              )}
            </div>

            {pickerStyle === "row" && !chant.hasDayColors ? (
              <div className="max-h-48 space-y-1.5 overflow-y-auto pr-1">
                {chant.lines.map((l, idx) => {
                  const isSelected =
                    scopeMode === "partial"
                      ? selectedPartIndex === idx
                      : lineIndex === idx;
                  const txt = settings.scriptMode === "pali" ? l.pali : l.thai;
                  return (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => {
                        if (scopeMode === "partial") {
                          setSelectedPartIndex(idx);
                          setLineIndex(0);
                        } else {
                          setLineIndex(idx);
                        }
                        setTyped("");
                        setTimeout(() => inputRef.current?.focus(), 30);
                      }}
                      className={`btn-tactile-secondary w-full justify-between px-3 py-2 text-left text-xs ${
                        isSelected ? "btn-tactile-active" : ""
                      }`}
                    >
                      <span className="line-clamp-1 font-[family-name:var(--font-thasadith)] text-sm font-bold">
                        {l.section ? `${l.section} — ` : ""}
                        <span className="font-normal opacity-80">{txt}</span>
                      </span>
                      <span className="shrink-0 pl-2 font-label text-[11px]">
                        {isSelected ? "กำลังฝึก" : "กดฝึก →"}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {chant.lines.map((l, idx) => {
                  const isSelected =
                    scopeMode === "partial"
                      ? selectedPartIndex === idx
                      : lineIndex === idx;
                  const cHex = l.dayColor
                    ? resolvedTheme === "dark"
                      ? l.dayColor.darkHex
                      : l.dayColor.hex
                    : undefined;

                  return (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => {
                        if (scopeMode === "partial") {
                          setSelectedPartIndex(idx);
                          setLineIndex(0);
                        } else {
                          setLineIndex(idx);
                        }
                        setTyped("");
                        setTimeout(() => inputRef.current?.focus(), 30);
                      }}
                      className={`btn-tactile-secondary px-2.5 py-1 text-xs ${
                        isSelected ? "btn-tactile-active" : ""
                      }`}
                      style={
                        isSelected && cHex
                          ? { borderColor: cHex, color: cHex }
                          : undefined
                      }
                    >
                      {l.dayColor ? (
                        <>
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: cHex }}
                          />
                          {l.dayColor.day} ({toThaiDigits(l.dayColor.japaCount)} จบ)
                        </>
                      ) : (
                        <span>{l.section ?? `บรรทัดที่ ${toThaiDigits(idx + 1)}`}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Secondary Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-hairline pt-3">
          <div className="flex items-center gap-4 text-xs">
            <span className="text-text-muted">
              ลำดับ:{" "}
              <strong className="font-label text-text-primary">
                {toThaiDigits(lineIndex + 1)}/{toThaiDigits(activeLines.length)}
              </strong>
            </span>
            {subMode === "timed" && (
              <>
                <span className="text-text-muted">
                  WPM:{" "}
                  <strong className="font-label text-gold-accent">
                    {toThaiDigits(currentWpm)}
                  </strong>
                </span>
                <span className="text-text-muted">
                  แม่นยำ:{" "}
                  <strong className="font-label text-text-primary">
                    {toThaiDigits(currentAccuracy)}%
                  </strong>
                </span>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {subMode === "blind" && (
              <button
                type="button"
                onClick={() => {
                  setPeekBlind((p) => !p);
                  inputRef.current?.focus();
                }}
                className={`btn-tactile-secondary px-3 py-1.5 text-xs ${
                  peekBlind ? "btn-tactile-active" : ""
                }`}
              >
                {peekBlind ? (
                  <EyeOff className="h-3.5 w-3.5" />
                ) : (
                  <Eye className="h-3.5 w-3.5" />
                )}
                {peekBlind ? "ซ่อนบทสวด" : "แอบดูบท"}
              </button>
            )}

            <button
              type="button"
              onClick={() =>
                updateSettings({ showTranslation: !settings.showTranslation })
              }
              className={`btn-tactile-secondary px-3 py-1.5 text-xs ${
                settings.showTranslation ? "btn-tactile-active" : ""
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
              className={`btn-tactile-secondary px-3 py-1.5 text-xs ${
                settings.showKeyboard ? "btn-tactile-active" : ""
              }`}
            >
              <Keyboard className="h-3.5 w-3.5" />
              แป้นพิมพ์
            </button>

            <button
              type="button"
              onClick={handleRestart}
              className="btn-tactile-secondary px-3 py-1.5 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              เริ่มใหม่
            </button>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-bg-subtle">
        <div
          className="h-full transition-all duration-300"
          style={{
            backgroundColor: dayAccent ?? "var(--gold-accent)",
            width: `${Math.min(
              100,
              Math.round(
                ((activeLines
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
        className={`card-surface relative cursor-text p-6 transition-colors sm:p-9 ${
          isFocused
            ? "border-gold-accent/70 ring-2 ring-gold-accent/15"
            : "hover:border-border-strong"
        }`}
        style={
          dayAccent
            ? { borderTopWidth: "4px", borderTopColor: dayAccent }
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
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-border-hairline pb-3">
            {currentLine.section && (
              <span className="font-label text-xs text-gold-accent">
                {currentLine.section}
              </span>
            )}
            {currentLine.dayColor && (
              <span
                className="inline-flex items-center gap-1.5 rounded-full border border-border-hairline bg-bg-primary px-3 py-0.5 font-label text-xs"
                style={{ color: dayAccent }}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: dayAccent }}
                />
                {currentLine.dayColor.colorName} • {currentLine.dayColor.direction}
              </span>
            )}
          </div>
        )}

        {!isFocused && (
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-gold-accent/40 bg-gold-soft px-3.5 py-1 font-label text-xs text-gold-accent">
            คลิกที่นี่เพื่อเริ่มพิมพ์บทสวด
          </div>
        )}

        {subMode === "blind" && !peekBlind && (
          <div className="mb-4 rounded-xl border border-gold-accent/30 bg-gold-soft/50 px-3.5 py-2 text-xs text-text-secondary">
            <strong className="font-label text-gold-accent">โหมดจำพิมพ์เอง:</strong>{" "}
            พิมพ์บทสวดจากความจำ (ตัวอักษรจะปรากฏเมื่อพิมพ์ หรือกดปุ่ม “แอบดูบท” ด้านบน)
          </div>
        )}

        {/* Word-by-word interlinear typing flow */}
        <div className="flex flex-wrap items-start gap-x-3.5 gap-y-5 select-none">
          {wordTokens.map((tok, wIdx) => {
            const hasSpaceAfter = wIdx < wordTokens.length - 1;
            const spaceGlobalIdx = tok.startIdx + tok.word.length;
            const isSpaceTyped = spaceGlobalIdx < typed.length;
            const isSpaceCurrent = spaceGlobalIdx === typed.length;
            const isSpaceWrong = isSpaceTyped && typed[spaceGlobalIdx] !== " ";

            return (
              <div key={`${tok.startIdx}-${wIdx}`} className="flex flex-col items-start">
                {/* Word Characters */}
                <div className={`${typingFontClass} ${fontSizeClass} leading-snug tracking-wide`}>
                  {tok.word.split("").map((char, cIdx) => {
                    const globalIdx = tok.startIdx + cIdx;
                    const isTyped = globalIdx < typed.length;
                    const isCurrent = globalIdx === typed.length;
                    const isCorrect = isTyped && typed[globalIdx] === char;
                    const isWrong = isTyped && typed[globalIdx] !== char;

                    const isHiddenInBlind =
                      subMode === "blind" && !peekBlind && !isTyped;

                    return (
                      <span
                        key={cIdx}
                        className={`relative transition-colors ${
                          isCorrect
                            ? "text-status-correct"
                            : isWrong
                              ? "rounded-xs bg-status-error-bg text-status-error underline decoration-status-error"
                              : isCurrent
                                ? "rounded-xs bg-bg-highlight text-text-primary"
                                : "text-text-muted/70"
                        }`}
                      >
                        {isCurrent && (
                          <span
                            aria-hidden="true"
                            className="animate-zen-cursor absolute -bottom-0.5 left-0 right-0 h-0.5"
                            style={{ backgroundColor: dayAccent ?? "var(--gold-accent)" }}
                          />
                        )}
                        {isHiddenInBlind ? "•" : isWrong ? typed[globalIdx] : char}
                      </span>
                    );
                  })}
                  {hasSpaceAfter && (
                    <span
                      className={`relative inline-block w-2 ${
                        isSpaceWrong ? "bg-status-error-bg" : ""
                      }`}
                    >
                      {isSpaceCurrent && (
                        <span
                          aria-hidden="true"
                          className="animate-zen-cursor absolute -bottom-0.5 left-0 right-0 h-0.5"
                          style={{ backgroundColor: dayAccent ?? "var(--gold-accent)" }}
                        />
                      )}
                      {"\u00A0"}
                    </span>
                  )}
                </div>

                {/* Equal-height translation block under every word (no arrows) */}
                {showInterlinearWordGloss && (
                  <span
                    className={`mt-1 min-h-[26px] rounded-md border px-2 py-0.5 text-[11px] font-medium leading-tight ${
                      tok.meaning
                        ? "border-border-hairline bg-bg-primary text-text-secondary"
                        : "border-dashed border-border-hairline/70 bg-bg-primary/40 text-text-muted/60"
                    }`}
                  >
                    {tok.meaning ?? "—"}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Upcoming lines (2, 3, 4, 5) preview */}
        {upcomingLines.length > 0 && (
          <div className="mt-6 space-y-2 border-t border-border-hairline pt-4">
            <label className="block text-[11px] text-text-muted">
              บรรทัดถัดไป (คลิกเพื่อข้ามไปฝึกบรรทัดนั้น):
            </label>
            {upcomingLines.map((nextL, offset) => {
              const targetLineIdx = lineIndex + 1 + offset;
              const txt =
                settings.scriptMode === "pali" ? nextL.pali : nextL.thai;
              return (
                <button
                  key={nextL.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLineIndex(targetLineIdx);
                    setTyped("");
                    inputRef.current?.focus();
                  }}
                  className="block w-full cursor-pointer rounded-lg px-2.5 py-1.5 text-left transition-colors hover:bg-bg-primary"
                >
                  <span
                    className={`${typingFontClass} text-base text-text-muted/75 sm:text-lg`}
                  >
                    {txt}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Sentence Translation & Note */}
        {(showSentenceTranslation || currentLine?.note) && (
          <div className="mt-5 space-y-2 border-t border-border-hairline pt-4">
            {showSentenceTranslation && currentLine && (
              <p className="text-sm leading-relaxed text-text-secondary">
                <strong className="font-label text-gold-accent">
                  {currentLine.isCipher ? "คำแปลภาพรวม: " : "คำแปลรวม: "}
                </strong>
                {currentLine.meaning}
              </p>
            )}
            {currentLine?.note && (
              <p className="text-xs text-text-muted">
                <strong className="font-label text-text-secondary">เกร็ด: </strong>
                {currentLine.note}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Virtual Keyboard (hide key hint in blind mode unless peeking) */}
      {settings.showKeyboard && (
        <VirtualKeyboard
          nextChar={subMode === "blind" && !peekBlind ? "" : nextChar}
        />
      )}
    </div>
  );
}
