"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarCheck2,
  CheckCircle2,
  CircleDot,
  HelpCircle,
  Puzzle,
  ShoppingBag,
  Sparkles,
  Sun,
  XCircle,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { getTodayDateString } from "@/lib/storage";
import { getDailyQuizQuestions } from "@/data/daily-quiz";
import { BUDDHIST_PROVERBS } from "@/data/proverbs";
import { toThaiDigits } from "@/lib/thai-digits";
import { playTempleBell } from "@/lib/temple-bell";

const DAILY_BLESSINGS = [
  "ขอความสุขสงบ สติปัญญา และสิริมงคลจงสถิตอยู่กับคุณตลอดทั้งวัน",
  "จิตที่ฝึกดีแล้ว ย่อมนำสุขมาให้ — ขอให้วันนี้เป็นวันที่ใจโปร่งสบาย",
  "ความเพียรเพียงวันละเล็กน้อย คือเหตุแห่งความมั่นคงในธรรมสืบไป",
  "ขอให้ทุกย่างก้าวในวันนี้เปี่ยมด้วยเมตตา สติ และความไม่ประมาท",
];

function buildDailyProverbs(dateStr: string) {
  let seed = 17;
  for (let i = 0; i < dateStr.length; i++) {
    seed = (seed * 33 + dateStr.charCodeAt(i)) >>> 0;
  }
  const chosen = [];
  const used = new Set<number>();
  let i = 0;
  while (chosen.length < 4 && i < BUDDHIST_PROVERBS.length * 2) {
    const idx = (seed + i * 11) % BUDDHIST_PROVERBS.length;
    if (!used.has(idx)) {
      used.add(idx);
      chosen.push(BUDDHIST_PROVERBS[idx]);
    }
    i += 1;
  }
  return chosen;
}

export default function ActivitiesPage() {
  const {
    progress,
    wallet,
    isItemEquipped,
    claimDailyCheckIn,
    submitQuizAnswer,
    claimProverbMatchReward,
    claimMalaReward,
    mounted,
  } = useApp();

  const [today, setToday] = useState("2026-01-01");

  useEffect(() => {
    const t = setTimeout(() => {
      setToday(getTodayDateString());
    }, 0);
    return () => clearTimeout(t);
  }, []);

  const daily =
    progress.dailyActivity?.date === today ? progress.dailyActivity : undefined;

  const [selectedAnswers, setSelectedAnswers] = useState<
    Record<string, number>
  >({});
  const [rewardBanner, setRewardBanner] = useState<string | null>(null);

  // Proverb matching mini-game state
  const dailyProverbs = useMemo(() => buildDailyProverbs(today), [today]);
  const shuffledMeanings = useMemo(() => {
    const arr = dailyProverbs.map((p) => ({ id: p.id, meaning: p.meaning }));
    // Deterministic shuffle so SSR/client render matches cleanly
    return [arr[2], arr[0], arr[3], arr[1]].filter(Boolean);
  }, [dailyProverbs]);

  const [pickedPaliId, setPickedPaliId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongFlash, setWrongFlash] = useState<string | null>(null);

  // Mala bead counter state (10 mindful taps)
  const [malaCount, setMalaCount] = useState(0);

  const quizQuestions = useMemo(() => getDailyQuizQuestions(today), [today]);
  const answeredIds = useMemo(
    () => new Set(daily?.quizAnsweredIds ?? []),
    [daily?.quizAnsweredIds]
  );

  const showReward = (msg: string) => {
    setRewardBanner(msg);
    setTimeout(() => setRewardBanner(null), 3500);
  };

  const handleCheckIn = () => {
    const pts = claimDailyCheckIn();
    if (pts > 0) {
      if (isItemEquipped("skill-temple-bell")) playTempleBell("complete");
      showReward(`เช็กอินรับพรประจำวันสำเร็จ +${toThaiDigits(pts)} แต้มสติ!`);
    }
  };

  const handleAnswerQuiz = (
    questionId: string,
    choiceIdx: number,
    correctIndex: number
  ) => {
    if (answeredIds.has(questionId)) return;
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: choiceIdx }));
    const isCorrect = choiceIdx === correctIndex;
    const pts = submitQuizAnswer(
      questionId,
      isCorrect,
      quizQuestions.length
    );
    if (isCorrect && isItemEquipped("skill-temple-bell")) {
      playTempleBell("line");
    }
    if (pts > 0) {
      showReward(
        isCorrect
          ? `ตอบถูกต้อง! ได้รับ +${toThaiDigits(pts)} แต้มสติ`
          : `ตอบครบประจำวัน! ได้รับโบนัสความเพียร +${toThaiDigits(pts)} แต้มสติ`
      );
    }
  };

  const handlePickMeaning = (meaningId: string) => {
    if (daily?.proverbMatchDone || matchedIds.includes(meaningId)) return;
    if (!pickedPaliId) return;

    if (pickedPaliId === meaningId) {
      const nextMatched = [...matchedIds, meaningId];
      setMatchedIds(nextMatched);
      setPickedPaliId(null);
      if (isItemEquipped("skill-temple-bell")) playTempleBell("bead");

      if (nextMatched.length >= dailyProverbs.length) {
        const pts = claimProverbMatchReward();
        if (pts > 0) {
          if (isItemEquipped("skill-temple-bell")) playTempleBell("complete");
          showReward(
            `จับคู่พุทธสุภาษิตครบทั้ง ๔ คู่! รับ +${toThaiDigits(pts)} แต้มสติ`
          );
        }
      }
    } else {
      setWrongFlash(meaningId);
      setTimeout(() => setWrongFlash(null), 600);
    }
  };

  const handleMalaTap = () => {
    if (daily?.malaDone) return;
    const next = Math.min(10, malaCount + 1);
    setMalaCount(next);
    playTempleBell(next === 10 ? "complete" : "bead");
    if (next === 10) {
      const pts = claimMalaReward();
      if (pts > 0) {
        showReward(`ภาวนาลูกประคำครบ ๑๐ จบแล้ว! รับ +${toThaiDigits(pts)} แต้มสติ`);
      }
    }
  };

  const checkInDone = Boolean(mounted && daily?.checkInDone);
  const quizAllDone = mounted && answeredIds.size >= quizQuestions.length;
  const proverbMatchDone = Boolean(mounted && daily?.proverbMatchDone);
  const malaDone = Boolean(mounted && daily?.malaDone);

  const completedActivitiesToday =
    (checkInDone ? 1 : 0) +
    (quizAllDone ? 1 : 0) +
    (proverbMatchDone ? 1 : 0) +
    (malaDone ? 1 : 0);

  const blessingIdx =
    today.split("").reduce((s, ch) => s + ch.charCodeAt(0), 0) %
    DAILY_BLESSINGS.length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-gold-accent/35 bg-gold-soft px-3 py-1 text-xs font-bold text-gold-accent">
            <Sparkles className="h-3.5 w-3.5" />
            <span>กิจกรรมเก็บแต้มสติ • รีเซ็ตใหม่ทุกวัน</span>
          </div>
          <h1 className="text-balance-thai text-2xl font-bold text-text-primary sm:text-3xl">
            ตอบคำถามประจำวัน & กิจกรรมเก็บแต้มสติ
          </h1>
          <p className="text-balance-thai max-w-2xl text-sm leading-relaxed text-text-secondary">
            ร่วมสนุกตอบคำถามธรรมะ จับคู่พุทธสุภาษิต ภาวนาลูกประคำทอง และเช็กอินรายวันเพื่อสะสม{" "}
            <strong className="text-gold-accent">แต้มสติสูงสุด +๘๕ แต้ม/วัน</strong>{" "}
            นำไปแลกสกิลและของรางวัลในร้านค้าธรรมะ
          </p>
        </div>

        <Link
          href="/shop"
          className="btn-tactile-primary px-4 py-2.5 text-xs sm:text-sm"
        >
          <ShoppingBag className="h-4 w-4" />
          ร้านค้าธรรมะ ({toThaiDigits(mounted ? wallet.availablePoints : 0)} แต้ม)
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Daily Progress Strip */}
      <section className="card-surface flex flex-wrap items-center justify-between gap-4 border-gold-accent/35 bg-gold-soft/45 p-4 sm:p-5">
        <div className="space-y-1">
          <div className="text-xs font-bold text-text-muted">
            ภารกิจกิจกรรมวันนี้สำเร็จแล้ว
          </div>
          <div className="font-label text-2xl font-bold text-gold-accent">
            {toThaiDigits(completedActivitiesToday)} / ๔ กิจกรรม
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span
            className={`rounded-full px-3 py-1 font-bold ${
              checkInDone
                ? "bg-status-correct/15 text-status-correct"
                : "bg-bg-surface text-text-muted"
            }`}
          >
            เช็กอิน (+๑๐)
          </span>
          <span
            className={`rounded-full px-3 py-1 font-bold ${
              quizAllDone
                ? "bg-status-correct/15 text-status-correct"
                : "bg-bg-surface text-text-muted"
            }`}
          >
            คำถามประจำวัน (+๔๐)
          </span>
          <span
            className={`rounded-full px-3 py-1 font-bold ${
              proverbMatchDone
                ? "bg-status-correct/15 text-status-correct"
                : "bg-bg-surface text-text-muted"
            }`}
          >
            จับคู่สุภาษิต (+๒๐)
          </span>
          <span
            className={`rounded-full px-3 py-1 font-bold ${
              malaDone
                ? "bg-status-correct/15 text-status-correct"
                : "bg-bg-surface text-text-muted"
            }`}
          >
            ประคำ ๑๐ จบ (+๑๕)
          </span>
        </div>
      </section>

      {rewardBanner && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-status-correct/50 bg-status-correct/15 px-4 py-3 text-sm font-bold text-status-correct"
        >
          <Sparkles className="h-4 w-4 shrink-0" />
          <span>{rewardBanner}</span>
        </div>
      )}

      {/* Activity 1: Daily Blessing Check-in */}
      <section className="card-surface p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-gold-accent">
              <Sun className="h-4 w-4" />
              <span>กิจกรรมที่ ๑ • ลงชื่อรับพรประจำวัน (+๑๐ แต้มสติ)</span>
            </div>
            <h2 className="text-lg font-bold text-text-primary">
              เริ่มต้นวันใหม่ด้วยใจอันเป็นกุศล
            </h2>
            <p className="text-balance-thai text-xs leading-relaxed text-text-secondary sm:text-sm">
              “{DAILY_BLESSINGS[blessingIdx]}”
            </p>
          </div>

          <button
            type="button"
            disabled={checkInDone}
            onClick={handleCheckIn}
            className={`shrink-0 px-5 py-3 text-xs sm:text-sm ${
              checkInDone
                ? "btn-tactile-secondary cursor-default text-status-correct"
                : "btn-tactile-primary"
            }`}
          >
            {checkInDone ? (
              <>
                <CheckCircle2 className="h-4 w-4" />
                รับพรวันนี้แล้ว (+๑๐ แต้ม)
              </>
            ) : (
              <>
                <CalendarCheck2 className="h-4 w-4" />
                ลงชื่อรับพรประจำวัน (+๑๐)
              </>
            )}
          </button>
        </div>
      </section>

      {/* Activity 2: Daily Dharma Quiz */}
      <section className="card-surface space-y-5 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-hairline pb-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-gold-accent">
              <HelpCircle className="h-4 w-4" />
              <span>กิจกรรมที่ ๒ • ตอบคำถามธรรมะประจำวัน (สูงสุด +๔๐ แต้มสติ)</span>
            </div>
            <h2 className="mt-1 text-lg font-bold text-text-primary">
              คำถามวันนี้ ๓ ข้อ (ข้อละ +๑๐ แต้ม • ครบ ๓ ข้อรับโบนัส +๑๐ แต้ม)
            </h2>
          </div>
          <span className="rounded-full bg-gold-soft px-3 py-1 font-label text-xs text-gold-accent">
            ตอบแล้ว {toThaiDigits(mounted ? answeredIds.size : 0)}/๓ ข้อ
          </span>
        </div>

        <div className="space-y-5">
          {quizQuestions.map((q, idx) => {
            const isAnswered = mounted && answeredIds.has(q.id);
            const chosenIdx = selectedAnswers[q.id];

            return (
              <div
                key={q.id}
                className="rounded-2xl border border-border-hairline bg-bg-primary/70 p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-label text-gold-accent">
                    ข้อที่ {toThaiDigits(idx + 1)} • {q.topic}
                  </span>
                  {isAnswered && (
                    <span className="inline-flex items-center gap-1 font-bold text-status-correct">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      บันทึกคำตอบแล้ว
                    </span>
                  )}
                </div>

                <h3 className="text-balance-thai mt-2 text-base font-bold text-text-primary">
                  {q.question}
                </h3>

                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {q.choices.map((choice, cIdx) => {
                    const isCorrectChoice = cIdx === q.correctIndex;
                    const isUserPick = chosenIdx === cIdx;

                    let btnClass = "btn-tactile-secondary justify-start text-left";
                    if (isAnswered) {
                      if (isCorrectChoice) {
                        btnClass =
                          "btn-tactile-secondary justify-start text-left border-status-correct bg-status-correct/15 text-status-correct";
                      } else if (isUserPick) {
                        btnClass =
                          "btn-tactile-secondary justify-start text-left border-status-error bg-status-error-bg text-status-error";
                      }
                    }

                    return (
                      <button
                        key={cIdx}
                        type="button"
                        disabled={isAnswered}
                        onClick={() =>
                          handleAnswerQuiz(q.id, cIdx, q.correctIndex)
                        }
                        className={`${btnClass} px-3.5 py-2.5 text-xs sm:text-sm`}
                      >
                        <span className="mr-1.5 font-label">
                          {["ก.", "ข.", "ค.", "ง."][cIdx]}
                        </span>
                        <span className="flex-1">{choice}</span>
                        {isAnswered && isCorrectChoice && (
                          <CheckCircle2 className="h-4 w-4 shrink-0" />
                        )}
                        {isAnswered && isUserPick && !isCorrectChoice && (
                          <XCircle className="h-4 w-4 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {isAnswered && (
                  <div className="mt-3 rounded-xl border border-gold-accent/30 bg-bg-surface px-3.5 py-2.5 text-xs leading-relaxed text-text-secondary">
                    <strong className="text-gold-accent">เฉลย: </strong>
                    {q.explanation}
                    <div className="mt-1 text-[11px] text-text-muted">
                      อ้างอิง: {q.reference}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Activity 3 & 4 Grid */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Activity 3: Proverb Match */}
        <section className="card-surface flex flex-col justify-between space-y-4 p-5 sm:p-6">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-gold-accent">
              <Puzzle className="h-4 w-4" />
              <span>กิจกรรมที่ ๓ • จับคู่พุทธสุภาษิต (+๒๐ แต้มสติ)</span>
            </div>
            <h2 className="text-lg font-bold text-text-primary">
              แตะพุทธสุภาษิตบาลี แล้วแตะคำแปลไทยให้ตรงกัน
            </h2>
          </div>

          {proverbMatchDone ? (
            <div className="rounded-2xl border border-status-correct/40 bg-status-correct/10 p-5 text-center">
              <CheckCircle2 className="mx-auto h-8 w-8 text-status-correct" />
              <div className="mt-2 text-base font-bold text-status-correct">
                จับคู่พุทธสุภาษิตวันนี้ครบสมบูรณ์แล้ว (+๒๐ แต้มสติ)
              </div>
              <Link
                href="/proverbs"
                className="btn-tactile-secondary mt-3 inline-flex px-4 py-2 text-xs"
              >
                <BookOpen className="h-3.5 w-3.5 text-gold-accent" />
                อ่านพุทธสุภาษิตทั้ง ๖๐ บท
              </Link>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <div className="text-xs font-bold text-text-muted">
                  ๑) เลือกสุภาษิตบาลี
                </div>
                {dailyProverbs.map((p) => {
                  const matched = matchedIds.includes(p.id);
                  const picked = pickedPaliId === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      disabled={matched}
                      onClick={() => setPickedPaliId(p.id)}
                      className={`btn-tactile-secondary w-full justify-start px-3 py-2 text-left text-xs ${
                        matched
                          ? "border-status-correct/50 bg-status-correct/15 text-status-correct opacity-75"
                          : picked
                            ? "btn-tactile-active"
                            : ""
                      }`}
                    >
                      {p.pali}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2">
                <div className="text-xs font-bold text-text-muted">
                  ๒) เลือกคำแปลภาษาไทย
                </div>
                {shuffledMeanings.map((m) => {
                  const matched = matchedIds.includes(m.id);
                  const isWrong = wrongFlash === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      disabled={matched || !pickedPaliId}
                      onClick={() => handlePickMeaning(m.id)}
                      className={`btn-tactile-secondary w-full justify-start px-3 py-2 text-left text-xs ${
                        matched
                          ? "border-status-correct/50 bg-status-correct/15 text-status-correct opacity-75"
                          : isWrong
                            ? "border-status-error bg-status-error-bg text-status-error"
                            : !pickedPaliId
                              ? "opacity-75"
                              : ""
                      }`}
                    >
                      {m.meaning}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* Activity 4: Mindful Mala Beads */}
        <section className="card-surface flex flex-col justify-between space-y-4 p-5 sm:p-6">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-gold-accent">
              <CircleDot className="h-4 w-4" />
              <span>กิจกรรมที่ ๔ • ภาวนาลูกประคำทอง ๑๐ จบ (+๑๕ แต้มสติ)</span>
            </div>
            <h2 className="text-lg font-bold text-text-primary">
              กำหนดลมหายใจ “พุท–โธ” แล้วแตะประคำทีละเม็ดอย่างมีสติ
            </h2>
          </div>

          <div className="rounded-2xl border border-border-hairline bg-bg-primary/70 p-4 text-center">
            <div className="flex flex-wrap items-center justify-center gap-2 py-2">
              {Array.from({ length: 10 }).map((_, idx) => {
                const lit = malaDone || idx < malaCount;
                return (
                  <span
                    key={idx}
                    className={`flex h-8 w-8 items-center justify-center rounded-full border font-label text-xs transition-all ${
                      lit
                        ? "scale-105 border-gold-lip bg-gold-accent text-white shadow-xs dark:text-[#141210]"
                        : "border-border-strong bg-bg-surface text-text-muted"
                    }`}
                  >
                    {toThaiDigits(idx + 1)}
                  </span>
                );
              })}
            </div>

            <div className="mt-3 text-xs text-text-secondary">
              {malaDone
                ? "ภาวนาครบ ๑๐ จบประจำวันนี้แล้ว (+๑๕ แต้มสติ)"
                : `ความคืบหน้า: ${toThaiDigits(malaCount)} / ๑๐ เม็ด (${
                    malaCount % 2 === 0 ? "หายใจเข้า: พุท..." : "หายใจออก: โธ..."
                  })`}
            </div>
          </div>

          <button
            type="button"
            disabled={malaDone}
            onClick={handleMalaTap}
            className={`w-full py-3 text-xs sm:text-sm ${
              malaDone
                ? "btn-tactile-secondary cursor-default text-status-correct"
                : "btn-tactile-primary"
            }`}
          >
            {malaDone ? (
              <>
                <CheckCircle2 className="h-4 w-4" />
                ภาวนาครบแล้ววันนี้ (+๑๕ แต้มสติ)
              </>
            ) : (
              <>
                <Award className="h-4 w-4" />
                นับลูกประคำเม็ดที่ {toThaiDigits(malaCount + 1)} / ๑๐
              </>
            )}
          </button>
        </section>
      </div>
    </div>
  );
}
