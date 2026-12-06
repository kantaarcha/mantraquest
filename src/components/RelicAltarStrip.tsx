"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { DHARMA_SHOP_ITEMS } from "@/data/dharma-shop";
import { RelicVisualGlyph } from "@/components/SacredOrnaments";
import { toThaiDigits } from "@/lib/thai-digits";

const ALL_RELIC_ITEMS = DHARMA_SHOP_ITEMS.filter(
  (item) => item.category === "ของสะสมสั่งสมบารมี"
);

export function RelicAltarStrip({
  showShopLink = true,
  compact = false,
}: {
  showShopLink?: boolean;
  compact?: boolean;
}) {
  const { progress, relicBonuses, mounted } = useApp();
  const ownedSet = new Set(mounted ? progress.purchasedItemIds ?? [] : []);
  const ownedCount = mounted ? relicBonuses.ownedRelics.length : 0;

  if (compact && ownedCount === 0) {
    return null;
  }

  return (
    <section className="card-surface relative overflow-hidden border-gold-accent/40 bg-gradient-to-br from-bg-surface via-bg-surface to-gold-soft/45 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-gold-accent">
            <Sparkles className="h-3.5 w-3.5" />
            <span>
              แท่นบูชาของสะสมสั่งสมบารมี ({toThaiDigits(ownedCount)}/
              {toThaiDigits(ALL_RELIC_ITEMS.length)} ชิ้น)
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
            ไปสะสมเพิ่ม
            <ArrowRight className="h-3.5 w-3.5 text-gold-accent" />
          </Link>
        )}
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
        {ALL_RELIC_ITEMS.map((relic) => {
          const owned = ownedSet.has(relic.id);
          return (
            <div
              key={relic.id}
              title={
                owned
                  ? `${relic.name} — ${relic.effectDetail}`
                  : `ยังไม่ได้สะสม: ${relic.name} (${toThaiDigits(relic.price)} แต้ม)`
              }
              className={`flex flex-col items-center rounded-xl border px-2 py-2.5 text-center transition-all ${
                owned
                  ? "border-gold-accent/55 bg-bg-surface shadow-xs ring-1 ring-gold-accent/20"
                  : "border-dashed border-border-hairline bg-bg-primary/50 opacity-50"
              }`}
            >
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-full ${
                  owned ? "bg-gold-soft" : "bg-bg-subtle"
                }`}
              >
                <RelicVisualGlyph relicId={relic.id} sizeClass="h-4.5 w-4.5" />
              </div>
              <span className="mt-1.5 line-clamp-1 text-[11px] font-bold text-text-primary">
                {relic.name.replace("พวงมาลัยดอกมะลิบูชาพระ", "มาลัยมะลิ").replace("เครื่องหอมธูปไม้จันทน์กฤษณา", "ธูปไม้จันทน์").replace("พานพุ่มบัวทองพุทธบูชา", "พานบัวทอง").replace("แก้วมณีพญานาคราช", "แก้วพญานาค")}
              </span>
              <span className="text-[10px] font-bold text-gold-accent">
                {owned
                  ? relic.relicBonus?.practicePoints
                    ? `+${toThaiDigits(relic.relicBonus.practicePoints)}/รอบ`
                    : `+${toThaiDigits(relic.relicBonus?.dailyCheckInPoints ?? 0)}/วัน`
                  : `${toThaiDigits(relic.price)} แต้ม`}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
