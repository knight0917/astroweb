/**
 * Bharatiya Vidya Bhavan (BVB) / Manoj Kaushik — Ashtakavarga Secrets Engine
 *
 * Implements advanced calculation-based predictive Ashtakavarga techniques:
 *  1. Four Character Types (Khandas) in SAV: Bandhu (1,5,9), Sevaka (2,6,10), Poshaka (3,7,11), Ghataka (4,8,12) vs. 84.25 avg
 *  2. Prastara Planetary Secrets:
 *     - Sun (<4 bindus): Low-Immunity Solar Transit Calendar
 *     - Moon (6+ bindus): Mental Harmony Sign Matcher & 2.25-Day Intra-Sign 8-Kakshya Mood-Swing Timeline
 *     - Mars & Jupiter: "Happiness OF" (occupied sign) vs. "Happiness FROM" (4th from Mars / 5th from Jupiter)
 *     - Mercury (H2 >=6): Speech & Debate + Prastara Contributor-Trait Cultivation Remedy
 *  3. Seven House-to-House SAV Comparisons (1v7, 1v8v4, 3v11, 10v11, 4v10, 2v12, 6v11)
 *  4. Rotated BAV Dasha Check (Planet-as-Lagna Kendra+Trikona > 24 / > 50% + Exalted/Vargottama Paradox)
 *  5. Sade Sati Modulated by Moon's BAV across the 3 Transit Signs (12th, 1st, 2nd from Natal Moon)
 *  6. Annual Progression (1 House/Year) Combined with SAV & Live Jupiter Transit BAV/SAV/Drishti
 *  7. Shodhya Pinda mod-27 Sensitive Nakshatra & Trinal Transit Trigger Engine (from Ashwini)
 */

import { EphemerisResult, PatelAshtakavargaAnalysis } from "./types";
import { GRAHA_METADATA, NAKSHATRA_NAMES, RASHI_NAMES } from "./constants";
import { AshtakavargaResult, calculateAshtakavarga } from "./ashtakavarga";
import {
  CLASSICAL_SEVEN_PLANETS,
  ClassicalSevenPlanet,
  getKakshyaInfo,
  getPrastarakaBindu,
  KAKSHYA_LORDS_ORDER,
  KakshyaLordName,
} from "./ashtakavargaPredictive";
import { evaluatePatelAshtakavarga } from "./patelAshtakavarga";
import { calculateVargaSign } from "./shodashavarga";
import { calculateAnnualHouseProgression } from "./annualHouseProgression";

const EXALTATION_SIGNS: Record<ClassicalSevenPlanet, number> = {
  Sun: 0, // Aries
  Moon: 1, // Taurus
  Mars: 9, // Capricorn
  Mercury: 5, // Virgo
  Jupiter: 3, // Cancer
  Venus: 11, // Pisces
  Saturn: 6, // Libra
};

const SOLAR_TRANSIT_MONTHS: Record<number, string> = {
  0: "Mid-Apr – Mid-May",
  1: "Mid-May – Mid-Jun",
  2: "Mid-Jun – Mid-Jul",
  3: "Mid-Jul – Mid-Aug",
  4: "Mid-Aug – Mid-Sep",
  5: "Mid-Sep – Mid-Oct",
  6: "Mid-Oct – Mid-Nov",
  7: "Mid-Nov – Mid-Dec",
  8: "Mid-Dec – Mid-Jan",
  9: "Mid-Jan – Mid-Feb",
  10: "Mid-Feb – Mid-Mar",
  11: "Mid-Mar – Mid-Apr",
};

const MERCURY_CONTRIBUTOR_SPEECH_TRAITS: Record<
  KakshyaLordName,
  { traitTitle: string; cultivationAdvice: string }
> = {
  Saturn: {
    traitTitle: "Measured, Factual & Structured Delivery",
    cultivationAdvice: "Speak slowly with verifiable facts, concise structure, and patient listening.",
  },
  Jupiter: {
    traitTitle: "Wisdom-Anchored, Ethical & Teaching Tone",
    cultivationAdvice: "Frame arguments around principles, fairness, mentoring, and larger context.",
  },
  Mars: {
    traitTitle: "Crisp, Direct & Courageous Debate",
    cultivationAdvice: "Make bold, point-by-point assertions cleanly without hesitation or bitterness.",
  },
  Sun: {
    traitTitle: "Authoritative Poise & Clear Projection",
    cultivationAdvice: "Lead with confident posture, clear voice projection, and noble self-assurance.",
  },
  Venus: {
    traitTitle: "Diplomatic Warmth & Persuasive Polish",
    cultivationAdvice: "Use gracious phrasing, tactful framing, and aesthetic elegance to win audiences.",
  },
  Mercury: {
    traitTitle: "Analytical Wit & Agile Logic",
    cultivationAdvice: "Use clean data, analogies, humor, and well-prepared counter-examples.",
  },
  Moon: {
    traitTitle: "Empathetic Resonance & Storytelling",
    cultivationAdvice: "Connect emotionally with listeners using relatable stories and calm cadence.",
  },
  Ascendant: {
    traitTitle: "Authentic Personal Presence",
    cultivationAdvice: "Lean on personal lived experience and genuine self-expression rather than scripts.",
  },
};

// ==========================================
// 1. FOUR CHARACTER TYPES (KHANDAS) IN SAV
// ==========================================

export type KhandaId = "bandhu" | "sevaka" | "poshaka" | "ghataka";

export interface KhandaProfile {
  id: KhandaId;
  name: string;
  sanskritName: string;
  houses: [number, number, number];
  bindus: number;
  averageBenchmark: number; // 84.25
  deltaFromAverage: number;
  percentage: number;
  rank: number; // 1..4
  archetypeLabel: string;
  behavioralProfile: string;
}

export interface FourKhandasReport {
  khandas: KhandaProfile[];
  dominantKhanda: KhandaProfile;
  secondaryKhanda: KhandaProfile;
  averagePerKhanda: number; // 84.25
  grandTotal: number; // 337
  synthesis: string;
}

export function evaluateFourKhandas(av: AshtakavargaResult): FourKhandasReport {
  const h = av.sarvaHouseBindus;
  const averagePerKhanda = 84.25;

  const raw: Omit<KhandaProfile, "rank">[] = [
    {
      id: "bandhu",
      name: "Bandhu Khanda",
      sanskritName: "बन्धु खण्ड",
      houses: [1, 5, 9],
      bindus: (h[0] ?? 0) + (h[4] ?? 0) + (h[8] ?? 0),
      averageBenchmark: averagePerKhanda,
      deltaFromAverage: Math.round(((h[0] ?? 0) + (h[4] ?? 0) + (h[8] ?? 0) - averagePerKhanda) * 100) / 100,
      percentage: Math.round((((h[0] ?? 0) + (h[4] ?? 0) + (h[8] ?? 0)) / 337) * 1000) / 10,
      archetypeLabel: "Compassionate Helper & Protector",
      behavioralProfile:
        "Naturally altruistic, kind-hearted, and courageous in emergencies—will step in to help even complete strangers in distress without expecting return.",
    },
    {
      id: "sevaka",
      name: "Sevaka Khanda",
      sanskritName: "सेवक खण्ड",
      houses: [2, 6, 10],
      bindus: (h[1] ?? 0) + (h[5] ?? 0) + (h[9] ?? 0),
      averageBenchmark: averagePerKhanda,
      deltaFromAverage: Math.round(((h[1] ?? 0) + (h[5] ?? 0) + (h[9] ?? 0) - averagePerKhanda) * 100) / 100,
      percentage: Math.round((((h[1] ?? 0) + (h[5] ?? 0) + (h[9] ?? 0)) / 337) * 1000) / 10,
      archetypeLabel: "Service-Oriented Execution Specialist",
      behavioralProfile:
        "Thrives in structured service, advisory, and operational excellence—delivers highest value in reliable execution roles rather than pure political command.",
    },
    {
      id: "poshaka",
      name: "Poshaka Khanda",
      sanskritName: "पोषक खण्ड",
      houses: [3, 7, 11],
      bindus: (h[2] ?? 0) + (h[6] ?? 0) + (h[10] ?? 0),
      averageBenchmark: averagePerKhanda,
      deltaFromAverage: Math.round(((h[2] ?? 0) + (h[6] ?? 0) + (h[10] ?? 0) - averagePerKhanda) * 100) / 100,
      percentage: Math.round((((h[2] ?? 0) + (h[6] ?? 0) + (h[10] ?? 0)) / 337) * 1000) / 10,
      archetypeLabel: "Business Builder, Administrator & Gatekeeper",
      behavioralProfile:
        "Natural entrepreneur, commercial administrator, or influential gatekeeper (like a Chairman's executive right-hand holding real access, leverage, and resource flow).",
    },
    {
      id: "ghataka",
      name: "Ghataka Khanda",
      sanskritName: "घातक खण्ड",
      houses: [4, 8, 12],
      bindus: (h[3] ?? 0) + (h[7] ?? 0) + (h[11] ?? 0),
      averageBenchmark: averagePerKhanda,
      deltaFromAverage: Math.round(((h[3] ?? 0) + (h[7] ?? 0) + (h[11] ?? 0) - averagePerKhanda) * 100) / 100,
      percentage: Math.round((((h[3] ?? 0) + (h[7] ?? 0) + (h[11] ?? 0)) / 337) * 1000) / 10,
      archetypeLabel: "Conditional Gains & Tactical Strategist",
      behavioralProfile:
        "Achievements frequently arrive with hidden trade-offs or conditions (e.g., a major promotion paired with health or relocation strain); requires ethical vigilance around office politics.",
    },
  ];

  const sorted = [...raw].sort((a, b) => b.bindus - a.bindus);
  const rankMap = new Map<KhandaId, number>();
  sorted.forEach((item, idx) => rankMap.set(item.id, idx + 1));

  const khandas: KhandaProfile[] = raw.map((item) => ({
    ...item,
    rank: rankMap.get(item.id) ?? 4,
  }));

  const dominantKhanda = khandas.find((k) => k.id === sorted[0].id)!;
  const secondaryKhanda = khandas.find((k) => k.id === sorted[1].id)!;
  const grandTotal = khandas.reduce((sum, k) => sum + k.bindus, 0);

  const synthesis = `Primary character anchor is **${dominantKhanda.name} (${dominantKhanda.bindus} pts, ${dominantKhanda.deltaFromAverage >= 0 ? "+" : ""}${dominantKhanda.deltaFromAverage} vs. 84.25 avg)** — ${dominantKhanda.archetypeLabel}, supported secondarily by ${secondaryKhanda.name} (${secondaryKhanda.bindus} pts).`;

  return {
    khandas,
    dominantKhanda,
    secondaryKhanda,
    averagePerKhanda,
    grandTotal,
    synthesis,
  };
}

// ==========================================
// 2. PLANETARY PRASTARA SECRETS
// ==========================================

export interface SunImmunityReport {
  totalSunBindus: number; // 48
  averagePerSign: number; // 4
  currentTransitSignName: string;
  currentTransitBindus: number;
  isCurrentlyLowImmunity: boolean;
  currentStatusLabel: string;
  lowImmunityWindows: {
    signIndex: number;
    signName: string;
    houseNumber: number;
    bindus: number;
    approxSolarWindow: string;
    cautionLevel: "High Caution (0-2)" | "Moderate Caution (3)";
  }[];
  guidance: string;
}

export interface MoonKakshyaMoodSlot {
  kakshyaNumber: number; // 1..8
  lord: KakshyaLordName;
  degreeSpan: string;
  hasBindu: boolean;
  isCurrent: boolean;
  actionCue: "Act / Express / Execute" | "Stay Calm / Pause / Reflect";
  estimatedStartIso: string;
  estimatedEndIso: string;
}

export interface MoonPrastaraSecrets {
  peakHarmonySigns: { signIndex: number; signName: string; bindus: number }[]; // >= 6 bindus
  goodHarmonySigns: { signIndex: number; signName: string; bindus: number }[]; // 5 bindus
  compatibilitySummary: string;
  transitMoonSignName: string;
  transitMoonDegree: number;
  transitMoonBindus: number;
  activeMoodSlot: MoonKakshyaMoodSlot;
  moodSwingTimeline: MoonKakshyaMoodSlot[]; // 8 Kakshyas (~2.25 days)
}

export interface HappinessOfVsFromItem {
  planetId: "Mars" | "Jupiter";
  domain: string;
  occupiedSignName: string;
  occupiedHouseNumber: number;
  ofBindus: number; // Happiness OF (possession/acquisition)
  ofStrong: boolean;
  fromOffsetLabel: string; // "4th from Mars" / "5th from Jupiter"
  fromSignName: string;
  fromHouseNumber: number;
  fromBindus: number; // Happiness FROM (enjoyment/peace)
  fromStrong: boolean;
  quadrantTitle: string;
  interpretation: string;
}

export interface MercurySpeechPrastaraReport {
  secondHouseSignIndex: number;
  secondHouseSignName: string;
  mercuryH2Bindus: number;
  eloquenceTier: "Natural Eloquence & Debating Mastery (6+)" | "Articulate Communicator (4-5)" | "Speech Cultivation Needed (0-3)";
  contributingPlanets: {
    lord: KakshyaLordName;
    traitTitle: string;
    cultivationAdvice: string;
  }[];
  missingContributors: KakshyaLordName[];
  verdict: string;
}

export interface PrastaraSecretsReport {
  sunImmunity: SunImmunityReport;
  moonSecrets: MoonPrastaraSecrets;
  marsPropertyHappiness: HappinessOfVsFromItem;
  jupiterProgenyHappiness: HappinessOfVsFromItem;
  mercurySpeech: MercurySpeechPrastaraReport;
}

export function evaluatePrastaraSecrets(
  natalEphemeris: EphemerisResult,
  av: AshtakavargaResult,
  transitEphemeris?: EphemerisResult,
  evalDate: Date = new Date()
): PrastaraSecretsReport {
  const lagnaIdx = av.lagnaRashiIndex;
  const activeEphem = transitEphemeris ?? natalEphemeris;

  // --- A. Sun Immunity (< 4 Bindus) ---
  const sunBav = av.bav.Sun;
  const sunLon = (((activeEphem.planets.Sun?.siderealLongitude ?? 0) % 360) + 360) % 360;
  const transitSunSign = Math.floor(sunLon / 30);
  const currentTransitSunBindus = sunBav?.rashiBindus[transitSunSign] ?? 4;
  const isCurrentlyLowImmunity = currentTransitSunBindus < 4;

  const lowImmunityWindows = (sunBav?.rashiBindus ?? [])
    .map((pts, sIdx) => ({
      signIndex: sIdx,
      signName: RASHI_NAMES[sIdx].englishName,
      houseNumber: ((sIdx - lagnaIdx + 12) % 12) + 1,
      bindus: pts,
      approxSolarWindow: SOLAR_TRANSIT_MONTHS[sIdx],
      cautionLevel: (pts <= 2 ? "High Caution (0-2)" : "Moderate Caution (3)") as
        | "High Caution (0-2)"
        | "Moderate Caution (3)",
    }))
    .filter((x) => x.bindus < 4)
    .sort((a, b) => a.bindus - b.bindus || a.signIndex - b.signIndex);

  const sunImmunity: SunImmunityReport = {
    totalSunBindus: sunBav?.totalBindus ?? 48,
    averagePerSign: 4,
    currentTransitSignName: RASHI_NAMES[transitSunSign].englishName,
    currentTransitBindus: currentTransitSunBindus,
    isCurrentlyLowImmunity,
    currentStatusLabel: isCurrentlyLowImmunity
      ? `Lowered Immunity Alert (${currentTransitSunBindus}/8 in ${RASHI_NAMES[transitSunSign].englishName})`
      : `Robust Solar Immunity (${currentTransitSunBindus}/8 in ${RASHI_NAMES[transitSunSign].englishName})`,
    lowImmunityWindows,
    guidance: isCurrentlyLowImmunity
      ? `Sun is currently transiting ${RASHI_NAMES[transitSunSign].englishName} with only ${currentTransitSunBindus} BAV points (<4 average). Per Manoj Kaushik's BVB principle, solar stamina and immunity dip in <4-point signs—prioritize restorative sleep, hydration, and preventive wellness.`
      : `Sun transits ${RASHI_NAMES[transitSunSign].englishName} with ${currentTransitSunBindus} BAV points (>=4 average), sustaining strong constitutional vitality and immunity.`,
  };

  // --- B. Moon 6+ Compatibility & 2.25-Day Kakshya Mood Swings ---
  const moonBav = av.bav.Moon;
  const peakHarmonySigns = (moonBav?.rashiBindus ?? [])
    .map((pts, sIdx) => ({ signIndex: sIdx, signName: RASHI_NAMES[sIdx].englishName, bindus: pts }))
    .filter((x) => x.bindus >= 6)
    .sort((a, b) => b.bindus - a.bindus);

  const goodHarmonySigns = (moonBav?.rashiBindus ?? [])
    .map((pts, sIdx) => ({ signIndex: sIdx, signName: RASHI_NAMES[sIdx].englishName, bindus: pts }))
    .filter((x) => x.bindus === 5);

  const compatibilitySummary =
    peakHarmonySigns.length > 0
      ? `Peak mental harmony (6+ Moon BAV) with partners, colleagues, or friends born under ${peakHarmonySigns.map((s) => `${s.signName} (${s.bindus}/8)`).join(", ")}.`
      : goodHarmonySigns.length > 0
      ? `No 6+ sign in Moon BAV; strongest mental rapport occurs with ${goodHarmonySigns.map((s) => `${s.signName} (5/8)`).join(", ")}.`
      : "Evenly distributed Moon BAV across signs—balanced adaptability without single-sign extremes.";

  const moonLon = (((activeEphem.planets.Moon?.siderealLongitude ?? 0) % 360) + 360) % 360;
  const moonSignIdx = Math.floor(moonLon / 30);
  const moonDegInSign = moonLon % 30;
  const currentMoonKakshya = getKakshyaInfo(moonLon);
  const rawMoonSpeed = activeEphem.planets.Moon?.speed;
  const moonDegPerDay =
    typeof rawMoonSpeed === "number" && Number.isFinite(rawMoonSpeed) && rawMoonSpeed > 5 && rawMoonSpeed < 20
      ? rawMoonSpeed
      : 13.176358;
  const MOON_DEG_PER_HOUR = moonDegPerDay / 24;

  const moodSwingTimeline: MoonKakshyaMoodSlot[] = KAKSHYA_LORDS_ORDER.map((lord, idx) => {
    const startDeg = idx * 3.75;
    const endDeg = (idx + 1) * 3.75;
    const contribKey = lord === "Ascendant" ? "lagna" : lord.toLowerCase();
    const hasBindu = getPrastarakaBindu(av, "Moon", moonSignIdx, contribKey);
    const startMs = evalDate.getTime() + ((startDeg - moonDegInSign) / MOON_DEG_PER_HOUR) * 3600 * 1000;
    const endMs = evalDate.getTime() + ((endDeg - moonDegInSign) / MOON_DEG_PER_HOUR) * 3600 * 1000;

    return {
      kakshyaNumber: idx + 1,
      lord,
      degreeSpan: `${startDeg.toFixed(2)}° – ${endDeg.toFixed(2)}°`,
      hasBindu,
      isCurrent: idx === currentMoonKakshya.kakshyaIndex,
      actionCue: hasBindu ? "Act / Express / Execute" : "Stay Calm / Pause / Reflect",
      estimatedStartIso: new Date(startMs).toISOString(),
      estimatedEndIso: new Date(endMs).toISOString(),
    };
  });

  const moonSecrets: MoonPrastaraSecrets = {
    peakHarmonySigns,
    goodHarmonySigns,
    compatibilitySummary,
    transitMoonSignName: RASHI_NAMES[moonSignIdx].englishName,
    transitMoonDegree: Math.round(moonDegInSign * 100) / 100,
    transitMoonBindus: moonBav?.rashiBindus[moonSignIdx] ?? 0,
    activeMoodSlot: moodSwingTimeline[currentMoonKakshya.kakshyaIndex],
    moodSwingTimeline,
  };

  // --- C. Mars & Jupiter ("Happiness OF" vs. "Happiness FROM") ---
  const buildHappinessItem = (
    planetId: "Mars" | "Jupiter",
    domain: string,
    houseOffset: number, // 4 for Mars, 5 for Jupiter
    ofNoun: string,
    fromNoun: string
  ): HappinessOfVsFromItem => {
    const pSign = natalEphemeris.planets[planetId]?.rashi?.index ?? 0;
    const fromSign = (pSign + houseOffset - 1) % 12;
    const pHouse = ((pSign - lagnaIdx + 12) % 12) + 1;
    const fromHouse = ((fromSign - lagnaIdx + 12) % 12) + 1;
    const ofBindus = av.bav[planetId]?.rashiBindus[pSign] ?? 0;
    const fromBindus = av.bav[planetId]?.rashiBindus[fromSign] ?? 0;
    const ofStrong = ofBindus >= 4;
    const fromStrong = fromBindus >= 4;

    let quadrantTitle: string;
    let interpretation: string;
    if (ofStrong && fromStrong) {
      quadrantTitle = `Strong Acquisition & Deep Enjoyment`;
      interpretation = `Both occupied sign (${ofBindus}/8) and ${houseOffset}th from ${planetId} (${fromBindus}/8) hold >=4 bindus: grants both ${ofNoun} and sustained peaceful ${fromNoun}.`;
    } else if (ofStrong && !fromStrong) {
      quadrantTitle = `Acquires Asset, Yet Enjoyment Is Strained`;
      interpretation = `Occupied sign (${ofBindus}/8) supports ${ofNoun}, while ${houseOffset}th from ${planetId} (${fromBindus}/8) is below 4—indicating ownership/presence alongside friction or distance that limits peaceful ${fromNoun}.`;
    } else if (!ofStrong && fromStrong) {
      quadrantTitle = `Delayed Acquisition, High Inner Satisfaction`;
      interpretation = `Occupied sign (${ofBindus}/8) brings initial delays in ${ofNoun}, yet strong ${houseOffset}th from ${planetId} (${fromBindus}/8) ensures genuine joy and peace once realized.`;
    } else {
      quadrantTitle = `Requires Conscious Cultivation`;
      interpretation = `Both occupied sign (${ofBindus}/8) and ${houseOffset}th from ${planetId} (${fromBindus}/8) are below 4—approach ${domain.toLowerCase()} patiently with clean documentation and emotional balance.`;
    }

    return {
      planetId,
      domain,
      occupiedSignName: RASHI_NAMES[pSign].englishName,
      occupiedHouseNumber: pHouse,
      ofBindus,
      ofStrong,
      fromOffsetLabel: `${houseOffset}th from ${planetId}`,
      fromSignName: RASHI_NAMES[fromSign].englishName,
      fromHouseNumber: fromHouse,
      fromBindus,
      fromStrong,
      quadrantTitle,
      interpretation,
    };
  };

  const marsPropertyHappiness = buildHappinessItem(
    "Mars",
    "Property & Real Estate",
    4,
    "acquiring property/real estate",
    "comfort and enjoyment from property"
  );

  const jupiterProgenyHappiness = buildHappinessItem(
    "Jupiter",
    "Children, Wisdom & Legacy",
    5,
    "having children/mentees and blessings",
    "peace, harmony, and support from children"
  );

  // --- D. Mercury Speech & Debate (H2 >= 6) + Prastara Contributor-Trait Remedy ---
  const h2SignIdx = (lagnaIdx + 1) % 12;
  const mercuryH2Bindus = av.bav.Mercury?.rashiBindus[h2SignIdx] ?? 0;

  const eloquenceTier: MercurySpeechPrastaraReport["eloquenceTier"] =
    mercuryH2Bindus >= 6
      ? "Natural Eloquence & Debating Mastery (6+)"
      : mercuryH2Bindus >= 4
      ? "Articulate Communicator (4-5)"
      : "Speech Cultivation Needed (0-3)";

  const contributingPlanets: MercurySpeechPrastaraReport["contributingPlanets"] = [];
  const missingContributors: KakshyaLordName[] = [];

  for (const lord of KAKSHYA_LORDS_ORDER) {
    const contribKey = lord === "Ascendant" ? "lagna" : lord.toLowerCase();
    const gave = getPrastarakaBindu(av, "Mercury", h2SignIdx, contribKey);
    if (gave) {
      contributingPlanets.push({
        lord,
        traitTitle: MERCURY_CONTRIBUTOR_SPEECH_TRAITS[lord].traitTitle,
        cultivationAdvice: MERCURY_CONTRIBUTOR_SPEECH_TRAITS[lord].cultivationAdvice,
      });
    } else {
      missingContributors.push(lord);
    }
  }

  const contribNames = contributingPlanets.map((c) => c.lord).join(", ") || "None";
  const mercurySpeech: MercurySpeechPrastaraReport = {
    secondHouseSignIndex: h2SignIdx,
    secondHouseSignName: RASHI_NAMES[h2SignIdx].englishName,
    mercuryH2Bindus,
    eloquenceTier,
    contributingPlanets,
    missingContributors,
    verdict:
      mercuryH2Bindus >= 6
        ? `Mercury holds ${mercuryH2Bindus}/8 bindus in your 2nd House (${RASHI_NAMES[h2SignIdx].englishName}) — bestowing natural eloquence, quick persuasion, and debating command.`
        : `Mercury holds ${mercuryH2Bindus}/8 bindus in your 2nd House (${RASHI_NAMES[h2SignIdx].englishName}). Per Manoj Kaushik's Prastara method, deliberately cultivate the communication traits of the planets that DID contribute bindus here (${contribNames}).`,
  };

  return {
    sunImmunity,
    moonSecrets,
    marsPropertyHappiness,
    jupiterProgenyHappiness,
    mercurySpeech,
  };
}

// ==========================================
// 3. SEVEN HOUSE-TO-HOUSE SAV COMPARISONS
// ==========================================

export interface SavHousePairComparison {
  id: "1v7" | "1v8v4" | "3v11" | "10v11" | "4v10" | "2v12" | "6v11";
  title: string;
  leftHouse: number;
  leftLabel: string;
  leftBindus: number;
  rightHouse: number;
  rightLabel: string;
  rightBindus: number;
  thirdHouse?: number;
  thirdLabel?: string;
  thirdBindus?: number;
  fourthNeutralizesFear?: boolean;
  dominantSide: "left" | "right" | "balanced";
  headline: string;
  interpretation: string;
}

export function evaluateHousePairComparisons(av: AshtakavargaResult): SavHousePairComparison[] {
  const s = av.sarvaHouseBindus;
  const h = (num: number) => s[num - 1] ?? 0;

  const h1 = h(1);
  const h2 = h(2);
  const h3 = h(3);
  const h4 = h(4);
  const h6 = h(6);
  const h7 = h(7);
  const h8 = h(8);
  const h10 = h(10);
  const h11 = h(11);
  const h12 = h(12);

  // 1. 1st vs 7th
  const p1v7: SavHousePairComparison = {
    id: "1v7",
    title: "1st vs. 7th House — Influence in Relationships & Public Life",
    leftHouse: 1,
    leftLabel: "1st (Self)",
    leftBindus: h1,
    rightHouse: 7,
    rightLabel: "7th (Partner / Others)",
    rightBindus: h7,
    dominantSide: h1 > h7 + 1 ? "left" : h7 > h1 + 1 ? "right" : "balanced",
    headline:
      h1 > h7 + 1
        ? `Self-Driven Influence (+${h1 - h7})`
        : h7 > h1 + 1
        ? `Partner / Public Holds Stronger Sway (+${h7 - h1})`
        : "Balanced Mutual Influence",
    interpretation:
      h1 > h7 + 1
        ? `1st House (${h1}) outweighs 7th (${h7}): the native naturally sets terms and holds greater personal sway in partnerships and public dealings.`
        : h7 > h1 + 1
        ? `7th House (${h7}) outweighs 1st (${h1}): spouse, business partners, or clients hold strong influence and can elevate the native through alliances.`
        : `1st (${h1}) and 7th (${h7}) are closely matched—encouraging equitable give-and-take in partnerships.`,
  };

  // 2. 1st vs 8th vs 4th (Confidence vs Anxiety + 4th Peace Neutralizer)
  const eighthHigher = h8 > h1;
  const fourthNeutralizesFear = eighthHigher && (h4 >= 28 || h4 >= h8);
  const p1v8v4: SavHousePairComparison = {
    id: "1v8v4",
    title: "1st vs. 8th vs. 4th House — Confidence vs. Anxiety & Peace Shield",
    leftHouse: 1,
    leftLabel: "1st (Confidence)",
    leftBindus: h1,
    rightHouse: 8,
    rightLabel: "8th (Fear / Turbulence)",
    rightBindus: h8,
    thirdHouse: 4,
    thirdLabel: "4th (Inner Peace Shield)",
    thirdBindus: h4,
    fourthNeutralizesFear,
    dominantSide: !eighthHigher ? "left" : fourthNeutralizesFear ? "balanced" : "right",
    headline: !eighthHigher
      ? `Confidence Outweighs Anxiety (H1 ${h1} ≥ H8 ${h8})`
      : fourthNeutralizesFear
      ? `4th House (${h4}) Neutralizes 8th-House Fear (${h8})`
      : `Anxiety Pressure Active (H8 ${h8} > H1 ${h1}, H4 ${h4})`,
    interpretation: !eighthHigher
      ? `1st House (${h1}) stays at or above 8th (${h8}), with 4th House (${h4}) supporting emotional steadiness—natural self-confidence prevails over hidden fears.`
      : fourthNeutralizesFear
      ? `Although 8th House (${h8}) exceeds 1st (${h1}), high 4th House bindus (${h4}) act as a built-in cushion of domestic comfort and inner peace, neutralizing chronic fear.`
      : `8th House (${h8}) exceeds both 1st (${h1}) and 4th (${h4})—deliberate grounding practices, peaceful home routines, and mentorship help keep stress from snowballing.`,
  };

  // 3. 3rd vs 11th (Effort vs Fulfillment)
  const p3v11: SavHousePairComparison = {
    id: "3v11",
    title: "3rd vs. 11th House — Effort vs. Fulfillment of Desires",
    leftHouse: 3,
    leftLabel: "3rd (Effort / Desire)",
    leftBindus: h3,
    rightHouse: 11,
    rightLabel: "11th (Fulfillment)",
    rightBindus: h11,
    dominantSide: h11 > h3 + 1 ? "right" : h3 > h11 + 1 ? "left" : "balanced",
    headline:
      h11 > h3 + 1
        ? `High Fulfillment With Less Struggle (+${h11 - h3})`
        : h3 > h11 + 1
        ? `High Hustle Needed for Results (+${h3 - h11})`
        : "Effort Matches Fulfillment",
    interpretation:
      h11 > h3 + 1
        ? `11th House (${h11}) exceeds 3rd (${h3}): desires and network goals manifest smoothly with comparatively minimal friction.`
        : h3 > h11 + 1
        ? `3rd House (${h3}) exceeds 11th (${h11}): high drive and courageous initiative—focus on narrowing targets so heavy effort converts cleanly into gains.`
        : `3rd (${h3}) and 11th (${h11}) are balanced—results scale proportionally with enterprise.`,
  };

  // 4. 10th vs 11th (Work Labor vs Income)
  const p10v11: SavHousePairComparison = {
    id: "10v11",
    title: "10th vs. 11th House — Work Effort vs. Financial Yield",
    leftHouse: 10,
    leftLabel: "10th (Karma / Labor)",
    leftBindus: h10,
    rightHouse: 11,
    rightLabel: "11th (Income / Gains)",
    rightBindus: h11,
    dominantSide: h11 > h10 + 1 ? "right" : h10 > h11 + 1 ? "left" : "balanced",
    headline:
      h11 > h10 + 1
        ? `High Income From Less Labor (+${h11 - h10})`
        : h10 > h11 + 1
        ? `Heavy Workload Relative to Yield (+${h10 - h11})`
        : "Balanced Effort-to-Income Ratio",
    interpretation:
      h11 > h10 + 1
        ? `11th House (${h11}) surpasses 10th (${h10}): smart leverage, scalable gains, and high financial reward for comparatively lighter labor.`
        : h10 > h11 + 1
        ? `10th House (${h10}) surpasses 11th (${h11}): strong public stature and heavy workload—negotiate compensation carefully so hard work translates into cash flow.`
        : `10th (${h10}) and 11th (${h11}) are matched—steady, fair remuneration for professional effort.`,
  };

  // 5. 4th vs 10th (Home Comfort vs Work Hours)
  const p4v10: SavHousePairComparison = {
    id: "4v10",
    title: "4th vs. 10th House — Home Comfort vs. Work Hours",
    leftHouse: 4,
    leftLabel: "4th (Home / Comfort)",
    leftBindus: h4,
    rightHouse: 10,
    rightLabel: "10th (Workplace Load)",
    rightBindus: h10,
    dominantSide: h4 > h10 + 1 ? "left" : h10 > h4 + 1 ? "right" : "balanced",
    headline:
      h4 > h10 + 1
        ? `Home-Anchored Comfort ("Shop in the House", +${h4 - h10})`
        : h10 > h4 + 1
        ? `Long Work Hours Away From Home (+${h10 - h4})`
        : "Healthy Work-Home Equilibrium",
    interpretation:
      h4 > h10 + 1
        ? `4th House (${h4}) exceeds 10th (${h10}): strong domestic ease, remote/home-proximal vocation ("a shop in the house"), and ample personal comfort.`
        : h10 > h4 + 1
        ? `10th House (${h10}) exceeds 4th (${h4}): intense outward career drive and long work hours that can encroach on home life unless boundaries are protected.`
        : `4th (${h4}) and 10th (${h10}) stand in balance—supporting both professional output and peaceful domestic life.`,
  };

  // 6. 2nd vs 12th (Savings vs Expenditure/Investment/Foreign)
  const p2v12: SavHousePairComparison = {
    id: "2v12",
    title: "2nd vs. 12th House — Wealth Accumulation vs. Expenditure / Foreign",
    leftHouse: 2,
    leftLabel: "2nd (Accumulation)",
    leftBindus: h2,
    rightHouse: 12,
    rightLabel: "12th (Spend / Foreign)",
    rightBindus: h12,
    dominantSide: h2 > h12 + 1 ? "left" : h12 > h2 + 1 ? "right" : "balanced",
    headline:
      h2 > h12 + 1
        ? `Strong Net Savings Retention (+${h2 - h12})`
        : h12 > h2 + 1
        ? `High Outflow / Investment / Foreign Tilt (+${h12 - h2})`
        : "Balanced Inflow & Outflow",
    interpretation:
      h2 > h12 + 1
        ? `2nd House (${h2}) outweighs 12th (${h12}): income converts reliably into retained family savings and liquid reserves.`
        : h12 > h2 + 1
        ? `12th House (${h12}) outweighs 2nd (${h2}): elevated expenditure, capital reinvestment, charitable outflow, or strong foreign-land settlement pull—channel spending intentionally into long-term investments.`
        : `2nd (${h2}) and 12th (${h12}) are balanced—disciplined budgeting keeps savings steady.`,
  };

  // 7. 6th vs 11th (Enemies/Obstacles vs Allies/Gains)
  const p6v11: SavHousePairComparison = {
    id: "6v11",
    title: "6th vs. 11th House — Enemies & Obstacles vs. Allies & Gains",
    leftHouse: 6,
    leftLabel: "6th (Obstacles / Rivals)",
    leftBindus: h6,
    rightHouse: 11,
    rightLabel: "11th (Allies / Gains)",
    rightBindus: h11,
    dominantSide: h11 > h6 + 1 ? "right" : h6 > h11 + 1 ? "left" : "balanced",
    headline:
      h11 > h6 + 1
        ? `Allies & Gains Outweigh Opposition (+${h11 - h6})`
        : h6 > h11 + 1
        ? `Heavy Competitive Friction (+${h6 - h11})`
        : "Balanced Competitive Arena",
    interpretation:
      h11 > h6 + 1
        ? `11th House (${h11}) exceeds 6th (${h6}): supportive networks, friends, and gains consistently outpace rivals, litigation, or debt.`
        : h6 > h11 + 1
        ? `6th House (${h6}) exceeds 11th (${h11}): strong capacity to fight battles, though recurring competition, debts, or workplace friction demand steady strategy.`
        : `6th (${h6}) and 11th (${h11}) are matched—calculated effort turns rivals into stepping stones.`,
  };

  return [p1v7, p1v8v4, p3v11, p10v11, p4v10, p2v12, p6v11];
}

// ==========================================
// 4. ROTATED BAV DASHA EVALUATOR (>24 / >50% + DIGNITY PARADOX)
// ==========================================

export interface RotatedBavDashaReport {
  dashaPlanet: string;
  bavPlanetUsed: ClassicalSevenPlanet;
  evaluatedViaDispositor: boolean;
  natalSignIndex: number;
  natalSignName: string;
  planetTotalBindus: number;
  rotatedKendraTrikonaBindus: number; // Houses 1,4,5,7,9,10 counted from planet
  rotatedRemainingBindus: number; // Houses 2,3,6,8,11,12 counted from planet
  rotatedPercent: number;
  passesLiteral24: boolean; // Kaushik's > 24 check (out of 48 benchmark)
  passesHalfThreshold: boolean; // Normalized > planetTotalBindus / 2
  isExalted: boolean;
  isOwnSign: boolean;
  isVargottama: boolean;
  hasDignityParadox: boolean; // Exalted or Vargottama yet weak Rotated BAV!
  paradoxNote: string | null;
  verdict: string;
}

export function evaluateRotatedBavDasha(
  planetName: string,
  natalEphemeris: EphemerisResult,
  av: AshtakavargaResult
): RotatedBavDashaReport {
  let bavPlanet: ClassicalSevenPlanet;
  let evaluatedViaDispositor = false;

  if ((CLASSICAL_SEVEN_PLANETS as readonly string[]).includes(planetName)) {
    bavPlanet = planetName as ClassicalSevenPlanet;
  } else {
    evaluatedViaDispositor = true;
    const nodeSign = natalEphemeris.planets[planetName]?.rashi?.index ?? 0;
    const lord = RASHI_NAMES[nodeSign]?.lord as ClassicalSevenPlanet | undefined;
    bavPlanet =
      lord && (CLASSICAL_SEVEN_PLANETS as readonly string[]).includes(lord) ? lord : "Saturn";
  }

  const planetObj = natalEphemeris.planets[bavPlanet];
  const natalSignIndex = planetObj ? planetObj.rashi.index : 0;
  const planetLon = planetObj ? planetObj.siderealLongitude : natalSignIndex * 30;
  const bav = av.bav[bavPlanet];
  const rashiBindus = bav?.rashiBindus ?? new Array(12).fill(0);
  const planetTotalBindus = bav?.totalBindus ?? rashiBindus.reduce((a, b) => a + b, 0);

  const ktOffsets = [0, 3, 4, 6, 8, 9]; // 1, 4, 5, 7, 9, 10 from planet
  const remOffsets = [1, 2, 5, 7, 10, 11]; // 2, 3, 6, 8, 11, 12 from planet

  const rotatedKendraTrikonaBindus = ktOffsets.reduce(
    (sum, off) => sum + (rashiBindus[(natalSignIndex + off) % 12] ?? 0),
    0
  );
  const rotatedRemainingBindus = remOffsets.reduce(
    (sum, off) => sum + (rashiBindus[(natalSignIndex + off) % 12] ?? 0),
    0
  );

  const rotatedPercent =
    planetTotalBindus > 0
      ? Math.round((rotatedKendraTrikonaBindus / planetTotalBindus) * 1000) / 10
      : 0;
  const passesLiteral24 = rotatedKendraTrikonaBindus > 24;
  const passesHalfThreshold = rotatedKendraTrikonaBindus > planetTotalBindus / 2;

  const isExalted = EXALTATION_SIGNS[bavPlanet] === natalSignIndex;
  const isOwnSign = RASHI_NAMES[natalSignIndex]?.lord === bavPlanet;
  const d9Sign = calculateVargaSign(planetLon, "D9");
  const isVargottama = d9Sign === natalSignIndex;

  const hasDignityParadox = (isExalted || isVargottama) && !passesHalfThreshold;
  const dignityLabels = [
    isExalted ? "Exalted" : null,
    isVargottama ? "Vargottama (D1=D9)" : null,
    isOwnSign ? "Own Sign" : null,
  ].filter(Boolean);

  const paradoxNote = hasDignityParadox
    ? `Dignity Paradox Alert: ${bavPlanet} is ${dignityLabels.join(" & ")}, yet its Rotated BAV holds only ${rotatedKendraTrikonaBindus}/${planetTotalBindus} (${rotatedPercent}%) in Kendra+Trikona from itself—explaining why this seemingly strong planet can deliver restrained Dasha results.`
    : null;

  const label = evaluatedViaDispositor ? `${planetName} (via ${bavPlanet})` : planetName;
  const verdict = passesHalfThreshold
    ? `${label} Rotated BAV concentrates ${rotatedKendraTrikonaBindus}/${planetTotalBindus} pts (${rotatedPercent}%, ${passesLiteral24 ? ">24" : "≤24 literal"}) in Kendra+Trikona from itself — strong Dasha delivery.`
    : `${label} Rotated BAV holds ${rotatedKendraTrikonaBindus}/${planetTotalBindus} pts (${rotatedPercent}%) in Kendra+Trikona from itself (<=50%) — moderate or uneven Dasha yield unless supported by transits.`;

  return {
    dashaPlanet: planetName,
    bavPlanetUsed: bavPlanet,
    evaluatedViaDispositor,
    natalSignIndex,
    natalSignName: RASHI_NAMES[natalSignIndex].englishName,
    planetTotalBindus,
    rotatedKendraTrikonaBindus,
    rotatedRemainingBindus,
    rotatedPercent,
    passesLiteral24,
    passesHalfThreshold,
    isExalted,
    isOwnSign,
    isVargottama,
    hasDignityParadox,
    paradoxNote,
    verdict,
  };
}

// ==========================================
// 5. SADE SATI MODULATED BY MOON'S BAV
// ==========================================

export interface SadeSatiPhaseMoonBav {
  phase: "rising" | "peak" | "setting";
  phaseLabel: string;
  houseFromMoon: 12 | 1 | 2;
  signIndex: number;
  signName: string;
  moonBavBindus: number;
  saturnBavBindus: number;
  savBindus: number;
  isActiveNow: boolean;
  phaseOutlook: "Positive Transition (5-8)" | "Balanced / Constructive (4)" | "Strained / Patience Needed (0-3)";
}

export interface SadeSatiMoonBavReport {
  natalMoonSignName: string;
  phases: [SadeSatiPhaseMoonBav, SadeSatiPhaseMoonBav, SadeSatiPhaseMoonBav];
  totalMoonBavAcross3Phases: number; // Out of 24 max (~12.25 average)
  overallSadeSatiQuality: "Rewarding / Positive Sade Sati" | "Mixed / Balanced Sade Sati" | "Demanding / Remedial Sade Sati";
  verdict: string;
}

export function evaluateSadeSatiMoonBav(
  natalEphemeris: EphemerisResult,
  av: AshtakavargaResult,
  transitEphemeris?: EphemerisResult
): SadeSatiMoonBavReport {
  const natalMoonSign = natalEphemeris.planets.Moon?.rashi?.index ?? 0;
  const transitSaturnSign = transitEphemeris?.planets.Saturn
    ? Math.floor((((transitEphemeris.planets.Saturn.siderealLongitude % 360) + 360) % 360) / 30)
    : -1;

  const specs: {
    phase: "rising" | "peak" | "setting";
    phaseLabel: string;
    houseFromMoon: 12 | 1 | 2;
    offset: number;
  }[] = [
    { phase: "rising", phaseLabel: "Phase 1: Rising (12th from Moon)", houseFromMoon: 12, offset: 11 },
    { phase: "peak", phaseLabel: "Phase 2: Peak (Over Natal Moon)", houseFromMoon: 1, offset: 0 },
    { phase: "setting", phaseLabel: "Phase 3: Setting (2nd from Moon)", houseFromMoon: 2, offset: 1 },
  ];

  const phases = specs.map((sp) => {
    const signIndex = (natalMoonSign + sp.offset) % 12;
    const moonBavBindus = av.bav.Moon?.rashiBindus[signIndex] ?? 0;
    const saturnBavBindus = av.bav.Saturn?.rashiBindus[signIndex] ?? 0;
    const savBindus = av.sarvaRashiBindus[signIndex] ?? 0;
    const phaseOutlook: SadeSatiPhaseMoonBav["phaseOutlook"] =
      moonBavBindus >= 5
        ? "Positive Transition (5-8)"
        : moonBavBindus === 4
        ? "Balanced / Constructive (4)"
        : "Strained / Patience Needed (0-3)";

    return {
      phase: sp.phase,
      phaseLabel: sp.phaseLabel,
      houseFromMoon: sp.houseFromMoon,
      signIndex,
      signName: RASHI_NAMES[signIndex].englishName,
      moonBavBindus,
      saturnBavBindus,
      savBindus,
      isActiveNow: transitSaturnSign === signIndex,
      phaseOutlook,
    };
  }) as [SadeSatiPhaseMoonBav, SadeSatiPhaseMoonBav, SadeSatiPhaseMoonBav];

  const totalMoonBavAcross3Phases = phases.reduce((sum, p) => sum + p.moonBavBindus, 0);
  const positiveCount = phases.filter((p) => p.moonBavBindus >= 5).length;

  let overallSadeSatiQuality: SadeSatiMoonBavReport["overallSadeSatiQuality"];
  let verdict: string;

  if (totalMoonBavAcross3Phases >= 14 || positiveCount >= 2) {
    overallSadeSatiQuality = "Rewarding / Positive Sade Sati";
    verdict = `Moon's BAV holds ${totalMoonBavAcross3Phases}/24 bindus across the 3 Sade Sati signs (${phases.map((p) => `${p.signName}: ${p.moonBavBindus}/8`).join(" • ")}). Per Manoj Kaushik's BVB rule, Sade Sati is NOT inherently harmful here—strong lunar bindus convert Saturn's cycle into career growth and positive life transitions.`;
  } else if (totalMoonBavAcross3Phases >= 11) {
    overallSadeSatiQuality = "Mixed / Balanced Sade Sati";
    verdict = `Moon's BAV holds ${totalMoonBavAcross3Phases}/24 bindus across the 3 Sade Sati signs (${phases.map((p) => `${p.signName}: ${p.moonBavBindus}/8`).join(" • ")}). Results vary by sub-phase—lean into phases with >=4 Moon bindus and pace commitments in weaker phases.`;
  } else {
    overallSadeSatiQuality = "Demanding / Remedial Sade Sati";
    verdict = `Moon's BAV holds ${totalMoonBavAcross3Phases}/24 bindus across the 3 Sade Sati signs (${phases.map((p) => `${p.signName}: ${p.moonBavBindus}/8`).join(" • ")}). Prioritize patience, emotional grounding, and consistent Saturn/Moon remedies during active phases.`;
  }

  return {
    natalMoonSignName: RASHI_NAMES[natalMoonSign].englishName,
    phases,
    totalMoonBavAcross3Phases,
    overallSadeSatiQuality,
    verdict,
  };
}

// ==========================================
// 6. ANNUAL HOUSE PROGRESSION + JUPITER SAV/BAV
// ==========================================

export interface AnnualAshtakavargaGrowthReport {
  completedAge: number;
  currentLifeYear: number;
  activeAnnualHouse: number;
  activeAnnualSignName: string;
  activeHouseSavBindus: number;
  isAnnualHouseStrong: boolean; // >= 28
  jupiterTransitSignName: string;
  jupiterTransitHouse: number;
  jupiterTransitBavBindus: number;
  jupiterTransitSignSav: number;
  jupiterAspectsOrOccupiesAnnualHouse: boolean;
  jupiterRelationLabel: string;
  growthRating: "Peak Growth Year" | "Steady Expansion Year" | "Measured Consolidation Year";
  synthesis: string;
}

export function evaluateAnnualAshtakavargaGrowth(
  natalEphemeris: EphemerisResult,
  birthDate: Date | string,
  targetDateOrAge: Date | number = new Date(),
  transitEphemeris?: EphemerisResult,
  precomputedAv?: AshtakavargaResult
): AnnualAshtakavargaGrowthReport {
  const av = precomputedAv ?? calculateAshtakavarga(natalEphemeris);
  const birth = birthDate instanceof Date ? birthDate : new Date(birthDate);
  const safeBirth = Number.isNaN(birth.getTime()) ? new Date(natalEphemeris.utcDate) : birth;
  const effectiveTarget =
    typeof targetDateOrAge === "number"
      ? Math.max(0, Math.floor(targetDateOrAge))
      : targetDateOrAge.getTime() < safeBirth.getTime()
      ? safeBirth
      : targetDateOrAge;

  const prog = calculateAnnualHouseProgression(natalEphemeris, safeBirth, effectiveTarget);
  const activeAnnualHouse = prog.activeHouse;
  const activeHouseSavBindus = av.sarvaHouseBindus[activeAnnualHouse - 1] ?? 0;
  const isAnnualHouseStrong = activeHouseSavBindus >= 28;

  const activeTransit = transitEphemeris ?? natalEphemeris;
  const jupLon = (((activeTransit.planets.Jupiter?.siderealLongitude ?? 0) % 360) + 360) % 360;
  const jupSign = Math.floor(jupLon / 30);
  const jupHouse = ((jupSign - av.lagnaRashiIndex + 12) % 12) + 1;
  const jupBav = av.bav.Jupiter?.rashiBindus[jupSign] ?? 0;
  const jupSignSav = av.sarvaRashiBindus[jupSign] ?? 0;

  const diffFromJup = (activeAnnualHouse - jupHouse + 12) % 12;
  let jupiterRelationLabel = "No Direct Transit Drishti";
  let jupiterAspectsOrOccupiesAnnualHouse = false;
  if (diffFromJup === 0) {
    jupiterAspectsOrOccupiesAnnualHouse = true;
    jupiterRelationLabel = "Direct Occupancy (Jupiter in Active Annual House)";
  } else if (diffFromJup === 4) {
    jupiterAspectsOrOccupiesAnnualHouse = true;
    jupiterRelationLabel = "5th Special Trine Aspect (Guru Panchama Drishti)";
  } else if (diffFromJup === 6) {
    jupiterAspectsOrOccupiesAnnualHouse = true;
    jupiterRelationLabel = "7th Direct Aspect (Guru Saptama Drishti)";
  } else if (diffFromJup === 8) {
    jupiterAspectsOrOccupiesAnnualHouse = true;
    jupiterRelationLabel = "9th Special Trine Aspect (Guru Navama Drishti)";
  }

  let growthRating: AnnualAshtakavargaGrowthReport["growthRating"];
  if (isAnnualHouseStrong && (jupBav >= 5 || jupiterAspectsOrOccupiesAnnualHouse)) {
    growthRating = "Peak Growth Year";
  } else if (isAnnualHouseStrong || jupBav >= 4 || jupiterAspectsOrOccupiesAnnualHouse) {
    growthRating = "Steady Expansion Year";
  } else {
    growthRating = "Measured Consolidation Year";
  }

  const synthesis = `Life Year ${prog.lifeYear} activates House ${activeAnnualHouse} (${prog.rashiName}, SAV ${activeHouseSavBindus} ${isAnnualHouseStrong ? "≥28" : "<28"}), paired with Transit Jupiter in House ${jupHouse} (${RASHI_NAMES[jupSign].englishName}, Jupiter BAV ${jupBav}/8, SAV ${jupSignSav}) — ${jupiterRelationLabel}.`;

  return {
    completedAge: prog.completedAge,
    currentLifeYear: prog.lifeYear,
    activeAnnualHouse,
    activeAnnualSignName: prog.rashiName,
    activeHouseSavBindus,
    isAnnualHouseStrong,
    jupiterTransitSignName: RASHI_NAMES[jupSign].englishName,
    jupiterTransitHouse: jupHouse,
    jupiterTransitBavBindus: jupBav,
    jupiterTransitSignSav: jupSignSav,
    jupiterAspectsOrOccupiesAnnualHouse,
    jupiterRelationLabel,
    growthRating,
    synthesis,
  };
}

// ==========================================
// 7. SHODHYA PINDA MOD-27 SENSITIVE NAKSHATRA TRIGGERS
// ==========================================

export interface ShodhyaPindaNakshatraTrigger {
  planetId: ClassicalSevenPlanet;
  planetSymbol: string;
  lifeDomain: string;
  houseFromPlanet: number; // e.g., 9th from Sun for father, 4th from Moon for mother
  relevantSignIndex: number;
  relevantSignName: string;
  shodhyaPinda: number;
  ekadhipatyaReducedBindu: number;
  rawBavBindu: number;
  reducedToZero: boolean;
  formulaText: string;
  primaryNakshatraNumber: number | null; // 1..27 (Ashwini..Revati)
  primaryNakshatraName: string | null;
  trinalNakshatras: { number: number; name: string; role: "Primary (1st)" | "Trine (10th)" | "Trine (19th)" }[];
  rawFallbackReference: string | null;
  activeSlowTransitHits: string[]; // e.g. ["Saturn in Revati (Trine 19th)"]
  isTriggeredNow: boolean;
}

const SHODHYA_DOMAIN_RULES: {
  planetId: ClassicalSevenPlanet;
  houseFromPlanet: number;
  lifeDomain: string;
}[] = [
  { planetId: "Sun", houseFromPlanet: 9, lifeDomain: "Father, Mentors & Authority (9th from Sun)" },
  { planetId: "Moon", houseFromPlanet: 4, lifeDomain: "Mother, Home & Emotional Peace (4th from Moon)" },
  { planetId: "Mars", houseFromPlanet: 4, lifeDomain: "Landed Property, Courage & Siblings (4th from Mars)" },
  { planetId: "Mercury", houseFromPlanet: 10, lifeDomain: "Career, Commerce & Intellect (10th from Mercury)" },
  { planetId: "Jupiter", houseFromPlanet: 5, lifeDomain: "Children, Wisdom & Honors (5th from Jupiter)" },
  { planetId: "Venus", houseFromPlanet: 7, lifeDomain: "Spouse, Marriage & Partnerships (7th from Venus)" },
  { planetId: "Saturn", houseFromPlanet: 8, lifeDomain: "Longevity, Transformations & Milestones (8th from Saturn)" },
];

function computeMod27Nakshatra(pinda: number, multiplier: number): number {
  const product = pinda * multiplier;
  const rem = product % 27;
  return rem === 0 ? 27 : rem; // 1..27
}

export function evaluateShodhyaPindaNakshatraTriggers(
  natalEphemeris: EphemerisResult,
  transitEphemeris?: EphemerisResult,
  precomputedAv?: AshtakavargaResult,
  precomputedPatel?: PatelAshtakavargaAnalysis
): ShodhyaPindaNakshatraTrigger[] {
  const av = precomputedAv ?? calculateAshtakavarga(natalEphemeris);
  const patel = precomputedPatel ?? evaluatePatelAshtakavarga(natalEphemeris, transitEphemeris);
  const activeTransit = transitEphemeris ?? natalEphemeris;

  const slowTransits: { name: string; nakIdx: number; nakName: string }[] = ["Saturn", "Jupiter"]
    .map((pName) => {
      const p = activeTransit.planets[pName];
      if (!p) return null;
      const norm = ((p.siderealLongitude % 360) + 360) % 360;
      const nakIdx = Math.min(26, Math.floor(norm / (360 / 27)));
      return {
        name: pName,
        nakIdx,
        nakName: NAKSHATRA_NAMES[nakIdx]?.sanskritName || "Ashwini",
      };
    })
    .filter((x): x is { name: string; nakIdx: number; nakName: string } => Boolean(x));

  return SHODHYA_DOMAIN_RULES.map((rule) => {
    const sp = patel.shodhyaPindas.find((p) => p.planetName === rule.planetId);
    const shodhyaPinda = sp?.shodhyaPinda ?? 0;
    const planetSign = natalEphemeris.planets[rule.planetId]?.rashi?.index ?? 0;
    const relevantSignIndex = (planetSign + rule.houseFromPlanet - 1) % 12;
    const relevantSignName = RASHI_NAMES[relevantSignIndex].englishName;

    const ekadhipatyaReducedBindu = sp?.ekadhipatyaReducedBindus[relevantSignIndex] ?? 0;
    const rawBavBindu = av.bav[rule.planetId]?.rashiBindus[relevantSignIndex] ?? 0;
    const reducedToZero = ekadhipatyaReducedBindu === 0;

    let primaryNakshatraNumber: number | null = null;
    let primaryNakshatraName: string | null = null;
    let trinalNakshatras: ShodhyaPindaNakshatraTrigger["trinalNakshatras"] = [];
    let formulaText: string;
    let rawFallbackReference: string | null = null;
    const activeSlowTransitHits: string[] = [];

    if (!reducedToZero && shodhyaPinda > 0) {
      primaryNakshatraNumber = computeMod27Nakshatra(shodhyaPinda, ekadhipatyaReducedBindu);
      const idx0 = primaryNakshatraNumber - 1;
      const idx1 = (idx0 + 9) % 27;
      const idx2 = (idx0 + 18) % 27;

      primaryNakshatraName = NAKSHATRA_NAMES[idx0]?.sanskritName || "Ashwini";
      trinalNakshatras = [
        { number: idx0 + 1, name: NAKSHATRA_NAMES[idx0].sanskritName, role: "Primary (1st)" },
        { number: idx1 + 1, name: NAKSHATRA_NAMES[idx1].sanskritName, role: "Trine (10th)" },
        { number: idx2 + 1, name: NAKSHATRA_NAMES[idx2].sanskritName, role: "Trine (19th)" },
      ];

      const prod = shodhyaPinda * ekadhipatyaReducedBindu;
      formulaText = `(${shodhyaPinda} × ${ekadhipatyaReducedBindu}) = ${prod} → mod 27 = #${primaryNakshatraNumber} (${primaryNakshatraName})`;

      for (const tr of slowTransits) {
        const match = trinalNakshatras.find((tn) => tn.number - 1 === tr.nakIdx);
        if (match) {
          activeSlowTransitHits.push(`${tr.name} transiting ${match.name} (${match.role})`);
        }
      }
    } else {
      formulaText = `Ekadhipatya Shodhana reduced ${relevantSignName} (${rule.houseFromPlanet}th from ${rule.planetId}) to 0 bindus`;
      if (rawBavBindu > 0 && shodhyaPinda > 0) {
        const rawNum = computeMod27Nakshatra(shodhyaPinda, rawBavBindu);
        const rawName = NAKSHATRA_NAMES[rawNum - 1]?.sanskritName || "Ashwini";
        rawFallbackReference = `Unreduced BAV reference (${shodhyaPinda} × ${rawBavBindu} mod 27): #${rawNum} ${rawName}`;
      }
    }

    return {
      planetId: rule.planetId,
      planetSymbol: GRAHA_METADATA[rule.planetId]?.symbol || "★",
      lifeDomain: rule.lifeDomain,
      houseFromPlanet: rule.houseFromPlanet,
      relevantSignIndex,
      relevantSignName,
      shodhyaPinda,
      ekadhipatyaReducedBindu,
      rawBavBindu,
      reducedToZero,
      formulaText,
      primaryNakshatraNumber,
      primaryNakshatraName,
      trinalNakshatras,
      rawFallbackReference,
      activeSlowTransitHits,
      isTriggeredNow: activeSlowTransitHits.length > 0,
    };
  });
}

// ==========================================
// 8. MASTER ASHTAKAVARGA SECRETS SYNTHESIS
// ==========================================

export interface AshtakavargaSecretsReport {
  fourKhandas: FourKhandasReport;
  prastaraSecrets: PrastaraSecretsReport;
  housePairComparisons: SavHousePairComparison[];
  rotatedSevenPlanetDasha: RotatedBavDashaReport[];
  sadeSatiMoonBav: SadeSatiMoonBavReport;
  annualGrowth: AnnualAshtakavargaGrowthReport;
  shodhyaPindaTriggers: ShodhyaPindaNakshatraTrigger[];
}

export function generateAshtakavargaSecretsReport(
  natalEphemeris: EphemerisResult,
  transitEphemeris?: EphemerisResult,
  birthDate?: Date | string,
  targetDate: Date = new Date(),
  precomputedAv?: AshtakavargaResult
): AshtakavargaSecretsReport {
  const av = precomputedAv ?? calculateAshtakavarga(natalEphemeris);
  const effectiveBirth = birthDate ?? natalEphemeris.utcDate;

  const fourKhandas = evaluateFourKhandas(av);
  const prastaraSecrets = evaluatePrastaraSecrets(natalEphemeris, av, transitEphemeris, targetDate);
  const housePairComparisons = evaluateHousePairComparisons(av);
  const rotatedSevenPlanetDasha = CLASSICAL_SEVEN_PLANETS.map((p) =>
    evaluateRotatedBavDasha(p, natalEphemeris, av)
  );
  const sadeSatiMoonBav = evaluateSadeSatiMoonBav(natalEphemeris, av, transitEphemeris);
  const annualGrowth = evaluateAnnualAshtakavargaGrowth(
    natalEphemeris,
    effectiveBirth,
    targetDate,
    transitEphemeris,
    av
  );
  const shodhyaPindaTriggers = evaluateShodhyaPindaNakshatraTriggers(
    natalEphemeris,
    transitEphemeris,
    av
  );

  return {
    fourKhandas,
    prastaraSecrets,
    housePairComparisons,
    rotatedSevenPlanetDasha,
    sadeSatiMoonBav,
    annualGrowth,
    shodhyaPindaTriggers,
  };
}
