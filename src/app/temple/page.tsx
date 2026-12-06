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

/**
 * Reusable detailed Thai Ubosot/Viharn top-down footprint with multi-tiered gable roof & optional 8 Sima stones
 */
function ThaiHallFootprint({
  x,
  y,
  w,
  h,
  withSima = false,
  roofTone = "#c59751",
  strokeTone = "#6c4916",
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  withSima?: boolean;
  roofTone?: string;
  strokeTone?: string;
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
      {/* Stepped Plinth / Base */}
      <rect
        x={x - 5}
        y={y - 4}
        width={w + 10}
        height={h + 8}
        rx="2"
        fill="rgba(166, 134, 86, 0.18)"
        stroke={strokeTone}
        strokeWidth="0.9"
      />
      {/* Main Hall Outer Roof */}
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx="1.5"
        fill={roofTone}
        fillOpacity="0.34"
        stroke={strokeTone}
        strokeWidth="1.4"
      />
      {/* Second Tiered Roof */}
      <rect
        x={x + 6}
        y={y + 6}
        width={w - 12}
        height={h - 12}
        rx="1"
        fill={roofTone}
        fillOpacity="0.45"
        stroke={strokeTone}
        strokeWidth="1"
      />
      {/* Third Ridge Crest */}
      <rect
        x={x + 12}
        y={y + 12}
        width={Math.max(10, w - 24)}
        height={Math.max(8, h - 24)}
        fill={roofTone}
        fillOpacity="0.55"
        stroke={strokeTone}
        strokeWidth="0.9"
      />
      {/* Gable Center Ridge Spine */}
      <line
        x1={x + 4}
        y1={cy}
        x2={x + w - 4}
        y2={cy}
        stroke={strokeTone}
        strokeWidth="1.3"
      />
      {/* Front & Back Portico Steps */}
      <rect
        x={x - 7}
        y={cy - 8}
        width="6"
        height="16"
        fill="rgba(140,108,65,0.28)"
        stroke={strokeTone}
        strokeWidth="0.8"
      />
      <rect
        x={x + w + 1}
        y={cy - 8}
        width="6"
        height="16"
        fill="rgba(140,108,65,0.28)"
        stroke={strokeTone}
        strokeWidth="0.8"
      />
      {/* 8 Directional Sima Boundary Stones */}
      {simaPoints.map(([sx, sy], idx) => (
        <polygon
          key={idx}
          points={`${sx},${sy - 3} ${sx + 2.8},${sy} ${sx},${sy + 3} ${sx - 2.8},${sy}`}
          fill="#d9b26a"
          stroke={strokeTone}
          strokeWidth="0.9"
        />
      ))}
    </g>
  );
}

/**
 * Ornate Concentric Chedi / Stupa Mandala Plan
 */
function ThaiChediMandala({
  cx,
  cy,
  r,
  tone = "#c9963f",
  stroke = "#6f4a13",
}: {
  cx: number;
  cy: number;
  r: number;
  tone?: string;
  stroke?: string;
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
        fillOpacity="0.32"
        stroke={stroke}
        strokeWidth="0.9"
      />
      <circle
        cx={cx}
        cy={cy}
        r={r * 0.62}
        fill={tone}
        fillOpacity="0.48"
        stroke={stroke}
        strokeWidth="1.2"
      />
      <circle
        cx={cx}
        cy={cy}
        r={r * 0.3}
        fill="#e2ba6a"
        stroke={stroke}
        strokeWidth="1"
      />
      <circle cx={cx} cy={cy} r={Math.max(2, r * 0.11)} fill={stroke} />
    </g>
  );
}

function TreeCluster({ x, y, r = 9 }: { x: number; y: number; r?: number }) {
  return (
    <g opacity="0.72">
      <circle cx={x} cy={y} r={r} fill="#76967a" stroke="#47664c" strokeWidth="0.8" />
      <circle cx={x + r * 0.65} cy={y + 3} r={r * 0.7} fill="#88a88c" stroke="#47664c" strokeWidth="0.7" />
    </g>
  );
}

function KutiPavilion({ x, y, w = 36, h = 24 }: { x: number; y: number; w?: number; h?: number }) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx="1.5"
        fill="rgba(78, 122, 98, 0.22)"
        stroke="#3e6650"
        strokeWidth="1"
      />
      <line
        x1={x + 4}
        y1={y + h / 2}
        x2={x + w - 4}
        y2={y + h / 2}
        stroke="#3e6650"
        strokeWidth="0.9"
      />
      <line x1={x} y1={y} x2={x + 5} y2={y + h / 2} stroke="#3e6650" strokeWidth="0.6" />
      <line x1={x} y1={y + h} x2={x + 5} y2={y + h / 2} stroke="#3e6650" strokeWidth="0.6" />
      <line x1={x + w} y1={y} x2={x + w - 5} y2={y + h / 2} stroke="#3e6650" strokeWidth="0.6" />
      <line x1={x + w} y1={y + h} x2={x + w - 5} y2={y + h / 2} stroke="#3e6650" strokeWidth="0.6" />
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

      {/* High-Resolution Interactive Architectural Blueprint */}
      <div className="relative mx-auto aspect-[16/10] w-full max-w-4xl rounded-xl border border-[#c7b694] bg-[#fbf7ec] shadow-inner dark:border-[#493e2e] dark:bg-[#1f1b15]">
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
                stroke="rgba(136, 112, 74, 0.11)"
                strokeWidth="0.8"
              />
            </pattern>
          </defs>

          {/* Subtle Drafting Grid */}
          <rect x="0" y="0" width="800" height="500" fill="url(#blueprintGrid)" />

          {/* Cartographic Border Frame */}
          <rect
            x="10"
            y="10"
            width="780"
            height="480"
            rx="6"
            fill="none"
            stroke="rgba(140, 108, 60, 0.35)"
            strokeWidth="1.2"
          />

          {/* Compass Rose (Top-Right) */}
          <g transform="translate(744, 48)" opacity="0.78">
            <circle cx="0" cy="0" r="18" fill="rgba(217, 180, 90, 0.12)" stroke="#8c6830" strokeWidth="1" />
            <polygon points="0,-14 3.5,-3 0,-5 -3.5,-3" fill="#8c6830" />
            <polygon points="0,14 3.5,3 0,5 -3.5,3" fill="rgba(140, 104, 48, 0.35)" />
            <line x1="-14" y1="0" x2="14" y2="0" stroke="#8c6830" strokeWidth="0.9" />
            <text x="0" y="-21" fontSize="9.5" fontWeight="700" fill="#7c5b28" textAnchor="middle">
              น
            </text>
          </g>

          {/* ==================== 1. WAT PHO MASTERPLAN ==================== */}
          {temple.id === "wat-pho" && (
            <g>
              {/* Outer Buddhavasa Compound Wall (Kamphaeng Kaew) */}
              <rect
                x="58"
                y="34"
                width="684"
                height="294"
                rx="6"
                fill="rgba(215, 186, 128, 0.10)"
                stroke="#8c6830"
                strokeWidth="2"
              />
              <rect
                x="66"
                y="42"
                width="668"
                height="278"
                rx="4"
                fill="none"
                stroke="rgba(140, 104, 48, 0.4)"
                strokeWidth="0.9"
                strokeDasharray="6 3"
              />
              <text x="80" y="59" fontSize="11" fontWeight="700" fill="#856129">
                เขตพุทธาวาส (กำแพงแก้ว ๔ ด้าน)
              </text>

              {/* Double Cloister Gallery (พระระเบียงคด 2 ชั้น) around Ubosot */}
              <rect
                x="352"
                y="100"
                width="224"
                height="180"
                rx="3"
                fill="rgba(186, 148, 88, 0.16)"
                stroke="#7a5620"
                strokeWidth="1.6"
              />
              <rect
                x="374"
                y="120"
                width="180"
                height="140"
                rx="2"
                fill="rgba(251, 247, 236, 0.72)"
                stroke="#7a5620"
                strokeWidth="1.1"
              />
              {/* 4 Cloister Gate Pavilions & Corner Viharns */}
              <rect x="450" y="92" width="28" height="22" fill="#c59751" fillOpacity="0.4" stroke="#6c4916" strokeWidth="1" />
              <rect x="450" y="266" width="28" height="22" fill="#c59751" fillOpacity="0.4" stroke="#6c4916" strokeWidth="1" />
              <rect x="344" y="176" width="22" height="28" fill="#c59751" fillOpacity="0.4" stroke="#6c4916" strokeWidth="1" />
              <rect x="562" y="176" width="22" height="28" fill="#c59751" fillOpacity="0.4" stroke="#6c4916" strokeWidth="1" />

              {/* Phra Ubosot in Exact Center with 8 Sima Stones */}
              <ThaiHallFootprint x={410} y={152} w={108} h={76} withSima />

              {/* 4 Royal Mahachedi Courtyard */}
              <rect
                x="220"
                y="126"
                width="104"
                height="128"
                rx="4"
                fill="rgba(201, 150, 63, 0.12)"
                stroke="#856129"
                strokeWidth="1.1"
              />
              <ThaiChediMandala cx={250} cy={162} r={18} />
              <ThaiChediMandala cx={294} cy={162} r={18} />
              <ThaiChediMandala cx={250} cy={218} r={18} />
              <ThaiChediMandala cx={294} cy={218} r={18} />

              {/* Reclining Buddha Viharn (NW Corner) */}
              <ThaiHallFootprint x={106} y={66} w={168} h={52} />

              {/* Phra Mondop Cruciform Scripture Hall */}
              <g transform="translate(336, 276)">
                <rect x="-18" y="-12" width="36" height="24" fill="#c59751" fillOpacity="0.38" stroke="#6c4916" strokeWidth="1.1" />
                <rect x="-12" y="-18" width="24" height="36" fill="#c59751" fillOpacity="0.38" stroke="#6c4916" strokeWidth="1.1" />
                <circle cx="0" cy="0" r="6" fill="#e2ba6a" stroke="#6c4916" strokeWidth="1" />
              </g>

              {/* Belfry & East Pavilions (ศาลาราย) */}
              <ThaiChediMandala cx={622} cy={112} r={14} tone="#6f8799" stroke="#3e5668" />
              <KutiPavilion x={658} y={96} w={42} h={24} />
              <KutiPavilion x={658} y={134} w={42} h={24} />
              <KutiPavilion x={658} y={172} w={42} h={24} />

              {/* Courtyard Trees */}
              <TreeCluster x={104} y={164} r={11} />
              <TreeCluster x={104} y={248} r={12} />
              <TreeCluster x={626} y={258} r={11} />
              <TreeCluster x={690} y={266} r={10} />

              {/* Chetuphon Road Divider */}
              <rect x="26" y="338" width="748" height="26" fill="rgba(128, 120, 108, 0.24)" stroke="rgba(100, 92, 80, 0.45)" strokeWidth="1" />
              <line x1="38" y1="351" x2="762" y2="351" stroke="rgba(255,255,255,0.45)" strokeWidth="1" strokeDasharray="10 8" />
              <text x="400" y="355" fontSize="10" fontWeight="700" fill="#5b5245" textAnchor="middle">
                ถนนเชตุพน (แบ่งเขตพุทธาวาส ↔ เขตสังฆาวาส)
              </text>

              {/* Sanghavasa Courtyard (Bottom) */}
              <rect
                x="58"
                y="374"
                width="684"
                height="104"
                rx="6"
                fill="rgba(63, 106, 84, 0.11)"
                stroke="#3f6a54"
                strokeWidth="1.5"
              />
              <text x="74" y="392" fontSize="10.5" fontWeight="700" fill="#355c47">
                เขตสังฆาวาส (หมู่กุฏิสงฆ์ & โรงเรียนพระปริยัติธรรม)
              </text>
              {[110, 174, 238, 302, 466, 530, 594, 658].map((kx) => (
                <g key={kx}>
                  <KutiPavilion x={kx} y={404} w={46} h={24} />
                  <KutiPavilion x={kx} y={440} w={46} h={24} />
                </g>
              ))}
              <TreeCluster x={392} y={432} r={12} />
            </g>
          )}

          {/* ==================== 2. WAT YAI PHITSANULOK MASTERPLAN ==================== */}
          {temple.id === "wat-yai-phitsanulok" && (
            <g>
              {/* Flowing Nan River on West Flank */}
              <path
                d="M 10 14 H 92 Q 108 130 92 250 Q 76 370 96 486 H 10 Z"
                fill="rgba(96, 146, 174, 0.24)"
                stroke="#4f7c96"
                strokeWidth="1.5"
              />
              <path d="M 38 40 Q 48 160 36 280 Q 26 390 40 465" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1.2" />
              <path d="M 64 55 Q 76 175 64 295 Q 54 400 66 470" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="1" />
              <text
                x="48"
                y="250"
                fontSize="13"
                fontWeight="700"
                fill="#2e5973"
                transform="rotate(-90 48 250)"
                textAnchor="middle"
              >
                แม่น้ำน่าน (ทิศตะวันตก)
              </text>

              {/* River Pier Entrance Stairs */}
              <rect x="88" y="182" width="26" height="36" fill="rgba(166, 134, 86, 0.25)" stroke="#7c561f" strokeWidth="1.2" />

              {/* East-West Ceremonial Stone Processional Axis */}
              <rect
                x="114"
                y="188"
                width="546"
                height="24"
                fill="rgba(196, 176, 138, 0.28)"
              />
              <line x1="114" y1="200" x2="660" y2="200" stroke="rgba(140, 104, 48, 0.45)" strokeWidth="1" strokeDasharray="6 4" />

              {/* Buddhavasa Courtyard Enclosure */}
              <rect
                x="126"
                y="42"
                width="628"
                height="378"
                rx="6"
                fill="rgba(215, 186, 128, 0.08)"
                stroke="#8c6830"
                strokeWidth="1.6"
              />
              <text x="142" y="62" fontSize="11" fontWeight="700" fill="#856129">
                เขตพุทธาวาสตามแกนตะวันตก–ตะวันออก
              </text>

              {/* Viharn Luang Phra Phuttha Chinnarat (West Front) */}
              <ThaiHallFootprint x={160} y={146} w={132} h={108} />
              {/* North & South Directional Viharns */}
              <ThaiHallFootprint x={190} y={78} w={72} h={42} />
              <ThaiHallFootprint x={190} y={280} w={72} h={42} />

              {/* Cloister surrounding Main Prang */}
              <rect
                x="336"
                y="124"
                width="148"
                height="152"
                rx="3"
                fill="rgba(186, 148, 88, 0.16)"
                stroke="#7a5620"
                strokeWidth="1.5"
              />
              <rect
                x="356"
                y="144"
                width="108"
                height="112"
                rx="2"
                fill="rgba(251, 247, 236, 0.72)"
                stroke="#7a5620"
                strokeWidth="1"
              />
              {/* 12-Indented Main Prang */}
              <ThaiChediMandala cx={410} cy={200} r={28} />

              {/* Phra Attharot Open Pillar Hall (9-Bay Ruin Columns) */}
              <rect
                x="518"
                y="156"
                width="134"
                height="88"
                rx="3"
                fill="rgba(166, 134, 86, 0.15)"
                stroke="#7a5620"
                strokeWidth="1.2"
                strokeDasharray="4 2"
              />
              {[536, 562, 588, 614].map((px) => (
                <g key={px}>
                  <circle cx={px} cy={176} r="4.5" fill="#9c7338" />
                  <circle cx={px} cy={224} r="4.5" fill="#9c7338" />
                </g>
              ))}
              <circle cx={634} cy={200} r="10" fill="#c59751" fillOpacity="0.45" stroke="#6c4916" strokeWidth="1.2" />

              {/* Phra Ubosot South with 8 Sima Stones */}
              <ThaiHallFootprint x={208} y={338} w={128} h={64} withSima />

              {/* Sanghavasa & Museum Southeast Corner */}
              <rect
                x="408"
                y="324"
                width="328"
                height="142"
                rx="6"
                fill="rgba(63, 106, 84, 0.11)"
                stroke="#3f6a54"
                strokeWidth="1.5"
              />
              <text x="424" y="344" fontSize="10.5" fontWeight="700" fill="#355c47">
                เขตสังฆาวาส & พิพิธภัณฑ์วัดใหญ่
              </text>
              {[436, 504, 572, 640].map((kx) => (
                <g key={kx}>
                  <KutiPavilion x={kx} y={362} w={52} h={28} />
                  <KutiPavilion x={kx} y={406} w={52} h={28} />
                </g>
              ))}
              <TreeCluster x={154} y={372} r={13} />
              <TreeCluster x={690} y={108} r={14} />
              <TreeCluster x={718} y={252} r={12} />
            </g>
          )}

          {/* ==================== 3. WAT PHRA THAT DOI SUTHEP MASTERPLAN ==================== */}
          {temple.id === "wat-doi-suthep" && (
            <g>
              {/* Topographic Mountain Contour Rings */}
              <ellipse cx="440" cy="200" rx="340" ry="185" fill="none" stroke="rgba(94, 128, 96, 0.16)" strokeWidth="1.2" strokeDasharray="8 5" />
              <ellipse cx="440" cy="200" rx="285" ry="152" fill="none" stroke="rgba(94, 128, 96, 0.22)" strokeWidth="1.2" />
              <ellipse cx="440" cy="200" rx="230" ry="122" fill="rgba(215, 186, 128, 0.08)" stroke="rgba(140, 104, 48, 0.3)" strokeWidth="1.2" />

              {/* Surrounding Doi Mountain Trees */}
              <TreeCluster x={90} y={84} r={15} />
              <TreeCluster x={144} y={64} r={12} />
              <TreeCluster x={110} y={348} r={15} />
              <TreeCluster x={694} y={96} r={14} />
              <TreeCluster x={712} y={328} r={15} />
              <TreeCluster x={620} y={418} r={13} />

              {/* Twin Naga Staircase (306 Steps) Ascending from West Lower Slope */}
              <g>
                <polygon
                  points="52,248 274,174 282,208 60,282"
                  fill="rgba(196, 176, 138, 0.42)"
                  stroke="#7c561f"
                  strokeWidth="1.5"
                />
                {/* Stair steps */}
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
                      stroke="#8c6830"
                      strokeWidth="1"
                    />
                  );
                })}
                {/* Twin Naga Railing Curves */}
                <path d="M 48 245 Q 160 202 272 170" fill="none" stroke="#3f6a54" strokeWidth="3.5" strokeLinecap="round" />
                <path d="M 56 285 Q 168 242 280 210" fill="none" stroke="#3f6a54" strokeWidth="3.5" strokeLinecap="round" />
                <circle cx="48" cy="245" r="5" fill="#d9b26a" stroke="#3f6a54" strokeWidth="1.5" />
                <circle cx="56" cy="285" r="5" fill="#d9b26a" stroke="#3f6a54" strokeWidth="1.5" />
              </g>

              {/* Upper Sacred Octagonal Terrace & Lanna Cloister Gallery */}
              <rect
                x="284"
                y="74"
                width="292"
                height="232"
                rx="16"
                fill="rgba(226, 186, 106, 0.14)"
                stroke="#856129"
                strokeWidth="2"
              />
              <rect
                x="306"
                y="94"
                width="248"
                height="192"
                rx="10"
                fill="rgba(251, 247, 236, 0.78)"
                stroke="#856129"
                strokeWidth="1.2"
              />
              <text x="430" y="64" fontSize="11" fontWeight="700" fill="#856129" textAnchor="middle">
                ลานพระบรมธาตุชั้นบน (ถอดรองเท้า • เดินทักษิณาวัตร)
              </text>

              {/* Lanna Viharn Luang (North Side of Gallery) */}
              <ThaiHallFootprint x={294} y={96} w={74} h={46} />

              {/* Central Golden Lanna Chedi + 4 Corner Royal Umbrellas (ฉัตร ๔ มุม) */}
              <ThaiChediMandala cx={432} cy={190} r={34} tone="#d49e35" stroke="#784f10" />
              {[
                [384, 142],
                [480, 142],
                [384, 238],
                [480, 238],
              ].map(([ux, uy], i) => (
                <g key={i}>
                  <circle cx={ux} cy={uy} r="7" fill="#e5c16c" stroke="#784f10" strokeWidth="1" />
                  <circle cx={ux} cy={uy} r="2.2" fill="#784f10" />
                </g>
              ))}

              {/* East Panoramic Viewing Terrace & Phra Chao Than Jai Pavilion */}
              <path
                d="M 576 118 H 652 A 76 76 0 0 1 652 262 H 576 Z"
                fill="rgba(70, 97, 120, 0.12)"
                stroke="#466178"
                strokeWidth="1.5"
              />
              <KutiPavilion x={604} y={168} w={54} h={38} />
              <text x="640" y="246" fontSize="9.5" fontWeight="700" fill="#466178" textAnchor="middle">
                ชานชมวิวเมืองเชียงใหม่
              </text>

              {/* Lower Terrace Sanghavasa */}
              <rect
                x="196"
                y="334"
                width="376"
                height="132"
                rx="8"
                fill="rgba(63, 106, 84, 0.11)"
                stroke="#3f6a54"
                strokeWidth="1.5"
              />
              <text x="214" y="354" fontSize="10.5" fontWeight="700" fill="#355c47">
                ลานชั้นล่าง • เขตสังฆาวาสและศาลาพัก
              </text>
              {[224, 294, 364, 434, 504].map((kx) => (
                <KutiPavilion key={kx} x={kx} y={376} w={48} h={28} />
              ))}
              <KutiPavilion x={274} y={418} w={68} h={30} />
              <KutiPavilion x={410} y={418} w={68} h={30} />
            </g>
          )}
        </svg>

        {/* Interactive Clickable Pin Overlays (Soothing Eye-Friendly Bronze, Slate & Sage Palette) */}
        {temple.pins.map((pin) => {
          const isSelected = pin.id === selectedPinId;
          const pinToneClass =
            pin.zoneType === "sanghavasa"
              ? "bg-[#3f6a54] border-[#dcebe2]"
              : pin.zoneType === "landmark"
                ? "bg-[#466178] border-[#dce6ef]"
                : "bg-[#8c6223] border-[#f4e5c8]";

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

      {/* Soothing Legend */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-4 text-[11px] text-text-secondary">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-[#8c6223]" />
          เขตพุทธาวาส (อุโบสถมีเสมา / วิหาร / เจดีย์)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-[#466178]" />
          ปูชนียวัตถุ & ภูมิทัศน์สำคัญ
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-[#3f6a54]" />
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
          ข้อแตกต่างระหว่าง <strong className="text-gold-accent">อุโบสถ vs วิหาร</strong>),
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
