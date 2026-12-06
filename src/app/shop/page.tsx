"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Crown,
  Flame,
  HelpCircle,
  Lock,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Volume2,
  Wand2,
  Zap,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import {
  DHARMA_SHOP_ITEMS,
  DharmaShopCategory,
  DharmaShopItem,
} from "@/data/dharma-shop";
import {
  RelicVisualGlyph,
  SacredFrameCornerOrnaments,
  SacredSanctuaryAmbientLayer,
} from "@/components/SacredOrnaments";
import { RelicAltarStrip } from "@/components/RelicAltarStrip";
import { toThaiDigits } from "@/lib/thai-digits";
import { playTempleBell } from "@/lib/temple-bell";

const SHOP_CATEGORIES: ("ทั้งหมด" | DharmaShopCategory)[] = [
  "ทั้งหมด",
  "ของสะสมสั่งสมบารมี",
  "กรอบ & บรรยากาศถาวร",
  "สกิลฝึกสติ",
];

function getItemIcon(item: DharmaShopItem) {
  if (item.isSecret) return HelpCircle;
  if (item.id === "skill-temple-bell") return Volume2;
  if (item.id === "skill-word-jump") return Zap;
  if (item.id === "skill-aura-streak") return Flame;
  if (item.id.startsWith("skill-")) return Wand2;
  if (item.id.startsWith("frame-") || item.id.startsWith("title-")) return Crown;
  return Sparkles;
}

function ShopItemPreview({
  item,
  displayName,
  isOwned,
}: {
  item: DharmaShopItem;
  displayName: string;
  isOwned: boolean;
}) {
  const itemId = item.id;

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

  if (itemId === "frame-sacred-mandala") {
    return (
      <div className="mt-3 space-y-1">
        <div className="text-[11px] text-text-muted">
          ตัวอย่างกรอบถาวร (ลายดอกบัว ๔ มุม + อัญมณีรัตนตรัย)
        </div>
        <div className="relative overflow-hidden rounded-xl border-2 border-gold-accent bg-gradient-to-br from-bg-surface via-bg-surface to-gold-soft/65 p-3.5 text-xs font-bold text-text-primary ring-2 ring-gold-accent/35 shadow-sm">
          <SacredFrameCornerOrnaments compact />
          <div className="relative z-10 flex items-center justify-between gap-2 px-1">
            <span>สวัสดี {displayName}</span>
            <span className="rounded-full bg-gold-soft px-2 py-0.5 text-[10px] text-gold-accent">
              ใส่ถาวร
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (itemId === "theme-sacred-sanctuary") {
    return (
      <div className="mt-3 space-y-1">
        <div className="text-[11px] text-text-muted">
          ตัวอย่างบรรยากาศอุโบสถในกล่องฝึกพิมพ์ (ใช้ถาวร)
        </div>
        <div className="relative overflow-hidden rounded-xl border-2 border-gold-accent bg-gradient-to-br from-bg-surface via-bg-surface to-gold-soft/60 p-3.5 text-xs font-bold text-text-primary ring-1 ring-gold-accent/30 shadow-sm">
          <SacredSanctuaryAmbientLayer compact />
          <div className="relative z-10 flex items-center justify-between gap-2">
            <span className="text-[10px] text-gold-accent">
              อุโบสถสุวรรณวิหาร • สติตั้งมั่น
            </span>
            <span className="rounded-full bg-gold-soft px-2 py-0.5 text-[10px] text-gold-accent">
              ถาวร
            </span>
          </div>
          <div className="relative z-10 mt-1.5 text-sm">
            <span className="text-status-correct">อะระหัง </span>
            <span>สัมมาสัมพุทโธ</span>
          </div>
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
            {item.titleText}
          </span>
        </div>
      </div>
    );
  }

  // Cumulative Relic Preview (including Himmapan Forest offerings)
  return (
    <div className="mt-3 space-y-2">
      <div className="flex items-center gap-3 rounded-xl border border-gold-accent/35 bg-gradient-to-r from-bg-primary to-gold-soft/45 p-3 text-xs">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold-accent/40 bg-bg-surface shadow-xs">
          {item.isSecret && !isOwned ? (
            <HelpCircle className="h-5 w-5 text-gold-accent" />
          ) : (
            <RelicVisualGlyph relicId={itemId} sizeClass="h-6 w-6" />
          )}
        </div>
        <div className="min-w-0">
          <div className="text-[11px] text-text-muted">
            {item.isSecret
              ? isOwned
                ? "ได้มาจากป่าหิมพานต์แล้ว • วางถาวรบนแท่นบูชา"
                : "ของสะสมจากป่าหิมพานต์ (ไม่วางขายด้วยแต้ม)"
              : "วางบนแท่นบูชาร่วมกับชิ้นอื่นถาวร"}
          </div>
          <div className="font-bold text-gold-accent text-balance-thai">
            {item.effectDetail}
          </div>
        </div>
      </div>

      {item.isSecret && !isOwned && item.secretHint && (
        <div className="rounded-xl border border-dashed border-gold-accent/55 bg-gold-soft/35 p-2.5 text-[11px] leading-relaxed text-text-secondary text-balance-thai">
          {item.secretHint}
        </div>
      )}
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
            ร้านค้าธรรมะ — สั่งสมบารมี ๙ มงคล สกิล & วิหารหรู
          </h1>
          <p className="text-balance-thai max-w-2xl text-sm leading-relaxed text-text-secondary">
            นำ <strong className="text-gold-accent">แต้มสติ</strong>{" "}
            มาแลก <strong className="text-gold-accent">ของสะสมสั่งสมบารมี</strong>{" "}
            ครบ ๙ ประการ (รวม ๓ ของวิเศษจากป่าหิมพานต์ที่มีคำใบ้ให้ค้นหา), กรอบและวิหารชิ้นเดียวถาวร, และสกิลฝึกพิมพ์พร้อมตัวอย่างทดลองชมก่อนซื้อ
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

      {/* Cumulative Altar Overview (9 Sacred Relics) */}
      <RelicAltarStrip showShopLink={false} />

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
          const Icon = getItemIcon(item);

          return (
            <div
              key={item.id}
              className={`card-surface flex flex-col justify-between p-5 transition-all ${
                equipped
                  ? "border-gold-accent bg-gold-soft/55 ring-1 ring-gold-accent/40"
                  : isOwned
                    ? "border-status-correct/40"
                    : item.isSecret
                      ? "border-dashed border-gold-accent/45 bg-bg-primary/65"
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
                        : item.isSecret
                          ? "bg-gold-soft text-gold-accent"
                          : "bg-bg-subtle text-gold-accent"
                    }`}
                  >
                    {isOwned
                      ? equipped
                        ? item.alwaysActive
                          ? "เสริมพลังถาวร"
                          : "กำลังใช้งาน"
                        : "เป็นเจ้าของแล้ว"
                      : item.isSecret
                        ? "ของจากป่าหิมพานต์"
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
                  item={item}
                  displayName={displayName}
                  isOwned={isOwned}
                />
              </div>

              <div className="mt-4 border-t border-border-hairline/70 pt-3">
                {isOwned ? (
                  item.alwaysActive ? (
                    <div className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-status-correct/45 bg-status-correct/12 px-3 py-2.5 text-xs font-bold text-status-correct">
                      <ShieldCheck className="h-4 w-4 shrink-0" />
                      <span>
                        {item.isSecret
                          ? "ได้มาจากป่าหิมพานต์แล้ว • เปิดใช้ถาวร"
                          : "เปิดใช้ถาวรตลอดชีพแล้ว (ไม่ต้องสลับ)"}
                      </span>
                    </div>
                  ) : (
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
                  )
                ) : item.isSecret ? (
                  <div className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-gold-accent/50 bg-bg-primary px-3 py-2.5 text-xs font-bold text-gold-accent">
                    <HelpCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>ได้มาตามคำใบ้จากป่าหิมพานต์</span>
                  </div>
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
