"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  BookOpenCheck,
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeClosed,
  EyeOff,
  Flame,
  Keyboard,
  Layers,
  LayoutGrid,
  List,
  RotateCcw,
  Save,
  Timer,
  Type,
  Wand2,
  Wind,
  Zap,
} from "lucide-react";
import { Chant, TypingFont, TypingScopeMode, TypingSubMode } from "@/types/chant";
import { useApp } from "@/context/AppContext";
import { VirtualKeyboard } from "@/components/VirtualKeyboard";
import { DharmaBiteCard } from "@/components/DharmaBiteCard";
import { toThaiDigits } from "@/lib/thai-digits";
import { getChantCheckpoints } from "@/lib/chant-checkpoints";
import { getTypingFontClass, TYPING_FONT_OPTIONS } from "@/lib/typing-fonts";
import { playTempleBell } from "@/lib/temple-bell";
import {
  clearTypingDraft,
  loadTypingDraft,
  saveTypingDraft,
} from "@/lib/storage";

interface TypingStudioProps {
  chant: Chant;
}

interface GraphemeCluster {
  text: string;
  startIdx: number;
}

interface WordToken {
  word: string;
  startIdx: number;
  clusters: GraphemeCluster[];
}

const THAI_GRAPHEME_SEGMENTER =
  typeof Intl !== "undefined" && typeof Intl.Segmenter === "function"
    ? new Intl.Segmenter("th", { granularity: "grapheme" })
    : null;

function segmentWordToClusters(
  word: string,
  wordStartIdx: number
): GraphemeCluster[] {
  if (!word) return [];
  if (THAI_GRAPHEME_SEGMENTER) {
    const out: GraphemeCluster[] = [];
    let offset = 0;
    for (const seg of THAI_GRAPHEME_SEGMENTER.segment(word)) {
      out.push({
        text: seg.segment,
        startIdx: wordStartIdx + offset,
      });
      offset += seg.segment.length;
    }
    return out;
  }

  // Fallback: group Thai combining marks with preceding base character
  const COMBINING_RE = /[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]/;
  const out: GraphemeCluster[] = [];
  let i = 0;
  while (i < word.length) {
    const start = i;
    i += 1;
    while (i < word.length && COMBINING_RE.test(word[i])) {
      i += 1;
    }
    out.push({
      text: word.slice(start, i),
      startIdx: wordStartIdx + start,
    });
  }
  return out;
}

function formatMismatchChar(ch: string): string {
  if (!ch) return "(ว่าง)";
  if (ch === " ") return "Space";
  return ch;
}

function findFirstMismatch(
  typed: string,
  targetText: string
): { index: number; expected: string; actual: string } | null {
  const compareLen = Math.min(typed.length, targetText.length);
  for (let i = 0; i < compareLen; i++) {
    if (typed[i] !== targetText[i]) {
      return {
        index: i,
        expected: targetText[i],
        actual: typed[i],
      };
    }
  }
  if (typed.length > targetText.length) {
    return {
      index: targetText.length,
      expected: "(จบบรรทัด)",
      actual: typed.slice(targetText.length),
    };
  }
  return null;
}

export function TypingStudio({ chant }: TypingStudioProps) {
  const { settings, updateSettings, recordPractice, isItemEquipped, mounted, resolvedTheme } =
    useApp();
  const hasWisdomHint = mounted && isItemEquipped("skill-wisdom-hint");
  const hasWordJump = mounted && isItemEquipped("skill-word-jump");
  const hasAuraStreak = mounted && isItemEquipped("skill-aura-streak");
  const hasZenFocus = mounted && isItemEquipped("skill-zen-focus");
  const hasTempleBell = mounted && isItemEquipped("skill-temple-bell");
  const hasGoldenPavilion = mounted && isItemEquipped("theme-golden-pavilion");
  const hasLotusPond = mounted && isItemEquipped("theme-lotus-pond");
  const [subMode, setSubMode] = useState<TypingSubMode>("relax");
  const [scopeMode, setScopeMode] = useState<TypingScopeMode>("full");
  const [pickerStyle, setPickerStyle] = useState<"chip" | "row">("row");

  const checkpoints = useMemo(() => getChantCheckpoints(chant), [chant]);
  const [selectedCheckpointIdx, setSelectedCheckpointIdx] = useState(0);

  const draftKey = `${chant.slug}::${settings.scriptMode}::${scopeMode}::${selectedCheckpointIdx}`;

  const [lineIndex, setLineIndex] = useState(0);
  const [typed, setTyped] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [peekBlind, setPeekBlind] = useState(false);

  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [totalKeystrokes, setTotalKeystrokes] = useState(0);
  const [correctKeystrokes, setCorrectKeystrokes] = useState(0);
  const [comboStreak, setComboStreak] = useState(0);
  const [mistypedChars, setMistypedChars] = useState<Record<string, number>>({});
  const [completed, setCompleted] = useState(false);

  const [lineSavedNotice, setLineSavedNotice] = useState<string | null>(null);
  const [restoredFromDraft, setRestoredFromDraft] = useState(false);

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

  // Restore saved line draft when mounting or switching scope/checkpoint/script
  useEffect(() => {
    const timer = setTimeout(() => {
      const draft = loadTypingDraft(draftKey);
      if (draft && draft.lineIndex > 0 && draft.lineIndex < activeLines.length) {
        setLineIndex(draft.lineIndex);
        setElapsedSeconds(draft.elapsedSeconds ?? 0);
        setTotalKeystrokes(draft.totalKeystrokes ?? 0);
        setCorrectKeystrokes(draft.correctKeystrokes ?? 0);
        setMistypedChars(draft.mistypedChars ?? {});
        setRestoredFromDraft(true);
      } else {
        setRestoredFromDraft(false);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [draftKey, activeLines.length]);

  const currentLine = activeLines[lineIndex] ?? activeLines[0];

  const targetText = useMemo(() => {
    if (!currentLine) return "";
    const raw =
      settings.scriptMode === "pali" ? currentLine.pali : currentLine.thai;
    return raw.trim().replace(/\s+/g, " ");
  }, [currentLine, settings.scriptMode]);

  const wordTokens = useMemo<WordToken[]>(() => {
    if (!targetText || !currentLine) return [];
    const rawWords = targetText.split(" ");
    const tokens: WordToken[] = [];
    let cursor = 0;
    rawWords.forEach((word) => {
      const clusters = segmentWordToClusters(word, cursor);
      tokens.push({ word, startIdx: cursor, clusters });
      cursor += word.length + 1;
    });
    return tokens;
  }, [targetText, currentLine]);

  const totalCharsAllLines = useMemo(() => {
    return activeLines.reduce((acc, l) => {
      const txt = (settings.scriptMode === "pali" ? l.pali : l.thai)
        .trim()
        .replace(/\s+/g, " ");
      return acc + txt.length;
    }, 0);
  }, [activeLines, settings.scriptMode]);

  const charsBeforeCurrentLine = useMemo(() => {
    return activeLines.slice(0, lineIndex).reduce((acc, l) => {
      const txt = (settings.scriptMode === "pali" ? l.pali : l.thai)
        .trim()
        .replace(/\s+/g, " ");
      return acc + txt.length;
    }, 0);
  }, [activeLines, lineIndex, settings.scriptMode]);

  const focusInputSafely = useCallback(() => {
    inputRef.current?.focus({ preventScroll: true });
  }, []);

  const showLineSavedFeedback = useCallback((msg: string) => {
    setLineSavedNotice(msg);
  }, []);

  useEffect(() => {
    if (!lineSavedNotice) return;
    const t = setTimeout(() => setLineSavedNotice(null), 2800);
    return () => clearTimeout(t);
  }, [lineSavedNotice]);

  const handleRestart = useCallback(() => {
    clearTypingDraft(draftKey);
    setLineIndex(0);
    setTyped("");
    setStartTime(null);
    setElapsedSeconds(0);
    setTotalKeystrokes(0);
    setCorrectKeystrokes(0);
    setComboStreak(0);
    setMistypedChars({});
    setCompleted(false);
    setPeekBlind(false);
    setRestoredFromDraft(false);
    setLineSavedNotice(null);
    setTimeout(() => focusInputSafely(), 50);
  }, [draftKey, focusInputSafely]);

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

  // Detect exact first error position so user never guesses why a line won't complete
  const firstMismatch = findFirstMismatch(typed, targetText);

  const finishAndSavePractice = useCallback(
    (finalCorrect: number, finalTotal: number, finalElapsed: number) => {
      const finalAcc =
        finalTotal === 0
          ? 100
          : Math.max(
              0,
              Math.min(100, Math.round((finalCorrect / finalTotal) * 100))
            );
      const finalWpm = Math.round((finalCorrect / 5 / finalElapsed) * 60);

      clearTypingDraft(draftKey);
      setElapsedSeconds(finalElapsed);
      setCompleted(true);
      setRestoredFromDraft(false);

      if (hasTempleBell) {
        playTempleBell("complete");
      }

      recordPractice({
        slug: chant.slug,
        mode: "typing",
        wpm: finalWpm,
        accuracy: finalAcc,
      });
    },
    [chant.slug, draftKey, hasTempleBell, recordPractice]
  );

  const applyTypedValue = (nextVal: string) => {
    if (completed) return;

    if (!startTime && nextVal.length > 0) {
      setStartTime(Date.now());
    }

    let deltaTotal = 0;
    let deltaCorrect = 0;
    const deltaMistypes: Record<string, number> = {};
    let hadMistype = false;

    // Evaluate ALL newly entered characters (handles IME multi-char commits cleanly)
    if (nextVal.length > typed.length) {
      for (let i = typed.length; i < nextVal.length; i++) {
        const typedChar = nextVal[i];
        const expectedChar = targetText[i];
        deltaTotal += 1;
        if (typedChar === expectedChar) {
          deltaCorrect += 1;
        } else {
          hadMistype = true;
          if (expectedChar) {
            deltaMistypes[expectedChar] = (deltaMistypes[expectedChar] ?? 0) + 1;
          }
        }
      }
      setTotalKeystrokes((prev) => prev + deltaTotal);
      setCorrectKeystrokes((prev) => prev + deltaCorrect);
      if (hadMistype) {
        setComboStreak(0);
      } else if (deltaCorrect > 0) {
        setComboStreak((prev) => prev + deltaCorrect);
      }
      if (Object.keys(deltaMistypes).length > 0) {
        setMistypedChars((prev) => {
          const next = { ...prev };
          for (const [ch, cnt] of Object.entries(deltaMistypes)) {
            next[ch] = (next[ch] ?? 0) + cnt;
          }
          return next;
        });
      }
    }

    // Strict line match (codepoint-by-codepoint including all vowels and tone marks)
    if (nextVal === targetText) {
      const nextTotal = totalKeystrokes + deltaTotal;
      const nextCorrect = correctKeystrokes + deltaCorrect;
      const currentElapsed = startTime
        ? Math.max(1, Math.floor((Date.now() - startTime) / 1000))
        : Math.max(1, elapsedSeconds);

      if (lineIndex < activeLines.length - 1) {
        if (hasTempleBell) {
          playTempleBell("line");
        }
        const nextIdx = lineIndex + 1;
        saveTypingDraft(draftKey, {
          lineIndex: nextIdx,
          elapsedSeconds: currentElapsed,
          totalKeystrokes: nextTotal,
          correctKeystrokes: nextCorrect,
          mistypedChars,
          updatedAt: new Date().toISOString(),
        });
        setLineIndex(nextIdx);
        setTyped("");
        setRestoredFromDraft(false);
        showLineSavedFeedback(
          `✓ พิมพ์จบบรรทัดที่ ${toThaiDigits(lineIndex + 1)}/${toThaiDigits(
            activeLines.length
          )} แล้ว — บันทึกความคืบหน้าอัตโนมัติ`
        );
      } else {
        setTyped(nextVal);
        finishAndSavePractice(nextCorrect, nextTotal, currentElapsed);
      }
      return;
    }

    if (nextVal.length <= targetText.length + 8) {
      setTyped(nextVal);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    applyTypedValue(e.target.value);
  };

  const handleWisdomHint = () => {
    if (!hasWisdomHint || completed) return;
    // Fix first mismatched char if one exists, otherwise append the next expected char
    let mismatchIdx = -1;
    for (let i = 0; i < typed.length; i++) {
      if (typed[i] !== targetText[i]) {
        mismatchIdx = i;
        break;
      }
    }
    if (mismatchIdx >= 0) {
      const repaired = targetText.slice(0, mismatchIdx + 1);
      applyTypedValue(repaired);
    } else if (typed.length < targetText.length) {
      applyTypedValue(targetText.slice(0, typed.length + 1));
    }
    setTimeout(() => focusInputSafely(), 20);
  };

  const handleWordJump = () => {
    if (!hasWordJump || completed) return;
    let startIdx = typed.length;
    for (let i = 0; i < typed.length; i++) {
      if (typed[i] !== targetText[i]) {
        startIdx = i;
        break;
      }
    }
    let cursor = startIdx;
    while (cursor < targetText.length && targetText[cursor] === " ") {
      cursor += 1;
    }
    while (cursor < targetText.length && targetText[cursor] !== " ") {
      cursor += 1;
    }
    if (cursor < targetText.length && targetText[cursor] === " ") {
      cursor += 1;
    }
    if (cursor > startIdx || startIdx < typed.length) {
      applyTypedValue(targetText.slice(0, cursor));
    }
    setTimeout(() => focusInputSafely(), 20);
  };

  const nextChar = targetText[typed.length] ?? "";
  const typingFontClass = getTypingFontClass(settings.typingFont);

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

  const showSentenceTranslation = settings.showTranslation;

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

        {/* Concise Section / Checkpoint Picker */}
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
              <div className="max-h-52 space-y-1.5 overflow-y-auto pr-0.5">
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
                        setTimeout(() => focusInputSafely(), 30);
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
                        setTimeout(() => focusInputSafely(), 30);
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
          <div className="flex flex-wrap items-center gap-4 text-xs">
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
                  focusInputSafely();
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

            <div className="relative inline-flex items-center">
              <Type className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-text-muted" />
              <select
                aria-label="เลือกฟอนต์ในกล่องฝึกพิมพ์"
                title="ฟอนต์ในกล่องฝึกพิมพ์"
                value={settings.typingFont}
                onChange={(e) => {
                  updateSettings({ typingFont: e.target.value as TypingFont });
                  setTimeout(() => focusInputSafely(), 30);
                }}
                className="btn-tactile-secondary appearance-none py-1.5 pr-7 pl-7 text-xs focus:border-gold-accent focus:outline-none"
              >
                {TYPING_FONT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.shortLabel}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-text-muted" />
            </div>

            {hasWisdomHint && (
              <button
                type="button"
                onClick={handleWisdomHint}
                title="สกิลปัญญาญาณเปิดทาง — เติมอักษรที่ถูกต้องถัดไปให้ ๑ ตัว"
                className="btn-tactile-secondary btn-tactile-active px-3 py-1.5 text-xs"
              >
                <Wand2 className="h-3.5 w-3.5" />
                ช่วยพิมพ์ ๑ ตัว
              </button>
            )}

            {hasWordJump && (
              <button
                type="button"
                onClick={handleWordJump}
                title="สกิลก้าวกระโดดธรรม — เติมคำถัดไปจนจบวรรคให้ครบ"
                className="btn-tactile-secondary btn-tactile-active px-3 py-1.5 text-xs"
              >
                <Zap className="h-3.5 w-3.5" />
                เติมคำนี้ให้ครบ
              </button>
            )}

            <button
              type="button"
              onClick={() => updateSettings({ showKeyboard: !settings.showKeyboard })}
              className={`btn-tactile-secondary hidden px-3 py-1.5 text-xs md:inline-flex ${
                settings.showKeyboard ? "btn-tactile-active" : ""
              }`}
            >
              <Keyboard className="h-3.5 w-3.5" />
              แป้นพิมพ์
            </button>

            {lineIndex > 0 && (
              <button
                type="button"
                onClick={() =>
                  finishAndSavePractice(
                    correctKeystrokes,
                    totalKeystrokes,
                    Math.max(1, elapsedSeconds)
                  )
                }
                title="บันทึกผลของบรรทัดที่พิมพ์จบแล้วตอนนี้"
                className="btn-tactile-primary px-3 py-1.5 text-xs"
              >
                <Save className="h-3.5 w-3.5" />
                บันทึกผลที่พิมพ์แล้ว
              </button>
            )}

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

      {/* Auto-save / Line-complete / Draft-restore Notification Bar */}
      {(lineSavedNotice || restoredFromDraft) && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-status-correct/40 bg-status-correct/10 px-4 py-2.5 text-xs font-bold text-status-correct"
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>
              {lineSavedNotice ??
                `กู้คืนความคืบหน้าที่พิมพ์ไว้แล้ว (ต่อจากบรรทัดที่ ${toThaiDigits(
                  lineIndex + 1
                )}/${toThaiDigits(activeLines.length)})`}
            </span>
          </span>
        </div>
      )}

      {hasAuraStreak && comboStreak >= 2 && (
        <div className="flex items-center justify-end">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/50 bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-700 dark:text-amber-300">
            <Flame className="h-3.5 w-3.5 text-amber-500" />
            คอมโบต่อเนื่อง {toThaiDigits(comboStreak)} ตัวอักษร
          </span>
        </div>
      )}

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
        className={`card-surface relative cursor-text p-4 sm:p-9 transition-all ${
          hasGoldenPavilion
            ? isFocused
              ? "border-2 border-gold-accent bg-gradient-to-br from-bg-surface via-bg-surface to-gold-soft/55 ring-2 ring-gold-accent/25 shadow-lg"
              : "border-2 border-gold-accent/65 bg-gradient-to-br from-bg-surface via-bg-surface to-gold-soft/45 shadow-md"
            : hasLotusPond
              ? isFocused
                ? "border-2 border-emerald-500 bg-gradient-to-br from-bg-surface via-bg-surface to-emerald-500/15 ring-2 ring-emerald-500/25 shadow-lg"
                : "border-2 border-emerald-500/60 bg-gradient-to-br from-bg-surface via-bg-surface to-emerald-500/10 shadow-md"
              : isFocused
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

        {/* Word-by-word grapheme-cluster typing flow */}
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
                  {tok.clusters.map((cluster, cIdx) => {
                    const cStart = cluster.startIdx;
                    const cLen = cluster.text.length;
                    const cEnd = cStart + cLen;

                    const isUntouched = typed.length <= cStart;
                    const isCompletedRange = typed.length >= cEnd;
                    const isCurrentCluster = typed.length >= cStart && typed.length < cEnd;

                    const typedSlice = isUntouched
                      ? ""
                      : typed.slice(cStart, Math.min(typed.length, cEnd));
                    const expectedPrefix = cluster.text.slice(0, typedSlice.length);

                    // Strict check: ALL code points including tone marks (่ ้ ๊ ๋) & vowels MUST match.
                    // An in-progress cluster (e.g. typed "นี" for "นี้") NEVER turns green until tone mark matches too.
                    const isPrefixValid = typedSlice === expectedPrefix;
                    const isExactMatch = isCompletedRange && typedSlice === cluster.text;
                    const isClusterWrong = !isUntouched && !isPrefixValid;

                    const isHiddenInBlind =
                      subMode === "blind" && !peekBlind && !isCompletedRange;

                    return (
                      <span
                        key={cIdx}
                        className={`relative inline-block ${
                          isExactMatch
                            ? "text-status-correct"
                            : isClusterWrong
                              ? "rounded-xs bg-status-error-bg text-status-error underline decoration-status-error decoration-2"
                              : isCurrentCluster
                                ? hasZenFocus
                                  ? "rounded-md bg-gold-soft px-0.5 text-text-primary ring-2 ring-gold-accent/60"
                                  : "rounded-xs bg-bg-highlight text-text-primary"
                                : "text-text-muted/70"
                        }`}
                      >
                        {isCurrentCluster && (
                          <span
                            aria-hidden="true"
                            className="animate-zen-cursor absolute -bottom-0.5 left-0 right-0 h-0.5"
                            style={{ backgroundColor: dayAccent ?? "var(--gold-accent)" }}
                          />
                        )}
                        {isHiddenInBlind ? "•" : cluster.text}
                      </span>
                    );
                  })}

                  {hasSpaceAfter && (
                    <span
                      className={`relative inline-block w-2 ${
                        isSpaceWrong
                          ? "rounded-xs bg-status-error-bg underline decoration-status-error"
                          : ""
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
              </div>
            );
          })}

          {/* Show any trailing extra characters typed beyond end of line */}
          {typed.length > targetText.length && (
            <span
              className={`${typingFontClass} ${fontSizeClass} rounded-md bg-status-error-bg px-1.5 text-status-error underline decoration-status-error`}
            >
              +{typed.slice(targetText.length)}
            </span>
          )}
        </div>

        {/* Clear Real-Time Error Guard Banner (never silent on missing tone marks or end-of-line typos) */}
        {firstMismatch && (
          <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-status-error/40 bg-status-error-bg px-3.5 py-2.5 text-xs font-bold text-status-error">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span className="text-balance-thai">
              {typed.length >= targetText.length
                ? "พิมพ์ครบความยาวบรรทัดแล้ว แต่ยังมีจุดไม่ตรง จึงยังไม่บันทึกจบบรรทัด — "
                : "พบจุดไม่ตรง (รวมสระ/วรรณยุกต์): "}
              ต้องพิมพ์ “{formatMismatchChar(firstMismatch.expected)}” แต่ระบบได้รับ “
              {formatMismatchChar(firstMismatch.actual)}” (กด Backspace เพื่อแก้ไข)
            </span>
          </div>
        )}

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
