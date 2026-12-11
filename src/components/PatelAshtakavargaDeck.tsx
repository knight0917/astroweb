"use client";

import React, { useState, useMemo } from "react";
import { useAstroStore } from "../store/useAstroStore";
import { evaluatePatelAshtakavarga } from "../engine/patelAshtakavarga";
import { evaluateShodhyaPindaNakshatraTriggers } from "../engine/ashtakavargaSecrets";
import { calculateVedicEphemeris } from "../engine/ephemeris";
import { PatelAshtakavargaAnalysis } from "../engine/types";

const PLANET_DOMAIN_MEANINGS: Record<string, string> = {
  Sun: "Vitality, confidence, authority, father & public recognition",
  Moon: "Mind, emotional peace, mother, home & public goodwill",
  Mars: "Courage, property/real estate, drive & execution stamina",
  Mercury: "Intellect, speech, commerce, learning & analytical skill",
  Jupiter: "Wisdom, mentors, children, fortune & steady expansion",
  Venus: "Relationships, comforts, arts, wealth flow & diplomacy",
  Saturn: "Discipline, long-term career endurance, structure & duty",
};

function getPindaTierMeta(pinda: number) {
  if (pinda > 120) {
    return {
      label: "Supreme (>120)",
      shortEffect: "Powerhouse yield — strong, natural results during its Dasha & transits.",
      badgeClass: "bg-emerald-500/20 text-emerald-300 border-emerald-500/50",
      cardClass: "border-emerald-500/45 bg-emerald-950/15",
      pindaClass: "text-emerald-300 bg-emerald-950/70 border-emerald-500/40",
    };
  }
  if (pinda > 90) {
    return {
      label: "Strong (91–120)",
      shortEffect: "Solid, reliable delivery with consistent effort.",
      badgeClass: "bg-sky-500/20 text-sky-300 border-sky-500/45",
      cardClass: "border-sky-500/35 bg-slate-900/70",
      pindaClass: "text-sky-300 bg-sky-950/60 border-sky-500/35",
    };
  }
  if (pinda >= 60) {
    return {
      label: "Moderate (60–90)",
      shortEffect: "Balanced / average reserve — results match steady discipline.",
      badgeClass: "bg-amber-500/20 text-amber-300 border-amber-500/45",
      cardClass: "border-slate-800 bg-slate-900/60",
      pindaClass: "text-amber-300 bg-amber-950/50 border-amber-500/35",
    };
  }
  return {
    label: "Lean (<60)",
    shortEffect: "Lower post-reduction reserve — gains require patience, strategy & remedies.",
    badgeClass: "bg-rose-500/20 text-rose-300 border-rose-500/45",
    cardClass: "border-rose-500/40 bg-rose-950/15",
    pindaClass: "text-rose-300 bg-rose-950/60 border-rose-500/40",
  };
}

function getAyurdayaBand(units: number) {
  if (units >= 17) {
    return {
      label: "Strong Vitality",
      threshold: "≥17.0",
      cls: "text-emerald-300 bg-emerald-950/60 border-emerald-500/40",
      boxCls: "bg-emerald-950/25 border-emerald-500/35",
      whatHappens: "Major protective shield — boosts stamina, resilience & faster recovery during its Dasha & transits.",
    };
  }
  if (units >= 13) {
    return {
      label: "Good Vitality",
      threshold: "13.0–16.9",
      cls: "text-sky-300 bg-sky-950/60 border-sky-500/40",
      boxCls: "bg-sky-950/20 border-sky-500/30",
      whatHappens: "Dependable vitality cushion — gives steady physical & mental energy with smooth recovery.",
    };
  }
  if (units >= 8.5) {
    return {
      label: "Moderate",
      threshold: "8.5–12.9",
      cls: "text-amber-300 bg-amber-950/60 border-amber-500/40",
      boxCls: "bg-slate-950/60 border-slate-800",
      whatHappens: "Balanced baseline energy — stays healthy when sleep, diet & daily routines remain consistent.",
    };
  }
  return {
    label: "Low Reserve",
    threshold: "<8.5",
    cls: "text-rose-300 bg-rose-950/60 border-rose-500/40",
    boxCls: "bg-rose-950/25 border-rose-500/35",
    whatHappens: "Lighter vitality cushion — avoid burnout & prioritize preventive rest during its tough transits.",
  };
}

function getCombinedAyurdayaMeta(totalUnits: number) {
  if (totalUnits >= 100) {
    return {
      label: "Strong Overall Vitality (≥100)",
      cls: "text-emerald-300 bg-emerald-950/70 border-emerald-500/45",
      whatHappens:
        "High combined constitutional reserve across all 7 planets — supports durable stamina, strong bounce-back capacity & long-term endurance.",
    };
  }
  if (totalUnits >= 75) {
    return {
      label: "Balanced Overall Vitality (75–99.9)",
      cls: "text-sky-300 bg-sky-950/70 border-sky-500/45",
      whatHappens:
        "Healthy, balanced overall vitality reserve — steady health and resilience when paired with consistent daily habits.",
    };
  }
  return {
    label: "Lean Overall Reserve (<75)",
    cls: "text-amber-300 bg-amber-950/70 border-amber-500/45",
    whatHappens:
      "Lighter combined reserve — benefits from pacing workload, stress management, preventive wellness & leaning on your highest-Pinda planets.",
  };
}

export default function PatelAshtakavargaDeck() {
  const { ephemeris, location, ayanamsha, houseSystem, nodeType } = useAstroStore();
  const [activeTab, setActiveTab] = useState<"pindas" | "shodhana" | "kakshyas" | "mod27">("pindas");
  const [selectedPlanet, setSelectedPlanet] = useState<string>("Sun");
  const [kakshyaPlanet, setKakshyaPlanet] = useState<string>("Moon");
  const [showPindaGuide, setShowPindaGuide] = useState<boolean>(false);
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

  const sortedShodhyaPindas = useMemo(() => {
    return [...patelReport.shodhyaPindas].sort((a, b) => b.shodhyaPinda - a.shodhyaPinda);
  }, [patelReport.shodhyaPindas]);

  const topKarmicPlanet = sortedShodhyaPindas[0];
  const headerMoonKakshya = patelReport.planetKakshyas?.Moon;
  const totalAyurUnits = useMemo(() => {
    return parseFloat(
      patelReport.shodhyaPindas.reduce((sum, p) => sum + p.longevityAyurContributionYears, 0).toFixed(1)
    );
  }, [patelReport.shodhyaPindas]);

  const combinedAyurMeta = useMemo(() => getCombinedAyurdayaMeta(totalAyurUnits), [totalAyurUnits]);
  const strongAyurPlanets = useMemo(
    () => sortedShodhyaPindas.filter((p) => p.longevityAyurContributionYears >= 17),
    [sortedShodhyaPindas]
  );
  const lowAyurPlanets = useMemo(
    () => sortedShodhyaPindas.filter((p) => p.longevityAyurContributionYears < 8.5),
    [sortedShodhyaPindas]
  );
  const primaryAyurAnchors = strongAyurPlanets.length > 0 ? strongAyurPlanets : sortedShodhyaPindas.slice(0, 2);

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
              <span>
                {topKarmicPlanet ? `${topKarmicPlanet.planetName} (${topKarmicPlanet.shodhyaPinda})` : "—"}
              </span>
            </div>
          </div>
          <div className="bg-gradient-to-r from-cyan-950/50 to-slate-900 px-3 py-1.5 rounded-xl border border-cyan-500/40 text-center">
            <div className="text-[9px] text-cyan-400 uppercase tracking-wider font-bold">Live Moon Kakshya</div>
            <div className="text-xs font-black text-slate-100 flex items-center gap-1 justify-center">
              <span>🎯</span>
              <span>
                {headerMoonKakshya
                  ? `K#${headerMoonKakshya.activeKakshyaNumber} ${headerMoonKakshya.activeKakshyaLord}`
                  : patelReport.kakshyas.find((k) => k.transitActivationStatus.startsWith("🔥"))?.governingLord || "Moon"}
              </span>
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
        <div className="flex flex-col gap-5">
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 text-xs text-slate-300 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="text-xl">💎</span>
                <div>
                  <span className="font-bold text-emerald-400">
                    Classical Shodhya Pinda (Rashi Pinda + Graha Pinda) — Ranked Highest to Lowest:
                  </span>{" "}
                  The concentrated net strength of each planet after filtering redundant bindus (Trikona & Ekadhipatya reductions). Higher Pinda = stronger, smoother results during that planet&apos;s Dasha and transits.
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPindaGuide((v) => !v)}
                className="text-[11px] font-bold px-3 py-1.5 rounded-xl bg-slate-950 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-950/40 cursor-pointer shrink-0"
              >
                {showPindaGuide ? "Hide Score Guide ▲" : "How to Read Scores & Ayurdaya ▼"}
              </button>
            </div>

            {showPindaGuide && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-slate-800 text-[11px]">
                <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1.5">
                  <div className="font-bold text-amber-300">📊 Shodhya Pinda Strength Scale (Per Planet)</div>
                  <ul className="space-y-1 text-slate-300">
                    <li><strong className="text-emerald-300">&gt; 120 (Supreme):</strong> Powerhouse planet — delivers big, natural breakthroughs in its Dasha & transits.</li>
                    <li><strong className="text-sky-300">91 – 120 (Strong):</strong> Reliable, productive results with regular effort.</li>
                    <li><strong className="text-amber-300">60 – 90 (Moderate):</strong> Steady average reserve; results scale with discipline.</li>
                    <li><strong className="text-rose-300">&lt; 60 (Lean):</strong> Lower net reserve; gains come slowly via strategy & remedies.</li>
                  </ul>
                </div>
                <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1.5">
                  <div className="font-bold text-cyan-300">⏳ Ayurdaya Yield Scale (Shodhya Pinda ÷ 7 • Combined: ~{totalAyurUnits} Units)</div>
                  <ul className="space-y-1 text-slate-300">
                    <li><strong className="text-emerald-300">≥ 17.0 Units (Strong Vitality):</strong> Major protective pillar for health, stamina & resilience.</li>
                    <li><strong className="text-sky-300">13.0 – 16.9 Units (Good):</strong> Healthy, solid constitutional support.</li>
                    <li><strong className="text-amber-300">8.5 – 12.9 Units (Moderate):</strong> Average support; maintain steady habits.</li>
                    <li><strong className="text-rose-300">&lt; 8.5 Units (Low Reserve):</strong> Lighter cushion; avoid overwork & prioritize preventive care during tough transits.</li>
                    <li className="pt-1 border-t border-slate-800/80 text-slate-400">
                      <strong className="text-slate-200">Combined Chart Scale (All 7 Planets):</strong> Strong ≥ 100 • Balanced 75–99.9 • Lean &lt; 75. Relative vitality index, not a literal lifespan prediction.
                    </li>
                  </ul>
                </div>
              </div>
            )}
          </div>

          {/* Always-visible Ayurdaya Yield Summary & What Happens */}
          <div className="bg-slate-900/80 border border-cyan-500/30 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-base">⏳</span>
                  <h3 className="text-xs font-bold text-cyan-300 uppercase tracking-wider">
                    Ayurdaya Yield — Combined Chart Vitality: ~{totalAyurUnits} Units
                  </h3>
                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${combinedAyurMeta.cls}`}>
                    {combinedAyurMeta.label}
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{combinedAyurMeta.whatHappens}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px]">
              <div className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-500/35 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-emerald-300">
                    🛡️ {strongAyurPlanets.length > 0 ? "Strong Ayurdaya Yield Planets (≥17.0)" : "Top Vitality Anchor Planets (Strong = ≥17.0)"}
                  </span>
                  <span className="text-[10px] font-mono text-emerald-400/90">
                    {strongAyurPlanets.length > 0 ? `${strongAyurPlanets.length} Strong` : "Top 2 Anchors"}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {primaryAyurAnchors.map((p) => (
                    <span
                      key={p.planetName}
                      className="text-[10.5px] font-mono font-bold px-2 py-0.5 rounded-lg bg-emerald-950/70 text-emerald-200 border border-emerald-500/40"
                    >
                      {p.planetName}: ~{p.longevityAyurContributionYears} Units
                    </span>
                  ))}
                </div>
                <p className="text-slate-300 leading-snug">
                  <strong className="text-emerald-200">What happens:</strong>{" "}
                  {strongAyurPlanets.length > 0
                    ? "These planets are your strongest vitality shields — during their Dashas & transits, stamina, immunity & bounce-back recovery are naturally supported."
                    : "No single planet exceeds 17.0 units, so these highest-scoring planets act as your primary vitality anchors — lean on them with steady habits."}
                </p>
              </div>

              {lowAyurPlanets.length > 0 ? (
                <div className="p-3 rounded-xl bg-rose-950/20 border border-rose-500/35 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-rose-300">⚠️ Low-Reserve Planets (&lt;8.5)</span>
                    <span className="text-[10px] font-mono text-rose-400/90">{lowAyurPlanets.length} Mindful</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {lowAyurPlanets.map((p) => (
                      <span
                        key={p.planetName}
                        className="text-[10.5px] font-mono font-bold px-2 py-0.5 rounded-lg bg-rose-950/70 text-rose-200 border border-rose-500/40"
                      >
                        {p.planetName}: ~{p.longevityAyurContributionYears} Units
                      </span>
                    ))}
                  </div>
                  <p className="text-slate-300 leading-snug">
                    <strong className="text-rose-200">What happens:</strong> Lighter vitality cushion during these planets&apos; Dashas or heavy transits — avoid burnout, pace workload & prioritize preventive rest and health care.
                  </p>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-sky-950/20 border border-sky-500/35 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sky-300">✅ No Low-Reserve Planets (&lt;8.5)</span>
                    <span className="text-[10px] font-mono text-sky-400/90">Even Baseline</span>
                  </div>
                  <p className="text-slate-300 leading-snug">
                    <strong className="text-sky-200">What happens:</strong> Every planet carries at least Moderate (≥8.5) vitality reserve, offering steady baseline stamina across Dasha cycles without a severe single-planet drop.
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80 text-[10.5px] text-slate-400">
              <span>
                <strong className="text-slate-300">Per-Planet Benchmarks:</strong>{" "}
                <span className="text-emerald-300">Strong ≥17.0</span> •{" "}
                <span className="text-sky-300">Good 13.0–16.9</span> •{" "}
                <span className="text-amber-300">Moderate 8.5–12.9</span> •{" "}
                <span className="text-rose-300">Low &lt;8.5</span>
              </span>
              <span className="italic text-slate-400">
                Relative vitality & recovery index (Shodhya Pinda ÷ 7) — not a literal lifespan prediction.
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {sortedShodhyaPindas.map((p, idx) => {
              const tier = getPindaTierMeta(p.shodhyaPinda);
              const ayurBand = getAyurdayaBand(p.longevityAyurContributionYears);
              return (
                <div
                  key={p.planetName}
                  className={`border p-4 rounded-2xl flex flex-col justify-between gap-3 transition-colors ${tier.cardClass}`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between border-b border-slate-800/80 pb-2 gap-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono font-black px-1.5 py-0.5 rounded bg-slate-950 text-amber-300 border border-slate-800">
                          #{idx + 1}
                        </span>
                        <h3 className="text-sm font-bold text-slate-100">{p.planetName}</h3>
                      </div>
                      <span className={`text-xs font-mono font-black px-2.5 py-0.5 rounded-lg border ${tier.pindaClass}`}>
                        {p.shodhyaPinda} Pinda
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${tier.badgeClass}`}>
                        {tier.label}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        Rank {idx + 1} of {sortedShodhyaPindas.length}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="bg-slate-950/70 p-2 rounded-lg border border-slate-800 text-center">
                        <span className="text-[10px] text-slate-400 uppercase block">Rashi Pinda</span>
                        <span className="font-bold text-slate-200 font-mono">{p.rashiPinda}</span>
                      </div>
                      <div className="bg-slate-950/70 p-2 rounded-lg border border-slate-800 text-center">
                        <span className="text-[10px] text-slate-400 uppercase block">Graha Pinda</span>
                        <span className="font-bold text-slate-200 font-mono">{p.grahaPinda}</span>
                      </div>
                    </div>

                    <p className="text-[10.5px] text-slate-300 leading-snug">
                      <strong className="text-slate-200">Focus:</strong> {PLANET_DOMAIN_MEANINGS[p.planetName]}.{" "}
                      <span className="text-slate-400">{tier.shortEffect}</span>
                    </p>
                  </div>

                  <div className={`rounded-xl border p-2.5 space-y-1 ${ayurBand.boxCls}`}>
                    <div className="flex items-center justify-between gap-1.5 flex-wrap">
                      <span className="text-[10.5px] font-bold text-slate-200">
                        ⏳ Ayurdaya: <span className="font-mono">~{p.longevityAyurContributionYears}</span> Units
                      </span>
                      <span className={`text-[9.5px] font-mono font-bold px-1.5 py-0.5 rounded-full border ${ayurBand.cls}`}>
                        {ayurBand.label} ({ayurBand.threshold})
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-300 leading-snug">
                      <strong className="text-slate-200">What happens:</strong> {ayurBand.whatHappens}
                    </p>
                  </div>
                </div>
              );
            })}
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
