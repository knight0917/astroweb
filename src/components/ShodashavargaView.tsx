"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useAstroStore } from "../store/useAstroStore";
import {
  calculateShodashavargaChart,
  VARGA_DEFINITIONS,
  VargaId,
} from "../engine/shodashavarga";
import { evaluateRashiTulyaNavamsha } from "../engine/rashiTulyaNavamsha";
import { calculateVedicEphemeris } from "../engine/ephemeris";
import { RASHIS } from "../engine/constants";
import { analyzeCareerJobBusiness } from "../engine/careerJobBusiness";
import { calculateAshtakavarga } from "../engine/ashtakavarga";
import {
  generateVargaAshtakavargaReport,
  PlanetVargaBinduEntry,
} from "../engine/vargaAshtakavarga";
import { analyzeKarakamsha } from "../engine/jaimini";
import {
  calculateBhavaChalitChart,
  type BhavaChalitMethod,
} from "../engine/bhavaChalit";
import { formatDMS } from "../engine/rashiNakshatra";
import UpagrahaToggleButton from "./UpagrahaToggleButton";

export type VargaViewId = VargaId | "RTN" | "KL" | "BC";

const CLASSICAL_9_PLANETS = new Set([
  "Sun",
  "Moon",
  "Mars",
  "Mercury",
  "Jupiter",
  "Venus",
  "Saturn",
  "Rahu",
  "Ketu",
]);

export default function ShodashavargaView() {
  const {
    ephemeris,
    location,
    ayanamsha,
    houseSystem,
    nodeType,
    showModernPlanets,
    showUpagrahas,
    selectedEntityId,
    setSelectedEntityId,
    activeVargaId,
    setActiveVargaId,
    currentDate,
  } = useAstroStore();

  const [selectedVarga, setSelectedVarga] = useState<VargaViewId>(() => {
    return (activeVargaId as VargaViewId) || "D9";
  });
  const [chartType, setChartType] = useState<"north" | "south">("north");
  const [goelD1Overlay, setGoelD1Overlay] = useState<boolean>(false);
  const [categoryFilter, setCategoryFilter] = useState<"ALL" | "Shadvarga" | "Saptavarga" | "Dashavarga" | "RTN" | "KL" | "BC">("ALL");
  const [rtnLayerFilter, setRtnLayerFilter] = useState<"all" | "d9" | "d1">("all");
  const [klPlanetSource, setKlPlanetSource] = useState<"d1" | "d9">("d1");
  const [chalitMethod, setChalitMethod] = useState<BhavaChalitMethod>("sripati");
  const [selectedRfHouse, setSelectedRfHouse] = useState<number | null>(7);

  const nativeAge = useMemo(() => {
    if (!currentDate) return 30;
    const now = new Date();
    const diff = now.getTime() - new Date(currentDate).getTime();
    return Math.max(0, Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000)));
  }, [currentDate]);

  // Keep local selectedVarga in sync if activeVargaId changed externally
  useEffect(() => {
    if (activeVargaId && activeVargaId !== selectedVarga) {
      setSelectedVarga(activeVargaId as VargaViewId);
    }
  }, [activeVargaId]);

  const handleSelectVarga = (vId: VargaViewId) => {
    setSelectedVarga(vId);
    setActiveVargaId(vId);
  };

  const isRtnMode = selectedVarga === "RTN";
  const isKlMode = selectedVarga === "KL";
  const isBcMode = selectedVarga === "BC";

  const transitEphemeris = useMemo(() => {
    return calculateVedicEphemeris(new Date(), location, ayanamsha, houseSystem, nodeType);
  }, [location, ayanamsha, houseSystem, nodeType]);

  const rtnResult = useMemo(() => {
    return evaluateRashiTulyaNavamsha(ephemeris, transitEphemeris, nativeAge);
  }, [ephemeris, transitEphemeris, nativeAge]);

  const karakamsha = useMemo(() => {
    return analyzeKarakamsha(ephemeris);
  }, [ephemeris]);

  const bhavaChalit = useMemo(() => {
    return calculateBhavaChalitChart(ephemeris, chalitMethod, showUpagrahas, showModernPlanets);
  }, [ephemeris, chalitMethod, showUpagrahas, showModernPlanets]);

  const vargaChart = useMemo(() => {
    const vId: VargaId = isRtnMode || isKlMode || isBcMode ? "D1" : (selectedVarga as VargaId);
    return calculateShodashavargaChart(ephemeris, vId, showUpagrahas, showModernPlanets);
  }, [ephemeris, selectedVarga, isRtnMode, isKlMode, isBcMode, showUpagrahas, showModernPlanets]);

  const d1Chart = useMemo(() => {
    return calculateShodashavargaChart(ephemeris, "D1", showUpagrahas, showModernPlanets);
  }, [ephemeris, showUpagrahas, showModernPlanets]);

  const d9ChartForKl = useMemo(() => {
    return calculateShodashavargaChart(ephemeris, "D9", showUpagrahas, showModernPlanets);
  }, [ephemeris, showUpagrahas, showModernPlanets]);

  const d10CareerAnalysis = useMemo(() => {
    if (selectedVarga !== "D10") return null;
    return analyzeCareerJobBusiness(ephemeris);
  }, [ephemeris, selectedVarga]);

  const avResult = useMemo(() => calculateAshtakavarga(ephemeris), [ephemeris]);

  const activeGoelVargaId: VargaId = isRtnMode || isKlMode ? "D9" : isBcMode ? "D1" : (selectedVarga as VargaId);

  const vargaGoelMaster = useMemo(() => {
    return generateVargaAshtakavargaReport(ephemeris, avResult);
  }, [ephemeris, avResult]);

  const vargaGoelReport = vargaGoelMaster.allVargas[activeGoelVargaId];

  const goelPlanetMap = useMemo(() => {
    const map = new Map<string, PlanetVargaBinduEntry>();
    vargaGoelReport.planets.forEach((p) => map.set(p.planet, p));
    return map;
  }, [vargaGoelReport]);

  const isGoelOverlayActive = !isRtnMode && !isKlMode && !isBcMode && selectedVarga !== "D1" && goelD1Overlay;
  const d1AscRashiIndex = ((Math.floor(ephemeris.ascendant.siderealLongitude / 30) % 12) + 12) % 12;

  const klHouseOccupants = useMemo(() => {
    if (!isKlMode) return null;
    const baseSign = karakamsha.karakamshaRashi.index;
    const sourceEntities = klPlanetSource === "d9" ? d9ChartForKl.entities : d1Chart.entities;
    const map: Record<number, typeof sourceEntities> = {};
    for (let h = 1; h <= 12; h++) map[h] = [];
    sourceEntities.forEach((e) => {
      const klHouse = ((e.vargaSignIndex - baseSign + 12) % 12) + 1;
      map[klHouse].push({ ...e, house: klHouse });
    });
    return map;
  }, [isKlMode, klPlanetSource, karakamsha, d1Chart.entities, d9ChartForKl.entities]);

  const klTableEntities = useMemo(() => {
    if (!klHouseOccupants) return [];
    const rows: typeof d1Chart.entities = [];
    for (let h = 1; h <= 12; h++) {
      rows.push(...(klHouseOccupants[h] || []));
    }
    return rows;
  }, [klHouseOccupants]);

  const d1AlignedOccupants = useMemo(() => {
    if (!isGoelOverlayActive) return null;
    const map: Record<number, typeof vargaChart.entities> = {};
    for (let h = 1; h <= 12; h++) map[h] = [];
    vargaChart.entities.forEach((e) => {
      const alignedHouse = ((e.vargaSignIndex - d1AscRashiIndex + 12) % 12) + 1;
      map[alignedHouse].push(e);
    });
    return map;
  }, [isGoelOverlayActive, vargaChart.entities, d1AscRashiIndex]);

  const allVargas = Object.values(VARGA_DEFINITIONS);

  const filteredVargas = useMemo(() => {
    if (categoryFilter === "ALL" || categoryFilter === "RTN" || categoryFilter === "KL" || categoryFilter === "BC") return allVargas;
    return allVargas.filter((v) => {
      if (categoryFilter === "Shadvarga") return v.category === "Shadvarga";
      if (categoryFilter === "Saptavarga") return v.category === "Shadvarga" || v.category === "Saptavarga";
      if (categoryFilter === "Dashavarga")
        return v.category === "Shadvarga" || v.category === "Saptavarga" || v.category === "Dashavarga";
      return true;
    });
  }, [categoryFilter, allVargas]);

  const ascRashiIndex = isKlMode
    ? karakamsha.karakamshaRashi.index
    : isRtnMode || isBcMode || isGoelOverlayActive
    ? d1AscRashiIndex
    : vargaChart.ascendant.vargaSignIndex;

  const getNorthRashiNum = (houseNum: number) => {
    return ((ascRashiIndex + (houseNum - 1)) % 12) + 1;
  };

  const getNorthSavPts = (houseNum: number) => {
    const rashiIdx = (ascRashiIndex + (houseNum - 1)) % 12;
    return avResult.sarvaRashiBindus[rashiIdx] ?? 0;
  };

  const getNorthHouseLabel = (houseNum: number) => {
    const num = getNorthRashiNum(houseNum);
    if (!isGoelOverlayActive) return houseNum === 1 ? `${num} (Lagna)` : `${num}`;
    const sav = getNorthSavPts(houseNum);
    return houseNum === 1 ? `${num} (${sav}B)` : `${num}·${sav}B`;
  };

  const getNorthLabelFill = (houseNum: number) => {
    if (houseNum === 1) return "#10b981";
    if (!isGoelOverlayActive) return "#94a3b8";
    const sav = getNorthSavPts(houseNum);
    if (sav >= 28) return "#34d399";
    if (sav <= 23) return "#fb7185";
    return "#fbbf24";
  };

  // Map RTN occupants
  const rtnHouseOccupants = useMemo(() => {
    if (!isRtnMode) return {};
    const map: Record<number, typeof rtnResult.planets[string][]> = {};
    for (let i = 1; i <= 12; i++) map[i] = [];
    Object.values(rtnResult.planets).forEach((p) => {
      if (CLASSICAL_9_PLANETS.has(p.planetName)) {
        map[p.rtnHouseFromD1Lagna].push(p);
      }
    });
    return map;
  }, [isRtnMode, rtnResult]);

  // Compute D1-D9 Cross-Varga Conjunctions (when D1 and D9 planets share a house/sign)
  const crossVargaConjunctions = useMemo(() => {
    if (!isRtnMode) return [];
    const list: {
      house: number;
      rashiName: string;
      d1Grahas: string[];
      d9Grahas: string[];
      vargottamaGrahas: string[];
    }[] = [];

    for (let h = 1; h <= 12; h++) {
      const d1List = (d1Chart.houseOccupants[h] || []).filter(
        (p) => CLASSICAL_9_PLANETS.has(p.name) && !p.isUpagraha
      );
      const d9List = (rtnHouseOccupants[h] || []).filter((p) => CLASSICAL_9_PLANETS.has(p.planetName));
      if (d1List.length > 0 && d9List.length > 0) {
        const rashiIdx = (ascRashiIndex + h - 1) % 12;
        const d1Names = d1List.map((p) => p.name);
        const d9Names = d9List.map((p) => p.planetName);
        const vargottama = d1Names.filter((name) => d9Names.includes(name));
        list.push({
          house: h,
          rashiName: RASHIS[rashiIdx].englishName,
          d1Grahas: d1Names,
          d9Grahas: d9Names,
          vargottamaGrahas: vargottama,
        });
      }
    }
    return list;
  }, [isRtnMode, d1Chart, rtnHouseOccupants, ascRashiIndex]);

  const renderPlanetList = (houseNum: number) => {
    if (isRtnMode) {
      const d1List =
        rtnLayerFilter === "d9"
          ? []
          : (d1Chart.houseOccupants[houseNum] || []).filter(
              (p) => CLASSICAL_9_PLANETS.has(p.name) && !p.isUpagraha
            );
      const d9List =
        rtnLayerFilter === "d1"
          ? []
          : (rtnHouseOccupants[houseNum] || []).filter((p) => CLASSICAL_9_PLANETS.has(p.planetName));

      if (d1List.length === 0 && d9List.length === 0) return null;

      const totalCount = d1List.length + d9List.length;
      const badgeStyle =
        totalCount >= 6
          ? "text-[7.5px] px-1 py-0.2 gap-0.5"
          : totalCount >= 4
          ? "text-[8px] px-1.5 py-0.5 gap-0.5"
          : totalCount >= 2
          ? "text-[9px] px-1.5 py-0.5 gap-1"
          : "text-[10.5px] px-2 py-0.5 gap-1";

      return (
        <div className="flex flex-wrap gap-1 justify-center items-center w-full max-w-full p-0.5 overflow-visible">
          {/* D-1 Natal Physical Planets */}
          {d1List.map((p) => {
            const isSelected = selectedEntityId === p.id;
            return (
              <button
                key={`d1-${p.id}`}
                onClick={() => setSelectedEntityId(p.id)}
                className={`${badgeStyle} rounded font-extrabold flex items-center transition-all hover:scale-105 shadow-sm cursor-pointer ${
                  isSelected
                    ? "bg-sky-400 text-slate-950 ring-2 ring-white scale-105"
                    : p.dignity === "Exalted"
                    ? "bg-sky-950/90 text-emerald-300 border border-emerald-400 shadow-emerald-500/20"
                    : p.dignity === "Debilitated"
                    ? "bg-sky-950/90 text-rose-300 border border-rose-500/80 shadow-rose-500/20"
                    : p.isUpagraha
                    ? "bg-purple-950/90 text-purple-200 border border-purple-500/60"
                    : "bg-slate-900/90 text-sky-200 border border-sky-500/60 hover:border-sky-400"
                }`}
                title={`[D1 Natal Physical] ${p.name} at ${p.natalDegrees.toFixed(1)}° in House ${houseNum} (${p.dignity || "Neutral"})`}
              >
                <span className="text-[6.5px] px-0.5 py-0 rounded bg-sky-950 text-sky-300 font-mono border border-sky-600/40">
                  D1
                </span>
                <span>{p.name.substring(0, 2)}</span>
                {p.dignity === "Exalted" && <span className="text-[7.5px] text-emerald-400 font-black">▲</span>}
                {p.dignity === "Debilitated" && <span className="text-[7.5px] text-rose-400 font-black">▼</span>}
                {p.isRetro && <span className="text-[7.5px] text-purple-400 font-black">R</span>}
                {p.isCombust && <span className="text-[7.5px] text-orange-400">🔥</span>}
                <span className="text-[7.5px] opacity-75 font-mono">
                  {Math.floor(p.natalDegrees)}°
                </span>
              </button>
            );
          })}

          {/* D-9 Navamsha Soul Core Planets (RTN Projection) */}
          {d9List.map((p) => {
            const isSelected = selectedEntityId === p.planetId;
            return (
              <button
                key={`d9-${p.planetId}`}
                onClick={() => setSelectedEntityId(p.planetId)}
                className={`${badgeStyle} rounded font-extrabold flex items-center transition-all hover:scale-105 shadow-sm cursor-pointer ${
                  isSelected
                    ? "bg-amber-400 text-slate-950 ring-2 ring-white scale-105"
                    : p.isVargottama
                    ? "bg-gradient-to-r from-teal-950 to-cyan-950 text-cyan-200 border border-cyan-400 shadow-cyan-500/20 font-black"
                    : "bg-slate-900/90 text-amber-300 border border-amber-500/60 hover:border-amber-400"
                }`}
                title={`[D9 Soul Projection] ${p.planetName} in ${p.d9Rashi.englishName} Navamsha activating House ${houseNum}${p.isVargottama ? " (★ Vargottama)" : ""}`}
              >
                <span className="text-[6.5px] px-0.5 py-0 rounded bg-amber-950 text-amber-300 font-mono border border-amber-600/40">
                  D9
                </span>
                <span>{p.planetName.substring(0, 2)}</span>
                {p.isVargottama && (
                  <span className="text-[8px] text-cyan-300 font-black" title="Vargottama (वर्गोत्तम)">
                    ★
                  </span>
                )}
                <span className="text-[7.5px] opacity-75 font-mono">
                  {Math.floor(p.d1Longitude % 30)}°
                </span>
              </button>
            );
          })}
        </div>
      );
    }

    if (isBcMode) {
      const bcList = bhavaChalit.houseOccupants[houseNum] || [];
      if (bcList.length === 0) return null;
      const count = bcList.length;
      const badgeStyle =
        count >= 5
          ? "text-[8px] px-1 py-0.5"
          : count >= 3
          ? "text-[9px] px-1.5 py-0.5"
          : "text-[10.5px] px-2 py-0.5";

      return (
        <div className="flex flex-wrap gap-1 justify-center items-center w-full max-w-full p-1 overflow-visible">
          {bcList.map((e) => {
            const isSelected = selectedEntityId === e.id;
            const hasShift = e.shifted !== "same";
            return (
              <button
                key={e.id}
                onClick={() => setSelectedEntityId(e.id)}
                className={`${badgeStyle} rounded-md font-extrabold flex items-center gap-0.5 transition-all hover:scale-110 shadow-sm cursor-pointer ${
                  isSelected
                    ? "bg-amber-400 text-slate-950 ring-2 ring-white scale-105"
                    : hasShift
                    ? "bg-teal-950/95 text-teal-200 border border-teal-400 shadow-teal-500/20"
                    : e.isUpagraha
                    ? "bg-purple-950/90 text-purple-200 border border-purple-600/60"
                    : "bg-slate-800/95 text-amber-200 border border-slate-700 hover:border-teal-400/60"
                }`}
                title={`${e.name}: ${e.rashi.englishName} ${e.degInSign.toFixed(2)}° • D1 H${e.d1House} → Chalit H${e.chalitHouse}${hasShift ? " (SHIFTED)" : ""}`}
              >
                <span>{e.name.substring(0, 2)}</span>
                {e.isRetro && <span className="text-[7px] text-rose-400">R</span>}
                {hasShift && (
                  <span className="text-[7px] font-mono text-teal-300">
                    {e.shifted === "back" ? "←" : "→"}{e.d1House}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      );
    }

    const list =
      isKlMode && klHouseOccupants
        ? klHouseOccupants[houseNum] || []
        : isGoelOverlayActive && d1AlignedOccupants
        ? d1AlignedOccupants[houseNum] || []
        : vargaChart.houseOccupants[houseNum] || [];
    if (list.length === 0) return null;

    const count = list.length;
    const badgeStyle =
      count >= 5
        ? "text-[8.5px] px-1 py-0.5"
        : count >= 3
        ? "text-[9.5px] px-1.5 py-0.5"
        : "text-[11px] px-2 py-0.5";

    return (
      <div className="flex flex-wrap gap-1 justify-center items-center w-full max-w-full p-1 overflow-visible">
        {list.map((p) => {
          const isSelected = selectedEntityId === p.id;
          const goelEntry = isGoelOverlayActive ? goelPlanetMap.get(p.name) : undefined;
          return (
            <button
              key={p.id}
              onClick={() => setSelectedEntityId(p.id)}
              className={`${badgeStyle} rounded-md font-extrabold flex items-center gap-0.5 transition-all hover:scale-110 shadow-sm cursor-pointer ${
                isSelected
                  ? "bg-amber-400 text-slate-950 ring-2 ring-white scale-105"
                  : p.dignity === "Exalted"
                  ? "bg-emerald-950/90 text-emerald-300 border-2 border-emerald-400 shadow-emerald-500/20"
                  : p.dignity === "Debilitated"
                  ? "bg-rose-950/90 text-rose-300 border-2 border-rose-500/80 shadow-rose-500/20"
                  : p.dignity === "Own Sign" || p.dignity === "Moolatrikona"
                  ? "bg-amber-950/90 text-amber-300 border border-amber-400/80"
                  : p.isVargottama
                  ? "bg-cyan-950/90 text-cyan-300 border border-cyan-400 shadow-cyan-500/20"
                  : p.isUpagraha
                  ? "bg-purple-950/90 text-purple-200 border border-purple-600/60 hover:border-purple-400"
                  : "bg-slate-800/95 text-amber-200 border border-slate-700 hover:border-amber-400/60"
              }`}
              title={
                goelEntry
                  ? `${p.name} in ${goelEntry.vargaSignName}: Own D1 BAV ${goelEntry.vargaBavPoints} (avg ${goelEntry.exactMathAvg.toFixed(2)} • ${goelEntry.bavTier}), Sign SAV ${goelEntry.vargaSavPoints}`
                  : undefined
              }
            >
              <span>{p.name.substring(0, 2)}</span>
              {p.dignity === "Exalted" && <span className="text-[8px] text-emerald-400 font-black" title="Exalted (उच्च)">▲</span>}
              {p.dignity === "Debilitated" && <span className="text-[8px] text-rose-400 font-black" title="Debilitated (नीच)">▼</span>}
              {p.isVargottama && <span className="text-[8px] text-cyan-400 font-black" title="Vargottama (वर्गोत्तम)">★</span>}
              {p.isRetro && <span className="text-[8px] text-purple-400 font-extrabold" title="Retrograde (वक्री)">R</span>}
              {p.isCombust && <span className="text-[8px] text-orange-400 font-bold" title="Combust (अस्त)">🔥</span>}
              {goelEntry ? (
                <span
                  className={`text-[8px] px-1 rounded font-mono font-black ${
                    goelEntry.isAboveAverage
                      ? "bg-emerald-500/25 text-emerald-200 border border-emerald-400/50"
                      : goelEntry.bavTier === "At / Near Average"
                      ? "bg-amber-500/20 text-amber-200"
                      : "bg-rose-500/30 text-rose-200 border border-rose-400/50"
                  }`}
                >
                  {goelEntry.vargaBavPoints}B
                </span>
              ) : (
                <span className="text-[8px] opacity-75 font-mono">{Math.floor(p.natalDegrees)}°</span>
              )}
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-4 sm:gap-6 animate-in fade-in duration-200 w-full max-w-full min-w-0">
      {/* Header Banner */}
      <div className="glass-panel p-3 sm:p-4 md:p-6 rounded-2xl border border-slate-800 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 bg-slate-950/80 w-full max-w-full min-w-0">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xl sm:text-2xl text-amber-400">✨</span>
            <h2 className="text-base sm:text-xl md:text-2xl font-extrabold bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent break-words">
              Classical Parashari Shodashavarga (षोडशवर्ग / 16 Divisional Charts)
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1 break-words">
            Brihat Parashara Hora Shastra (BPHS Ch. 6) • Precision Micro-Divisional Charts for Complete Karmic Verification
          </p>
        </div>

        {/* Category Filter Pills including RTN, Karakamsha Lagna & Bhava Chalit */}
        <div className="flex flex-wrap items-center gap-1 bg-slate-900/90 p-1 rounded-xl border border-slate-800 text-xs max-w-full">
          {(["ALL", "Shadvarga", "Saptavarga", "Dashavarga", "RTN", "KL", "BC"] as const).map((cat) => {
            const isActive =
              categoryFilter === cat ||
              (cat === "RTN" && isRtnMode) ||
              (cat === "KL" && isKlMode) ||
              (cat === "BC" && isBcMode);
            return (
              <button
                key={cat}
                onClick={() => {
                  setCategoryFilter(cat);
                  if (cat === "RTN") handleSelectVarga("RTN");
                  else if (cat === "KL") handleSelectVarga("KL");
                  else if (cat === "BC") handleSelectVarga("BC");
                  else if (isRtnMode || isKlMode || isBcMode) handleSelectVarga("D9");
                }}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1 ${
                  isActive
                    ? cat === "KL"
                      ? "bg-indigo-500 text-white shadow"
                      : cat === "BC"
                      ? "bg-teal-500 text-slate-950 shadow"
                      : "bg-amber-500 text-slate-950 shadow"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {cat === "RTN" && <span>🌸</span>}
                {cat === "KL" && <span>🕉️</span>}
                {cat === "BC" && <span>🏛️</span>}
                <span>
                  {cat === "ALL"
                    ? "All 16 Vargas"
                    : cat === "RTN"
                    ? "Rashi Tulya Navamsha (RTN)"
                    : cat === "KL"
                    ? "Karakamsha (KL)"
                    : cat === "BC"
                    ? "Bhava Chalit (BC)"
                    : `${cat}`}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 16-Varga Quick Selector Horizontal Carousel with Snap Scrolling */}
      <div className="glass-panel p-2.5 sm:p-3 rounded-2xl border border-slate-800 shadow-xl bg-slate-950/90 overflow-x-auto snap-scroll-x no-scrollbar w-full max-w-full min-w-0">
        <div className="flex items-center gap-2 min-w-max">
          {/* Dedicated RTN Button in Carousel */}
          <button
            onClick={() => {
              handleSelectVarga("RTN");
              setCategoryFilter("RTN");
            }}
            className={`snap-item px-3 sm:px-3.5 py-2 sm:py-2.5 rounded-xl text-xs font-bold transition-all flex flex-col items-start gap-0.5 border cursor-pointer ${
              isRtnMode
                ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 border-amber-300 shadow-lg shadow-amber-500/25 scale-105"
                : "bg-amber-950/40 hover:bg-amber-900/60 text-amber-200 border-amber-600/40"
            }`}
          >
            <div className="flex items-center gap-1.5 w-full justify-between">
              <span className="font-extrabold text-sm flex items-center gap-1">
                <span>🌸</span>
                <span>RTN</span>
              </span>
              <span
                className={`text-[9px] px-1.5 py-0.2 rounded font-mono ${
                  isRtnMode ? "bg-slate-950 text-amber-300" : "bg-amber-900/80 text-amber-200"
                }`}
              >
                D1 ⮂ D9
              </span>
            </div>
            <span className="text-[10px] opacity-90 truncate max-w-[120px]">Rashi Tulya Nav.</span>
          </button>

          {/* Dedicated Karakamsha Lagna (KL) Button in Carousel */}
          <button
            onClick={() => {
              handleSelectVarga("KL");
              setCategoryFilter("KL");
            }}
            className={`snap-item px-3 sm:px-3.5 py-2 sm:py-2.5 rounded-xl text-xs font-bold transition-all flex flex-col items-start gap-0.5 border cursor-pointer ${
              isKlMode
                ? "bg-gradient-to-r from-indigo-500 to-violet-500 text-white border-indigo-300 shadow-lg shadow-indigo-500/25 scale-105"
                : "bg-indigo-950/40 hover:bg-indigo-900/60 text-indigo-200 border-indigo-500/40"
            }`}
            title={`Karakamsha Lagna (KL): Atmakaraka ${karakamsha.atmakaraka.planetName}'s D9 sign (${karakamsha.karakamshaRashi.englishName}) as House 1`}
          >
            <div className="flex items-center gap-1.5 w-full justify-between">
              <span className="font-extrabold text-sm flex items-center gap-1">
                <span>🕉️</span>
                <span>KL</span>
              </span>
              <span
                className={`text-[9px] px-1.5 py-0.2 rounded font-mono ${
                  isKlMode ? "bg-slate-950 text-indigo-200" : "bg-indigo-900/80 text-indigo-200"
                }`}
              >
                AK → D9
              </span>
            </div>
            <span className="text-[10px] opacity-90 truncate max-w-[120px]">Karakamsha Lagna</span>
          </button>

          {/* Dedicated Bhava Chalita (BC) Button in Carousel */}
          <button
            onClick={() => {
              handleSelectVarga("BC");
              setCategoryFilter("BC");
            }}
            className={`snap-item px-3 sm:px-3.5 py-2 sm:py-2.5 rounded-xl text-xs font-bold transition-all flex flex-col items-start gap-0.5 border cursor-pointer ${
              isBcMode
                ? "bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 border-teal-200 shadow-lg shadow-teal-500/25 scale-105"
                : "bg-teal-950/40 hover:bg-teal-900/60 text-teal-200 border-teal-500/40"
            }`}
            title="Bhava Chalita (Sripati Paddhati / Equal Midpoint): True house cusps & D1 → Chalit planet shifts"
          >
            <div className="flex items-center gap-1.5 w-full justify-between">
              <span className="font-extrabold text-sm flex items-center gap-1">
                <span>🏛️</span>
                <span>BC</span>
              </span>
              <span
                className={`text-[9px] px-1.5 py-0.2 rounded font-mono ${
                  isBcMode ? "bg-slate-950 text-teal-300" : "bg-teal-900/80 text-teal-200"
                }`}
              >
                {bhavaChalit.shiftedCount} Shift
              </span>
            </div>
            <span className="text-[10px] opacity-90 truncate max-w-[120px]">Bhava Chalit</span>
          </button>

          {filteredVargas.map((v) => {
            const isSelected = selectedVarga === v.id;
            const isD10 = v.id === "D10";
            const gRep = vargaGoelMaster.allVargas[v.id];
            const savDeltaStr =
              v.id === "D1"
                ? "Base"
                : gRep.savDelta > 0
                ? `+${gRep.savDelta}`
                : `${gRep.savDelta}`;
            return (
              <button
                key={v.id}
                onClick={() => handleSelectVarga(v.id)}
                className={`snap-item px-3 sm:px-3.5 py-2 sm:py-2.5 rounded-xl text-xs font-bold transition-all flex flex-col items-start gap-0.5 border cursor-pointer ${
                  isSelected
                    ? "bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 border-amber-300 shadow-lg shadow-amber-500/25 scale-105"
                    : isD10
                    ? "bg-gradient-to-br from-purple-950/50 via-slate-900/90 to-amber-950/40 hover:bg-purple-900/60 text-amber-200 border-amber-500/60 shadow-md shadow-amber-500/10"
                    : "bg-slate-900/70 hover:bg-slate-800/80 text-slate-300 border-slate-800"
                }`}
                title={`${v.id} (${v.name}): Goel SAV ${gRep.vargaSavTotal} (${savDeltaStr} vs D1 ${gRep.d1BaselineSav}), BAV ${gRep.vargaBavTotal}`}
              >
                <div className="flex items-center gap-1.5 w-full justify-between">
                  <div className="flex items-center gap-1">
                    <span className="font-extrabold text-sm">{v.id}</span>
                    {isD10 && (
                      <span className={`text-[8px] font-black uppercase px-1.5 py-0.5 rounded flex items-center gap-0.5 tracking-tight ${
                        isSelected
                          ? "bg-slate-950 text-amber-300 font-mono"
                          : "bg-gradient-to-r from-amber-400 to-yellow-400 text-slate-950 font-sans shadow animate-pulse"
                      }`}>
                        <span>⚡</span>
                        <span>Secret</span>
                      </span>
                    )}
                  </div>
                  <span
                    className={`text-[9px] px-1.5 py-0.2 rounded font-mono font-bold ${
                      isSelected
                        ? "bg-slate-950 text-amber-300"
                        : v.id === "D1"
                        ? "bg-amber-950/80 text-amber-300 border border-amber-500/40"
                        : gRep.savDelta > 0
                        ? "bg-emerald-950/80 text-emerald-300 border border-emerald-500/40"
                        : gRep.savDelta < 0
                        ? "bg-rose-950/80 text-rose-300 border border-rose-500/40"
                        : "bg-slate-800 text-slate-300"
                    }`}
                  >
                    {savDeltaStr}
                  </span>
                </div>
                <span className="text-[10px] opacity-90 truncate max-w-[120px]">{v.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Grid: Chart Canvas (Left) + Varga Deep Analysis & Table (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start w-full max-w-full min-w-0">
        {/* Left Column: Interactive Varga Chart Canvas (7 cols) */}
        <div className="lg:col-span-7 glass-panel p-2.5 sm:p-3.5 md:p-5 rounded-2xl border border-slate-800 shadow-2xl bg-slate-950/85 flex flex-col items-center w-full max-w-full min-w-0">
          {/* Chart Header */}
          <div className="w-full max-w-full min-w-0 flex flex-wrap items-center justify-between gap-2 mb-3 sm:mb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg text-amber-400">☸</span>
                <h3 className="font-extrabold text-slate-100 text-sm sm:text-base">
                  {isRtnMode
                    ? "🌸 Rashi Tulya Navamsha (RTN) — Cross-Varga Projection"
                    : isKlMode
                    ? `🕉️ Karakamsha Lagna (KL) — ${klPlanetSource === "d9" ? "D9 Swamsha View" : "D1 Rashi Projection"}`
                    : isBcMode
                    ? `🏛️ Bhava Chalita (BC) — ${chalitMethod === "sripati" ? "Sripati Paddhati (Porphyry)" : "Equal Midpoint (±15°)"}`
                    : `${vargaChart.varga.id} — ${vargaChart.varga.name} (${vargaChart.varga.sanskritName})`}
                </h3>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">
                {isRtnMode ? (
                  <span>
                    D-1 Earthly Lagna:{" "}
                    <span className="text-emerald-400 font-bold font-mono">
                      {rtnResult.d1LagnaRashi.englishName} ({rtnResult.d1LagnaRashi.sanskritName})
                    </span>{" "}
                    • D-9 Soul Core:{" "}
                    <span className="text-amber-300 font-bold font-mono">
                      {rtnResult.d9LagnaRashi.englishName}
                    </span>
                  </span>
                ) : isBcMode ? (
                  <span>
                    Asc (H1 Madhya):{" "}
                    <span className="text-teal-300 font-bold font-mono">
                      {RASHIS[Math.floor(bhavaChalit.ascendantLongitude / 30)].englishName}{" "}
                      {formatDMS(bhavaChalit.ascendantLongitude % 30)}
                    </span>{" "}
                    • MC (H10 Madhya):{" "}
                    <span className="text-amber-300 font-bold font-mono">
                      {RASHIS[Math.floor(bhavaChalit.midheavenLongitude / 30)].englishName}{" "}
                      {formatDMS(bhavaChalit.midheavenLongitude % 30)}
                    </span>
                  </span>
                ) : isKlMode ? (
                  <span>
                    KL Sign:{" "}
                    <span className="text-emerald-400 font-bold font-mono">
                      {karakamsha.karakamshaRashi.englishName} ({karakamsha.karakamshaRashi.sanskritName})
                    </span>{" "}
                    • AK:{" "}
                    <span className="text-amber-300 font-bold font-mono">
                      {karakamsha.atmakaraka.symbol} {karakamsha.atmakaraka.planetName} ({karakamsha.atmakaraka.degreesInSign.toFixed(2)}°)
                    </span>{" "}
                    • Swamsha (D9 Lagna):{" "}
                    <span className="text-indigo-300 font-bold font-mono">
                      {karakamsha.swamshaRashi.englishName}
                    </span>
                  </span>
                ) : (
                  <span>
                    Varga Lagna:{" "}
                    <span className="text-emerald-400 font-bold font-mono">
                      {vargaChart.ascendant.vargaRashi.englishName} ({vargaChart.ascendant.vargaRashi.sanskritName})
                    </span>{" "}
                    • Division: {vargaChart.varga.spanDegrees.toFixed(2)}°
                  </span>
                )}
              </p>
            </div>

            {/* North/South Indian Switcher & RTN Layer Switcher */}
            <div className="flex flex-wrap items-center gap-2">
              {isRtnMode && (
                <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
                  <span className="text-[10px] font-bold text-slate-400 px-1">Show:</span>
                  <button
                    onClick={() => setRtnLayerFilter("all")}
                    className={`px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer text-[11px] ${
                      rtnLayerFilter === "all"
                        ? "bg-amber-500 text-slate-950 shadow font-bold"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    Both (D1 + D9)
                  </button>
                  <button
                    onClick={() => setRtnLayerFilter("d9")}
                    className={`px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer text-[11px] ${
                      rtnLayerFilter === "d9"
                        ? "bg-amber-500 text-slate-950 shadow font-bold"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    🌸 D9 Only
                  </button>
                  <button
                    onClick={() => setRtnLayerFilter("d1")}
                    className={`px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer text-[11px] ${
                      rtnLayerFilter === "d1"
                        ? "bg-sky-500 text-slate-950 shadow font-bold"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    🔵 D1 Only
                  </button>
                </div>
              )}

              {isKlMode && (
                <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-indigo-500/40 text-xs">
                  <button
                    type="button"
                    onClick={() => setKlPlanetSource("d1")}
                    className={`px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer text-[11px] ${
                      klPlanetSource === "d1"
                        ? "bg-indigo-500 text-white shadow font-bold"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    D1 Planets (KL)
                  </button>
                  <button
                    type="button"
                    onClick={() => setKlPlanetSource("d9")}
                    className={`px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer text-[11px] ${
                      klPlanetSource === "d9"
                        ? "bg-indigo-500 text-white shadow font-bold"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    D9 Planets (Swamsha)
                  </button>
                </div>
              )}

              {isBcMode && (
                <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-teal-500/40 text-xs">
                  <button
                    type="button"
                    onClick={() => setChalitMethod("sripati")}
                    className={`px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer text-[11px] ${
                      chalitMethod === "sripati"
                        ? "bg-teal-500 text-slate-950 shadow font-bold"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    Sripati (Porphyry)
                  </button>
                  <button
                    type="button"
                    onClick={() => setChalitMethod("equal_chalit")}
                    className={`px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer text-[11px] ${
                      chalitMethod === "equal_chalit"
                        ? "bg-teal-500 text-slate-950 shadow font-bold"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    Equal (±15°)
                  </button>
                </div>
              )}

              {!isRtnMode && !isKlMode && !isBcMode && selectedVarga !== "D1" && (
                <button
                  type="button"
                  onClick={() => setGoelD1Overlay((v) => !v)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer border flex items-center gap-1 ${
                    goelD1Overlay
                      ? "bg-emerald-500 text-slate-950 border-emerald-300 shadow"
                      : "bg-slate-950 text-emerald-300 border-emerald-500/40 hover:bg-emerald-950/40"
                  }`}
                  title="V.P. Goel Visual Trick: Lock D1 Lagna at House 1 so signs match D1 1:1 and overlay D1 SAV & Own-BAV bindus"
                >
                  <span>📊</span>
                  <span>{goelD1Overlay ? "D1-Aligned + SAV/BAV: ON" : "D1-Aligned + SAV/BAV"}</span>
                </button>
              )}

              {!isRtnMode && <UpagrahaToggleButton />}

              <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
                <button
                  onClick={() => setChartType("north")}
                  className={`px-3 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                    chartType === "north" ? "bg-amber-500 text-slate-950 shadow" : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  North (Diamond)
                </button>
                <button
                  onClick={() => setChartType("south")}
                  className={`px-3 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                    chartType === "south" ? "bg-amber-500 text-slate-950 shadow" : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  South (Box)
                </button>
              </div>
            </div>
          </div>

          {/* RTN Special Banner */}
          {isRtnMode && (
            <div className="w-full mb-3 p-2.5 rounded-xl bg-gradient-to-r from-amber-950/50 via-slate-900/80 to-purple-950/50 border border-amber-500/40 flex flex-wrap items-center justify-between gap-2 text-xs shadow-inner">
              <div className="flex items-center gap-2 text-amber-200">
                <span className="text-base">🌸</span>
                <span className="font-bold">Rashi Tulya Navamsha (RTN) Cross-Varga Overlay:</span>
                <span className="text-slate-300">
                  D-9 Navamsha signs mapped directly onto D-1 Lagna houses with dual planetary display.
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-sky-300 font-semibold bg-sky-950/80 px-2 py-0.5 rounded-md border border-sky-500/40">
                  🔵 D1 Physical
                </span>
                <span className="text-[10px] text-amber-300 font-bold bg-amber-900/60 px-2 py-0.5 rounded-md border border-amber-500/40">
                  🌸 D9 Soul Fruit
                </span>
              </div>
            </div>
          )}

          {/* V.P. Goel D1-Aligned Fixed Zodiac Banner */}
          {isGoelOverlayActive && (
            <div className="w-full mb-3 p-2.5 rounded-xl bg-emerald-950/35 border border-emerald-500/45 flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-2 text-emerald-200">
                <span>📊</span>
                <span>
                  <strong>V.P. Goel D1-Aligned Mode:</strong> House 1 locked to D1 Lagna (
                  <strong className="text-emerald-300">{RASHIS[d1AscRashiIndex].englishName}</strong>) so signs match D1 1:1. Numbers show{" "}
                  <strong className="text-amber-300">D1 SAV</strong> per sign &amp; <strong className="text-cyan-300">Own BAV</strong> per planet (green = above avg Dasha helper).
                </span>
              </div>
              <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-slate-950 text-emerald-300 border border-emerald-500/40">
                SAV {vargaGoelReport.vargaSavTotal} ({vargaGoelReport.savDelta >= 0 ? `+${vargaGoelReport.savDelta}` : vargaGoelReport.savDelta}) • BAV {vargaGoelReport.vargaBavTotal} ({vargaGoelReport.bavDelta >= 0 ? `+${vargaGoelReport.bavDelta}` : vargaGoelReport.bavDelta})
              </span>
            </div>
          )}

          {/* KL Special Banner */}
          {isKlMode && (
            <div className="w-full mb-3 p-2.5 rounded-xl bg-gradient-to-r from-indigo-950/60 via-slate-900/80 to-purple-950/50 border border-indigo-500/40 flex flex-wrap items-center justify-between gap-2 text-xs shadow-inner">
              <div className="flex items-center gap-2 text-indigo-200">
                <span className="text-base">🕉️</span>
                <span className="font-bold">Karakamsha Lagna (KL):</span>
                <span className="text-slate-300">
                  House 1 set to AK <strong>{karakamsha.atmakaraka.planetName}</strong>&apos;s D9 sign (
                  <strong className="text-indigo-200">{karakamsha.karakamshaRashi.englishName}</strong>) — viewing{" "}
                  <strong>{klPlanetSource === "d9" ? "D9 Navamsha" : "D1 Rashi"}</strong> planets.
                </span>
              </div>
              <span className="text-[10px] text-amber-300 font-bold bg-amber-950/60 px-2 py-0.5 rounded-md border border-amber-500/40">
                Ishta: {karakamsha.ishtaDevata.deity}
              </span>
            </div>
          )}

          {/* BC Special Banner */}
          {isBcMode && (
            <div className="w-full mb-3 p-2.5 rounded-xl bg-gradient-to-r from-teal-950/60 via-slate-900/80 to-emerald-950/50 border border-teal-500/40 flex flex-wrap items-center justify-between gap-2 text-xs shadow-inner">
              <div className="flex items-center gap-2 text-teal-200">
                <span className="text-base">🏛️</span>
                <span className="font-bold">Bhava Chalita (भाव चलित):</span>
                <span className="text-slate-300">
                  Planets keep D1 signs &amp; dignities, plotted in their{" "}
                  <strong>{chalitMethod === "sripati" ? "Sripati" : "Equal-Midpoint"}</strong> house. Tealed badges shifted from D1.
                </span>
              </div>
              <span className="text-[10px] text-teal-300 font-bold bg-teal-950/80 px-2 py-0.5 rounded-md border border-teal-500/40 font-mono">
                {bhavaChalit.shiftedCount} Planet{bhavaChalit.shiftedCount === 1 ? "" : "s"} Shifted
              </span>
            </div>
          )}

          {/* Vargottama Banner for D2..D60 */}
          {!isRtnMode && !isKlMode && !isBcMode && vargaChart.varga.id !== "D1" && vargaChart.vargottamaPlanets.length > 0 && (
            <div className="w-full mb-3 p-2.5 rounded-xl bg-emerald-950/40 border border-emerald-500/50 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-emerald-300">
                <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
                <span className="font-bold">Vargottama Grahas in {vargaChart.varga.id}:</span>
                <span className="font-mono font-extrabold text-emerald-200">
                  {vargaChart.vargottamaPlanets.join(", ")}
                </span>
              </div>
              <span className="text-[10px] text-emerald-400 font-semibold bg-emerald-900/60 px-2 py-0.5 rounded-md border border-emerald-500/40">
                Parashari Strength (वर्गोत्तम)
              </span>
            </div>
          )}

          {/* D1 Key Planetary Dignities Banner */}
          {!isRtnMode && !isKlMode && !isBcMode && vargaChart.varga.id === "D1" && (
            <div className="w-full mb-3 p-2.5 rounded-xl bg-slate-900/90 border border-amber-500/40 flex flex-wrap items-center justify-between gap-2 text-xs shadow-inner">
              <div className="flex flex-wrap items-center gap-2 text-slate-200">
                <span className="text-amber-400 font-extrabold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />
                  <span>D1 Dignities & Avasthas:</span>
                </span>
                <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10.5px]">
                  {vargaChart.entities
                    .filter((e) => !e.isUpagraha && (e.dignity === "Exalted" || e.dignity === "Debilitated" || e.dignity === "Own Sign" || e.dignity === "Moolatrikona" || e.isRetro || e.isCombust))
                    .map((e) => (
                      <span
                        key={e.id}
                        className={`px-2 py-0.5 rounded-md font-bold border text-[10px] flex items-center gap-1 ${
                          e.dignity === "Exalted"
                            ? "bg-emerald-950/90 text-emerald-300 border-emerald-500"
                            : e.dignity === "Debilitated"
                            ? "bg-rose-950/90 text-rose-300 border-rose-500"
                            : e.dignity === "Own Sign" || e.dignity === "Moolatrikona"
                            ? "bg-amber-950/90 text-amber-300 border-amber-500/80"
                            : "bg-slate-800 text-slate-300 border-slate-700"
                        }`}
                      >
                        <span>{e.name}:</span>
                        <span>{e.dignity}</span>
                        {e.isRetro && <span className="text-purple-400 font-black">[R]</span>}
                        {e.isCombust && <span className="text-orange-400 font-bold text-[9px]">[C]</span>}
                      </span>
                    ))}
                </div>
              </div>
              <span className="text-[10px] text-amber-400 font-semibold bg-amber-950/60 px-2 py-0.5 rounded-md border border-amber-500/30">
                Rashi Chakra (D1)
              </span>
            </div>
          )}

          {/* SVG Chart Renderer */}
          <div className="relative w-full max-w-[340px] xs:max-w-[400px] sm:max-w-[460px] aspect-square flex items-center justify-center bg-slate-950/80 rounded-2xl border border-slate-800/80 p-1.5 sm:p-2 shadow-inner">
            {chartType === "north" ? (
              <svg viewBox="0 0 400 400" className="w-full h-full text-slate-200">
                <rect x="5" y="5" width="390" height="390" fill="none" stroke="#334155" strokeWidth="2.5" />
                <line x1="5" y1="5" x2="395" y2="395" stroke="#475569" strokeWidth="1.8" />
                <line x1="395" y1="5" x2="5" y2="395" stroke="#475569" strokeWidth="1.8" />
                <polygon points="200,5 395,200 200,395 5,200" fill="none" stroke="#f59e0b" strokeWidth="2" />

                {/* House 1 (Lagna) */}
                <text x="200" y={isGoelOverlayActive ? "44" : "28"} textAnchor="middle" fill={getNorthLabelFill(1)} fontSize={isGoelOverlayActive ? "9.5" : "12"} fontWeight="bold" className="font-mono">
                  {getNorthHouseLabel(1)}
                </text>
                <foreignObject x="110" y={isGoelOverlayActive ? "50" : "38"} width="180" height={isGoelOverlayActive ? "108" : "120"} className="overflow-visible">
                  <div className="h-full flex items-center justify-center">{renderPlanetList(1)}</div>
                </foreignObject>

                {/* House 2 */}
                <text x="102" y="21" textAnchor="middle" fill={getNorthLabelFill(2)} fontSize={isGoelOverlayActive ? "9" : "11"} fontWeight="bold" className="font-mono">
                  {getNorthHouseLabel(2)}
                </text>
                <foreignObject x="15" y="25" width="170" height="80" className="overflow-visible">
                  <div className="h-full flex items-center justify-center">{renderPlanetList(2)}</div>
                </foreignObject>

                {/* House 3 */}
                <text x={isGoelOverlayActive ? "11" : "28"} y={isGoelOverlayActive ? "64" : "110"} textAnchor={isGoelOverlayActive ? "start" : "middle"} fill={getNorthLabelFill(3)} fontSize={isGoelOverlayActive ? "8.5" : "11"} fontWeight="bold" className="font-mono">
                  {getNorthHouseLabel(3)}
                </text>
                <foreignObject x="10" y={isGoelOverlayActive ? "68" : "45"} width="105" height={isGoelOverlayActive ? "110" : "140"} className="overflow-visible">
                  <div className="h-full flex items-center justify-center">{renderPlanetList(3)}</div>
                </foreignObject>

                {/* House 4 */}
                <text x={isGoelOverlayActive ? "102" : "75"} y={isGoelOverlayActive ? "132" : "165"} textAnchor="middle" fill={getNorthLabelFill(4)} fontSize={isGoelOverlayActive ? "9" : "11"} fontWeight="bold" className="font-mono">
                  {getNorthHouseLabel(4)}
                </text>
                <foreignObject x="25" y={isGoelOverlayActive ? "138" : "130"} width="150" height={isGoelOverlayActive ? "128" : "140"} className="overflow-visible">
                  <div className="h-full flex items-center justify-center">{renderPlanetList(4)}</div>
                </foreignObject>

                {/* House 5 */}
                <text x={isGoelOverlayActive ? "11" : "28"} y={isGoelOverlayActive ? "342" : "300"} textAnchor={isGoelOverlayActive ? "start" : "middle"} fill={getNorthLabelFill(5)} fontSize={isGoelOverlayActive ? "8.5" : "11"} fontWeight="bold" className="font-mono">
                  {getNorthHouseLabel(5)}
                </text>
                <foreignObject x="10" y="215" width="105" height={isGoelOverlayActive ? "118" : "140"} className="overflow-visible">
                  <div className="h-full flex items-center justify-center">{renderPlanetList(5)}</div>
                </foreignObject>

                {/* House 6 */}
                <text x="102" y="388" textAnchor="middle" fill={getNorthLabelFill(6)} fontSize={isGoelOverlayActive ? "9" : "11"} fontWeight="bold" className="font-mono">
                  {getNorthHouseLabel(6)}
                </text>
                <foreignObject x="15" y="290" width="170" height="82" className="overflow-visible">
                  <div className="h-full flex items-center justify-center">{renderPlanetList(6)}</div>
                </foreignObject>

                {/* House 7 */}
                <text x="200" y={isGoelOverlayActive ? "364" : "386"} textAnchor="middle" fill={getNorthLabelFill(7)} fontSize={isGoelOverlayActive ? "9.5" : "11"} fontWeight="bold" className="font-mono">
                  {getNorthHouseLabel(7)}
                </text>
                <foreignObject x="110" y="242" width="180" height={isGoelOverlayActive ? "108" : "120"} className="overflow-visible">
                  <div className="h-full flex items-center justify-center">{renderPlanetList(7)}</div>
                </foreignObject>

                {/* House 8 */}
                <text x="298" y="388" textAnchor="middle" fill={getNorthLabelFill(8)} fontSize={isGoelOverlayActive ? "9" : "11"} fontWeight="bold" className="font-mono">
                  {getNorthHouseLabel(8)}
                </text>
                <foreignObject x="215" y="290" width="170" height="82" className="overflow-visible">
                  <div className="h-full flex items-center justify-center">{renderPlanetList(8)}</div>
                </foreignObject>

                {/* House 9 */}
                <text x={isGoelOverlayActive ? "389" : "372"} y={isGoelOverlayActive ? "342" : "300"} textAnchor={isGoelOverlayActive ? "end" : "middle"} fill={getNorthLabelFill(9)} fontSize={isGoelOverlayActive ? "8.5" : "11"} fontWeight="bold" className="font-mono">
                  {getNorthHouseLabel(9)}
                </text>
                <foreignObject x="285" y="215" width="105" height={isGoelOverlayActive ? "118" : "140"} className="overflow-visible">
                  <div className="h-full flex items-center justify-center">{renderPlanetList(9)}</div>
                </foreignObject>

                {/* House 10 */}
                <text x={isGoelOverlayActive ? "298" : "325"} y={isGoelOverlayActive ? "132" : "165"} textAnchor="middle" fill={getNorthLabelFill(10)} fontSize={isGoelOverlayActive ? "9" : "11"} fontWeight="bold" className="font-mono">
                  {getNorthHouseLabel(10)}
                </text>
                <foreignObject x="225" y={isGoelOverlayActive ? "138" : "130"} width="150" height={isGoelOverlayActive ? "128" : "140"} className="overflow-visible">
                  <div className="h-full flex items-center justify-center">{renderPlanetList(10)}</div>
                </foreignObject>

                {/* House 11 */}
                <text x={isGoelOverlayActive ? "389" : "372"} y={isGoelOverlayActive ? "64" : "110"} textAnchor={isGoelOverlayActive ? "end" : "middle"} fill={getNorthLabelFill(11)} fontSize={isGoelOverlayActive ? "8.5" : "11"} fontWeight="bold" className="font-mono">
                  {getNorthHouseLabel(11)}
                </text>
                <foreignObject x="285" y={isGoelOverlayActive ? "68" : "45"} width="105" height={isGoelOverlayActive ? "110" : "140"} className="overflow-visible">
                  <div className="h-full flex items-center justify-center">{renderPlanetList(11)}</div>
                </foreignObject>

                {/* House 12 */}
                <text x="298" y="21" textAnchor="middle" fill={getNorthLabelFill(12)} fontSize={isGoelOverlayActive ? "9" : "11"} fontWeight="bold" className="font-mono">
                  {getNorthHouseLabel(12)}
                </text>
                <foreignObject x="215" y="25" width="170" height="85" className="overflow-visible">
                  <div className="h-full flex items-center justify-center">{renderPlanetList(12)}</div>
                </foreignObject>
              </svg>
            ) : (
              <div className="grid grid-cols-4 grid-rows-4 w-full h-full border-2 border-amber-500/80 text-xs">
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
                  const houseNum = ((rashiIdx - ascRashiIndex + 12) % 12) + 1;
                  const isLagna = rashiIdx === ascRashiIndex;

                  return (
                    <div
                      key={rashiIdx}
                      style={{ gridColumn: col, gridRow: row }}
                      className={`border border-slate-700/80 p-1 flex flex-col justify-between overflow-hidden ${
                        isLagna ? "bg-emerald-950/30 ring-1 ring-inset ring-emerald-500/50" : "bg-slate-900/40"
                      }`}
                    >
                      <div className="flex justify-between items-center text-[10px] gap-0.5">
                        <span className="text-slate-400 font-semibold truncate">{rashi.sanskritName}</span>
                        {isLagna && (
                          <span className="text-[8.5px] font-extrabold px-1 bg-emerald-500 text-slate-950 rounded">
                            {isGoelOverlayActive ? "D1 LAG" : "LAGNA"}
                          </span>
                        )}
                        {isGoelOverlayActive ? (
                          <span
                            className={`text-[9px] font-mono font-bold px-1 rounded ${
                              (avResult.sarvaRashiBindus[rashiIdx] ?? 0) >= 28
                                ? "bg-emerald-950/80 text-emerald-300 border border-emerald-500/40"
                                : "bg-slate-950/80 text-amber-300 border border-slate-700"
                            }`}
                          >
                            {avResult.sarvaRashiBindus[rashiIdx]}B
                          </span>
                        ) : (
                          <span className="text-slate-500">H{houseNum}</span>
                        )}
                      </div>
                      <div className="flex-1 flex items-center justify-center my-0.5 overflow-visible">
                        {renderPlanetList(houseNum)}
                      </div>
                    </div>
                  );
                })}

                <div className="col-start-2 col-span-2 row-start-2 row-span-2 border border-slate-800 bg-slate-950/80 flex flex-col items-center justify-center text-center p-2">
                  <span className="text-xl text-amber-400">☸</span>
                  <span className="text-xs font-bold text-slate-200 mt-1">
                    {isRtnMode ? "RTN Chart" : isKlMode ? "KL Chart" : isBcMode ? "Bhava Chalit" : `${vargaChart.varga.id} Chart`}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {isRtnMode
                      ? "Rashi Tulya Navamsha"
                      : isKlMode
                      ? `Karakamsha (${klPlanetSource.toUpperCase()})`
                      : isBcMode
                      ? chalitMethod === "sripati"
                        ? "Sripati Paddhati"
                        : "Equal Midpoint"
                      : vargaChart.varga.name}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Varga Planetary Details Table & Commentary (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-4 sm:gap-6 w-full max-w-full min-w-0">
          {/* RTN Mode Right Dashboard */}
          {isRtnMode ? (
            <>
              {/* RTN Classical Framework Card */}
              <div className="glass-panel p-5 rounded-2xl border border-slate-800 shadow-2xl bg-slate-950/85 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                  <span className="text-[10px] font-extrabold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                    <span>🌸</span>
                    <span>Rashi Tulya Navamsha Classical Law</span>
                  </span>
                  <span className="px-2 py-0.5 rounded bg-amber-950/60 border border-amber-500/40 text-[10px] font-mono text-amber-300">
                    RTN Cross-Varga Law
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed font-medium">
                  <strong>Rashi Tulya Navamsha (RTN)</strong> projects each planet's inner soul reality (D-9 Navamsha sign) directly onto your earthly D-1 houses. While D-1 represents your physical setup, RTN reveals where the true karma matures and produces real-world fruition.
                </p>

                <div className="pt-2 border-t border-slate-800/80 grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                    <span className="text-[9px] text-slate-500 block uppercase font-bold">Earthly Anchor</span>
                    <span className="font-mono font-bold text-emerald-300">
                      D1 Lagna: {rtnResult.d1LagnaRashi.englishName}
                    </span>
                  </div>
                  <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                    <span className="text-[9px] text-slate-500 block uppercase font-bold">Soul Anchor</span>
                    <span className="font-mono font-bold text-amber-300">
                      D9 Lagna: {rtnResult.d9LagnaRashi.englishName}
                    </span>
                  </div>
                </div>
              </div>

              {/* V.P. Goel Ashtakavarga D9 Prarabdha Scorecard inside RTN Mode */}
              <div className="glass-panel p-4 rounded-2xl border border-emerald-500/35 shadow-xl bg-slate-950/90 space-y-3">
                <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2">
                  <span className="text-[10px] font-extrabold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                    <span>📊</span>
                    <span>V.P. Goel D9 Ashtakavarga vs. D1 Baseline</span>
                  </span>
                  <span className="text-[10px] font-mono text-amber-300">
                    SAV {vargaGoelReport.vargaSavTotal} ({vargaGoelReport.savDelta >= 0 ? `+${vargaGoelReport.savDelta}` : vargaGoelReport.savDelta}) • BAV {vargaGoelReport.vargaBavTotal} ({vargaGoelReport.bavDelta >= 0 ? `+${vargaGoelReport.bavDelta}` : vargaGoelReport.bavDelta})
                  </span>
                </div>
                <div className="space-y-1.5 text-[10.5px] leading-snug">
                  <div
                    className={`p-2 rounded-lg border ${
                      vargaGoelReport.outcomeGuide.activeDirection === "more"
                        ? "bg-emerald-950/40 border-emerald-500/55 text-emerald-100"
                        : "bg-slate-900/70 border-slate-800 text-slate-300"
                    }`}
                  >
                    <strong className="text-emerald-300">
                      📈 What Happens If More{vargaGoelReport.outcomeGuide.activeDirection === "more" ? " (✓ Your Chart)" : ""}:
                    </strong>{" "}
                    {vargaGoelReport.outcomeGuide.ifMore}
                  </div>
                  <div
                    className={`p-2 rounded-lg border ${
                      vargaGoelReport.outcomeGuide.activeDirection === "less"
                        ? "bg-rose-950/40 border-rose-500/55 text-rose-100"
                        : "bg-slate-900/70 border-slate-800 text-slate-300"
                    }`}
                  >
                    <strong className="text-rose-300">
                      📉 What Happens If Less{vargaGoelReport.outcomeGuide.activeDirection === "less" ? " (✓ Your Chart)" : ""}:
                    </strong>{" "}
                    {vargaGoelReport.outcomeGuide.ifLess}
                  </div>
                </div>
              </div>

              {/* RTN Planetary Positions Table */}
              <div className="glass-panel p-5 rounded-2xl border border-slate-800 shadow-2xl bg-slate-950/85 space-y-3">
                <h4 className="font-extrabold text-xs text-slate-200 uppercase tracking-wider flex items-center gap-2">
                  <span>🪐</span>
                  <span>RTN Manifestation Placements</span>
                </h4>

                <div className="overflow-x-auto custom-scrollbar max-h-[340px]">
                  <table className="w-full text-left text-xs border-collapse font-mono">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 bg-slate-900/80 sticky top-0">
                        <th className="p-2 font-bold">Graha</th>
                        <th className="p-2">D1 Sign</th>
                        <th className="p-2">D9 Nav.</th>
                        <th className="p-2 text-center">RTN House</th>
                        <th className="p-2 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {Object.values(rtnResult.planets)
                        .filter((p) => CLASSICAL_9_PLANETS.has(p.planetName))
                        .map((p) => {
                        const isSelected = selectedEntityId === p.planetId;
                        return (
                          <tr
                            key={p.planetId}
                            onClick={() => setSelectedEntityId(p.planetId)}
                            className={`hover:bg-slate-900/60 cursor-pointer transition-colors ${
                              isSelected ? "bg-amber-500/15 font-bold" : ""
                            }`}
                          >
                            <td className="p-2 font-bold text-slate-200">
                              {p.planetName}
                            </td>
                            <td className="p-2 text-slate-400">
                              {p.d1Rashi.englishName} (H{p.d1HouseFromLagna})
                            </td>
                            <td className="p-2 font-bold text-amber-300">
                              {p.d9Rashi.englishName}
                            </td>
                            <td className="p-2 text-center text-emerald-300 font-extrabold">
                              House {p.rtnHouseFromD1Lagna}
                            </td>
                            <td className="p-2 text-right">
                              {p.isVargottama ? (
                                <span className="px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500 text-[9px] font-bold">
                                  ★ Vargottama
                                </span>
                              ) : (
                                <span className="text-[10px] text-slate-500">
                                  H{p.d9HouseFromD9Lagna} in D9
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* D1-D9 Cross-Varga Synergies & Conjunctions Card */}
              {crossVargaConjunctions.length > 0 && (
                <div className="glass-panel p-4 rounded-2xl border border-sky-500/30 bg-slate-950/90 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black text-sky-400 uppercase tracking-wider flex items-center gap-1.5">
                      <span>⚡</span>
                      <span>D1 ⚔️ D9 Cross-Varga Co-Presence</span>
                    </span>
                    <span className="text-[10px] text-sky-300 font-mono bg-sky-950/80 px-2 py-0.5 rounded border border-sky-500/40">
                      {crossVargaConjunctions.length} Houses
                    </span>
                  </div>
                  <div className="space-y-2 text-xs text-slate-300">
                    {crossVargaConjunctions.map((cv) => (
                      <div key={cv.house} className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-200">
                            House {cv.house} ({cv.rashiName})
                          </span>
                          {cv.vargottamaGrahas.length > 0 && (
                            <span className="text-[9.5px] font-extrabold text-cyan-300 bg-cyan-950/80 px-1.5 py-0.5 rounded border border-cyan-500/50">
                              ★ {cv.vargottamaGrahas.join(", ")} Vargottama
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-[11px]">
                          <div className="flex items-center gap-1">
                            <span className="text-[9px] px-1 py-0.2 rounded bg-sky-950 text-sky-300 font-mono font-bold border border-sky-600/40">
                              D1
                            </span>
                            <span className="text-sky-200 font-semibold">{cv.d1Grahas.join(", ")}</span>
                          </div>
                          <span className="text-slate-500 font-black">⮂</span>
                          <div className="flex items-center gap-1">
                            <span className="text-[9px] px-1 py-0.2 rounded bg-amber-950 text-amber-300 font-mono font-bold border border-amber-600/40">
                              D9
                            </span>
                            <span className="text-amber-200 font-semibold">{cv.d9Grahas.join(", ")}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* RTN Conjunctions & Hidden Soul Bonds Card */}
              {rtnResult.rtnConjunctions.length > 0 && (
                <div className="glass-panel p-4 rounded-2xl border border-amber-500/30 bg-slate-950/90 space-y-2">
                  <span className="text-[10px] font-black text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                    <span>🪢</span>
                    <span>RTN Conjunctions & Soul Synergy</span>
                  </span>
                  <div className="space-y-1.5 text-xs text-slate-300">
                    {rtnResult.rtnConjunctions.map((c) => (
                      <div key={c.houseNumber} className="p-2 rounded-xl bg-slate-900/80 border border-slate-800">
                        <div className="font-bold text-amber-300">
                          House {c.houseNumber} ({c.rashi.englishName}): {c.planets.join(" + ")}
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5">{c.interpretation}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 64th Navamsha (Khara) Alert Card */}
              <div className="glass-panel p-4 rounded-2xl border border-slate-800 bg-slate-950/90 space-y-2">
                <span className="text-[10px] font-black text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <span>⚠️</span>
                  <span>64th Navamsha (Khara Navamsha) Integrity</span>
                </span>
                <div className="text-xs space-y-1 text-slate-300">
                  <div className="flex justify-between">
                    <span className="text-slate-400">From Moon (Khara Moon):</span>
                    <span className="font-mono font-bold text-amber-300">
                      {rtnResult.kharaNavamsha.moon64thNavamshaRashi.englishName} (RTN H{rtnResult.kharaNavamsha.moon64thRtnHouse})
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">From Lagna (Khara Lagna):</span>
                    <span className="font-mono font-bold text-amber-300">
                      {rtnResult.kharaNavamsha.lagna64thNavamshaRashi.englishName} (RTN H{rtnResult.kharaNavamsha.lagna64thRtnHouse})
                    </span>
                  </div>
                  <p className="text-[11px] text-emerald-400 mt-1 font-medium bg-slate-900/80 p-1.5 rounded-lg border border-slate-800">
                    {rtnResult.kharaNavamsha.kharaWarningSummary}
                  </p>
                </div>
              </div>

              {/* Classical Benchmark Case Match Card */}
              {rtnResult.caseStudyMatch?.isMatched && (
                <div className="glass-panel p-4 rounded-2xl border border-rose-500/40 bg-rose-950/20 space-y-2 shadow-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black text-rose-300 uppercase tracking-wider flex items-center gap-1.5">
                      <span>🎯</span>
                      <span>Classical Divisional Benchmark Match</span>
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-rose-900/60 border border-rose-500/30 text-[9px] font-bold text-rose-200">
                      Confirmed Pattern
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900/90 border border-rose-500/30 space-y-1.5">
                    <div className="font-bold text-amber-300 text-xs">
                      {rtnResult.caseStudyMatch.matchedCaseTitle}
                    </div>
                    <div className="text-[11px] text-slate-300">
                      <span className="text-slate-400 font-semibold">Placements:</span>{" "}
                      {rtnResult.caseStudyMatch.rtnKeyPlacements}
                    </div>
                    <p className="text-[11px] text-rose-200/90 bg-rose-950/40 p-2 rounded-lg border border-rose-800/40">
                      {rtnResult.caseStudyMatch.manifestationDescription}
                    </p>
                  </div>
                </div>
              )}

              {/* Root vs Fruit Divisional Projection Matrix & Manifestation Gates */}
              {rtnResult.rootFruitProjections && (
                <div className="glass-panel p-4 rounded-2xl border border-emerald-500/30 bg-slate-950/90 space-y-4 shadow-xl">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="text-[10px] font-black text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                      <span>🌳</span>
                      <span>Root vs Fruit Matrix (D1 Seed to D9 Manifestation)</span>
                    </span>
                    <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 font-mono">
                      Divisional Projection Protocol
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    {rtnResult.rootFruitProjections.summaryVerdict}
                  </p>

                  {/* High-Impact Life Gates Grid (Marriage & Career) */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {/* Gate 1: 7th House Marital Fruition */}
                    <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                          <span>💍</span>
                          <span>7th House Marital Fruition Gate</span>
                        </span>
                        <span
                          className={`text-[9px] px-2 py-0.5 rounded-full border font-bold ${
                            rtnResult.rootFruitProjections.marriageFruition.isTurmoilTrap
                              ? "bg-rose-950/80 text-rose-300 border-rose-500/50"
                              : "bg-emerald-950/80 text-emerald-300 border-emerald-500/50"
                          }`}
                        >
                          {rtnResult.rootFruitProjections.marriageFruition.isTurmoilTrap
                            ? "Dusthana Risk"
                            : "Protected Manifestation"}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-300 font-medium">
                        D-1 7th Sign ({rtnResult.rootFruitProjections.marriageFruition.d1SeventhSign.englishName}) ──►{" "}
                        <span className="text-amber-400 font-bold">
                          D-9 House {rtnResult.rootFruitProjections.marriageFruition.d9HouseOfSeventhSign}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        {rtnResult.rootFruitProjections.marriageFruition.verdictDescription}
                      </p>
                      <div className="text-[10px] text-sky-300/90 bg-sky-950/30 p-2 rounded-lg border border-sky-800/40">
                        <span className="font-semibold">Partner Archetype:</span>{" "}
                        {rtnResult.rootFruitProjections.marriageFruition.partnerArchetype}
                      </div>
                      <div className="text-[10px] text-slate-400 bg-slate-950/60 p-2 rounded-lg border border-slate-800">
                        <span className="font-semibold text-purple-300">Guidance:</span>{" "}
                        {rtnResult.rootFruitProjections.marriageFruition.mitigationProtocol}
                      </div>
                    </div>

                    {/* Gate 2: 10th House Career Manifestation */}
                    <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-sky-300 flex items-center gap-1.5">
                          <span>💼</span>
                          <span>10th House Career Fruition Gate</span>
                        </span>
                        <span className="text-[9px] px-2 py-0.5 rounded-full bg-sky-950/80 text-sky-300 border border-sky-500/50 font-bold">
                          D-9 House {rtnResult.rootFruitProjections.careerFruition.d9HouseOfTenthSign}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-300 font-medium">
                        D-1 10th Sign ({rtnResult.rootFruitProjections.careerFruition.d1TenthSign.englishName}) ──►{" "}
                        <span className="text-sky-400 font-bold">
                          {rtnResult.rootFruitProjections.careerFruition.environmentArchetype}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        {rtnResult.rootFruitProjections.careerFruition.manifestationDescription}
                      </p>
                      <div className="text-[10px] text-amber-300/90 bg-amber-950/30 p-2 rounded-lg border border-amber-800/40">
                        <span className="font-semibold">Transfer / Pivot Dynamics:</span>{" "}
                        {rtnResult.rootFruitProjections.careerFruition.transferTriggerNotes}
                      </div>
                      <div className="text-[10px] text-slate-400 bg-slate-950/60 p-2 rounded-lg border border-slate-800">
                        <span className="font-semibold text-sky-300">Strategy:</span>{" "}
                        {rtnResult.rootFruitProjections.careerFruition.strategicCareerGuidance}
                      </div>
                    </div>
                  </div>

                  {/* Dietary & Fasting Marker (Saturn 2nd House) */}
                  {rtnResult.rootFruitProjections.dietaryRule.hasSaturnInSecondHouse && (
                    <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-[11px] space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-amber-300 flex items-center gap-1.5 text-xs">
                          <span>🍲</span>
                          <span>2nd House Dietary & Fasting Marker (Saturn)</span>
                        </span>
                        {rtnResult.rootFruitProjections.dietaryRule.isRohiniStrictAusterityActive && (
                          <span className="text-[9px] px-2 py-0.5 rounded-full bg-rose-950 border border-rose-500/50 text-rose-300 font-bold">
                            50% Intake Reduction Marker
                          </span>
                        )}
                      </div>
                      <p className="text-slate-300 leading-relaxed">
                        {rtnResult.rootFruitProjections.dietaryRule.dietaryPatternSummary}
                      </p>
                      <p className="text-slate-400 text-[10px]">
                        <span className="text-purple-300 font-semibold">Protocol:</span>{" "}
                        {rtnResult.rootFruitProjections.dietaryRule.guidanceProtocol}
                      </p>
                    </div>
                  )}

                  {/* 12-House Seed-to-Fruit Interactive Matrix Grid */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-300 flex items-center gap-1">
                        <span>🧭</span>
                        <span>12-House Seed-to-Fruit Projection Matrix</span>
                      </span>
                      <span className="text-[10px] text-slate-400">Click any house to inspect</span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-1.5">
                      {rtnResult.rootFruitProjections.projections.map((p) => {
                        const isSelected = selectedRfHouse === p.d1House;
                        const badgeColor =
                          p.classification === "Kendra"
                            ? "text-sky-300 bg-sky-950/60 border-sky-500/40"
                            : p.classification === "Trikona"
                            ? "text-emerald-300 bg-emerald-950/60 border-emerald-500/40"
                            : p.classification === "Dusthana"
                            ? "text-rose-300 bg-rose-950/60 border-rose-500/40"
                            : p.classification === "Upachaya"
                            ? "text-purple-300 bg-purple-950/60 border-purple-500/40"
                            : "text-amber-300 bg-amber-950/60 border-amber-500/40";

                        return (
                          <button
                            key={p.d1House}
                            type="button"
                            onClick={() => setSelectedRfHouse(isSelected ? null : p.d1House)}
                            className={`p-2 rounded-xl text-left border transition-all cursor-pointer ${
                              isSelected
                                ? "bg-slate-800 border-amber-400 shadow-md ring-1 ring-amber-400/50"
                                : "bg-slate-900/70 border-slate-800 hover:border-slate-700"
                            }`}
                          >
                            <div className="flex items-center justify-between text-[10px] mb-1">
                              <span className="font-bold text-slate-200">D1 H{p.d1House}</span>
                              <span className={`px-1 py-0.5 rounded text-[8px] font-mono border ${badgeColor}`}>
                                D9 H{p.d9House}
                              </span>
                            </div>
                            <div className="text-[10px] font-medium text-slate-400 truncate">
                              {p.d1Sign.englishName}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* Selected House Deep Dive */}
                    {selectedRfHouse !== null && (
                      <div className="p-3 rounded-xl bg-slate-900 border border-amber-500/30 space-y-1 mt-2">
                        {(() => {
                          const p = rtnResult.rootFruitProjections.projections.find(
                            (x) => x.d1House === selectedRfHouse
                          );
                          if (!p) return null;
                          return (
                            <>
                              <div className="flex items-center justify-between text-xs">
                                <span className="font-bold text-amber-300">{p.themeTitle}</span>
                                <span className="text-[10px] font-mono text-slate-400">
                                  Seed Sign: {p.d1Sign.englishName} ({p.d1Sign.sanskritName})
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-300 leading-relaxed">
                                {p.manifestationDescription}
                              </p>
                            </>
                          );
                        })()}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* RTN Dusthana Suffering Card (Houses 6, 8, 12) */}
              <div className="glass-panel p-4 rounded-2xl border border-purple-500/30 bg-slate-950/90 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black text-purple-300 uppercase tracking-wider flex items-center gap-1.5">
                    <span>⚡</span>
                    <span>RTN Dusthana Karmic Suffering Audit</span>
                  </span>
                  <span className="text-[9px] px-2 py-0.5 rounded-full bg-purple-950/80 border border-purple-500/40 text-purple-300 font-mono">
                    Seed (D1) ➔ Fruit (D9)
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Navamsha confirmation law: events must mirror in D9 to physically manifest.
                  <span className="text-emerald-400 font-semibold ml-1.5">H6: Solvable</span> •
                  <span className="text-rose-400 font-semibold ml-1.5">H8: Chronic Shock</span> •
                  <span className="text-amber-400 font-semibold ml-1.5">H12: Resource Loss</span>
                </p>
                {rtnResult.dusthanaAfflictions.length === 0 ? (
                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-emerald-400 flex items-center gap-2">
                    <span>🛡️</span>
                    <span>No major Grahas landing in RTN Dusthana houses (6th, 8th, 12th). Protected karmic trajectory.</span>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {rtnResult.dusthanaAfflictions.map((a, idx) => {
                      const badgeColor =
                        a.rtnHouse === 6
                          ? "border-emerald-500/40 bg-emerald-950/40 text-emerald-300"
                          : a.rtnHouse === 8
                          ? "border-rose-500/40 bg-rose-950/40 text-rose-300"
                          : "border-amber-500/40 bg-amber-950/40 text-amber-300";
                      return (
                        <div key={`${a.planet}-${idx}`} className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1.5">
                          <div className="flex items-center justify-between flex-wrap gap-1">
                            <span className="font-bold text-amber-300 text-xs flex items-center gap-1.5">
                              <span>{a.planet}</span>
                              <span className="text-slate-400 font-normal">in RTN House {a.rtnHouse} ({a.rtnRashi.englishName})</span>
                            </span>
                            <span className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold ${badgeColor}`}>
                              {a.solvabilityStatus}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-300">{a.natureOfSuffering}</p>
                          <div className="text-[10px] text-sky-300/90 bg-sky-950/30 p-2 rounded-lg border border-sky-800/40">
                            <span className="font-semibold">D-1 Cross-Confirmation:</span> {a.d1ConfirmationNotes}
                          </div>
                          <div className="text-[10px] text-slate-400 bg-slate-950/60 p-2 rounded-lg border border-slate-800">
                            <span className="font-semibold text-purple-300">Remedial Direction:</span> {a.mitigationOrKarmicAction}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Navamsha Age Activation Timing System Card (Sun Surya) */}
              <div className="glass-panel p-4 rounded-2xl border border-amber-500/30 bg-slate-950/90 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                    <span>☀️</span>
                    <span>Navamsha Age Activation Timing System (Strictly D9)</span>
                  </span>
                  {rtnResult.d9SunActivation.isActiveNow && (
                    <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 text-[9px] font-bold animate-pulse">
                      🔥 CURRENTLY ACTIVE
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-400">
                  Formulated strictly for Navamsha (D9) positions. Triggers critical karmic shifts at classical milestone ages.
                </p>
                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-xs flex-wrap gap-2">
                    <span className="text-slate-300">
                      Navamsha Sun in <span className="font-bold text-amber-300">House {rtnResult.d9SunActivation.d9House}</span> ({rtnResult.d9SunActivation.d9Rashi.englishName})
                    </span>
                    <div className="flex items-center gap-1">
                      <span className="text-slate-400 text-[10px]">Activation Ages:</span>
                      <div className="flex gap-1">
                        {rtnResult.d9SunActivation.activationAges.map((age) => (
                          <span
                            key={age}
                            className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                              Math.abs(nativeAge - age) <= 1
                                ? "bg-amber-500 text-slate-950 font-black shadow-lg"
                                : "bg-slate-800 text-amber-300 border border-slate-700"
                            }`}
                          >
                            Age {age}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    {rtnResult.d9SunActivation.activationTheme}
                  </p>
                  {rtnResult.d9SunActivation.caseStudyLoanHealthWarning && (
                    <div className="text-[11px] text-amber-200 bg-amber-950/40 p-2.5 rounded-lg border border-amber-600/40 font-medium">
                      ⚠️ {rtnResult.d9SunActivation.caseStudyLoanHealthWarning}
                    </div>
                  )}
                  <div className="text-[10px] text-slate-400 border-t border-slate-800/80 pt-1.5 flex justify-between">
                    <span>Native Age: <span className="text-amber-300 font-mono font-bold">{nativeAge} Yrs</span></span>
                    <span>Closest Milestone: <span className="text-sky-300 font-mono font-bold">Age {rtnResult.d9SunActivation.closestAge}</span></span>
                  </div>
                </div>
              </div>
            </>
          ) : isKlMode ? (
            <>
              {/* Karakamsha Lagna Classical Card */}
              <div className="glass-panel p-5 rounded-2xl border border-indigo-500/40 shadow-2xl bg-slate-950/85 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                  <span className="text-[10px] font-extrabold text-indigo-300 uppercase tracking-wider flex items-center gap-1.5">
                    <span>🕉️</span>
                    <span>Jaimini Karakamsha Lagna (कारकांश)</span>
                  </span>
                  <span className="px-2 py-0.5 rounded bg-indigo-950/70 border border-indigo-500/40 text-[10px] font-mono text-indigo-200">
                    H{karakamsha.karakamshaHouseInD1} in D1
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  Your Atmakaraka <strong>{karakamsha.atmakaraka.symbol} {karakamsha.atmakaraka.planetName}</strong>{" "}
                  ({karakamsha.atmakaraka.degreesInSign.toFixed(2)}°) falls in{" "}
                  <strong className="text-indigo-200">
                    {karakamsha.karakamshaRashi.englishName} ({karakamsha.karakamshaRashi.sanskritName})
                  </strong>{" "}
                  in D9 Navamsha. Toggle between classic <strong>D1 projection</strong> and <strong>D9 Swamsha</strong> above the chart.
                </p>

                <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                  <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                    <span className="text-[9px] text-slate-500 block uppercase font-bold">Karakamsha (KL)</span>
                    <span className="font-mono font-bold text-indigo-200">
                      {karakamsha.karakamshaRashi.englishName}
                    </span>
                  </div>
                  <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                    <span className="text-[9px] text-slate-500 block uppercase font-bold">Swamsha (D9 Lagna)</span>
                    <span className="font-mono font-bold text-amber-300">
                      {karakamsha.swamshaRashi.englishName} (H{karakamsha.swamshaHouseInD1})
                    </span>
                  </div>
                </div>
              </div>

              {/* 12th from KL — Ishta Devata & Moksha */}
              <div className="glass-panel p-5 rounded-2xl border border-amber-500/35 shadow-xl bg-slate-950/90 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="text-[10px] font-extrabold text-amber-300 uppercase tracking-wider">
                    ✨ 12th from KL • Ishta &amp; Dharma Devata
                  </span>
                  <span
                    className={`text-[9.5px] font-bold px-2 py-0.5 rounded border ${
                      karakamsha.twelfthFromKarakamsha.isMokshaFavorable
                        ? "bg-emerald-950/70 text-emerald-300 border-emerald-500/40"
                        : "bg-slate-900 text-slate-300 border-slate-700"
                    }`}
                  >
                    12th: {karakamsha.twelfthFromKarakamsha.rashi.englishName}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  <div className="p-3 rounded-xl bg-amber-950/20 border border-amber-500/35 space-y-1">
                    <span className="text-[9px] uppercase font-bold text-amber-400">Ishta Devata ({karakamsha.ishtaDevata.graha})</span>
                    <div className="font-extrabold text-slate-100">{karakamsha.ishtaDevata.deity}</div>
                    <p className="text-[10.5px] text-slate-300 leading-snug">{karakamsha.ishtaDevata.description}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-indigo-950/20 border border-indigo-500/35 space-y-1">
                    <span className="text-[9px] uppercase font-bold text-indigo-300">Dharma Devata ({karakamsha.dharmaDevata.graha})</span>
                    <div className="font-extrabold text-slate-100">{karakamsha.dharmaDevata.deity}</div>
                    <p className="text-[10.5px] text-slate-300 leading-snug">{karakamsha.dharmaDevata.description}</p>
                  </div>
                </div>

                <p className="text-[11px] text-slate-300 leading-relaxed border-t border-slate-800/80 pt-2">
                  {karakamsha.twelfthFromKarakamsha.occupants.length > 0 && (
                    <span className="text-amber-300 font-semibold">
                      Occupants (D9 12th from KL): {karakamsha.twelfthFromKarakamsha.occupants.join(", ")}.{" "}
                    </span>
                  )}
                  {karakamsha.twelfthFromKarakamsha.spiritualSignification}
                </p>
              </div>

              {/* Planets from Karakamsha Lagna Table */}
              <div className="glass-panel p-5 rounded-2xl border border-slate-800 shadow-2xl bg-slate-950/85 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="text-[10px] font-extrabold text-slate-200 uppercase tracking-wider">
                    Planets from KL ({klPlanetSource === "d9" ? "D9 Swamsha" : "D1 Projection"})
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {klTableEntities.length} bodies
                  </span>
                </div>
                <div className="overflow-x-auto max-h-[340px] custom-scrollbar">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-900/90 text-[10px] uppercase text-slate-400 font-bold sticky top-0">
                      <tr>
                        <th className="py-1.5 px-2">Planet</th>
                        <th className="py-1.5 px-2">Sign</th>
                        <th className="py-1.5 px-2">From KL</th>
                        <th className="py-1.5 px-2">Dignity</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {klTableEntities.map((e) => (
                        <tr
                          key={e.id}
                          onClick={() => setSelectedEntityId(e.id)}
                          className="hover:bg-slate-900/70 cursor-pointer transition-colors"
                        >
                          <td className="py-1.5 px-2 font-bold text-slate-100 whitespace-nowrap">
                            <span className="mr-1">{e.symbol}</span>
                            {e.name}
                            {e.id === karakamsha.atmakaraka.planetId && (
                              <span className="ml-1.5 text-[8.5px] px-1 py-0.2 rounded bg-amber-400 text-slate-950 font-black">
                                AK
                              </span>
                            )}
                          </td>
                          <td className="py-1.5 px-2 text-slate-300">{e.vargaRashi.englishName}</td>
                          <td className="py-1.5 px-2 font-mono font-bold text-indigo-300">
                            H{e.house}
                            {e.house === 12 && (
                              <span className="ml-1 text-[8.5px] text-amber-300">Ishta</span>
                            )}
                          </td>
                          <td className="py-1.5 px-2 text-slate-400 text-[11px]">{e.dignity || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : isBcMode ? (
            <>
              {/* Bhava Chalit Overview Card */}
              <div className="glass-panel p-5 rounded-2xl border border-teal-500/40 shadow-2xl bg-slate-950/85 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                  <span className="text-[10px] font-extrabold text-teal-300 uppercase tracking-wider flex items-center gap-1.5">
                    <span>🏛️</span>
                    <span>Bhava Chalita ({chalitMethod === "sripati" ? "Sripati Paddhati" : "Equal Midpoint"})</span>
                  </span>
                  <span className="px-2 py-0.5 rounded bg-teal-950/70 border border-teal-500/40 text-[10px] font-mono text-teal-200">
                    {bhavaChalit.shiftedCount} shifted vs D1
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {chalitMethod === "sripati"
                    ? "Trisects the 4 quadrants between Ascendant (H1), IC (H4), Descendant (H7), and MC (H10) to find each house's Bhava Madhya (peak) and midpoint Bhava Sandhis (boundaries)."
                    : "Centers each 30° house on the Ascendant degree (±15° around each Madhya)."}
                  {" "}Planets retain their D1 sign and dignity; only their active <strong>house delivery</strong> changes when crossing a Sandhi.
                </p>
              </div>

              {/* D1 vs Chalit Planet Shift Table */}
              <div className="glass-panel p-4 rounded-2xl border border-slate-800 shadow-2xl bg-slate-950/85 space-y-2.5">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="text-[10px] font-extrabold text-slate-200 uppercase tracking-wider">
                    D1 WholeSign → Chalit House Shifts
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {bhavaChalit.entities.length} bodies
                  </span>
                </div>
                <div className="overflow-x-auto max-h-[270px] custom-scrollbar">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-900/90 text-[10px] uppercase text-slate-400 font-bold sticky top-0">
                      <tr>
                        <th className="py-1.5 px-2">Body</th>
                        <th className="py-1.5 px-2">Sign &amp; Deg</th>
                        <th className="py-1.5 px-2">D1</th>
                        <th className="py-1.5 px-2">Chalit</th>
                        <th className="py-1.5 px-2">Δ Madhya</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {bhavaChalit.entities.map((e) => {
                        const isShifted = e.shifted !== "same";
                        return (
                          <tr
                            key={e.id}
                            onClick={() => setSelectedEntityId(e.id)}
                            className={`cursor-pointer transition-colors ${
                              isShifted ? "bg-teal-950/25 hover:bg-teal-950/40" : "hover:bg-slate-900/70"
                            }`}
                          >
                            <td className="py-1.5 px-2 font-bold text-slate-100 whitespace-nowrap">
                              <span className="mr-1">{e.symbol}</span>
                              {e.name}
                            </td>
                            <td className="py-1.5 px-2 font-mono text-[10.5px] text-slate-300 whitespace-nowrap">
                              {e.rashi.englishName.slice(0, 3)} {e.degInSign.toFixed(1)}°
                            </td>
                            <td className="py-1.5 px-2 font-mono text-slate-400">H{e.d1House}</td>
                            <td className="py-1.5 px-2 font-mono font-bold">
                              <span className={isShifted ? "text-teal-300" : "text-slate-200"}>
                                H{e.chalitHouse}
                              </span>
                              {isShifted && (
                                <span className="ml-1 text-[8.5px] px-1 rounded bg-teal-500/20 text-teal-300 border border-teal-500/40">
                                  {e.shifted === "back" ? "←" : "→"}
                                </span>
                              )}
                            </td>
                            <td className="py-1.5 px-2 font-mono text-[10.5px] text-slate-400">
                              {e.distanceFromMadhyaDeg >= 0 ? "+" : ""}
                              {e.distanceFromMadhyaDeg.toFixed(1)}°
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 12 Bhava Madhyas & Sandhis Table */}
              <div className="glass-panel p-4 rounded-2xl border border-slate-800 shadow-2xl bg-slate-950/85 space-y-2.5">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="text-[10px] font-extrabold text-slate-200 uppercase tracking-wider">
                    12 Bhava Cusps (Sandhi → Madhya → Sandhi)
                  </span>
                </div>
                <div className="overflow-x-auto max-h-[270px] custom-scrollbar">
                  <table className="w-full text-left text-[11px] font-mono">
                    <thead className="bg-slate-900/90 text-[9.5px] uppercase text-slate-400 font-sans font-bold sticky top-0">
                      <tr>
                        <th className="py-1.5 px-2">H</th>
                        <th className="py-1.5 px-2">Start (Sandhi)</th>
                        <th className="py-1.5 px-2">Madhya (Peak)</th>
                        <th className="py-1.5 px-2">Span</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {bhavaChalit.houses.map((h) => (
                        <tr key={h.house} className="hover:bg-slate-900/60">
                          <td className="py-1 px-2 font-bold text-teal-300">H{h.house}</td>
                          <td className="py-1 px-2 text-slate-400 whitespace-nowrap">
                            {RASHIS[Math.floor(h.sandhiStart / 30)].englishName.slice(0, 3)}{" "}
                            {formatDMS(h.sandhiStart % 30)}
                          </td>
                          <td className="py-1 px-2 text-amber-200 font-bold whitespace-nowrap">
                            {h.madhyaRashi.englishName.slice(0, 3)}{" "}
                            {formatDMS(h.madhyaDegInSign)}
                          </td>
                          <td className="py-1 px-2 text-slate-300">{h.spanDegrees.toFixed(1)}°</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Standard Varga Significance Card */}
              <div className="glass-panel p-5 rounded-2xl border border-slate-800 shadow-2xl bg-slate-950/85 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                  <span className="text-[10px] font-extrabold text-amber-400 uppercase tracking-wider">
                    📜 Classical Significance
                  </span>
                  <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px] font-mono text-slate-300">
                    {vargaChart.varga.category}
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed font-medium">
                  {vargaChart.varga.significance}
                </p>

                <div className="pt-2 border-t border-slate-800/80 grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                    <span className="text-[9px] text-slate-500 block uppercase font-bold">Division Arc</span>
                    <span className="font-mono font-bold text-amber-300">
                      {vargaChart.varga.spanDegrees.toFixed(3)}° (1/{vargaChart.varga.divisionNumber})
                    </span>
                  </div>
                  <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                    <span className="text-[9px] text-slate-500 block uppercase font-bold">Ruling Deities</span>
                    <span className="font-medium text-slate-200 truncate block" title={vargaChart.varga.deityGroup}>
                      {vargaChart.varga.deityGroup}
                    </span>
                  </div>
                </div>
              </div>

              {/* V.P. Goel Ashtakavarga Projection Scorecard (All 16 Vargas: D1–D60) */}
              <div className="glass-panel p-4 rounded-2xl border border-emerald-500/35 shadow-xl bg-slate-950/90 space-y-3">
                <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2">
                  <span className="text-[10px] font-extrabold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                    <span>📊</span>
                    <span>
                      {selectedVarga === "D1"
                        ? "V.P. Goel Personal D1 Baseline (7 Planets)"
                        : `V.P. Goel Ashtakavarga on ${vargaGoelReport.vargaId} (vs. D1 Baseline)`}
                    </span>
                  </span>
                  {selectedVarga !== "D1" && (
                    <button
                      type="button"
                      onClick={() => setGoelD1Overlay((v) => !v)}
                      className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-950/70 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-900/50 cursor-pointer"
                    >
                      {goelD1Overlay ? "Overlay ON" : "Overlay on Chart"}
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2 font-mono text-xs">
                  <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
                    <span className="text-[9.5px] font-sans uppercase text-slate-400 block">
                      {selectedVarga === "D1"
                        ? "Method 1: D1 SAV Baseline"
                        : `Method 1: SAV vs D1 (${vargaGoelReport.d1BaselineSav})`}
                    </span>
                    <div className="flex items-baseline justify-between mt-0.5">
                      <span className="text-base font-black text-slate-100">{vargaGoelReport.vargaSavTotal}</span>
                      {selectedVarga !== "D1" && (
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded border font-bold ${
                            vargaGoelReport.savDelta > 0
                              ? "text-emerald-300 bg-emerald-950/60 border-emerald-500/40"
                              : vargaGoelReport.savDelta < 0
                              ? "text-rose-300 bg-rose-950/60 border-rose-500/40"
                              : "text-amber-300 bg-amber-950/60 border-amber-500/40"
                          }`}
                        >
                          {vargaGoelReport.savDelta >= 0 ? `+${vargaGoelReport.savDelta}` : vargaGoelReport.savDelta}
                        </span>
                      )}
                    </div>
                    <span className="text-[9.5px] font-sans text-slate-400 block mt-0.5">
                      {selectedVarga === "D1" ? "Personal Starting Line" : vargaGoelReport.savTier}
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
                    <span className="text-[9.5px] font-sans uppercase text-slate-400 block">
                      {selectedVarga === "D1"
                        ? "Method 2: D1 BAV Baseline"
                        : `Method 2: BAV vs D1 (${vargaGoelReport.d1BaselineBav})`}
                    </span>
                    <div className="flex items-baseline justify-between mt-0.5">
                      <span className="text-base font-black text-slate-100">{vargaGoelReport.vargaBavTotal}</span>
                      {selectedVarga !== "D1" && (
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded border font-bold ${
                            vargaGoelReport.bavDelta > 0
                              ? "text-emerald-300 bg-emerald-950/60 border-emerald-500/40"
                              : vargaGoelReport.bavDelta < 0
                              ? "text-rose-300 bg-rose-950/60 border-rose-500/40"
                              : "text-amber-300 bg-amber-950/60 border-amber-500/40"
                          }`}
                        >
                          {vargaGoelReport.bavDelta >= 0 ? `+${vargaGoelReport.bavDelta}` : vargaGoelReport.bavDelta}
                        </span>
                      )}
                    </div>
                    <span className="text-[9.5px] font-sans text-slate-400 block mt-0.5">
                      {selectedVarga === "D1" ? "Personal Planet Sum" : vargaGoelReport.bavTier}
                    </span>
                  </div>
                </div>

                <div className="space-y-2 text-[11px]">
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="text-slate-400 font-bold">Method 3 Dasha Helpers (&gt;Avg):</span>
                    {vargaGoelReport.planets.filter((p) => p.isAboveAverage).length > 0 ? (
                      vargaGoelReport.planets
                        .filter((p) => p.isAboveAverage)
                        .map((p) => (
                          <span
                            key={p.planet}
                            className="px-1.5 py-0.5 rounded bg-emerald-950/70 text-emerald-300 border border-emerald-500/40 font-mono text-[10px] font-bold"
                          >
                            {p.planet} {p.vargaBavPoints}
                          </span>
                        ))
                    ) : (
                      <span className="text-slate-500">None above mathematical avg</span>
                    )}
                  </div>

                  {/* Always-visible What Happens If More vs What Happens If Less for EVERY Varga */}
                  <div className="space-y-1.5 text-[10.5px] leading-snug">
                    <div
                      className={`p-2.5 rounded-xl border ${
                        vargaGoelReport.outcomeGuide.activeDirection === "more"
                          ? "bg-emerald-950/40 border-emerald-400/65 text-emerald-100 ring-1 ring-emerald-500/30"
                          : "bg-slate-900/75 border-slate-800 text-slate-300"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 mb-0.5">
                        <span className="font-bold text-emerald-300">
                          📈 What Happens If More ({selectedVarga === "D1" ? "Higher Baseline" : `> D1 ${vargaGoelReport.d1BaselineSav}`})
                        </span>
                        {vargaGoelReport.outcomeGuide.activeDirection === "more" && (
                          <span className="text-[9px] font-extrabold px-1.5 py-0.2 rounded-full bg-emerald-500 text-slate-950">
                            ✓ YOUR CHART
                          </span>
                        )}
                      </div>
                      <p>{vargaGoelReport.outcomeGuide.ifMore}</p>
                    </div>

                    <div
                      className={`p-2.5 rounded-xl border ${
                        vargaGoelReport.outcomeGuide.activeDirection === "less"
                          ? "bg-rose-950/40 border-rose-400/65 text-rose-100 ring-1 ring-rose-500/30"
                          : "bg-slate-900/75 border-slate-800 text-slate-300"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 mb-0.5">
                        <span className="font-bold text-rose-300">
                          📉 What Happens If Less ({selectedVarga === "D1" ? "Leaner Baseline" : `< D1 ${vargaGoelReport.d1BaselineSav}`})
                        </span>
                        {vargaGoelReport.outcomeGuide.activeDirection === "less" && (
                          <span className="text-[9px] font-extrabold px-1.5 py-0.2 rounded-full bg-rose-500 text-white">
                            ✓ YOUR CHART
                          </span>
                        )}
                      </div>
                      <p>{vargaGoelReport.outcomeGuide.ifLess}</p>
                    </div>
                  </div>

                  {vargaGoelReport.prarabdhaNote && (
                    <p className="text-[10.5px] text-emerald-300 bg-emerald-950/30 border border-emerald-500/35 p-2 rounded-lg">
                      🌸 {vargaGoelReport.prarabdhaNote}
                    </p>
                  )}
                  {vargaGoelReport.careerDirection && (
                    <p className="text-[10.5px] text-amber-200 bg-amber-950/30 border border-amber-500/35 p-2 rounded-lg">
                      💼 {vargaGoelReport.careerDirection.summary}
                    </p>
                  )}
                  {vargaGoelReport.birthTimeGuard && vargaGoelReport.vargaId === "D60" && (
                    <p className="text-[10.5px] text-purple-200 bg-purple-950/35 border border-purple-500/40 p-2 rounded-lg">
                      ⏱️ {vargaGoelReport.birthTimeGuard.reliabilityNote}
                    </p>
                  )}
                  {vargaGoelReport.horaCaveat && (
                    <p className="text-[10.5px] text-amber-200 bg-amber-950/35 border border-amber-500/40 p-2 rounded-lg">
                      ℹ️ {vargaGoelReport.horaCaveat}
                    </p>
                  )}
                </div>
              </div>

              {/* D-10 Dasamsa Career & Karma Secret Card (Classical Shodashavarga Tradition) */}
              {selectedVarga === "D10" && d10CareerAnalysis && (
                <div className="glass-panel p-5 rounded-2xl border border-purple-500/40 shadow-2xl bg-gradient-to-br from-slate-950/95 via-purple-950/20 to-slate-950/90 space-y-3.5">
                  <div className="flex items-center justify-between border-b border-purple-500/20 pb-2.5">
                    <span className="text-[10px] font-extrabold text-purple-400 uppercase tracking-wider flex items-center gap-1.5">
                      <span>⚡</span>
                      <span>D-10 Dasamsa Secret: D-1 Lagna Lord in Karma Field</span>
                    </span>
                    <span className="px-2 py-0.5 rounded bg-purple-950/80 border border-purple-500/50 text-[10px] font-mono text-purple-200 font-bold">
                      Classical Parashari Shastra
                    </span>
                  </div>

                  {/* Primary Banner */}
                  <div className="bg-slate-900/90 border border-purple-500/30 p-3.5 rounded-xl space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs text-slate-300 font-medium">
                        D-1 Lagna Lord: <strong className="text-purple-300 font-extrabold">{d10CareerAnalysis.d1LagnaLordInD10.d1LagnaLord}</strong>
                      </span>
                      <span className="px-2 py-0.5 rounded bg-purple-500/20 border border-purple-500/50 text-[10px] font-bold text-purple-200">
                        {d10CareerAnalysis.d1LagnaLordInD10.d10SignName} (House {d10CareerAnalysis.d1LagnaLordInD10.d10House} in D-10)
                      </span>
                      <span className="px-2 py-0.5 rounded bg-amber-500/20 border border-amber-500/50 text-[10px] font-bold text-amber-300">
                        {d10CareerAnalysis.d1LagnaLordInD10.dignityInD10}
                      </span>
                    </div>
                    <div className="text-xs font-black text-slate-100 flex items-center gap-1.5 pt-1">
                      <span className="text-amber-400">👑</span>
                      <span>{d10CareerAnalysis.d1LagnaLordInD10.signArchetypeTitle}</span>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-relaxed font-normal">
                      {d10CareerAnalysis.d1LagnaLordInD10.signArchetypeDescription}
                    </p>
                  </div>

                  {/* Karma Modality */}
                  <div className="bg-slate-900/70 border border-slate-800/90 p-3 rounded-xl space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400 font-semibold flex items-center gap-1">
                        <span>🔄</span>
                        <span>Career Rhythm & Modality:</span>
                      </span>
                      <span className="font-bold text-cyan-300">{d10CareerAnalysis.d1LagnaLordInD10.modality}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed font-normal">
                      {d10CareerAnalysis.d1LagnaLordInD10.modalityCareerBehavior}
                    </p>
                  </div>

                  {/* Saturnian Mass-Governance Leadership Signature */}
                  <div className="bg-slate-900/70 border border-slate-800/90 p-3 rounded-xl space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400 font-semibold flex items-center gap-1">
                        <span>🏛️</span>
                        <span>Saturn Mass-Governance Signature:</span>
                      </span>
                      <span className={`font-bold text-[10px] px-1.5 py-0.5 rounded border ${
                        d10CareerAnalysis.d1LagnaLordInD10.saturnConnection.hasSaturnConnection
                          ? "bg-amber-950/80 text-amber-300 border-amber-500/60"
                          : "bg-slate-950/80 text-slate-400 border-slate-800"
                      }`}>
                        {d10CareerAnalysis.d1LagnaLordInD10.saturnConnection.connectionType}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-relaxed font-normal">
                      {d10CareerAnalysis.d1LagnaLordInD10.saturnConnection.leadershipVerdict}
                    </p>
                  </div>

                  {/* Conjunctions in D-10 */}
                  {d10CareerAnalysis.d1LagnaLordInD10.conjunctionsInD10.length > 0 && (
                    <div className="bg-slate-900/70 border border-slate-800/90 p-2.5 rounded-xl flex items-center justify-between text-xs">
                      <span className="text-slate-400 font-semibold">D-10 Allied Grahas:</span>
                      <div className="flex items-center gap-1.5">
                        {d10CareerAnalysis.d1LagnaLordInD10.conjunctionsInD10.map((c, i) => (
                          <span key={i} className="px-1.5 py-0.5 rounded bg-purple-950/80 border border-purple-500/40 text-purple-300 font-mono text-[10px] font-bold">
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* D-1 10th House Physical Workplace Surroundings Card */}
                  <div className="bg-slate-900/70 border border-indigo-500/30 p-3 rounded-xl space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-indigo-300 font-bold flex items-center gap-1">
                        <span>🏢</span>
                        <span>D-1 10th House Physical Surroundings:</span>
                      </span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-950/80 text-indigo-300 border border-indigo-500/40 font-mono">
                        {d10CareerAnalysis.d1LagnaLordInD10.d1TenthHouseSurroundings.tenthHouseSign} (Lord: {d10CareerAnalysis.d1LagnaLordInD10.d1TenthHouseSurroundings.tenthHouseLord})
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-relaxed font-normal">
                      {d10CareerAnalysis.d1LagnaLordInD10.d1TenthHouseSurroundings.workplaceEnvironmentDescription}
                    </p>
                    <div className="pt-1 flex flex-wrap gap-1">
                      {d10CareerAnalysis.d1LagnaLordInD10.d1TenthHouseSurroundings.likelyPhysicalSurroundings.slice(0, 3).map((l, i) => (
                        <span key={i} className="text-[9.5px] px-2 py-0.5 rounded-md bg-slate-950 text-indigo-200 border border-indigo-500/20 font-medium">
                          📍 {l}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Historical Benchmark Card */}
                  {d10CareerAnalysis.d1LagnaLordInD10.historicalBenchmark && (
                    <div className="bg-gradient-to-r from-amber-950/40 to-yellow-950/30 border border-amber-500/40 p-3 rounded-xl space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[10px] font-black text-amber-300 uppercase tracking-wider flex items-center gap-1">
                          <span>🏆</span>
                          <span>Classical Benchmark: {d10CareerAnalysis.d1LagnaLordInD10.historicalBenchmark.matchedLeader}</span>
                        </span>
                        <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-900/60 text-amber-200 border border-amber-500/40 font-bold">
                          Classical Alignment
                        </span>
                      </div>
                      <p className="text-[10.5px] text-amber-200/90 font-medium">
                        {d10CareerAnalysis.d1LagnaLordInD10.historicalBenchmark.astrologicalParallel}
                      </p>
                      <p className="text-[10.5px] text-slate-300 leading-relaxed font-normal">
                        {d10CareerAnalysis.d1LagnaLordInD10.historicalBenchmark.historicalSignificance}
                      </p>
                    </div>
                  )}

                  {/* Debilitation Caveat if applicable */}
                  {d10CareerAnalysis.d1LagnaLordInD10.debilitationSynthesis && (
                    <div className="bg-rose-950/30 border border-rose-500/40 p-3 rounded-xl space-y-1">
                      <span className="text-[10px] font-extrabold text-rose-300 uppercase tracking-wider flex items-center gap-1">
                        <span>⚠️</span>
                        <span>Neecha D-1 Lagna Lord in D-10 (Toil & Friction Dynamic)</span>
                      </span>
                      <p className="text-[11px] text-rose-200/90 leading-relaxed font-normal">
                        {d10CareerAnalysis.d1LagnaLordInD10.debilitationSynthesis}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Standard Planetary Varga Positions Table */}
              <div className="glass-panel p-5 rounded-2xl border border-slate-800 shadow-2xl bg-slate-950/85 space-y-3">
                <h4 className="font-extrabold text-xs text-slate-200 uppercase tracking-wider flex items-center gap-2">
                  <span>🪐</span>
                  <span>{vargaChart.varga.id} Planetary Placements</span>
                </h4>

                <div className="overflow-x-auto custom-scrollbar max-h-[380px]">
                  <table className="w-full text-left text-xs border-collapse font-mono">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 bg-slate-900/80 sticky top-0">
                        <th className="p-2 font-bold">Graha</th>
                        <th className="p-2">D1 Rashi</th>
                        <th className="p-2">{vargaChart.varga.id} Sign</th>
                        <th className="p-2 text-center">House</th>
                        <th className="p-2 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {vargaChart.entities.map((e) => {
                        const isSelected = selectedEntityId === e.id;
                        return (
                          <tr
                            key={e.id}
                            onClick={() => setSelectedEntityId(e.id)}
                            className={`hover:bg-slate-900/60 cursor-pointer transition-colors ${
                              isSelected ? "bg-amber-500/15 font-bold" : ""
                            }`}
                          >
                            <td className="p-2 font-bold text-slate-200 flex items-center gap-1">
                              <span className="text-amber-400">{e.symbol}</span>
                              <span>{e.name}</span>
                            </td>
                            <td className="p-2 text-slate-400">
                              {RASHIS[e.natalSignIndex].symbol} {RASHIS[e.natalSignIndex].englishName}
                            </td>
                            <td className="p-2 font-bold text-amber-300">
                              {e.vargaRashi.symbol} {e.vargaRashi.englishName}
                            </td>
                            <td className="p-2 text-center text-slate-300 font-bold">H{e.house}</td>
                            <td className="p-2 text-right">
                              <div className="flex flex-wrap items-center justify-end gap-1">
                                {e.statusBadges.map((badge, bIdx) => {
                                  let badgeColor = "bg-slate-800 text-slate-400 border-slate-700";
                                  if (badge.type === "exalted") {
                                    badgeColor = "bg-emerald-950/90 text-emerald-300 border-emerald-500 shadow-sm";
                                  } else if (badge.type === "debilitated") {
                                    badgeColor = "bg-rose-950/90 text-rose-300 border-rose-500 shadow-sm";
                                  } else if (badge.type === "own" || badge.type === "moolatrikona") {
                                    badgeColor = "bg-amber-950/90 text-amber-300 border-amber-500/80 shadow-sm";
                                  } else if (badge.type === "vargottama") {
                                    badgeColor = "bg-cyan-950/90 text-cyan-300 border-cyan-400 shadow-sm font-black";
                                  } else if (badge.type === "combust") {
                                    badgeColor = "bg-orange-950/90 text-orange-300 border-orange-500/80";
                                  } else if (badge.type === "retro") {
                                    badgeColor = "bg-purple-950/90 text-purple-300 border-purple-500/80 font-black";
                                  } else if (badge.type === "friend") {
                                    badgeColor = "bg-teal-950/60 text-teal-300 border-teal-600/40";
                                  } else if (badge.type === "enemy") {
                                    badgeColor = "bg-red-950/50 text-red-300 border-red-700/40";
                                  } else if (badge.type === "neutral") {
                                    badgeColor = "bg-slate-900/60 text-slate-400 border-slate-800";
                                  }

                                  return (
                                    <span
                                      key={bIdx}
                                      className={`px-1.5 py-0.5 rounded border text-[9px] font-bold tracking-tight ${badgeColor}`}
                                      title={badge.hindiLabel}
                                    >
                                      {badge.label}
                                    </span>
                                  );
                                })}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}