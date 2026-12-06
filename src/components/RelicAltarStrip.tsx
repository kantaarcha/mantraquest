"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, HelpCircle, Lock, Sparkles } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { DHARMA_SHOP_ITEMS } from "@/data/dharma-shop";
import { RelicVisualGlyph } from "@/components/SacredOrnaments";
import { toThaiDigits } from "@/lib/thai-digits";

const ALL_RELIC_ITEMS = DHARMA_SHOP_ITEMS.filter(
  (item) => item.category === "ของสะสมสั่งสมบารมี"
);

const SHORT_RELIC_NAMES: Record<string, string> = {
  "relic-jasmine-garland": "มาลัยมะลิ",
  "relic-golden-candle": "เทียนชัย",
  "relic-sandalwood-incense": "ธูปไม้จันทน์",
  "relic-phra-phuttha-lotus": "พานบัวทอง",
  "relic-dhammacakka": "ธรรมจักรแก้ว",
  "relic-naga-crystal": "แก้วพญานาค",
  "relic-secret-jade-mala": "ประคำหยก (ลับ)",
  "relic-secret-chulamani-mondop": "บุษบกจุฬามณี (ลับ)",
  "relic-secret-holy-vessel": "ขันน้ำมนต์ทอง (ลับ)",
};

export function RelicAltarStrip({
  showShopLink = true,
  compact = false,
}: {
  showShopLink?: boolean;
  compact?: boolean;
}) {
  const { progress, relicBonuses, mounted } = useApp();
  const [selectedHintId, setSelectedHintId] = useState<string | null>(null);

  const ownedSet = new Set(mounted ? progress.purchasedItemIds ?? [] : []);
  const ownedCount = mounted ? relicBonuses.ownedRelics.length : 0;

  if (compact && ownedCount === 0) {
    return null;
  }

  const activeHintItem = selectedHintId
    ? ALL_RELIC_ITEMS.find((i) => i.id === selectedHintId)
    : undefined;

  return (
    <section
      id="altar"
      className="card-surface relative overflow-hidden border-gold-accent/40 bg-gradient-to-br from-bg-surface via-bg-surface to-gold-soft/45 p-4 sm:p-5 scroll-mt-20"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-gold-accent">
            <Sparkles className="h-3.5 w-3.5" />
            <span>
              แท่นบูชาของสะสมสั่งสมบารมี ({toThaiDigits(ownedCount)}/
              {toThaiDigits(ALL_RELIC_ITEMS.length)} ชิ้น • สิริมงคล ๙ ประการ)
            </span>
          </div>
          <p className="mt-0.5 text-xs text-text-secondary text-balance-thai">
            ทุกชิ้นที่สะสมจะตั้งบูชาและทบโบนัสร่วมกันถาวรโดยไม่ต้องสลับช่อง:
            {" "}
            <strong className="text-gold-accent">
              +{toThaiDigits(mounted ? relicBonuses.practiceBonusPoints : 0)} แต้มสติ/รอบฝึก
            </strong>
            {" • "}
            <strong className="text-gold-accent">
              +{toThaiDigits(mounted ? relicBonuses.dailyCheckInBonusPoints : 0)} แต้ม/เช็กอิน
            </strong>
          </p>
        </div>

        {showShopLink && (
          <Link href="/shop" className="btn-tactile-secondary px-3 py-1.5 text-xs">
            ไปดูแท่นบูชา & ร้านค้า
            <ArrowRight className="h-3.5 w-3.5 text-gold-accent" />
          </Link>
        )}
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2 lg:grid-cols-9">
        {ALL_RELIC_ITEMS.map((relic) => {
          const owned = ownedSet.has(relic.id);
          const isSecretLocked = Boolean(relic.isSecret && !owned);
          const bonusParts: string[] = [];
          if (relic.relicBonus?.practicePoints) {
            bonusParts.push(`+${toThaiDigits(relic.relicBonus.practicePoints)}/รอบ`);
          }
          if (relic.relicBonus?.dailyCheckInPoints) {
            bonusParts.push(`+${toThaiDigits(relic.relicBonus.dailyCheckInPoints)}/วัน`);
          }

          return (
            <button
              key={relic.id}
              type="button"
              onClick={() => {
                if (isSecretLocked) {
                  setSelectedHintId((prev) =>
                    prev === relic.id ? null : relic.id
                  );
                }
              }}
              title={
                owned
                  ? `${relic.name} — ${relic.effectDetail}`
                  : isSecretLocked
                    ? `ของบูชาลับ — แตะเพื่ออ่านคำใบ้`
                    : `${relic.name} (${toThaiDigits(relic.price)} แต้ม)`
              }
              className={`flex flex-col items-center rounded-xl border px-2 py-2.5 text-center transition-all ${
                owned
                  ? "border-gold-accent/60 bg-bg-surface shadow-xs ring-1 ring-gold-accent/25"
                  : isSecretLocked
                    ? "cursor-pointer border-dashed border-gold-accent/45 bg-bg-primary/60 opacity-80 hover:border-gold-accent hover:opacity-100"
                    : "border-dashed border-border-hairline bg-bg-primary/50 opacity-55"
              }`}
            >
              <div
                className={`relative flex h-9 w-9 items-center justify-center rounded-full ${
                  owned
                    ? "bg-gold-soft"
                    : isSecretLocked
                      ? "bg-gold-soft/45"
                      : "bg-bg-subtle"
                }`}
              >
                {isSecretLocked ? (
                  <Lock className="h-4 w-4 text-gold-accent" />
                ) : (
                  <RelicVisualGlyph relicId={relic.id} sizeClass="h-5 w-5" />
                )}
              </div>
              <span className="mt-1.5 line-clamp-1 text-[11px] font-bold text-text-primary">
                {isSecretLocked
                  ? "ของลับมงคล"
                  : SHORT_RELIC_NAMES[relic.id] ?? relic.name}
              </span>
              <span className="text-[10px] font-bold text-gold-accent">
                {owned
                  ? bonusParts.join(" ")
                  : isSecretLocked
                    ? "แตะดูคำใบ้"
                    : `${toThaiDigits(relic.price)} แต้ม`}
              </span>
            </button>
          );
        })}
      </div>

      {activeHintItem && activeHintItem.secretHint && (
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-gold-accent/45 bg-bg-surface px-3.5 py-2.5 text-xs text-text-secondary">
          <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-gold-accent" />
          <div className="text-balance-thai">
            <strong className="text-gold-accent">เบาะแสของบูชาลับ: </strong>
            {activeHintItem.secretHint}
          </div>
        </div>
      )}
    </section>
  );
}
