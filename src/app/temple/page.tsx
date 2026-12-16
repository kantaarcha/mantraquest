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
import { useApp } from "@/context/AppContext";

interface MapThemePalette {
  gridStroke: string;
  frameStroke: string;
  goldInk: string;
  goldStroke: string;
  goldFill: string;
  goldLight: string;
  riverFill: string;
  riverStroke: string;
  riverInk: string;
  sageFill: string;
  sageStroke: string;
  sageInk: string;
  treeMain: string;
  treeSub: string;
  treeStroke: string;
  slateInk: string;
  slateFill: string;
  slateStroke: string;
  courtyardFill: string;
  roadFill: string;
  roadText: string;
  simaFill: string;
}

function getMapPalette(isDark: boolean): MapThemePalette {
  if (isDark) {
    return {
      gridStroke: "rgba(217, 180, 90, 0.08)",
      frameStroke: "rgba(217, 180, 90, 0.35)",
      goldInk: "#ecd087",
      goldStroke: "#d9b45a",
      goldFill: "#d9b45a",
      goldLight: "#f0d388",
      riverFill: "rgba(92, 164, 212, 0.28)",
      riverStroke: "#73bce8",
      riverInk: "#9ad4f5",
      sageFill: "rgba(82, 168, 122, 0.20)",
      sageStroke: "#71cf9c",
      sageInk: "#9ee5bd",
      treeMain: "#4c8a62",
      treeSub: "#61a178",
      treeStroke: "#83c49a",
      slateInk: "#a5cae8",
      slateFill: "rgba(116, 162, 198, 0.16)",
      slateStroke: "#7cb0d8",
      courtyardFill: "rgba(32, 27, 21, 0.85)",
      roadFill: "rgba(180, 168, 150, 0.22)",
      roadText: "#e8dfd1",
      simaFill: "#f0cd79",
    };
  }
  return {
    gridStroke: "rgba(136, 112, 74, 0.11)",
    frameStroke: "rgba(140, 108, 60, 0.35)",
    goldInk: "#7c5b28",
    goldStroke: "#6c4916",
    goldFill: "#c59751",
    goldLight: "#e2ba6a",
    riverFill: "rgba(96, 146, 174, 0.24)",
    riverStroke: "#4f7c96",
    riverInk: "#2e5973",
    sageFill: "rgba(63, 106, 84, 0.12)",
    sageStroke: "#3e6650",
    sageInk: "#355c47",
    treeMain: "#76967a",
    treeSub: "#88a88c",
    treeStroke: "#47664c",
    slateInk: "#466178",
    slateFill: "rgba(70, 97, 120, 0.12)",
    slateStroke: "#466178",
    courtyardFill: "rgba(251, 247, 236, 0.78)",
    roadFill: "rgba(128, 120, 108, 0.22)",
    roadText: "#4f473c",
    simaFill: "#d9b26a",
  };
}

function ThaiHallFootprint({
  x,
  y,
  w,
  h,
  withSima = false,
  p,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  withSima?: boolean;
  p: MapThemePalette;
}) {
  const cx = x + w / 2;
  const cy = y + h / 2;
  const simaPoints = withSima
    ? [
        [x - 8, y - 6],
        [cx, y - 8],
        [x + w + 8, y - 6],
        [x + w + 9, cy],
        [x + w + 8, y + h + 6],
        [cx, y + h + 8],
        [x - 8, y + h + 6],
        [x - 9, cy],
      ]
    : [];

  return (
    <g>
      <rect
        x={x - 5}
        y={y - 4}
        width={w + 10}
        height={h + 8}
        rx="2"
        fill={p.goldFill}
        fillOpacity="0.16"
        stroke={p.goldStroke}
        strokeWidth="0.9"
      />
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx="1.5"
        fill={p.goldFill}
        fillOpacity="0.30"
        stroke={p.goldStroke}
        strokeWidth="1.4"
      />
      <rect
        x={x + 6}
        y={y + 6}
        width={w - 12}
        height={h - 12}
        rx="1"
        fill={p.goldFill}
        fillOpacity="0.42"
        stroke={p.goldStroke}
        strokeWidth="1"
      />
      <rect
        x={x + 12}
        y={y + 12}
        width={Math.max(10, w - 24)}
        height={Math.max(8, h - 24)}
        fill={p.goldFill}
        fillOpacity="0.52"
        stroke={p.goldStroke}
        strokeWidth="0.9"
      />
      <line
        x1={x + 4}
        y1={cy}
        x2={x + w - 4}
        y2={cy}
        stroke={p.goldStroke}
        strokeWidth="1.3"
      />
      <rect
        x={x - 7}
        y={cy - 8}
        width="6"
        height="16"
        fill={p.goldFill}
        fillOpacity="0.25"
        stroke={p.goldStroke}
        strokeWidth="0.8"
      />
      <rect
        x={x + w + 1}
        y={cy - 8}
        width="6"
        height="16"
        fill={p.goldFill}
        fillOpacity="0.25"
        stroke={p.goldStroke}
        strokeWidth="0.8"
      />
      {simaPoints.map(([sx, sy], idx) => (
        <polygon
          key={idx}
          points={`${sx},${sy - 3} ${sx + 2.8},${sy} ${sx},${sy + 3} ${sx - 2.8},${sy}`}
          fill={p.simaFill}
          stroke={p.goldStroke}
          strokeWidth="0.9"
        />
      ))}
    </g>
  );
}

function ThaiChediMandala({
  cx,
  cy,
  r,
  tone,
  stroke,
  innerTone,
}: {
  cx: number;
  cy: number;
  r: number;
  tone: string;
  stroke: string;
  innerTone: string;
}) {
  return (
    <g>
      <rect
        x={cx - r}
        y={cy - r}
        width={r * 2}
        height={r * 2}
        rx="2"
        fill={tone}
        fillOpacity="0.18"
        stroke={stroke}
        strokeWidth="1"
      />
      <rect
        x={cx - r * 0.72}
        y={cy - r * 0.72}
        width={r * 1.44}
        height={r * 1.44}
        transform={`rotate(45 ${cx} ${cy})`}
        fill={tone}
        fillOpacity="0.30"
        stroke={stroke}
        strokeWidth="0.9"
      />
      <circle
        cx={cx}
        cy={cy}
        r={r * 0.62}
        fill={tone}
        fillOpacity="0.45"
        stroke={stroke}
        strokeWidth="1.2"
      />
      <circle
        cx={cx}
        cy={cy}
        r={r * 0.3}
        fill={innerTone}
        stroke={stroke}
        strokeWidth="1"
      />
      <circle cx={cx} cy={cy} r={Math.max(2, r * 0.11)} fill={stroke} />
    </g>
  );
}

function TreeCluster({
  x,
  y,
  r = 9,
  p,
}: {
  x: number;
  y: number;
  r?: number;
  p: MapThemePalette;
}) {
  return (
    <g opacity="0.82">
      <circle cx={x} cy={y} r={r} fill={p.treeMain} stroke={p.treeStroke} strokeWidth="0.8" />
      <circle cx={x + r * 0.65} cy={y + 3} r={r * 0.7} fill={p.treeSub} stroke={p.treeStroke} strokeWidth="0.7" />
    </g>
  );
}

function KutiPavilion({
  x,
  y,
  w = 36,
  h = 24,
  fill,
  stroke,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  fill: string;
  stroke: string;
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx="1.5"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.1"
      />
      <line
        x1={x + 4}
        y1={y + h / 2}
        x2={x + w - 4}
        y2={y + h / 2}
        stroke={stroke}
        strokeWidth="0.9"
      />
      <line x1={x} y1={y} x2={x + 5} y2={y + h / 2} stroke={stroke} strokeWidth="0.6" />
      <line x1={x} y1={y + h} x2={x + 5} y2={y + h / 2} stroke={stroke} strokeWidth="0.6" />
      <line x1={x + w} y1={y} x2={x + w - 5} y2={y + h / 2} stroke={stroke} strokeWidth="0.6" />
      <line x1={x + w} y1={y + h} x2={x + w - 5} y2={y + h / 2} stroke={stroke} strokeWidth="0.6" />
    </g>
  );
}

function TempleSchematicMapSvg({
  temple,
  selectedPinId,
  onSelectPin,
}: {
  temple: TempleCaseStudy;
  selectedPinId: string;
  onSelectPin: (pin: TempleMapPin) => void;
}) {
  const { resolvedTheme, mounted } = useApp();
  const isDark = mounted && resolvedTheme === "dark";
  const p = useMemo(() => getMapPalette(isDark), [isDark]);

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-gold-accent/40 bg-[#f6f1e4] p-3 shadow-sm dark:bg-[#191612]">
      {/* Compass & Context Label */}
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold">
        <span className="inline-flex items-center gap-1 rounded-full border border-border-hairline bg-bg-surface/95 px-2.5 py-0.5 text-gold-accent">
          <Compass className="h-3.5 w-3.5" />
          ทิศบนแผนผัง: {temple.compassTop}
        </span>
        {temple.waterOrRoad && (
          <span className="rounded-full border border-border-hairline bg-bg-surface/95 px-2.5 py-0.5 text-text-secondary">
            {temple.waterOrRoad.label}
          </span>
        )}
      </div>

      {/* High-Resolution Interactive Architectural Blueprint (Light & Dark Mode Compatible) */}
      <div className="relative mx-auto aspect-[16/10] w-full max-w-4xl rounded-xl border border-[#c7b694] bg-[#fbf7ec] shadow-inner dark:border-[#493e2e] dark:bg-[#1b1712]">
        <svg
          viewBox="0 0 800 500"
          className="h-full w-full"
          role="img"
          aria-label={`แผนผังสถาปัตยกรรม ${temple.name}`}
        >
          <defs>
            <pattern id="blueprintGrid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path
                d="M 40 0 L 0 0 0 40"
                fill="none"
                stroke={p.gridStroke}
                strokeWidth="0.8"
              />
            </pattern>
          </defs>

          <rect x="0" y="0" width="800" height="500" fill="url(#blueprintGrid)" />

          <rect
            x="10"
            y="10"
            width="780"
            height="480"
            rx="6"
            fill="none"
            stroke={p.frameStroke}
            strokeWidth="1.2"
          />

          {/* Compass Rose (Top-Right) */}
          <g transform="translate(744, 48)" opacity="0.88">
            <circle cx="0" cy="0" r="18" fill={p.goldFill} fillOpacity="0.14" stroke={p.goldStroke} strokeWidth="1" />
            <polygon points="0,-14 3.5,-3 0,-5 -3.5,-3" fill={p.goldStroke} />
            <polygon points="0,14 3.5,3 0,5 -3.5,3" fill={p.goldFill} fillOpacity="0.35" />
            <line x1="-14" y1="0" x2="14" y2="0" stroke={p.goldStroke} strokeWidth="0.9" />
            <text x="0" y="-21" fontSize="10" fontWeight="700" fill={p.goldInk} textAnchor="middle">
              น
            </text>
          </g>

          {/* ==================== 1. WAT PHO MASTERPLAN ==================== */}
          {temple.id === "wat-pho" && (
            <g>
              <rect
                x="58"
                y="34"
                width="684"
                height="294"
                rx="6"
                fill={p.goldFill}
                fillOpacity="0.08"
                stroke={p.goldStroke}
                strokeWidth="2"
              />
              <rect
                x="66"
                y="42"
                width="668"
                height="278"
                rx="4"
                fill="none"
                stroke={p.frameStroke}
                strokeWidth="0.9"
                strokeDasharray="6 3"
              />
              <text x="80" y="59" fontSize="11.5" fontWeight="700" fill={p.goldInk}>
                เขตพุทธาวาส (กำแพงแก้ว ๔ ด้าน)
              </text>

              {/* Double Cloister Gallery around Ubosot */}
              <rect
                x="352"
                y="100"
                width="224"
                height="180"
                rx="3"
                fill={p.goldFill}
                fillOpacity="0.14"
                stroke={p.goldStroke}
                strokeWidth="1.6"
              />
              <rect
                x="374"
                y="120"
                width="180"
                height="140"
                rx="2"
                fill={p.courtyardFill}
                stroke={p.goldStroke}
                strokeWidth="1.1"
              />
              <rect x="450" y="92" width="28" height="22" fill={p.goldFill} fillOpacity="0.4" stroke={p.goldStroke} strokeWidth="1" />
              <rect x="450" y="266" width="28" height="22" fill={p.goldFill} fillOpacity="0.4" stroke={p.goldStroke} strokeWidth="1" />
              <rect x="344" y="176" width="22" height="28" fill={p.goldFill} fillOpacity="0.4" stroke={p.goldStroke} strokeWidth="1" />
              <rect x="562" y="176" width="22" height="28" fill={p.goldFill} fillOpacity="0.4" stroke={p.goldStroke} strokeWidth="1" />

              <ThaiHallFootprint x={410} y={152} w={108} h={76} withSima p={p} />

              {/* 4 Royal Mahachedi Courtyard */}
              <rect
                x="220"
                y="126"
                width="104"
                height="128"
                rx="4"
                fill={p.goldFill}
                fillOpacity="0.10"
                stroke={p.goldStroke}
                strokeWidth="1.1"
              />
              <ThaiChediMandala cx={250} cy={162} r={18} tone={p.goldFill} stroke={p.goldStroke} innerTone={p.goldLight} />
              <ThaiChediMandala cx={294} cy={162} r={18} tone={p.goldFill} stroke={p.goldStroke} innerTone={p.goldLight} />
              <ThaiChediMandala cx={250} cy={218} r={18} tone={p.goldFill} stroke={p.goldStroke} innerTone={p.goldLight} />
              <ThaiChediMandala cx={294} cy={218} r={18} tone={p.goldFill} stroke={p.goldStroke} innerTone={p.goldLight} />

              {/* Reclining Buddha Viharn */}
              <ThaiHallFootprint x={106} y={66} w={168} h={52} p={p} />

              {/* Phra Mondop Cruciform */}
              <g transform="translate(336, 276)">
                <rect x="-18" y="-12" width="36" height="24" fill={p.goldFill} fillOpacity="0.38" stroke={p.goldStroke} strokeWidth="1.1" />
                <rect x="-12" y="-18" width="24" height="36" fill={p.goldFill} fillOpacity="0.38" stroke={p.goldStroke} strokeWidth="1.1" />
                <circle cx="0" cy="0" r="6" fill={p.goldLight} stroke={p.goldStroke} strokeWidth="1" />
              </g>

              {/* Belfry & East Pavilions */}
              <ThaiChediMandala cx={622} cy={112} r={14} tone={p.slateStroke} stroke={p.slateInk} innerTone={p.slateInk} />
              <KutiPavilion x={658} y={96} w={42} h={24} fill={p.goldFill + "33"} stroke={p.goldStroke} />
              <KutiPavilion x={658} y={134} w={42} h={24} fill={p.goldFill + "33"} stroke={p.goldStroke} />
              <KutiPavilion x={658} y={172} w={42} h={24} fill={p.goldFill + "33"} stroke={p.goldStroke} />

              <TreeCluster x={104} y={164} r={11} p={p} />
              <TreeCluster x={104} y={248} r={12} p={p} />
              <TreeCluster x={626} y={258} r={11} p={p} />
              <TreeCluster x={690} y={266} r={10} p={p} />

              {/* Chetuphon Road */}
              <rect x="26" y="338" width="748" height="26" fill={p.roadFill} stroke={p.frameStroke} strokeWidth="1" />
              <line x1="38" y1="351" x2="762" y2="351" stroke={p.roadText} strokeOpacity="0.35" strokeWidth="1" strokeDasharray="10 8" />
              <text x="400" y="355" fontSize="10.5" fontWeight="700" fill={p.roadText} textAnchor="middle">
                ถนนเชตุพน (แบ่งเขตพุทธาวาส ↔ เขตสังฆาวาส)
              </text>

              {/* Sanghavasa Courtyard */}
              <rect
                x="58"
                y="374"
                width="684"
                height="104"
                rx="6"
                fill={p.sageFill}
                stroke={p.sageStroke}
                strokeWidth="1.5"
              />
              <text x="74" y="392" fontSize="11" fontWeight="700" fill={p.sageInk}>
                เขตสังฆาวาส (หมู่กุฏิสงฆ์ & โรงเรียนพระปริยัติธรรม)
              </text>
              {[110, 174, 238, 302, 466, 530, 594, 658].map((kx) => (
                <g key={kx}>
                  <KutiPavilion x={kx} y={404} w={46} h={24} fill={p.sageFill} stroke={p.sageStroke} />
                  <KutiPavilion x={kx} y={440} w={46} h={24} fill={p.sageFill} stroke={p.sageStroke} />
                </g>
              ))}
              <TreeCluster x={392} y={432} r={12} p={p} />
            </g>
          )}

          {/* ==================== 2. WAT YAI PHITSANULOK MASTERPLAN (Strict Non-Overlapping Zones) ==================== */}
          {temple.id === "wat-yai-phitsanulok" && (
            <g>
              {/* Flowing Nan River on West Flank */}
              <path
                d="M 10 14 H 92 Q 108 130 92 250 Q 76 370 96 486 H 10 Z"
                fill={p.riverFill}
                stroke={p.riverStroke}
                strokeWidth="1.6"
              />
              <path d="M 38 40 Q 48 160 36 280 Q 26 390 40 465" fill="none" stroke={p.riverStroke} strokeOpacity="0.65" strokeWidth="1.2" />
              <path d="M 64 55 Q 76 175 64 295 Q 54 400 66 470" fill="none" stroke={p.riverStroke} strokeOpacity="0.5" strokeWidth="1" />
              <text
                x="48"
                y="250"
                fontSize="13.5"
                fontWeight="700"
                fill={p.riverInk}
                transform="rotate(-90 48 250)"
                textAnchor="middle"
              >
                แม่น้ำน่าน (ทิศตะวันตก)
              </text>

              {/* Outer Complete Temple Boundary (Strictly Contains All Zones) */}
              <rect
                x="110"
                y="24"
                width="666"
                height="456"
                rx="8"
                fill="none"
                stroke={p.frameStroke}
                strokeWidth="1.8"
              />

              {/* River Pier Entrance Stairs */}
              <rect x="88" y="162" width="26" height="36" fill={p.goldFill} fillOpacity="0.28" stroke={p.goldStroke} strokeWidth="1.2" />

              {/* Main Buddhavasa Courtyard (Strictly Top Zone: y=34..312) */}
              <rect
                x="124"
                y="34"
                width="638"
                height="278"
                rx="6"
                fill={p.goldFill}
                fillOpacity="0.08"
                stroke={p.goldStroke}
                strokeWidth="1.6"
              />
              <text x="140" y="54" fontSize="11.5" fontWeight="700" fill={p.goldInk}>
                เขตพุทธาวาสตามแกนตะวันตก–ตะวันออก
              </text>

              {/* Sacred Axis Walkway inside Buddhavasa */}
              <rect x="124" y="168" width="540" height="24" fill={p.goldFill} fillOpacity="0.16" />
              <line x1="124" y1="180" x2="664" y2="180" stroke={p.goldStroke} strokeOpacity="0.45" strokeWidth="1" strokeDasharray="6 4" />

              {/* Viharn Luang Phra Phuttha Chinnarat */}
              <ThaiHallFootprint x={164} y={126} w={132} h={108} p={p} />
              {/* North & South Directional Viharns inside Main Buddhavasa */}
              <ThaiHallFootprint x={194} y={62} w={72} h={40} p={p} />
              <ThaiHallFootprint x={194} y={252} w={72} h={40} p={p} />

              {/* Cloister surrounding Main Prang */}
              <rect
                x="336"
                y="104"
                width="148"
                height="152"
                rx="3"
                fill={p.goldFill}
                fillOpacity="0.15"
                stroke={p.goldStroke}
                strokeWidth="1.5"
              />
              <rect
                x="356"
                y="124"
                width="108"
                height="112"
                rx="2"
                fill={p.courtyardFill}
                stroke={p.goldStroke}
                strokeWidth="1"
              />
              <ThaiChediMandala cx={410} cy={180} r={28} tone={p.goldFill} stroke={p.goldStroke} innerTone={p.goldLight} />

              {/* Phra Attharot Open Pillar Hall */}
              <rect
                x="520"
                y="136"
                width="136"
                height="88"
                rx="3"
                fill={p.goldFill}
                fillOpacity="0.14"
                stroke={p.goldStroke}
                strokeWidth="1.2"
                strokeDasharray="4 2"
              />
              {[538, 564, 590, 616].map((px) => (
                <g key={px}>
                  <circle cx={px} cy={156} r="4.5" fill={p.goldFill} stroke={p.goldStroke} strokeWidth="0.8" />
                  <circle cx={px} cy={204} r="4.5" fill={p.goldFill} stroke={p.goldStroke} strokeWidth="0.8" />
                </g>
              ))}
              <circle cx={638} cy={180} r="10" fill={p.goldFill} fillOpacity="0.45" stroke={p.goldStroke} strokeWidth="1.2" />

              {/* Separate Southern Ubosot Courtyard (Strictly Inside Outer Boundary y=324..468) */}
              <rect
                x="124"
                y="324"
                width="244"
                height="144"
                rx="6"
                fill={p.goldFill}
                fillOpacity="0.08"
                stroke={p.goldStroke}
                strokeWidth="1.5"
              />
              <text x="138" y="343" fontSize="11" fontWeight="700" fill={p.goldInk}>
                เขตพระอุโบสถ (ทิศใต้)
              </text>
              <ThaiHallFootprint x={182} y={362} w={132} h={66} withSima p={p} />

              {/* Sanghavasa & Museum (Strictly Contained Southeast y=324..468, x=382..762) */}
              <rect
                x="382"
                y="324"
                width="380"
                height="144"
                rx="6"
                fill={p.sageFill}
                stroke={p.sageStroke}
                strokeWidth="1.6"
              />
              <text x="398" y="344" fontSize="11" fontWeight="700" fill={p.sageInk}>
                เขตสังฆาวาส & พิพิธภัณฑ์วัดใหญ่ (ภายในกำแพงวัด)
              </text>
              {[408, 492, 576, 660].map((kx) => (
                <g key={kx}>
                  <KutiPavilion x={kx} y={364} w={62} h={30} fill={p.sageFill} stroke={p.sageStroke} />
                  <KutiPavilion x={kx} y={410} w={62} h={30} fill={p.sageFill} stroke={p.sageStroke} />
                </g>
              ))}
              <TreeCluster x={150} y={442} r={11} p={p} />
              <TreeCluster x={694} y={96} r={14} p={p} />
              <TreeCluster x={720} y={248} r={12} p={p} />
            </g>
          )}

          {/* ==================== 3. WAT PHRA THAT DOI SUTHEP MASTERPLAN ==================== */}
          {temple.id === "wat-doi-suthep" && (
            <g>
              {/* Topographic Mountain Contour Rings */}
              <ellipse cx="440" cy="200" rx="345" ry="188" fill="none" stroke={p.sageStroke} strokeOpacity="0.22" strokeWidth="1.2" strokeDasharray="8 5" />
              <ellipse cx="440" cy="200" rx="288" ry="154" fill="none" stroke={p.sageStroke} strokeOpacity="0.28" strokeWidth="1.2" />
              <ellipse cx="440" cy="200" rx="232" ry="124" fill={p.goldFill} fillOpacity="0.06" stroke={p.frameStroke} strokeWidth="1.2" />

              <TreeCluster x={90} y={84} r={15} p={p} />
              <TreeCluster x={144} y={64} r={12} p={p} />
              <TreeCluster x={110} y={348} r={15} p={p} />
              <TreeCluster x={706} y={96} r={14} p={p} />
              <TreeCluster x={726} y={336} r={15} p={p} />
              <TreeCluster x={630} y={422} r={13} p={p} />

              {/* Twin Naga Staircase (306 Steps) */}
              <g>
                <polygon
                  points="52,248 274,174 282,208 60,282"
                  fill={p.goldFill}
                  fillOpacity="0.30"
                  stroke={p.goldStroke}
                  strokeWidth="1.5"
                />
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((s) => {
                  const t = s / 12;
                  const sx = 64 + t * 204;
                  const sy = 250 - t * 68;
                  return (
                    <line
                      key={s}
                      x1={sx}
                      y1={sy}
                      x2={sx + 6}
                      y2={sy + 26}
                      stroke={p.goldStroke}
                      strokeWidth="1"
                    />
                  );
                })}
                <path d="M 48 245 Q 160 202 272 170" fill="none" stroke={p.sageStroke} strokeWidth="3.5" strokeLinecap="round" />
                <path d="M 56 285 Q 168 242 280 210" fill="none" stroke={p.sageStroke} strokeWidth="3.5" strokeLinecap="round" />
                <circle cx="48" cy="245" r="5" fill={p.goldLight} stroke={p.sageStroke} strokeWidth="1.5" />
                <circle cx="56" cy="285" r="5" fill={p.goldLight} stroke={p.sageStroke} strokeWidth="1.5" />
              </g>

              {/* Upper Sacred Octagonal Terrace & Lanna Cloister */}
              <rect
                x="284"
                y="74"
                width="292"
                height="232"
                rx="16"
                fill={p.goldFill}
                fillOpacity="0.14"
                stroke={p.goldStroke}
                strokeWidth="2"
              />
              <rect
                x="306"
                y="94"
                width="248"
                height="192"
                rx="10"
                fill={p.courtyardFill}
                stroke={p.goldStroke}
                strokeWidth="1.2"
              />
              <text x="430" y="64" fontSize="11.5" fontWeight="700" fill={p.goldInk} textAnchor="middle">
                ลานพระบรมธาตุชั้นบน (ถอดรองเท้า • เดินทักษิณาวัตร)
              </text>

              <ThaiHallFootprint x={294} y={96} w={74} h={46} p={p} />

              {/* Central Golden Lanna Chedi + 4 Corner Royal Umbrellas */}
              <ThaiChediMandala cx={432} cy={190} r={34} tone={p.goldFill} stroke={p.goldStroke} innerTone={p.goldLight} />
              {[
                [384, 142],
                [480, 142],
                [384, 238],
                [480, 238],
              ].map(([ux, uy], i) => (
                <g key={i}>
                  <circle cx={ux} cy={uy} r="7" fill={p.goldLight} stroke={p.goldStroke} strokeWidth="1" />
                  <circle cx={ux} cy={uy} r="2.2" fill={p.goldStroke} />
                </g>
              ))}

              {/* Spacious East Panoramic Viewing Terrace (Zero Overlapping Label) */}
              <path
                d="M 576 112 H 662 A 84 84 0 0 1 662 278 H 576 Z"
                fill={p.slateFill}
                stroke={p.slateStroke}
                strokeWidth="1.6"
              />
              <KutiPavilion x={604} y={138} w={54} h={36} fill={p.slateFill} stroke={p.slateStroke} />
              <rect
                x="588"
                y="214"
                width="112"
                height="24"
                rx="12"
                fill={p.courtyardFill}
                stroke={p.slateStroke}
                strokeWidth="1"
              />
              <text x="644" y="230" fontSize="10" fontWeight="700" fill={p.slateInk} textAnchor="middle">
                ชานชมวิวเมืองเชียงใหม่
              </text>

              {/* Lower Terrace Sanghavasa */}
              <rect
                x="196"
                y="334"
                width="376"
                height="132"
                rx="8"
                fill={p.sageFill}
                stroke={p.sageStroke}
                strokeWidth="1.5"
              />
              <text x="214" y="354" fontSize="11" fontWeight="700" fill={p.sageInk}>
                ลานชั้นล่าง • เขตสังฆาวาสและศาลาพัก
              </text>
              {[224, 294, 364, 434, 504].map((kx) => (
                <KutiPavilion key={kx} x={kx} y={376} w={48} h={28} fill={p.sageFill} stroke={p.sageStroke} />
              ))}
              <KutiPavilion x={274} y={418} w={68} h={30} fill={p.sageFill} stroke={p.sageStroke} />
              <KutiPavilion x={410} y={418} w={68} h={30} fill={p.sageFill} stroke={p.sageStroke} />
            </g>
          )}
        </svg>

        {/* Interactive Clickable Pin Overlays */}
        {temple.pins.map((pin) => {
          const isSelected = pin.id === selectedPinId;
          const pinToneClass =
            pin.zoneType === "sanghavasa"
              ? "bg-[#3f6a54] border-[#dcebe2] dark:bg-[#2f6f4f] dark:border-[#9ee5bd]"
              : pin.zoneType === "landmark"
                ? "bg-[#466178] border-[#dce6ef] dark:bg-[#3a5d7c] dark:border-[#a5cae8]"
                : "bg-[#8c6223] border-[#f4e5c8] dark:bg-[#9c6e26] dark:border-[#ecd087]";

          return (
            <button
              key={pin.id}
              type="button"
              onClick={() => onSelectPin(pin)}
              style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
              className={`-translate-x-1/2 -translate-y-1/2 absolute z-10 flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold text-white shadow-md transition-all sm:px-2.5 sm:py-1 sm:text-xs ${pinToneClass} ${
                isSelected ? "scale-115 ring-3 ring-gold-accent" : "hover:scale-105"
              }`}
              title={pin.label}
            >
              <span>{toThaiDigits(pin.num)}</span>
              <span className="hidden md:inline">{pin.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Adaptive Light & Dark Legend */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-4 text-[11px] text-text-secondary">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-[#8c6223] dark:bg-[#c59751]" />
          เขตพุทธาวาส (อุโบสถมีเสมา / วิหาร / เจดีย์)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-[#466178] dark:bg-[#7cb0d8]" />
          ปูชนียวัตถุ & ภูมิทัศน์สำคัญ
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-[#3f6a54] dark:bg-[#71cf9c]" />
          เขตสังฆาวาส (กุฏิสงฆ์)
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
          ข้อแตกต่างระหว่าง <strong className="text-gold-accent">อุโบสถ กับ วิหาร</strong>),
          และสำรวจ <strong className="text-gold-accent">แผนผังจำลองสถาปัตยกรรมของวัดจริง ๓ แห่ง</strong>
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

        {/* Detailed Interactive Architectural SVG Map */}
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
