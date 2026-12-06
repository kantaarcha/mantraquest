"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarCheck2,
  CheckCircle2,
  HelpCircle,
  Puzzle,
  RefreshCw,
  ScrollText,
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
import { MalaRingIcon } from "@/components/SacredOrnaments";

const DAILY_BLESSINGS = [
  "ขอความสุขสงบ สติปัญญา และสิริมงคลจงสถิตอยู่กับคุณตลอดทั้งวัน",
  "จิตที่ฝึกดีแล้ว ย่อมนำสุขมาให้ — ขอให้วันนี้เป็นวันที่ใจโปร่งสบาย",
  "ความเพียรเพียงวันละเล็กน้อย คือเหตุแห่งความมั่นคงในธรรมสืบไป",
  "ขอให้ทุกย่างก้าวในวันนี้เปี่ยมด้วยเมตตา สติ และความไม่ประมาท",
];

function buildDailyProverbs(dateStr: string, roundOffset = 0) {
  let seed = 17 + roundOffset * 47;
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
    relicBonuses,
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
  const [practiceOffset, setPracticeOffset] = useState(0);
  const [isExtraPracticeMode, setIsExtraPracticeMode] = useState(false);

  const dailyProverbs = useMemo(
    () => buildDailyProverbs(today, practiceOffset),
    [today, practiceOffset]
  );
  const shuffledMeanings = useMemo(() => {
    const arr = dailyProverbs.map((p) => ({ id: p.id, meaning: p.meaning }));
    // Deterministic permutation
    const perm = practiceOffset % 2 === 0 ? [2, 0, 3, 1] : [1, 3, 0, 2];
    return perm.map((idx) => arr[idx]).filter(Boolean);
  }, [dailyProverbs, practiceOffset]);

  const [pickedPaliId, setPickedPaliId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongPair, setWrongPair] = useState<{
    paliId: string;
    meaningId: string;
    message: string;
  } | null>(null);
  const [matchFeedback, setMatchFeedback] = useState<{
    type: "correct" | "wrong" | "warn";
    text: string;
  } | null>(null);

  // Mala bead counter state (10 mindful taps)
  const [malaCount, setMalaCount] = useState(0);

  const quizQuestions = useMemo(() => getDailyQuizQuestions(today), [today]);
  const answeredIds = useMemo(
    () => new Set(daily?.quizAnsweredIds ?? []),
    [daily?.quizAnsweredIds]
  );

  const showReward = (msg: string) => {
    setRewardBanner(msg);
    setTimeout(() => setRewardBanner(null), 3800);
  };

  const checkInRewardTotal =
    10 + (mounted ? relicBonuses.dailyCheckInBonusPoints : 0);
  const maxDailyEarnable = 75 + checkInRewardTotal;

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

  const handlePickPali = (paliId: string) => {
    if (matchedIds.includes(paliId)) return;
    setWrongPair(null);
    setMatchFeedback(null);
    setPickedPaliId(paliId === pickedPaliId ? null : paliId);
  };

  const handlePickMeaning = (meaningId: string) => {
    if (matchedIds.includes(meaningId)) return;
    if (!pickedPaliId) {
      setMatchFeedback({
        type: "warn",
        text: "กรุณาแตะเลือกพุทธสุภาษิตบาลี (ฝั่งซ้าย) ก่อน แล้วจึงแตะคำแปลด้านขวาครับ",
      });
      return;
    }

    const pickedProverb = dailyProverbs.find((p) => p.id === pickedPaliId);
    const pickedMeaning = shuffledMeanings.find((m) => m.id === meaningId);

    if (pickedPaliId === meaningId) {
      const nextMatched = [...matchedIds, meaningId];
      setMatchedIds(nextMatched);
      setPickedPaliId(null);
      setWrongPair(null);
      setMatchFeedback({
        type: "correct",
        text: `✓ ถูกต้อง! “${pickedProverb?.pali ?? ""}” แปลว่า “${pickedMeaning?.meaning ?? ""}”`,
      });
      if (isItemEquipped("skill-temple-bell")) playTempleBell("bead");

      if (nextMatched.length >= dailyProverbs.length) {
        if (!daily?.proverbMatchDone) {
          const pts = claimProverbMatchReward();
          if (pts > 0) {
            if (isItemEquipped("skill-temple-bell")) playTempleBell("complete");
            showReward(
              `จับคู่พุทธสุภาษิตครบทั้ง ๔ คู่! รับ +${toThaiDigits(pts)} แต้มสติ`
            );
          }
        } else {
          if (isItemEquipped("skill-temple-bell")) playTempleBell("complete");
        }
      }
    } else {
      const msg = `✗ ยังไม่ตรงกัน! “${pickedProverb?.pali ?? ""}” ไม่ได้แปลว่า “${pickedMeaning?.meaning ?? ""}”`;
      setWrongPair({
        paliId: pickedPaliId,
        meaningId,
        message: msg,
      });
      setMatchFeedback({
        type: "wrong",
        text: msg,
      });
      setTimeout(() => {
        setWrongPair((prev) =>
          prev?.meaningId === meaningId ? null : prev
        );
      }, 1100);
    }
  };

  const handleStartExtraMatchRound = () => {
    setPracticeOffset((o) => o + 1);
    setIsExtraPracticeMode(true);
    setPickedPaliId(null);
    setMatchedIds([]);
    setWrongPair(null);
    setMatchFeedback(null);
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

  const pickedProverbObj = dailyProverbs.find((p) => p.id === pickedPaliId);
  const showMatchBoard =
    !proverbMatchDone ||
    isExtraPracticeMode;
  const extraRoundFinished =
    isExtraPracticeMode && matchedIds.length >= dailyProverbs.length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-balance-thai text-2xl font-bold text-text-primary sm:text-3xl">
            ตอบคำถามประจำวัน & กิจกรรมเก็บแต้มสติ
          </h1>
          <p className="text-balance-thai max-w-2xl text-sm leading-relaxed text-text-secondary">
            ร่วมสนุกตอบคำถามธรรมะ จับคู่พุทธสุภาษิต ภาวนาลูกประคำทอง และเช็กอินรายวันเพื่อสะสม{" "}
            <strong className="text-gold-accent">
              แต้มสติสูงสุด +{toThaiDigits(maxDailyEarnable)} แต้ม/วัน
            </strong>{" "}
            นำไปแลกของสะสมบารมี สกิล และบรรยากาศในร้านค้าธรรมะ
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/siamsi"
            className="btn-tactile-secondary px-4 py-2.5 text-xs sm:text-sm"
          >
            <ScrollText className="h-4 w-4 text-gold-accent" />
            เซียมซี & ปิงปอง (๓๐ ใบ)
          </Link>
          <Link
            href="/shop"
            className="btn-tactile-primary px-4 py-2.5 text-xs sm:text-sm"
          >
            <ShoppingBag className="h-4 w-4" />
            ร้านค้าธรรมะ ({toThaiDigits(mounted ? wallet.availablePoints : 0)} แต้ม)
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Daily Progress Strip with Progress Bar */}
      <section className="card-surface space-y-3 border-gold-accent/35 bg-gold-soft/45 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-0.5">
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
              เช็กอิน (+{toThaiDigits(checkInRewardTotal)})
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
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-bg-surface/80">
          <div
            className="h-full rounded-full bg-gold-accent transition-all duration-300"
            style={{ width: `${(completedActivitiesToday / 4) * 100}%` }}
          />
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
              <span>
                กิจกรรมที่ ๑ • ลงชื่อรับพรประจำวัน (+{toThaiDigits(checkInRewardTotal)} แต้มสติ
                {mounted && relicBonuses.dailyCheckInBonusPoints > 0
                  ? ` • รวมโบนัสของสะสม +${toThaiDigits(relicBonuses.dailyCheckInBonusPoints)}`
                  : ""}
                )
              </span>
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
                รับพรวันนี้แล้ว (+{toThaiDigits(checkInRewardTotal)} แต้ม)
              </>
            ) : (
              <>
                <CalendarCheck2 className="h-4 w-4" />
                ลงชื่อรับพรประจำวัน (+{toThaiDigits(checkInRewardTotal)})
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
            const pickedCorrectly =
              chosenIdx !== undefined && chosenIdx === q.correctIndex;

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
                    <span
                      className={`inline-flex items-center gap-1 font-bold ${
                        chosenIdx === undefined || pickedCorrectly
                          ? "text-status-correct"
                          : "text-status-error"
                      }`}
                    >
                      {chosenIdx === undefined || pickedCorrectly ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5" />
                      )}
                      {chosenIdx === undefined
                        ? "บันทึกคำตอบแล้ว"
                        : pickedCorrectly
                          ? "ตอบถูกต้อง +๑๐ แต้ม"
                          : "ตอบไม่ถูก (ดูเฉลยด้านล่าง)"}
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
                          "btn-tactile-secondary justify-start text-left !border-2 !border-emerald-500 !bg-emerald-500/15 !text-emerald-700 dark:!text-emerald-300";
                      } else if (isUserPick) {
                        btnClass =
                          "btn-tactile-secondary justify-start text-left !border-2 !border-rose-500 !bg-rose-500/15 !text-rose-700 dark:!text-rose-300";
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
        {/* Activity 3: Proverb Match (Enhanced Vivid Feedback) */}
        <section className="card-surface flex flex-col justify-between space-y-4 p-5 sm:p-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-gold-accent">
                <Puzzle className="h-4 w-4" />
                <span>กิจกรรมที่ ๓ • จับคู่พุทธสุภาษิต (+๒๐ แต้มสติ)</span>
              </div>
              <span className="rounded-full bg-bg-subtle px-2.5 py-0.5 font-label text-[11px] text-text-primary">
                ถูกแล้ว {toThaiDigits(proverbMatchDone && !isExtraPracticeMode ? 4 : matchedIds.length)} / ๔ คู่
              </span>
            </div>
            <h2 className="text-lg font-bold text-text-primary">
              แตะพุทธสุภาษิตบาลี แล้วแตะคำแปลไทยให้ตรงกัน
            </h2>

            {/* Clear live guidance / error / match banner */}
            {matchFeedback ? (
              <div
                className={`flex items-start gap-2 rounded-xl border px-3 py-2 text-xs font-bold ${
                  matchFeedback.type === "correct"
                    ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                    : matchFeedback.type === "wrong"
                      ? "border-rose-500/60 bg-rose-500/15 text-rose-700 dark:text-rose-300"
                      : "border-amber-500/60 bg-amber-500/15 text-amber-800 dark:text-amber-300"
                }`}
              >
                {matchFeedback.type === "correct" ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                ) : (
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                )}
                <span className="text-balance-thai">{matchFeedback.text}</span>
              </div>
            ) : showMatchBoard && !extraRoundFinished ? (
              <div className="rounded-xl border border-gold-accent/35 bg-gold-soft/60 px-3 py-2 text-xs text-text-primary">
                {pickedProverbObj ? (
                  <span>
                    <strong className="text-gold-accent">กำลังเลือก:</strong> “
                    {pickedProverbObj.pali}” →{" "}
                    <span className="underline">แตะคำแปลที่ตรงกันทางขวา</span>
                  </span>
                ) : (
                  <span className="text-text-secondary">
                    ขั้นตอน: แตะพุทธสุภาษิตบาลีด้านซ้าย (สีทอง) แล้วแตะคำแปลไทยด้านขวา — ถูกขึ้น{" "}
                    <strong className="text-emerald-600 dark:text-emerald-400">
                      สีเขียว
                    </strong>
                    , ผิดขึ้น{" "}
                    <strong className="text-rose-600 dark:text-rose-400">
                      สีแดง
                    </strong>
                  </span>
                )}
              </div>
            ) : null}
          </div>

          {!showMatchBoard || extraRoundFinished ? (
            <div className="rounded-2xl border border-emerald-500/45 bg-emerald-500/12 p-5 text-center">
              <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600 dark:text-emerald-400" />
              <div className="mt-2 text-base font-bold text-emerald-700 dark:text-emerald-300">
                {extraRoundFinished
                  ? "จับคู่ชุดฝึกทบทวนครบทั้ง ๔ คู่แล้ว!"
                  : "จับคู่พุทธสุภาษิตวันนี้ครบสมบูรณ์แล้ว (+๒๐ แต้มสติ)"}
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={handleStartExtraMatchRound}
                  className="btn-tactile-secondary px-3.5 py-2 text-xs"
                >
                  <RefreshCw className="h-3.5 w-3.5 text-gold-accent" />
                  เล่นจับคู่ชุดใหม่ทบทวน
                </button>
                <Link
                  href="/proverbs"
                  className="btn-tactile-secondary px-3.5 py-2 text-xs"
                >
                  <BookOpen className="h-3.5 w-3.5 text-gold-accent" />
                  อ่านพุทธสุภาษิตทั้ง {toThaiDigits(BUDDHIST_PROVERBS.length)} บท
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <div className="text-xs font-bold text-text-muted">
                  ๑) เลือกสุภาษิตบาลี
                </div>
                {dailyProverbs.map((p) => {
                  const matchIdx = matchedIds.indexOf(p.id);
                  const matched = matchIdx >= 0;
                  const picked = pickedPaliId === p.id;
                  const isWrongPali = wrongPair?.paliId === p.id;

                  return (
                    <button
                      key={p.id}
                      type="button"
                      disabled={matched}
                      onClick={() => handlePickPali(p.id)}
                      className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-bold transition-all ${
                        matched
                          ? "cursor-default border-2 border-emerald-500 bg-emerald-500/18 text-emerald-800 dark:text-emerald-200"
                          : isWrongPali
                            ? "border-2 border-rose-500 bg-rose-500/20 text-rose-800 ring-2 ring-rose-500/35 dark:text-rose-200"
                            : picked
                              ? "border-2 border-gold-accent bg-gold-soft text-gold-accent ring-2 ring-gold-accent/35 shadow-sm"
                              : "border-border-strong bg-bg-surface text-text-primary hover:border-gold-accent"
                      }`}
                    >
                      <span className="flex-1">{p.pali}</span>
                      {matched && (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] text-white">
                          <CheckCircle2 className="h-3 w-3" />
                          คู่ {toThaiDigits(matchIdx + 1)}
                        </span>
                      )}
                      {!matched && isWrongPali && (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-rose-600 px-2 py-0.5 text-[10px] text-white">
                          <XCircle className="h-3 w-3" />
                          ผิด
                        </span>
                      )}
                      {!matched && !isWrongPali && picked && (
                        <span className="shrink-0 rounded-full bg-gold-accent px-2 py-0.5 text-[10px] text-white dark:text-[#141210]">
                          กำลังเลือก
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2">
                <div className="text-xs font-bold text-text-muted">
                  ๒) เลือกคำแปลภาษาไทย
                </div>
                {shuffledMeanings.map((m) => {
                  const matchIdx = matchedIds.indexOf(m.id);
                  const matched = matchIdx >= 0;
                  const isWrong = wrongPair?.meaningId === m.id;

                  return (
                    <button
                      key={m.id}
                      type="button"
                      disabled={matched}
                      onClick={() => handlePickMeaning(m.id)}
                      className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-bold transition-all ${
                        matched
                          ? "cursor-default border-2 border-emerald-500 bg-emerald-500/18 text-emerald-800 dark:text-emerald-200"
                          : isWrong
                            ? "border-2 border-rose-500 bg-rose-500/20 text-rose-800 ring-2 ring-rose-500/35 dark:text-rose-200"
                            : pickedPaliId
                              ? "border-border-strong bg-bg-surface text-text-primary hover:border-gold-accent hover:bg-gold-soft/45"
                              : "border-border-hairline bg-bg-surface/80 text-text-secondary opacity-85"
                      }`}
                    >
                      <span className="flex-1">{m.meaning}</span>
                      {matched && (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] text-white">
                          <CheckCircle2 className="h-3 w-3" />
                          คู่ {toThaiDigits(matchIdx + 1)}
                        </span>
                      )}
                      {!matched && isWrong && (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-rose-600 px-2 py-0.5 text-[10px] text-white">
                          <XCircle className="h-3 w-3" />
                          ไม่ตรง
                        </span>
                      )}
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
              <MalaRingIcon className="h-4 w-4" />
              <span>กิจกรรมที่ ๔ • ภาวนาลูกประคำทอง ๑๐ จบ (+๑๕ แต้มสติ)</span>
            </div>
            <h2 className="text-lg font-bold text-text-primary">
              กำหนดลมหายใจ “พุท–โธ” แล้วแตะประคำทีละเม็ดอย่างมีสติ
            </h2>
          </div>

          <div className="rounded-2xl border border-border-hairline bg-bg-primary/70 p-4 text-center">
            {!malaDone && (
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-gold-accent/40 bg-gold-soft px-4 py-1 text-sm font-bold text-gold-accent">
                <span>
                  {malaCount % 2 === 0 ? "หายใจเข้า: พุท..." : "หายใจออก: โธ..."}
                </span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-2 py-1">
              {Array.from({ length: 10 }).map((_, idx) => {
                const lit = malaDone || idx < malaCount;
                const isNext = !malaDone && idx === malaCount;
                return (
                  <span
                    key={idx}
                    className={`flex h-8 w-8 items-center justify-center rounded-full border font-label text-xs transition-all ${
                      lit
                        ? "scale-105 border-gold-lip bg-gold-accent text-white shadow-xs dark:text-[#141210]"
                        : isNext
                          ? "scale-110 border-2 border-gold-accent bg-bg-surface text-gold-accent animate-pulse"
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
                : `ความคืบหน้า: ${toThaiDigits(malaCount)} / ๑๐ เม็ด`}
            </div>
          </div>

          <div className="space-y-2.5">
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

            <div className="flex flex-wrap items-center justify-center gap-2 pt-1 text-[11px]">
              <Link
                href="/practice/itipiso-full?mode=mala"
                className="font-bold text-gold-accent hover:underline"
              >
                สวดอิติปิโส (โหมดลูกประคำ ๑๐๘ จบ) →
              </Link>
              <span className="text-text-muted">•</span>
              <Link
                href="/practice/yant-krophet?mode=mala"
                className="font-bold text-gold-accent hover:underline"
              >
                คาถายันต์เกราะเพชร (ประคำสีตามวัน) →
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
