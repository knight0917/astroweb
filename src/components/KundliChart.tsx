"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useAstroStore } from "../store/useAstroStore";
import { RASHIS } from "../engine/constants";
import { calculateJaiminiKarakas } from "../engine/jaimini";
import { calculateInduLagna, calculateBhagyaBindu } from "../engine/samirTripathiSuite";
import {
  AspectRay,
  calculateGrahaDrishtis,
  calculateRashiDrishtis,
  NORTH_HOUSE_CENTERS,
  SOUTH_RASHI_CENTERS,
} from "../engine/aspectRays";
import { calculateVedicEphemeris } from "../engine/ephemeris";
import { VARGA_DEFINITIONS, type VargaId } from "../engine/shodashavarga";
import { buildKundliChartScene, VARGA_ORDER, type KundliChartMode } from "../engine/kundliMode";
import { formatUtcDateToLocalParts, resolveTimezoneOffset } from "../engine/timeUtils";
import UpagrahaToggleButton from "./UpagrahaToggleButton";

export interface ActiveHoverEntity {
  id: string;
  aspectPlanetId?: string;
  name: string;
  fullName: string;
  house: number;
  rashiIndex: number;
  deg: number;
  isPlanet: boolean;
  pointType?: "IL" | "BB";
  color?: string;
}

function KundliChart() {
  const [chartType, setChartType] = useState<"north" | "south">("north");
  const [aspectMode, setAspectMode] = useState<"all" | "graha" | "rashi" | "off">("all");
  const [hoveredEntity, setHoveredEntity] = useState<ActiveHoverEntity | null>(null);
  const [showKarakaTable, setShowKarakaTable] = useState(true);
  const [selectedVarga, setSelectedVarga] = useState<VargaId>("D1");
  const [isTransitMode, setIsTransitMode] = useState<boolean>(false);
  const [transitAnchor, setTransitAnchor] = useState<"lagna" | "moon">("lagna");
  const [includeNatalInTransit, setIncludeNatalInTransit] = useState<boolean>(true);
  const [transitNow, setTransitNow] = useState<Date>(() => new Date());

  const {
    ephemeris,
    location,
    ayanamsha,
    houseSystem,
    nodeType,
    currentDate,
    showModernPlanets,
    showUpagrahas,
    selectedEntityId,
    setSelectedEntityId,
    setActiveVargaId,
    setViewMode,
    chartRotationHouse,
    chartReferenceLagna,
    setChartRotationHouse,
    resetChartRotation,
  } = useAstroStore();

  const rotatedHouse = chartRotationHouse;
  const setRotatedHouse = setChartRotationHouse;
  const isD1Mode = !isTransitMode && selectedVarga === "D1";

  // Snap back to D1 if the user selects a D1 Special Reference Lagna in the right table
  useEffect(() => {
    if (chartReferenceLagna) {
      setIsTransitMode(false);
      setSelectedVarga("D1");
    }
  }, [chartReferenceLagna]);

  // Refresh live transit clock when DOB/chart updates while viewing transits
  const openedDobMs = currentDate instanceof Date ? currentDate.getTime() : 0;
  useEffect(() => {
    setHoveredEntity(null);
    if (isTransitMode) {
      setTransitNow(new Date());
    }
  }, [openedDobMs, isTransitMode]);

  const jaimini = useMemo(() => calculateJaiminiKarakas(ephemeris), [ephemeris]);
  const induLagna = useMemo(() => calculateInduLagna(ephemeris), [ephemeris]);
  const bhagyaBindu = useMemo(() => calculateBhagyaBindu(ephemeris), [ephemeris]);

  const transitEphemeris = useMemo(() => {
    if (!isTransitMode) return null;
    return calculateVedicEphemeris(transitNow, location, ayanamsha, houseSystem, nodeType);
  }, [isTransitMode, transitNow, location, ayanamsha, houseSystem, nodeType]);

  const chartMode: KundliChartMode = useMemo(
    () =>
      isTransitMode
        ? { kind: "transit", anchor: transitAnchor, includeNatal: includeNatalInTransit }
        : { kind: "varga", vargaId: selectedVarga },
    [isTransitMode, transitAnchor, includeNatalInTransit, selectedVarga]
  );

  const scene = useMemo(
    () =>
      buildKundliChartScene({
        mode: chartMode,
        natalEphemeris: ephemeris,
        transitEphemeris,
        showUpagrahas,
        showModernPlanets,
        jaimini,
        induLagna,
        bhagyaBindu,
      }),
    [chartMode, ephemeris, transitEphemeris, showUpagrahas, showModernPlanets, jaimini, induLagna, bhagyaBindu]
  );

  const ascRashiIndex = scene.baseAscRashiIndex;
  const effectiveAscRashiIndex = (ascRashiIndex + (rotatedHouse - 1)) % 12;
  const houseOccupants = scene.houseOccupants;

  const activeReferenceLagna = isD1Mode ? chartReferenceLagna : null;

  const tzLabel = useMemo(() => {
    const offset = resolveTimezoneOffset(location);
    return `UTC${offset >= 0 ? "+" : ""}${offset}`;
  }, [location]);

  const openedDobParts = useMemo(() => {
    const d =
      currentDate instanceof Date && Number.isFinite(currentDate.getTime())
        ? currentDate
        : new Date(ephemeris.utcDate);
    return formatUtcDateToLocalParts(d, location, "local");
  }, [currentDate, ephemeris.utcDate, location]);

  const transitNowParts = useMemo(() => {
    return formatUtcDateToLocalParts(transitNow, location, "local");
  }, [transitNow, location]);

  const handleSelectVarga = (vId: VargaId) => {
    setIsTransitMode(false);
    setSelectedVarga(vId);
    setActiveVargaId(vId);
    resetChartRotation();
    setHoveredEntity(null);
  };

  const handleToggleTransitMode = () => {
    setHoveredEntity(null);
    resetChartRotation();
    if (!isTransitMode) {
      setTransitNow(new Date());
      setIsTransitMode(true);
    } else {
      setIsTransitMode(false);
    }
  };

  // Helper: map display slot (1..12 in North chart) to the original house whose planets it holds
  const getOriginalHouseForSlot = (slotNum: number) => {
    return ((rotatedHouse - 1 + (slotNum - 1)) % 12) + 1;
  };

  // Helper: get Rashi number (1 to 12) for a given display Slot in North Indian chart
  const getNorthRashiNum = (slotNum: number) => {
    return ((effectiveAscRashiIndex + (slotNum - 1)) % 12) + 1;
  };

  // Helper: map original house to its current visual slot in North Indian chart
  const slotForOrigHouse = (origHouse: number) => {
    return ((origHouse - rotatedHouse + 12) % 12) + 1;
  };

  // Compute active aspect rays strictly when actively hovered
  const activeAspectRays: AspectRay[] = useMemo(() => {
    if (!hoveredEntity || aspectMode === "off") return [];

    let rays: AspectRay[] = [];

    // 1. Graha Drishti (Planetary Aspects)
    if ((aspectMode === "all" || aspectMode === "graha") && hoveredEntity.isPlanet) {
      const grahaRays = calculateGrahaDrishtis(
        hoveredEntity.aspectPlanetId || hoveredEntity.id,
        hoveredEntity.fullName,
        hoveredEntity.house,
        hoveredEntity.rashiIndex,
        ascRashiIndex
      );
      rays = rays.concat(grahaRays);
    }

    // 2. Rashi Drishti (Jaimini Sign Aspects)
    if (aspectMode === "all" || aspectMode === "rashi") {
      const rashiRays = calculateRashiDrishtis(
        hoveredEntity.fullName,
        hoveredEntity.rashiIndex,
        ascRashiIndex
      );
      rays = rays.concat(rashiRays);
    }

    return rays;
  }, [hoveredEntity, aspectMode, ascRashiIndex]);

  // Helper to render planet badges inside house with hover beam triggers
  const renderPlanetList = (houseNum: number) => {
    const list = houseOccupants[houseNum] || [];
    if (list.length === 0) return null;

    const count = list.length;
    const badgeStyle =
      count >= 5
        ? "text-[8px] px-1 py-0.5"
        : count >= 3
        ? "text-[9px] px-1.5 py-0.5"
        : "text-[10.5px] px-2 py-0.5";

    return (
      <div className="flex flex-wrap gap-1 justify-center items-center w-full max-w-full p-0.5 overflow-visible pointer-events-auto">
        {list.map((p) => {
          const isSelected = !p.isTransit && selectedEntityId === p.aspectPlanetId;
          const isHovered = hoveredEntity?.id === p.id;
          const isAK = p.karakaCode === "AK";
          const isDK = p.karakaCode === "DK";
          const isIL = p.pointType === "IL";
          const isBB = p.pointType === "BB";

          return (
            <button
              key={p.id}
              onMouseEnter={() =>
                setHoveredEntity({
                  id: p.id,
                  aspectPlanetId: p.aspectPlanetId,
                  name: p.name,
                  fullName: p.fullName,
                  house: houseNum,
                  rashiIndex: p.rashiIndex,
                  deg: p.deg,
                  isPlanet: !p.isSpecialPoint && !p.isUpagraha,
                  pointType: p.pointType,
                })
              }
              onMouseLeave={() => setHoveredEntity(null)}
              onClick={(e) => {
                e.stopPropagation();
                setSelectedEntityId(p.aspectPlanetId || p.id);
              }}
              className={`${badgeStyle} rounded-md font-extrabold flex items-center gap-1 transition-all hover:scale-110 shadow-sm cursor-pointer ${
                isHovered
                  ? "bg-amber-400 text-slate-950 ring-2 ring-white scale-105 shadow-lg shadow-amber-500/50"
                  : isSelected
                  ? "bg-amber-500/40 text-amber-200 ring-1 ring-amber-400"
                  : p.isTransit
                  ? "bg-cyan-950/90 text-cyan-200 border border-cyan-400/70 hover:border-cyan-300 shadow-cyan-500/15"
                  : isIL
                  ? "bg-gradient-to-r from-amber-600/50 to-yellow-500/50 text-amber-200 border border-amber-400 shadow-amber-500/20 font-black"
                  : isBB
                  ? "bg-gradient-to-r from-emerald-600/50 to-teal-500/50 text-emerald-200 border border-emerald-400 shadow-emerald-500/20 font-black"
                  : isAK
                  ? "bg-gradient-to-r from-amber-500/30 to-yellow-500/30 text-amber-200 border border-amber-400/80 shadow-amber-500/20"
                  : isDK
                  ? "bg-gradient-to-r from-pink-500/30 to-rose-500/30 text-pink-200 border border-pink-400/80"
                  : p.isUpagraha
                  ? "bg-purple-950/90 text-purple-200 border border-purple-600/60 hover:border-purple-400"
                  : p.isVargottama
                  ? "bg-amber-950/80 text-amber-200 border border-amber-400/80 shadow-amber-500/15"
                  : "bg-slate-800/95 text-amber-200 border border-slate-700 hover:border-amber-400/60"
              }`}
              title={p.tooltip || (p.karakaCode ? `${p.fullName}: ${jaimini.planetToKaraka[p.id]?.name} (${p.karakaCode})` : p.fullName)}
            >
              {p.isTransit && <span className="text-[7px] font-black text-cyan-400">T·</span>}
              <span>{p.name}</span>
              {p.isVargottama && <span className="text-[7.5px] text-amber-300" title="Vargottama">★</span>}
              {p.isRetro && <span className="text-[7.5px] text-red-400 font-extrabold">R</span>}
              <span className="text-[7.5px] opacity-75 font-mono">{Math.floor(p.deg)}°</span>
              {p.karakaCode && (
                <span
                  className={`text-[7px] px-1 py-0.2 rounded font-mono font-black ${
                    isAK
                      ? "bg-amber-400 text-slate-950"
                      : isDK
                      ? "bg-pink-400 text-slate-950"
                      : "bg-slate-700 text-slate-200"
                  }`}
                >
                  {p.karakaCode}
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  };

  const HOUSE_SIGNIFICANCES: { h: number; title: string; desc: string }[] = [
    { h: 1, title: "Lagna / Tanu", desc: "Self, Physical Body & Life Path" },
    { h: 2, title: "Dhana / Family", desc: "Wealth, Accumulated Assets & Speech" },
    { h: 3, title: "Sahaja / Courage", desc: "Siblings, Initiative & Skills" },
    { h: 4, title: "Sukha / Mother", desc: "Home, Mind, Peace & Vehicles" },
    { h: 5, title: "Putra / Buddhi", desc: "Children, Intellect & Creativity" },
    { h: 6, title: "Satru / Health", desc: "Debts, Litigation, Enemies & Service" },
    { h: 7, title: "Kalatra / Spouse", desc: "Marriage, Business & Partners" },
    { h: 8, title: "Randhra / Longevity", desc: "Transformation & Hidden Assets" },
    { h: 9, title: "Bhagya / Dharma", desc: "Fortune, Guru, Father & Wisdom" },
    { h: 10, title: "Karma / Career", desc: "Profession, Authority & Status" },
    { h: 11, title: "Labha / Gains", desc: "Income, Desires, Cash Flow & Network" },
    { h: 12, title: "Vyaya / Moksha", desc: "Expenses, Foreign Lands & Liberation" },
  ];

  return (
    <div className="glass-panel p-3.5 sm:p-5 rounded-2xl border border-slate-800 shadow-2xl flex flex-col items-center w-full max-w-full min-w-0">
      {/* Header controls */}
      <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-2.5 text-xs">
        <div className="flex items-center gap-2">
          <span className="text-base text-amber-400 animate-spin-slow">☸</span>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-extrabold text-slate-200 text-sm block leading-none">
                Interactive Kundli Chart
              </span>
              {isTransitMode ? (
                <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-[9.5px] font-black tracking-wider uppercase">
                  Live Transit (Gochar)
                </span>
              ) : selectedVarga !== "D1" ? (
                <span className="px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-200 border border-indigo-500/40 text-[9.5px] font-black tracking-wider uppercase">
                  {selectedVarga} · {VARGA_DEFINITIONS[selectedVarga].name}
                </span>
              ) : null}
              {rotatedHouse !== 1 && (
                <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[9.5px] font-black tracking-wider uppercase animate-pulse">
                  Rotated (H{rotatedHouse})
                </span>
              )}
            </div>
            <span className="text-[10px] text-slate-400 font-semibold">
              Click any house to rotate chart view (Bhavat Bhavam) • Hover planet for Drishti beams
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Aspect Mode Selector */}
          <div className="flex bg-slate-900/90 p-0.5 rounded-xl border border-slate-800 text-[10.5px] font-bold">
            <button
              onClick={() => setAspectMode("all")}
              title="Visualize both Graha & Rashi Drishtis"
              className={`px-2 py-1 rounded-lg transition-all cursor-pointer ${
                aspectMode === "all"
                  ? "bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950 font-black shadow-md shadow-amber-500/20"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              ✨ All Rays
            </button>
            <button
              onClick={() => setAspectMode("graha")}
              title="Planetary aspects (7th, 4th/8th Mars, 5th/9th Jupiter/Rahu/Ketu, 3rd/10th Saturn)"
              className={`px-2 py-1 rounded-lg transition-all cursor-pointer ${
                aspectMode === "graha"
                  ? "bg-amber-500 text-slate-950 font-black shadow"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              ⚡ Graha
            </button>
            <button
              onClick={() => setAspectMode("rashi")}
              title="Jaimini sign aspects (Chara/Sthira/Dual)"
              className={`px-2 py-1 rounded-lg transition-all cursor-pointer ${
                aspectMode === "rashi"
                  ? "bg-cyan-500 text-slate-950 font-black shadow"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              🌀 Rashi
            </button>
            <button
              onClick={() => setAspectMode("off")}
              title="Turn off aspect rays"
              className={`px-1.5 py-1 rounded-lg transition-all cursor-pointer ${
                aspectMode === "off"
                  ? "bg-slate-700 text-slate-200 font-bold"
                  : "text-slate-500 hover:text-slate-300"
              }`}
            >
              ✕
            </button>
          </div>

          {/* Chart Style Switcher */}
          <div className="flex bg-slate-900 p-0.5 rounded-xl border border-slate-800 text-[11px] font-bold">
            <button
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

          <UpagrahaToggleButton />

          {/* Shodashavarga (D1-D60) Switcher + Current Transit Toggle */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <select
              aria-label="Select Shodashavarga Divisional Chart"
              value={isTransitMode ? "__transit__" : selectedVarga}
              onChange={(e) => {
                const val = e.target.value;
                if (val === "__transit__") {
                  if (!isTransitMode) handleToggleTransitMode();
                } else {
                  handleSelectVarga(val as VargaId);
                }
              }}
              title="Open any Shodashavarga chart (D1-D60) based on the opened DOB"
              className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-bold cursor-pointer outline-none transition-all ${
                !isTransitMode && selectedVarga !== "D1"
                  ? "bg-indigo-500/20 border-indigo-400/70 text-indigo-200 shadow-sm"
                  : "bg-slate-900 border-slate-700 hover:border-amber-400/70 text-slate-200"
              }`}
            >
              {VARGA_ORDER.map((vId) => (
                <option key={vId} value={vId} className="bg-slate-950 text-slate-100">
                  {vId} · {VARGA_DEFINITIONS[vId].name}
                </option>
              ))}
              {isTransitMode && (
                <option value="__transit__" className="bg-slate-950 text-cyan-300">
                  Gochar · Live Transit
                </option>
              )}
            </select>

            <button
              type="button"
              onClick={handleToggleTransitMode}
              title="Show live Current Transit (Gochar) chart evaluated against the opened DOB"
              className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1 ${
                isTransitMode
                  ? "bg-cyan-500 text-slate-950 border-cyan-300 font-black shadow-md shadow-cyan-500/25"
                  : "bg-slate-900 text-cyan-300 border-cyan-500/40 hover:bg-cyan-500/15 hover:border-cyan-400"
              }`}
            >
              <span>🌐</span>
              <span>{isTransitMode ? "Transit ON" : "Live Transit"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Live Transit / Shodashavarga Mode Control Strip */}
      {isTransitMode && scene.gocharSummary && (
        <div className="w-full max-w-[840px] mb-2 px-3 py-2 rounded-xl bg-cyan-950/25 border border-cyan-500/35 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="font-bold text-cyan-300">
              Transit ({transitNowParts.formattedDate}, {transitNowParts.timeStr.slice(0, 5)} {tzLabel})
            </span>
            <button
              type="button"
              onClick={() => setTransitNow(new Date())}
              title="Refresh live sky positions to current time"
              className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-cyan-300 hover:border-cyan-400 text-[10px] font-bold cursor-pointer"
            >
              ↻ Refresh
            </button>
            <span className="text-slate-500 hidden sm:inline">|</span>
            <span className="text-slate-300 truncate">
              DOB: <strong className="text-amber-300">{openedDobParts.formattedDate}</strong>
            </span>
            <span className="px-1.5 py-0.5 rounded bg-slate-900/90 border border-slate-700 text-[10px] font-semibold text-amber-200 truncate">
              {scene.gocharSummary.sadeSati.statusTitle}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <div className="flex bg-slate-900 p-0.5 rounded-lg border border-slate-800 text-[10px] font-bold">
              <button
                type="button"
                onClick={() => {
                  setTransitAnchor("lagna");
                  resetChartRotation();
                }}
                className={`px-2 py-0.5 rounded cursor-pointer transition-colors ${
                  transitAnchor === "lagna" ? "bg-cyan-500 text-slate-950 font-black" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                vs Lagna
              </button>
              <button
                type="button"
                onClick={() => {
                  setTransitAnchor("moon");
                  resetChartRotation();
                }}
                className={`px-2 py-0.5 rounded cursor-pointer transition-colors ${
                  transitAnchor === "moon" ? "bg-cyan-500 text-slate-950 font-black" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                vs Moon
              </button>
            </div>

            <button
              type="button"
              onClick={() => setIncludeNatalInTransit((v) => !v)}
              className={`px-2 py-0.5 rounded-lg border text-[10px] font-bold cursor-pointer transition-colors ${
                includeNatalInTransit
                  ? "bg-amber-500/20 border-amber-500/40 text-amber-200"
                  : "bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200"
              }`}
            >
              {includeNatalInTransit ? "Natal + Transit" : "Transit Only"}
            </button>

            <button
              type="button"
              onClick={() => setViewMode("gochar")}
              className="px-2 py-0.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-cyan-400 text-cyan-300 text-[10px] font-bold cursor-pointer"
            >
              Full Gochar ↗
            </button>
            <button
              type="button"
              onClick={() => setIsTransitMode(false)}
              className="px-2 py-0.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-amber-400 text-slate-300 text-[10px] font-bold cursor-pointer"
            >
              Exit
            </button>
          </div>
        </div>
      )}

      {!isTransitMode && selectedVarga !== "D1" && scene.vargaMeta && (
        <div className="w-full max-w-[840px] mb-2 px-3 py-2 rounded-xl bg-indigo-950/25 border border-indigo-500/35 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="font-bold text-indigo-200">
              {scene.vargaMeta.id} — {scene.vargaMeta.name}
            </span>
            <span className="text-slate-400 text-[10px] truncate">
              {scene.vargaMeta.significance}
            </span>
            {scene.vargottamaPlanets.length > 0 && (
              <span className="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/35 text-amber-300 text-[10px] font-semibold">
                ★ Vargottama: {scene.vargottamaPlanets.join(", ")}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setActiveVargaId(selectedVarga);
                setViewMode("shodashavarga");
              }}
              className="px-2 py-0.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-amber-400 text-amber-300 text-[10px] font-bold cursor-pointer"
            >
              Full {selectedVarga} View ↗
            </button>
            <button
              type="button"
              onClick={() => handleSelectVarga("D1")}
              className="px-2 py-0.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-amber-400 text-slate-300 text-[10px] font-bold cursor-pointer"
            >
              Back to D1
            </button>
          </div>
        </div>
      )}

      {/* 1–12 Quick House Rotation Selector Pill Bar */}
      <div className="w-full max-w-[840px] mb-2 p-1.5 bg-slate-950/90 rounded-xl border border-slate-800 flex items-center justify-between gap-1 overflow-x-auto custom-scrollbar min-w-0">
        <div className="flex items-center gap-1 min-w-max">
          <span className="text-[10px] font-extrabold text-amber-400 uppercase tracking-wider px-1.5 flex items-center gap-1">
            <span>🔄</span>
            <span>View As H1:</span>
          </span>
          {HOUSE_SIGNIFICANCES.map((item) => {
            const isSelected = rotatedHouse === item.h;
            const rIdx = (ascRashiIndex + (item.h - 1)) % 12;
            const rName = RASHIS[rIdx].englishName.substring(0, 3);
            return (
              <button
                key={item.h}
                onClick={() => setRotatedHouse(item.h)}
                className={`px-2 py-1 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                  isSelected
                    ? "bg-amber-500 text-slate-950 font-black shadow-md shadow-amber-500/30 ring-1 ring-amber-300"
                    : "bg-slate-900/90 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-800"
                }`}
                title={`${item.title}: ${item.desc} (${RASHIS[rIdx].englishName})`}
              >
                <span>H{item.h}</span>
                <span className={`text-[8.5px] font-mono ${isSelected ? "text-slate-950/80 font-black" : "text-amber-400/80"}`}>
                  {rName}
                </span>
              </button>
            );
          })}
        </div>

        {(rotatedHouse !== 1 || activeReferenceLagna) && (
          <button
            onClick={() => resetChartRotation()}
            className="px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-black text-[10px] transition-all shadow-sm flex items-center gap-1 shrink-0 cursor-pointer ml-1"
            title="Reset chart back to Natal 1st House (Lagna)"
          >
            <span>↺</span>
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Derived / Reference Lagna Active Alert Banner */}
      {(rotatedHouse !== 1 || activeReferenceLagna) && (
        <div className="w-full max-w-[840px] mb-2.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500/15 via-amber-500/10 to-transparent border border-amber-500/40 flex items-center justify-between gap-2 text-xs animate-in fade-in duration-150">
          <div className="flex items-center gap-2 truncate">
            <span className="text-amber-400 text-sm">🔄</span>
            <span className="font-semibold text-slate-200 truncate">
              {activeReferenceLagna ? (
                <>
                  Chart Rotated to:{" "}
                  <strong className="text-amber-300 font-extrabold">
                    {activeReferenceLagna.name}
                  </strong>{" "}
                  ({RASHIS[effectiveAscRashiIndex].englishName} &bull; House {rotatedHouse} as H1)
                </>
              ) : (
                <>
                  Derived Bhavat Bhavam: Viewing chart perspective from{" "}
                  <strong className="text-amber-300 font-extrabold">
                    House {rotatedHouse} ({RASHIS[effectiveAscRashiIndex].englishName})
                  </strong>{" "}
                  as 1st House.
                </>
              )}
            </span>
          </div>
          <button
            onClick={() => resetChartRotation()}
            className="text-[11px] font-bold text-amber-300 hover:text-amber-200 underline underline-offset-2 shrink-0 cursor-pointer"
          >
            Reset to Lagna
          </button>
        </div>
      )}

      {/* Lagna & Special Points Banner */}
      <div className="w-full max-w-[840px] mb-3 flex flex-col gap-1.5 px-3 py-2 bg-slate-900/80 rounded-xl border border-slate-800 text-xs shadow-inner">
        <div className="flex items-center justify-between flex-wrap gap-1.5">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-amber-400 font-bold">
              {isTransitMode
                ? transitAnchor === "moon"
                  ? "Chandra Gochar H1:"
                  : "Gochar H1 (Natal Lagna):"
                : selectedVarga !== "D1"
                ? `${selectedVarga} Lagna:`
                : activeReferenceLagna
                ? `${activeReferenceLagna.name}:`
                : rotatedHouse === 1
                ? "Lagna:"
                : `Derived Lagna (H${rotatedHouse}):`}
            </span>
            <span className="font-extrabold text-slate-100">
              {RASHIS[effectiveAscRashiIndex].englishName} ({RASHIS[effectiveAscRashiIndex].sanskritName})
            </span>
            {scene.baseLagnaDeg !== null && (
              <span className="font-mono text-amber-300 text-[11px]">
                {scene.baseLagnaDeg.toFixed(2)}°
              </span>
            )}
            {(rotatedHouse !== 1 || activeReferenceLagna) && (
              <span className="text-[10px] text-slate-400">
                (Base: {RASHIS[ascRashiIndex].englishName})
              </span>
            )}
          </div>
          {scene.baseNakshatraName ? (
            <div className="text-[11px] text-slate-400 font-mono">
              Nakshatra:{" "}
              <span className="text-slate-200 font-semibold">
                {scene.baseNakshatraName}
              </span>
            </div>
          ) : (
            <div className="text-[11px] text-slate-400 font-mono">
              Division: <span className="text-indigo-300 font-semibold">{selectedVarga}</span>
            </div>
          )}
        </div>

        {/* Bottom Sub-Banner: Indu Lagna / Bhagya Bindu in D1, Legend in Transit, Deity/Category in Vargas */}
        {isTransitMode ? (
          <div className="flex items-center justify-between pt-1 border-t border-slate-800/80 text-[11px] flex-wrap gap-2">
            <div className="flex items-center gap-3">
              {includeNatalInTransit && (
                <span className="flex items-center gap-1.5 text-amber-200 font-semibold">
                  <span className="h-2.5 w-2.5 rounded bg-slate-800 border border-amber-400 inline-block" />
                  Natal ({openedDobParts.formattedDate})
                </span>
              )}
              <span className="flex items-center gap-1.5 text-cyan-200 font-semibold">
                <span className="h-2.5 w-2.5 rounded bg-cyan-950 border border-cyan-400 inline-block" />
                Live Transit (T·)
              </span>
            </div>
            {scene.gocharSummary && (
              <span className="text-[10.5px] font-mono text-slate-300">
                Guru in H{scene.gocharSummary.guruHouseFromMoon} from Moon ·{" "}
                <span className={scene.gocharSummary.guruGocharAuspicious ? "text-emerald-300" : "text-slate-400"}>
                  {scene.gocharSummary.guruGocharAuspicious ? "Favorable" : "Neutral/Mixed"}
                </span>
              </span>
            )}
          </div>
        ) : selectedVarga !== "D1" && scene.vargaMeta ? (
          <div className="flex items-center justify-between pt-1 border-t border-slate-800/80 text-[11px] flex-wrap gap-2">
            <span className="text-slate-300">
              Category: <strong className="text-indigo-300">{scene.vargaMeta.category}</strong> · {scene.vargaMeta.sanskritName}
            </span>
            <span className="text-slate-400 text-[10px]">
              Deities: {scene.vargaMeta.deityGroup}
            </span>
          </div>
        ) : (
          <div className="flex items-center justify-between pt-1 border-t border-slate-800/80 text-[11px] flex-wrap gap-1">
            <div className="flex items-center gap-1.5" title={induLagna?.wealthVerdict}>
              <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/50 font-black text-[9.5px]">
                IL
              </span>
              <span className="text-slate-300 font-semibold">Indu Lagna:</span>
              <span className="text-amber-200 font-bold font-mono">
                {induLagna?.induLagnaRashi.englishName} (H{induLagna?.induLagnaHouseFromD1})
              </span>
            </div>
            <div className="flex items-center gap-1.5" title={bhagyaBindu?.significance}>
              <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/50 font-black text-[9.5px]">
                BB
              </span>
              <span className="text-slate-300 font-semibold">Bhagya Bindu:</span>
              <span className="text-emerald-200 font-bold font-mono">
                {bhagyaBindu?.rashi.englishName} (H{bhagyaBindu?.house})
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Chart & Side Aspect Inspector Layout */}
      <div className="w-full max-w-[840px] flex flex-col lg:flex-row items-center lg:items-stretch justify-center gap-3.5 min-w-0">
        {/* Left Side: SVG Canvas Container */}
        <div className="relative w-full max-w-[340px] xs:max-w-[400px] sm:max-w-[460px] aspect-square bg-slate-950 rounded-2xl border-2 border-slate-800/80 shadow-2xl p-1.5 sm:p-2 flex items-center justify-center overflow-visible transform-gpu will-change-transform shrink-0">
          {chartType === "north" ? (
            // North Indian Diamond Kundli (SVG)
            <div className="relative w-full h-full">
              <svg
                viewBox="0 0 400 400"
                className="w-full h-full text-slate-200 select-none overflow-visible transform-gpu"
              >
                {/* Outer Box */}
                <rect x="5" y="5" width="390" height="390" fill="none" stroke="#b45309" strokeWidth="2.5" />

                {/* Diagonal Cross (X) */}
                <line x1="5" y1="5" x2="395" y2="395" stroke="#78350f" strokeWidth="1.5" />
                <line x1="395" y1="5" x2="5" y2="395" stroke="#78350f" strokeWidth="1.5" />

                {/* Inner Diamond (Rhombus) */}
                <polygon points="200,5 395,200 200,395 5,200" fill="none" stroke="#d97706" strokeWidth="2" />

                {/* Central Diamond Inner Accent (Lagna / 1st House & 7th House) */}
                <polygon points="200,5 297.5,102.5 200,200 102.5,102.5" fill={rotatedHouse === 1 ? "#022c22" : "#451a03"} fillOpacity={rotatedHouse === 1 ? "0.35" : "0.5"} />
                <polygon points="200,395 297.5,297.5 200,200 102.5,297.5" fill="#1e1b4b" fillOpacity="0.2" />

                {/* --- Interactive House Polygons (Click to Rotate) --- */}
                {/* Slot 1: Top Center Diamond */}
                <polygon
                  points="200,5 297.5,102.5 200,200 102.5,102.5"
                  onClick={() => setRotatedHouse(getOriginalHouseForSlot(1))}
                  className="cursor-pointer transition-colors fill-transparent hover:fill-amber-500/20"
                />
                {/* Slot 2: Top Left Upper Triangle */}
                <polygon
                  points="5,5 200,5 102.5,102.5"
                  onClick={() => setRotatedHouse(getOriginalHouseForSlot(2))}
                  className="cursor-pointer transition-colors fill-transparent hover:fill-amber-500/20"
                />
                {/* Slot 3: Left Top Outer Triangle */}
                <polygon
                  points="5,5 102.5,102.5 5,200"
                  onClick={() => setRotatedHouse(getOriginalHouseForSlot(3))}
                  className="cursor-pointer transition-colors fill-transparent hover:fill-amber-500/20"
                />
                {/* Slot 4: Left Center Diamond */}
                <polygon
                  points="5,200 102.5,102.5 200,200 102.5,297.5"
                  onClick={() => setRotatedHouse(getOriginalHouseForSlot(4))}
                  className="cursor-pointer transition-colors fill-transparent hover:fill-amber-500/20"
                />
                {/* Slot 5: Left Bottom Outer Triangle */}
                <polygon
                  points="5,200 102.5,297.5 5,395"
                  onClick={() => setRotatedHouse(getOriginalHouseForSlot(5))}
                  className="cursor-pointer transition-colors fill-transparent hover:fill-amber-500/20"
                />
                {/* Slot 6: Bottom Left Lower Triangle */}
                <polygon
                  points="5,395 102.5,297.5 200,395"
                  onClick={() => setRotatedHouse(getOriginalHouseForSlot(6))}
                  className="cursor-pointer transition-colors fill-transparent hover:fill-amber-500/20"
                />
                {/* Slot 7: Bottom Center Diamond */}
                <polygon
                  points="200,200 297.5,297.5 200,395 102.5,297.5"
                  onClick={() => setRotatedHouse(getOriginalHouseForSlot(7))}
                  className="cursor-pointer transition-colors fill-transparent hover:fill-amber-500/20"
                />
                {/* Slot 8: Bottom Right Lower Triangle */}
                <polygon
                  points="200,395 297.5,297.5 395,395"
                  onClick={() => setRotatedHouse(getOriginalHouseForSlot(8))}
                  className="cursor-pointer transition-colors fill-transparent hover:fill-amber-500/20"
                />
                {/* Slot 9: Right Bottom Outer Triangle */}
                <polygon
                  points="395,395 297.5,297.5 395,200"
                  onClick={() => setRotatedHouse(getOriginalHouseForSlot(9))}
                  className="cursor-pointer transition-colors fill-transparent hover:fill-amber-500/20"
                />
                {/* Slot 10: Right Center Diamond */}
                <polygon
                  points="200,200 297.5,102.5 395,200 297.5,297.5"
                  onClick={() => setRotatedHouse(getOriginalHouseForSlot(10))}
                  className="cursor-pointer transition-colors fill-transparent hover:fill-amber-500/20"
                />
                {/* Slot 11: Right Top Outer Triangle */}
                <polygon
                  points="395,200 297.5,102.5 395,5"
                  onClick={() => setRotatedHouse(getOriginalHouseForSlot(11))}
                  className="cursor-pointer transition-colors fill-transparent hover:fill-amber-500/20"
                />
                {/* Slot 12: Top Right Upper Triangle */}
                <polygon
                  points="200,5 395,5 297.5,102.5"
                  onClick={() => setRotatedHouse(getOriginalHouseForSlot(12))}
                  className="cursor-pointer transition-colors fill-transparent hover:fill-amber-500/20"
                />

                {/* --- House 1 (Top Center Diamond - TANU / LAGNA) --- */}
                <text x="200" y="24" textAnchor="middle" fill="#f59e0b" fontSize="12" fontWeight="bold" className="font-mono">
                  {getNorthRashiNum(1)}
                </text>
                <text
                  x="200"
                  y="38"
                  textAnchor="middle"
                  fill={rotatedHouse === 1 && !activeReferenceLagna ? "#10b981" : "#f59e0b"}
                  fontSize={activeReferenceLagna ? "7.5" : rotatedHouse === 1 ? "9" : "8"}
                  fontWeight="900"
                  letterSpacing="1"
                >
                  {activeReferenceLagna
                    ? `${(activeReferenceLagna.code || activeReferenceLagna.name).toUpperCase().substring(0, 10)} LAGNA`
                    : rotatedHouse === 1
                    ? isTransitMode
                      ? "GOCHAR H1"
                      : selectedVarga === "D1"
                      ? "LAGNA"
                      : `${selectedVarga} LAGNA`
                    : `H1 (FROM H${rotatedHouse})`}
                </text>
                <foreignObject x="110" y="42" width="180" height="120" className="overflow-visible pointer-events-none">
                  <div className="h-full flex items-center justify-center">{renderPlanetList(getOriginalHouseForSlot(1))}</div>
                </foreignObject>

                {/* House 2 (Top Left Upper Triangle) */}
                <text x="120" y="24" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="bold" className="font-mono">
                  {getNorthRashiNum(2)}
                </text>
                <foreignObject x="15" y="25" width="170" height="85" className="overflow-visible pointer-events-none">
                  <div className="h-full flex items-center justify-center">{renderPlanetList(getOriginalHouseForSlot(2))}</div>
                </foreignObject>

                {/* House 3 (Left Top Outer Triangle) */}
                <text x="28" y="110" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="bold" className="font-mono">
                  {getNorthRashiNum(3)}
                </text>
                <foreignObject x="10" y="45" width="105" height="140" className="overflow-visible pointer-events-none">
                  <div className="h-full flex items-center justify-center">{renderPlanetList(getOriginalHouseForSlot(3))}</div>
                </foreignObject>

                {/* House 4 (Left Center Diamond - Sukha Bhava) */}
                <text x="75" y="165" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="bold" className="font-mono">
                  {getNorthRashiNum(4)}
                </text>
                <foreignObject x="25" y="130" width="150" height="140" className="overflow-visible pointer-events-none">
                  <div className="h-full flex items-center justify-center">{renderPlanetList(getOriginalHouseForSlot(4))}</div>
                </foreignObject>

                {/* House 5 (Left Bottom Outer Triangle) */}
                <text x="28" y="300" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="bold" className="font-mono">
                  {getNorthRashiNum(5)}
                </text>
                <foreignObject x="10" y="215" width="105" height="140" className="overflow-visible pointer-events-none">
                  <div className="h-full flex items-center justify-center">{renderPlanetList(getOriginalHouseForSlot(5))}</div>
                </foreignObject>

                {/* House 6 (Bottom Left Lower Triangle) */}
                <text x="120" y="386" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="bold" className="font-mono">
                  {getNorthRashiNum(6)}
                </text>
                <foreignObject x="15" y="290" width="170" height="85" className="overflow-visible pointer-events-none">
                  <div className="h-full flex items-center justify-center">{renderPlanetList(getOriginalHouseForSlot(6))}</div>
                </foreignObject>

                {/* House 7 (Bottom Center Diamond - Jaya / Kalatra Bhava) */}
                <text x="200" y="386" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="bold" className="font-mono">
                  {getNorthRashiNum(7)}
                </text>
                <foreignObject x="110" y="242" width="180" height="120" className="overflow-visible pointer-events-none">
                  <div className="h-full flex items-center justify-center">{renderPlanetList(getOriginalHouseForSlot(7))}</div>
                </foreignObject>

                {/* House 8 (Bottom Right Lower Triangle) */}
                <text x="280" y="386" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="bold" className="font-mono">
                  {getNorthRashiNum(8)}
                </text>
                <foreignObject x="215" y="290" width="170" height="85" className="overflow-visible pointer-events-none">
                  <div className="h-full flex items-center justify-center">{renderPlanetList(getOriginalHouseForSlot(8))}</div>
                </foreignObject>

                {/* House 9 (Right Bottom Outer Triangle) */}
                <text x="372" y="300" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="bold" className="font-mono">
                  {getNorthRashiNum(9)}
                </text>
                <foreignObject x="285" y="215" width="105" height="140" className="overflow-visible pointer-events-none">
                  <div className="h-full flex items-center justify-center">{renderPlanetList(getOriginalHouseForSlot(9))}</div>
                </foreignObject>

                {/* House 10 (Right Center Diamond - Karma Bhava) */}
                <text x="325" y="165" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="bold" className="font-mono">
                  {getNorthRashiNum(10)}
                </text>
                <foreignObject x="225" y="130" width="150" height="140" className="overflow-visible pointer-events-none">
                  <div className="h-full flex items-center justify-center">{renderPlanetList(getOriginalHouseForSlot(10))}</div>
                </foreignObject>

                {/* House 11 (Right Top Outer Triangle) */}
                <text x="372" y="110" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="bold" className="font-mono">
                  {getNorthRashiNum(11)}
                </text>
                <foreignObject x="285" y="45" width="105" height="140" className="overflow-visible pointer-events-none">
                  <div className="h-full flex items-center justify-center">{renderPlanetList(getOriginalHouseForSlot(11))}</div>
                </foreignObject>

                {/* House 12 (Top Right Upper Triangle) */}
                <text x="280" y="24" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="bold" className="font-mono">
                  {getNorthRashiNum(12)}
                </text>
                <foreignObject x="215" y="25" width="170" height="85" className="overflow-visible pointer-events-none">
                  <div className="h-full flex items-center justify-center">{renderPlanetList(getOriginalHouseForSlot(12))}</div>
                </foreignObject>
              </svg>

              {/* --- TOP-LEVEL LASER OVERLAY (Always Renders ON TOP of all DOM elements) --- */}
              {activeAspectRays.length > 0 && (
                <svg
                  viewBox="0 0 400 400"
                  className="absolute inset-0 w-full h-full pointer-events-none z-30 overflow-visible select-none"
                >
                  <defs>
                    <filter id="northTopLaserGlow" x="-50%" y="-50%" width="200%" height="200%">
                      <feGaussianBlur in="SourceGraphic" stdDeviation="2.5" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>

                  {activeAspectRays.map((ray, idx) => {
                    const fromSlot = slotForOrigHouse(ray.fromHouse);
                    const toSlot = slotForOrigHouse(ray.toHouse);
                    const pFrom = NORTH_HOUSE_CENTERS[fromSlot];
                    const pTo = NORTH_HOUSE_CENTERS[toSlot];
                    if (!pFrom || !pTo) return null;

                    const isGraha = ray.type === "graha";

                    return (
                      <g key={`top-ray-${ray.fromHouse}-${ray.toHouse}-${idx}`}>
                        {/* Underglow Beam */}
                        <line
                          x1={pFrom.x}
                          y1={pFrom.y}
                          x2={pTo.x}
                          y2={pTo.y}
                          stroke={ray.color}
                          strokeWidth={isGraha ? "4" : "3"}
                          strokeOpacity="0.5"
                          strokeLinecap="round"
                          filter="url(#northTopLaserGlow)"
                        />
                        {/* Crisp Core Laser Beam */}
                        <line
                          x1={pFrom.x}
                          y1={pFrom.y}
                          x2={pTo.x}
                          y2={pTo.y}
                          stroke="#ffffff"
                          strokeWidth={isGraha ? "2" : "1.5"}
                          strokeDasharray={isGraha ? "8 4" : "4 4"}
                          strokeLinecap="round"
                          className="animate-pulse"
                        />
                      </g>
                    );
                  })}
                </svg>
              )}
            </div>
          ) : (
            // South Indian Box Chart (4x4 Grid with SVG Aspect Ray Overlay)
            <div className="relative w-full h-full border-2 border-amber-500/80 text-xs">
              <div className="grid grid-cols-4 grid-rows-4 w-full h-full">
                {[
                  { rashiIdx: 11, col: "1", row: "1" },
                  { rashiIdx: 0, col: "2", row: "1" },
                  { rashiIdx: 1, col: "3", row: "1" },
                  { rashiIdx: 2, col: "4", row: "1" },
                  { rashiIdx: 10, col: "1", row: "2" },
                  { rashiIdx: 3, col: "4", row: "2" },
                  { rashiIdx: 9, col: "1", row: "3" },
                  { rashiIdx: 4, col: "4", row: "3" },
                  { rashiIdx: 8, col: "1", row: "4" },
                  { rashiIdx: 7, col: "2", row: "4" },
                  { rashiIdx: 6, col: "3", row: "4" },
                  { rashiIdx: 5, col: "4", row: "4" },
                ].map(({ rashiIdx, col, row }) => {
                  const rashi = RASHIS[rashiIdx];
                  const origHouseNum = ((rashiIdx - ascRashiIndex + 12) % 12) + 1;
                  const relativeHouseNum = ((rashiIdx - effectiveAscRashiIndex + 12) % 12) + 1;
                  const isLagna = rashiIdx === effectiveAscRashiIndex;
                  const isNatalLagna = rashiIdx === ascRashiIndex;

                  return (
                    <div
                      key={rashiIdx}
                      onClick={() => setRotatedHouse(origHouseNum)}
                      style={{ gridColumn: col, gridRow: row }}
                      className={`border border-slate-700/80 p-1 flex flex-col justify-between overflow-hidden transition-all cursor-pointer hover:border-amber-400 ${
                        isLagna
                          ? "bg-emerald-950/40 ring-2 ring-inset ring-emerald-500/70"
                          : isNatalLagna && rotatedHouse !== 1
                          ? "bg-amber-950/25 ring-1 ring-inset ring-amber-500/50"
                          : "bg-slate-900/40 hover:bg-slate-900/70"
                      }`}
                      title={`Click to view chart perspective from House ${origHouseNum} (${rashi.englishName})`}
                    >
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="text-slate-400 font-semibold">{rashi.sanskritName}</span>
                        {isLagna && (
                          <span className="text-[8.5px] font-extrabold px-1 bg-emerald-500 text-slate-950 rounded">
                            {activeReferenceLagna
                              ? (activeReferenceLagna.code || activeReferenceLagna.name).toUpperCase().substring(0, 8)
                              : rotatedHouse === 1
                              ? isTransitMode
                                ? "GOCHAR H1"
                                : selectedVarga === "D1"
                                ? "LAGNA"
                                : `${selectedVarga} LAG`
                              : "DERIVED H1"}
                          </span>
                        )}
                        <span className="text-slate-400 font-mono font-bold">
                          {rotatedHouse === 1 ? `H${origHouseNum}` : `H${relativeHouseNum}`}
                        </span>
                      </div>
                      <div className="flex-1 flex items-center justify-center my-0.5 overflow-visible">
                        {renderPlanetList(origHouseNum)}
                      </div>
                    </div>
                  );
                })}

                {/* Hollow Center */}
                <div className="col-start-2 col-span-2 row-start-2 row-span-2 border border-slate-800 bg-slate-950/80 flex flex-col items-center justify-center text-center p-2">
                  <span className="text-xs font-bold text-slate-200">{scene.chartCenterTitle}</span>
                  <span className="text-[10px] text-slate-400 font-mono mt-0.5">
                    {activeReferenceLagna
                      ? `${activeReferenceLagna.name} View (${RASHIS[effectiveAscRashiIndex].englishName})`
                      : rotatedHouse === 1
                      ? isTransitMode
                        ? `${transitAnchor === "moon" ? "Natal Moon" : "Natal Lagna"} Anchor`
                        : selectedVarga === "D1"
                        ? "Natal Lagna View"
                        : `${selectedVarga} Lagna View`
                      : `Derived from H${rotatedHouse} (${RASHIS[effectiveAscRashiIndex].englishName})`}
                  </span>
                  {(rotatedHouse !== 1 || activeReferenceLagna) && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        resetChartRotation();
                      }}
                      className="mt-1.5 px-2 py-0.5 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 text-[9.5px] font-black cursor-pointer shadow"
                    >
                      ↺ Reset Lagna
                    </button>
                  )}
                </div>
              </div>

              {/* South Indian SVG Laser Beams Overlay - Clean Rays Only */}
              {activeAspectRays.length > 0 && (
                <svg
                  viewBox="0 0 400 400"
                  className="absolute inset-0 w-full h-full pointer-events-none z-30 overflow-visible select-none"
                >
                  <defs>
                    <filter id="southLaserGlow" x="-50%" y="-50%" width="200%" height="200%">
                      <feGaussianBlur in="SourceGraphic" stdDeviation="2.5" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>

                  {activeAspectRays.map((ray, idx) => {
                    const pFrom = SOUTH_RASHI_CENTERS[ray.fromRashiIndex];
                    const pTo = SOUTH_RASHI_CENTERS[ray.toRashiIndex];
                    if (!pFrom || !pTo) return null;

                    const isGraha = ray.type === "graha";

                    return (
                      <g key={`south-ray-${idx}`}>
                        <line
                          x1={pFrom.x}
                          y1={pFrom.y}
                          x2={pTo.x}
                          y2={pTo.y}
                          stroke={ray.color}
                          strokeWidth={isGraha ? "4" : "3"}
                          strokeOpacity="0.5"
                          strokeLinecap="round"
                          filter="url(#southLaserGlow)"
                        />
                        <line
                          x1={pFrom.x}
                          y1={pFrom.y}
                          x2={pTo.x}
                          y2={pTo.y}
                          stroke="#ffffff"
                          strokeWidth={isGraha ? "2" : "1.5"}
                          strokeDasharray={isGraha ? "8 4" : "4 4"}
                          strokeLinecap="round"
                          className="animate-pulse"
                        />
                      </g>
                    );
                  })}
                </svg>
              )}
            </div>
          )}
        </div>


        {/* Right Side: Aspect Rays Inspector & Drishti Cockpit Panel */}
        <div className="w-full lg:w-[320px] max-w-[460px] lg:max-w-none flex flex-col justify-between bg-slate-900/90 rounded-2xl border border-slate-800 p-3.5 shadow-2xl space-y-3">
          {hoveredEntity && activeAspectRays.length > 0 ? (
            <div className="flex-1 flex flex-col justify-between space-y-2.5 overflow-hidden">
              <div className="border-b border-slate-800 pb-2 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase tracking-wide text-amber-400 flex items-center gap-1.5">
                    <span>⚡</span> Aspect Rays Cockpit
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-500/20 text-amber-300 border border-amber-500/40">
                    {activeAspectRays.length} Active Beams
                  </span>
                </div>
                <div className="flex items-baseline justify-between pt-0.5">
                  <span className="font-extrabold text-sm text-slate-100">{hoveredEntity.fullName}</span>
                  <span className="font-mono text-xs text-amber-300">
                    House {hoveredEntity.house} ({RASHIS[hoveredEntity.rashiIndex].englishName}) • {hoveredEntity.deg.toFixed(1)}°
                  </span>
                </div>
              </div>

              {/* Scrollable Aspect Beams Cards */}
              <div className="flex-1 space-y-1.5 overflow-y-auto custom-scrollbar max-h-[310px] pr-1">
                {activeAspectRays.map((ray, i) => (
                  <div
                    key={i}
                    className="p-2 rounded-xl border flex flex-col gap-1 transition-all"
                    style={{
                      backgroundColor: `${ray.color}12`,
                      borderColor: `${ray.color}50`,
                    }}
                  >
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span className="flex items-center gap-1" style={{ color: ray.color }}>
                        <span>{ray.type === "graha" ? "⚡" : "🌀"}</span>
                        <span>{ray.type === "graha" ? "Graha Drishti" : "Rashi Drishti"}</span>
                      </span>
                      <span className="font-mono text-[10.5px] px-1.5 py-0.2 rounded bg-slate-950/80 text-slate-200 border border-slate-800">
                        {ray.targetHouseName}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-300 font-sans leading-tight">
                      {ray.aspectLabel}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-center items-center text-center p-4 space-y-2.5 text-xs">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-xl text-amber-400 animate-pulse">
                ⚡
              </div>
              <span className="text-xs font-black uppercase tracking-wider text-amber-400">
                Aspect Rays Cockpit
              </span>
              <p className="text-[11px] text-slate-400 font-sans max-w-[200px] leading-relaxed">
                Hover any planet in the chart or Karakas below to inspect aspect beams.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* JAIMINI CHARA KARAKAS (AK to DK) SECTION */}
      <div className="w-full max-w-[840px] mt-4 pt-3 border-t border-slate-800 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            <span className="font-bold text-xs text-slate-200 tracking-wide uppercase">
              Jaimini Chara Karakas (चर कारक • AK to DK)
            </span>
          </div>
          <button
            onClick={() => setShowKarakaTable(!showKarakaTable)}
            className="text-[10px] text-amber-400 hover:text-amber-300 font-semibold cursor-pointer"
          >
            {showKarakaTable ? "Hide Details" : "Show Details"}
          </button>
        </div>

        {showKarakaTable && (
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-1.5">
            {jaimini.karakas.map((k) => {
              const isSelected = selectedEntityId === k.planetId;
              const isAK = k.code === "AK";
              const isDK = k.code === "DK";

              return (
                <button
                  key={k.code}
                  onMouseEnter={() => {
                    setHoveredEntity({
                      id: k.planetId,
                      name: k.planetName.substring(0, 2),
                      fullName: k.planetName,
                      house: k.house,
                      rashiIndex: k.rashi.index,
                      deg: k.degreesInSign,
                      isPlanet: true,
                    });
                  }}
                  onMouseLeave={() => setHoveredEntity(null)}
                  onClick={() => setSelectedEntityId(k.planetId)}
                  className={`p-2 rounded-xl border text-left transition-colors cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? "bg-amber-500/20 border-amber-400 ring-2 ring-amber-400/50 shadow-lg scale-105"
                      : isAK
                      ? "bg-amber-950/30 border-amber-500/60 hover:border-amber-400"
                      : isDK
                      ? "bg-pink-950/30 border-pink-500/60 hover:border-pink-400"
                      : "bg-slate-900/70 border-slate-800 hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span
                      className={`text-[9px] font-black px-1.5 py-0.5 rounded font-mono ${
                        isAK
                          ? "bg-amber-400 text-slate-950"
                          : isDK
                          ? "bg-pink-400 text-slate-950"
                          : "bg-slate-800 text-slate-200 border border-slate-700"
                      }`}
                    >
                      {k.code}
                    </span>
                    <span className="text-xs" style={{ color: k.color }}>
                      {k.symbol}
                    </span>
                  </div>

                  <div className="font-bold text-xs text-slate-100 truncate">
                    {k.planetName}
                  </div>

                  <div className="text-[10px] text-amber-300/90 font-mono font-semibold">
                    {k.degreesInSign.toFixed(2)}°
                  </div>

                  <div className="text-[9px] text-slate-400 truncate mt-0.5">
                    {k.rashi.sanskritName} (H{k.house})
                  </div>

                  <div className="text-[8px] text-slate-500 line-clamp-1 mt-1 border-t border-slate-800/80 pt-0.5">
                    {k.lifeDomain}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Classical Strength & Divisional Launchers */}
      <div className="mt-3 w-full max-w-[840px] grid grid-cols-1 sm:grid-cols-3 gap-2">
        <button
          onClick={() => setViewMode("shodashavarga")}
          className="py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-700 hover:border-amber-400 text-slate-100 font-bold text-[11px] transition-all shadow-sm cursor-pointer text-center"
        >
          16 Vargas (D1-D60)
        </button>

        <button
          onClick={() => setViewMode("shadbala")}
          className="py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-700 hover:border-amber-400 text-slate-100 font-bold text-[11px] transition-all shadow-sm cursor-pointer text-center"
        >
          Shadbala (Planets)
        </button>

        <button
          onClick={() => setViewMode("bhavabala")}
          className="py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-700 hover:border-amber-400 text-slate-100 font-bold text-[11px] transition-all shadow-sm cursor-pointer text-center"
        >
          Bhava Bala (Houses)
        </button>
      </div>
    </div>
  );
}

export default React.memo(KundliChart);
