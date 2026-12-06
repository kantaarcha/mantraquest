"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Crown,
  Lock,
  Sparkles,
  ShoppingBag,
  Volume2,
  Wand2,
  ArrowRight,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { DHARMA_SHOP_ITEMS, DharmaShopCategory } from "@/data/dharma-shop";
import { toThaiDigits } from "@/lib/thai-digits";

const SHOP_CATEGORIES: ("ทั้งหมด" | DharmaShopCategory)[] = [
  "ทั้งหมด",
  "สกิลฝึกสติ",
  "กรอบยศ & ฉายา",
  "บรรยากาศหรู",
];

function getItemIcon(id: string) {
  if (id === "skill-temple-bell") return Volume2;
  if (id.startsWith("skill-")) return Wand2;
  if (id.startsWith("frame-") || id.startsWith("title-")) return Crown;
  return Sparkles;
}

export default function DharmaShopPage() {
  const {
    progress,
    wallet,
    purchaseShopItem,
    toggleEquipShopItem,
    isItemEquipped,
    mounted,
  } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<
    "ทั้งหมด" | DharmaShopCategory
  >("ทั้งหมด");
  const [notice, setNotice] = useState<string | null>(null);

  const ownedSet = useMemo(
    () => new Set(progress.purchasedItemIds ?? []),
    [progress.purchasedItemIds]
  );

  const filteredItems = useMemo(() => {
    if (selectedCategory === "ทั้งหมด") return DHARMA_SHOP_ITEMS;
    return DHARMA_SHOP_ITEMS.filter((i) => i.category === selectedCategory);
  }, [selectedCategory]);

  const handleBuy = (id: string, name: string) => {
    const res = purchaseShopItem(id);
    if (res.ok) {
      setNotice(`แลกซื้อ “${name}” และเปิดใช้งานอัตโนมัติแล้ว`);
    } else if (res.reason) {
      setNotice(res.reason);
    }
    setTimeout(() => setNotice(null), 3200);
  };

  return (
    <div className="space-y-8">
      {/* Header & Points Wallet */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-gold-accent/35 bg-gold-soft px-3 py-1 text-xs font-bold text-gold-accent">
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>ร้านค้าธรรมะ (Dharma Shop) • ของรางวัลฝึกสติ</span>
          </div>
          <h1 className="text-balance-thai text-2xl font-bold text-text-primary sm:text-3xl">
            ร้านค้าธรรมะ — แลกสกิลและเกียรติยศหรู
          </h1>
          <p className="text-balance-thai max-w-2xl text-sm leading-relaxed text-text-secondary">
            นำ <strong className="text-gold-accent">แต้มสติ</strong>{" "}
            ที่ได้จากการฝึกสวดมนต์ ตอบคำถามประจำวัน และกิจกรรมต่าง ๆ มาแลกสกิลผู้ช่วย กรอบทองคำ ฉายาหรู และบรรยากาศวิหารทอง (ราคาจับต้องได้ ใช้ได้จริงทันที)
          </p>
        </div>

        <Link
          href="/activities"
          className="btn-tactile-primary px-4 py-2.5 text-xs sm:text-sm"
        >
          <Sparkles className="h-4 w-4" />
          ไปเก็บแต้มสติเพิ่ม
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Wallet Summary Card */}
      <section className="card-surface border-gold-accent/40 bg-gradient-to-br from-bg-surface via-bg-surface to-gold-soft/45 p-5 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <div className="text-xs text-text-muted">แต้มสติคงเหลือพร้อมใช้</div>
            <div className="mt-1 flex items-baseline gap-2 font-label text-3xl font-bold text-gold-accent">
              <span>{toThaiDigits(mounted ? wallet.availablePoints : 0)}</span>
              <span className="text-sm text-text-secondary">แต้มสติ</span>
            </div>
          </div>

          <div>
            <div className="text-xs text-text-muted">แหล่งแต้มสติสะสมทั้งหมด</div>
            <div className="mt-1 font-label text-xl font-bold text-text-primary">
              {toThaiDigits(mounted ? wallet.totalEarned : 0)} แต้ม
            </div>
            <div className="mt-0.5 text-[11px] text-text-muted">
              ฝึกสวด {toThaiDigits(mounted ? wallet.practicePoints : 0)} • กิจกรรม{" "}
              {toThaiDigits(mounted ? wallet.activityPoints : 0)} • ป้ายความสำเร็จ{" "}
              {toThaiDigits(mounted ? wallet.badgePoints : 0)}
            </div>
          </div>

          <div>
            <div className="text-xs text-text-muted">คลังไอเทมของคุณ</div>
            <div className="mt-1 font-label text-xl font-bold text-text-primary">
              {toThaiDigits(mounted ? ownedSet.size : 0)} /{" "}
              {toThaiDigits(DHARMA_SHOP_ITEMS.length)} ชิ้น
            </div>
            <div className="mt-0.5 text-[11px] text-text-muted">
              ใช้ไปแล้ว {toThaiDigits(mounted ? wallet.spentPoints : 0)} แต้มสติ
            </div>
          </div>
        </div>
      </section>

      {notice && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-gold-accent/45 bg-gold-soft px-4 py-3 text-xs font-bold text-gold-accent sm:text-sm"
        >
          <Sparkles className="h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {SHOP_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`btn-tactile-secondary px-3.5 py-2 text-xs sm:text-sm ${
              selectedCategory === cat ? "btn-tactile-active" : ""
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Items Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredItems.map((item) => {
          const isOwned = mounted && ownedSet.has(item.id);
          const equipped = mounted && isItemEquipped(item.id);
          const canAfford = mounted && wallet.availablePoints >= item.price;
          const Icon = getItemIcon(item.id);

          return (
            <div
              key={item.id}
              className={`card-surface flex flex-col justify-between p-5 transition-all ${
                equipped
                  ? "border-gold-accent bg-gold-soft/55 ring-1 ring-gold-accent/40"
                  : isOwned
                    ? "border-status-correct/40"
                    : ""
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-accent/35 bg-bg-primary px-2.5 py-0.5 text-[11px] font-bold text-gold-accent">
                    <Icon className="h-3.5 w-3.5" />
                    {item.badgeLabel}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-label text-xs ${
                      isOwned
                        ? "bg-status-correct/15 text-status-correct"
                        : "bg-bg-subtle text-gold-accent"
                    }`}
                  >
                    {isOwned
                      ? equipped
                        ? "กำลังใช้งาน"
                        : "เป็นเจ้าของแล้ว"
                      : `${toThaiDigits(item.price)} แต้มสติ`}
                  </span>
                </div>

                <h2 className="mt-3 text-base font-bold text-text-primary sm:text-lg">
                  {item.name}
                </h2>
                <p className="text-balance-thai mt-1.5 text-xs leading-relaxed text-text-secondary">
                  {item.description}
                </p>

                <div className="mt-3 rounded-xl border border-border-hairline bg-bg-primary px-3 py-2 text-[11px] text-text-muted">
                  <strong className="text-text-primary">ผลลัพธ์: </strong>
                  {item.effectDetail}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-border-hairline/70">
                {isOwned ? (
                  <button
                    type="button"
                    onClick={() => toggleEquipShopItem(item.id)}
                    className={`w-full py-2.5 text-xs ${
                      equipped
                        ? "btn-tactile-secondary btn-tactile-active"
                        : "btn-tactile-secondary"
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {equipped
                      ? "กำลังเปิดใช้งาน (แตะเพื่อปิด)"
                      : "สวมใส่ / เปิดใช้งาน"}
                  </button>
                ) : canAfford ? (
                  <button
                    type="button"
                    onClick={() => handleBuy(item.id, item.name)}
                    className="btn-tactile-primary w-full py-2.5 text-xs"
                  >
                    <Sparkles className="h-4 w-4" />
                    แลกซื้อ ({toThaiDigits(item.price)} แต้มสติ)
                  </button>
                ) : (
                  <div className="space-y-2">
                    <button
                      type="button"
                      disabled
                      className="btn-tactile-secondary w-full cursor-not-allowed py-2 text-xs opacity-60"
                    >
                      <Lock className="h-3.5 w-3.5" />
                      ขาดอีก{" "}
                      {toThaiDigits(
                        Math.max(0, item.price - (mounted ? wallet.availablePoints : 0))
                      )}{" "}
                      แต้มสติ
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
