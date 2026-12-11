"use client";

import React, { useState, useMemo } from "react";
import { useAstroStore } from "../store/useAstroStore";
import { evaluatePatelAshtakavarga } from "../engine/patelAshtakavarga";
import { evaluateShodhyaPindaNakshatraTriggers } from "../engine/ashtakavargaSecrets";
import { calculateVedicEphemeris } from "../engine/ephemeris";
import { PatelAshtakavargaAnalysis } from "../engine/types";

export default function PatelAshtakavargaDeck() {
  const { ephemeris, location, ayanamsha, houseSystem, nodeType } = useAstroStore();
  const [activeTab, setActiveTab] = useState<"pindas" | "shodhana" | "kakshyas" | "mod27">("pindas");
  const [selectedPlanet, setSelectedPlanet] = useState<string>("Sun");
  const [kakshyaPlanet, setKakshyaPlanet] = useState<string>("Moon");
  const [liveDate] = useState<Date>(() => new Date());

  const transitEphemeris = useMemo(() => {
    return calculateVedicEphemeris(liveDate, location, ayanamsha, houseSystem, nodeType);
  }, [liveDate, location, ayanamsha, houseSystem, nodeType]);

  const patelReport: PatelAshtakavargaAnalysis = useMemo(
    () => evaluatePatelAshtakavarga(ephemeris, transitEphemeris),
    [ephemeris, transitEphemeris]
  );

  const shodhyaTriggers = useMemo(
    () => evaluateShodhyaPindaNakshatraTriggers(ephemeris, transitEphemeris, undefined, patelReport),
    [ephemeris, transitEphemeris, patelReport]
  );

  const activeKakshyaDetail = patelReport.planetKakshyas?.[kakshyaPlanet];
  const activeKakshyaList = activeKakshyaDetail?.kakshyas || patelReport.kakshyas;

  const selectedReport = useMemo(() => {
    return patelReport.shodhyaPindas.find((p) => p.planetName === selectedPlanet) || patelReport.shodhyaPindas[0];
  }, [patelReport.shodhyaPindas, selectedPlanet]);

  return (
    <div className="glass-panel p-6 rounded-2xl border border-slate-800 shadow-2xl flex flex-col gap-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-2xl">📐</span>
            <h2 className="text-lg font-bold text-slate-100">
              C.S. Patel & Aiyar Ashtakavarga Shodhana Suite (1957)
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Complete Trikona & Ekadhipatya Reductions, Precision Shodhya Pinda (Rashi/Graha Gunakaras) & 8 Kakshyas Radar.
          </p>
        </div>

        {/* Hero Badges */}
        <div className="flex flex-wrap gap-2 justify-start sm:justify-end">
          <div className="bg-gradient-to-r from-emerald-950/50 to-slate-900 px-3 py-1.5 rounded-xl border border-emerald-500/40 text-center">
            <div className="text-[9px] text-emerald-400 uppercase tracking-wider font-bold">Total Shodhya Pinda</div>
            <div className="text-xs font-black text-slate-100 flex items-center gap-1 justify-center">
              <span>💎</span>
              <span>{patelReport.sarvashtakaShodhyaPindaTotal} Points</span>
            </div>
          </div>
          <div className="bg-gradient-to-r from-amber-950/50 to-slate-900 px-3 py-1.5 rounded-xl border border-amber-500/40 text-center">
            <div className="text-[9px] text-amber-400 uppercase tracking-wider font-bold">Top Karmic Planet</div>
            <div className="text-xs font-black text-slate-100 flex items-center gap-1 justify-center">
              <span>👑</span>
              <span>{patelReport.vitalPlanetaryPindas[0]?.planet}</span>
            </div>
          </div>
          <div className="bg-gradient-to-r from-cyan-950/50 to-slate-900 px-3 py-1.5 rounded-xl border border-cyan-500/40 text-center">
            <div className="text-[9px] text-cyan-400 uppercase tracking-wider font-bold">Active Kakshya</div>
            <div className="text-xs font-black text-slate-100 flex items-center gap-1 justify-center">
              <span>🎯</span>
              <span>{patelReport.kakshyas.find((k) => k.currentTransitingPlanets.length > 0)?.governingLord || "Moon"}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab("pindas")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeTab === "pindas"
              ? "bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20"
              : "bg-slate-900/80 text-slate-400 hover:text-slate-200 hover:bg-slate-800"
          }`}
        >
          <span>💎</span>
          <span>Shodhya Pinda Leaderboard</span>
        </button>

        <button
          onClick={() => setActiveTab("shodhana")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeTab === "shodhana"
              ? "bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20"
              : "bg-slate-900/80 text-slate-400 hover:text-slate-200 hover:bg-slate-800"
          }`}
        >
          <span>📐</span>
          <span>Trikona & Ekadhipatya Shodhana</span>
        </button>

        <button
          onClick={() => setActiveTab("kakshyas")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeTab === "kakshyas"
              ? "bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/20"
              : "bg-slate-900/80 text-slate-400 hover:text-slate-200 hover:bg-slate-800"
          }`}
        >
          <span>🎯</span>
          <span>8 Kakshyas Micro-Transit Radar</span>
        </button>

        <button
          onClick={() => setActiveTab("mod27")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeTab === "mod27"
              ? "bg-purple-500 text-white shadow-lg shadow-purple-500/25"
              : "bg-slate-900/80 text-slate-400 hover:text-slate-200 hover:bg-slate-800"
          }`}
        >
          <span>✨</span>
          <span>Shodhya Pinda Mod-27 Nakshatra Triggers</span>
        </button>
      </div>

      {/* TAB 1: SHODHYA PINDA LEADERBOARD */}
      {activeTab === "pindas" && (
        <div className="flex flex-col gap-6">
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 text-xs text-slate-300 flex items-center gap-3">
            <span className="text-xl">💎</span>
            <div>
              <span className="font-bold text-emerald-400">Classical Shodhya Pinda (Rashi Pinda + Graha Pinda):</span> The concentrated essence of karmic yield remaining after complete Trikona and Ekadhipatya reductions.
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {patelReport.shodhyaPindas.map((p) => (
              <div
                key={p.planetName}
                className="bg-slate-900/60 border border-slate-800 p-5 rounded-2xl flex flex-col gap-3 hover:border-emerald-500/40 transition-colors"
              >
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <h3 className="text-sm font-bold text-slate-100">{p.planetName}</h3>
                  <span className="text-xs font-mono font-black text-emerald-400 bg-emerald-950/60 px-2.5 py-0.5 rounded-lg border border-emerald-500/30">
                    {p.shodhyaPinda} Pinda
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800 text-center">
                    <span className="text-[10px] text-slate-400 uppercase block">Rashi Pinda</span>
                    <span className="font-bold text-slate-200">{p.rashiPinda}</span>
                  </div>
                  <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800 text-center">
                    <span className="text-[10px] text-slate-400 uppercase block">Graha Pinda</span>
                    <span className="font-bold text-slate-200">{p.grahaPinda}</span>
                  </div>
                </div>

                <p className="text-[11px] text-slate-400 mt-1">
                  ⏳ <strong>Ayurdaya Yield:</strong> ~{p.longevityAyurContributionYears} Longevity Units
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: TRIKONA & EKADHIPATYA SHODHANA */}
      {activeTab === "shodhana" && (
        <div className="flex flex-col gap-6">
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 text-xs text-slate-300 flex items-center gap-3">
            <span className="text-xl">📐</span>
            <div>
              <span className="font-bold text-amber-400">Step-by-Step Reduction Matrix:</span> Select any planet to inspect its raw BAV bindus, post-Trikona Shodhana values, and final post-Ekadhipatya Shodhana bindus.
            </div>
          </div>

          {/* Planet Selector */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            {patelReport.shodhyaPindas.map((p) => (
              <button
                key={p.planetName}
                onClick={() => setSelectedPlanet(p.planetName)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  selectedPlanet === p.planetName
                    ? "bg-amber-500 text-slate-950 font-black shadow"
                    : "bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800"
                }`}
              >
                {p.planetName}
              </button>
            ))}
          </div>

          {/* Shodhana Comparison Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/60">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/80 text-slate-400 text-[11px] uppercase tracking-wider">
                  <th className="p-3">Reduction Stage</th>
                  {["Ari", "Tau", "Gem", "Can", "Leo", "Vir", "Lib", "Sco", "Sag", "Cap", "Aqu", "Pis"].map((s) => (
                    <th key={s} className="p-3 text-center">{s}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-200 font-mono">
                <tr>
                  <td className="p-3 font-semibold text-slate-400 font-sans">1. Raw BAV Bindus</td>
                  {selectedReport.rawBindus.map((b, i) => (
                    <td key={i} className="p-3 text-center text-slate-300">{b}</td>
                  ))}
                </tr>
                <tr className="bg-amber-950/10">
                  <td className="p-3 font-semibold text-amber-400 font-sans">2. Trikona Reduced</td>
                  {selectedReport.trikonaReducedBindus.map((b, i) => (
                    <td key={i} className="p-3 text-center text-amber-300 font-bold">{b}</td>
                  ))}
                </tr>
                <tr className="bg-emerald-950/20">
                  <td className="p-3 font-semibold text-emerald-400 font-sans">3. Ekadhipatya Final</td>
                  {selectedReport.ekadhipatyaReducedBindus.map((b, i) => (
                    <td key={i} className="p-3 text-center text-emerald-300 font-black">{b}</td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: 8 KAKSHYAS MICRO-TRANSIT RADAR */}
      {activeTab === "kakshyas" && (
        <div className="flex flex-col gap-6">
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 text-xs text-slate-300 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="text-xl">🎯</span>
              <div>
                <span className="font-bold text-cyan-400">
                  Live Transit 8-Kakshya Radar (3°45&apos; Sub-Zones):
                </span>{" "}
                Inspecting live transiting <strong>{kakshyaPlanet}</strong>
                {activeKakshyaDetail
                  ? ` in ${activeKakshyaDetail.signName} (${activeKakshyaDetail.degreeInSign.toFixed(2)}°) → Active Kakshya #${activeKakshyaDetail.activeKakshyaNumber} (${activeKakshyaDetail.activeKakshyaLord}, ${activeKakshyaDetail.activeHasBeneficBindu ? "Bindu Present ✓" : "No Bindu ✕"})`
                  : ""}
                .
              </div>
            </div>
          </div>

          {/* 7-Planet Live Transit Selector */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {["Moon", "Saturn", "Jupiter", "Mars", "Sun", "Venus", "Mercury"].map((pName) => (
              <button
                key={pName}
                type="button"
                onClick={() => setKakshyaPlanet(pName)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  kakshyaPlanet === pName
                    ? "bg-cyan-500 text-slate-950 font-black shadow"
                    : "bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800"
                }`}
              >
                {pName}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            {activeKakshyaList.map((k) => (
              <div
                key={k.kakshyaNumber}
                className={`p-4 rounded-xl border flex flex-col gap-2 transition-all ${
                  k.transitActivationStatus.startsWith("🔥")
                    ? "bg-cyan-950/40 border-cyan-500/60 shadow-lg shadow-cyan-950/30"
                    : k.hasBeneficBindu
                    ? "bg-emerald-950/15 border-emerald-500/30"
                    : "bg-slate-900/60 border-slate-800"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-cyan-400">Kakshya #{k.kakshyaNumber}</span>
                  <span className="text-[10px] text-slate-400 font-mono">{k.degreeSpan}</span>
                </div>

                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-100">{k.governingLord}</h3>
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.5 rounded border font-bold ${
                      k.hasBeneficBindu
                        ? "bg-emerald-950/60 text-emerald-300 border-emerald-500/40"
                        : "bg-slate-950 text-slate-500 border-slate-800"
                    }`}
                  >
                    {k.hasBeneficBindu ? "Bindu 1" : "Bindu 0"}
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  {k.transitActivationStatus}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: SHODHYA PINDA MOD-27 SENSITIVE NAKSHATRA TRIGGERS (MANOJ KAUSHIK BVB RULE) */}
      {activeTab === "mod27" && (
        <div className="flex flex-col gap-5">
          <div className="bg-slate-900/80 border border-purple-500/35 rounded-xl p-4 text-xs text-slate-300 flex items-start gap-3">
            <span className="text-xl">✨</span>
            <div>
              <span className="font-bold text-purple-300">
                Shodhya Pinda × Reduced House Bindus (mod 27 from Ashwini):
              </span>{" "}
              Multiply a planet&apos;s Shodhya Pinda by its post-Ekadhipatya reduced points in a key house (e.g., 9th from Sun for father, 4th from Moon for mother, 5th from Jupiter for children) and divide by 27. Counting the remainder from Ashwini pinpoints a sensitive Nakshatra and its trines (+9, +18) activated by slow Saturn/Jupiter transits.
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {shodhyaTriggers.map((tr) => (
              <div
                key={tr.planetId}
                className={`p-4 rounded-2xl border space-y-2.5 text-xs ${
                  tr.isTriggeredNow
                    ? "bg-amber-950/35 border-amber-500/60 ring-1 ring-amber-500/35"
                    : "bg-slate-900/70 border-slate-800"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-extrabold text-slate-100 flex items-center gap-1.5">
                    <span>{tr.planetSymbol}</span>
                    <span>{tr.planetId} — {tr.lifeDomain}</span>
                  </div>
                  {tr.isTriggeredNow ? (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 font-black">
                      🔥 ACTIVE SLOW TRANSIT HIT
                    </span>
                  ) : (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-950 text-slate-400 border border-slate-800">
                      Pinda: {tr.shodhyaPinda}
                    </span>
                  )}
                </div>

                <div className="p-2 rounded-lg bg-slate-950/80 border border-slate-800 font-mono text-[10.5px] text-purple-200">
                  {tr.formulaText}
                </div>

                {tr.trinalNakshatras.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5 font-mono text-[10px]">
                    {tr.trinalNakshatras.map((tn) => (
                      <span
                        key={tn.number}
                        className={`px-2 py-0.5 rounded-lg border ${
                          tn.role === "Primary (1st)"
                            ? "bg-purple-950/60 text-purple-200 border-purple-500/50 font-bold"
                            : "bg-slate-950 text-slate-300 border-slate-800"
                        }`}
                      >
                        #{tn.number} {tn.name} ({tn.role})
                      </span>
                    ))}
                  </div>
                ) : (
                  tr.rawFallbackReference && (
                    <div className="text-[10.5px] text-slate-400 font-mono">{tr.rawFallbackReference}</div>
                  )
                )}

                {tr.activeSlowTransitHits.length > 0 && (
                  <div className="p-2 rounded-lg bg-amber-500/15 border border-amber-500/40 text-[11px] text-amber-200 font-semibold">
                    Live Activation: {tr.activeSlowTransitHits.join(" • ")}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
