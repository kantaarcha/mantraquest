"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Compass,
  Landmark,
  MapPin,
  Search,
  Shield,
  X,
} from "lucide-react";
import {
  TEMPLE_CASE_STUDIES,
  TEMPLE_COMPONENTS,
  TEMPLE_ZONES,
  TempleCaseStudy,
  TempleMapPin,
} from "@/data/temple-architecture";
import { toThaiDigits } from "@/lib/thai-digits";

function TempleSchematicMapSvg({
  temple,
  selectedPinId,
  onSelectPin,
}: {
  temple: TempleCaseStudy;
  selectedPinId: string;
  onSelectPin: (pin: TempleMapPin) => void;
}) {
  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-gold-accent/40 bg-gradient-to-br from-[#f8f3e6] to-[#efe6cf] p-3 dark:from-[#1f1b16] dark:to-[#171410]">
      {/* Compass & Context Label */}
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold">
        <span className="inline-flex items-center gap-1 rounded-full bg-bg-surface/90 px-2.5 py-0.5 text-gold-accent">
          <Compass className="h-3.5 w-3.5" />
          ทิศบนแผนผัง: {temple.compassTop}
        </span>
        {temple.waterOrRoad && (
          <span className="rounded-full bg-bg-surface/90 px-2.5 py-0.5 text-text-secondary">
            {temple.waterOrRoad.label}
          </span>
        )}
      </div>

      {/* Interactive Bird's-Eye Architectural Blueprint */}
      <div className="relative mx-auto aspect-[16/10] w-full max-w-3xl rounded-xl border border-gold-accent/35 bg-bg-surface/65 shadow-inner">
        <svg
          viewBox="0 0 100 62"
          className="h-full w-full"
          role="img"
          aria-label={`แผนผังจำลอง ${temple.name}`}
        >
          {/* Background zone shading */}
          <rect
            x="6"
            y="4"
            width="88"
            height="36"
            rx="3"
            fill="rgba(217, 180, 90, 0.14)"
            stroke="rgba(156, 111, 24, 0.45)"
            strokeWidth="0.6"
            strokeDasharray="1.5 1"
          />
          <text x="8" y="8.5" fontSize="2.8" fontWeight="700" fill="rgba(156,111,24,0.85)">
            เขตพุทธาวาส (กำแพงแก้ว)
          </text>

          <rect
            x="6"
            y="43"
            width="88"
            height="16"
            rx="3"
            fill="rgba(37, 104, 71, 0.10)"
            stroke="rgba(37, 104, 71, 0.4)"
            strokeWidth="0.5"
            strokeDasharray="1.5 1"
          />
          <text x="8" y="47.5" fontSize="2.6" fontWeight="700" fill="rgba(37,104,71,0.9)">
            เขตสังฆาวาส / สาธารณะ
          </text>

          {/* Temple-specific environmental marker (River / Road / Stairs) */}
          {temple.waterOrRoad?.type === "river" && (
            <>
              <rect x="0" y="0" width="8" height="62" fill="rgba(56, 189, 248, 0.25)" />
              <text
                x="4.5"
                y="34"
                fontSize="2.5"
                fontWeight="700"
                fill="#0284c7"
                transform="rotate(-90 4.5 34)"
                textAnchor="middle"
              >
                แม่น้ำน่าน
              </text>
            </>
          )}
          {temple.waterOrRoad?.type === "road" && (
            <line
              x1="4"
              y1="41.5"
              x2="96"
              y2="41.5"
              stroke="rgba(120, 113, 108, 0.55)"
              strokeWidth="1.8"
            />
          )}
          {temple.waterOrRoad?.type === "mountain-stairs" && (
            <path
              d="M6 31H24"
              stroke="#d97706"
              strokeWidth="2.2"
              strokeDasharray="1 0.8"
            />
          )}

          {/* Schematic architectural footprints matching each temple */}
          {temple.id === "wat-pho" && (
            <>
              {/* Central Ubosot + Cloister */}
              <rect x="44" y="12" width="24" height="19" rx="1" fill="rgba(156,111,24,0.12)" stroke="#9c6f18" strokeWidth="0.6" />
              <rect x="49" y="16" width="14" height="11" rx="0.8" fill="rgba(180,83,9,0.35)" stroke="#78350f" strokeWidth="0.6" />
              {/* 4 Royal Chedis */}
              <circle cx="31" cy="18" r="2.2" fill="#d97706" />
              <circle cx="37" cy="18" r="2.2" fill="#d97706" />
              <circle cx="31" cy="24" r="2.2" fill="#d97706" />
              <circle cx="37" cy="24" r="2.2" fill="#d97706" />
              {/* Reclining Buddha Viharn */}
              <rect x="16" y="7" width="16" height="6" rx="0.8" fill="rgba(180,83,9,0.28)" stroke="#78350f" strokeWidth="0.6" />
            </>
          )}

          {temple.id === "wat-yai-phitsanulok" && (
            <>
              {/* E-W Sacred Axis */}
              <line x1="16" y1="30" x2="82" y2="30" stroke="rgba(156,111,24,0.35)" strokeWidth="0.8" strokeDasharray="1 1" />
              {/* Viharn Phra Phuttha Chinnarat (West front) */}
              <rect x="20" y="23" width="16" height="13" rx="0.8" fill="rgba(180,83,9,0.35)" stroke="#78350f" strokeWidth="0.7" />
              {/* Main Prang Center */}
              <circle cx="52" cy="30" r="6" fill="rgba(217,119,6,0.35)" stroke="#92400e" strokeWidth="0.8" />
              {/* Phra Attharot behind */}
              <rect x="66" y="25" width="12" height="10" rx="0.8" fill="rgba(180,83,9,0.2)" stroke="#78350f" strokeWidth="0.5" />
            </>
          )}

          {temple.id === "wat-doi-suthep" && (
            <>
              {/* Circular Upper Platform & Golden Chedi */}
              <circle cx="56" cy="27" r="14" fill="rgba(217,119,6,0.15)" stroke="#9c6f18" strokeWidth="0.7" />
              <circle cx="56" cy="27" r="5" fill="#f59e0b" stroke="#92400e" strokeWidth="0.8" />
              {/* Lanna Viharn beside Chedi */}
              <rect x="37" y="14" width="10" height="7" rx="0.8" fill="rgba(180,83,9,0.3)" stroke="#78350f" strokeWidth="0.6" />
            </>
          )}
        </svg>

        {/* Interactive Clickable Pin Overlays */}
        {temple.pins.map((pin) => {
          const isSelected = pin.id === selectedPinId;
          const pinBg =
            pin.zoneType === "sanghavasa"
              ? "bg-emerald-700 border-emerald-200"
              : pin.zoneType === "landmark"
                ? "bg-amber-600 border-amber-100"
                : "bg-rose-700 border-rose-100";

          return (
            <button
              key={pin.id}
              type="button"
              onClick={() => onSelectPin(pin)}
              style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
              className={`-translate-x-1/2 -translate-y-1/2 absolute z-10 flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold text-white shadow-md transition-transform sm:px-2.5 sm:py-1 sm:text-xs ${pinBg} ${
                isSelected ? "scale-115 ring-3 ring-gold-accent" : "hover:scale-105"
              }`}
              title={pin.label}
            >
              <span>{toThaiDigits(pin.num)}</span>
              <span className="hidden sm:inline">{pin.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-2.5 flex flex-wrap items-center justify-center gap-3 text-[11px] text-text-secondary">
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-700" />
          เขตพุทธาวาส (โบสถ์/วิหาร/เจดีย์)
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-600" />
          จุดสำคัญ / ภูมิทัศน์
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-700" />
          เขตสังฆาวาส
        </span>
      </div>
    </div>
  );
}

export default function TempleArchitecturePage() {
  const [selectedTempleId, setSelectedTempleId] = useState(
    TEMPLE_CASE_STUDIES[0].id
  );
  const activeTemple = useMemo(
    () =>
      TEMPLE_CASE_STUDIES.find((t) => t.id === selectedTempleId) ??
      TEMPLE_CASE_STUDIES[0],
    [selectedTempleId]
  );

  const [selectedPinId, setSelectedPinId] = useState(
    TEMPLE_CASE_STUDIES[0].pins[0].id
  );
  const activePin = useMemo(
    () =>
      activeTemple.pins.find((p) => p.id === selectedPinId) ??
      activeTemple.pins[0],
    [activeTemple, selectedPinId]
  );

  const [zoneFilter, setZoneFilter] = useState<string>("ทั้งหมด");
  const [query, setQuery] = useState("");

  const filteredComponents = useMemo(() => {
    const byZone =
      zoneFilter === "ทั้งหมด"
        ? TEMPLE_COMPONENTS
        : TEMPLE_COMPONENTS.filter((c) => c.zone === zoneFilter);
    const q = query.trim().toLowerCase();
    if (!q) return byZone;
    return byZone.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.summary.toLowerCase().includes(q) ||
        c.distinction.toLowerCase().includes(q)
    );
  }, [zoneFilter, query]);

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-balance-thai text-2xl font-bold text-text-primary sm:text-3xl">
          องค์ประกอบของวัดไทย & แผนผังวัดสำคัญ (พร้อมแผนที่ชี้จุด)
        </h1>
        <p className="text-balance-thai max-w-2xl text-sm leading-relaxed text-text-secondary">
          เรียนรู้การจัดแบ่งเขตวัดไทย (พุทธาวาส–สังฆาวาส), อาคารสำคัญ ๑๐ ส่วน (เช่น
          ข้อแตกต่างระหว่าง <strong className="text-gold-accent">อุโบสถ vs วิหาร</strong>),
          และสำรวจ <strong className="text-gold-accent">แผนผังจำลองของวัดจริง ๓ แห่ง</strong>
        </p>
      </div>

      {/* Section 1: Interactive Temple Maps (3 Real Temples) */}
      <section className="card-surface space-y-5 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-hairline pb-4">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-gold-accent" />
            <h2 className="text-lg font-bold text-text-primary">
              ตัวอย่างแผนผังวัดจริง ๓ วัด (แตะหมุดหมายเลขบนแผนที่เพื่อดูตำแหน่งและหน้าที่)
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {TEMPLE_CASE_STUDIES.map((temple) => (
              <button
                key={temple.id}
                type="button"
                onClick={() => {
                  setSelectedTempleId(temple.id);
                  setSelectedPinId(temple.pins[0].id);
                }}
                className={`btn-tactile-secondary px-3 py-1.5 text-xs ${
                  activeTemple.id === temple.id ? "btn-tactile-active" : ""
                }`}
              >
                {temple.name.split(" (")[0]}
              </button>
            ))}
          </div>
        </div>

        {/* Active Temple Info */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-gold-accent sm:text-lg">
              {activeTemple.name}
            </h3>
            <span className="rounded-full bg-bg-subtle px-3 py-0.5 text-xs font-bold text-text-secondary">
              {activeTemple.location} • {activeTemple.era}
            </span>
          </div>
          <p className="text-balance-thai text-xs leading-relaxed text-text-secondary sm:text-sm">
            {activeTemple.layoutConcept}
          </p>
        </div>

        {/* Interactive SVG Map */}
        <TempleSchematicMapSvg
          temple={activeTemple}
          selectedPinId={activePin.id}
          onSelectPin={(pin) => setSelectedPinId(pin.id)}
        />

        {/* Highlighted Pin Explanation + Pin List */}
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="rounded-2xl border-2 border-gold-accent/45 bg-gold-soft/45 p-4 lg:col-span-7">
            <div className="flex items-center gap-2 text-xs font-bold text-gold-accent">
              <MapPin className="h-4 w-4" />
              <span>จุดที่ {toThaiDigits(activePin.num)} บนแผนผัง</span>
            </div>
            <h4 className="mt-1 text-base font-bold text-text-primary">
              {activePin.label}
            </h4>
            <p className="text-balance-thai mt-1.5 text-xs leading-relaxed text-text-secondary sm:text-sm">
              {activePin.description}
            </p>
            <div className="mt-3 rounded-xl bg-bg-surface/90 px-3 py-2 text-xs text-text-primary">
              <strong className="text-gold-accent">จุดสังเกตพิเศษของวัดนี้: </strong>
              {activeTemple.featureNote}
            </div>
          </div>

          <div className="space-y-1.5 lg:col-span-5">
            <div className="text-xs font-bold text-text-muted">
              เลือกดูหมุดแต่ละจุดบนแผนที่:
            </div>
            {activeTemple.pins.map((pin) => (
              <button
                key={pin.id}
                type="button"
                onClick={() => setSelectedPinId(pin.id)}
                className={`flex w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-xs transition-all ${
                  activePin.id === pin.id
                    ? "border-gold-accent bg-gold-soft font-bold text-gold-accent"
                    : "border-border-hairline bg-bg-primary text-text-primary hover:border-gold-accent/60"
                }`}
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold-accent text-[11px] font-bold text-white dark:text-[#141210]">
                  {toThaiDigits(pin.num)}
                </span>
                <span className="line-clamp-1">{pin.label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Section 2: 3 Main Zones of a Thai Temple */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-gold-accent" />
          <h2 className="text-lg font-bold text-text-primary">
            การจัดแบ่งเขตภายในวัดไทย (๓ เขตหลัก)
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {TEMPLE_ZONES.map((z) => (
            <div key={z.id} className="card-surface p-5">
              <h3 className="text-base font-bold text-gold-accent">{z.name}</h3>
              <div className="text-[11px] text-text-muted">{z.paliTerm}</div>
              <p className="text-balance-thai mt-2 text-xs leading-relaxed text-text-secondary">
                {z.purpose}
              </p>
              <ul className="mt-3 space-y-1 text-xs text-text-primary">
                {z.keyStructures.map((s) => (
                  <li key={s} className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-gold-accent" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Section 3: 10 Key Architectural Components */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Landmark className="h-5 w-5 text-gold-accent" />
            <h2 className="text-lg font-bold text-text-primary">
              ส่วนประกอบสำคัญภายในวัด ({toThaiDigits(TEMPLE_COMPONENTS.length)} ส่วน)
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(["ทั้งหมด", "พุทธาวาส", "สังฆาวาส", "ฌาปนสถาน / สาธารณะ"] as const).map(
              (z) => (
                <button
                  key={z}
                  type="button"
                  onClick={() => setZoneFilter(z)}
                  className={`btn-tactile-secondary px-3 py-1.5 text-xs ${
                    zoneFilter === z ? "btn-tactile-active" : ""
                  }`}
                >
                  {z}
                </button>
              )
            )}
          </div>
        </div>

        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-text-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ค้นหาส่วนประกอบ (เช่น อุโบสถ, ใบเสมา, หอไตร, หอระฆัง)..."
            className="w-full rounded-xl border border-border-strong bg-bg-surface py-2 pr-9 pl-10 text-sm text-text-primary placeholder:text-text-muted focus:border-gold-accent focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-text-muted hover:text-text-primary"
              aria-label="ล้างคำค้นหา"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {filteredComponents.map((comp) => (
            <article key={comp.id} className="card-surface flex flex-col justify-between p-5">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-gold-soft px-2.5 py-0.5 font-label text-xs text-gold-accent">
                    ส่วนที่ {toThaiDigits(comp.order)} • เขต{comp.zone}
                  </span>
                  <span className="text-[11px] text-text-muted">
                    {comp.englishName}
                  </span>
                </div>

                <h3 className="mt-2.5 text-base font-bold text-text-primary sm:text-lg">
                  {comp.name}
                </h3>
                <p className="text-balance-thai mt-1.5 text-xs leading-relaxed text-text-secondary sm:text-sm">
                  {comp.summary}
                </p>
              </div>

              <div className="mt-4 space-y-2 border-t border-border-hairline pt-3 text-xs">
                <div className="rounded-xl bg-bg-primary px-3 py-2 text-text-primary">
                  <strong className="text-gold-accent">วิธีสังเกต / ข้อแตกต่าง: </strong>
                  {comp.distinction}
                </div>
                <div className="text-[11px] text-text-muted">
                  <strong className="text-text-secondary">มารยาทเมื่อเข้าพื้นที่: </strong>
                  {comp.etiquette}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
