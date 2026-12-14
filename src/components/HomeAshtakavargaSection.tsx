"use client";

import React, { useMemo, useState } from "react";
import { useAstroStore } from "../store/useAstroStore";
import { calculateAshtakavarga } from "../engine/ashtakavarga";
import { RASHIS } from "../engine/constants";

const BAV_ORDER = [
  "Sun",
  "Moon",
  "Mars",
  "Mercury",
  "Jupiter",
  "Venus",
  "Saturn",
  "Lagna",
] as const;

const NORTH_COORDS: Record<
  number,
  {
    rashi: { x: number; y: number };
    bindu: { x: number; y: number };
    label: { x: number; y: number };
  }
> = {
  1: { rashi: { x: 150, y: 42 }, bindu: { x: 150, y: 78 }, label: { x: 150, y: 105 } },
  2: { rashi: { x: 75, y: 13 }, bindu: { x: 75, y: 36 }, label: { x: 75, y: 56 } },
  3: { rashi: { x: 20, y: 48 }, bindu: { x: 32, y: 78 }, label: { x: 22, y: 104 } },
  4: { rashi: { x: 75, y: 118 }, bindu: { x: 75, y: 152 }, label: { x: 75, y: 178 } },
  5: { rashi: { x: 20, y: 198 }, bindu: { x: 32, y: 228 }, label: { x: 22, y: 254 } },
  6: { rashi: { x: 75, y: 289 }, bindu: { x: 75, y: 268 }, label: { x: 75, y: 246 } },
  7: { rashi: { x: 150, y: 192 }, bindu: { x: 150, y: 228 }, label: { x: 150, y: 254 } },
  8: { rashi: { x: 225, y: 289 }, bindu: { x: 225, y: 268 }, label: { x: 225, y: 246 } },
  9: { rashi: { x: 280, y: 198 }, bindu: { x: 268, y: 228 }, label: { x: 278, y: 254 } },
  10: { rashi: { x: 225, y: 118 }, bindu: { x: 225, y: 152 }, label: { x: 225, y: 178 } },
  11: { rashi: { x: 280, y: 48 }, bindu: { x: 268, y: 78 }, label: { x: 278, y: 104 } },
  12: { rashi: { x: 225, y: 13 }, bindu: { x: 225, y: 36 }, label: { x: 225, y: 56 } },
};

const SOUTH_GRID_POSITIONS: { rashiIdx: number; col: number; row: number }[] = [
  { rashiIdx: 11, col: 1, row: 1 },
  { rashiIdx: 0, col: 2, row: 1 },
  { rashiIdx: 1, col: 3, row: 1 },
  { rashiIdx: 2, col: 4, row: 1 },
  { rashiIdx: 10, col: 1, row: 2 },
  { rashiIdx: 3, col: 4, row: 2 },
  { rashiIdx: 9, col: 1, row: 3 },
  { rashiIdx: 4, col: 4, row: 3 },
  { rashiIdx: 8, col: 1, row: 4 },
  { rashiIdx: 7, col: 2, row: 4 },
  { rashiIdx: 6, col: 3, row: 4 },
  { rashiIdx: 5, col: 4, row: 4 },
];

function getBinduSvgFill(val: number, isSAV: boolean): string {
  if (isSAV) {
    if (val >= 30) return "#34d399"; // emerald-400
    if (val >= 28) return "#fcd34d"; // amber-300
    if (val >= 25) return "#e2e8f0"; // slate-200
    return "#fb7185"; // rose-400
  }
  if (val === 0) return "#fb7185"; // rose-400 (Shunya)
  if (val >= 5) return "#34d399"; // emerald-400
  if (val === 4) return "#fcd34d"; // amber-300
  return "#fda4af"; // rose-300
}

function getSouthCellClass(val: number, isSAV: boolean, isLagna: boolean): string {
  const lagnaRing = isLagna ? "ring-1 ring-inset ring-amber-400/80" : "";
  if (isSAV) {
    if (val >= 30) return `bg-emerald-950/45 text-emerald-300 ${lagnaRing}`;
    if (val >= 28) return `bg-amber-950/40 text-amber-300 ${lagnaRing}`;
    if (val >= 25) return `bg-slate-900/75 text-slate-200 ${lagnaRing}`;
    return `bg-rose-950/45 text-rose-300 ${lagnaRing}`;
  }
  if (val === 0) return `bg-rose-950/75 text-rose-300 ${lagnaRing}`;
  if (val >= 5) return `bg-emerald-950/40 text-emerald-300 ${lagnaRing}`;
  if (val === 4) return `bg-amber-950/30 text-amber-300 ${lagnaRing}`;
  return `bg-slate-900/65 text-rose-200 ${lagnaRing}`;
}

interface AshtakavargaGridChartProps {
  title: string;
  centerLabel: string;
  centerSublabel: string;
  rashiBindus: number[];
  houseBindus: number[];
  lagnaRashiIndex: number;
  chartType: "north" | "south";
  labelMode: "signs" | "houses";
  isSAV: boolean;
  compact?: boolean;
  accentStroke?: string;
}

function AshtakavargaGridChart({
  title,
  centerLabel,
  centerSublabel,
  rashiBindus,
  houseBindus,
  lagnaRashiIndex,
  chartType,
  labelMode,
  isSAV,
  compact = false,
  accentStroke = "#f59e0b",
}: AshtakavargaGridChartProps) {
  if (chartType === "south") {
    return (
      <div className="w-full aspect-square bg-[#060a14] rounded-xl border border-amber-500/45 p-1 overflow-hidden">
        <div className="grid grid-cols-4 grid-rows-4 w-full h-full gap-[1px] bg-slate-800/70 rounded-lg overflow-hidden">
          {SOUTH_GRID_POSITIONS.map(({ rashiIdx, col, row }) => {
            const rashi = RASHIS[rashiIdx];
            const houseNum = ((rashiIdx - lagnaRashiIndex + 12) % 12) + 1;
            const val = rashiBindus[rashiIdx] ?? 0;
            const isLagna = rashiIdx === lagnaRashiIndex;

            return (
              <div
                key={rashiIdx}
                style={{ gridColumn: col, gridRow: row }}
                title={`${title}: ${val} bindu${val === 1 ? "" : "s"} in ${rashi.englishName} (H${houseNum})`}
                className={`flex flex-col items-center justify-center p-0.5 select-none ${getSouthCellClass(
                  val,
                  isSAV,
                  isLagna
                )}`}
              >
                <span
                  className={`font-mono leading-none text-slate-400 ${
                    compact ? "text-[7px]" : "text-[9px]"
                  }`}
                >
                  {labelMode === "houses" ? `H${houseNum}` : rashiIdx + 1}
                  {isLagna && !compact ? "·L" : ""}
                </span>
                <span
                  className={`font-mono font-extrabold leading-tight ${
                    compact ? "text-xs sm:text-sm" : "text-lg sm:text-xl"
                  }`}
                >
                  {val}
                </span>
                {!compact && (
                  <span className="text-[8px] font-semibold text-slate-400/90 leading-none truncate max-w-full px-0.5">
                    {labelMode === "houses" ? rashi.englishName.slice(0, 3) : `H${houseNum}`}
                  </span>
                )}
              </div>
            );
          })}

          {/* Hollow 2x2 Center */}
          <div className="col-start-2 col-span-2 row-start-2 row-span-2 bg-[#030712] flex flex-col items-center justify-center text-center px-1 select-none">
            <span
              className={`font-extrabold text-slate-100 leading-tight ${
                compact ? "text-[11px]" : "text-sm"
              }`}
            >
              {centerLabel}
            </span>
            <span
              className={`font-mono font-bold text-amber-400 mt-0.5 ${
                compact ? "text-[9px]" : "text-xs"
              }`}
            >
              {centerSublabel}
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full aspect-square bg-[#060a14] rounded-xl border border-slate-800/90 p-1.5 shadow-inner flex items-center justify-center">
      <svg
        viewBox="0 0 300 300"
        className="w-full h-full select-none"
        role="img"
        aria-label={`${title} ${chartType} Indian Ashtakavarga chart`}
      >
        <rect
          x="1"
          y="1"
          width="298"
          height="298"
          fill="none"
          stroke={accentStroke}
          strokeOpacity="0.65"
          strokeWidth={compact ? "2.4" : "2"}
        />
        <line
          x1="1"
          y1="1"
          x2="299"
          y2="299"
          stroke={accentStroke}
          strokeOpacity="0.38"
          strokeWidth={compact ? "1.6" : "1.3"}
        />
        <line
          x1="299"
          y1="1"
          x2="1"
          y2="299"
          stroke={accentStroke}
          strokeOpacity="0.38"
          strokeWidth={compact ? "1.6" : "1.3"}
        />
        <polygon
          points="150,1 299,150 150,299 1,150"
          fill="none"
          stroke={accentStroke}
          strokeOpacity="0.58"
          strokeWidth={compact ? "1.9" : "1.6"}
        />
        {/* Subtle H1 highlight */}
        <polygon
          points="150,1 225,75 150,150 75,75"
          fill="#022c22"
          fillOpacity={isSAV ? "0.28" : "0.18"}
        />

        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((houseNum) => {
          const layout = NORTH_COORDS[houseNum];
          const rashiIdx = (lagnaRashiIndex + houseNum - 1) % 12;
          const rashi = RASHIS[rashiIdx];
          const val = houseBindus[houseNum - 1] ?? 0;
          const isZeroBav = !isSAV && val === 0;
          const fill = getBinduSvgFill(val, isSAV);

          const cornerText =
            labelMode === "houses" ? `H${houseNum}` : `${rashiIdx + 1}`;

          return (
            <g key={houseNum}>
              <title>
                {`${title}: ${val} bindu${val === 1 ? "" : "s"} in ${rashi.englishName} (H${houseNum})`}
              </title>

              <text
                x={layout.rashi.x}
                y={layout.rashi.y}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="#94a3b8"
                fontSize={compact ? "11.5" : "11"}
                fontWeight="700"
                className="font-mono"
              >
                {compact ? cornerText : labelMode === "houses" ? `H${houseNum}` : `${rashi.symbol} ${rashiIdx + 1}`}
              </text>

              <text
                x={layout.bindu.x}
                y={layout.bindu.y}
                textAnchor="middle"
                dominantBaseline="middle"
                fill={fill}
                fontSize={compact ? (isZeroBav ? "24" : "23") : "21"}
                fontWeight={isZeroBav || (isSAV && val >= 28) ? "900" : "800"}
                className="font-mono"
              >
                {val}
              </text>

              {!compact && (
                <text
                  x={layout.label.x}
                  y={layout.label.y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill={isZeroBav ? "#fb7185" : houseNum === 1 ? "#34d399" : "#64748b"}
                  fontSize="9.5"
                  fontWeight="700"
                  className="font-mono"
                >
                  {houseNum === 1
                    ? labelMode === "houses"
                      ? rashi.englishName.slice(0, 3).toUpperCase()
                      : "LAGNA"
                    : labelMode === "houses"
                    ? rashi.englishName.slice(0, 3)
                    : `H${houseNum}`}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default function HomeAshtakavargaSection() {
  const { ephemeris, setViewMode } = useAstroStore();
  const [chartType, setChartType] = useState<"north" | "south">("north");
  const [labelMode, setLabelMode] = useState<"signs" | "houses">("signs");

  const avResult = useMemo(() => {
    if (!ephemeris) return null;
    return calculateAshtakavarga(ephemeris);
  }, [ephemeris]);

  const savStats = useMemo(() => {
    if (!avResult) return null;
    let maxVal = -Infinity;
    let maxIdx = 0;
    let minVal = Infinity;
    let minIdx = 0;
    avResult.sarvaHouseBindus.forEach((v, i) => {
      if (v > maxVal) {
        maxVal = v;
        maxIdx = i;
      }
      if (v < minVal) {
        minVal = v;
        minIdx = i;
      }
    });
    return {
      maxHouse: maxIdx + 1,
      maxVal,
      maxSign: RASHIS[(avResult.lagnaRashiIndex + maxIdx) % 12].englishName,
      minHouse: minIdx + 1,
      minVal,
      minSign: RASHIS[(avResult.lagnaRashiIndex + minIdx) % 12].englishName,
    };
  }, [avResult]);

  if (!ephemeris || !avResult || !savStats) return null;

  const lagnaRashiIndex = avResult.lagnaRashiIndex;

  return (
    <section
      aria-label="Ashtakavarga Charts"
      className="glass-panel p-4 sm:p-5 rounded-2xl border border-slate-800 shadow-2xl w-full max-w-full min-w-0 flex flex-col gap-4"
    >
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="text-lg text-amber-400 shrink-0">☸</span>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-extrabold text-slate-100 tracking-tight truncate">
              Ashtakavarga Charts (अष्टकवर्ग)
            </h2>
            <p className="text-[11px] text-slate-400 truncate">
              Sarvashtakavarga ({avResult.totalSAV} Bindus) &amp; Bhinnashtakavarga of all 7 Grahas + Lagna
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* North / South Switch */}
          <div className="flex bg-slate-900 p-0.5 rounded-xl border border-slate-800 text-[11px] font-bold">
            <button
              type="button"
              onClick={() => setChartType("north")}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                chartType === "north"
                  ? "bg-amber-500 text-slate-950 shadow"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              North (Diamond)
            </button>
            <button
              type="button"
              onClick={() => setChartType("south")}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                chartType === "south"
                  ? "bg-amber-500 text-slate-950 shadow"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              South (Box)
            </button>
          </div>

          {/* Sign / House Label Switch */}
          <div className="flex bg-slate-900 p-0.5 rounded-xl border border-slate-800 text-[11px] font-bold">
            <button
              type="button"
              onClick={() => setLabelMode("signs")}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                labelMode === "signs"
                  ? "bg-indigo-500 text-white shadow"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              By Sign
            </button>
            <button
              type="button"
              onClick={() => setLabelMode("houses")}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                labelMode === "houses"
                  ? "bg-indigo-500 text-white shadow"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              By House
            </button>
          </div>

          <button
            type="button"
            onClick={() => setViewMode("ashtakavarga")}
            className="px-3 py-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:border-amber-400/70 hover:text-amber-300 text-slate-200 text-[11px] font-bold transition-all cursor-pointer"
          >
            Full Ashtakavarga ↗
          </button>
        </div>
      </div>

      {/* Left: Sarvashtakavarga (SAV) | Right: All Bhinnashtakavarga (BAV) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start min-w-0">
        {/* LEFT — Sarvashtakavarga (SAV) */}
        <div className="lg:col-span-5 flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-950/75 p-4 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-xs sm:text-sm font-extrabold uppercase tracking-wide text-amber-300">
                Sarvashtakavarga (SAV)
              </h3>
              <p className="text-[10.5px] text-slate-400">
                Lagna: <strong className="text-slate-200">{RASHIS[lagnaRashiIndex].englishName}</strong>{" "}
                ({RASHIS[lagnaRashiIndex].sanskritName})
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/40 text-amber-300 font-mono text-xs font-black">
              {avResult.totalSAV} Bindus
            </span>
          </div>

          <div className="w-full max-w-[390px] mx-auto">
            <AshtakavargaGridChart
              title="Sarvashtakavarga (SAV)"
              centerLabel="SAV Total"
              centerSublabel={`${avResult.totalSAV} Bindus`}
              rashiBindus={avResult.sarvaRashiBindus}
              houseBindus={avResult.sarvaHouseBindus}
              lagnaRashiIndex={lagnaRashiIndex}
              chartType={chartType}
              labelMode={labelMode}
              isSAV={true}
            />
          </div>

          {/* SAV Threshold Legend + Peak/Lowest */}
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[10px] font-mono text-slate-400">
            <span className="text-emerald-300 font-bold">≥30 Strong</span>
            <span className="text-amber-300 font-bold">28–29 Good</span>
            <span className="text-slate-200">25–27 Avg</span>
            <span className="text-rose-400 font-bold">&lt;25 Weak</span>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800/80 text-[11px] font-mono">
            <div className="rounded-lg border border-emerald-500/30 bg-emerald-950/20 px-2.5 py-1.5">
              <div className="text-[9.5px] uppercase text-emerald-400/90 font-sans font-bold">Peak House</div>
              <div className="text-slate-100 font-bold">
                H{savStats.maxHouse} ({savStats.maxSign}) ·{" "}
                <span className="text-emerald-300">{savStats.maxVal}</span>
              </div>
            </div>
            <div className="rounded-lg border border-rose-500/30 bg-rose-950/20 px-2.5 py-1.5">
              <div className="text-[9.5px] uppercase text-rose-400/90 font-sans font-bold">Lowest House</div>
              <div className="text-slate-100 font-bold">
                H{savStats.minHouse} ({savStats.minSign}) ·{" "}
                <span className="text-rose-300">{savStats.minVal}</span>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT — Bhinnashtakavarga (BAV) of All Planets + Lagna */}
        <div className="lg:col-span-7 flex flex-col gap-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <h3 className="text-xs sm:text-sm font-extrabold uppercase tracking-wide text-slate-200">
              Bhinnashtakavarga (BAV) — All Planets &amp; Lagna
            </h3>
            <div className="flex items-center gap-2.5 text-[10px] font-mono text-slate-400">
              <span className="text-emerald-300 font-bold">≥5 Strong</span>
              <span className="text-amber-300 font-bold">4 Avg</span>
              <span className="text-rose-300 font-bold">1–3 Low</span>
              <span className="text-rose-400 font-black">0 Shunya</span>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4 gap-3 min-w-0">
            {BAV_ORDER.map((key) => {
              const detail = avResult.bav[key];
              if (!detail) return null;
              const zeroCount = detail.rashiBindus.filter((v) => v === 0).length;

              return (
                <div
                  key={key}
                  className="rounded-xl border border-slate-800/90 bg-slate-950/75 p-2.5 flex flex-col gap-2 hover:border-amber-500/40 transition-colors min-w-0"
                >
                  <div className="flex items-center justify-between gap-1 min-w-0">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span
                        className="text-xs font-bold shrink-0"
                        style={{ color: detail.color }}
                      >
                        {detail.symbol}
                      </span>
                      <span className="text-[11px] font-bold text-slate-100 truncate">
                        {detail.planetName}
                      </span>
                    </div>
                    <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700/80 font-mono text-[10px] font-bold text-amber-300 shrink-0">
                      {detail.totalBindus}
                    </span>
                  </div>

                  <AshtakavargaGridChart
                    title={`${detail.planetName} BAV`}
                    centerLabel={detail.symbol}
                    centerSublabel={`${detail.totalBindus}B`}
                    rashiBindus={detail.rashiBindus}
                    houseBindus={detail.houseBindus}
                    lagnaRashiIndex={lagnaRashiIndex}
                    chartType={chartType}
                    labelMode={labelMode}
                    isSAV={false}
                    compact={true}
                    accentStroke={detail.color}
                  />

                  <div className="flex items-center justify-between text-[9.5px] font-mono text-slate-400">
                    <span className="truncate">{detail.sanskritName}</span>
                    {zeroCount > 0 ? (
                      <span className="text-rose-400 font-bold shrink-0">
                        {zeroCount} Shunya
                      </span>
                    ) : (
                      <span className="text-emerald-400/80 shrink-0">
                        Max {Math.max(...detail.rashiBindus)}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
