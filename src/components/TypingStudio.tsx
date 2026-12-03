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
import { getChantCheckpoints } from "@/lib/chant-checkpoints";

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

  const checkpoints = useMemo(() => getChantCheckpoints(chant), [chant]);
  const [selectedCheckpointIdx, setSelectedCheckpointIdx] = useState(0);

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

  const selectedCheckpoint =
    checkpoints[selectedCheckpointIdx] ?? checkpoints[0];

  const activeLines = useMemo(() => {
    if (scopeMode === "partial" && selectedCheckpoint) {
      return chant.lines.slice(
        selectedCheckpoint.startLineIndex,
        selectedCheckpoint.endLineIndex + 1
      );
    }
    return chant.lines;
  }, [chant.lines, scopeMode, selectedCheckpoint]);

  const currentLine = activeLines[lineIndex] ?? activeLines[0];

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

  const charsBeforeCurrentLine = useMemo(() => {
    return activeLines.slice(0, lineIndex).reduce((acc, l) => {
      const txt = settings.scriptMode === "pali" ? l.pali : l.thai;
      return acc + txt.length;
    }, 0);
  }, [activeLines, lineIndex, settings.scriptMode]);

  const focusInputSafely = useCallback(() => {
    inputRef.current?.focus({ preventScroll: true });
  }, []);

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
    setTimeout(() => focusInputSafely(), 50);
  }, [focusInputSafely]);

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
      ? "font-[family-name:var(--font-sarabun)] font-bold"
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
      <div className="card-surface flex flex-col gap-3 p-3.5 sm:p-4">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
          {/* Partial vs Full Chant */}
          <div className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap sm:items-center">
            <label className="col-span-2 text-xs text-text-muted sm:mr-1">
              ขอบเขต:
            </label>
            <button
              type="button"
              onClick={() => {
                setScopeMode("partial");
                setLineIndex(0);
                setTyped("");
                focusInputSafely();
              }}
              className={`btn-tactile-secondary px-2.5 py-2 text-xs sm:px-3 sm:py-1.5 ${
                scopeMode === "partial" ? "btn-tactile-active" : ""
              }`}
            >
              <Layers className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">เฉพาะช่วง</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setScopeMode("full");
                setLineIndex(0);
                setTyped("");
                focusInputSafely();
              }}
              className={`btn-tactile-secondary px-2.5 py-2 text-xs sm:px-3 sm:py-1.5 ${
                scopeMode === "full" ? "btn-tactile-active" : ""
              }`}
            >
              <BookOpenCheck className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">
                ทั้งบท ({toThaiDigits(chant.lines.length)})
              </span>
            </button>
          </div>

          {/* Relax / Timed / Blind Recall */}
          <div className="grid grid-cols-3 gap-1.5 sm:flex sm:flex-wrap sm:items-center">
            <button
              type="button"
              onClick={() => setSubMode("relax")}
              className={`btn-tactile-secondary px-2 py-2 text-xs sm:px-3 sm:py-1.5 ${
                subMode === "relax" ? "btn-tactile-active" : ""
              }`}
            >
              <Wind className="h-3.5 w-3.5 shrink-0" />
              สมาธิ
            </button>
            <button
              type="button"
              onClick={() => setSubMode("timed")}
              className={`btn-tactile-secondary px-2 py-2 text-xs sm:px-3 sm:py-1.5 ${
                subMode === "timed" ? "btn-tactile-active" : ""
              }`}
            >
              <Timer className="h-3.5 w-3.5 shrink-0" />
              จับเวลา
            </button>
            <button
              type="button"
              onClick={() => setSubMode("blind")}
              className={`btn-tactile-secondary px-2 py-2 text-xs sm:px-3 sm:py-1.5 ${
                subMode === "blind" ? "btn-tactile-active" : ""
              }`}
              title="ปิดข้อความบทสวดเพื่อทดสอบพิมพ์จากความจำ"
            >
              <EyeClosed className="h-3.5 w-3.5 shrink-0" />
              จำพิมพ์เอง
            </button>
          </div>
        </div>

        {/* Concise Section / Checkpoint Picker (never every single line) */}
        {(checkpoints.length > 1 || chant.hasDayColors) && (
          <div className="border-t border-border-hairline pt-3">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs text-text-muted">
                {chant.hasDayColors
                  ? "เลือกวันเกิดประจำคาถา (๗ วัน รวมพุธกลางคืน):"
                  : scopeMode === "partial"
                    ? "เลือกช่วง (Checkpoint) ที่ต้องการฝึกเฉพาะส่วน:"
                    : "ข้ามไปเริ่มที่จุดพัก (Checkpoint) เพื่อข้ามบทที่ชำนาญแล้ว:"}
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
              <div className="space-y-1.5">
                {checkpoints.map((cp, idx) => {
                  const isSelected =
                    scopeMode === "partial"
                      ? selectedCheckpointIdx === idx
                      : lineIndex >= cp.startLineIndex && lineIndex <= cp.endLineIndex;
                  return (
                    <button
                      key={cp.id}
                      type="button"
                      onClick={() => {
                        if (scopeMode === "partial") {
                          setSelectedCheckpointIdx(idx);
                          setLineIndex(0);
                        } else {
                          setLineIndex(cp.startLineIndex);
                        }
                        setTyped("");
                        setTimeout(() => inputRef.current?.focus(), 30);
                      }}
                      className={`btn-tactile-secondary w-full justify-between px-3 py-2 text-left text-xs ${
                        isSelected ? "btn-tactile-active" : ""
                      }`}
                    >
                      <span className="truncate text-sm">{cp.title}</span>
                      <span className="shrink-0 pl-2 font-label text-[11px]">
                        {cp.lineCount > 1
                          ? `${toThaiDigits(cp.lineCount)} บรรทัด • `
                          : ""}
                        {isSelected ? "กำลังฝึก" : "ข้ามมาจุดนี้ →"}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {checkpoints.map((cp, idx) => {
                  const isSelected =
                    scopeMode === "partial"
                      ? selectedCheckpointIdx === idx
                      : lineIndex >= cp.startLineIndex && lineIndex <= cp.endLineIndex;
                  const cHex = cp.dayColor
                    ? resolvedTheme === "dark"
                      ? cp.dayColor.darkHex
                      : cp.dayColor.hex
                    : undefined;

                  return (
                    <button
                      key={cp.id}
                      type="button"
                      onClick={() => {
                        if (scopeMode === "partial") {
                          setSelectedCheckpointIdx(idx);
                          setLineIndex(0);
                        } else {
                          setLineIndex(cp.startLineIndex);
                        }
                        setTyped("");
                        setTimeout(() => inputRef.current?.focus(), 30);
                      }}
                      className={`btn-tactile-secondary px-3 py-1.5 text-xs ${
                        isSelected ? "btn-tactile-active" : ""
                      }`}
                    >
                      {cp.dayColor ? (
                        <span className="inline-flex items-center gap-2">
                          <span
                            className="h-3.5 w-3.5 rounded-full border border-black/15 dark:border-white/20"
                            style={{ backgroundColor: cHex }}
                          />
                          <span>
                            {cp.dayColor.day} • {cp.dayColor.colorName} (
                            {toThaiDigits(cp.dayColor.japaCount)} จบ)
                          </span>
                        </span>
                      ) : (
                        <span>
                          {cp.title}
                          {cp.lineCount > 1 ? ` (${toThaiDigits(cp.lineCount)})` : ""}
                        </span>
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
          className="h-full transition-all duration-200"
          style={{
            backgroundColor: dayAccent ?? "var(--gold-accent)",
            width: `${Math.min(
              100,
              Math.round(
                ((charsBeforeCurrentLine + typed.length) /
                  Math.max(1, totalCharsAllLines)) *
                  100
              )
            )}%`,
          }}
        />
      </div>

      {/* Typing Canvas */}
      <div
        onClick={focusInputSafely}
        className={`card-surface relative cursor-text p-4 sm:p-9 ${
          isFocused
            ? "border-gold-accent/70 ring-2 ring-gold-accent/15"
            : "hover:border-border-strong"
        }`}
      >
        <input
          ref={inputRef}
          type="text"
          value={typed}
          onChange={handleInputChange}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-label="ช่องพิมพ์บทสวดมนต์"
          className="pointer-events-none absolute top-4 left-4 h-px w-px opacity-0"
        />

        {/* Section & Prominent Day Color Swatch Badge */}
        {(currentLine?.section || currentLine?.dayColor) && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-border-hairline pb-3">
            {currentLine.section && (
              <span className="font-label text-xs text-gold-accent text-balance-thai">
                {currentLine.section}
              </span>
            )}
            {currentLine.dayColor && (
              <div
                className="inline-flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs text-white shadow-xs"
                style={{ backgroundColor: dayAccent }}
              >
                <span className="h-2.5 w-2.5 rounded-full bg-white/90" />
                <span>
                  {currentLine.dayColor.day} • {currentLine.dayColor.colorName} •{" "}
                  {currentLine.dayColor.direction}
                </span>
              </div>
            )}
          </div>
        )}

        {!isFocused && (
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-gold-accent/40 bg-gold-soft px-3.5 py-1 font-label text-xs text-gold-accent">
            แตะหรือคลิกที่นี่เพื่อเริ่มพิมพ์บทสวด
          </div>
        )}

        {subMode === "blind" && !peekBlind && (
          <div className="mb-4 rounded-xl border border-gold-accent/30 bg-gold-soft/50 px-3.5 py-2 text-xs text-text-secondary text-balance-thai">
            <strong className="font-label text-gold-accent">โหมดจำพิมพ์เอง:</strong>{" "}
            พิมพ์บทสวดจากความจำ (ตัวอักษรจะปรากฏเมื่อพิมพ์ หรือกดปุ่ม “แอบดูบท” ด้านบน)
          </div>
        )}

        {/* Word-by-word interlinear typing flow (keeps words intact across lines) */}
        <div className="flex flex-wrap items-start gap-x-3 gap-y-4 select-none sm:gap-x-3.5 sm:gap-y-5">
          {wordTokens.map((tok, wIdx) => {
            const hasSpaceAfter = wIdx < wordTokens.length - 1;
            const spaceGlobalIdx = tok.startIdx + tok.word.length;
            const isSpaceTyped = spaceGlobalIdx < typed.length;
            const isSpaceCurrent = spaceGlobalIdx === typed.length;
            const isSpaceWrong = isSpaceTyped && typed[spaceGlobalIdx] !== " ";

            return (
              <div
                key={`${tok.startIdx}-${wIdx}`}
                className="flex max-w-full flex-col items-start break-words sm:whitespace-nowrap"
              >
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
                        className={`relative ${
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

                {showInterlinearWordGloss && (
                  <span
                    className={`mt-1 min-h-[26px] rounded-md border px-2 py-0.5 text-[11px] leading-tight ${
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

        {/* Sentence Translation & Note */}
        {(showSentenceTranslation || currentLine?.note) && (
          <div className="mt-6 max-w-3xl space-y-2 border-t border-border-hairline pt-4">
            {showSentenceTranslation && currentLine && (
              <p className="text-sm leading-relaxed text-text-secondary text-balance-thai">
                <strong className="font-label text-gold-accent">
                  {currentLine.isCipher ? "คำแปลภาพรวม: " : "คำแปลรวม: "}
                </strong>
                {currentLine.meaning}
              </p>
            )}
            {currentLine?.note && (
              <p className="text-xs text-text-muted text-balance-thai">
                <strong className="font-label text-text-secondary">เกร็ด: </strong>
                {currentLine.note}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Virtual Keyboard */}
      {settings.showKeyboard && (
        <VirtualKeyboard
          nextChar={subMode === "blind" && !peekBlind ? "" : nextChar}
        />
      )}
    </div>
  );
}
