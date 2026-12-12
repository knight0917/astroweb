/**
 * V.P. Goel (Saral Jyotish / Bharatiya Vidya Bhavan) — Ashtakavarga on Divisional Charts (Vargas) Engine
 *
 * Projects the native's D1 Parashari 337-Bindu Sarvashtakavarga (SAV) and 7-Planet Bhinnashtakavarga (BAV)
 * onto any Divisional Chart (D1–D60) using Personal D1 Baselines instead of rigid textbook cutoffs:
 *
 *  - Personal D1 Baselines: Sum of D1 SAV and Own-BAV across the 7 classical planets (Sun → Saturn).
 *  - Method 1 (SAV Comparison): Sum of D1 SAV points of the signs occupied by the 7 planets in a Varga vs. D1 SAV Baseline.
 *  - Method 2 (BAV Comparison): Sum of each planet's own D1 BAV points in its Varga sign vs. D1 BAV Baseline.
 *  - Method 3 (Individual Planet BAV Average — Dasha Filter): Each planet's Varga BAV vs. its exact BPHS mathematical
 *    average (totalBAV ÷ 12: Mars/Saturn 3.25, Sun 4.00, Moon 4.08, Venus 4.33, Mercury 4.50, Jupiter 4.67).
 *  - Priority Guards: D9 (Prarabdha / overall life trajectory — not marriage-only), D10 (Career direction & ceiling),
 *    D60 (Supreme Karma + birth-time sensitivity guard via btrEngine), and D2 (Hora 2-sign caveat).
 */

import { EphemerisResult } from "./types";
import { RASHIS } from "./constants";
import { AshtakavargaResult, calculateAshtakavarga } from "./ashtakavarga";
import { VargaId, VARGA_DEFINITIONS, calculateVargaSign } from "./shodashavarga";
import { VargaSensitivityNode, calculateVargaSensitivities } from "./btrEngine";

export const GOEL_SEVEN_PLANETS = [
  "Sun",
  "Moon",
  "Mars",
  "Mercury",
  "Jupiter",
  "Venus",
  "Saturn",
] as const;

export type GoelSevenPlanet = (typeof GOEL_SEVEN_PLANETS)[number];

export const BPHS_PLANET_BAV_TOTALS: Record<GoelSevenPlanet, number> = {
  Sun: 48,
  Moon: 49,
  Mars: 39,
  Mercury: 54,
  Jupiter: 56,
  Venus: 52,
  Saturn: 39,
};

export const KEY_GOEL_VARGAS: VargaId[] = ["D9", "D10", "D60", "D4", "D7", "D12", "D24", "D3"];
export const ALL_VARGA_IDS: VargaId[] = [
  "D1",
  "D2",
  "D3",
  "D4",
  "D7",
  "D9",
  "D10",
  "D12",
  "D16",
  "D20",
  "D24",
  "D27",
  "D30",
  "D40",
  "D45",
  "D60",
];

const SIGN_LORDS: GoelSevenPlanet[] = [
  "Mars",    // 0 Aries
  "Venus",   // 1 Taurus
  "Mercury", // 2 Gemini
  "Moon",    // 3 Cancer
  "Sun",     // 4 Leo
  "Mercury", // 5 Virgo
  "Venus",   // 6 Libra
  "Mars",    // 7 Scorpio
  "Jupiter", // 8 Sagittarius
  "Saturn",  // 9 Capricorn
  "Saturn",  // 10 Aquarius
  "Jupiter", // 11 Pisces
];

const VARGA_SHORT_DOMAINS: Record<VargaId, string> = {
  D1: "Birth Baseline (Body & Starting Life Conditions)",
  D2: "Wealth & Treasury (Hora)",
  D3: "Courage, Siblings & Initiative",
  D4: "Fixed Assets, Home, Property & Fortune",
  D7: "Children, Progeny & Creative Legacy",
  D9: "Prarabdha (Overall Life Trajectory & Destiny)",
  D10: "Career, Profession, Status & Executive Rise",
  D12: "Parents, Ancestry & Lineage Support",
  D16: "Vehicles, Luxuries & Inner Happiness",
  D20: "Spirituality, Devotion & Upasana",
  D24: "Higher Education, Intellect & Learning",
  D27: "Physical Stamina & Core Strength",
  D30: "Resilience Against Obstacles & Arishta",
  D40: "Auspiciousness & Maternal Lineage Karma",
  D45: "Character Integrity & Paternal Karma",
  D60: "Supreme Karmic Root (Past-Life Ledger)",
};

export const VARGA_OUTCOME_GUIDES: Record<
  VargaId,
  { ifMore: string; ifLess: string; ifEqual: string }
> = {
  D1: {
    ifMore:
      "Higher D1 baseline (SAV ≥ 200 or BAV ≥ 32) reflects strong innate birth resources and vitality; Divisional Charts must rise even higher than this starting bar for a noticeable upward surge.",
    ifLess:
      "Leaner D1 baseline (SAV < 185 or BAV < 28) reflects humbler starting conditions — upward rises in D9, D10, or D4 then create an impressive self-made climb over time.",
    ifEqual:
      "D1 is your personal starting line (0 delta). Every Divisional Chart from D2 to D60 is measured higher or lower relative to this exact D1 baseline.",
  },
  D2: {
    ifMore:
      "Stronger liquidity, smoother cash-flow retention, and easier accumulation of liquid wealth and savings (verify alongside D4 & D9 since Parashari D2 uses only Leo & Cancer).",
    ifLess:
      "Tighter cash-flow cushion or higher recurring outflows — requires disciplined budgeting, automated savings, and timing major financial moves in above-average BAV helper Dashas.",
    ifEqual:
      "Steady wealth retention matching your birth baseline; financial growth tracks regular saving habits.",
  },
  D3: {
    ifMore:
      "Bold initiative, strong payoff from self-effort, supportive siblings/teammates, and smooth execution of short travels and new launches.",
    ifLess:
      "Scattered effort, hesitation, or occasional sibling/team friction — focus energy on fewer high-value goals instead of overextending.",
    ifEqual:
      "Balanced courage and initiative matching D1; steady daily effort delivers dependable progress.",
  },
  D4: {
    ifMore:
      "Smoother acquisition and genuine enjoyment of home ownership, landed real estate, fixed assets, domestic stability, and long-term capital comfort.",
    ifLess:
      "Delays, paperwork friction, relocations, or higher upkeep costs on property — time major real-estate deals during above-average D4 helper Dashas.",
    ifEqual:
      "Steady domestic base and fixed assets aligned with your starting birth conditions.",
  },
  D7: {
    ifMore:
      "Warm happiness and pride from children, smoother progeny milestones, fertile creative output, and lasting mentorship or generational legacy.",
    ifLess:
      "Extra patience, care, or emotional effort around parenting, progeny timing, or creative projects — lean on above-average D7 helper Dashas for support.",
    ifEqual:
      "Balanced family and creative legacy matching your natal chart baseline.",
  },
  D9: {
    ifMore:
      "Clear Prarabdha upliftment: overall life rises smoothly above birth conditions, destiny backs long-term progress, and partnerships mature with deeper harmony.",
    ifLess:
      "Uphill Prarabdha climb (does NOT deny marriage!): life elevation demands persistence, and major breakthroughs concentrate selectively in your above-average D9 helper Dashas.",
    ifEqual:
      "Steady upward continuity without decline — you hold and build on your birth standing, though peak ambitions require deliberate strategy.",
  },
  D10: {
    ifMore:
      "Career stature rises clearly above birth conditions — stronger promotions, authority, institutional credibility, and public status.",
    ifLess:
      "Slower climb, office politics, or an ambition ceiling on rigid tracks — align your career with the specific fields of your above-average D10 helper planets.",
    ifEqual:
      "Reliable professional stability matching your birth level; reaching top executive ceilings depends strongly on activating above-average D10 helper Dashas.",
  },
  D12: {
    ifMore:
      "Warm parental backing, smoother ancestral blessings, family goodwill, and dependable lineage support during key transitions.",
    ifLess:
      "Greater early self-reliance, generational differences, or added caregiving duties toward parents — cultivate patience and conscious family harmony.",
    ifEqual:
      "Balanced parental ties and ancestral continuity aligned with your natal baseline.",
  },
  D16: {
    ifMore:
      "Greater ease enjoying vehicles, modern comforts, aesthetic lifestyle upgrades, and genuine inner contentment without constant restlessness.",
    ifLess:
      "Higher maintenance costs on vehicles/gadgets or mental restlessness despite material assets — prioritize safety, upkeep, and mindful peace.",
    ifEqual:
      "Steady everyday comforts and mental happiness matching your natal baseline.",
  },
  D20: {
    ifMore:
      "Natural spiritual depth, smoother meditation/mantra focus, authentic guru/mentor grace, and steady inner calm during life challenges.",
    ifLess:
      "Distraction or dry spells in spiritual routines — keep sadhana simple, structured, and grounded in daily seva during D20 helper Dashas.",
    ifEqual:
      "Balanced spiritual inclination that deepens steadily through consistent practice.",
  },
  D24: {
    ifMore:
      "Strong academic absorption, smoother degrees/certifications, research or technical mastery, and respected intellectual credibility.",
    ifLess:
      "Non-linear study paths, exam pressure, or academic detours — practical hands-on skill-building and structured mentorship unlock mastery.",
    ifEqual:
      "Solid educational achievement aligned with your birth potential and study discipline.",
  },
  D27: {
    ifMore:
      "Higher physical stamina, resilient bodily recovery, athletic/work endurance, and strong constitutional reserve under demanding schedules.",
    ifLess:
      "Faster fatigue or sensitivity to erratic schedules — protect sleep, nutrition, and preventive wellness routines during low-BAV Dashas.",
    ifEqual:
      "Balanced physical stamina that stays dependable with consistent daily health habits.",
  },
  D30: {
    ifMore:
      "Strong protective buffer against sudden setbacks, crises, health scares, or hidden friction — obstacles resolve faster with minimal fallout.",
    ifLess:
      "Higher sensitivity to sudden stress, workplace/legal friction, or lifestyle vulnerabilities — stay proactive with risk management, calm speech, and preventive care.",
    ifEqual:
      "Average protective cushion against setbacks; routine prudence keeps friction manageable.",
  },
  D40: {
    ifMore:
      "Favorable background tailwinds, emotional grace from the maternal lineage, and smoother fortunate coincidences in everyday life.",
    ifLess:
      "Subtle emotional baggage or occasional unexpected drag — stay grounded with steady routines, gratitude, and maternal-family goodwill.",
    ifEqual:
      "Neutral background auspiciousness matching your natal chart's core balance.",
  },
  D45: {
    ifMore:
      "Strong ethical reputation, principled leadership, paternal/ancestral goodwill, and lasting respect for your character and integrity.",
    ifLess:
      "Tests of patience, reputation, or ethical choices under pressure — transparency and principled consistency convert tests into durable trust.",
    ifEqual:
      "Balanced personal conduct and reputation aligned with your natal baseline.",
  },
  D60: {
    ifMore:
      "Deep past-life karmic credit supporting breakthroughs, hidden protection, and high fulfillment (always verify exact birth time, since D60 shifts every ~2 minutes).",
    ifLess:
      "Karmic lessons calling for conscious maturity, humility, and service before full fruition (confirm birth-time accuracy and cross-verify with D9 as your stable check).",
    ifEqual:
      "Balanced karmic ledger mirroring your D1 starting promise (verify exact birth time for D60 precision).",
  },
};

const D10_CAREER_PROFILES: Record<
  GoelSevenPlanet,
  { strongDomains: string; weakCaution: string }
> = {
  Sun: {
    strongDomains: "Government service, executive authority, administration & institutional leadership",
    weakCaution: "Delays or friction in Sun Dasha; less smooth traction in rigid government/bureaucratic tracks",
  },
  Moon: {
    strongDomains: "Public-facing roles, hospitality, healthcare, HR, media & people-centric ventures",
    weakCaution: "Fluctuating job satisfaction or emotional fatigue during Moon periods",
  },
  Mars: {
    strongDomains: "Engineering, operations, real estate, defense, technical execution & entrepreneurship",
    weakCaution: "Execution bottlenecks or workplace friction during Mars periods; avoid impulsive career jumps",
  },
  Mercury: {
    strongDomains: "Business, management, commerce, analytics, consulting, communication & writing/publishing",
    weakCaution: "Needs structured planning & double-checking contracts during Mercury periods",
  },
  Jupiter: {
    strongDomains: "Advisory, finance, teaching, mentoring, institutional leadership, law & authorship",
    weakCaution: "Slower organic expansion during Jupiter periods; focus on steady skill credibility",
  },
  Venus: {
    strongDomains: "Creative industries, luxury, design, diplomacy, finance, arts & client-facing brands",
    weakCaution: "Partnership/client diplomacy needs extra care during Venus periods",
  },
  Saturn: {
    strongDomains: "Large corporations, law, infrastructure, manufacturing, operations & disciplined long-term scaling",
    weakCaution: "Heavy workload with delayed recognition in Saturn periods; persistence pays off gradually",
  },
};

export type PlanetVargaBavTier =
  | "Peak Helper"
  | "Above Average Helper"
  | "At / Near Average"
  | "Below Average Drag"
  | "Bindu-Shunya (0)";

export type SavTrajectoryTier =
  | "Major Upliftment"
  | "Steady Upward Progress"
  | "Baseline Parity"
  | "Moderate Drag"
  | "Substantial Contraction";

export type BavTrajectoryTier =
  | "Strong Empowerment"
  | "Mild Empowerment"
  | "Baseline Parity"
  | "Slight Dip / Ceiling"
  | "Noticeable BAV Dip";

export interface PlanetVargaBinduEntry {
  planet: GoelSevenPlanet;
  d1SignIndex: number;
  d1SignName: string;
  d1HouseFromD1Lagna: number;
  d1SavPoints: number;
  d1BavPoints: number;
  vargaSignIndex: number;
  vargaSignName: string;
  vargaHouseFromD1Lagna: number; // V.P. Goel fixed-zodiac visual house aligned to D1 Lagna
  vargaHouseFromVargaLagna: number;
  vargaSavPoints: number;
  vargaBavPoints: number;
  savDelta: number;
  bavDelta: number;
  planetBavTotal: number;
  exactMathAvg: number; // totalBAV / 12 rounded to 2 decimals
  helperMinBindus: number; // Strict integer > exactMathAvg (4 for Mars/Saturn, 5 for Sun–Jupiter)
  isAboveAverage: boolean;
  isVargottama: boolean; // vargaSignIndex === d1SignIndex (when vargaId !== "D1")
  bavTier: PlanetVargaBavTier;
  dashaRoleSummary: string;
}

export interface VargaBirthTimeGuard {
  vargaId: string;
  timeSpanMinutesTotal: number;
  boundaryVulnerabilityIndex: "CRITICAL_SENSITIVE" | "MODERATE_SENSITIVE" | "SECURE";
  boundaryCountdownFormatted: string;
  reliabilityNote: string;
}

export interface VargaOutcomeGuide {
  ifMore: string;
  ifLess: string;
  ifEqual: string;
  activeDirection: "more" | "less" | "equal";
  activeDirectionLabel: string;
  activeSummary: string;
}

export interface SingleVargaAshtakavargaReport {
  vargaId: VargaId;
  vargaName: string;
  sanskritName: string;
  domainLabel: string;
  vargaLagnaSignIndex: number;
  vargaLagnaSignName: string;
  d1LagnaSignIndex: number;
  d1LagnaSignName: string;
  // Method 1: SAV Comparison
  d1BaselineSav: number;
  vargaSavTotal: number;
  savDelta: number;
  savDeltaPercent: number;
  savTier: SavTrajectoryTier;
  // Method 2: BAV Comparison
  d1BaselineBav: number;
  vargaBavTotal: number;
  bavDelta: number;
  bavDeltaPercent: number;
  bavTier: BavTrajectoryTier;
  // Method 3: Individual Planet BAV Average Dasha Filter
  planets: PlanetVargaBinduEntry[];
  dashaHelpers: GoelSevenPlanet[]; // strictly above math average
  peakHelpers: GoelSevenPlanet[];
  dragPlanets: GoelSevenPlanet[]; // below average or 0
  zeroBinduPlanets: GoelSevenPlanet[];
  helperCount: number;
  // Synthesized Insights & Special Guardrails
  combinedVerdict: string;
  outcomeGuide: VargaOutcomeGuide;
  prarabdhaNote?: string; // D9 specific (trajectory vs marriage clarification)
  careerDirection?: {
    strongDrivers: { planet: GoelSevenPlanet; bav: number; avg: number; domains: string }[];
    cautionPlanets: { planet: GoelSevenPlanet; bav: number; avg: number; caution: string }[];
    summary: string;
  };
  horaCaveat?: string; // D2 2-sign caution
  birthTimeGuard?: VargaBirthTimeGuard; // D9, D10, D60, D3, D7, D24
}

export interface DashaPlanetVargaSupportItem {
  vargaId: VargaId;
  domainLabel: string;
  vargaSignName: string;
  bavPlanetUsed: GoelSevenPlanet;
  evaluatedViaDispositor: boolean;
  vargaBavPoints: number;
  vargaSavPoints: number;
  exactMathAvg: number;
  helperMinBindus: number;
  isAboveAverage: boolean;
  bavTier: PlanetVargaBavTier;
  shortTag: string;
}

export interface DashaPlanetVargaSupport {
  dashaPlanet: string;
  d9: DashaPlanetVargaSupportItem;
  d10: DashaPlanetVargaSupportItem;
  d4: DashaPlanetVargaSupportItem;
  d7: DashaPlanetVargaSupportItem;
  d24: DashaPlanetVargaSupportItem;
  d60: DashaPlanetVargaSupportItem;
  overallSummary: string;
}

export interface VargaAshtakavargaMasterReport {
  d1LagnaSignIndex: number;
  d1LagnaSignName: string;
  d1BaselineSav: number;
  d1BaselineBav: number;
  d1Planets: PlanetVargaBinduEntry[];
  priorityVargas: {
    D9: SingleVargaAshtakavargaReport;
    D10: SingleVargaAshtakavargaReport;
    D60: SingleVargaAshtakavargaReport;
  };
  keyVargas: SingleVargaAshtakavargaReport[];
  allDivisionalVargas: SingleVargaAshtakavargaReport[]; // D2..D60 (all 15 divisional charts)
  allVargasList: SingleVargaAshtakavargaReport[]; // D1..D60 (all 16 Shodashavarga charts)
  allVargas: Record<VargaId, SingleVargaAshtakavargaReport>;
  strongestUpliftVarga: { vargaId: VargaId; domainLabel: string; savDelta: number; bavDelta: number };
  lowestDipVarga: { vargaId: VargaId; domainLabel: string; savDelta: number; bavDelta: number };
  methodologyNote: string;
}

function classifySavTier(savDelta: number): SavTrajectoryTier {
  if (savDelta >= 20) return "Major Upliftment";
  if (savDelta >= 6) return "Steady Upward Progress";
  if (savDelta >= -5) return "Baseline Parity";
  if (savDelta >= -19) return "Moderate Drag";
  return "Substantial Contraction";
}

function classifyBavTier(bavDelta: number): BavTrajectoryTier {
  if (bavDelta >= 4) return "Strong Empowerment";
  if (bavDelta >= 1) return "Mild Empowerment";
  if (bavDelta === 0) return "Baseline Parity";
  if (bavDelta >= -3) return "Slight Dip / Ceiling";
  return "Noticeable BAV Dip";
}

function classifyPlanetBavTier(
  vargaBav: number,
  exactAvg: number
): { tier: PlanetVargaBavTier; isAboveAverage: boolean; helperMinBindus: number } {
  const floorAvg = Math.floor(exactAvg);
  const helperMinBindus = floorAvg + 1; // Mars/Saturn: 4 (>3.25), Sun–Jupiter: 5 (>4.00..4.67)
  const peakMin = helperMinBindus + 1;  // Mars/Saturn: 5, Sun–Jupiter: 6

  if (vargaBav === 0) {
    return { tier: "Bindu-Shunya (0)", isAboveAverage: false, helperMinBindus };
  }
  if (vargaBav >= peakMin) {
    return { tier: "Peak Helper", isAboveAverage: true, helperMinBindus };
  }
  if (vargaBav > exactAvg) {
    return { tier: "Above Average Helper", isAboveAverage: true, helperMinBindus };
  }
  if (vargaBav === floorAvg) {
    return { tier: "At / Near Average", isAboveAverage: false, helperMinBindus };
  }
  return { tier: "Below Average Drag", isAboveAverage: false, helperMinBindus };
}

function buildCombinedVerdict(
  vargaId: VargaId,
  savDelta: number,
  bavDelta: number,
  savTier: SavTrajectoryTier,
  bavTier: BavTrajectoryTier,
  helpers: GoelSevenPlanet[],
  drags: GoelSevenPlanet[]
): string {
  if (vargaId === "D1") {
    return "Personal Janma Kundali (D1) Baseline — all Divisional Charts are measured up or down relative to these SAV and BAV starting totals.";
  }

  const helperList = helpers.length > 0 ? helpers.join(", ") : "None above average";
  const dragNote = drags.length > 0 ? ` Watch extra effort during ${drags.join(", ")} periods.` : "";

  if (savDelta >= 20 && bavDelta >= 1) {
    return `Strong Surge (${savTier} • ${bavTier}): ${vargaId} rises sharply above your D1 starting baseline in both SAV (+${savDelta}) and BAV (+${bavDelta}), signaling smooth upliftment and high realization. Primary Dasha helpers: ${helperList}.`;
  }
  if (savDelta >= 6 && bavDelta >= 0) {
    const parityCaveat =
      bavDelta === 0
        ? " Matching your D1 BAV baseline indicates steady growth without decline, though peak ambitions require deliberate effort."
        : " Individual planets also gain BAV empowerment.";
    return `Upward Trajectory (${savTier} • ${bavTier}): ${vargaId} improves by +${savDelta} SAV over D1.${parityCaveat} Primary Dasha helpers: ${helperList}.${dragNote}`;
  }
  if (savDelta >= 6 && bavDelta < 0) {
    return `Status Rise with Ambition Ceiling (${savTier} • ${bavTier}): ${vargaId} SAV rises (+${savDelta}) showing real-world elevation above birth conditions, while BAV dips (${bavDelta}), meaning peak ambition ceilings depend heavily on helper Dashas (${helperList}).${dragNote}`;
  }
  if (savDelta >= -5 && bavDelta >= 0) {
    return `Steady Foundation (${savTier} • ${bavTier}): ${vargaId} holds near your D1 baseline (${savDelta >= 0 ? `+${savDelta}` : savDelta} SAV, ${bavDelta >= 0 ? `+${bavDelta}` : bavDelta} BAV). Progress activates selectively during strong helper Dashas (${helperList}).${dragNote}`;
  }
  return `Selective Effort Zone (${savTier} • ${bavTier}): ${vargaId} sits below D1 baseline (${savDelta} SAV, ${bavDelta >= 0 ? `+${bavDelta}` : bavDelta} BAV). Rather than broad effortless lift, breakthroughs concentrate specifically in your above-average helper Dashas (${helperList}).${dragNote}`;
}

function buildBirthTimeGuard(
  vargaId: VargaId,
  sensMap: Map<string, VargaSensitivityNode>
): VargaBirthTimeGuard | undefined {
  const node = sensMap.get(vargaId);
  if (!node) return undefined;

  const vuln = node.boundaryVulnerabilityIndex ?? "SECURE";
  let reliabilityNote = `${vargaId} Lagna changes roughly every ${node.timeSpanMinutesTotal} min (${node.boundaryCountdownFormatted || "stable window"}).`;

  if (vargaId === "D60") {
    reliabilityNote =
      vuln === "CRITICAL_SENSITIVE"
        ? `HIGH BIRTH-TIME CAUTION: D60 Lagna shifts every ~${node.timeSpanMinutesTotal} min and sits near a cusp (${node.boundaryCountdownFormatted}). Even a 1–2 min clock error flips D60 — treat D9 (~13.3 min span) as your primary benchmark.`
        : `D60 is supreme for karmic depth, but its Lagna shifts every ~${node.timeSpanMinutesTotal} min (1–4 min changes placements). Confirm rectified birth time and cross-verify against D9.`;
  } else if (vargaId === "D9") {
    reliabilityNote =
      vuln === "CRITICAL_SENSITIVE"
        ? `D9 Lagna is near a sign cusp (${node.boundaryCountdownFormatted}); verify birth time within ±2 min, though planets remain highly stable in D9.`
        : `Most Reliable Primary Check (V.P. Goel): D9 Lagna spans ~${node.timeSpanMinutesTotal} min (${node.boundaryCountdownFormatted}), making D9 far more resilient than D60 to minor birth-time inaccuracies.`;
  }

  return {
    vargaId,
    timeSpanMinutesTotal: node.timeSpanMinutesTotal,
    boundaryVulnerabilityIndex: vuln,
    boundaryCountdownFormatted: node.boundaryCountdownFormatted || "",
    reliabilityNote,
  };
}

function safeComputeSensitivities(ephemeris: EphemerisResult): Map<string, VargaSensitivityNode> {
  const map = new Map<string, VargaSensitivityNode>();
  try {
    const nodes = calculateVargaSensitivities(ephemeris);
    for (const n of nodes) {
      map.set(n.vargaId, n);
    }
  } catch {
    // Graceful fallback for synthetic ephemerides lacking location/utcDate
  }
  return map;
}

/**
 * Evaluate a single Divisional Chart (D1–D60) using V.P. Goel's 3-Method Ashtakavarga Projection.
 */
export function evaluateSingleVargaAshtakavarga(
  ephemeris: EphemerisResult,
  vargaId: VargaId,
  precomputedAv?: AshtakavargaResult,
  precomputedSensitivities?: Map<string, VargaSensitivityNode>
): SingleVargaAshtakavargaReport {
  const av = precomputedAv ?? calculateAshtakavarga(ephemeris);
  const sensMap = precomputedSensitivities ?? safeComputeSensitivities(ephemeris);
  const meta = VARGA_DEFINITIONS[vargaId];

  const ascLon = ephemeris.ascendant.siderealLongitude;
  const d1LagnaSignIndex = ((Math.floor(ascLon / 30) % 12) + 12) % 12;
  const vargaLagnaSignIndex = calculateVargaSign(ascLon, vargaId);

  let d1BaselineSav = 0;
  let d1BaselineBav = 0;
  let vargaSavTotal = 0;
  let vargaBavTotal = 0;

  const planets: PlanetVargaBinduEntry[] = [];
  const dashaHelpers: GoelSevenPlanet[] = [];
  const peakHelpers: GoelSevenPlanet[] = [];
  const dragPlanets: GoelSevenPlanet[] = [];
  const zeroBinduPlanets: GoelSevenPlanet[] = [];

  for (const planet of GOEL_SEVEN_PLANETS) {
    const pData = ephemeris.planets[planet];
    const lon = pData ? pData.siderealLongitude : 0;
    const d1SignIndex = ((Math.floor(lon / 30) % 12) + 12) % 12;
    const vargaSignIndex = calculateVargaSign(lon, vargaId);

    const d1SavPoints = av.sarvaRashiBindus[d1SignIndex] ?? 0;
    const vargaSavPoints = av.sarvaRashiBindus[vargaSignIndex] ?? 0;

    const bavDetail = av.bav[planet];
    const d1BavPoints = bavDetail?.rashiBindus[d1SignIndex] ?? 0;
    const vargaBavPoints = bavDetail?.rashiBindus[vargaSignIndex] ?? 0;
    const planetBavTotal = bavDetail?.totalBindus ?? BPHS_PLANET_BAV_TOTALS[planet];
    const exactMathAvg = Math.round((planetBavTotal / 12) * 100) / 100;

    d1BaselineSav += d1SavPoints;
    d1BaselineBav += d1BavPoints;
    vargaSavTotal += vargaSavPoints;
    vargaBavTotal += vargaBavPoints;

    const { tier, isAboveAverage, helperMinBindus } = classifyPlanetBavTier(
      vargaBavPoints,
      planetBavTotal / 12
    );

    if (isAboveAverage) dashaHelpers.push(planet);
    if (tier === "Peak Helper") peakHelpers.push(planet);
    if (tier === "Below Average Drag" || tier === "Bindu-Shunya (0)") dragPlanets.push(planet);
    if (vargaBavPoints === 0) zeroBinduPlanets.push(planet);

    const d1HouseFromD1Lagna = ((d1SignIndex - d1LagnaSignIndex + 12) % 12) + 1;
    const vargaHouseFromD1Lagna = ((vargaSignIndex - d1LagnaSignIndex + 12) % 12) + 1;
    const vargaHouseFromVargaLagna = ((vargaSignIndex - vargaLagnaSignIndex + 12) % 12) + 1;
    const isVargottama = vargaId !== "D1" && vargaSignIndex === d1SignIndex;

    const dashaRoleSummary =
      tier === "Bindu-Shunya (0)"
        ? `0/8 Bindu-Shunya in ${vargaId} (${RASHIS[vargaSignIndex].englishName}) — high friction during ${planet} Dasha for ${vargaId} matters.`
        : isAboveAverage
        ? `Primary Dasha Helper in ${vargaId}: ${vargaBavPoints} pts > ${exactMathAvg.toFixed(2)} avg (needs ≥${helperMinBindus}) — actively lifts ${vargaId} results in ${planet} Dasha.`
        : tier === "At / Near Average"
        ? `Steady / Average in ${vargaId}: ${vargaBavPoints} pts (avg ${exactMathAvg.toFixed(2)}) — balanced delivery requiring consistent effort.`
        : `Below Average Drag in ${vargaId}: ${vargaBavPoints} pts < ${exactMathAvg.toFixed(2)} avg — expect slower traction or hurdles during ${planet} Dasha.`;

    planets.push({
      planet,
      d1SignIndex,
      d1SignName: RASHIS[d1SignIndex].englishName,
      d1HouseFromD1Lagna,
      d1SavPoints,
      d1BavPoints,
      vargaSignIndex,
      vargaSignName: RASHIS[vargaSignIndex].englishName,
      vargaHouseFromD1Lagna,
      vargaHouseFromVargaLagna,
      vargaSavPoints,
      vargaBavPoints,
      savDelta: vargaSavPoints - d1SavPoints,
      bavDelta: vargaBavPoints - d1BavPoints,
      planetBavTotal,
      exactMathAvg,
      helperMinBindus,
      isAboveAverage,
      isVargottama,
      bavTier: tier,
      dashaRoleSummary,
    });
  }

  const savDelta = vargaSavTotal - d1BaselineSav;
  const bavDelta = vargaBavTotal - d1BaselineBav;
  const savDeltaPercent =
    d1BaselineSav > 0 ? Math.round((savDelta / d1BaselineSav) * 1000) / 10 : 0;
  const bavDeltaPercent =
    d1BaselineBav > 0 ? Math.round((bavDelta / d1BaselineBav) * 1000) / 10 : 0;

  const savTier = classifySavTier(savDelta);
  const bavTier = classifyBavTier(bavDelta);
  const combinedVerdict = buildCombinedVerdict(
    vargaId,
    savDelta,
    bavDelta,
    savTier,
    bavTier,
    dashaHelpers,
    dragPlanets
  );

  let prarabdhaNote: string | undefined;
  if (vargaId === "D9") {
    prarabdhaNote =
      "V.P. Goel Prarabdha Rule: Do not judge Navamsha (D9) Ashtakavarga merely as a marriage check (low points never deny marriage). D9 gauges Prarabdha — whether overall life smoothly rises above your D1 starting conditions or requires sustained effort.";
  }

  let careerDirection: SingleVargaAshtakavargaReport["careerDirection"];
  if (vargaId === "D10") {
    const strongDrivers = planets
      .filter((p) => p.isAboveAverage)
      .sort((a, b) => b.vargaBavPoints - a.vargaBavPoints || b.vargaSavPoints - a.vargaSavPoints)
      .map((p) => ({
        planet: p.planet,
        bav: p.vargaBavPoints,
        avg: p.exactMathAvg,
        domains: D10_CAREER_PROFILES[p.planet].strongDomains,
      }));
    const cautionPlanets = planets
      .filter((p) => p.bavTier === "Below Average Drag" || p.bavTier === "Bindu-Shunya (0)")
      .sort((a, b) => a.vargaBavPoints - b.vargaBavPoints)
      .map((p) => ({
        planet: p.planet,
        bav: p.vargaBavPoints,
        avg: p.exactMathAvg,
        caution: D10_CAREER_PROFILES[p.planet].weakCaution,
      }));

    const topDriverNames = strongDrivers.slice(0, 3).map((d) => `${d.planet} (${d.bav} pts)`).join(", ");
    const weakNames = cautionPlanets.slice(0, 2).map((c) => `${c.planet} (${c.bav} pts)`).join(", ");
    const summary =
      strongDrivers.length > 0
        ? `Primary D10 Career Drivers: ${topDriverNames} — career naturally gravitates toward their portfolios during their Dashas.${
            weakNames ? ` Lower D10 BAV in ${weakNames} indicates extra obstacles or strategic pivots during those Dashas.` : ""
          }`
        : "No single planet exceeds its mathematical BAV average in D10; rely on the highest-scoring SAV signs and transit support for career timing.";

    careerDirection = { strongDrivers, cautionPlanets, summary };
  }

  const horaCaveat =
    vargaId === "D2"
      ? "Classical Parashari D2 (Hora) maps all planets solely into Leo and Cancer, so its SAV total reflects only those two signs; evaluate wealth together with D4, D9, and D11."
      : undefined;

  const birthTimeGuard = buildBirthTimeGuard(vargaId, sensMap);

  const guideDef = VARGA_OUTCOME_GUIDES[vargaId];
  const activeDirection: VargaOutcomeGuide["activeDirection"] =
    vargaId === "D1"
      ? "equal"
      : savDelta > 0
      ? "more"
      : savDelta < 0
      ? "less"
      : bavDelta > 0
      ? "more"
      : bavDelta < 0
      ? "less"
      : "equal";

  const activeDirectionLabel =
    vargaId === "D1"
      ? "Personal Starting Baseline (0 Δ)"
      : activeDirection === "more"
      ? savDelta > 0 && bavDelta < 0
        ? `Higher SAV (+${savDelta}) / Lower BAV (${bavDelta}) — Mixed Uplift`
        : `Higher Than D1 Baseline (SAV ${savDelta >= 0 ? `+${savDelta}` : savDelta}, BAV ${bavDelta >= 0 ? `+${bavDelta}` : bavDelta})`
      : activeDirection === "less"
      ? savDelta < 0 && bavDelta > 0
        ? `Lower SAV (${savDelta}) / Higher BAV (+${bavDelta}) — Selective Helpers`
        : `Lower Than D1 Baseline (SAV ${savDelta}, BAV ${bavDelta >= 0 ? `+${bavDelta}` : bavDelta})`
      : "Baseline Parity (Matches D1)";

  const activeSummary =
    activeDirection === "more"
      ? guideDef.ifMore
      : activeDirection === "less"
      ? guideDef.ifLess
      : guideDef.ifEqual;

  const outcomeGuide: VargaOutcomeGuide = {
    ifMore: guideDef.ifMore,
    ifLess: guideDef.ifLess,
    ifEqual: guideDef.ifEqual,
    activeDirection,
    activeDirectionLabel,
    activeSummary,
  };

  return {
    vargaId,
    vargaName: meta.name,
    sanskritName: meta.sanskritName,
    domainLabel: VARGA_SHORT_DOMAINS[vargaId],
    vargaLagnaSignIndex,
    vargaLagnaSignName: RASHIS[vargaLagnaSignIndex].englishName,
    d1LagnaSignIndex,
    d1LagnaSignName: RASHIS[d1LagnaSignIndex].englishName,
    d1BaselineSav,
    vargaSavTotal,
    savDelta,
    savDeltaPercent,
    savTier,
    d1BaselineBav,
    vargaBavTotal,
    bavDelta,
    bavDeltaPercent,
    bavTier,
    planets,
    dashaHelpers,
    peakHelpers,
    dragPlanets,
    zeroBinduPlanets,
    helperCount: dashaHelpers.length,
    combinedVerdict,
    outcomeGuide,
    prarabdhaNote,
    careerDirection,
    horaCaveat,
    birthTimeGuard,
  };
}

/**
 * Master V.P. Goel Divisional Ashtakavarga Report across all 16 Shodashavarga charts (D1–D60).
 */
export function generateVargaAshtakavargaReport(
  ephemeris: EphemerisResult,
  precomputedAv?: AshtakavargaResult
): VargaAshtakavargaMasterReport {
  const av = precomputedAv ?? calculateAshtakavarga(ephemeris);
  const sensMap = safeComputeSensitivities(ephemeris);

  const allVargas = {} as Record<VargaId, SingleVargaAshtakavargaReport>;
  for (const vId of ALL_VARGA_IDS) {
    allVargas[vId] = evaluateSingleVargaAshtakavarga(ephemeris, vId, av, sensMap);
  }

  const d1Report = allVargas.D1;
  const keyVargas = KEY_GOEL_VARGAS.map((vId) => allVargas[vId]);
  const allVargasList = ALL_VARGA_IDS.map((vId) => allVargas[vId]);
  const allDivisionalVargas = ALL_VARGA_IDS.filter((vId) => vId !== "D1").map((vId) => allVargas[vId]);

  const rankedAll = [...allDivisionalVargas].sort(
    (a, b) => b.savDelta - a.savDelta || b.bavDelta - a.bavDelta
  );
  const topVarga = rankedAll[0];
  const lowVarga = rankedAll[rankedAll.length - 1];

  return {
    d1LagnaSignIndex: d1Report.d1LagnaSignIndex,
    d1LagnaSignName: d1Report.d1LagnaSignName,
    d1BaselineSav: d1Report.d1BaselineSav,
    d1BaselineBav: d1Report.d1BaselineBav,
    d1Planets: d1Report.planets,
    priorityVargas: {
      D9: allVargas.D9,
      D10: allVargas.D10,
      D60: allVargas.D60,
    },
    keyVargas,
    allDivisionalVargas,
    allVargasList,
    allVargas,
    strongestUpliftVarga: {
      vargaId: topVarga.vargaId,
      domainLabel: topVarga.domainLabel,
      savDelta: topVarga.savDelta,
      bavDelta: topVarga.bavDelta,
    },
    lowestDipVarga: {
      vargaId: lowVarga.vargaId,
      domainLabel: lowVarga.domainLabel,
      savDelta: lowVarga.savDelta,
      bavDelta: lowVarga.bavDelta,
    },
    methodologyNote:
      "V.P. Goel Personal-Baseline Protocol: D1 7-planet SAV & BAV sums establish your personal starting baseline. All 15 Divisional Charts (D2–D60) are scored against YOUR D1 baseline, and each planet's Varga BAV is filtered against its exact BPHS mathematical average (total BAV ÷ 12) to pinpoint Dasha helpers.",
  };
}

/**
 * Evaluate how any Vimshottari Dasha lord (including Rahu/Ketu via Varga sign dispositor)
 * performs across key Divisional Charts (D9, D10, D4, D7, D24, D60).
 */
export function evaluateDashaPlanetVargaSupport(
  planetName: string,
  ephemeris: EphemerisResult,
  precomputedReport?: VargaAshtakavargaMasterReport
): DashaPlanetVargaSupport {
  const report = precomputedReport ?? generateVargaAshtakavargaReport(ephemeris);
  const isNode = planetName === "Rahu" || planetName === "Ketu";

  const resolveForVarga = (vargaId: VargaId): DashaPlanetVargaSupportItem => {
    const vRep = report.allVargas[vargaId];
    let targetPlanet: GoelSevenPlanet = "Sun";
    let evaluatedViaDispositor = false;

    if (isNode) {
      const nodeLon = ephemeris.planets[planetName]?.siderealLongitude ?? 0;
      const nodeVargaSign = calculateVargaSign(nodeLon, vargaId);
      targetPlanet = SIGN_LORDS[nodeVargaSign];
      evaluatedViaDispositor = true;
    } else if ((GOEL_SEVEN_PLANETS as readonly string[]).includes(planetName)) {
      targetPlanet = planetName as GoelSevenPlanet;
    }

    const entry =
      vRep.planets.find((p) => p.planet === targetPlanet) ?? vRep.planets[0];

    const shortTag =
      entry.bavTier === "Peak Helper"
        ? "Peak Helper"
        : entry.bavTier === "Above Average Helper"
        ? "Helper"
        : entry.bavTier === "At / Near Average"
        ? "Average"
        : entry.bavTier === "Bindu-Shunya (0)"
        ? "0-Bindu Drag"
        : "Drag";

    return {
      vargaId,
      domainLabel: vRep.domainLabel,
      vargaSignName: entry.vargaSignName,
      bavPlanetUsed: targetPlanet,
      evaluatedViaDispositor,
      vargaBavPoints: entry.vargaBavPoints,
      vargaSavPoints: entry.vargaSavPoints,
      exactMathAvg: entry.exactMathAvg,
      helperMinBindus: entry.helperMinBindus,
      isAboveAverage: entry.isAboveAverage,
      bavTier: entry.bavTier,
      shortTag,
    };
  };

  const d9 = resolveForVarga("D9");
  const d10 = resolveForVarga("D10");
  const d4 = resolveForVarga("D4");
  const d7 = resolveForVarga("D7");
  const d24 = resolveForVarga("D24");
  const d60 = resolveForVarga("D60");

  const helperVargas = [d9, d10, d4, d7, d24, d60]
    .filter((item) => item.isAboveAverage)
    .map((item) => item.vargaId);

  const label = isNode ? `${planetName} (via Varga dispositor)` : planetName;
  const overallSummary =
    helperVargas.length > 0
      ? `${label} scores above its BAV average in ${helperVargas.join(", ")} (D9: ${d9.vargaBavPoints}/${d9.exactMathAvg.toFixed(1)} ${d9.shortTag}, D10: ${d10.vargaBavPoints}/${d10.exactMathAvg.toFixed(1)} ${d10.shortTag}).`
      : `${label} sits at or below mathematical BAV average in primary Vargas (D9: ${d9.vargaBavPoints}/${d9.exactMathAvg.toFixed(1)}, D10: ${d10.vargaBavPoints}/${d10.exactMathAvg.toFixed(1)}) — rely on transit timing & steady effort.`;

  return {
    dashaPlanet: planetName,
    d9,
    d10,
    d4,
    d7,
    d24,
    d60,
    overallSummary,
  };
}
