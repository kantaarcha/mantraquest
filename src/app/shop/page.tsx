"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Crown,
  Flame,
  Lock,
  Sparkles,
  ShoppingBag,
  Volume2,
  Wand2,
  Zap,
  ArrowRight,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { DHARMA_SHOP_ITEMS, DharmaShopCategory } from "@/data/dharma-shop";
import { toThaiDigits } from "@/lib/thai-digits";
import { playTempleBell } from "@/lib/temple-bell";

const SHOP_CATEGORIES: ("ทั้งหมด" | DharmaShopCategory)[] = [
  "ทั้งหมด",
  "สกิลฝึกสติ",
  "กรอบยศ & ฉายา",
  "บรรยากาศหรู",
];

function getItemIcon(id: string) {
  if (id === "skill-temple-bell") return Volume2;
  if (id === "skill-word-jump") return Zap;
  if (id === "skill-aura-streak") return Flame;
  if (id.startsWith("skill-")) return Wand2;
  if (id.startsWith("frame-") || id.startsWith("title-")) return Crown;
  return Sparkles;
}

function ShopItemPreview({
  itemId,
  displayName,
  titleText,
}: {
  itemId: string;
  displayName: string;
  titleText?: string;
}) {
  if (itemId === "skill-wisdom-hint") {
    return (
      <div className="mt-3 rounded-xl border border-border-hairline bg-bg-primary p-3 text-xs">
        <div className="mb-1.5 text-[11px] text-text-muted">
          ตัวอย่างการใช้งานจริงในกล่องฝึกพิมพ์
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-bold text-status-correct">
            นะโม ตัสสะ{" "}
            <span className="rounded bg-gold-soft px-1 text-gold-accent">ภ</span>
            <span className="text-text-muted/60">ะคะวะโต</span>
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg border border-gold-accent bg-gold-soft px-2 py-0.5 text-[11px] font-bold text-gold-accent">
            <Wand2 className="h-3 w-3" />
            ช่วยพิมพ์ ๑ ตัว
          </span>
        </div>
      </div>
    );
  }

  if (itemId === "skill-word-jump") {
    return (
      <div className="mt-3 rounded-xl border border-border-hairline bg-bg-primary p-3 text-xs">
        <div className="mb-1.5 text-[11px] text-text-muted">
          ตัวอย่างการใช้งานจริงในกล่องฝึกพิมพ์
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-bold text-text-primary">
            สัมมาสัม<span className="text-gold-accent underline">พุทโธ</span>
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg border border-gold-accent bg-gold-soft px-2 py-0.5 text-[11px] font-bold text-gold-accent">
            <Zap className="h-3 w-3" />
            เติมคำนี้ให้ครบ
          </span>
        </div>
      </div>
    );
  }

  if (itemId === "skill-zen-focus") {
    return (
      <div className="mt-3 rounded-xl border border-border-hairline bg-bg-primary p-3 text-xs">
        <div className="mb-1.5 text-[11px] text-text-muted">
          ตัวอย่างออร่าโฟกัสตัวอักษรปัจจุบัน
        </div>
        <div className="text-base font-bold">
          <span className="text-status-correct">อะระ</span>
          <span className="mx-0.5 inline-block rounded-md bg-gold-soft px-1 text-text-primary ring-2 ring-gold-accent/70">
            หัง
          </span>
          <span className="text-text-muted/60"> สัมมา</span>
        </div>
      </div>
    );
  }

  if (itemId === "skill-aura-streak") {
    return (
      <div className="mt-3 rounded-xl border border-border-hairline bg-bg-primary p-3 text-xs">
        <div className="mb-1.5 text-[11px] text-text-muted">
          ตัวอย่างป้ายประทีปคอมโบขณะฝึกพิมพ์
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-accent/45 bg-gold-soft px-3 py-1 font-label text-xs text-gold-accent">
          <Flame className="h-3.5 w-3.5" />
          คอมโบต่อเนื่อง ๒๘ ตัวอักษร
        </span>
      </div>
    );
  }

  if (itemId === "skill-temple-bell") {
    return (
      <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-border-hairline bg-bg-primary p-3 text-xs">
        <div>
          <div className="text-[11px] text-text-muted">ทดลองฟังเสียงระฆังก่อนซื้อ</div>
          <div className="font-bold text-text-primary">กังสดาลวัดไทยนุ่มนวล</div>
        </div>
        <button
          type="button"
          onClick={() => playTempleBell("line")}
          className="btn-tactile-secondary px-2.5 py-1.5 text-[11px] text-gold-accent"
        >
          <Volume2 className="h-3.5 w-3.5" />
          ลองฟัง
        </button>
      </div>
    );
  }

  if (itemId.startsWith("frame-")) {
    const frameClass =
      itemId === "frame-emerald-jade"
        ? "border-2 border-emerald-600/75 bg-gradient-to-br from-bg-surface to-emerald-500/15 ring-1 ring-gold-accent/35"
        : itemId === "frame-royal-sapphire"
          ? "border-2 border-blue-600/75 bg-gradient-to-br from-bg-surface to-blue-500/15 ring-1 ring-gold-accent/40"
          : "border-2 border-gold-accent/80 bg-gradient-to-br from-bg-surface to-gold-soft/65 ring-1 ring-gold-accent/35";
    return (
      <div className="mt-3 space-y-1">
        <div className="text-[11px] text-text-muted">ตัวอย่างกรอบป้ายชื่อของคุณ</div>
        <div className={`rounded-xl p-2.5 text-xs font-bold text-text-primary ${frameClass}`}>
          สวัสดี {displayName}
        </div>
      </div>
    );
  }

  if (itemId.startsWith("title-")) {
    return (
      <div className="mt-3 rounded-xl border border-border-hairline bg-bg-primary p-3 text-xs">
        <div className="mb-1.5 text-[11px] text-text-muted">ตัวอย่างป้ายชื่อพร้อมฉายา</div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-bold text-text-primary">{displayName}</span>
          <span className="inline-flex items-center gap-1 rounded-full border border-gold-accent/45 bg-gold-soft px-2 py-0.5 text-[11px] font-bold text-gold-accent">
            <Crown className="h-3 w-3" />
            {titleText}
          </span>
        </div>
      </div>
    );
  }

  // Ambient theme preview
  const isLotusPond = itemId === "theme-lotus-pond";
  return (
    <div className="mt-3 space-y-1">
      <div className="text-[11px] text-text-muted">ตัวอย่างบรรยากาศกล่องฝึกพิมพ์</div>
      <div
        className={`rounded-xl p-3 text-xs font-bold ${
          isLotusPond
            ? "border-2 border-emerald-600/65 bg-gradient-to-br from-bg-surface via-bg-surface to-emerald-500/15 text-text-primary shadow-sm"
            : "border-2 border-gold-accent/70 bg-gradient-to-br from-bg-surface via-bg-surface to-gold-soft/55 text-text-primary shadow-sm"
        }`}
      >
        <div className="text-[10px] text-gold-accent">ตัวอย่างบทสวดในกล่องฝึก</div>
        <div className="mt-1 text-sm">
          <span className="text-status-correct">อะระหัง </span>
          <span>สัมมาสัมพุทโธ</span>
        </div>
      </div>
    </div>
  );
}

export default function DharmaShopPage() {
  const {
    progress,
    profile,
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

  const displayName =
    mounted && profile?.firstName ? `คุณ${profile.firstName}` : "คุณผู้ฝึกสติ";

  return (
    <div className="space-y-8">
      {/* Header & Points Wallet */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-balance-thai text-2xl font-bold text-text-primary sm:text-3xl">
            ร้านค้าธรรมะ — แลกสกิลและเกียรติยศหรู
          </h1>
          <p className="text-balance-thai max-w-2xl text-sm leading-relaxed text-text-secondary">
            นำ <strong className="text-gold-accent">แต้มสติ</strong>{" "}
            ที่ได้จากการฝึกสวดมนต์ ตอบคำถามประจำวัน และกิจกรรมต่าง ๆ มาแลกสกิลผู้ช่วย กรอบอัญมณี ฉายาหรู และบรรยากาศฝึกพิมพ์ (มีตัวอย่างให้ชมและลองฟังก่อนตัดสินใจซื้อ)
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

                {/* Live visual / interactive preview before buying */}
                <ShopItemPreview
                  itemId={item.id}
                  displayName={displayName}
                  titleText={item.titleText}
                />
              </div>

              <div className="mt-4 border-t border-border-hairline/70 pt-3">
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
                    <ShoppingBag className="h-4 w-4" />
                    แลกซื้อ ({toThaiDigits(item.price)} แต้มสติ)
                  </button>
                ) : (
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
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
