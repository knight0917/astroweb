/**
 * Bharatiya Vidya Bhavan (BVB) / R.C. Dadwal Predictive Ashtakavarga Engine
 *
 * Built strictly on the classical Parashari 337-bindu SAV standard
 * (Lagna BAV 49 bindus kept strictly separate from SAV — resolving the
 * North Indian 376/386 duplication error).
 *
 * Implements:
 *  1. Kendra + Trikona (1,4,5,7,9,10) vs. Remaining Houses (2,3,6,8,11,12) Balance (Lord Rama Rule)
 *  2. Bindu-Shunya (0-Point) BAV Alert Radar (Natal Occupancy, Lordship & Active Transit Collisions)
 *  3. Lagna BAV Health & Personal Freedom Reading (Nehru Status-vs-Freedom Rule)
 *  4. 2-Step 8th House vs. Lagna Resilience Cross-Check (SAV verified by Lagna BAV — non-fatalistic)
 *  5. 3-Pillar Dasha Timing via BAV (Own Natal >= 5, Owned Houses, 10th-from-Lord >= 5)
 *  6. Live Transit SAV (<28 / >=28), BAV (0-8) & 8-Kakshya (3°45') Micro-Transit Telemetry
 *  7. Peak-Bindu BAV Remedies (5-6+ Bindu Sign Anchoring, Lagna Association, Mirror Anchor & Seva)
 *  8. Marriage-Time Kakshya Dynamics Analyzer (Saturn, Jupiter, Mars, Sun, Venus, Mercury, Moon, Lagna)
 */

import { AyanamshaType, EphemerisResult, GeoLocation, HouseSystem, NodeType } from "./types";
import { GRAHA_METADATA, RASHI_NAMES } from "./constants";
import { AshtakavargaResult, calculateAshtakavarga } from "./ashtakavarga";
import { calculateVedicEphemeris } from "./ephemeris";
import { calculateVimshottariDasha } from "./dasha";

export type ClassicalSevenPlanet =
  | "Sun"
  | "Moon"
  | "Mars"
  | "Mercury"
  | "Jupiter"
  | "Venus"
  | "Saturn";

export const CLASSICAL_SEVEN_PLANETS: readonly ClassicalSevenPlanet[] = [
  "Sun",
  "Moon",
  "Mars",
  "Mercury",
  "Jupiter",
  "Venus",
  "Saturn",
] as const;

export const KAKSHYA_LORDS_ORDER = [
  "Saturn",
  "Jupiter",
  "Mars",
  "Sun",
  "Venus",
  "Mercury",
  "Moon",
  "Ascendant",
] as const;

export type KakshyaLordName = (typeof KAKSHYA_LORDS_ORDER)[number];

const HOUSE_LABELS: Record<number, string> = {
  1: "1st (Lagna / Self)",
  2: "2nd (Wealth / Family)",
  3: "3rd (Courage / Siblings)",
  4: "4th (Home / Comfort)",
  5: "5th (Intellect / Progeny)",
  6: "6th (Service / Obstacles)",
  7: "7th (Marriage / Trade)",
  8: "8th (Longevity / Crisis)",
  9: "9th (Dharma / Fortune)",
  10: "10th (Career / Status)",
  11: "11th (Gains / Network)",
  12: "12th (Losses / Solitude)",
};

const PLANET_DIRECTION_SIGN_HINTS: Record<number, { direction: string; sevaFocus: string }> = {
  0: { direction: "East", sevaFocus: "Active volunteer service or supporting youth/athletic welfare" },
  1: { direction: "South", sevaFocus: "Serving nutritious meals (Annadanam / Langar seva)" },
  2: { direction: "West", sevaFocus: "Mentoring students, sharing books, or community communication service" },
  3: { direction: "North", sevaFocus: "Water distribution (Piau seva), maternal care, or elder support" },
  4: { direction: "East", sevaFocus: "Civic leadership seva, lighting temple lamps, or honoring mentors" },
  5: { direction: "South", sevaFocus: "Healthcare volunteering, cleanliness drives, or helping service workers" },
  6: { direction: "West", sevaFocus: "Mediating harmony, supporting artisans, or community charity" },
  7: { direction: "North", sevaFocus: "Anonymous crisis relief, blood/medical support, or quiet temple seva" },
  8: { direction: "East", sevaFocus: "Teaching, Gurdwara/temple seva, or supporting spiritual education" },
  9: { direction: "South", sevaFocus: "Supporting laborers, shoe/blanket seva, or disciplined physical service" },
  10: { direction: "West", sevaFocus: "Selfless community kitchen / Gurdwara seva (Langar & Kar Seva) without ego" },
  11: { direction: "North", sevaFocus: "Hospital/shelter seva, meditation retreats, or silent charitable giving" },
};

// ==========================================
// 1. KAKSHYA UTILITIES & MARRIAGE PROFILES
// ==========================================

export interface KakshyaPositionInfo {
  kakshyaNumber: number; // 1..8
  kakshyaIndex: number; // 0..7
  lord: KakshyaLordName;
  contributorKey: string; // "saturn" .. "moon" | "lagna"
  degreeInSign: number;
  degreeSpan: string;
}

export function getKakshyaInfo(siderealLongitude: number): KakshyaPositionInfo {
  const norm = ((siderealLongitude % 360) + 360) % 360;
  const degreeInSign = norm % 30;
  const kakshyaIndex = Math.min(7, Math.floor(degreeInSign / 3.75));
  const lord = KAKSHYA_LORDS_ORDER[kakshyaIndex];
  const startDeg = (kakshyaIndex * 3.75).toFixed(2);
  const endDeg = ((kakshyaIndex + 1) * 3.75).toFixed(2);
  return {
    kakshyaNumber: kakshyaIndex + 1,
    kakshyaIndex,
    lord,
    contributorKey: lord === "Ascendant" ? "lagna" : lord.toLowerCase(),
    degreeInSign: Math.round(degreeInSign * 100) / 100,
    degreeSpan: `${startDeg}° – ${endDeg}°`,
  };
}

export function getPrastarakaBindu(
  av: AshtakavargaResult,
  bavEntityId: ClassicalSevenPlanet | "Lagna",
  signIndex: number,
  contributorKey: string
): boolean {
  const normSign = ((signIndex % 12) + 12) % 12;
  const detail = av.bav[bavEntityId];
  if (!detail?.matrix?.[contributorKey]) return false;
  return detail.matrix[contributorKey][normSign] === 1;
}

export interface MarriageKakshyaDynamicProfile {
  lord: KakshyaLordName;
  archetype: string;
  tone: "Harmonious" | "Balanced" | "Dynamic / Friction" | "Cooling / Demanding";
  relationalDynamic: string;
  practicalCounsel: string;
}

export const MARRIAGE_KAKSHYA_PROFILES: Record<KakshyaLordName, MarriageKakshyaDynamicProfile> = {
  Saturn: {
    lord: "Saturn",
    archetype: "Emotional Distance & Duty-First Bonding",
    tone: "Cooling / Demanding",
    relationalDynamic:
      "Saturn's Kakshya brings longevity through responsibility, yet tends to introduce emotional coldness or formal distance later in married life (R.C. Dadwal BVB principle).",
    practicalCounsel:
      "Schedule deliberate emotional warmth, shared leisure, and appreciative expression so duty never replaces affection.",
  },
  Jupiter: {
    lord: "Jupiter",
    archetype: "Dharmic Harmony & Mutual Grace",
    tone: "Harmonious",
    relationalDynamic:
      "Jupiter's Kakshya blesses marriage with philosophical harmony, mutual respect, ethical alignment, and enduring goodwill.",
    practicalCounsel:
      "Protect shared values, spiritual learning, and family mentorship as the natural anchor of marital joy.",
  },
  Mars: {
    lord: "Mars",
    archetype: "Power Struggles (\"Two Commanders-in-Chief\")",
    tone: "Dynamic / Friction",
    relationalDynamic:
      "Mars's Kakshya energizes high drive and passion, but creates head-to-head control battles—acting like two commanders-in-chief competing for leadership.",
    practicalCounsel:
      "Divide household and financial domains clearly so neither partner steps on the other's authority; channel energy into joint goals.",
  },
  Sun: {
    lord: "Sun",
    archetype: "Ego Clashes & Pride Sensitivity",
    tone: "Dynamic / Friction",
    relationalDynamic:
      "Sun's Kakshya brings dignity and visible stature, yet heightens ego clashes, pride sensitivity, and reluctance to yield during disagreements.",
    practicalCounsel:
      "Replace score-keeping with mutual public respect and private humility; never escalate conflict in front of extended family.",
  },
  Venus: {
    lord: "Venus",
    archetype: "Romantic Warmth & Comfort Harmony",
    tone: "Harmonious",
    relationalDynamic:
      "Venus's Kakshya nurtures romance, aesthetic enjoyment, mutual tenderness, and domestic comfort.",
    practicalCounsel:
      "Maintain balance between luxury/pleasure and practical financial discipline.",
  },
  Mercury: {
    lord: "Mercury",
    archetype: "Friendship, Wit & Intellectual Rapport",
    tone: "Harmonious",
    relationalDynamic:
      "Mercury's Kakshya builds marriage on conversation, adaptability, humor, and collaborative problem-solving.",
    practicalCounsel:
      "Avoid over-analyzing emotions; back verbal clarity with consistent emotional follow-through.",
  },
  Moon: {
    lord: "Moon",
    archetype: "Nurturing Closeness & Emotional Sensitivity",
    tone: "Balanced",
    relationalDynamic:
      "Moon's Kakshya deepens care, home attachment, and intuitive empathy, though moods fluctuate quickly when stressed.",
    practicalCounsel:
      "Anchor communication in calm routines and avoid making permanent promises or arguments during emotional highs/lows.",
  },
  Ascendant: {
    lord: "Ascendant",
    archetype: "Individualistic & Self-Directed Pacing",
    tone: "Balanced",
    relationalDynamic:
      "Lagna Kakshya emphasizes strong personal autonomy and self-identity inside the union.",
    practicalCounsel:
      "Honor each partner's personal growth space while aligning on core life milestones.",
  },
};

// ==========================================
// 2. KENDRA + TRIKONA VS. REMAINING HOUSES
// ==========================================

export interface KendraTrikonaBalance {
  kendraTrikonaHouses: number[]; // [1, 4, 5, 7, 9, 10]
  remainingHouses: number[]; // [2, 3, 6, 8, 11, 12]
  kendraTrikonaBreakdown: { house: number; bindus: number }[];
  remainingBreakdown: { house: number; bindus: number }[];
  kendraTrikonaTotal: number;
  remainingTotal: number;
  grandTotal: number; // Strictly 337
  kendraTrikonaPercent: number;
  remainingPercent: number;
  margin: number; // Math.abs(kendraTrikonaTotal - remainingTotal)
  dominantGroup: "kendra_trikona" | "remaining";
  archetypeTitle: string;
  classicalVerdict: string;
  lordRamaBenchmarkNote: string;
}

export function evaluateKendraTrikonaBalance(av: AshtakavargaResult): KendraTrikonaBalance {
  const ktHouses = [1, 4, 5, 7, 9, 10];
  const remHouses = [2, 3, 6, 8, 11, 12];

  const kendraTrikonaBreakdown = ktHouses.map((h) => ({
    house: h,
    bindus: av.sarvaHouseBindus[h - 1] ?? 0,
  }));
  const remainingBreakdown = remHouses.map((h) => ({
    house: h,
    bindus: av.sarvaHouseBindus[h - 1] ?? 0,
  }));

  const kendraTrikonaTotal = kendraTrikonaBreakdown.reduce((sum, x) => sum + x.bindus, 0);
  const remainingTotal = remainingBreakdown.reduce((sum, x) => sum + x.bindus, 0);
  const grandTotal = kendraTrikonaTotal + remainingTotal;
  const margin = Math.abs(kendraTrikonaTotal - remainingTotal);
  const dominantGroup = kendraTrikonaTotal > remainingTotal ? "kendra_trikona" : "remaining";

  const kendraTrikonaPercent = grandTotal > 0 ? Math.round((kendraTrikonaTotal / grandTotal) * 1000) / 10 : 50;
  const remainingPercent = Math.round((100 - kendraTrikonaPercent) * 10) / 10;

  const archetypeTitle =
    dominantGroup === "kendra_trikona"
      ? "Orthodox Dharmic & Direct Prosperity"
      : "Strategic & Unconventional Dharmic Execution";

  const classicalVerdict =
    dominantGroup === "kendra_trikona"
      ? `Kendra & Trikona houses (1, 4, 5, 7, 9, 10) hold ${kendraTrikonaTotal} bindus vs. ${remainingTotal} in the remaining houses (+${margin}). Per Sage Parashara & BVB principles, the native naturally accumulates stability, wealth, and status by following traditional, transparent, rule-bound dharma.`
      : `Remaining houses (2, 3, 6, 8, 11, 12) hold ${remainingTotal} bindus vs. ${kendraTrikonaTotal} in Kendra & Trikona (+${margin}). Per R.C. Dadwal's BVB principle (illustrated via Lord Rama's chart: 157 vs. 180), the native will go to extraordinary lengths and deploy sharp, unconventional strategy whenever required to fulfill a righteous purpose.`;

  const lordRamaBenchmarkNote =
    "BVB Benchmark (Lord Rama's Horoscope): Kendra+Trikona = 157 vs. Remaining = 180 — showing righteous purpose fulfilled through strategic, unconventional action when orthodox methods alone do not suffice.";

  return {
    kendraTrikonaHouses: ktHouses,
    remainingHouses: remHouses,
    kendraTrikonaBreakdown,
    remainingBreakdown,
    kendraTrikonaTotal,
    remainingTotal,
    grandTotal,
    kendraTrikonaPercent,
    remainingPercent,
    margin,
    dominantGroup,
    archetypeTitle,
    classicalVerdict,
    lordRamaBenchmarkNote,
  };
}

// ==========================================
// 3. ZERO-POINT (BINDU-SHUNYA) BAV RADAR
// ==========================================

export interface ZeroBinduAlert {
  planetId: ClassicalSevenPlanet;
  planetSymbol: string;
  signIndex: number;
  signName: string;
  houseNumber: number;
  houseLabel: string;
  ownedHouses: number[];
  isNatalOccupied: boolean;
  isOwnedHouse: boolean;
  isCurrentlyTransited: boolean;
  severity: "Critical" | "High" | "Watch";
  collisionTags: string[];
  interpretation: string;
}

export function evaluateZeroBinduAlerts(
  natalEphemeris: EphemerisResult,
  av: AshtakavargaResult,
  transitEphemeris?: EphemerisResult
): ZeroBinduAlert[] {
  const lagnaIdx = av.lagnaRashiIndex;
  const alerts: ZeroBinduAlert[] = [];

  for (const pId of CLASSICAL_SEVEN_PLANETS) {
    const bav = av.bav[pId];
    if (!bav) continue;

    const natalSign = natalEphemeris.planets[pId]?.rashi?.index ?? -1;
    const transitSign = transitEphemeris?.planets[pId]
      ? Math.floor((((transitEphemeris.planets[pId].siderealLongitude % 360) + 360) % 360) / 30)
      : -1;

    const ownedHouses: number[] = [];
    for (let h = 1; h <= 12; h++) {
      const sIdx = (lagnaIdx + h - 1) % 12;
      if (RASHI_NAMES[sIdx].lord === pId) ownedHouses.push(h);
    }

    for (let h = 1; h <= 12; h++) {
      const sIdx = (lagnaIdx + h - 1) % 12;
      if (bav.rashiBindus[sIdx] !== 0) continue;

      const isNatalOccupied = natalSign === sIdx;
      const isOwnedHouse = ownedHouses.includes(h);
      const isCurrentlyTransited = transitSign === sIdx;

      const collisionTags: string[] = [];
      if (isNatalOccupied) collisionTags.push("Natal Occupancy");
      if (isOwnedHouse) collisionTags.push("Own Lordship House");
      if (isCurrentlyTransited) collisionTags.push("Active Transit Now");
      if (collisionTags.length === 0) collisionTags.push("Transit Watch Zone");

      let severity: ZeroBinduAlert["severity"] = "Watch";
      if (isNatalOccupied || isOwnedHouse || isCurrentlyTransited) {
        severity = "Critical";
      } else if ([1, 2, 5, 7, 10].includes(h)) {
        severity = "High";
      }

      const ownedStr = ownedHouses.length > 0 ? `House${ownedHouses.length > 1 ? "s" : ""} ${ownedHouses.join(" & ")}` : "its domains";
      let interpretation = `${pId} (ruler of ${ownedStr}) holds 0 bindus in ${RASHI_NAMES[sIdx].englishName} (${HOUSE_LABELS[h]}).`;
      if (isNatalOccupied) {
        interpretation += ` Because ${pId} sits here natally, matters of ${HOUSE_LABELS[h]} and ${ownedStr} require deliberate protection during ${pId}'s Dasha or adverse transits.`;
      } else if (isCurrentlyTransited) {
        interpretation += ` ${pId} is actively transiting this 0-bindu zone right now — avoid high-risk commitments tied to ${ownedStr} until it exits ${RASHI_NAMES[sIdx].englishName}.`;
      } else if (isOwnedHouse) {
        interpretation += ` Because ${pId} owns this house, exercise caution during ${pId} periods and strengthen via ${pId}'s peak-bindu sign.`;
      } else {
        interpretation += ` Flagged as a Bindu-Shunya transit corridor: avoid speculative decisions tied to ${ownedStr} whenever ${pId} transits ${RASHI_NAMES[sIdx].englishName}.`;
      }

      alerts.push({
        planetId: pId,
        planetSymbol: GRAHA_METADATA[pId]?.symbol || "★",
        signIndex: sIdx,
        signName: RASHI_NAMES[sIdx].englishName,
        houseNumber: h,
        houseLabel: HOUSE_LABELS[h],
        ownedHouses,
        isNatalOccupied,
        isOwnedHouse,
        isCurrentlyTransited,
        severity,
        collisionTags,
        interpretation,
      });
    }
  }

  const rank: Record<ZeroBinduAlert["severity"], number> = { Critical: 0, High: 1, Watch: 2 };
  alerts.sort((a, b) => rank[a.severity] - rank[b.severity] || a.houseNumber - b.houseNumber);
  return alerts;
}

// ==========================================
// 4. DASHA 3-PILLAR BAV EVALUATOR
// ==========================================

export interface OwnedHouseBavDetail {
  houseNumber: number;
  signIndex: number;
  signName: string;
  bindus: number;
}

export interface DashaLordBavEvaluation {
  dashaPlanet: string;
  bavPlanetUsed: ClassicalSevenPlanet;
  evaluatedViaDispositor: boolean;
  dispositorNote: string | null;
  natalSignIndex: number;
  natalSignName: string;
  natalHouseNumber: number;
  ownPlacementBindus: number; // Pillar 1 (>= 5 pass)
  ownPlacementPass: boolean;
  ownedHouses: OwnedHouseBavDetail[]; // Pillar 2
  ownedHousesAverage: number;
  ownedHousesPass: boolean;
  tenthFromPlanetSignIndex: number;
  tenthFromPlanetSignName: string;
  tenthFromPlanetHouseFromLagna: number;
  tenthFromPlanetBindus: number; // Pillar 3 (>= 5 pass)
  tenthFromPlanetPass: boolean;
  tenthHouseFromLagnaBindus: number; // Nehru VIP-status cross-check
  pillarsPassed: number; // 0..3
  deliveryTier: "Supreme Delivery" | "Strong Delivery" | "Moderate / Mixed" | "Strained / Remedial";
  verdict: string;
}

function resolveBavPlanet(
  planetName: string,
  natalEphemeris: EphemerisResult
): { bavPlanet: ClassicalSevenPlanet; viaDispositor: boolean; note: string | null } {
  if ((CLASSICAL_SEVEN_PLANETS as readonly string[]).includes(planetName)) {
    return { bavPlanet: planetName as ClassicalSevenPlanet, viaDispositor: false, note: null };
  }
  const node = natalEphemeris.planets[planetName];
  const nodeSignIdx = node ? node.rashi.index : 0;
  const dispositor = RASHI_NAMES[nodeSignIdx]?.lord as ClassicalSevenPlanet | undefined;
  const safeDisp: ClassicalSevenPlanet =
    dispositor && (CLASSICAL_SEVEN_PLANETS as readonly string[]).includes(dispositor)
      ? dispositor
      : "Saturn";
  return {
    bavPlanet: safeDisp,
    viaDispositor: true,
    note: `${planetName} has no standalone BPHS BAV matrix; evaluated via its sign dispositor ${safeDisp} (${RASHI_NAMES[nodeSignIdx].englishName}).`,
  };
}

export function evaluateDashaLordBav(
  planetName: string,
  natalEphemeris: EphemerisResult,
  av: AshtakavargaResult
): DashaLordBavEvaluation {
  const lagnaIdx = av.lagnaRashiIndex;
  const { bavPlanet, viaDispositor, note } = resolveBavPlanet(planetName, natalEphemeris);
  const bav = av.bav[bavPlanet];

  const planetObj = natalEphemeris.planets[bavPlanet];
  const natalSignIndex = planetObj ? planetObj.rashi.index : 0;
  const natalHouseNumber = ((natalSignIndex - lagnaIdx + 12) % 12) + 1;

  // Pillar 1: Dasha lord's own BAV bindus at its natal sign (>= 5)
  const ownPlacementBindus = bav?.rashiBindus[natalSignIndex] ?? 0;
  const ownPlacementPass = ownPlacementBindus >= 5;

  // Pillar 2: BAV bindus in the houses owned by the Dasha lord
  const ownedHouses: OwnedHouseBavDetail[] = [];
  for (let h = 1; h <= 12; h++) {
    const sIdx = (lagnaIdx + h - 1) % 12;
    if (RASHI_NAMES[sIdx].lord === bavPlanet) {
      ownedHouses.push({
        houseNumber: h,
        signIndex: sIdx,
        signName: RASHI_NAMES[sIdx].englishName,
        bindus: bav?.rashiBindus[sIdx] ?? 0,
      });
    }
  }
  const ownedHousesAverage =
    ownedHouses.length > 0
      ? Math.round((ownedHouses.reduce((s, o) => s + o.bindus, 0) / ownedHouses.length) * 10) / 10
      : 0;
  const ownedHousesPass =
    ownedHousesAverage >= 4.5 ||
    (ownedHouses.some((o) => o.bindus >= 5) && ownedHouses.every((o) => o.bindus >= 4));

  // Pillar 3: 10th house counted FROM the Dasha lord (>= 5)
  const tenthFromPlanetSignIndex = (natalSignIndex + 9) % 12;
  const tenthFromPlanetHouseFromLagna = ((tenthFromPlanetSignIndex - lagnaIdx + 12) % 12) + 1;
  const tenthFromPlanetBindus = bav?.rashiBindus[tenthFromPlanetSignIndex] ?? 0;
  const tenthFromPlanetPass = tenthFromPlanetBindus >= 5;

  // Also capture 10th house from Lagna in this planet's BAV (for Nehru rule)
  const tenthHouseFromLagnaBindus = bav?.houseBindus[9] ?? 0;

  const pillarsPassed =
    (ownPlacementPass ? 1 : 0) + (ownedHousesPass ? 1 : 0) + (tenthFromPlanetPass ? 1 : 0);

  let deliveryTier: DashaLordBavEvaluation["deliveryTier"];
  if (ownPlacementBindus === 0 || tenthFromPlanetBindus === 0) {
    deliveryTier = "Strained / Remedial";
  } else if (pillarsPassed === 3) {
    deliveryTier = "Supreme Delivery";
  } else if (pillarsPassed === 2) {
    deliveryTier = "Strong Delivery";
  } else if (pillarsPassed === 1) {
    deliveryTier = "Moderate / Mixed";
  } else {
    deliveryTier = "Strained / Remedial";
  }

  const label = viaDispositor ? `${planetName} (via dispositor ${bavPlanet})` : planetName;
  const verdict =
    deliveryTier === "Supreme Delivery"
      ? `${label} passes all 3 BVB Dasha BAV pillars: ${ownPlacementBindus}/8 in natal sign, avg ${ownedHousesAverage}/8 in owned houses, and ${tenthFromPlanetBindus}/8 in the 10th from itself — strong, visible karmic results.`
      : deliveryTier === "Strong Delivery"
      ? `${label} clears ${pillarsPassed}/3 BAV pillars (Own: ${ownPlacementBindus}/8, Owned avg: ${ownedHousesAverage}/8, 10th-from-self: ${tenthFromPlanetBindus}/8) — productive period with targeted breakthroughs.`
      : deliveryTier === "Moderate / Mixed"
      ? `${label} clears ${pillarsPassed}/3 BAV pillars (Own: ${ownPlacementBindus}/8, Owned avg: ${ownedHousesAverage}/8, 10th-from-self: ${tenthFromPlanetBindus}/8) — steady progress requiring disciplined effort and favorable transits.`
      : `${label} shows low BAV backing (Own: ${ownPlacementBindus}/8, Owned avg: ${ownedHousesAverage}/8, 10th-from-self: ${tenthFromPlanetBindus}/8) — avoid over-leveraging and anchor through peak-bindu remedies.`;

  return {
    dashaPlanet: planetName,
    bavPlanetUsed: bavPlanet,
    evaluatedViaDispositor: viaDispositor,
    dispositorNote: note,
    natalSignIndex,
    natalSignName: RASHI_NAMES[natalSignIndex].englishName,
    natalHouseNumber,
    ownPlacementBindus,
    ownPlacementPass,
    ownedHouses,
    ownedHousesAverage,
    ownedHousesPass,
    tenthFromPlanetSignIndex,
    tenthFromPlanetSignName: RASHI_NAMES[tenthFromPlanetSignIndex].englishName,
    tenthFromPlanetHouseFromLagna,
    tenthFromPlanetBindus,
    tenthFromPlanetPass,
    tenthHouseFromLagnaBindus,
    pillarsPassed,
    deliveryTier,
    verdict,
  };
}

// ==========================================
// 5. LAGNA BAV HEALTH, FREEDOM & 8TH-VS-LAGNA RESILIENCE
// ==========================================

export interface LagnaBavResilienceReport {
  savTotal: number; // Strictly 337
  lagnaBavTotal: number; // 49
  northSouthDisputeNote: string;
  lagnaBavHouse1: number;
  lagnaBavHouse8: number;
  savHouse1: number;
  savHouse8: number;
  vitalityFreedomTier: "High Vitality & Autonomy" | "Balanced Vitality & Freedom" | "Vitality / Freedom Constraint";
  vitalityFreedomSummary: string;
  // Nehru Status vs. Freedom Cross-Check
  statusVsFreedomTension: boolean;
  statusVsFreedomNote: string;
  // 2-Step 8th vs. Lagna Cross-Check (Safety-first clinical framing)
  savEighthExceedsLagna: boolean;
  lagnaBavEighthExceedsLagna: boolean;
  resilienceStatus:
    | "Fortified Lagna Resilience"
    | "Shielded by Lagna BAV (Superficial SAV Spike Only)"
    | "Elevated Emotional & Vitality Stress Zone";
  resilienceExplanation: string;
}

export function evaluateLagnaBavResilience(
  av: AshtakavargaResult,
  activeMahadashaBav?: DashaLordBavEvaluation | null
): LagnaBavResilienceReport {
  const savHouse1 = av.sarvaHouseBindus[0] ?? 0;
  const savHouse8 = av.sarvaHouseBindus[7] ?? 0;
  const lagnaBavHouse1 = av.bav.Lagna?.houseBindus[0] ?? 0;
  const lagnaBavHouse8 = av.bav.Lagna?.houseBindus[7] ?? 0;

  let vitalityFreedomTier: LagnaBavResilienceReport["vitalityFreedomTier"];
  let vitalityFreedomSummary: string;
  if (lagnaBavHouse1 >= 5) {
    vitalityFreedomTier = "High Vitality & Autonomy";
    vitalityFreedomSummary = `Lagna BAV holds ${lagnaBavHouse1}/8 bindus in the 1st House — indicating resilient bodily vitality and strong personal freedom of movement and choice.`;
  } else if (lagnaBavHouse1 === 4) {
    vitalityFreedomTier = "Balanced Vitality & Freedom";
    vitalityFreedomSummary = `Lagna BAV holds ${lagnaBavHouse1}/8 bindus in the 1st House — steady physical energy and balanced personal agency when routines are maintained.`;
  } else {
    vitalityFreedomTier = "Vitality / Freedom Constraint";
    vitalityFreedomSummary = `Lagna BAV holds only ${lagnaBavHouse1}/8 bindus in the 1st House — read separately from SAV (BVB / Nehru principle), this signals periods where bodily stamina or personal freedom may feel restricted even during high external achievement.`;
  }

  // Nehru Status-vs-Freedom Cross-Check
  const highPublicStatus =
    Boolean(activeMahadashaBav) &&
    ((activeMahadashaBav!.tenthHouseFromLagnaBindus >= 5) || activeMahadashaBav!.tenthFromPlanetBindus >= 5);
  const statusVsFreedomTension = lagnaBavHouse1 <= 3 && highPublicStatus;

  let statusVsFreedomNote: string;
  if (statusVsFreedomTension && activeMahadashaBav) {
    statusVsFreedomNote = `Nehru Pattern Active: Active Mahadasha (${activeMahadashaBav.dashaPlanet}) carries strong 10th-house BAV backing (${activeMahadashaBav.tenthHouseFromLagnaBindus}/8 in H10, ${activeMahadashaBav.tenthFromPlanetBindus}/8 in 10th-from-self) for public stature, while Lagna BAV has ${lagnaBavHouse1}/8 in H1 — guard physical health and personal autonomy carefully during high-visibility responsibilities.`;
  } else if (activeMahadashaBav) {
    statusVsFreedomNote = `Active Mahadasha (${activeMahadashaBav.dashaPlanet}: H10 BAV ${activeMahadashaBav.tenthHouseFromLagnaBindus}/8) and Lagna BAV H1 (${lagnaBavHouse1}/8) operate without acute Nehru-style status-vs-freedom contradiction.`;
  } else {
    statusVsFreedomNote = `Lagna BAV H1 (${lagnaBavHouse1}/8) is evaluated separately from the 337-point SAV to judge physical vitality and personal freedom independently of worldly prestige.`;
  }

  // 2-Step 8th vs. Lagna Cross-Check (Safety-First)
  const savEighthExceedsLagna = savHouse8 > savHouse1;
  const lagnaBavEighthExceedsLagna = lagnaBavHouse8 > lagnaBavHouse1;

  let resilienceStatus: LagnaBavResilienceReport["resilienceStatus"];
  let resilienceExplanation: string;

  if (!savEighthExceedsLagna) {
    resilienceStatus = "Fortified Lagna Resilience";
    resilienceExplanation = `1st House SAV (${savHouse1}) equals or exceeds 8th House SAV (${savHouse8}), with Lagna BAV H1 (${lagnaBavHouse1}) vs. H8 (${lagnaBavHouse8}). Ascendant stability outweighs 8th-house turbulence.`;
  } else if (!lagnaBavEighthExceedsLagna) {
    resilienceStatus = "Shielded by Lagna BAV (Superficial SAV Spike Only)";
    resilienceExplanation = `Although 8th House SAV (${savHouse8}) exceeds 1st House SAV (${savHouse1}), the Lagna BAV verification gate disproves deeper vulnerability: Lagna BAV H8 (${lagnaBavHouse8}) does NOT exceed Lagna BAV H1 (${lagnaBavHouse1}). Per R.C. Dadwal's BVB cross-check, external drama or emotional spikes do not undermine core life-force.`;
  } else {
    resilienceStatus = "Elevated Emotional & Vitality Stress Zone";
    resilienceExplanation = `Both SAV (H8 ${savHouse8} > H1 ${savHouse1}) and Lagna BAV (H8 ${lagnaBavHouse8} > H1 ${lagnaBavHouse1}) place heavier weight in the 8th house. Prioritize restful routines, trusted community support, and proactive mental/physical wellness care during intense transits or Dashas.`;
  }

  return {
    savTotal: av.totalSAV,
    lagnaBavTotal: av.bav.Lagna?.totalBindus ?? 49,
    northSouthDisputeNote:
      "Parashari 337 Standard Active: Lagna BAV (49 bindus) is strictly excluded from SAV so the classical 28-point house benchmark is never inflated to 32–33 (resolving the North Indian 376/386 duplication error).",
    lagnaBavHouse1,
    lagnaBavHouse8,
    savHouse1,
    savHouse8,
    vitalityFreedomTier,
    vitalityFreedomSummary,
    statusVsFreedomTension,
    statusVsFreedomNote,
    savEighthExceedsLagna,
    lagnaBavEighthExceedsLagna,
    resilienceStatus,
    resilienceExplanation,
  };
}

// ==========================================
// 6. TRANSIT SAV, BAV & LIVE KAKSHYA ENGINE
// ==========================================

export interface PlanetTransitAshtakavarga {
  planetId: ClassicalSevenPlanet;
  planetSymbol: string;
  transitSignIndex: number;
  transitSignName: string;
  transitHouseFromLagna: number;
  transitDegreeInSign: number;
  savBindus: number;
  savStatus: "Abundant (>=30)" | "Strong (28-29)" | "Moderate (25-27)" | "Weak (<25)";
  isSavAbove28: boolean;
  bavBindus: number;
  bavStatus: "Strong (5-8)" | "Balanced (4)" | "Weak (1-3)" | "Bindu-Shunya (0)";
  kakshya: KakshyaPositionInfo;
  kakshyaHasBindu: boolean;
  overallSignal: "Peak Support" | "Supportive" | "Mixed" | "Heavy Drag" | "Critical Zero-Bindu";
  combinedSummary: string;
}

export function evaluateTransitAshtakavarga(
  natalEphemeris: EphemerisResult,
  transitEphemeris: EphemerisResult,
  precomputedAv?: AshtakavargaResult
): PlanetTransitAshtakavarga[] {
  const av = precomputedAv ?? calculateAshtakavarga(natalEphemeris);
  const lagnaIdx = av.lagnaRashiIndex;
  const results: PlanetTransitAshtakavarga[] = [];

  for (const pId of CLASSICAL_SEVEN_PLANETS) {
    const tp = transitEphemeris.planets[pId];
    if (!tp) continue;

    const normLon = ((tp.siderealLongitude % 360) + 360) % 360;
    const transitSignIndex = Math.floor(normLon / 30);
    const transitHouseFromLagna = ((transitSignIndex - lagnaIdx + 12) % 12) + 1;

    const savBindus = av.sarvaRashiBindus[transitSignIndex] ?? 0;
    const isSavAbove28 = savBindus >= 28;
    const savStatus: PlanetTransitAshtakavarga["savStatus"] =
      savBindus >= 30
        ? "Abundant (>=30)"
        : savBindus >= 28
        ? "Strong (28-29)"
        : savBindus >= 25
        ? "Moderate (25-27)"
        : "Weak (<25)";

    const bavBindus = av.bav[pId]?.rashiBindus[transitSignIndex] ?? 0;
    const bavStatus: PlanetTransitAshtakavarga["bavStatus"] =
      bavBindus >= 5
        ? "Strong (5-8)"
        : bavBindus === 4
        ? "Balanced (4)"
        : bavBindus >= 1
        ? "Weak (1-3)"
        : "Bindu-Shunya (0)";

    const kakshya = getKakshyaInfo(normLon);
    const kakshyaHasBindu = getPrastarakaBindu(av, pId, transitSignIndex, kakshya.contributorKey);

    let overallSignal: PlanetTransitAshtakavarga["overallSignal"];
    if (bavBindus === 0) {
      overallSignal = "Critical Zero-Bindu";
    } else if (savBindus >= 28 && bavBindus >= 5 && kakshyaHasBindu) {
      overallSignal = "Peak Support";
    } else if (savBindus >= 28 && bavBindus >= 4) {
      overallSignal = "Supportive";
    } else if (savBindus < 25 || bavBindus <= 2) {
      overallSignal = "Heavy Drag";
    } else {
      overallSignal = "Mixed";
    }

    const combinedSummary =
      bavBindus === 0
        ? `${pId} transits House ${transitHouseFromLagna} (${RASHI_NAMES[transitSignIndex].englishName}) with 0 BAV bindus and SAV ${savBindus}/337 — critical Bindu-Shunya transit requiring caution.`
        : `${pId} in House ${transitHouseFromLagna} (${RASHI_NAMES[transitSignIndex].englishName}): SAV ${savBindus} (${isSavAbove28 ? ">=28 baseline" : "below 28 baseline"}), Own BAV ${bavBindus}/8, Kakshya #${kakshya.kakshyaNumber} ${kakshya.lord} (${kakshyaHasBindu ? "Bindu Present" : "No Bindu"}).`;

    results.push({
      planetId: pId,
      planetSymbol: GRAHA_METADATA[pId]?.symbol || "★",
      transitSignIndex,
      transitSignName: RASHI_NAMES[transitSignIndex].englishName,
      transitHouseFromLagna,
      transitDegreeInSign: kakshya.degreeInSign,
      savBindus,
      savStatus,
      isSavAbove28,
      bavBindus,
      bavStatus,
      kakshya,
      kakshyaHasBindu,
      overallSignal,
      combinedSummary,
    });
  }

  return results;
}

// ==========================================
// 7. PEAK-BINDU BAV REMEDIES
// ==========================================

export interface BavRemedyRecommendation {
  planetId: ClassicalSevenPlanet;
  planetSymbol: string;
  triggerReason: string;
  priority: "High" | "Standard";
  weakScoreNote: string;
  peakSigns: { signIndex: number; signName: string; houseNumber: number; bindus: number }[];
  primaryPeakSignName: string;
  primaryPeakBindus: number;
  lagnaAssociationAdvice: string;
  mirrorOrAnchorPractice: string;
  sevaRecommendation: string;
}

export function evaluateBavRemedies(
  natalEphemeris: EphemerisResult,
  av: AshtakavargaResult,
  transitScores?: PlanetTransitAshtakavarga[],
  activeMahadashaBav?: DashaLordBavEvaluation | null
): BavRemedyRecommendation[] {
  const lagnaIdx = av.lagnaRashiIndex;
  const transitMap = new Map<ClassicalSevenPlanet, PlanetTransitAshtakavarga>();
  (transitScores || []).forEach((t) => transitMap.set(t.planetId, t));

  const recommendations: BavRemedyRecommendation[] = [];

  for (const pId of CLASSICAL_SEVEN_PLANETS) {
    const bav = av.bav[pId];
    if (!bav) continue;

    const natalSign = natalEphemeris.planets[pId]?.rashi?.index ?? 0;
    const natalBav = bav.rashiBindus[natalSign] ?? 0;
    const transitInfo = transitMap.get(pId);
    const hasZeroAnywhere = bav.rashiBindus.some((b) => b === 0);
    const isWeakActiveDasha =
      activeMahadashaBav?.bavPlanetUsed === pId && activeMahadashaBav.pillarsPassed <= 1;

    const reasons: string[] = [];
    if (natalBav === 0) reasons.push(`0 bindus in natal ${RASHI_NAMES[natalSign].englishName}`);
    else if (natalBav <= 2) reasons.push(`Low natal BAV (${natalBav}/8 in ${RASHI_NAMES[natalSign].englishName})`);
    if (transitInfo && transitInfo.bavBindus <= 2) {
      reasons.push(`Low active transit BAV (${transitInfo.bavBindus}/8 in ${transitInfo.transitSignName})`);
    }
    if (isWeakActiveDasha) reasons.push("Active Mahadasha lord needs BAV fortification");
    if (reasons.length === 0 && hasZeroAnywhere) {
      reasons.push("Contains a 0-bindu (Bindu-Shunya) sign in BAV matrix");
    }

    const isPriority = natalBav <= 2 || (transitInfo ? transitInfo.bavBindus <= 2 : false) || isWeakActiveDasha;
    if (!isPriority && reasons.length === 0 && pId !== "Moon") continue;

    const maxBindu = Math.max(...bav.rashiBindus);
    const peakSigns = bav.rashiBindus
      .map((pts, sIdx) => ({
        signIndex: sIdx,
        signName: RASHI_NAMES[sIdx].englishName,
        houseNumber: ((sIdx - lagnaIdx + 12) % 12) + 1,
        bindus: pts,
      }))
      .filter((x) => x.bindus === maxBindu || x.bindus >= 6)
      .sort((a, b) => b.bindus - a.bindus)
      .slice(0, 3);

    const primary = peakSigns[0];
    const hint = PLANET_DIRECTION_SIGN_HINTS[primary.signIndex] || {
      direction: "East",
      sevaFocus: "Selfless community or temple seva",
    };

    const lagnaAssociationAdvice = `Connect with trustworthy mentors, colleagues, or friends whose Ascendant (Lagna) is ${primary.signName} (where your ${pId} BAV peaks at ${primary.bindus}/8 bindus), or conduct key ${pId}-related work facing/aligned with ${hint.direction}.`;

    const mirrorOrAnchorPractice =
      pId === "Moon"
        ? `BVB Moon BAV Remedy: If no close associate with a ${primary.signName} Lagna is around, look calmly into a clean mirror immediately upon waking with a composed intention to activate your Moon's peak ${primary.bindus}-bindu resonance.`
        : `Activate House ${primary.houseNumber} (${primary.signName}, ${primary.bindus}/8 bindus) themes deliberately whenever ${pId} feels strained, grounding yourself before high-stakes decisions.`;

    const sevaRecommendation = `Sattvic Seva (${primary.signName} / House ${primary.houseNumber}): ${hint.sevaFocus}.`;

    recommendations.push({
      planetId: pId,
      planetSymbol: GRAHA_METADATA[pId]?.symbol || "★",
      triggerReason: reasons.length > 0 ? reasons.join(" • ") : `Proactive Lunar BAV Peak Anchoring (${primary.bindus}/8 in ${primary.signName})`,
      priority: isPriority ? "High" : "Standard",
      weakScoreNote: `Natal BAV: ${natalBav}/8${transitInfo ? ` • Live Transit BAV: ${transitInfo.bavBindus}/8` : ""}`,
      peakSigns,
      primaryPeakSignName: primary.signName,
      primaryPeakBindus: primary.bindus,
      lagnaAssociationAdvice,
      mirrorOrAnchorPractice,
      sevaRecommendation,
    });
  }

  recommendations.sort((a, b) => {
    if (a.priority !== b.priority) return a.priority === "High" ? -1 : 1;
    return b.primaryPeakBindus - a.primaryPeakBindus;
  });

  return recommendations;
}

// ==========================================
// 8. MARRIAGE-TIME KAKSHYA ANALYZER
// ==========================================

export interface MarriageKakshyaPoint {
  entityLabel: string; // "Vivaha Lagna (Marriage Ascendant)", "Marriage Venus", "Marriage Moon"
  signIndex: number;
  signName: string;
  kakshya: KakshyaPositionInfo;
  hasPrastarakaBindu: boolean;
  bavBindusInSign: number;
  profile: MarriageKakshyaDynamicProfile;
}

export interface MarriageKakshyaReport {
  marriageDateIso: string;
  vivahaLagna: MarriageKakshyaPoint;
  marriageVenus: MarriageKakshyaPoint;
  marriageMoon: MarriageKakshyaPoint;
  moonBavPass5Plus: boolean;
  venusBavPass4Plus: boolean;
  overallMaritalKakshyaVerdict: string;
}

export function evaluateMarriageKakshya(
  natalEphemeris: EphemerisResult,
  marriageDate: Date,
  location: GeoLocation,
  ayanamsha: AyanamshaType = natalEphemeris.ayanamshaType || "Lahiri",
  houseSystem: HouseSystem = "WholeSign",
  nodeType: NodeType = "Mean",
  precomputedAv?: AshtakavargaResult
): MarriageKakshyaReport {
  if (!(marriageDate instanceof Date) || Number.isNaN(marriageDate.getTime())) {
    throw new Error("Invalid marriage date provided to evaluateMarriageKakshya.");
  }

  const av = precomputedAv ?? calculateAshtakavarga(natalEphemeris);
  const marriageEphem = calculateVedicEphemeris(
    marriageDate,
    location,
    ayanamsha,
    houseSystem,
    nodeType
  );

  const buildPoint = (
    entityLabel: string,
    longitude: number,
    bavKey: ClassicalSevenPlanet | "Lagna"
  ): MarriageKakshyaPoint => {
    const norm = ((longitude % 360) + 360) % 360;
    const signIndex = Math.floor(norm / 30);
    const kakshya = getKakshyaInfo(norm);
    const hasPrastarakaBindu = getPrastarakaBindu(av, bavKey, signIndex, kakshya.contributorKey);
    const bavBindusInSign = av.bav[bavKey]?.rashiBindus[signIndex] ?? 0;
    return {
      entityLabel,
      signIndex,
      signName: RASHI_NAMES[signIndex].englishName,
      kakshya,
      hasPrastarakaBindu,
      bavBindusInSign,
      profile: MARRIAGE_KAKSHYA_PROFILES[kakshya.lord],
    };
  };

  const vivahaLagna = buildPoint(
    "Vivaha Lagna (Wedding Ascendant)",
    marriageEphem.ascendant.siderealLongitude,
    "Lagna"
  );
  const marriageVenus = buildPoint(
    "Transit Venus (Kalatra Karaka)",
    marriageEphem.planets.Venus?.siderealLongitude ?? 0,
    "Venus"
  );
  const marriageMoon = buildPoint(
    "Transit Moon (Muhurta Mind)",
    marriageEphem.planets.Moon?.siderealLongitude ?? 0,
    "Moon"
  );

  const moonBavPass5Plus = marriageMoon.bavBindusInSign >= 5;
  const venusBavPass4Plus = marriageVenus.bavBindusInSign >= 4;

  const overallMaritalKakshyaVerdict =
    `Wedding Ascendant activates ${vivahaLagna.kakshya.lord} Kakshya (${vivahaLagna.profile.archetype}; ${vivahaLagna.hasPrastarakaBindu ? "Bindu Present" : "No Bindu"}), while Transit Venus sits in ${marriageVenus.kakshya.lord} Kakshya (${marriageVenus.bavBindusInSign}/8 BAV) and Transit Moon holds ${marriageMoon.bavBindusInSign}/8 BAV (${moonBavPass5Plus ? "Meets BVB >=5 Personal Muhurta Standard" : "Below BVB 5-Bindu Lunar Muhurta Standard"}).`;

  return {
    marriageDateIso: marriageDate.toISOString(),
    vivahaLagna,
    marriageVenus,
    marriageMoon,
    moonBavPass5Plus,
    venusBavPass4Plus,
    overallMaritalKakshyaVerdict,
  };
}

// ==========================================
// 9. MASTER SYNTHESIS PAYLOAD
// ==========================================

export interface AshtakavargaPredictiveReport {
  av: AshtakavargaResult;
  kendraTrikonaBalance: KendraTrikonaBalance;
  zeroBinduAlerts: ZeroBinduAlert[];
  lagnaResilience: LagnaBavResilienceReport;
  activeDashas: {
    mahadasha: DashaLordBavEvaluation | null;
    antardasha: DashaLordBavEvaluation | null;
    pratyantardasha: DashaLordBavEvaluation | null;
  };
  allSevenPlanetDashaBav: DashaLordBavEvaluation[];
  transitAshtakavarga: PlanetTransitAshtakavarga[];
  bavRemedies: BavRemedyRecommendation[];
}

export function generateAshtakavargaPredictiveReport(
  natalEphemeris: EphemerisResult,
  transitEphemeris?: EphemerisResult,
  birthDate?: Date | string,
  targetDate: Date = new Date()
): AshtakavargaPredictiveReport {
  const av = calculateAshtakavarga(natalEphemeris);
  const kendraTrikonaBalance = evaluateKendraTrikonaBalance(av);
  const zeroBinduAlerts = evaluateZeroBinduAlerts(natalEphemeris, av, transitEphemeris);

  let mahadasha: DashaLordBavEvaluation | null = null;
  let antardasha: DashaLordBavEvaluation | null = null;
  let pratyantardasha: DashaLordBavEvaluation | null = null;

  const rawBirth = birthDate ?? natalEphemeris.utcDate;
  const effectiveBirthDate = rawBirth instanceof Date ? rawBirth : new Date(rawBirth);
  const moonLon = natalEphemeris.planets.Moon?.siderealLongitude;
  if (!Number.isNaN(effectiveBirthDate.getTime()) && typeof moonLon === "number") {
    const effectiveTargetDate =
      targetDate.getTime() < effectiveBirthDate.getTime() ? effectiveBirthDate : targetDate;
    const dashaData = calculateVimshottariDasha(effectiveBirthDate, moonLon, effectiveTargetDate);
    if (dashaData.activeDasha) {
      mahadasha = evaluateDashaLordBav(dashaData.activeDasha.mahadasha.name, natalEphemeris, av);
      antardasha = evaluateDashaLordBav(dashaData.activeDasha.antardasha.name, natalEphemeris, av);
      pratyantardasha = evaluateDashaLordBav(
        dashaData.activeDasha.pratyantardasha.name,
        natalEphemeris,
        av
      );
    }
  }

  const allSevenPlanetDashaBav = CLASSICAL_SEVEN_PLANETS.map((p) =>
    evaluateDashaLordBav(p, natalEphemeris, av)
  );

  const lagnaResilience = evaluateLagnaBavResilience(av, mahadasha);
  const transitAshtakavarga = transitEphemeris
    ? evaluateTransitAshtakavarga(natalEphemeris, transitEphemeris, av)
    : [];
  const bavRemedies = evaluateBavRemedies(natalEphemeris, av, transitAshtakavarga, mahadasha);

  return {
    av,
    kendraTrikonaBalance,
    zeroBinduAlerts,
    lagnaResilience,
    activeDashas: {
      mahadasha,
      antardasha,
      pratyantardasha,
    },
    allSevenPlanetDashaBav,
    transitAshtakavarga,
    bavRemedies,
  };
}
