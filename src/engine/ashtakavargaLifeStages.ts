/**
 * V.P. Goel (Saral Jyotish / Bharatiya Vidya Bhavan) — Three Stages of Life & Classical Ideal House Bindus
 *
 * Implements the "at-a-glance" Samudaya Ashtakavarga (SAV, 337 Bindus) life-arc framework:
 *  1. Classical Ideal SAV Points per House: [25, 22, 29, 24, 25, 34, 19, 24, 29, 36, 54, 16] (exact sum = 337).
 *     - Good / Kendra / Trikona / Upachaya (6th, 11th) houses: scoring above ideal yields stronger positive results.
 *     - Difficult Trik houses (8th = 24, 12th = 16): scoring far above ideal introduces complications/outflows
 *       (with dual-edged occult/longevity/unearned wealth depth in H8 and investment/spiritual channeling in H12).
 *  2. House-Based Three Stages of Life (From Lagna — Primary Shortcut):
 *     - Stage 1 (Childhood / Dependent, Birth to ~20–22 yrs): H1 + H2 + H3 + H4 (Classical Floor: 100 | Avg: 112.3)
 *     - Stage 2 (Middle Age / Working, ~22 to 60 yrs):       H5 + H6 + H7 + H8 (Classical Floor: 102 | Avg: 112.3)
 *     - Stage 3 (Old Age / Legacy, 60+ yrs):                 H9 + H10 + H11 + H12 (Classical Ideal: 135 | Avg: 112.3)
 *  3. Conservation of 337 Bindus & Non-Fatalistic Diagnostic Framing (Not Brahma Vakya).
 *  4. Classical Sign-Based 4-Sign Blocks (Pisces–Gemini, Cancer–Libra, Scorpio–Aquarius) as reference-only.
 *  5. Ashtakavarga (cumulative support) vs. Shadbala (standalone strength) & North (Bindus) vs. South (Rekhas) guide.
 */

import { AshtakavargaResult } from "./ashtakavarga";
import { RASHIS } from "./constants";

export type HouseIdealPolarity = "beneficial_higher" | "trik_caution";

export interface ClassicalIdealHouseSpec {
  house: number;
  title: string;
  idealBindus: number;
  polarity: HouseIdealPolarity;
  classicalCommentary: string;
  ifMore: string;
  ifLess: string;
}

export const CLASSICAL_IDEAL_HOUSE_BINDUS: ClassicalIdealHouseSpec[] = [
  {
    house: 1,
    title: "1st House — Self / Lagna",
    idealBindus: 25,
    polarity: "beneficial_higher",
    classicalCommentary: "Foundation of vitality, personal magnetism, and self-direction.",
    ifMore: "Stronger physical vitality, confident presence, clear identity, and natural resilience in life.",
    ifLess: "Leaner innate buffer — thrives on steady self-care, confidence-building routines, and supportive environments.",
  },
  {
    house: 2,
    title: "2nd House — Wealth / Speech",
    idealBindus: 22,
    polarity: "beneficial_higher",
    classicalCommentary: "Accumulated wealth, family treasury, and persuasive speech.",
    ifMore: "Smoother savings accumulation, persuasive speech, strong family backing, and material security.",
    ifLess: "Tighter cash-flow cushion — rewards disciplined budgeting, structured saving, and mindful communication.",
  },
  {
    house: 3,
    title: "3rd House — Effort / Courage",
    idealBindus: 29,
    polarity: "beneficial_higher",
    classicalCommentary: "Self-effort, courage, initiative, and siblings/allies.",
    ifMore: "High initiative, bold follow-through, helpful siblings/teammates, and strong payoff from self-effort.",
    ifLess: "More measured risk appetite — succeeds best by focusing energy on fewer, high-conviction priorities.",
  },
  {
    house: 4,
    title: "4th House — Home / Happiness",
    idealBindus: 24,
    polarity: "beneficial_higher",
    classicalCommentary: "Inner peace, mother, home, landed assets, and emotional comfort.",
    ifMore: "Strong domestic comfort, peaceful home atmosphere, property ease, and an emotional shield against anxiety.",
    ifLess: "Greater inner restlessness or extra effort needed to build stable domestic roots and property comfort.",
  },
  {
    house: 5,
    title: "5th House — Intellect / Children",
    idealBindus: 25,
    polarity: "beneficial_higher",
    classicalCommentary: "Purva Punya, creative intellect, discernment, and progeny.",
    ifMore: "Sharp creative intelligence, wise decision-making, smooth learning, and pride/joy through children or mentees.",
    ifLess: "Rewards structured learning, methodical planning, and patient nurturing of creative or family milestones.",
  },
  {
    house: 6,
    title: "6th House — Overcoming Rivals & Illness",
    idealBindus: 34,
    polarity: "beneficial_higher",
    classicalCommentary: "Classically kept high (34) so the native has robust fighting power against disease, debt, and enemies.",
    ifMore: "Superior capacity to overcome competition, win tough disputes, manage debt cleanly, and bounce back from illness.",
    ifLess: "Lower automatic buffer against daily stress or workplace competition — prioritize preventive health and clear boundaries.",
  },
  {
    house: 7,
    title: "7th House — Partnership / Public Life",
    idealBindus: 19,
    polarity: "beneficial_higher",
    classicalCommentary: "Spouse, business partnerships, diplomacy, and public dealings.",
    ifMore: "Strong partnership support, public goodwill, smooth client diplomacy, and cooperative alliances.",
    ifLess: "Calls for conscious communication, mutual empathy, and clear partnership agreements rather than assumptions.",
  },
  {
    house: 8,
    title: "8th House — Longevity, Depth & Sudden Shifts",
    idealBindus: 24,
    polarity: "trik_caution",
    classicalCommentary: "Classics set H8 at 24 for balance; very high points (34–40+) bring dual-edged intensity: complications/sudden turns alongside long life, deep sadhana, occult insight, or unearned/inherited wealth.",
    ifMore: "Dual-edged intensity: stronger longevity, occult/research depth, or inherited/unearned wealth potential — paired with more sudden twists or emotional complexities to navigate calmly.",
    ifLess: "Steadier, more predictable life rhythm with fewer abrupt upheavals or tangled hidden complications.",
  },
  {
    house: 9,
    title: "9th House — Dharma / Fortune",
    idealBindus: 29,
    polarity: "beneficial_higher",
    classicalCommentary: "Bhagya (fortune), father/mentors, ethics, and higher wisdom.",
    ifMore: "Strong background luck, timely mentor/father support, ethical clarity, and graceful upward fortune.",
    ifLess: "Achievements come primarily through earned merit and disciplined execution rather than effortless luck.",
  },
  {
    house: 10,
    title: "10th House — Karma / Career",
    idealBindus: 36,
    polarity: "beneficial_higher",
    classicalCommentary: "Profession, social stature, executive authority, and public karma.",
    ifMore: "High professional authority, visible recognition, career momentum, and lasting institutional impact.",
    ifLess: "Career advances steadily through consistency and specialization rather than effortless spotlight (check 11th house gains too!).",
  },
  {
    house: 11,
    title: "11th House — Gains & Fulfillment",
    idealBindus: 54,
    polarity: "beneficial_higher",
    classicalCommentary: "Classical ceiling of 54 is practically unreachable — hence ANY high score (28–35+) strongly amplifies income, networks, and fulfilled desires.",
    ifMore: "Exceptional financial inflow, influential networks, and desires manifesting with noticeably lower friction.",
    ifLess: "Since 54 is a theoretical ceiling, scores of 28+ are already very productive; below 28 simply calls for focused income channels and strong Dasha timing.",
  },
  {
    house: 12,
    title: "12th House — Expenses, Foreign & Liberation",
    idealBindus: 16,
    polarity: "trik_caution",
    classicalCommentary: "Classics keep H12 low (16) to prevent uncontrolled expenses/leakage; higher points favor intentional investments, foreign settlement, charity, or spiritual detachment.",
    ifMore: "Elevated expenses, financial outflows, or restless sleep if unmanaged — channel constructively into planned investments, foreign ventures, charity, or spiritual retreat.",
    ifLess: "Tighter expense discipline, lower unplanned leakage, and stronger material retention.",
  },
];

export interface WorkedStageBenchmark {
  name: string;
  stage1: number;
  stage2: number;
  stage3: number;
  summary: string;
}

export const WORKED_STAGE_BENCHMARKS: WorkedStageBenchmark[] = [
  {
    name: "Lata Mangeshkar",
    stage1: 123,
    stage2: 102,
    stage3: 112,
    summary: "Happy early musical upbringing (123 > 112), relentless lifelong career work from age 13 right on the 102 floor, and comfortable, dignified old age at the 112 average.",
  },
  {
    name: "Anandamayi Ma",
    stage1: 111,
    stage2: 105,
    stage3: 122,
    summary: "Supported early years near 112 (111), intense spiritual sadhana & material detachment in mid-life (105 < 112), and deeply peaceful, revered later years with global ashrams (122).",
  },
  {
    name: "Ramakrishna Paramahamsa",
    stage1: 110,
    stage2: 100,
    stage3: 127,
    summary: "Good early years (110), extreme spiritual austerity in mid-life (100), and immense global legacy & reverence reflected in the 127 Stage-3 block approaching 135.",
  },
  {
    name: "Private Businessman (Lecture Case 2)",
    stage1: 125,
    stage2: 110,
    stage3: 102,
    summary: "Very comfortable childhood (125) and active mid-life (110), followed by tough later-life losses and setbacks where Stage 3 (102) fell far below 112 and the 135 ideal.",
  },
  {
    name: "Common Chart (Lecture Case 4)",
    stage1: 128,
    stage2: 107,
    stage3: 109,
    summary: "Smooth, trouble-free upbringing (128), active working mid-life above 102 (107), and modest steady improvement after 60 (109 vs. 107).",
  },
];

export interface HouseIdealEvaluation {
  house: number;
  title: string;
  signName?: string;
  actualBindus: number;
  idealBindus: number;
  delta: number;
  polarity: HouseIdealPolarity;
  status: "Strong Positive" | "Near Ideal / Solid" | "Below Ideal" | "Trik High (Watch)" | "Trik Balanced";
  activeDirection: "more" | "less" | "equal";
  classicalCommentary: string;
  ifMore: string;
  ifLess: string;
}

export type LifeStageId = "childhood" | "middle_age" | "old_age";

export interface LifeStageEvaluation {
  id: LifeStageId;
  stageNumber: 1 | 2 | 3;
  name: string;
  ageRange: string;
  houses: [number, number, number, number];
  houseBreakdown: { house: number; bindus: number; ideal: number }[];
  score: number;
  classicalBenchmark: number; // 100, 102, 135
  flatAverage: number; // 112.3
  deltaFromClassical: number;
  deltaFromFlatAvg: number;
  tier: string;
  tone: "emerald" | "sky" | "amber" | "rose";
  isCurrentStage: boolean;
  activeDirection: "more" | "less" | "equal";
  interpretation: string;
  ifMore: string;
  ifLess: string;
}

export interface SignBasedStageReference {
  stageName: string;
  signsLabel: string;
  signIndices: [number, number, number, number];
  score: number;
}

export interface AshtakavargaLifeStagesReport {
  totalSav: number;
  flatStageAverage: number; // 112.3
  stages: [LifeStageEvaluation, LifeStageEvaluation, LifeStageEvaluation];
  peakStage: { stageNumber: 1 | 2 | 3; name: string; score: number };
  mostEffortStage: { stageNumber: 1 | 2 | 3; name: string; score: number };
  lifeArcHeadline: string;
  conservationSummary: string;
  houseIdeals: HouseIdealEvaluation[];
  highPositiveHouses: number[];
  trikWatchHouses: number[];
  signBasedReference: {
    blocks: [SignBasedStageReference, SignBasedStageReference, SignBasedStageReference];
    note: string;
  };
  shadbalaVsAshtakavargaNote: string;
  terminologyNote: string;
  brahmaVakyaDisclaimer: string;
  benchmarks: WorkedStageBenchmark[];
}

const FLAT_STAGE_AVG = Math.round((337 / 3) * 10) / 10; // 112.3

/**
 * Evaluate V.P. Goel's Three Stages of Life (H1–4, H5–8, H9–12) & Classical Ideal Points per House (25..16 = 337).
 */
export function evaluateAshtakavargaLifeStages(
  av: AshtakavargaResult,
  ascendantSignIndex?: number,
  currentAge?: number
): AshtakavargaLifeStagesReport {
  const h = av.sarvaHouseBindus;

  // 1. Evaluate all 12 houses against Classical Ideal Points
  const highPositiveHouses: number[] = [];
  const trikWatchHouses: number[] = [];

  const houseIdeals: HouseIdealEvaluation[] = CLASSICAL_IDEAL_HOUSE_BINDUS.map((spec, idx) => {
    const actual = h[idx] ?? 0;
    const delta = actual - spec.idealBindus;
    const signName =
      ascendantSignIndex !== undefined
        ? RASHIS[(ascendantSignIndex + idx) % 12]?.englishName
        : undefined;

    const activeDirection: "more" | "less" | "equal" =
      delta > 0 ? "more" : delta < 0 ? "less" : "equal";

    let status: HouseIdealEvaluation["status"];
    if (spec.polarity === "trik_caution") {
      // H8 (ideal 24) & H12 (ideal 16): noticeably above ideal warrants mindful channeling
      const cautionMargin = spec.house === 8 ? 6 : 8; // H8 >= 30, H12 >= 24
      if (actual >= spec.idealBindus + cautionMargin) {
        status = "Trik High (Watch)";
        trikWatchHouses.push(spec.house);
      } else {
        status = "Trik Balanced";
      }
    } else if (spec.house === 11) {
      // H11 ideal 54 is a theoretical ceiling: >=30 is Strong Positive, 28-29 Near Ideal / Solid
      if (actual >= 30) {
        status = "Strong Positive";
        highPositiveHouses.push(spec.house);
      } else if (actual >= 27) {
        status = "Near Ideal / Solid";
      } else {
        status = "Below Ideal";
      }
    } else {
      if (actual >= spec.idealBindus) {
        status = "Strong Positive";
        highPositiveHouses.push(spec.house);
      } else if (actual >= spec.idealBindus - 3 && actual >= 25) {
        status = "Near Ideal / Solid";
      } else {
        status = "Below Ideal";
      }
    }

    return {
      house: spec.house,
      title: spec.title,
      signName,
      actualBindus: actual,
      idealBindus: spec.idealBindus,
      delta,
      polarity: spec.polarity,
      status,
      activeDirection,
      classicalCommentary: spec.classicalCommentary,
      ifMore: spec.ifMore,
      ifLess: spec.ifLess,
    };
  });

  // 2. Compute House-Based Three Stages of Life (H1–4, H5–8, H9–12)
  const s1Score = (h[0] ?? 0) + (h[1] ?? 0) + (h[2] ?? 0) + (h[3] ?? 0);
  const s2Score = (h[4] ?? 0) + (h[5] ?? 0) + (h[6] ?? 0) + (h[7] ?? 0);
  const s3Score = (h[8] ?? 0) + (h[9] ?? 0) + (h[10] ?? 0) + (h[11] ?? 0);

  const stage1: LifeStageEvaluation = {
    id: "childhood",
    stageNumber: 1,
    name: "Stage 1 — Childhood & Dependent Phase",
    ageRange: "Birth to ~20–22 yrs",
    houses: [1, 2, 3, 4],
    houseBreakdown: [0, 1, 2, 3].map((i) => ({
      house: i + 1,
      bindus: h[i] ?? 0,
      ideal: CLASSICAL_IDEAL_HOUSE_BINDUS[i].idealBindus,
    })),
    score: s1Score,
    classicalBenchmark: 100,
    flatAverage: FLAT_STAGE_AVG,
    deltaFromClassical: s1Score - 100,
    deltaFromFlatAvg: Math.round((s1Score - FLAT_STAGE_AVG) * 10) / 10,
    tier:
      s1Score >= 112
        ? "Smooth & Very Comfortable Upbringing"
        : s1Score >= 100
        ? "Supported & Stable Early Years"
        : "Effort-Heavy / Early Self-Reliance",
    tone: s1Score >= 112 ? "emerald" : s1Score >= 100 ? "sky" : "amber",
    isCurrentStage: currentAge !== undefined && currentAge < 22,
    activeDirection: s1Score >= 100 ? (s1Score > 100 ? "more" : "equal") : "less",
    interpretation:
      s1Score >= 112
        ? `At ${s1Score} pts (above both the 100 classical floor and 112.3 avg), childhood and early student years carry strong support, comfort, and smooth foundational growth.`
        : s1Score >= 100
        ? `At ${s1Score} pts (above the 100 classical floor), early life is solidly supported with healthy family/educational backing and manageable growing responsibilities.`
        : `At ${s1Score} pts (below the 100 classical floor), early years demand quicker maturity and self-reliance — which mathematically conserves more bindus for later life stages.`,
    ifMore:
      "Scoring above 100 (especially ≥ 112) brings a sheltered, comfortable upbringing, strong early family backing, and smooth schooling/foundation years.",
    ifLess:
      "Scoring below 100 points to early self-reliance, stricter circumstances, or faster growing-up — while reserving higher SAV strength for middle and old age.",
  };

  const stage2: LifeStageEvaluation = {
    id: "middle_age",
    stageNumber: 2,
    name: "Stage 2 — Middle Age (Career & Family)",
    ageRange: "~22 to 60 yrs",
    houses: [5, 6, 7, 8],
    houseBreakdown: [4, 5, 6, 7].map((i) => ({
      house: i + 1,
      bindus: h[i] ?? 0,
      ideal: CLASSICAL_IDEAL_HOUSE_BINDUS[i].idealBindus,
    })),
    score: s2Score,
    classicalBenchmark: 102,
    flatAverage: FLAT_STAGE_AVG,
    deltaFromClassical: s2Score - 102,
    deltaFromFlatAvg: Math.round((s2Score - FLAT_STAGE_AVG) * 10) / 10,
    tier:
      s2Score >= 112
        ? "High Flow & Mid-Life Prosperity"
        : s2Score >= 102
        ? "Active Work & Productive Effort"
        : "Intense Hard Work / Heavy Responsibility",
    tone: s2Score >= 112 ? "emerald" : s2Score >= 102 ? "sky" : "rose",
    isCurrentStage: currentAge !== undefined && currentAge >= 22 && currentAge < 60,
    activeDirection: s2Score >= 102 ? (s2Score > 102 ? "more" : "equal") : "less",
    interpretation:
      s2Score >= 112
        ? `At ${s2Score} pts (above both the 102 classical floor and 112.3 avg), active working years carry strong collective backing, smoother career traction, and robust family/partner support.`
        : s2Score >= 102
        ? `At ${s2Score} pts (above the 102 classical floor, below 112.3 avg), middle age is an active, hardworking era where steady dedication and smart Dasha timing steadily build wealth and standing.`
        : `At ${s2Score} pts (below the 102 classical floor), middle age demands heavy effort, persistence, or disciplined austerity — remember that lower mid-life points naturally push greater comfort into your other blocks.`,
    ifMore:
      "Scoring above 102 (especially ≥ 112) supports smoother career momentum, stronger stamina against competition/obstacles, and rewarding family & partnership progress.",
    ifLess:
      "Scoring below 102 signals an effort-intensive middle age requiring relentless hard work, patience, or spiritual/disciplined detachment (as seen in Ramakrishna 100 & Lata Mangeshkar 102).",
  };

  const stage3: LifeStageEvaluation = {
    id: "old_age",
    stageNumber: 3,
    name: "Stage 3 — Old Age & Later-Life Legacy",
    ageRange: "60+ yrs onward",
    houses: [9, 10, 11, 12],
    houseBreakdown: [8, 9, 10, 11].map((i) => ({
      house: i + 1,
      bindus: h[i] ?? 0,
      ideal: CLASSICAL_IDEAL_HOUSE_BINDUS[i].idealBindus,
    })),
    score: s3Score,
    classicalBenchmark: 135,
    flatAverage: FLAT_STAGE_AVG,
    deltaFromClassical: s3Score - 135,
    deltaFromFlatAvg: Math.round((s3Score - FLAT_STAGE_AVG) * 10) / 10,
    tier:
      s3Score >= 122
        ? "Abundant, Independent & Respected Old Age"
        : s3Score >= 112
        ? "Comfortable & Self-Reliant Later Years"
        : s3Score >= 102
        ? "Modest & Measured Later Years"
        : "Proactive Retirement & Support Planning Advised",
    tone: s3Score >= 122 ? "emerald" : s3Score >= 112 ? "sky" : s3Score >= 102 ? "amber" : "rose",
    isCurrentStage: currentAge !== undefined && currentAge >= 60,
    activeDirection: s3Score >= 112 ? "more" : "less",
    interpretation:
      s3Score >= 122
        ? `At ${s3Score} pts (well above 112.3 avg and approaching the 135 classical ideal), old age promises high independence, dignity, lasting reputation/legacy, and zero need to depend on others.`
        : s3Score >= 112
        ? `At ${s3Score} pts (at or above the 112.3 avg), retirement and later years are comfortable, peaceful, and self-sufficient.`
        : s3Score >= 102
        ? `At ${s3Score} pts (below the 112.3 avg; ${s3Score >= s2Score ? "slightly higher than" : "softer than"} Stage 2's ${s2Score}), later life stays manageable when paired with steady retirement savings and health routines.`
        : `At ${s3Score} pts (below 102 and far from the 135 ideal), plan financial reserves, reliable partnerships, and preventive wellness well ahead of age 60 — treat this as an empowering early planning signal, not destiny.`,
    ifMore:
      "Scoring ≥ 112 (and especially 120–135) grants a dignified, self-reliant old age with strong financial/social cushions and lasting reputation — never having to rely on others' charity.",
    ifLess:
      "Scoring below 112 (especially < 102) urges proactive retirement planning, debt-free assets, and vetted trustees/support well before age 60 so later life stays peaceful and secure.",
  };

  const stages: [LifeStageEvaluation, LifeStageEvaluation, LifeStageEvaluation] = [
    stage1,
    stage2,
    stage3,
  ];

  const sortedStages = [...stages].sort((a, b) => b.score - a.score);
  const peak = sortedStages[0];
  const low = sortedStages[sortedStages.length - 1];

  const lifeArcHeadline =
    s3Score > s1Score && s3Score > s2Score
      ? `Rising Later-Life Arc (${s1Score} → ${s2Score} → ${s3Score}): Strongest comfort and legacy blossom in Stage 3 (Old Age).`
      : s2Score >= s1Score && s2Score >= s3Score
      ? `Peak Mid-Life Engine (${s1Score} → ${s2Score} → ${s3Score}): Highest collective momentum concentrates in Stage 2 (Career & Family).`
      : s3Score >= s2Score
      ? `Strong Start & Rising Retirement (${s1Score} → ${s2Score} → ${s3Score}): Comfortable early foundation, active mid-life work, and an upward turn in Stage 3.`
      : `Front-Loaded Comfort Arc (${s1Score} → ${s2Score} → ${s3Score}): Strongest natural cushion early on; channel mid-life gains into solid Stage 3 retirement reserves.`;

  const conservationSummary = `337-Bindu Conservation Law: Because total SAV points across all 12 houses always equal ${av.totalSAV}, your highest energy concentrates in ${peak.name} (${peak.score} pts) while ${low.name} (${low.score} pts) calls for more deliberate effort or planning.`;

  // 3. Classical Sign-Based 4-Sign Reference Blocks (Reference Only — Not Goel's Primary Shortcut)
  const r = av.sarvaRashiBindus;
  const signBlocks: [SignBasedStageReference, SignBasedStageReference, SignBasedStageReference] = [
    {
      stageName: "Sign Block 1 (Pisces → Gemini)",
      signsLabel: "Pisces + Aries + Taurus + Gemini",
      signIndices: [11, 0, 1, 2],
      score: (r[11] ?? 0) + (r[0] ?? 0) + (r[1] ?? 0) + (r[2] ?? 0),
    },
    {
      stageName: "Sign Block 2 (Cancer → Libra)",
      signsLabel: "Cancer + Leo + Virgo + Libra",
      signIndices: [3, 4, 5, 6],
      score: (r[3] ?? 0) + (r[4] ?? 0) + (r[5] ?? 0) + (r[6] ?? 0),
    },
    {
      stageName: "Sign Block 3 (Scorpio → Aquarius)",
      signsLabel: "Scorpio + Sagittarius + Capricorn + Aquarius",
      signIndices: [7, 8, 9, 10],
      score: (r[7] ?? 0) + (r[8] ?? 0) + (r[9] ?? 0) + (r[10] ?? 0),
    },
  ];

  return {
    totalSav: av.totalSAV,
    flatStageAverage: FLAT_STAGE_AVG,
    stages,
    peakStage: { stageNumber: peak.stageNumber, name: peak.name, score: peak.score },
    mostEffortStage: { stageNumber: low.stageNumber, name: low.name, score: low.score },
    lifeArcHeadline,
    conservationSummary,
    houseIdeals,
    highPositiveHouses,
    trikWatchHouses,
    signBasedReference: {
      blocks: signBlocks,
      note: "Reference Only: Classical texts also group fixed zodiac signs (Pisces–Gemini, Cancer–Libra, Scorpio–Aquarius), but V.P. Goel recommends using the Lagna-based House blocks (H1–4, H5–8, H9–12) above for this quick life-stage reading.",
    },
    shadbalaVsAshtakavargaNote:
      "Shadbala vs. Ashtakavarga: Shadbala measures a planet's standalone, inherent strength independent of other planets; Ashtakavarga measures the cumulative collective support a house or planet receives from all other planets combined (7 planets = 337 total SAV points, ~28.08/house).",
    terminologyNote:
      "North vs. South Terminology: Benefic points are called Bindus (dots) in North India and Rekhas (lines) in South India — both refer to the exact same 337-point Parashari support matrix.",
    brahmaVakyaDisclaimer:
      "V.P. Goel Diagnostic Principle: Treat the Three Stages of Life as a broad at-a-glance diagnostic indicator — NOT an absolute decree (Brahma Vakya). Always synthesize with Dashas, Divisional Charts (D9/D10), and transits.",
    benchmarks: WORKED_STAGE_BENCHMARKS,
  };
}
