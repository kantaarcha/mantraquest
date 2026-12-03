"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpenCheck,
  Eye,
  EyeOff,
  Keyboard,
  Layers,
  RotateCcw,
  Timer,
  Wind,
} from "lucide-react";
import { Chant, TypingScopeMode, TypingSubMode } from "@/types/chant";
import { useApp } from "@/context/AppContext";
import { VirtualKeyboard } from "@/components/VirtualKeyboard";
import { DharmaBiteCard } from "@/components/DharmaBiteCard";
import { findWordMeaning } from "@/lib/word-gloss";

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
  const [selectedPartIndex, setSelectedPartIndex] = useState(0);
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

  const activeLines = useMemo(() => {
    if (scopeMode === "partial") {
      return [chant.lines[selectedPartIndex] ?? chant.lines[0]];
    }
    return chant.lines;
  }, [chant.lines, scopeMode, selectedPartIndex]);

  const currentLine = activeLines[lineIndex] ?? activeLines[0];

  const targetText = useMemo(() => {
    if (!currentLine) return "";
    return settings.scriptMode === "pali" ? currentLine.pali : currentLine.thai;
  }, [currentLine, settings.scriptMode]);

  // Build word tokens with exact character start indices + 1-to-1 meaning
  const wordTokens = useMemo<WordToken[]>(() => {
    if (!targetText || !currentLine) return [];
    const rawWords = targetText.split(" ");
    const tokens: WordToken[] = [];
    let cursor = 0;
    rawWords.forEach((word, i) => {
      const meaning = findWordMeaning(
        word,
        currentLine.wordMeanings,
        i,
        rawWords.length
      );
      tokens.push({ word, startIdx: cursor, meaning });
      cursor += word.length + 1; // +1 for space
    });
    return tokens;
  }, [targetText, currentLine]);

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
    (settings.translationMode === "word" || settings.translationMode === "both");
  const showSentenceTranslation =
    settings.showTranslation &&
    (settings.translationMode === "sentence" || settings.translationMode === "both");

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
      {/* Scope & Part Selector Bar */}
      <div className="card-surface flex flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Partial vs Full Chant */}
          <div className="flex flex-wrap items-center gap-2">
            <label className="text-xs text-text-muted">ขอบเขตการฝึก:</label>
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
              พิมพ์บางส่วน (เลือกท่อน)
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
              พิมพ์ทั้งบท ({chant.lines.length} ท่อน • บทยาก)
            </button>
          </div>

          {/* Relax vs Timed */}
          <div className="flex items-center gap-1.5">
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
              จับเวลา (WPM)
            </button>
          </div>
        </div>

        {/* Specific Part Picker when Partial or Day-Color Chant */}
        {(scopeMode === "partial" || chant.hasDayColors) && (
          <div className="border-t border-border-hairline pt-3">
            <label className="mb-2 block text-xs text-text-muted">
              {chant.hasDayColors
                ? "เลือกวันเกิดประจำคาถา (๗ วัน รวมพุธกลางคืน):"
                : "เลือกท่อน / บทที่ต้องการฝึก:"}
            </label>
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
                        {l.dayColor.day} ({l.dayColor.japaCount} จบ)
                      </>
                    ) : (
                      <span>
                        ท่อน {idx + 1}
                        {l.section ? `: ${l.section.split(":")[0]}` : ""}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Secondary Toolbar: Stats + Helper Toggles */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-hairline pt-3">
          <div className="flex items-center gap-4 text-xs">
            <span className="text-text-muted">
              ความคืบหน้า:{" "}
              <strong className="font-[family-name:var(--font-google-sans)] text-text-primary">
                {lineIndex + 1}/{activeLines.length}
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

          <div className="flex flex-wrap items-center gap-1.5">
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
              แปลใต้คำ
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

      {/* Typing Canvas with Interlinear Word-by-Word Translation directly beneath each word */}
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
                        {char}
                      </span>
                    );
                  })}
                  {/* Space indicator after word */}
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

                {/* Inline Word Meaning directly underneath the word (NO arrow) */}
                {showInterlinearWordGloss && tok.meaning && (
                  <span className="mt-1 rounded-md border border-border-hairline bg-bg-primary px-2 py-0.5 text-[11px] font-medium leading-tight text-text-secondary">
                    {tok.meaning}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Full Sentence Translation & Note */}
        {(showSentenceTranslation || currentLine?.note) && (
          <div className="mt-6 space-y-2 border-t border-border-hairline pt-4">
            {showSentenceTranslation && currentLine && (
              <p className="text-sm leading-relaxed text-text-secondary">
                <strong className="font-label text-gold-accent">คำแปลรวม: </strong>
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

      {/* Virtual Keyboard */}
      {settings.showKeyboard && <VirtualKeyboard nextChar={nextChar} />}
    </div>
  );
}
