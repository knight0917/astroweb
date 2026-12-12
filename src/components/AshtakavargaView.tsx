"use client";

import React, { useState, useMemo } from "react";
import { useAstroStore } from "../store/useAstroStore";
import { GrahaBAVDetail } from "../engine/ashtakavarga";
import {
  generateAshtakavargaPredictiveReport,
  evaluateMarriageKakshya,
  DashaLordBavEvaluation,
} from "../engine/ashtakavargaPredictive";
import {
  generateAshtakavargaSecretsReport,
  evaluateRotatedBavDasha,
  RotatedBavDashaReport,
} from "../engine/ashtakavargaSecrets";
import {
  generateVargaAshtakavargaReport,
  ALL_VARGA_IDS,
  SingleVargaAshtakavargaReport,
} from "../engine/vargaAshtakavarga";
import { evaluateAshtakavargaLifeStages } from "../engine/ashtakavargaLifeStages";
import { VargaId } from "../engine/shodashavarga";
import { calculateVedicEphemeris } from "../engine/ephemeris";
import {
  formatUtcDateToLocalParts,
  parseIsoDateAndTimeToUtc,
  resolveTimezoneOffset,
} from "../engine/timeUtils";
import { RASHIS } from "../engine/constants";

type HubTab = "matrix" | "diagnostics" | "timing" | "vargas" | "directions";
type DiagSubTab = "dadwal" | "khandas" | "prastara" | "threeStages";

const HOUSE_SHORT_NAMES = [
  "Tanu (Self)",
  "Dhana (Wealth)",
  "Sahaja (Effort)",
  "Sukha (Home)",
  "Putra (Intellect)",
  "Ripu (Service)",
  "Kalatra (Spouse)",
  "Ayu (Crisis)",
  "Bhagya (Dharma)",
  "Karma (Career)",
  "Labha (Gains)",
  "Vyaya (Losses)",
];

export default function AshtakavargaView() {
  const { ephemeris, currentDate, location, ayanamsha, houseSystem, nodeType } = useAstroStore();
  const [hubTab, setHubTab] = useState<HubTab>("matrix");
  const [diagSubTab, setDiagSubTab] = useState<DiagSubTab>("dadwal");
  const [selectedGraha, setSelectedGraha] = useState<string>("SAV");
  const [viewModeTab, setViewModeTab] = useState<"signs" | "houses">("signs");
  const [prastaraOrder, setPrastaraOrder] = useState<"kakshya" | "classical">("kakshya");
  const [show337Info, setShow337Info] = useState(false);
  const [showAllDashaMatrix, setShowAllDashaMatrix] = useState(false);
  const [selectedGoelVarga, setSelectedGoelVarga] = useState<VargaId>("D9");
  const [goelAll16Layout, setGoelAll16Layout] = useState<"cards" | "table">("cards");
  const [showStageBenchmarks, setShowStageBenchmarks] = useState(false);
  const [liveNow] = useState<Date>(() => new Date());
  const [marriageDateTimeStr, setMarriageDateTimeStr] = useState<string>(() =>
    formatUtcDateToLocalParts(new Date(), location, "local").isoDateTime
  );

  const transitEphemeris = useMemo(() => {
    return calculateVedicEphemeris(liveNow, location, ayanamsha, houseSystem, nodeType);
  }, [liveNow, location, ayanamsha, houseSystem, nodeType]);

  const predictiveReport = useMemo(() => {
    if (!ephemeris) return null;
    return generateAshtakavargaPredictiveReport(
      ephemeris,
      transitEphemeris,
      currentDate,
      liveNow
    );
  }, [ephemeris, transitEphemeris, currentDate, liveNow]);

  const secretsReport = useMemo(() => {
    if (!ephemeris || !predictiveReport) return null;
    return generateAshtakavargaSecretsReport(
      ephemeris,
      transitEphemeris,
      currentDate,
      liveNow,
      predictiveReport.av
    );
  }, [ephemeris, predictiveReport, transitEphemeris, currentDate, liveNow]);

  const vargaAvReport = useMemo(() => {
    if (!ephemeris || !predictiveReport) return null;
    return generateVargaAshtakavargaReport(ephemeris, predictiveReport.av);
  }, [ephemeris, predictiveReport]);

  const lifeStagesReport = useMemo(() => {
    if (!ephemeris || !predictiveReport) return null;
    const rawBirth: Date | string | undefined = currentDate ?? ephemeris.utcDate;
    const birthMs =
      rawBirth instanceof Date ? rawBirth.getTime() : rawBirth ? new Date(rawBirth).getTime() : NaN;
    const ageYrs = !Number.isNaN(birthMs)
      ? Math.max(0, Math.floor((liveNow.getTime() - birthMs) / (365.2425 * 24 * 3600 * 1000)))
      : undefined;
    return evaluateAshtakavargaLifeStages(
      predictiveReport.av,
      ephemeris.ascendant.rashi.index,
      ageYrs
    );
  }, [ephemeris, predictiveReport, currentDate, liveNow]);

  const marriageKakshyaReport = useMemo(() => {
    if (!ephemeris || !predictiveReport || hubTab !== "timing") return null;
    const [dPart, tPart] = marriageDateTimeStr.split("T");
    if (!dPart || !tPart) return null;
    const parsedCivil = parseIsoDateAndTimeToUtc(dPart, tPart, location);
    if (!parsedCivil) return null;
    try {
      return evaluateMarriageKakshya(
        ephemeris,
        parsedCivil.utcDate,
        parsedCivil.resolvedLocation,
        ayanamsha,
        houseSystem,
        nodeType,
        predictiveReport.av
      );
    } catch {
      return null;
    }
  }, [
    ephemeris,
    predictiveReport,
    hubTab,
    marriageDateTimeStr,
    location,
    ayanamsha,
    houseSystem,
    nodeType,
  ]);

  if (!ephemeris || !predictiveReport || !secretsReport) return null;

  const avResult = predictiveReport.av;
  const lagnaRashi = ephemeris.ascendant.rashi.index;

  const grahaOptions = [
    { id: "SAV", name: "Sarvashtakavarga (SAV)", symbol: "☸", color: "#f59e0b", total: 337 },
    { id: "Sun", name: "Surya (Sun)", symbol: "☉", color: "#FFB300", total: 48 },
    { id: "Moon", name: "Chandra (Moon)", symbol: "☽", color: "#E0E0E0", total: 49 },
    { id: "Mars", name: "Mangala (Mars)", symbol: "♂", color: "#E53935", total: 39 },
    { id: "Mercury", name: "Budha (Mercury)", symbol: "☿", color: "#43A047", total: 54 },
    { id: "Jupiter", name: "Guru (Jupiter)", symbol: "♃", color: "#FFD54F", total: 56 },
    { id: "Venus", name: "Shukra (Venus)", symbol: "♀", color: "#F06292", total: 52 },
    { id: "Saturn", name: "Shani (Saturn)", symbol: "♄", color: "#5C6BC0", total: 39 },
    { id: "Lagna", name: "Lagna (Ascendant)", symbol: "Asc", color: "#10b981", total: 49 },
  ];

  const activeDetail: GrahaBAVDetail | null =
    selectedGraha === "SAV" ? null : avResult.bav[selectedGraha];

  const getStrengthColor = (pts: number, isSAV: boolean) => {
    if (isSAV) {
      if (pts >= 30) return "text-emerald-400 bg-emerald-950/80 border-emerald-600";
      if (pts >= 28) return "text-amber-300 bg-amber-950/80 border-amber-600";
      if (pts >= 25) return "text-yellow-400 bg-yellow-950/80 border-yellow-700";
      return "text-rose-400 bg-rose-950/80 border-rose-700";
    } else {
      if (pts === 0) return "text-rose-200 bg-rose-900/90 border-rose-500 ring-1 ring-rose-500/50";
      if (pts >= 5) return "text-emerald-400 bg-emerald-950/80 border-emerald-600";
      if (pts === 4) return "text-amber-300 bg-amber-950/80 border-amber-600";
      return "text-rose-400 bg-rose-950/80 border-rose-700";
    }
  };

  const HOUSE_LAYOUTS: Record<
    number,
    { rashi: { x: number; y: number }; bindu: { x: number; y: number }; label: { x: number; y: number } }
  > = {
    1: { rashi: { x: 150, y: 48 }, bindu: { x: 150, y: 76 }, label: { x: 150, y: 98 } },
    2: { rashi: { x: 105, y: 18 }, bindu: { x: 75, y: 35 }, label: { x: 75, y: 56 } },
    3: { rashi: { x: 22, y: 48 }, bindu: { x: 35, y: 75 }, label: { x: 35, y: 98 } },
    4: { rashi: { x: 75, y: 122 }, bindu: { x: 75, y: 150 }, label: { x: 75, y: 174 } },
    5: { rashi: { x: 22, y: 198 }, bindu: { x: 35, y: 225 }, label: { x: 35, y: 248 } },
    6: { rashi: { x: 105, y: 282 }, bindu: { x: 75, y: 265 }, label: { x: 75, y: 244 } },
    7: { rashi: { x: 150, y: 198 }, bindu: { x: 150, y: 226 }, label: { x: 150, y: 250 } },
    8: { rashi: { x: 195, y: 282 }, bindu: { x: 225, y: 265 }, label: { x: 225, y: 244 } },
    9: { rashi: { x: 278, y: 198 }, bindu: { x: 265, y: 225 }, label: { x: 265, y: 248 } },
    10: { rashi: { x: 225, y: 122 }, bindu: { x: 225, y: 150 }, label: { x: 225, y: 174 } },
    11: { rashi: { x: 278, y: 48 }, bindu: { x: 265, y: 75 }, label: { x: 265, y: 98 } },
    12: { rashi: { x: 195, y: 18 }, bindu: { x: 225, y: 35 }, label: { x: 225, y: 56 } },
  };

  const {
    kendraTrikonaBalance: kt,
    zeroBinduAlerts,
    lagnaResilience,
    activeDashas,
    allSevenPlanetDashaBav,
    transitAshtakavarga,
    bavRemedies,
  } = predictiveReport;

  const criticalZeroCount = zeroBinduAlerts.filter((a) => a.severity === "Critical").length;

  const {
    fourKhandas,
    prastaraSecrets,
    housePairComparisons,
    rotatedSevenPlanetDasha,
    annualGrowth,
  } = secretsReport;

  const rotatedByPlanet = new Map<string, RotatedBavDashaReport>();
  rotatedSevenPlanetDasha.forEach((r) => rotatedByPlanet.set(r.dashaPlanet, r));

  const rotatedMd = activeDashas.mahadasha
    ? evaluateRotatedBavDasha(activeDashas.mahadasha.dashaPlanet, ephemeris, avResult)
    : null;
  const rotatedAd = activeDashas.antardasha
    ? evaluateRotatedBavDasha(activeDashas.antardasha.dashaPlanet, ephemeris, avResult)
    : null;
  const rotatedPd = activeDashas.pratyantardasha
    ? evaluateRotatedBavDasha(activeDashas.pratyantardasha.dashaPlanet, ephemeris, avResult)
    : null;

  const renderDashaCard = (
    title: string,
    badge: string,
    evalData: DashaLordBavEvaluation | null,
    rotatedData: RotatedBavDashaReport | null,
    accent: string
  ) => {
    if (!evalData) return null;
    const tierStyle =
      evalData.deliveryTier === "Supreme Delivery"
        ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
        : evalData.deliveryTier === "Strong Delivery"
        ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
        : evalData.deliveryTier === "Moderate / Mixed"
        ? "bg-sky-500/20 text-sky-300 border-sky-500/40"
        : "bg-rose-500/20 text-rose-300 border-rose-500/40";

    return (
      <div className={`p-4 rounded-2xl bg-slate-900/80 border ${accent} flex flex-col justify-between gap-3`}>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{title}</span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full border font-bold ${tierStyle}`}>
              {evalData.deliveryTier} ({evalData.pillarsPassed}/3)
            </span>
          </div>

          <div className="flex items-center gap-2">
            <h4 className="text-base font-black text-slate-100">{evalData.dashaPlanet}</h4>
            <span className="text-[11px] font-mono text-slate-400">
              {badge} • H{evalData.natalHouseNumber} ({evalData.natalSignName})
            </span>
          </div>

          {evalData.evaluatedViaDispositor && evalData.dispositorNote && (
            <p className="text-[10px] text-amber-300/90 bg-amber-950/30 border border-amber-500/30 px-2 py-1 rounded-lg">
              Proxy: {evalData.dispositorNote}
            </p>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2 text-center font-mono">
          <div
            className={`p-2 rounded-xl border ${
              evalData.ownPlacementBindus === 0
                ? "bg-rose-950/70 border-rose-500 text-rose-200"
                : evalData.ownPlacementPass
                ? "bg-emerald-950/50 border-emerald-500/40 text-emerald-300"
                : "bg-slate-950 border-slate-800 text-slate-300"
            }`}
          >
            <span className="text-[9px] block text-slate-400 font-sans">Own Natal</span>
            <span className="text-sm font-black">{evalData.ownPlacementBindus}/8</span>
            <span className="text-[9px] block">{evalData.ownPlacementPass ? "PASS ≥5" : "<5"}</span>
          </div>

          <div
            className={`p-2 rounded-xl border ${
              evalData.ownedHousesPass
                ? "bg-emerald-950/50 border-emerald-500/40 text-emerald-300"
                : "bg-slate-950 border-slate-800 text-slate-300"
            }`}
          >
            <span className="text-[9px] block text-slate-400 font-sans">Owned Avg</span>
            <span className="text-sm font-black">{evalData.ownedHousesAverage}/8</span>
            <span className="text-[9px] block">
              {evalData.ownedHouses.map((o) => `H${o.houseNumber}:${o.bindus}`).join(" ")}
            </span>
          </div>

          <div
            className={`p-2 rounded-xl border ${
              evalData.tenthFromPlanetBindus === 0
                ? "bg-rose-950/70 border-rose-500 text-rose-200"
                : evalData.tenthFromPlanetPass
                ? "bg-emerald-950/50 border-emerald-500/40 text-emerald-300"
                : "bg-slate-950 border-slate-800 text-slate-300"
            }`}
          >
            <span className="text-[9px] block text-slate-400 font-sans">10th From Lord</span>
            <span className="text-sm font-black">{evalData.tenthFromPlanetBindus}/8</span>
            <span className="text-[9px] block">
              H{evalData.tenthFromPlanetHouseFromLagna} {evalData.tenthFromPlanetPass ? "✓ ≥5" : "<5"}
            </span>
          </div>
        </div>

        {rotatedData && (
          <div className="p-2 rounded-xl bg-slate-950/90 border border-slate-800 space-y-1 text-[10px]">
            <div className="flex flex-wrap items-center justify-between gap-1 font-mono">
              <span className="text-slate-400 font-sans font-bold">Rotated BAV (K+T from Planet):</span>
              <span
                className={`px-1.5 py-0.5 rounded border font-bold ${
                  rotatedData.passesHalfThreshold
                    ? "bg-emerald-950/60 text-emerald-300 border-emerald-500/40"
                    : "bg-amber-950/60 text-amber-300 border-amber-500/40"
                }`}
              >
                {rotatedData.rotatedKendraTrikonaBindus}/{rotatedData.planetTotalBindus} ({rotatedData.rotatedPercent}%) •{" "}
                {rotatedData.passesLiteral24 ? ">24 ✓" : "≤24"}
              </span>
            </div>
            {rotatedData.hasDignityParadox && rotatedData.paradoxNote && (
              <p className="text-[10px] text-rose-300 bg-rose-950/40 border border-rose-500/40 px-2 py-1 rounded">
                ⚠️ {rotatedData.paradoxNote}
              </p>
            )}
          </div>
        )}

        <p className="text-[11px] text-slate-300 leading-relaxed">{evalData.verdict}</p>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-5 animate-in fade-in duration-200">
      {/* Header Banner */}
      <div className="glass-panel p-4 md:p-6 rounded-2xl border border-slate-800 shadow-2xl flex flex-wrap items-center justify-between gap-4 bg-slate-950/85">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-2xl text-amber-400">☸</span>
            <h2 className="text-xl md:text-2xl font-extrabold bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent">
              Vedic Ashtakavarga & Predictive BAV / SAV Suite
            </h2>
            <button
              type="button"
              onClick={() => setShow337Info((prev) => !prev)}
              className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/25 transition-colors cursor-pointer"
              aria-expanded={show337Info}
            >
              Parashari 337 Standard • Lagna 49 Separate ⓘ
            </button>
          </div>
          <p className="text-xs text-slate-400">
            BPHS 337-Bindu Matrix • BVB Predictive Diagnostics (28-Baseline, Kendra+Trikona Balance, 0-Bindu Radar, Dasha/Transit/Kakshya & Plot Vastu)
          </p>
        </div>

        {/* Total Score Badges */}
        <div className="flex items-center gap-2.5">
          <div className="px-3.5 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-right">
            <span className="text-[10px] uppercase font-bold text-amber-400 tracking-wider block">
              Total Sarva Bindus
            </span>
            <span className="text-xl font-extrabold text-amber-300 font-mono">
              {avResult.totalSAV} <span className="text-xs font-normal text-slate-400">/ 337</span>
            </span>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-right">
            <span className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider block">
              Lagna BAV (H1)
            </span>
            <span className="text-xl font-extrabold text-emerald-300 font-mono">
              {lagnaResilience.lagnaBavHouse1} <span className="text-xs font-normal text-slate-400">/ 8</span>
            </span>
          </div>
        </div>
      </div>

      {/* Expandable 337 vs North Indian 376/386 Convention Note */}
      {show337Info && (
        <div className="p-3.5 rounded-2xl bg-emerald-950/30 border border-emerald-500/40 text-xs text-slate-200 leading-relaxed flex items-start justify-between gap-3">
          <div>
            <span className="font-bold text-emerald-300 block mb-0.5">
              Why 337 SAV Instead of North Indian 376/386? (Bharatiya Vidya Bhavan Standard)
            </span>
            {lagnaResilience.northSouthDisputeNote}
          </div>
          <button
            type="button"
            onClick={() => setShow337Info(false)}
            className="text-slate-400 hover:text-white text-xs font-bold px-2 py-0.5 rounded bg-slate-900 border border-slate-700 cursor-pointer shrink-0"
          >
            ✕
          </button>
        </div>
      )}

      {/* 4-Tab Hub Navigation */}
      <div
        role="tablist"
        aria-label="Ashtakavarga Sections"
        className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-2.5"
      >
        {[
          { id: "matrix" as const, icon: "☸", label: "SAV & BAV Matrix" },
          {
            id: "diagnostics" as const,
            icon: "🧭",
            label: "Predictive Diagnostics (BVB)",
            badge: criticalZeroCount > 0 ? `${criticalZeroCount} Alert` : undefined,
          },
          { id: "timing" as const, icon: "⏳", label: "Dasha, Transit & Kakshya" },
          { id: "vargas" as const, icon: "📊", label: "Divisional Vargas (V.P. Goel)" },
          { id: "directions" as const, icon: "🏡", label: "Directions & Plot Vastu" },
        ].map((tab) => {
          const isActive = hubTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={isActive}
              type="button"
              onClick={() => setHubTab(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer flex items-center gap-2 ${
                isActive
                  ? "bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20"
                  : "bg-slate-900/80 text-slate-300 border border-slate-800 hover:border-slate-600 hover:text-white"
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
              {tab.badge && (
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                    isActive ? "bg-rose-950 text-rose-200" : "bg-rose-500/20 text-rose-300 border border-rose-500/40"
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ================================================================ */}
      {/* TAB 1: SAV & BAV MATRIX (Repaired Sign/House Toggle + 0-Bindu Highlight) */}
      {/* ================================================================ */}
      {hubTab === "matrix" && (
        <div className="flex flex-col gap-6">
          {/* Navigation Tabs for 8 Grahas + SAV */}
          <div className="flex overflow-x-auto snap-scroll-x no-scrollbar items-center gap-2 pb-1.5">
            {grahaOptions.map((opt) => {
              const isSelected = selectedGraha === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedGraha(opt.id)}
                  style={{
                    borderColor: isSelected ? opt.color : undefined,
                    color: isSelected ? "#030712" : undefined,
                    backgroundColor: isSelected ? opt.color : undefined,
                  }}
                  className={`snap-item px-3 sm:px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all shadow-md flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? "shadow-lg scale-105"
                      : "bg-slate-900/90 text-slate-300 border border-slate-800 hover:border-slate-600 hover:text-white"
                  }`}
                >
                  <span>{opt.symbol}</span>
                  <span>{opt.name}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded font-mono ${
                      isSelected ? "bg-slate-950/30 text-slate-950" : "bg-slate-950 text-amber-400"
                    }`}
                  >
                    {opt.total}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: North Indian Ashtakavarga Chart */}
            <div className="lg:col-span-5 glass-panel p-4 md:p-6 rounded-2xl border border-slate-800 shadow-2xl flex flex-col gap-4 bg-slate-950/80">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-extrabold text-sm text-slate-100 uppercase tracking-wider flex items-center gap-2">
                  <span>☸</span>
                  <span>
                    {selectedGraha === "SAV"
                      ? "Sarvashtakavarga Chart"
                      : `${activeDetail?.sanskritName} BAV Chart`}
                  </span>
                </h3>

                {/* Working Sign vs House Mapping Toggle */}
                <div className="flex bg-slate-900 p-0.5 rounded-lg border border-slate-800 text-[10px]">
                  <button
                    type="button"
                    onClick={() => setViewModeTab("signs")}
                    className={`px-2.5 py-1 rounded-md font-bold transition-all cursor-pointer ${
                      viewModeTab === "signs" ? "bg-amber-500 text-slate-950 shadow" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    By Sign (Rashi)
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewModeTab("houses")}
                    className={`px-2.5 py-1 rounded-md font-bold transition-all cursor-pointer ${
                      viewModeTab === "houses" ? "bg-amber-500 text-slate-950 shadow" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    By House (Bhava)
                  </button>
                </div>
              </div>

              <div className="w-full aspect-square max-w-[420px] mx-auto relative bg-[#060a14] rounded-2xl p-2 border border-slate-800/80 shadow-inner flex items-center justify-center">
                <svg viewBox="0 0 300 300" className="w-full h-full stroke-amber-500/60 stroke-[1.5]">
                  <rect x="0" y="0" width="300" height="300" fill="none" className="stroke-amber-500/80 stroke-[2]" />
                  <line x1="0" y1="0" x2="300" y2="300" />
                  <line x1="300" y1="0" x2="0" y2="300" />
                  <polygon points="150,0 300,150 150,300 0,150" fill="none" className="stroke-amber-500/70" />

                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((houseNum) => {
                    const layout = HOUSE_LAYOUTS[houseNum];
                    const rashiIdx = (lagnaRashi + houseNum - 1) % 12;
                    const rashi = RASHIS[rashiIdx];

                    const binduVal =
                      selectedGraha === "SAV"
                        ? avResult.sarvaHouseBindus[houseNum - 1]
                        : activeDetail
                        ? activeDetail.houseBindus[houseNum - 1]
                        : 0;

                    const isSAV = selectedGraha === "SAV";
                    const isZeroBav = !isSAV && binduVal === 0;
                    const isStrong = isSAV ? binduVal >= 28 : binduVal >= 5;

                    return (
                      <g key={houseNum}>
                        <text
                          x={layout.rashi.x}
                          y={layout.rashi.y}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          className="fill-slate-400 text-[10.5px] font-mono font-bold select-none"
                        >
                          {viewModeTab === "houses"
                            ? `H${houseNum} • ${rashi.symbol}`
                            : `${rashi.symbol} ${rashiIdx + 1}`}
                        </text>

                        <text
                          x={layout.bindu.x}
                          y={layout.bindu.y}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          className={`text-base font-extrabold font-mono select-none ${
                            isZeroBav
                              ? "fill-rose-400 font-black"
                              : isStrong
                              ? "fill-amber-300 font-bold"
                              : "fill-slate-200"
                          }`}
                        >
                          {binduVal}
                        </text>

                        <text
                          x={layout.label.x}
                          y={layout.label.y}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          className={`text-[8.5px] font-mono font-bold select-none ${
                            isZeroBav ? "fill-rose-400" : "fill-slate-500"
                          }`}
                        >
                          {isZeroBav ? "SHUNYA" : viewModeTab === "houses" ? rashi.sanskritName.slice(0, 4) : `H${houseNum}`}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div className="text-center text-[10px] text-slate-400 font-mono flex flex-wrap justify-center gap-3">
                <span>
                  Ascendant: <strong className="text-amber-400">{RASHIS[lagnaRashi].englishName}</strong>
                </span>
                <span>
                  Baseline: <strong className="text-emerald-400">{selectedGraha === "SAV" ? "≥28 Strong" : "≥5 Strong • 0 Shunya"}</strong>
                </span>
              </div>
            </div>

            {/* Right: 12-Sign or 12-House Score Breakdown & Contributor Matrix */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              <div className="glass-panel p-4 md:p-6 rounded-2xl border border-slate-800 shadow-2xl bg-slate-950/80 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-extrabold text-sm text-slate-100 uppercase tracking-wider">
                    {selectedGraha === "SAV"
                      ? `Sarvashtakavarga Points ${viewModeTab === "houses" ? "by House (H1–H12)" : "by Sign (Aries–Pisces)"}`
                      : `${activeDetail?.sanskritName} BAV Points ${viewModeTab === "houses" ? "by House (H1–H12)" : "by Sign (Aries–Pisces)"}`}
                  </h3>
                  <span className="text-xs text-amber-400 font-mono font-bold">
                    Total: {selectedGraha === "SAV" ? avResult.totalSAV : activeDetail?.totalBindus} Bindus
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                  {(viewModeTab === "houses"
                    ? Array.from({ length: 12 }, (_, hIdx) => {
                        const rIdx = (lagnaRashi + hIdx) % 12;
                        return { r: RASHIS[rIdx], rIdx, houseNum: hIdx + 1 };
                      })
                    : RASHIS.map((r, rIdx) => ({
                        r,
                        rIdx,
                        houseNum: ((rIdx - lagnaRashi + 12) % 12) + 1,
                      }))
                  ).map(({ r, rIdx, houseNum }) => {
                    const binduCount =
                      selectedGraha === "SAV"
                        ? avResult.sarvaRashiBindus[rIdx]
                        : activeDetail
                        ? activeDetail.rashiBindus[rIdx]
                        : 0;

                    const isSAV = selectedGraha === "SAV";
                    const isZeroBav = !isSAV && binduCount === 0;
                    const badgeStyle = getStrengthColor(binduCount, isSAV);

                    return (
                      <div
                        key={`${viewModeTab}-${houseNum}-${rIdx}`}
                        className={`p-2.5 rounded-xl border flex flex-col justify-between transition-all ${
                          isZeroBav
                            ? "border-rose-500/70 bg-rose-950/30"
                            : "border-slate-800 bg-slate-900/60 hover:bg-slate-900"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-bold text-slate-200 truncate">
                            {viewModeTab === "houses"
                              ? `H${houseNum} • ${r.symbol} ${r.englishName.slice(0, 3)}`
                              : `${r.symbol} ${r.sanskritName}`}
                          </span>
                          <span className="text-[9px] px-1 py-0.5 rounded bg-slate-950 text-slate-400 font-mono shrink-0">
                            {viewModeTab === "houses" ? r.sanskritName.slice(0, 3) : `H${houseNum}`}
                          </span>
                        </div>

                        <div className="flex items-end justify-between mt-2 gap-1">
                          <span className="text-[9px] text-slate-400 uppercase font-medium truncate">
                            {viewModeTab === "houses" ? HOUSE_SHORT_NAMES[houseNum - 1] : r.englishName}
                          </span>
                          <span className={`px-2 py-0.5 rounded-lg border font-mono font-extrabold text-xs shrink-0 ${badgeStyle}`}>
                            {isZeroBav ? "0 • Shunya" : `${binduCount} pts`}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Detailed Contributor Matrix / Master SAV Matrix */}
              <div className="glass-panel p-4 md:p-6 rounded-2xl border border-slate-800 shadow-2xl bg-slate-950/80 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-extrabold text-sm text-slate-100 uppercase tracking-wider">
                    {selectedGraha === "SAV"
                      ? "7-Graha Sarvashtakavarga Master Matrix + Separate Lagna BAV"
                      : `8-Contributor Prastaraka Matrix for ${activeDetail?.sanskritName} (${activeDetail?.totalBindus} Bindus)`}
                  </h3>
                  {selectedGraha !== "SAV" && (
                    <div className="flex bg-slate-900 p-0.5 rounded-lg border border-slate-800 text-[10px]">
                      <button
                        type="button"
                        onClick={() => setPrastaraOrder("kakshya")}
                        className={`px-2 py-1 rounded-md font-bold cursor-pointer ${
                          prastaraOrder === "kakshya" ? "bg-cyan-500 text-slate-950" : "text-slate-400 hover:text-white"
                        }`}
                      >
                        Kakshya Order (Sat→Lag)
                      </button>
                      <button
                        type="button"
                        onClick={() => setPrastaraOrder("classical")}
                        className={`px-2 py-1 rounded-md font-bold cursor-pointer ${
                          prastaraOrder === "classical" ? "bg-amber-500 text-slate-950" : "text-slate-400 hover:text-white"
                        }`}
                      >
                        Classical (Sun→Lag)
                      </button>
                    </div>
                  )}
                </div>

                <div className="overflow-x-auto custom-scrollbar">
                  {selectedGraha === "SAV" ? (
                    <table className="w-full text-left text-xs border-collapse font-mono">
                      <thead>
                        <tr className="border-b border-slate-800 text-slate-400 bg-slate-900/80">
                          <th className="p-2 font-bold">Graha / Lagna</th>
                          {RASHIS.map((r) => (
                            <th key={r.index} className="p-2 text-center">
                              {r.symbol} {r.sanskritName.slice(0, 3)}
                            </th>
                          ))}
                          <th className="p-2 text-right text-amber-400 font-bold">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {Object.values(avResult.bav)
                          .filter((b) => b.planetId !== "Lagna")
                          .map((bav) => (
                            <tr key={bav.planetId} className="hover:bg-slate-900/50">
                              <td className="p-2 font-bold flex items-center gap-1.5" style={{ color: bav.color }}>
                                <span>{bav.symbol}</span>
                                <span>{bav.sanskritName}</span>
                              </td>
                              {bav.rashiBindus.map((pts, idx) => (
                                <td
                                  key={idx}
                                  className={`p-2 text-center ${
                                    pts === 0
                                      ? "bg-rose-950/70 text-rose-300 font-black rounded"
                                      : pts >= 5
                                      ? "text-emerald-300 font-bold"
                                      : "text-slate-200"
                                  }`}
                                >
                                  {pts}
                                </td>
                              ))}
                              <td className="p-2 text-right font-bold text-amber-300">{bav.totalBindus}</td>
                            </tr>
                          ))}
                        <tr className="border-t-2 border-amber-500/50 bg-amber-500/10 font-extrabold">
                          <td className="p-2 text-amber-400">SAV Total (7 Grahas)</td>
                          {avResult.sarvaRashiBindus.map((pts, idx) => (
                            <td
                              key={idx}
                              className={`p-2 text-center ${
                                pts >= 28 ? "text-emerald-400 font-bold" : "text-rose-400"
                              }`}
                            >
                              {pts}
                            </td>
                          ))}
                          <td className="p-2 text-right text-amber-400 text-sm font-extrabold">337</td>
                        </tr>
                        {avResult.bav["Lagna"] && (
                          <tr className="border-t border-emerald-500/40 bg-emerald-950/20 font-bold">
                            <td className="p-2 text-emerald-400 flex items-center gap-1.5">
                              <span>Asc</span>
                              <span>Lagna BAV (Separate)</span>
                            </td>
                            {avResult.bav["Lagna"].rashiBindus.map((pts, idx) => (
                              <td key={idx} className="p-2 text-center text-emerald-300 font-extrabold">
                                {pts}
                              </td>
                            ))}
                            <td className="p-2 text-right text-emerald-400 font-extrabold">49</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  ) : activeDetail ? (
                    <table className="w-full text-left text-xs border-collapse font-mono">
                      <thead>
                        <tr className="border-b border-slate-800 text-slate-400 bg-slate-900/80">
                          <th className="p-2 font-bold">Contributor</th>
                          {RASHIS.map((r) => (
                            <th key={r.index} className="p-2 text-center">
                              {r.symbol} {r.sanskritName.slice(0, 3)}
                            </th>
                          ))}
                          <th className="p-2 text-right text-amber-400 font-bold">Sum</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {(prastaraOrder === "kakshya"
                          ? [
                              { key: "saturn", label: "K1 Saturn (0°–3.75°)", color: "#5C6BC0" },
                              { key: "jupiter", label: "K2 Jupiter (3.75°–7.5°)", color: "#FFD54F" },
                              { key: "mars", label: "K3 Mars (7.5°–11.25°)", color: "#E53935" },
                              { key: "sun", label: "K4 Sun (11.25°–15°)", color: "#FFB300" },
                              { key: "venus", label: "K5 Venus (15°–18.75°)", color: "#F06292" },
                              { key: "mercury", label: "K6 Mercury (18.75°–22.5°)", color: "#43A047" },
                              { key: "moon", label: "K7 Moon (22.5°–26.25°)", color: "#E0E0E0" },
                              { key: "lagna", label: "K8 Lagna (26.25°–30°)", color: "#10B981" },
                            ]
                          : [
                              { key: "sun", label: "Sun (Surya)", color: "#FFB300" },
                              { key: "moon", label: "Moon (Chandra)", color: "#E0E0E0" },
                              { key: "mars", label: "Mars (Mangala)", color: "#E53935" },
                              { key: "mercury", label: "Mercury (Budha)", color: "#43A047" },
                              { key: "jupiter", label: "Jupiter (Guru)", color: "#FFD54F" },
                              { key: "venus", label: "Venus (Shukra)", color: "#F06292" },
                              { key: "saturn", label: "Saturn (Shani)", color: "#5C6BC0" },
                              { key: "lagna", label: "Lagna (Ascendant)", color: "#10B981" },
                            ]
                        ).map((contrib) => {
                          const row = activeDetail.matrix[contrib.key] || [];
                          const rowSum = row.reduce((a, b) => a + b, 0);
                          return (
                            <tr key={contrib.key} className="hover:bg-slate-900/50">
                              <td className="p-2 font-bold" style={{ color: contrib.color }}>
                                {contrib.label}
                              </td>
                              {row.map((val, idx) => (
                                <td
                                  key={idx}
                                  className={`p-2 text-center ${
                                    val === 1 ? "text-emerald-400 font-bold" : "text-slate-600"
                                  }`}
                                >
                                  {val === 1 ? "1" : "0"}
                                </td>
                              ))}
                              <td className="p-2 text-right text-amber-300 font-bold">{rowSum}</td>
                            </tr>
                          );
                        })}
                        <tr className="border-t-2 border-amber-500/50 bg-amber-500/10 font-extrabold">
                          <td className="p-2 text-amber-400">{activeDetail.sanskritName} Total</td>
                          {activeDetail.rashiBindus.map((pts, idx) => (
                            <td
                              key={idx}
                              className={`p-2 text-center ${
                                pts === 0
                                  ? "bg-rose-900/80 text-rose-200 font-black"
                                  : pts >= 5
                                  ? "text-emerald-400 font-bold"
                                  : pts === 4
                                  ? "text-amber-300"
                                  : "text-rose-400"
                              }`}
                            >
                              {pts}
                            </td>
                          ))}
                          <td className="p-2 text-right text-amber-400 text-sm font-extrabold">
                            {activeDetail.totalBindus}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* TAB 2: PREDICTIVE DIAGNOSTICS (BVB — DADWAL + KAUSHIK SUB-VIEWS) */}
      {/* ================================================================ */}
      {hubTab === "diagnostics" && (
        <div className="flex flex-col gap-5">
          {/* Sleek 3-Pill Sub-Switcher inside Tab 2 */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: "dadwal" as const, icon: "⚖️", label: "Core BVB (Dadwal Diagnostics)" },
              { id: "khandas" as const, icon: "🏛️", label: "4 Khandas & 7 SAV Pairings (Kaushik)" },
              { id: "prastara" as const, icon: "✨", label: "Planetary Prastara Secrets (Sun/Moon/Mars/Jup/Mer)" },
              { id: "threeStages" as const, icon: "⏳", label: "Three Stages & Ideal Houses (V.P. Goel)" },
            ].map((st) => {
              const active = diagSubTab === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setDiagSubTab(st.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    active
                      ? "bg-indigo-500 text-white shadow-md shadow-indigo-500/25"
                      : "bg-slate-900/80 text-slate-300 border border-slate-800 hover:border-slate-600"
                  }`}
                >
                  <span>{st.icon}</span>
                  <span>{st.label}</span>
                </button>
              );
            })}
          </div>

          {diagSubTab === "dadwal" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Card A: Kendra+Trikona vs. Remaining Houses (Lord Rama Rule) */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 bg-slate-950/85 space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-extrabold text-amber-300 uppercase tracking-wider">
                  ⚖️ Kendra + Trikona vs. Remaining Houses
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Parashara & BVB Rule (Lord Rama Horoscope Benchmark: 157 vs. 180)
                </p>
              </div>
              <span
                className={`text-[10px] px-2.5 py-1 rounded-full font-bold border shrink-0 ${
                  kt.dominantGroup === "kendra_trikona"
                    ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                    : "bg-indigo-500/20 text-indigo-300 border-indigo-500/40"
                }`}
              >
                {kt.dominantGroup === "kendra_trikona" ? "Orthodox Dharma Lead" : "Strategic Dharma Lead"}
              </span>
            </div>

            {/* Dual Proportion Bar */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-emerald-300 font-bold">
                  Kendra + Trikona (1,4,5,7,9,10): {kt.kendraTrikonaTotal} ({kt.kendraTrikonaPercent}%)
                </span>
                <span className="text-indigo-300 font-bold">
                  Remaining (2,3,6,8,11,12): {kt.remainingTotal} ({kt.remainingPercent}%)
                </span>
              </div>
              <div className="w-full h-3.5 rounded-full bg-slate-900 overflow-hidden flex border border-slate-700">
                <div
                  className="bg-gradient-to-r from-emerald-500 to-amber-400 h-full transition-all"
                  style={{ width: `${kt.kendraTrikonaPercent}%` }}
                />
                <div
                  className="bg-gradient-to-r from-indigo-500 to-purple-500 h-full transition-all"
                  style={{ width: `${kt.remainingPercent}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-[11px] font-mono">
              <div className="p-2.5 rounded-xl bg-emerald-950/20 border border-emerald-500/30">
                <span className="text-[10px] text-emerald-400 font-sans font-bold block mb-1">
                  Kendra & Trikona Houses
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {kt.kendraTrikonaBreakdown.map((item) => (
                    <span key={item.house} className="px-1.5 py-0.5 rounded bg-slate-950 text-slate-200 border border-slate-800">
                      H{item.house}: <strong className={item.bindus >= 28 ? "text-emerald-300" : "text-rose-300"}>{item.bindus}</strong>
                    </span>
                  ))}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-indigo-950/20 border border-indigo-500/30">
                <span className="text-[10px] text-indigo-300 font-sans font-bold block mb-1">
                  Remaining 6 Houses
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {kt.remainingBreakdown.map((item) => (
                    <span key={item.house} className="px-1.5 py-0.5 rounded bg-slate-950 text-slate-200 border border-slate-800">
                      H{item.house}: <strong className={item.bindus >= 28 ? "text-amber-300" : "text-slate-400"}>{item.bindus}</strong>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1.5 text-xs">
              <div className="font-bold text-slate-100">{kt.archetypeTitle}</div>
              <p className="text-slate-300 leading-relaxed">{kt.classicalVerdict}</p>
              <p className="text-[10.5px] text-slate-400 italic">{kt.lordRamaBenchmarkNote}</p>
            </div>
          </div>

          {/* Card B: Lagna BAV Vitality, Personal Freedom & 8th-House Resilience Cross-Check */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 bg-slate-950/85 space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-extrabold text-emerald-300 uppercase tracking-wider">
                  🛡️ Lagna BAV Vitality, Freedom & 8th-House Audit
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Separate Lagna BAV (49 Bindus) • Nehru Rule & 2-Step SAV vs. Lagna BAV Verification
                </p>
              </div>
              <span
                className={`text-[10px] px-2.5 py-1 rounded-full font-bold border shrink-0 ${
                  lagnaResilience.lagnaBavHouse1 >= 5
                    ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                    : lagnaResilience.lagnaBavHouse1 === 4
                    ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                    : "bg-rose-500/20 text-rose-300 border-rose-500/40"
                }`}
              >
                {lagnaResilience.vitalityFreedomTier}
              </span>
            </div>

            {/* Part 1: Nehru Physical Health & Personal Freedom */}
            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-emerald-300">1. Physical Health & Personal Freedom (Lagna BAV H1)</span>
                <span className="font-mono font-black text-slate-100">
                  {lagnaResilience.lagnaBavHouse1} / 8 Bindus
                </span>
              </div>
              <p className="text-slate-300 leading-relaxed">{lagnaResilience.vitalityFreedomSummary}</p>
              <div
                className={`p-2.5 rounded-lg border text-[11px] ${
                  lagnaResilience.statusVsFreedomTension
                    ? "bg-amber-950/40 border-amber-500/40 text-amber-200"
                    : "bg-slate-950/70 border-slate-800 text-slate-300"
                }`}
              >
                <strong>Status vs. Freedom Check:</strong> {lagnaResilience.statusVsFreedomNote}
              </div>
            </div>

            {/* Part 2: 2-Step 8th vs Lagna Resilience Cross-Check */}
            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-cyan-300">2. 8th House vs. Lagna Resilience Cross-Check</span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${
                    lagnaResilience.resilienceStatus === "Fortified Lagna Resilience"
                      ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                      : lagnaResilience.resilienceStatus.includes("Shielded")
                      ? "bg-sky-500/20 text-sky-300 border-sky-500/40"
                      : "bg-amber-500/20 text-amber-300 border-amber-500/40"
                  }`}
                >
                  {lagnaResilience.resilienceStatus}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
                <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                  <span className="text-[10px] text-slate-400 font-sans block">Step 1: SAV Comparison</span>
                  <span className="text-slate-200">
                    H1: <strong>{lagnaResilience.savHouse1}</strong> vs H8:{" "}
                    <strong className={lagnaResilience.savEighthExceedsLagna ? "text-amber-300" : "text-emerald-300"}>
                      {lagnaResilience.savHouse8}
                    </strong>
                  </span>
                </div>
                <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                  <span className="text-[10px] text-slate-400 font-sans block">Step 2: Lagna BAV Gate</span>
                  <span className="text-slate-200">
                    H1: <strong>{lagnaResilience.lagnaBavHouse1}</strong> vs H8:{" "}
                    <strong className={lagnaResilience.lagnaBavEighthExceedsLagna ? "text-amber-300" : "text-emerald-300"}>
                      {lagnaResilience.lagnaBavHouse8}
                    </strong>
                  </span>
                </div>
              </div>

              <p className="text-slate-300 leading-relaxed">{lagnaResilience.resilienceExplanation}</p>
            </div>
          </div>

          {/* Card C: Bindu-Shunya (0-Point) Vulnerability Radar */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 bg-slate-950/85 space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-extrabold text-rose-300 uppercase tracking-wider">
                  🚨 Bindu-Shunya (0-Point) BAV Alert Radar
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Detects 0-bindu blind spots across all 7 classical BAV matrices (Natal, Lordship & Transit)
                </p>
              </div>
              <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-slate-900 border border-slate-700 text-slate-300">
                {zeroBinduAlerts.length} Found
              </span>
            </div>

            {zeroBinduAlerts.length === 0 ? (
              <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/40 text-xs text-emerald-200">
                ✅ <strong>Zero Bindu-Shunya Collisions Detected:</strong> Every classical planet holds at least 1 benefic bindu in all 12 signs of your chart, providing baseline protection against complete 0-point vacuums.
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[360px] overflow-y-auto custom-scrollbar pr-1">
                {zeroBinduAlerts.map((al, i) => (
                  <div
                    key={`${al.planetId}-${al.signIndex}-${i}`}
                    className={`p-3 rounded-xl border text-xs space-y-1.5 ${
                      al.severity === "Critical"
                        ? "bg-rose-950/40 border-rose-500/50"
                        : al.severity === "High"
                        ? "bg-amber-950/30 border-amber-500/40"
                        : "bg-slate-900/70 border-slate-800"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 font-extrabold text-slate-100">
                        <span>{al.planetSymbol}</span>
                        <span>
                          {al.planetId} — 0 Bindus in {al.signName} (H{al.houseNumber})
                        </span>
                      </div>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                          al.severity === "Critical"
                            ? "bg-rose-500 text-slate-950"
                            : al.severity === "High"
                            ? "bg-amber-500 text-slate-950"
                            : "bg-slate-800 text-slate-300"
                        }`}
                      >
                        {al.severity}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {al.collisionTags.map((tag) => (
                        <span
                          key={tag}
                          className="text-[9.5px] px-1.5 py-0.5 rounded bg-slate-950 border border-slate-700 text-slate-300 font-mono"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <p className="text-[11px] text-slate-300 leading-relaxed">{al.interpretation}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Card D: Peak-Bindu BAV Remedies */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 bg-slate-950/85 space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-extrabold text-amber-300 uppercase tracking-wider">
                  🌿 Peak-Bindu BAV Remedies (5–6+ Bindu Anchoring)
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  BVB Practical Method: Anchor weak planets via their highest-bindu sign, Lagna association & Seva
                </p>
              </div>
            </div>

            <div className="space-y-3 max-h-[360px] overflow-y-auto custom-scrollbar pr-1">
              {bavRemedies.map((rem) => (
                <div
                  key={rem.planetId}
                  className={`p-3.5 rounded-xl border text-xs space-y-2 ${
                    rem.priority === "High"
                      ? "bg-amber-950/25 border-amber-500/40"
                      : "bg-slate-900/70 border-slate-800"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-extrabold text-slate-100 flex items-center gap-1.5">
                      <span>{rem.planetSymbol}</span>
                      <span>{rem.planetId} Fortification</span>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold">
                      Peak: {rem.primaryPeakSignName} ({rem.primaryPeakBindus}/8)
                    </span>
                  </div>
                  <div className="text-[10.5px] text-amber-300/90 font-medium">{rem.triggerReason}</div>
                  <ul className="space-y-1 text-[11px] text-slate-300 list-disc list-inside leading-relaxed">
                    <li>
                      <strong className="text-slate-100">Lagna Association:</strong> {rem.lagnaAssociationAdvice}
                    </li>
                    <li>
                      <strong className="text-slate-100">Daily Anchor:</strong> {rem.mirrorOrAnchorPractice}
                    </li>
                    <li>
                      <strong className="text-slate-100">Seva Alignment:</strong> {rem.sevaRecommendation}
                    </li>
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
          )}

          {/* SUB-VIEW 2B: 4 CHARACTER KHANDAS & 7 HOUSE-TO-HOUSE SAV PAIRINGS */}
          {diagSubTab === "khandas" && (
            <div className="flex flex-col gap-6">
              {/* 4 Character Khandas Card */}
              <div className="glass-panel p-5 rounded-2xl border border-slate-800 bg-slate-950/85 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-3">
                  <div>
                    <h3 className="text-sm font-extrabold text-amber-300 uppercase tracking-wider">
                      🏛️ Four Character Types (Khandas) in Sarvashtakavarga
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Manoj Kaushik (BVB) • 337 Bindus across 4 Triads (Baseline Average: 84.25 pts per Khanda)
                    </p>
                  </div>
                  <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
                    Dominant: {fourKhandas.dominantKhanda.name} ({fourKhandas.dominantKhanda.bindus} pts)
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {fourKhandas.khandas.map((k) => {
                    const isTop = k.rank === 1;
                    return (
                      <div
                        key={k.id}
                        className={`p-4 rounded-xl border flex flex-col justify-between gap-2.5 ${
                          isTop
                            ? "bg-amber-950/35 border-amber-500/60 ring-1 ring-amber-500/30"
                            : "bg-slate-900/70 border-slate-800"
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-extrabold text-slate-100">{k.name}</span>
                            <span
                              className={`text-[9.5px] font-mono px-1.5 py-0.5 rounded font-bold ${
                                isTop ? "bg-amber-500 text-slate-950" : "bg-slate-800 text-slate-400"
                              }`}
                            >
                              #{k.rank}
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono">
                            {k.sanskritName} • Houses {k.houses.join(", ")}
                          </div>
                          <div className="flex items-baseline justify-between pt-1 font-mono">
                            <span className="text-xl font-black text-slate-100">{k.bindus}</span>
                            <span
                              className={`text-[10.5px] font-bold ${
                                k.deltaFromAverage >= 0 ? "text-emerald-300" : "text-rose-300"
                              }`}
                            >
                              {k.deltaFromAverage >= 0 ? "+" : ""}
                              {k.deltaFromAverage.toFixed(2)} vs 84.25
                            </span>
                          </div>
                          <div className="text-[11px] font-bold text-amber-300 pt-1">{k.archetypeLabel}</div>
                        </div>
                        <p className="text-[10.5px] text-slate-300 leading-relaxed">{k.behavioralProfile}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 7 House-to-House SAV Comparisons */}
              <div className="glass-panel p-5 rounded-2xl border border-slate-800 bg-slate-950/85 space-y-4">
                <div className="border-b border-slate-800 pb-3">
                  <h3 className="text-sm font-extrabold text-cyan-300 uppercase tracking-wider">
                    ⚖️ Seven House-to-House SAV Comparisons (Life Dynamics Matrix)
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Opposing & paired house bindu ratios revealing relationship influence, fear shielding, effort vs. yield, home vs. work, and savings vs. foreign outflow
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {housePairComparisons.map((pair) => {
                    const totalLR = Math.max(1, pair.leftBindus + pair.rightBindus);
                    const leftPct = Math.round((pair.leftBindus / totalLR) * 100);
                    return (
                      <div key={pair.id} className="p-4 rounded-xl bg-slate-900/75 border border-slate-800 space-y-2.5 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-extrabold text-slate-100">{pair.title}</span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-950 border border-slate-700 text-amber-300 font-bold">
                            {pair.headline}
                          </span>
                        </div>

                        <div className="space-y-1 font-mono text-[10.5px]">
                          <div className="flex items-center justify-between text-slate-300">
                            <span>
                              {pair.leftLabel}: <strong className="text-emerald-300">{pair.leftBindus}</strong>
                            </span>
                            {pair.thirdHouse && (
                              <span className="text-cyan-300 font-bold">
                                {pair.thirdLabel}: {pair.thirdBindus}
                              </span>
                            )}
                            <span>
                              {pair.rightLabel}: <strong className="text-indigo-300">{pair.rightBindus}</strong>
                            </span>
                          </div>
                          <div className="w-full h-2.5 rounded-full bg-slate-950 overflow-hidden flex border border-slate-800">
                            <div className="bg-emerald-500/80 h-full" style={{ width: `${leftPct}%` }} />
                            <div className="bg-indigo-500/80 h-full" style={{ width: `${100 - leftPct}%` }} />
                          </div>
                        </div>

                        <p className="text-[11px] text-slate-300 leading-relaxed">{pair.interpretation}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* SUB-VIEW 2C: PLANETARY PRASTARA SECRETS */}
          {diagSubTab === "prastara" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* 1. Sun Immunity Radar (<4 Bindus) */}
              <div className="glass-panel p-5 rounded-2xl border border-slate-800 bg-slate-950/85 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-800 pb-3">
                  <div>
                    <h3 className="text-sm font-extrabold text-amber-300 uppercase tracking-wider">
                      ☀️ Sun Immunity & Health Calendar (&lt;4 Bindu Rule)
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      48 Total Bindus (4.0 avg) • Solar transits through &lt;4-point signs lower constitutional immunity
                    </p>
                  </div>
                  <span
                    className={`text-[10px] font-mono px-2.5 py-1 rounded-full border font-bold ${
                      prastaraSecrets.sunImmunity.isCurrentlyLowImmunity
                        ? "bg-rose-500/20 text-rose-300 border-rose-500/40"
                        : "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                    }`}
                  >
                    {prastaraSecrets.sunImmunity.currentStatusLabel}
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">{prastaraSecrets.sunImmunity.guidance}</p>

                <div className="space-y-1.5">
                  <span className="text-[10.5px] font-bold uppercase text-slate-400 block">
                    Annual Low-Immunity Solar Transit Corridors ({prastaraSecrets.sunImmunity.lowImmunityWindows.length} Signs):
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {prastaraSecrets.sunImmunity.lowImmunityWindows.map((w) => (
                      <div
                        key={w.signIndex}
                        className={`p-2.5 rounded-xl border text-xs flex items-center justify-between ${
                          w.bindus <= 2
                            ? "bg-rose-950/35 border-rose-500/50 text-rose-200"
                            : "bg-amber-950/25 border-amber-500/40 text-amber-200"
                        }`}
                      >
                        <div>
                          <div className="font-bold">
                            {w.signName} (H{w.houseNumber})
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono">{w.approxSolarWindow}</div>
                        </div>
                        <span className="font-mono font-black px-2 py-0.5 rounded bg-slate-950 border border-slate-800">
                          {w.bindus}/8
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* 2. Moon 6+ Compatibility & 2.25-Day Kakshya Mood Timeline */}
              <div className="glass-panel p-5 rounded-2xl border border-slate-800 bg-slate-950/85 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-800 pb-3">
                  <div>
                    <h3 className="text-sm font-extrabold text-cyan-300 uppercase tracking-wider">
                      🌙 Moon 6+ Harmony & 2.25-Day Kakshya Mood Timeline
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Live Moon in {prastaraSecrets.moonSecrets.transitMoonSignName} ({prastaraSecrets.moonSecrets.transitMoonDegree}°,{" "}
                      {prastaraSecrets.moonSecrets.transitMoonBindus}/8 BAV)
                    </p>
                  </div>
                  <span
                    className={`text-[10px] font-mono px-2.5 py-1 rounded-full border font-bold ${
                      prastaraSecrets.moonSecrets.activeMoodSlot.hasBindu
                        ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                        : "bg-amber-500/20 text-amber-300 border-amber-500/40"
                    }`}
                  >
                    Now: {prastaraSecrets.moonSecrets.activeMoodSlot.actionCue}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-slate-200">
                  <strong className="text-emerald-300">Mental Wavelength Matcher: </strong>
                  {prastaraSecrets.moonSecrets.compatibilitySummary}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-[10px]">
                  {prastaraSecrets.moonSecrets.moodSwingTimeline.map((slot) => (
                    <div
                      key={slot.kakshyaNumber}
                      className={`p-2 rounded-xl border space-y-0.5 ${
                        slot.isCurrent
                          ? "bg-cyan-950/60 border-cyan-400 ring-1 ring-cyan-400/50"
                          : slot.hasBindu
                          ? "bg-emerald-950/20 border-emerald-500/30"
                          : "bg-slate-900/60 border-slate-800"
                      }`}
                    >
                      <div className="flex items-center justify-between font-bold">
                        <span className="text-slate-200">
                          K{slot.kakshyaNumber} {slot.lord.slice(0, 3)}
                        </span>
                        <span className={slot.hasBindu ? "text-emerald-400" : "text-slate-500"}>
                          {slot.hasBindu ? "1 ✓" : "0 ✕"}
                        </span>
                      </div>
                      <div className="text-[9px] text-slate-400">{slot.degreeSpan}</div>
                      <div className={`text-[9px] font-sans font-bold ${slot.hasBindu ? "text-emerald-300" : "text-amber-300"}`}>
                        {slot.hasBindu ? "Act / Express" : "Stay Calm"}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 3. Mars & Jupiter ("Happiness OF" vs. "Happiness FROM") */}
              <div className="glass-panel p-5 rounded-2xl border border-slate-800 bg-slate-950/85 space-y-4">
                <div className="border-b border-slate-800 pb-3">
                  <h3 className="text-sm font-extrabold text-emerald-300 uppercase tracking-wider">
                    🏠 Mars & Jupiter: &ldquo;Happiness OF&rdquo; vs. &ldquo;Happiness FROM&rdquo;
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Distinguishes acquiring an asset/blessing (occupied sign) from peacefully enjoying it (4th from Mars / 5th from Jupiter)
                  </p>
                </div>

                {[prastaraSecrets.marsPropertyHappiness, prastaraSecrets.jupiterProgenyHappiness].map((item) => (
                  <div key={item.planetId} className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-extrabold text-slate-100">
                        {item.planetId} — {item.domain}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
                        {item.quadrantTitle}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 font-mono text-[10.5px]">
                      <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                        <span className="text-[9.5px] text-slate-400 font-sans block">Happiness OF (Occupied H{item.occupiedHouseNumber})</span>
                        <span className={item.ofStrong ? "text-emerald-300 font-bold" : "text-rose-300 font-bold"}>
                          {item.occupiedSignName}: {item.ofBindus}/8
                        </span>
                      </div>
                      <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                        <span className="text-[9.5px] text-slate-400 font-sans block">Happiness FROM ({item.fromOffsetLabel})</span>
                        <span className={item.fromStrong ? "text-emerald-300 font-bold" : "text-rose-300 font-bold"}>
                          {item.fromSignName} (H{item.fromHouseNumber}): {item.fromBindus}/8
                        </span>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-relaxed">{item.interpretation}</p>
                  </div>
                ))}
              </div>

              {/* 4. Mercury Speech & Debate (H2 >= 6) + Contributor-Trait Remedy */}
              <div className="glass-panel p-5 rounded-2xl border border-slate-800 bg-slate-950/85 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-800 pb-3">
                  <div>
                    <h3 className="text-sm font-extrabold text-emerald-300 uppercase tracking-wider">
                      🎙️ Mercury Speech, Debate & Prastara Trait Remedy
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      2nd House ({prastaraSecrets.mercurySpeech.secondHouseSignName}) in Mercury&apos;s BAV • 6+ = Natural Debate Mastery
                    </p>
                  </div>
                  <span className="text-xs font-mono font-black px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                    {prastaraSecrets.mercurySpeech.mercuryH2Bindus} / 8
                  </span>
                </div>

                <div className="text-xs font-bold text-amber-300">{prastaraSecrets.mercurySpeech.eloquenceTier}</div>
                <p className="text-xs text-slate-300 leading-relaxed">{prastaraSecrets.mercurySpeech.verdict}</p>

                <div className="space-y-2 max-h-[240px] overflow-y-auto custom-scrollbar pr-1">
                  <span className="text-[10.5px] font-bold uppercase text-slate-400 block">
                    Planets Contributing Bindus in H2 (Cultivate These Vocal Traits):
                  </span>
                  {prastaraSecrets.mercurySpeech.contributingPlanets.map((cp) => (
                    <div key={cp.lord} className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-[11px]">
                      <div className="font-bold text-emerald-300">
                        {cp.lord} (Bindu 1) — {cp.traitTitle}
                      </div>
                      <p className="text-slate-300 mt-0.5">{cp.cultivationAdvice}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SUB-VIEW 2D: V.P. GOEL THREE STAGES OF LIFE & CLASSICAL IDEAL HOUSE BINDUS */}
          {diagSubTab === "threeStages" && lifeStagesReport && (
            <div className="flex flex-col gap-5">
              {/* Top Arc Banner */}
              <div className="glass-panel p-4 md:p-5 rounded-2xl border border-amber-500/35 bg-gradient-to-br from-slate-950 via-slate-900/90 to-amber-950/15 space-y-2.5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1 max-w-2xl">
                    <h3 className="text-sm md:text-base font-extrabold text-amber-300 flex items-center gap-2">
                      <span>⏳</span>
                      <span>V.P. Goel Three Stages of Life — Lagna House-Based SAV Arc (337 Bindus)</span>
                    </h3>
                    <p className="text-xs font-semibold text-slate-100">{lifeStagesReport.lifeArcHeadline}</p>
                    <p className="text-[11px] text-slate-300 leading-relaxed">{lifeStagesReport.conservationSummary}</p>
                  </div>
                  <div className="flex flex-wrap gap-2 shrink-0 text-right font-mono">
                    <div className="px-3 py-1.5 rounded-xl bg-slate-950/90 border border-slate-800">
                      <span className="text-[9.5px] font-sans uppercase text-slate-400 block">Flat Stage Avg</span>
                      <span className="text-base font-black text-amber-300">{lifeStagesReport.flatStageAverage} pts</span>
                    </div>
                    <div className="px-3 py-1.5 rounded-xl bg-emerald-950/50 border border-emerald-500/40">
                      <span className="text-[9.5px] font-sans uppercase text-emerald-400 block">Peak Stage</span>
                      <span className="text-base font-black text-emerald-200">
                        S{lifeStagesReport.peakStage.stageNumber} ({lifeStagesReport.peakStage.score})
                      </span>
                    </div>
                  </div>
                </div>
                <p className="text-[10.5px] text-amber-200/90 bg-amber-950/30 border border-amber-500/35 px-3 py-1.5 rounded-lg">
                  ℹ️ {lifeStagesReport.brahmaVakyaDisclaimer}
                </p>
              </div>

              {/* 3 Life-Stage Cards */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {lifeStagesReport.stages.map((st) => {
                  const borderCls =
                    st.tone === "emerald"
                      ? "border-emerald-500/45 bg-emerald-950/15"
                      : st.tone === "sky"
                      ? "border-sky-500/40 bg-sky-950/15"
                      : st.tone === "amber"
                      ? "border-amber-500/45 bg-amber-950/15"
                      : "border-rose-500/45 bg-rose-950/15";
                  const badgeCls =
                    st.tone === "emerald"
                      ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/45"
                      : st.tone === "sky"
                      ? "bg-sky-500/20 text-sky-300 border-sky-500/45"
                      : st.tone === "amber"
                      ? "bg-amber-500/20 text-amber-300 border-amber-500/45"
                      : "bg-rose-500/20 text-rose-300 border-rose-500/45";
                  const barWidth = Math.min(100, Math.round((st.score / 145) * 100));

                  return (
                    <div
                      key={st.id}
                      className={`p-4 rounded-2xl border flex flex-col justify-between gap-3 ${borderCls} ${
                        st.isCurrentStage ? "ring-2 ring-amber-400/75 shadow-xl" : ""
                      }`}
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-xs font-extrabold text-slate-100">{st.name}</span>
                              {st.isCurrentStage && (
                                <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full bg-amber-500 text-slate-950">
                                  ★ CURRENT STAGE
                                </span>
                              )}
                            </div>
                            <span className="text-[10.5px] text-slate-400">
                              {st.ageRange} • Houses {st.houses.join(" + ")}
                            </span>
                          </div>
                          <div className="text-right font-mono shrink-0">
                            <span className="text-2xl font-black text-slate-100 leading-none">{st.score}</span>
                            <span className="text-[9.5px] text-slate-400 block">pts</span>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                            <span>
                              Classical {st.stageNumber === 3 ? "Ideal" : "Floor"}: <strong className="text-slate-200">{st.classicalBenchmark}</strong>{" "}
                              ({st.deltaFromClassical >= 0 ? `+${st.deltaFromClassical}` : st.deltaFromClassical})
                            </span>
                            <span>
                              vs Avg 112.3:{" "}
                              <strong className={st.deltaFromFlatAvg >= 0 ? "text-emerald-300" : "text-rose-300"}>
                                {st.deltaFromFlatAvg >= 0 ? `+${st.deltaFromFlatAvg}` : st.deltaFromFlatAvg}
                              </strong>
                            </span>
                          </div>
                          <div className="w-full h-2 rounded-full bg-slate-900 overflow-hidden border border-slate-800">
                            <div
                              className={`h-full rounded-full ${
                                st.tone === "emerald"
                                  ? "bg-emerald-400"
                                  : st.tone === "sky"
                                  ? "bg-sky-400"
                                  : st.tone === "amber"
                                  ? "bg-amber-400"
                                  : "bg-rose-400"
                              }`}
                              style={{ width: `${barWidth}%` }}
                            />
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${badgeCls}`}>
                            {st.tier}
                          </span>
                          {st.houseBreakdown.map((hb) => (
                            <span
                              key={hb.house}
                              className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-950/80 border border-slate-800 text-slate-300"
                              title={`House ${hb.house}: ${hb.bindus} actual vs ${hb.ideal} classical ideal`}
                            >
                              H{hb.house}:{hb.bindus}
                            </span>
                          ))}
                        </div>

                        <p className="text-[11px] text-slate-200 leading-snug">{st.interpretation}</p>
                      </div>

                      {/* Inline If More vs If Less for this Stage */}
                      <div className="space-y-1.5 pt-2 border-t border-slate-800/80 text-[10px] leading-snug">
                        <div
                          className={`p-2 rounded-lg border ${
                            st.activeDirection === "more"
                              ? "bg-emerald-950/40 border-emerald-500/50 text-emerald-100"
                              : "bg-slate-950/60 border-slate-800 text-slate-300"
                          }`}
                        >
                          <strong className="text-emerald-300">
                            📈 If More{st.activeDirection === "more" ? " (✓ Your Chart)" : ""}:
                          </strong>{" "}
                          {st.ifMore}
                        </div>
                        <div
                          className={`p-2 rounded-lg border ${
                            st.activeDirection === "less"
                              ? "bg-rose-950/40 border-rose-500/50 text-rose-100"
                              : "bg-slate-950/60 border-slate-800 text-slate-300"
                          }`}
                        >
                          <strong className="text-rose-300">
                            📉 If Less{st.activeDirection === "less" ? " (✓ Your Chart)" : ""}:
                          </strong>{" "}
                          {st.ifLess}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Ashtakavarga vs Shadbala & Terminology Strip */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px]">
                <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                  <div className="font-bold text-cyan-300">⚖️ Ashtakavarga vs. Shadbala (Core Distinction)</div>
                  <p className="text-slate-300 leading-relaxed">{lifeStagesReport.shadbalaVsAshtakavargaNote}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                  <div className="font-bold text-amber-300">🔤 North (Bindus) vs. South (Rekhas) &amp; Trik Rule</div>
                  <p className="text-slate-300 leading-relaxed">
                    {lifeStagesReport.terminologyNote} In Kendra, Trikona, 6th &amp; 11th houses, scoring above the classical ideal amplifies results; in Trik houses (8th &amp; 12th), excess points bring complications/outflows unless channeled wisely.
                  </p>
                </div>
              </div>

              {/* 12 Houses vs Classical Ideal SAV Points Table */}
              <div className="glass-panel p-4 md:p-5 rounded-2xl border border-slate-800 bg-slate-950/85 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
                  <div>
                    <h4 className="text-sm font-extrabold text-slate-100">
                      🏛️ Classical Ideal SAV Points per House (25, 22, 29, 24, 25, 34, 19, 24, 29, 36, 54, 16 = 337)
                    </h4>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Strong Positive Houses: <strong className="text-emerald-300">{lifeStagesReport.highPositiveHouses.map((n) => `H${n}`).join(", ") || "None"}</strong> • Trik Watch (H8/H12 High):{" "}
                      <strong className="text-amber-300">{lifeStagesReport.trikWatchHouses.map((n) => `H${n}`).join(", ") || "Balanced"}</strong>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowStageBenchmarks((v) => !v)}
                    className="text-[11px] font-bold px-3 py-1.5 rounded-xl bg-slate-900 border border-amber-500/40 text-amber-300 hover:bg-amber-950/30 cursor-pointer"
                  >
                    {showStageBenchmarks ? "Hide Lecture Benchmarks & Sign Ref ▲" : "View 5 Benchmarks & Sign Ref ▼"}
                  </button>
                </div>

                {showStageBenchmarks && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 p-3 rounded-xl bg-slate-900/75 border border-slate-800 text-[11px]">
                    <div className="space-y-2">
                      <div className="font-bold text-amber-300">📜 V.P. Goel&apos;s 5 Worked Benchmarks (Stage 1 / Stage 2 / Stage 3)</div>
                      <div className="space-y-1.5">
                        {lifeStagesReport.benchmarks.map((bm) => (
                          <div key={bm.name} className="p-2 rounded-lg bg-slate-950/80 border border-slate-800">
                            <div className="flex items-center justify-between gap-2 font-bold text-slate-100">
                              <span>{bm.name}</span>
                              <span className="font-mono text-amber-300">
                                {bm.stage1} / {bm.stage2} / {bm.stage3}
                              </span>
                            </div>
                            <p className="text-[10px] text-slate-400 mt-0.5">{bm.summary}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="font-bold text-cyan-300">🧭 Classical Sign-Based 4-Sign Blocks (Reference Only)</div>
                      <p className="text-[10.5px] text-slate-400">{lifeStagesReport.signBasedReference.note}</p>
                      <div className="space-y-1.5">
                        {lifeStagesReport.signBasedReference.blocks.map((blk) => (
                          <div
                            key={blk.stageName}
                            className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800 flex items-center justify-between gap-2"
                          >
                            <div>
                              <div className="font-bold text-slate-200">{blk.stageName}</div>
                              <div className="text-[10px] text-slate-400">{blk.signsLabel}</div>
                            </div>
                            <span className="text-sm font-mono font-black text-cyan-300">{blk.score} pts</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 bg-slate-900/75 text-[10.5px] uppercase text-slate-400">
                        <th className="p-2.5">House &amp; Sign</th>
                        <th className="p-2.5 text-center font-mono">Actual SAV</th>
                        <th className="p-2.5 text-center font-mono">Classical Ideal</th>
                        <th className="p-2.5 text-center">Status / Rule</th>
                        <th className="p-2.5">What Happens (If More vs. If Less)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {lifeStagesReport.houseIdeals.map((hi) => {
                        const statusCls =
                          hi.status === "Strong Positive"
                            ? "bg-emerald-950/70 text-emerald-300 border-emerald-500/45"
                            : hi.status === "Near Ideal / Solid"
                            ? "bg-sky-950/70 text-sky-300 border-sky-500/45"
                            : hi.status === "Trik High (Watch)"
                            ? "bg-amber-950/70 text-amber-300 border-amber-500/45"
                            : hi.status === "Trik Balanced"
                            ? "bg-emerald-950/50 text-emerald-300 border-emerald-500/35"
                            : "bg-rose-950/60 text-rose-300 border-rose-500/40";
                        return (
                          <tr key={hi.house} className="hover:bg-slate-900/50">
                            <td className="p-2.5 align-top whitespace-nowrap">
                              <div className="font-bold text-slate-100">{hi.title}</div>
                              {hi.signName && <div className="text-[10px] text-slate-400 font-mono">{hi.signName}</div>}
                            </td>
                            <td className="p-2.5 text-center font-mono font-black text-slate-100 align-top">
                              {hi.actualBindus}
                            </td>
                            <td className="p-2.5 text-center font-mono text-slate-300 align-top whitespace-nowrap">
                              {hi.idealBindus}{" "}
                              <span
                                className={`text-[10px] ${
                                  hi.delta > 0
                                    ? hi.polarity === "trik_caution"
                                      ? "text-amber-300"
                                      : "text-emerald-400"
                                    : hi.delta < 0
                                    ? hi.polarity === "trik_caution"
                                      ? "text-emerald-400"
                                      : "text-rose-400"
                                    : "text-slate-400"
                                }`}
                              >
                                ({hi.delta > 0 ? `+${hi.delta}` : hi.delta})
                              </span>
                            </td>
                            <td className="p-2.5 text-center align-top whitespace-nowrap">
                              <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusCls}`}>
                                {hi.status}
                              </span>
                              <div className="text-[9.5px] text-slate-400 mt-0.5">
                                {hi.polarity === "trik_caution" ? "Trik House (Low Ideal)" : "Higher = Stronger"}
                              </div>
                            </td>
                            <td className="p-2.5 text-[10.5px] space-y-1 max-w-md align-top leading-snug">
                              <div className={hi.activeDirection === "more" ? "text-emerald-100 font-medium" : "text-slate-400"}>
                                <strong className={hi.polarity === "trik_caution" ? "text-amber-300" : "text-emerald-300"}>
                                  📈 More{hi.activeDirection === "more" ? " (✓)" : ""}:
                                </strong>{" "}
                                {hi.ifMore}
                              </div>
                              <div className={hi.activeDirection === "less" ? "text-rose-100 font-medium" : "text-slate-400"}>
                                <strong className={hi.polarity === "trik_caution" ? "text-emerald-300" : "text-rose-300"}>
                                  📉 Less{hi.activeDirection === "less" ? " (✓)" : ""}:
                                </strong>{" "}
                                {hi.ifLess}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================================================================ */}
      {/* TAB 3: DASHA, TRANSIT & KAKSHYA TIMING */}
      {/* ================================================================ */}
      {hubTab === "timing" && (
        <div className="flex flex-col gap-6">
          {/* 1. Active Vimshottari Dasha 3-Pillar BAV Scorecard */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 bg-slate-950/85 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-extrabold text-amber-300 uppercase tracking-wider">
                  ⏳ Active Vimshottari Dasha — 3-Pillar BAV Delivery Scorecard
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  R.C. Dadwal Rule: Strong Dasha delivery requires ≥5 bindus in Own BAV, solid Owned Houses BAV, and ≥5 in the 10th from the Dasha lord
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAllDashaMatrix((v) => !v)}
                className="text-xs font-bold px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 hover:border-amber-500/50 cursor-pointer"
              >
                {showAllDashaMatrix ? "Hide 7-Planet Table" : "Compare All 7 Planets"}
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {renderDashaCard("Active Mahadasha (MD)", "Macro Era", activeDashas.mahadasha, rotatedMd, "border-amber-500/40")}
              {renderDashaCard("Active Antardasha (AD)", "Sub-Period", activeDashas.antardasha, rotatedAd, "border-purple-500/40")}
              {renderDashaCard("Active Pratyantardasha (PD)", "Trigger Window", activeDashas.pratyantardasha, rotatedPd, "border-cyan-500/40")}
            </div>

            {showAllDashaMatrix && (
              <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950">
                <table className="w-full text-left text-xs font-mono border-collapse">
                  <thead>
                    <tr className="bg-slate-900 text-slate-400 border-b border-slate-800">
                      <th className="p-2.5">Planet</th>
                      <th className="p-2.5 text-center">Own Natal (≥5)</th>
                      <th className="p-2.5 text-center">Owned Houses</th>
                      <th className="p-2.5 text-center">10th From Lord (≥5)</th>
                      <th className="p-2.5 text-center">Rotated K+T (&gt;24)</th>
                      <th className="p-2.5 text-right">Delivery Tier</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {allSevenPlanetDashaBav.map((row) => {
                      const rot = rotatedByPlanet.get(row.dashaPlanet);
                      return (
                        <tr key={row.dashaPlanet} className="hover:bg-slate-900/50">
                          <td className="p-2.5 font-bold text-slate-100 font-sans">
                            {row.dashaPlanet} (H{row.natalHouseNumber})
                            {rot?.hasDignityParadox && (
                              <span className="ml-1.5 text-[9px] px-1.5 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-500/40">
                                Paradox
                              </span>
                            )}
                          </td>
                          <td className={`p-2.5 text-center font-bold ${row.ownPlacementBindus === 0 ? "text-rose-400" : row.ownPlacementPass ? "text-emerald-400" : "text-slate-300"}`}>
                            {row.ownPlacementBindus}/8
                          </td>
                          <td className="p-2.5 text-center text-slate-300">
                            {row.ownedHouses.map((o) => `H${o.houseNumber}:${o.bindus}`).join(", ")} (avg {row.ownedHousesAverage})
                          </td>
                          <td className={`p-2.5 text-center font-bold ${row.tenthFromPlanetBindus === 0 ? "text-rose-400" : row.tenthFromPlanetPass ? "text-emerald-400" : "text-slate-300"}`}>
                            {row.tenthFromPlanetBindus}/8 (H{row.tenthFromPlanetHouseFromLagna})
                          </td>
                          <td className={`p-2.5 text-center font-bold ${rot?.passesHalfThreshold ? "text-emerald-400" : "text-amber-300"}`}>
                            {rot ? `${rot.rotatedKendraTrikonaBindus}/${rot.planetTotalBindus} (${rot.rotatedPercent}%)` : "—"}
                          </td>
                          <td className="p-2.5 text-right font-sans font-bold text-slate-200">
                            {row.deliveryTier} ({row.pillarsPassed}/3)
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* 2. Live Transit SAV (<28 / >=28), Own BAV & 8-Kakshya Matrix */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 bg-slate-950/85 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-extrabold text-cyan-300 uppercase tracking-wider">
                  🪐 Live Transit SAV, Own BAV & 8-Kakshya Micro-Zones
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Current sky ({formatUtcDateToLocalParts(liveNow, location, "local").formattedDate}) evaluated against your natal SAV (28-benchmark), BAV & 3°45&apos; Prastaraka Kakshya
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
              {transitAshtakavarga.map((t) => {
                const signalStyle =
                  t.overallSignal === "Critical Zero-Bindu"
                    ? "border-rose-500/70 bg-rose-950/35"
                    : t.overallSignal === "Heavy Drag"
                    ? "border-rose-500/40 bg-rose-950/20"
                    : t.overallSignal === "Peak Support"
                    ? "border-emerald-500/60 bg-emerald-950/25"
                    : t.overallSignal === "Supportive"
                    ? "border-amber-500/40 bg-amber-950/15"
                    : "border-slate-800 bg-slate-900/60";

                return (
                  <div key={t.planetId} className={`p-3.5 rounded-xl border space-y-2 text-xs ${signalStyle}`}>
                    <div className="flex items-center justify-between">
                      <div className="font-extrabold text-slate-100 flex items-center gap-1.5">
                        <span>{t.planetSymbol}</span>
                        <span>{t.planetId}</span>
                      </div>
                      <span className="text-[9.5px] font-mono px-1.5 py-0.5 rounded bg-slate-950 border border-slate-700 text-slate-200">
                        {t.overallSignal}
                      </span>
                    </div>

                    <div className="text-[11px] font-mono text-slate-300">
                      H{t.transitHouseFromLagna} • {t.transitSignName} ({t.transitDegreeInSign.toFixed(1)}°)
                    </div>

                    <div className="grid grid-cols-2 gap-1.5 font-mono text-[10.5px]">
                      <div className="p-1.5 rounded-lg bg-slate-950/80 border border-slate-800">
                        <span className="text-[9px] text-slate-400 block font-sans">House SAV</span>
                        <span className={t.isSavAbove28 ? "text-emerald-300 font-bold" : "text-rose-300 font-bold"}>
                          {t.savBindus} {t.isSavAbove28 ? "(≥28)" : "(<28)"}
                        </span>
                      </div>
                      <div className="p-1.5 rounded-lg bg-slate-950/80 border border-slate-800">
                        <span className="text-[9px] text-slate-400 block font-sans">Own BAV</span>
                        <span
                          className={
                            t.bavBindus === 0
                              ? "text-rose-300 font-black"
                              : t.bavBindus >= 5
                              ? "text-emerald-300 font-bold"
                              : "text-amber-300 font-bold"
                          }
                        >
                          {t.bavBindus}/8 {t.bavBindus === 0 ? "SHUNYA" : ""}
                        </span>
                      </div>
                    </div>

                    <div className="p-1.5 rounded-lg bg-slate-950/70 border border-slate-800 text-[10px] font-mono flex items-center justify-between">
                      <span className="text-cyan-300">
                        K#{t.kakshya.kakshyaNumber} {t.kakshya.lord}
                      </span>
                      <span className={t.kakshyaHasBindu ? "text-emerald-400 font-bold" : "text-slate-500"}>
                        {t.kakshyaHasBindu ? "Bindu ✓" : "No Bindu ✕"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
            {/* Annual House Progression (1 House/Year) + Live Jupiter Transit Overlay */}
            <div className="p-4 rounded-xl bg-indigo-950/25 border border-indigo-500/40 space-y-2 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-extrabold text-indigo-300">
                  📅 Annual Progression (Year {annualGrowth.currentLifeYear} • House {annualGrowth.activeAnnualHouse} {annualGrowth.activeAnnualSignName}) + Live Jupiter SAV/BAV
                </div>
                <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-200 border border-indigo-500/40">
                  {annualGrowth.growthRating}
                </span>
              </div>
              <div className="flex flex-wrap gap-2 font-mono text-[10.5px]">
                <span className={`px-2 py-0.5 rounded border ${annualGrowth.isAnnualHouseStrong ? "bg-emerald-950/60 text-emerald-300 border-emerald-500/40" : "bg-amber-950/60 text-amber-300 border-amber-500/40"}`}>
                  Active H{annualGrowth.activeAnnualHouse} SAV: {annualGrowth.activeHouseSavBindus} {annualGrowth.isAnnualHouseStrong ? "(≥28)" : "(<28)"}
                </span>
                <span className="px-2 py-0.5 rounded bg-slate-950 text-amber-300 border border-slate-700">
                  Jupiter Transit: H{annualGrowth.jupiterTransitHouse} ({annualGrowth.jupiterTransitSignName}) • BAV {annualGrowth.jupiterTransitBavBindus}/8 • SAV {annualGrowth.jupiterTransitSignSav}
                </span>
                <span className={`px-2 py-0.5 rounded border ${annualGrowth.jupiterAspectsOrOccupiesAnnualHouse ? "bg-emerald-950/60 text-emerald-300 border-emerald-500/40" : "bg-slate-900 text-slate-400 border-slate-700"}`}>
                  {annualGrowth.jupiterRelationLabel}
                </span>
              </div>
            </div>
          </div>

          {/* 3. Marriage-Time Kakshya Dynamics Analyzer */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 bg-slate-950/85 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-extrabold text-pink-300 uppercase tracking-wider">
                  💍 Marriage-Time Kakshya Dynamics Analyzer (BVB Rule)
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Evaluate any wedding date & time: Saturn (emotional distance), Jupiter (harmony), Mars (&ldquo;two commanders-in-chief&rdquo;), Sun (ego clashes), plus Moon BAV ≥5 Muhurta check
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="text-[10px] text-slate-400 font-bold uppercase" htmlFor="marriage-kakshya-dt">
                  Wedding Date &amp; Time ({location.cityName} UTC{resolveTimezoneOffset(location) >= 0 ? "+" : ""}{resolveTimezoneOffset(location)}):
                </label>
                <input
                  id="marriage-kakshya-dt"
                  type="datetime-local"
                  step="1"
                  value={marriageDateTimeStr}
                  onChange={(e) => setMarriageDateTimeStr(e.target.value)}
                  className="bg-slate-900 border border-slate-700 text-slate-100 text-xs rounded-xl px-2.5 py-1.5 font-mono"
                />
                <button
                  type="button"
                  onClick={() => setMarriageDateTimeStr(formatUtcDateToLocalParts(new Date(), location, "local").isoDateTime)}
                  className="text-[11px] font-bold px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-amber-300 hover:border-amber-500/50 cursor-pointer"
                >
                  Use Now
                </button>
              </div>
            </div>

            {marriageKakshyaReport && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    marriageKakshyaReport.vivahaLagna,
                    marriageKakshyaReport.marriageVenus,
                    marriageKakshyaReport.marriageMoon,
                  ].map((pt) => {
                    const toneColor =
                      pt.profile.tone === "Harmonious"
                        ? "border-emerald-500/40 bg-emerald-950/20"
                        : pt.profile.tone === "Balanced"
                        ? "border-sky-500/40 bg-sky-950/20"
                        : "border-amber-500/40 bg-amber-950/20";

                    return (
                      <div key={pt.entityLabel} className={`p-4 rounded-xl border space-y-2 text-xs ${toneColor}`}>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] uppercase font-bold text-slate-400">{pt.entityLabel}</span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-950 text-amber-300 border border-slate-800">
                            K#{pt.kakshya.kakshyaNumber} • {pt.kakshya.lord}
                          </span>
                        </div>
                        <div className="text-sm font-black text-slate-100">{pt.profile.archetype}</div>
                        <div className="text-[10.5px] font-mono text-slate-300">
                          {pt.signName} {pt.kakshya.degreeInSign.toFixed(2)}° • BAV: <strong>{pt.bavBindusInSign}/8</strong> •{" "}
                          <span className={pt.hasPrastarakaBindu ? "text-emerald-400" : "text-rose-400"}>
                            {pt.hasPrastarakaBindu ? "Prastaraka Bindu ✓" : "No Bindu ✕"}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-300 leading-relaxed">{pt.profile.relationalDynamic}</p>
                        <p className="text-[10.5px] text-slate-400">
                          <strong className="text-slate-200">Guidance:</strong> {pt.profile.practicalCounsel}
                        </p>
                      </div>
                    );
                  })}
                </div>

                <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-200">
                  <strong className="text-amber-300">Marriage Kakshya Synthesis: </strong>
                  {marriageKakshyaReport.overallMaritalKakshyaVerdict}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* TAB 4: DIRECTIONS & PLOT VASTU (Existing Directional Panels Organized) */}
      {/* ================================================================ */}
      {hubTab === "directions" && (
        <div className="flex flex-col gap-6">
          {/* Entity Switcher for Directional Strength */}
          <div className="flex overflow-x-auto snap-scroll-x no-scrollbar items-center gap-2 pb-1.5">
            {grahaOptions.map((opt) => {
              const isSelected = selectedGraha === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedGraha(opt.id)}
                  style={{
                    borderColor: isSelected ? opt.color : undefined,
                    color: isSelected ? "#030712" : undefined,
                    backgroundColor: isSelected ? opt.color : undefined,
                  }}
                  className={`snap-item px-3 sm:px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all shadow-md flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? "shadow-lg scale-105"
                      : "bg-slate-900/90 text-slate-300 border border-slate-800 hover:border-slate-600 hover:text-white"
                  }`}
                >
                  <span>{opt.symbol}</span>
                  <span>{opt.name}</span>
                </button>
              );
            })}
          </div>

          <div className="glass-panel p-4 md:p-6 rounded-2xl border border-slate-800 shadow-2xl bg-slate-950/85 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-2xl">🧭</span>
                  <h3 className="font-extrabold text-base md:text-lg text-slate-100 uppercase tracking-wider flex items-center gap-2">
                    {activeDetail ? (
                      <span style={{ color: activeDetail.color }}>
                        {activeDetail.symbol} {activeDetail.sanskritName} ({activeDetail.planetName}) Directional Strength (दिशा बल)
                      </span>
                    ) : (
                      <span>Sarvashtakavarga (SAV) Directional Strength (दिशा बल)</span>
                    )}
                  </h3>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  {selectedGraha === "Lagna"
                    ? "Lagna Plot Vastu sums fixed Zodiacal Tattva Signs: East (Mesha, Simha, Dhanu), South (Vrishabha, Kanya, Makara), West (Mithuna, Tula, Kumbha), North (Karka, Vrischika, Meena)"
                    : "Purushartha House Trikonas: East (Dharma H1,5,9), South (Artha H2,6,10), West (Kama H3,7,11), North (Moksha H4,8,12)"}
                </p>
              </div>

              <div className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500/20 via-yellow-500/10 to-amber-500/20 border border-amber-500/50 shadow-lg text-right">
                <span className="text-[9px] uppercase font-bold text-amber-400 block tracking-wider">
                  {selectedGraha === "Lagna"
                    ? "🏡 Best Direction to Buy Plot / Land"
                    : activeDetail
                    ? `🏆 ${activeDetail.sanskritName}'s Best Direction`
                    : "🏆 Overall Best Direction (सर्वश्रेष्ठ दिशा)"}
                </span>
                <span className="text-base font-extrabold text-amber-300 font-mono flex items-center justify-end gap-1.5">
                  <span>
                    {selectedGraha === "Lagna"
                      ? `${avResult.lagnaPlotPurchase.bestDirection} (${avResult.lagnaPlotPurchase.sanskritName.split(" ")[0]})`
                      : activeDetail
                      ? activeDetail.directional.bestDirection
                      : avResult.directionalAnalysis.overall.bestDirection.direction}
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded bg-amber-500 text-slate-950 font-bold ml-1">
                    {selectedGraha === "Lagna"
                      ? `${avResult.lagnaPlotPurchase.bestBindus} Bindus`
                      : activeDetail
                      ? `${activeDetail.directional.bestBindus} Bindus`
                      : `${avResult.directionalAnalysis.overall.bestDirection.bindus} Bindus`}
                  </span>
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {(activeDetail
                ? selectedGraha === "Lagna"
                  ? avResult.lagnaPlotPurchase.directionalRankings
                      .slice()
                      .sort((a, b) => ["East", "South", "West", "North"].indexOf(a.direction) - ["East", "South", "West", "North"].indexOf(b.direction))
                      .map((rk) => ({
                        dir: rk.direction,
                        name: rk.direction,
                        sanskrit: rk.sanskritName,
                        houses: rk.houses,
                        rashiNames: rk.rashiNames,
                        trikona: rk.trikonaName,
                        element: rk.element,
                        bindus: rk.bindus,
                        total: 49,
                        icon: rk.direction === "East" ? "🌅" : rk.direction === "South" ? "☀️" : rk.direction === "West" ? "🌇" : "🌌",
                      }))
                  : [
                      {
                        dir: "East" as const,
                        name: "East",
                        sanskrit: "Purva (पूर्व)",
                        houses: [1, 5, 9] as [number, number, number],
                        rashiNames: undefined as [string, string, string] | undefined,
                        trikona: "Dharma Trikona",
                        element: "Fire (Agni)",
                        bindus: activeDetail.directional.east,
                        total: activeDetail.totalBindus,
                        icon: "🌅",
                      },
                      {
                        dir: "South" as const,
                        name: "South",
                        sanskrit: "Dakshina (दक्षिण)",
                        houses: [2, 6, 10] as [number, number, number],
                        rashiNames: undefined as [string, string, string] | undefined,
                        trikona: "Artha Trikona",
                        element: "Earth (Prithvi)",
                        bindus: activeDetail.directional.south,
                        total: activeDetail.totalBindus,
                        icon: "☀️",
                      },
                      {
                        dir: "West" as const,
                        name: "West",
                        sanskrit: "Pashchima (पश्चिम)",
                        houses: [3, 7, 11] as [number, number, number],
                        rashiNames: undefined as [string, string, string] | undefined,
                        trikona: "Kama Trikona",
                        element: "Air (Vayu)",
                        bindus: activeDetail.directional.west,
                        total: activeDetail.totalBindus,
                        icon: "🌇",
                      },
                      {
                        dir: "North" as const,
                        name: "North",
                        sanskrit: "Uttara (उत्तर)",
                        houses: [4, 8, 12] as [number, number, number],
                        rashiNames: undefined as [string, string, string] | undefined,
                        trikona: "Moksha Trikona",
                        element: "Water (Jala)",
                        bindus: activeDetail.directional.north,
                        total: activeDetail.totalBindus,
                        icon: "🌌",
                      },
                    ]
                : avResult.directionalAnalysis.overall.directions.map((d) => ({
                    dir: d.direction,
                    name: d.direction,
                    sanskrit: d.sanskritName,
                    houses: d.houses,
                    rashiNames: undefined as [string, string, string] | undefined,
                    trikona: d.trikonaName,
                    element: d.element,
                    bindus: d.bindus,
                    total: 337,
                    icon: d.direction === "East" ? "🌅" : d.direction === "South" ? "☀️" : d.direction === "West" ? "🌇" : "🌌",
                  }))
              ).map((dirItem) => {
                const isWinner = activeDetail
                  ? dirItem.dir === activeDetail.directional.bestDirection
                  : dirItem.dir === avResult.directionalAnalysis.overall.bestDirection.direction;
                const percentage = Math.round((dirItem.bindus / dirItem.total) * 100);

                return (
                  <div
                    key={dirItem.name}
                    className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                      isWinner
                        ? "bg-gradient-to-b from-amber-950/40 to-slate-950/90 border-amber-500/70 shadow-2xl ring-1 ring-amber-500/30"
                        : "bg-slate-900/60 border-slate-800 hover:border-slate-700"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <span className="text-lg">{dirItem.icon}</span>
                          <div>
                            <h4 className="font-extrabold text-sm text-slate-100">
                              {dirItem.name} • {dirItem.sanskrit.split(" ")[0]}
                            </h4>
                            <span className="text-[10px] text-amber-400 font-medium">{dirItem.trikona.split(" ")[0]}</span>
                          </div>
                        </div>

                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-bold font-mono ${
                            isWinner ? "bg-amber-500 text-slate-950" : "bg-slate-800 text-slate-400"
                          }`}
                        >
                          {isWinner ? "🏆 Best" : "Direction"}
                        </span>
                      </div>

                      <div className="mt-3.5 flex items-baseline justify-between border-b border-slate-800/80 pb-2">
                        <div>
                          <span className="text-2xl font-extrabold text-slate-100 font-mono">{dirItem.bindus}</span>
                          <span className="text-xs text-slate-400 ml-1">/ {dirItem.total} Bindus</span>
                        </div>
                        <span className="text-xs font-bold font-mono text-amber-300">{percentage}%</span>
                      </div>

                      <div className="mt-2 text-[10.5px] text-slate-400 font-mono">
                        {dirItem.rashiNames ? (
                          <>
                            <span className="text-slate-500">Rashis: </span>
                            <strong className="text-slate-300">{dirItem.rashiNames.join(", ")}</strong>
                            <span className="text-slate-500 block">
                              Houses: {dirItem.houses.map((h) => `H${h}`).join(" + ")} • {dirItem.element.split(" ")[0]}
                            </span>
                          </>
                        ) : (
                          <>
                            <span className="text-slate-500">Houses: </span>
                            <strong className="text-slate-300">{dirItem.houses.map((h) => `H${h}`).join(" + ")}</strong>
                            <span className="text-slate-500"> • {dirItem.element.split(" ")[0]}</span>
                          </>
                        )}
                      </div>
                    </div>

                    {activeDetail && isWinner && (
                      <div className="mt-3 p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[10px] text-amber-200">
                        <span className="font-bold text-amber-400 block mb-0.5">
                          🌟 Auspicious Focus for {activeDetail.sanskritName}:
                        </span>
                        <span>{activeDetail.directional.purpose}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Auspicious Plot & Land Purchase Direction */}
            <div className="p-4 md:p-5 rounded-2xl border border-emerald-500/50 bg-gradient-to-r from-emerald-950/40 via-slate-950/80 to-amber-950/30 shadow-xl space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-500/30 pb-3">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">🏡</span>
                  <div>
                    <h4 className="font-extrabold text-sm md:text-base text-emerald-300 uppercase tracking-wide">
                      Auspicious Plot & Land Purchase Direction (वास्तु भूमि / प्लॉट क्रय श्रेष्ठ दिशा)
                    </h4>
                    <p className="text-[11px] text-slate-300">
                      Based on Ascendant (Lagna) Bhinnashtakavarga (49 Bindus) • Trikona directional telemetry
                    </p>
                  </div>
                </div>

                <div className="px-3.5 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/50 text-right">
                  <span className="text-[9px] uppercase font-bold text-emerald-400 block tracking-wider">
                    Prime Plot Direction
                  </span>
                  <span className="text-base font-extrabold text-emerald-300 font-mono flex items-center justify-end gap-1.5">
                    <span>
                      {avResult.lagnaPlotPurchase.bestDirection} ({avResult.lagnaPlotPurchase.sanskritName.split(" ")[0]})
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded bg-emerald-500 text-slate-950 font-bold ml-1">
                      {avResult.lagnaPlotPurchase.bestBindus} Bindus
                    </span>
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-200 leading-relaxed shadow-inner">
                <span className="font-bold text-amber-300 block mb-1">
                  ⭐ Classical Parashari & Vastu Recommendation:
                </span>
                {avResult.lagnaPlotPurchase.plotPurchaseRecommendation}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {avResult.lagnaPlotPurchase.directionalRankings.map((rk) => (
                  <div
                    key={rk.direction}
                    className={`p-3 rounded-xl border text-xs flex flex-col justify-between ${
                      rk.rank === 1
                        ? "bg-emerald-950/60 border-emerald-500/70 shadow-lg ring-1 ring-emerald-500/30"
                        : rk.rank === 2
                        ? "bg-amber-950/30 border-amber-500/40"
                        : "bg-slate-900/60 border-slate-800"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-slate-100">
                          {rk.direction} ({rk.sanskritName.split(" ")[0]})
                        </span>
                        <span
                          className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase ${
                            rk.rank === 1
                              ? "bg-emerald-500 text-slate-950"
                              : rk.rank === 2
                              ? "bg-amber-500 text-slate-950"
                              : "bg-slate-800 text-slate-400"
                          }`}
                        >
                          Rank #{rk.rank} • {rk.status}
                        </span>
                      </div>

                      <div className="mt-1.5 flex items-baseline justify-between font-mono">
                        <span className="text-lg font-bold text-slate-100">{rk.bindus} Bindus</span>
                        <span className="text-[11px] text-amber-300 font-bold">{rk.percentage}%</span>
                      </div>

                      <p className="mt-1.5 text-[10.5px] text-slate-300 leading-snug">{rk.plotVerdict}</p>
                      <p className="mt-1 text-[9.5px] font-mono text-slate-400">
                        {rk.rashiNames.join(", ")} ({rk.houses.map((h) => `H${h}`).join("+")})
                      </p>
                    </div>

                    {rk.rank === 1 && rk.vastuGuidelines.length > 0 && (
                      <div className="mt-2.5 pt-2 border-t border-emerald-500/30 text-[9.5px] text-emerald-200/90 space-y-1">
                        <span className="font-bold text-emerald-400 block">Vastu Guidelines:</span>
                        <ul className="list-disc list-inside space-y-0.5">
                          {rk.vastuGuidelines.map((g, gi) => (
                            <li key={gi}>{g}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* TAB 4: DIVISIONAL VARGAS (V.P. GOEL — BVB PERSONAL D1 BASELINE)  */}
      {/* ================================================================ */}
      {hubTab === "vargas" && vargaAvReport && (() => {
        const activeVargaRep: SingleVargaAshtakavargaReport =
          vargaAvReport.allVargas[selectedGoelVarga] || vargaAvReport.priorityVargas.D9;
        const activeMdName = activeDashas.mahadasha?.dashaPlanet;
        const activeAdName = activeDashas.antardasha?.dashaPlanet;

        const deltaColor = (d: number) =>
          d > 0
            ? "text-emerald-300 bg-emerald-950/60 border-emerald-500/40"
            : d < 0
            ? "text-rose-300 bg-rose-950/60 border-rose-500/40"
            : "text-amber-300 bg-amber-950/60 border-amber-500/40";
        const fmtDelta = (d: number) => (d > 0 ? `+${d}` : `${d}`);

        const bavTierBadge = (tier: string) => {
          if (tier === "Peak Helper") return "bg-emerald-500/20 text-emerald-300 border-emerald-500/50";
          if (tier === "Above Average Helper") return "bg-sky-500/20 text-sky-300 border-sky-500/45";
          if (tier === "At / Near Average") return "bg-amber-500/15 text-amber-300 border-amber-500/40";
          if (tier === "Bindu-Shunya (0)") return "bg-rose-600/30 text-rose-200 border-rose-500 ring-1 ring-rose-500/40";
          return "bg-rose-950/60 text-rose-300 border-rose-500/40";
        };

        return (
          <div className="flex flex-col gap-5">
            {/* 1. Personal D1 Baseline Hero Banner */}
            <div className="glass-panel p-4 md:p-5 rounded-2xl border border-amber-500/35 bg-gradient-to-br from-slate-950 via-slate-900/90 to-amber-950/20 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-lg">📊</span>
                    <h3 className="text-sm md:text-base font-extrabold text-amber-300">
                      V.P. Goel Personal D1 Baseline — Ashtakavarga Projection on Divisional Charts
                    </h3>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Fixed textbook cutoffs fail because every chart starts from a unique birth baseline. We sum the 7 classical planets&apos; D1 SAV &amp; Own-BAV scores first, then project those exact D1 bindus onto any Divisional Chart (D9, D10, D60, etc.) to see whether life rises or drags relative to <strong className="text-amber-200">your D1 starting line</strong>.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2.5 shrink-0">
                  <div className="px-3.5 py-2 rounded-xl bg-amber-950/50 border border-amber-500/45 text-right">
                    <span className="text-[10px] uppercase font-bold text-amber-400 tracking-wider block">
                      D1 SAV Baseline (7 Planets)
                    </span>
                    <span className="text-xl font-black text-amber-200 font-mono">
                      {vargaAvReport.d1BaselineSav} <span className="text-xs font-normal text-slate-400">pts</span>
                    </span>
                  </div>
                  <div className="px-3.5 py-2 rounded-xl bg-cyan-950/50 border border-cyan-500/45 text-right">
                    <span className="text-[10px] uppercase font-bold text-cyan-400 tracking-wider block">
                      D1 BAV Baseline (7 Planets)
                    </span>
                    <span className="text-xl font-black text-cyan-200 font-mono">
                      {vargaAvReport.d1BaselineBav} <span className="text-xs font-normal text-slate-400">pts</span>
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-800/80 text-[10.5px]">
                <span className="text-slate-400 font-bold mr-1">D1 Breakdown ({vargaAvReport.d1LagnaSignName} Lagna):</span>
                {vargaAvReport.d1Planets.map((p) => (
                  <span
                    key={p.planet}
                    className="px-2 py-0.5 rounded-lg bg-slate-950/80 border border-slate-800 font-mono text-slate-300"
                    title={`${p.planet} in ${p.d1SignName} (H${p.d1HouseFromD1Lagna}): SAV ${p.d1SavPoints}, Own BAV ${p.d1BavPoints}`}
                  >
                    <strong className="text-slate-100">{p.planet.slice(0, 2)}</strong> {p.d1SignName.slice(0, 3)}{" "}
                    <span className="text-amber-300">{p.d1SavPoints}</span>/
                    <span className="text-cyan-300">{p.d1BavPoints}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* 2. Priority Executive Trio: D9 Prarabdha | D10 Career | D60 Supreme Karma */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {(["D9", "D10", "D60"] as const).map((pId) => {
                const rep = vargaAvReport.priorityVargas[pId];
                const isSelected = selectedGoelVarga === pId;
                const accent =
                  pId === "D9"
                    ? "border-emerald-500/45 bg-emerald-950/15"
                    : pId === "D10"
                    ? "border-amber-500/45 bg-amber-950/15"
                    : "border-purple-500/45 bg-purple-950/15";
                const titleColor =
                  pId === "D9" ? "text-emerald-300" : pId === "D10" ? "text-amber-300" : "text-purple-300";
                const icon = pId === "D9" ? "🌸" : pId === "D10" ? "💼" : "🌌";

                return (
                  <button
                    key={pId}
                    type="button"
                    onClick={() => setSelectedGoelVarga(pId)}
                    className={`text-left p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-3 ${accent} ${
                      isSelected ? "ring-2 ring-amber-400/70 shadow-xl" : "hover:border-slate-500"
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-xs font-black uppercase tracking-wider flex items-center gap-1.5 ${titleColor}`}>
                          <span>{icon}</span>
                          <span>
                            {rep.vargaId} — {rep.vargaName}
                          </span>
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">
                          {pId === "D9" ? "Primary Check" : pId === "D10" ? "Profession" : "Time-Sensitive"}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400">{rep.domainLabel}</p>

                      {/* SAV & BAV Score Pills */}
                      <div className="grid grid-cols-2 gap-2 font-mono">
                        <div className="p-2 rounded-xl bg-slate-950/80 border border-slate-800">
                          <span className="text-[9.5px] text-slate-400 uppercase font-sans block">Method 1: SAV</span>
                          <div className="flex items-baseline justify-between gap-1 mt-0.5">
                            <span className="text-base font-black text-slate-100">{rep.vargaSavTotal}</span>
                            <span className={`text-[10px] px-1.5 py-0.5 rounded border font-bold ${deltaColor(rep.savDelta)}`}>
                              {fmtDelta(rep.savDelta)} vs D1
                            </span>
                          </div>
                          <span className="text-[9.5px] text-slate-400 font-sans block mt-0.5">{rep.savTier}</span>
                        </div>

                        <div className="p-2 rounded-xl bg-slate-950/80 border border-slate-800">
                          <span className="text-[9.5px] text-slate-400 uppercase font-sans block">Method 2: BAV</span>
                          <div className="flex items-baseline justify-between gap-1 mt-0.5">
                            <span className="text-base font-black text-slate-100">{rep.vargaBavTotal}</span>
                            <span className={`text-[10px] px-1.5 py-0.5 rounded border font-bold ${deltaColor(rep.bavDelta)}`}>
                              {fmtDelta(rep.bavDelta)} vs D1
                            </span>
                          </div>
                          <span className="text-[9.5px] text-slate-400 font-sans block mt-0.5">{rep.bavTier}</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1.5 pt-2 border-t border-slate-800/80 text-[10.5px]">
                      <div className="flex flex-wrap items-center gap-1">
                        <span className="text-slate-400 font-bold">Dasha Helpers (&gt;Avg):</span>
                        {rep.dashaHelpers.length > 0 ? (
                          rep.dashaHelpers.map((h) => (
                            <span
                              key={h}
                              className="px-1.5 py-0.5 rounded bg-emerald-950/70 text-emerald-300 border border-emerald-500/40 font-mono text-[10px] font-bold"
                            >
                              {h}
                            </span>
                          ))
                        ) : (
                          <span className="text-slate-500">None above avg</span>
                        )}
                      </div>

                      {pId === "D9" && (
                        <p className="text-[10px] text-emerald-200/90 leading-snug">
                          <strong>Prarabdha Rule:</strong> Measures overall life rise above D1 — not a marriage-denial check.
                        </p>
                      )}
                      {pId === "D10" && rep.careerDirection && (
                        <p className="text-[10px] text-amber-200/90 leading-snug line-clamp-2">
                          {rep.careerDirection.summary}
                        </p>
                      )}
                      {pId === "D60" && rep.birthTimeGuard && (
                        <p
                          className={`text-[10px] leading-snug px-2 py-1 rounded border ${
                            rep.birthTimeGuard.boundaryVulnerabilityIndex === "CRITICAL_SENSITIVE"
                              ? "bg-rose-950/50 border-rose-500/50 text-rose-200"
                              : "bg-purple-950/40 border-purple-500/40 text-purple-200"
                          }`}
                        >
                          ⏱️ <strong>{rep.birthTimeGuard.boundaryVulnerabilityIndex}:</strong> ~{rep.birthTimeGuard.timeSpanMinutesTotal}m/sign — verify exact birth time.
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* 3. Interactive Varga Deep-Dive Selector + 3-Method Scorecard */}
            <div className="glass-panel p-4 md:p-5 rounded-2xl border border-slate-800 bg-slate-950/90 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
                <div>
                  <h4 className="text-sm font-extrabold text-slate-100 flex items-center gap-2">
                    <span>🔍</span>
                    <span>
                      {activeVargaRep.vargaId} ({activeVargaRep.vargaName}) — Complete 3-Method Breakdown
                    </span>
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {activeVargaRep.domainLabel} • Varga Lagna:{" "}
                    <strong className="text-emerald-300">{activeVargaRep.vargaLagnaSignName}</strong> (D1-Aligned Fixed Zodiac Reference:{" "}
                    <strong className="text-amber-300">{activeVargaRep.d1LagnaSignName}</strong> in H1)
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {ALL_VARGA_IDS.map((vId) => {
                    const vr = vargaAvReport.allVargas[vId];
                    const dotColor =
                      vId === "D1"
                        ? "bg-amber-400"
                        : vr.savDelta > 0
                        ? "bg-emerald-400"
                        : vr.savDelta < 0
                        ? "bg-rose-400"
                        : "bg-slate-400";
                    return (
                      <button
                        key={vId}
                        type="button"
                        onClick={() => setSelectedGoelVarga(vId)}
                        className={`px-2 py-1 rounded-lg text-[11px] font-mono font-bold transition-all cursor-pointer border flex items-center gap-1 ${
                          selectedGoelVarga === vId
                            ? "bg-amber-500 text-slate-950 border-amber-300 shadow"
                            : "bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-600"
                        }`}
                        title={`${vId} (${vr.vargaName}): SAV ${vr.vargaSavTotal} (${fmtDelta(vr.savDelta)}), BAV ${vr.vargaBavTotal} (${fmtDelta(vr.bavDelta)})`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${selectedGoelVarga === vId ? "bg-slate-950" : dotColor}`} />
                        <span>{vId}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Synthesized Verdict + What Happens If More vs If Less */}
              <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3 text-xs text-slate-200">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="leading-relaxed flex-1">{activeVargaRep.combinedVerdict}</p>
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border shrink-0 ${
                      activeVargaRep.outcomeGuide.activeDirection === "more"
                        ? "bg-emerald-950/70 text-emerald-300 border-emerald-500/45"
                        : activeVargaRep.outcomeGuide.activeDirection === "less"
                        ? "bg-rose-950/70 text-rose-300 border-rose-500/45"
                        : "bg-amber-950/70 text-amber-300 border-amber-500/45"
                    }`}
                  >
                    {activeVargaRep.outcomeGuide.activeDirectionLabel}
                  </span>
                </div>

                {/* Always-visible What Happens If More vs If Less for Selected Varga */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px]">
                  <div
                    className={`p-3 rounded-xl border space-y-1 ${
                      activeVargaRep.outcomeGuide.activeDirection === "more"
                        ? "bg-emerald-950/35 border-emerald-400/70 ring-1 ring-emerald-500/35"
                        : "bg-emerald-950/15 border-emerald-500/30"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-emerald-300">
                        📈 What Happens If More ({activeVargaRep.vargaId === "D1" ? "Higher Baseline" : `> D1 Baseline ${activeVargaRep.d1BaselineSav}`})
                      </span>
                      {activeVargaRep.outcomeGuide.activeDirection === "more" && (
                        <span className="text-[9.5px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-500 text-slate-950">
                          ✓ YOUR CHART
                        </span>
                      )}
                    </div>
                    <p className="text-slate-200 leading-snug">{activeVargaRep.outcomeGuide.ifMore}</p>
                  </div>

                  <div
                    className={`p-3 rounded-xl border space-y-1 ${
                      activeVargaRep.outcomeGuide.activeDirection === "less"
                        ? "bg-rose-950/35 border-rose-400/70 ring-1 ring-rose-500/35"
                        : "bg-rose-950/15 border-rose-500/30"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-rose-300">
                        📉 What Happens If Less ({activeVargaRep.vargaId === "D1" ? "Leaner Baseline" : `< D1 Baseline ${activeVargaRep.d1BaselineSav}`})
                      </span>
                      {activeVargaRep.outcomeGuide.activeDirection === "less" && (
                        <span className="text-[9.5px] font-extrabold px-2 py-0.5 rounded-full bg-rose-500 text-white">
                          ✓ YOUR CHART
                        </span>
                      )}
                    </div>
                    <p className="text-slate-200 leading-snug">{activeVargaRep.outcomeGuide.ifLess}</p>
                  </div>
                </div>

                {activeVargaRep.prarabdhaNote && (
                  <p className="text-[11px] text-emerald-300 bg-emerald-950/30 border border-emerald-500/35 px-3 py-2 rounded-lg">
                    🌸 {activeVargaRep.prarabdhaNote}
                  </p>
                )}
                {activeVargaRep.birthTimeGuard && (
                  <p
                    className={`text-[11px] px-3 py-2 rounded-lg border ${
                      activeVargaRep.birthTimeGuard.boundaryVulnerabilityIndex === "CRITICAL_SENSITIVE"
                        ? "text-rose-200 bg-rose-950/35 border-rose-500/45"
                        : "text-cyan-200 bg-cyan-950/25 border-cyan-500/35"
                    }`}
                  >
                    ⏱️ <strong>Birth-Time Stability ({activeVargaRep.birthTimeGuard.boundaryVulnerabilityIndex}):</strong>{" "}
                    {activeVargaRep.birthTimeGuard.reliabilityNote}
                  </p>
                )}
                {activeVargaRep.horaCaveat && (
                  <p className="text-[11px] text-amber-200 bg-amber-950/35 border border-amber-500/40 px-3 py-2 rounded-lg">
                    ℹ️ {activeVargaRep.horaCaveat}
                  </p>
                )}
              </div>

              {/* D10 Career Direction Cards */}
              {activeVargaRep.careerDirection && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px]">
                  <div className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-500/35 space-y-1.5">
                    <div className="font-bold text-emerald-300">💼 Strong D10 Career Drivers (Above BAV Avg)</div>
                    {activeVargaRep.careerDirection.strongDrivers.length > 0 ? (
                      <ul className="space-y-1 text-slate-300">
                        {activeVargaRep.careerDirection.strongDrivers.map((d) => (
                          <li key={d.planet}>
                            <strong className="text-emerald-200">
                              {d.planet} ({d.bav} pts vs {d.avg.toFixed(2)} avg):
                            </strong>{" "}
                            {d.domains}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-slate-400">No planet exceeds its mathematical BAV average in D10.</p>
                    )}
                  </div>

                  <div className="p-3 rounded-xl bg-rose-950/20 border border-rose-500/35 space-y-1.5">
                    <div className="font-bold text-rose-300">⚠️ D10 Friction / Delay Planets (Below Avg)</div>
                    {activeVargaRep.careerDirection.cautionPlanets.length > 0 ? (
                      <ul className="space-y-1 text-slate-300">
                        {activeVargaRep.careerDirection.cautionPlanets.map((c) => (
                          <li key={c.planet}>
                            <strong className="text-rose-200">
                              {c.planet} ({c.bav} pts vs {c.avg.toFixed(2)} avg):
                            </strong>{" "}
                            {c.caution}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-slate-400">No classical planet falls below average in D10 — smooth career base.</p>
                    )}
                  </div>
                </div>
              )}

              {/* Method 3: 7-Planet BAV Average Dasha Filter Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-900/80 text-[10.5px] uppercase text-slate-400">
                      <th className="p-2.5">Planet</th>
                      <th className="p-2.5">D1 Sign (SAV / BAV)</th>
                      <th className="p-2.5">{activeVargaRep.vargaId} Sign (D1-Aligned H#)</th>
                      <th className="p-2.5 text-center font-mono">Varga SAV</th>
                      <th className="p-2.5 text-center font-mono">Varga BAV</th>
                      <th className="p-2.5 text-center font-mono">Math Avg (Helper ≥)</th>
                      <th className="p-2.5">Method 3 Dasha Filter Role</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {activeVargaRep.planets.map((p) => {
                      const isMd = activeMdName === p.planet;
                      const isAd = activeAdName === p.planet;
                      return (
                        <tr
                          key={p.planet}
                          className={`hover:bg-slate-900/60 ${
                            isMd ? "bg-amber-950/20" : isAd ? "bg-cyan-950/15" : ""
                          }`}
                        >
                          <td className="p-2.5 font-bold text-slate-100 whitespace-nowrap">
                            <div className="flex items-center gap-1.5">
                              <span>{p.planet}</span>
                              {p.isVargottama && (
                                <span
                                  className="text-[9px] px-1.5 py-0.2 rounded bg-cyan-950/80 text-cyan-300 border border-cyan-500/40 font-mono"
                                  title="Same sign in D1 and this Varga"
                                >
                                  ★ Vargottama
                                </span>
                              )}
                              {isMd && (
                                <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-500 text-slate-950 font-black">
                                  MD
                                </span>
                              )}
                              {isAd && (
                                <span className="text-[9px] px-1.5 py-0.2 rounded bg-cyan-500 text-slate-950 font-black">
                                  AD
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="p-2.5 font-mono text-slate-400 whitespace-nowrap">
                            {p.d1SignName} (H{p.d1HouseFromD1Lagna}) •{" "}
                            <span className="text-slate-300">{p.d1SavPoints}</span> /{" "}
                            <span className="text-slate-300">{p.d1BavPoints}</span>
                          </td>
                          <td className="p-2.5 font-mono text-slate-200 whitespace-nowrap">
                            {p.vargaSignName}{" "}
                            <span className="text-[10px] text-amber-300/90">(D1-H{p.vargaHouseFromD1Lagna})</span>
                          </td>
                          <td className="p-2.5 text-center font-mono whitespace-nowrap">
                            <span className="font-bold text-slate-100">{p.vargaSavPoints}</span>{" "}
                            <span
                              className={`text-[10px] ${
                                p.savDelta > 0
                                  ? "text-emerald-400"
                                  : p.savDelta < 0
                                  ? "text-rose-400"
                                  : "text-slate-500"
                              }`}
                            >
                              ({fmtDelta(p.savDelta)})
                            </span>
                          </td>
                          <td className="p-2.5 text-center font-mono whitespace-nowrap">
                            <span
                              className={`font-black text-sm ${
                                p.isAboveAverage
                                  ? "text-emerald-300"
                                  : p.vargaBavPoints === 0
                                  ? "text-rose-300"
                                  : "text-slate-200"
                              }`}
                            >
                              {p.vargaBavPoints}
                            </span>{" "}
                            <span
                              className={`text-[10px] ${
                                p.bavDelta > 0
                                  ? "text-emerald-400"
                                  : p.bavDelta < 0
                                  ? "text-rose-400"
                                  : "text-slate-500"
                              }`}
                            >
                              ({fmtDelta(p.bavDelta)})
                            </span>
                          </td>
                          <td className="p-2.5 text-center font-mono text-slate-300 whitespace-nowrap">
                            {p.exactMathAvg.toFixed(2)}{" "}
                            <span className="text-[10px] text-slate-400">(≥{p.helperMinBindus})</span>
                          </td>
                          <td className="p-2.5">
                            <span
                              className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border ${bavTierBadge(
                                p.bavTier
                              )}`}
                            >
                              {p.bavTier}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                    <tr className="bg-slate-900/95 border-t-2 border-amber-500/40 font-mono font-extrabold">
                      <td className="p-2.5 text-amber-300" colSpan={3}>
                        {activeVargaRep.vargaId} 7-Planet Totals vs. D1 Baseline ({activeVargaRep.d1BaselineSav} SAV / {activeVargaRep.d1BaselineBav} BAV)
                      </td>
                      <td className="p-2.5 text-center">
                        <span className="text-amber-200">{activeVargaRep.vargaSavTotal}</span>{" "}
                        <span className={`text-[10px] px-1.5 py-0.5 rounded border ${deltaColor(activeVargaRep.savDelta)}`}>
                          {fmtDelta(activeVargaRep.savDelta)}
                        </span>
                      </td>
                      <td className="p-2.5 text-center">
                        <span className="text-cyan-200">{activeVargaRep.vargaBavTotal}</span>{" "}
                        <span className={`text-[10px] px-1.5 py-0.5 rounded border ${deltaColor(activeVargaRep.bavDelta)}`}>
                          {fmtDelta(activeVargaRep.bavDelta)}
                        </span>
                      </td>
                      <td className="p-2.5 text-center text-emerald-300">
                        {activeVargaRep.helperCount} / 7 Helpers
                      </td>
                      <td className="p-2.5 font-sans text-[11px] text-slate-200">
                        {activeVargaRep.savTier} • {activeVargaRep.bavTier}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* 4. Complete All 16 Shodashavarga Charts Dashboard (D1–D60 + What Happens If More vs Less) */}
            <div className="glass-panel p-4 md:p-5 rounded-2xl border border-slate-800 bg-slate-950/85 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
                <div>
                  <h4 className="text-sm font-extrabold text-slate-100">
                    📚 All 16 Shodashavarga Charts (D1–D60) — Personal Baseline Scores &amp; What Happens If More vs. Less
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Strongest uplift:{" "}
                    <strong className="text-emerald-300">
                      {vargaAvReport.strongestUpliftVarga.vargaId} ({fmtDelta(vargaAvReport.strongestUpliftVarga.savDelta)} SAV,{" "}
                      {fmtDelta(vargaAvReport.strongestUpliftVarga.bavDelta)} BAV)
                    </strong>{" "}
                    • Deepest dip:{" "}
                    <strong className="text-rose-300">
                      {vargaAvReport.lowestDipVarga.vargaId} ({fmtDelta(vargaAvReport.lowestDipVarga.savDelta)} SAV,{" "}
                      {fmtDelta(vargaAvReport.lowestDipVarga.bavDelta)} BAV)
                    </strong>
                    . Click any chart to open its 7-planet breakdown above.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-mono text-slate-400 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800">
                    D1 Baseline: {vargaAvReport.d1BaselineSav} SAV • {vargaAvReport.d1BaselineBav} BAV
                  </span>
                  <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setGoelAll16Layout("cards")}
                      className={`px-2.5 py-1 rounded font-bold cursor-pointer ${
                        goelAll16Layout === "cards"
                          ? "bg-amber-500 text-slate-950"
                          : "text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      16 Cards
                    </button>
                    <button
                      type="button"
                      onClick={() => setGoelAll16Layout("table")}
                      className={`px-2.5 py-1 rounded font-bold cursor-pointer ${
                        goelAll16Layout === "table"
                          ? "bg-amber-500 text-slate-950"
                          : "text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      16-Row Table
                    </button>
                  </div>
                </div>
              </div>

              {goelAll16Layout === "cards" ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
                  {vargaAvReport.allVargasList.map((rep) => {
                    const isCardSel = selectedGoelVarga === rep.vargaId;
                    const dir = rep.outcomeGuide.activeDirection;
                    const cardBorder =
                      rep.vargaId === "D1"
                        ? "border-amber-500/45 bg-amber-950/15"
                        : dir === "more"
                        ? "border-emerald-500/40 bg-emerald-950/10"
                        : dir === "less"
                        ? "border-rose-500/40 bg-rose-950/10"
                        : "border-slate-700 bg-slate-900/60";

                    return (
                      <div
                        key={rep.vargaId}
                        onClick={() => setSelectedGoelVarga(rep.vargaId)}
                        className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-2.5 ${cardBorder} ${
                          isCardSel ? "ring-2 ring-amber-400/75 shadow-lg" : "hover:border-slate-500"
                        }`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-start justify-between gap-2 border-b border-slate-800/80 pb-2">
                            <div>
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="text-xs font-mono font-black px-1.5 py-0.5 rounded bg-slate-950 text-amber-300 border border-slate-800">
                                  {rep.vargaId}
                                </span>
                                <span className="text-xs font-extrabold text-slate-100">{rep.vargaName}</span>
                              </div>
                              <p className="text-[10.5px] text-slate-400 mt-0.5">{rep.domainLabel}</p>
                            </div>
                            <span
                              className={`text-[9.5px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${
                                rep.vargaId === "D1"
                                  ? "bg-amber-950/70 text-amber-300 border-amber-500/45"
                                  : dir === "more"
                                  ? "bg-emerald-950/70 text-emerald-300 border-emerald-500/45"
                                  : dir === "less"
                                  ? "bg-rose-950/70 text-rose-300 border-rose-500/45"
                                  : "bg-slate-900 text-amber-300 border-slate-700"
                              }`}
                            >
                              {rep.vargaId === "D1"
                                ? "Baseline"
                                : dir === "more"
                                ? "▲ Higher"
                                : dir === "less"
                                ? "▼ Lower"
                                : "● Parity"}
                            </span>
                          </div>

                          {/* SAV & BAV Mini Scoreboard */}
                          <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
                            <div className="p-2 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between gap-1">
                              <span className="text-[9.5px] font-sans text-slate-400">SAV</span>
                              <div className="flex items-center gap-1">
                                <strong className="text-slate-100">{rep.vargaSavTotal}</strong>
                                {rep.vargaId !== "D1" && (
                                  <span className={`text-[9.5px] px-1 rounded border font-bold ${deltaColor(rep.savDelta)}`}>
                                    {fmtDelta(rep.savDelta)}
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="p-2 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between gap-1">
                              <span className="text-[9.5px] font-sans text-slate-400">BAV</span>
                              <div className="flex items-center gap-1">
                                <strong className="text-slate-100">{rep.vargaBavTotal}</strong>
                                {rep.vargaId !== "D1" && (
                                  <span className={`text-[9.5px] px-1 rounded border font-bold ${deltaColor(rep.bavDelta)}`}>
                                    {fmtDelta(rep.bavDelta)}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="text-[10px] text-slate-400">
                            <strong className="text-emerald-300">Helpers (&gt;Avg):</strong>{" "}
                            <span className="font-mono text-slate-200">
                              {rep.dashaHelpers.length > 0 ? rep.dashaHelpers.join(", ") : "None"}
                            </span>
                          </div>
                        </div>

                        {/* Inline What Happens If More vs What Happens If Less */}
                        <div className="space-y-1.5 pt-2 border-t border-slate-800/80 text-[10px] leading-snug">
                          <div
                            className={`p-2 rounded-lg border ${
                              dir === "more"
                                ? "bg-emerald-950/40 border-emerald-500/50 text-emerald-100"
                                : "bg-slate-950/60 border-slate-800/80 text-slate-300"
                            }`}
                          >
                            <span className="font-bold text-emerald-300">
                              📈 If More{dir === "more" ? " (✓ Yours)" : ""}:
                            </span>{" "}
                            {rep.outcomeGuide.ifMore}
                          </div>
                          <div
                            className={`p-2 rounded-lg border ${
                              dir === "less"
                                ? "bg-rose-950/40 border-rose-500/50 text-rose-100"
                                : "bg-slate-950/60 border-slate-800/80 text-slate-300"
                            }`}
                          >
                            <span className="font-bold text-rose-300">
                              📉 If Less{dir === "less" ? " (✓ Yours)" : ""}:
                            </span>{" "}
                            {rep.outcomeGuide.ifLess}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 bg-slate-900/70 text-[10.5px] uppercase text-slate-400">
                        <th className="p-2.5">Varga</th>
                        <th className="p-2.5">Life Domain</th>
                        <th className="p-2.5 text-center font-mono">SAV (Δ vs D1)</th>
                        <th className="p-2.5 text-center font-mono">BAV (Δ vs D1)</th>
                        <th className="p-2.5">Dasha Helpers (&gt;Avg)</th>
                        <th className="p-2.5">What Happens (If More vs. If Less)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {vargaAvReport.allVargasList.map((rep) => {
                        const isRowSel = selectedGoelVarga === rep.vargaId;
                        const dir = rep.outcomeGuide.activeDirection;
                        return (
                          <tr
                            key={rep.vargaId}
                            onClick={() => setSelectedGoelVarga(rep.vargaId)}
                            className={`cursor-pointer transition-colors ${
                              isRowSel ? "bg-amber-500/15" : "hover:bg-slate-900/70"
                            }`}
                          >
                            <td className="p-2.5 font-mono font-extrabold text-amber-300 whitespace-nowrap align-top">
                              {rep.vargaId}
                            </td>
                            <td className="p-2.5 text-slate-200 align-top whitespace-nowrap">
                              <div className="font-bold">{rep.vargaName}</div>
                              <div className="text-[10px] text-slate-400">{rep.domainLabel}</div>
                            </td>
                            <td className="p-2.5 text-center font-mono whitespace-nowrap align-top">
                              <span className="font-bold text-slate-100">{rep.vargaSavTotal}</span>{" "}
                              {rep.vargaId !== "D1" && (
                                <span className={`text-[10px] px-1.5 py-0.5 rounded border ${deltaColor(rep.savDelta)}`}>
                                  {fmtDelta(rep.savDelta)}
                                </span>
                              )}
                            </td>
                            <td className="p-2.5 text-center font-mono whitespace-nowrap align-top">
                              <span className="font-bold text-slate-100">{rep.vargaBavTotal}</span>{" "}
                              {rep.vargaId !== "D1" && (
                                <span className={`text-[10px] px-1.5 py-0.5 rounded border ${deltaColor(rep.bavDelta)}`}>
                                  {fmtDelta(rep.bavDelta)}
                                </span>
                              )}
                            </td>
                            <td className="p-2.5 text-[11px] text-emerald-300 font-mono align-top">
                              {rep.dashaHelpers.length > 0 ? rep.dashaHelpers.join(", ") : "—"}
                            </td>
                            <td className="p-2.5 text-[10.5px] space-y-1 max-w-md align-top">
                              <div className={dir === "more" ? "text-emerald-200 font-semibold" : "text-slate-400"}>
                                <strong className="text-emerald-300">📈 More{dir === "more" ? " (✓)" : ""}:</strong>{" "}
                                {rep.outcomeGuide.ifMore}
                              </div>
                              <div className={dir === "less" ? "text-rose-200 font-semibold" : "text-slate-400"}>
                                <strong className="text-rose-300">📉 Less{dir === "less" ? " (✓)" : ""}:</strong>{" "}
                                {rep.outcomeGuide.ifLess}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        );
      })()}
    </div>
  );
}
