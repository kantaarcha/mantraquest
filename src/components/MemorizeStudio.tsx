"use client";

import React, { useMemo, useState } from "react";
import { Check, Eye, EyeOff, Layers, RotateCcw } from "lucide-react";
import { Chant } from "@/types/chant";
import { useApp } from "@/context/AppContext";
import { DharmaBiteCard } from "@/components/DharmaBiteCard";
import { WordTranslationBlock } from "@/components/WordTranslationBlock";

interface MemorizeStudioProps {
  chant: Chant;
}

type ClozeLevel = 25 | 50 | 80 | 100;

function shouldHideWord(
  lineIndex: number,
  wordIndex: number,
  level: ClozeLevel
): boolean {
  if (level === 100) return true;
  const hash = ((lineIndex + 1) * 31 + (wordIndex + 1) * 17) % 100;
  return hash < level;
}

export function MemorizeStudio({ chant }: MemorizeStudioProps) {
  const { settings, recordPractice, resolvedTheme } = useApp();
  const [clozeLevel, setClozeLevel] = useState<ClozeLevel>(50);
  const [chunkMode, setChunkMode] = useState<boolean>(true);
  const [chunkIndex, setChunkIndex] = useState<number>(0);
  const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({});
  const [peekAll, setPeekAll] = useState(false);
  const [completed, setCompleted] = useState(false);

  const visibleLines = useMemo(() => {
    if (chunkMode) {
      return [{ line: chant.lines[chunkIndex], originalIndex: chunkIndex }];
    }
    return chant.lines.map((line, idx) => ({ line, originalIndex: idx }));
  }, [chant.lines, chunkMode, chunkIndex]);

  const toggleRevealWord = (key: string) => {
    setRevealedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleRestart = () => {
    setChunkIndex(0);
    setRevealedKeys({});
    setPeekAll(false);
    setCompleted(false);
  };

  const handleNextOrFinish = () => {
    if (chunkMode && chunkIndex < chant.lines.length - 1) {
      setChunkIndex((prev) => prev + 1);
      setRevealedKeys({});
      setPeekAll(false);
    } else {
      setCompleted(true);
      recordPractice({
        slug: chant.slug,
        mode: "memorize",
      });
    }
  };

  if (completed) {
    return (
      <DharmaBiteCard
        chant={chant}
        mode="memorize"
        onRestart={handleRestart}
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border-hairline bg-bg-surface px-4 py-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs font-bold text-text-muted">
            ระดับการปิดคำ:
          </span>
          {([25, 50, 80, 100] as ClozeLevel[]).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => {
                setClozeLevel(lvl);
                setRevealedKeys({});
              }}
              className={`rounded-lg px-2.5 py-1 font-[family-name:var(--font-google-sans)] text-xs font-bold transition-colors ${
                clozeLevel === lvl
                  ? "bg-gold-accent text-white dark:text-[#141210]"
                  : "border border-border-hairline bg-bg-primary text-text-secondary hover:text-text-primary"
              }`}
            >
              {lvl === 100 ? "ปิดหมด" : `${lvl}%`}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setChunkMode((prev) => !prev);
              setChunkIndex(0);
              setRevealedKeys({});
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-colors ${
              chunkMode
                ? "border-gold-accent/40 bg-gold-soft text-gold-accent"
                : "border-border-hairline bg-bg-primary text-text-secondary"
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            {chunkMode ? "ทีละท่อน" : "ทั้งบท"}
          </button>

          <button
            type="button"
            onClick={() => setPeekAll((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border-hairline bg-bg-primary px-2.5 py-1.5 text-xs font-bold text-text-secondary transition-colors hover:border-gold-accent/50 hover:text-text-primary"
          >
            {peekAll ? (
              <EyeOff className="h-3.5 w-3.5" />
            ) : (
              <Eye className="h-3.5 w-3.5" />
            )}
            {peekAll ? "ซ่อนเฉลย" : "แอบดูเฉลย"}
          </button>

          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center gap-1 rounded-lg border border-border-hairline bg-bg-primary px-2.5 py-1.5 text-xs font-bold text-text-secondary transition-colors hover:text-text-primary"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Memorize Canvas */}
      <div className="rounded-2xl border border-border-hairline bg-bg-surface p-6 sm:p-8">
        <div className="mb-4 flex items-center justify-between text-xs text-text-muted">
          <span>คลิกที่ช่องว่างเพื่อเปิดดูคำตอบทีละคำ</span>
          {chunkMode && (
            <span className="font-[family-name:var(--font-google-sans)] font-bold text-gold-accent">
              ท่อนที่ {chunkIndex + 1} / {chant.lines.length}
            </span>
          )}
        </div>

        <div className="space-y-6">
          {visibleLines.map(({ line, originalIndex }) => {
            const text = settings.scriptMode === "pali" ? line.pali : line.thai;
            const words = text.split(" ");
            const dayAccent = line.dayColor
              ? resolvedTheme === "dark"
                ? line.dayColor.darkHex
                : line.dayColor.hex
              : undefined;

            return (
              <div
                key={line.id}
                className="rounded-xl border border-border-hairline bg-bg-primary p-5"
                style={
                  dayAccent
                    ? { borderLeftWidth: "4px", borderLeftColor: dayAccent }
                    : undefined
                }
              >
                {line.section && (
                  <div className="mb-3 text-xs font-bold text-gold-accent">
                    {line.section}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-3 font-[family-name:var(--font-thasadith)] text-xl font-bold leading-relaxed sm:text-2xl">
                  {words.map((word, wIdx) => {
                    const key = `${originalIndex}-${wIdx}`;
                    const hidden = shouldHideWord(
                      originalIndex,
                      wIdx,
                      clozeLevel
                    );
                    const isRevealed = peekAll || revealedKeys[key];

                    if (!hidden) {
                      return (
                        <span key={key} className="text-text-primary">
                          {word}
                        </span>
                      );
                    }

                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => toggleRevealWord(key)}
                        className={`rounded-lg border px-2.5 py-0.5 transition-all ${
                          isRevealed
                            ? "border-gold-accent/40 bg-gold-soft text-gold-accent"
                            : "border-border-strong bg-bg-subtle text-transparent hover:border-gold-accent/60"
                        }`}
                        title={isRevealed ? "คลิกเพื่อซ่อน" : "คลิกเพื่อดูคำตอบ"}
                      >
                        <span className={isRevealed ? "" : "select-none"}>
                          {word}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {settings.showTranslation && (
                  <WordTranslationBlock
                    line={line}
                    mode={settings.translationMode}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Footer Action */}
        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={handleNextOrFinish}
            className="inline-flex items-center gap-2 rounded-xl bg-gold-accent px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-gold-hover dark:text-[#141210]"
          >
            <Check className="h-4 w-4" />
            {chunkMode && chunkIndex < chant.lines.length - 1
              ? "ท่องท่อนนี้ได้แล้ว → ท่อนถัดไป"
              : "ท่องจำจบบทนี้แล้ว"}
          </button>
        </div>
      </div>
    </div>
  );
}
