/**
 * Classical Vedic Parashari Ashtakavarga & Bhinnaashtakavarga Engine
 * Based on Brihat Parashara Hora Shastra (BPHS)
 * Total Sarvashtakavarga (SAV) = 337 Bindus
 * Includes Directional Strength (Dik-Shuddhi / Dig-Bala in Ashtakavarga):
 * - East (Purva): Houses 1, 5, 9 (Dharma Trikona / Fire)
 * - South (Dakshina): Houses 2, 6, 10 (Artha Trikona / Earth)
 * - West (Pashchima): Houses 3, 7, 11 (Kama Trikona / Air)
 * - North (Uttara): Houses 4, 8, 12 (Moksha Trikona / Water)
 */

import { EphemerisResult } from "./types";
import { RASHIS } from "./constants";

export interface ContributorRule {
  sun: number[];
  moon: number[];
  mars: number[];
  mercury: number[];
  jupiter: number[];
  venus: number[];
  saturn: number[];
  lagna: number[];
}

// Classical BPHS Benefic House Offsets (1-indexed from contributor)
export const BAV_RULES: Record<string, ContributorRule> = {
  Sun: {
    sun: [1, 2, 4, 7, 8, 9, 10, 11],
    moon: [3, 6, 10, 11],
    mars: [1, 2, 4, 7, 8, 9, 10, 11],
    mercury: [3, 5, 6, 9, 10, 11, 12],
    jupiter: [5, 6, 9, 11],
    venus: [6, 7, 12],
    saturn: [1, 2, 4, 7, 8, 9, 10, 11],
    lagna: [3, 4, 6, 10, 11, 12],
  },
  Moon: {
    sun: [3, 6, 7, 8, 10, 11],
    moon: [1, 3, 6, 7, 10, 11],
    mars: [2, 3, 5, 6, 9, 10, 11],
    mercury: [1, 3, 4, 5, 7, 8, 10, 11],
    jupiter: [1, 4, 7, 8, 10, 11, 12],
    venus: [3, 4, 5, 7, 9, 10, 11],
    saturn: [3, 5, 6, 11],
    lagna: [3, 6, 10, 11],
  },
  Mars: {
    sun: [3, 5, 6, 10, 11],
    moon: [3, 6, 11],
    mars: [1, 2, 4, 7, 8, 10, 11],
    mercury: [3, 5, 6, 11],
    jupiter: [6, 10, 11, 12],
    venus: [6, 8, 11, 12],
    saturn: [1, 4, 7, 8, 9, 10, 11],
    lagna: [1, 3, 6, 10, 11],
  },
  Mercury: {
    sun: [5, 6, 9, 11, 12],
    moon: [2, 4, 6, 8, 10, 11],
    mars: [1, 2, 4, 7, 8, 9, 10, 11],
    mercury: [1, 3, 5, 6, 9, 10, 11, 12],
    jupiter: [6, 8, 11, 12],
    venus: [1, 2, 3, 4, 5, 8, 9, 11],
    saturn: [1, 2, 4, 7, 8, 9, 10, 11],
    lagna: [1, 2, 4, 6, 8, 10, 11],
  },
  Jupiter: {
    sun: [1, 2, 3, 4, 7, 8, 9, 10, 11],
    moon: [2, 5, 7, 9, 11],
    mars: [1, 2, 4, 7, 8, 10, 11],
    mercury: [1, 2, 4, 5, 6, 9, 10, 11],
    jupiter: [1, 2, 3, 4, 7, 8, 10, 11],
    venus: [2, 5, 6, 9, 10, 11],
    saturn: [3, 5, 6, 12],
    lagna: [1, 2, 4, 5, 6, 7, 9, 10, 11],
  },
  Venus: {
    sun: [8, 11, 12],
    moon: [1, 2, 3, 4, 5, 8, 9, 11, 12],
    mars: [3, 5, 6, 9, 11, 12],
    mercury: [3, 5, 6, 9, 11],
    jupiter: [5, 8, 9, 10, 11],
    venus: [1, 2, 3, 4, 5, 8, 9, 10, 11],
    saturn: [3, 4, 5, 8, 9, 10, 11],
    lagna: [1, 2, 3, 4, 5, 8, 9, 11],
  },
  Saturn: {
    sun: [1, 2, 4, 7, 8, 10, 11],
    moon: [3, 6, 11],
    mars: [3, 5, 6, 10, 11, 12],
    mercury: [6, 8, 9, 10, 11, 12],
    jupiter: [5, 6, 11, 12],
    venus: [6, 11, 12],
    saturn: [3, 5, 6, 11],
    lagna: [1, 3, 4, 6, 10, 11],
  },
  Lagna: {
    sun: [3, 4, 6, 10, 11, 12],
    moon: [3, 6, 10, 11, 12],
    mars: [1, 3, 6, 10, 11],
    mercury: [1, 2, 4, 6, 8, 10, 11],
    jupiter: [1, 2, 4, 5, 6, 7, 9, 10, 11],
    venus: [1, 2, 3, 4, 5, 8, 9],
    saturn: [1, 3, 4, 6, 10, 11],
    lagna: [3, 6, 10, 11],
  },
};

export interface GrahaBAVDetail {
  planetId: string;
  planetName: string;
  sanskritName: string;
  symbol: string;
  color: string;
  totalBindus: number; // e.g. 48 for Sun, 49 for Moon, etc.
  rashiBindus: number[]; // 12 signs (0=Aries, 11=Pisces)
  houseBindus: number[]; // 12 houses (0=1st House, 11=12th House)
  matrix: Record<string, number[]>; // [contributorKey][signIndex] = 0 or 1
  directional: {
    east: number; // Houses 1, 5, 9 (or Rashi Fire [0,4,8] for Lagna Vastu)
    south: number; // Houses 2, 6, 10 (or Rashi Earth [1,5,9] for Lagna Vastu)
    west: number; // Houses 3, 7, 11 (or Rashi Air [2,6,10] for Lagna Vastu)
    north: number; // Houses 4, 8, 12 (or Rashi Water [3,7,11] for Lagna Vastu)
    bestDirection: "East" | "South" | "West" | "North";
    bestBindus: number;
    purpose: string;
  };
  rashiDirectional?: {
    east: number; // Aries, Leo, Sagittarius (0, 4, 8)
    south: number; // Taurus, Virgo, Capricorn (1, 5, 9)
    west: number; // Gemini, Libra, Aquarius (2, 6, 10)
    north: number; // Cancer, Scorpio, Pisces (3, 7, 11)
    bestDirection: "East" | "South" | "West" | "North";
    bestBindus: number;
  };
}

export interface DirectionalStrength {
  direction: "East" | "South" | "West" | "North";
  sanskritName: string;
  hindiName: string;
  houses: [number, number, number];
  trikonaName: string;
  element: string;
  bindus: number;
  percentage: number;
  significance: string;
  recommendedActivities: string[];
}

export interface AshtakavargaDirectionAnalysis {
  overall: {
    east: number;
    south: number;
    west: number;
    north: number;
    directions: DirectionalStrength[];
    bestDirection: DirectionalStrength;
  };
  planetDirections: Record<
    string,
    {
      planetId: string;
      planetName: string;
      sanskritName: string;
      symbol: string;
      color: string;
      east: number;
      south: number;
      west: number;
      north: number;
      bestDirection: "East" | "South" | "West" | "North";
      bestBindus: number;
      purpose: string;
    }
  >;
}

export interface DirectionalPlotRanking {
  direction: "East" | "South" | "West" | "North";
  sanskritName: string;
  hindiName: string;
  houses: [number, number, number];
  rashiNames: [string, string, string];
  trikonaName: string;
  element: string;
  bindus: number;
  percentage: number;
  rank: number;
  status: "Highly Auspicious" | "Favorable" | "Moderate" | "Avoid";
  plotVerdict: string;
  vastuGuidelines: string[];
}

export interface LagnaPlotPurchaseAnalysis {
  bestDirection: "East" | "South" | "West" | "North";
  bestBindus: number;
  totalLagnaBindus: number; // 49
  percentage: number;
  sanskritName: string;
  hindiName: string;
  element: string;
  trikonaName: string;
  rashiNames: string[];
  houseNumbers: [number, number, number];
  plotPurchaseRecommendation: string;
  directionalRankings: DirectionalPlotRanking[];
}

export interface AshtakavargaResult {
  sarvaRashiBindus: number[]; // 12 signs (0=Aries, 11=Pisces)
  sarvaHouseBindus: number[]; // 12 houses (0=1st House, 11=12th House)
  totalSAV: number; // Total SAV Bindus (Sum is 337)
  bav: Record<string, GrahaBAVDetail>;
  lagnaRashiIndex: number;
  directionalAnalysis: AshtakavargaDirectionAnalysis;
  rashiDirectionalAnalysis: AshtakavargaDirectionAnalysis;
  lagnaPlotPurchase: LagnaPlotPurchaseAnalysis;
}

type CardinalDirection = "East" | "South" | "West" | "North";

const ZODIAC_RASHI_DIRECTIONS: {
  direction: CardinalDirection;
  key: "east" | "south" | "west" | "north";
  sanskritName: string;
  hindiName: string;
  signIndices: [number, number, number];
  trikonaName: string;
  element: string;
  significance: string;
  recommendedActivities: string[];
  vastuGuidelines: string[];
}[] = [
  {
    direction: "East",
    key: "east",
    sanskritName: "Purva (पूर्व)",
    hindiName: "पूर्व दिशा",
    signIndices: [0, 4, 8], // Aries, Leo, Sagittarius
    trikonaName: "Agni Rashi Trikona (Mesha • Simha • Dhanu)",
    element: "Fire (Agni / अग्नि)",
    significance: "Zodiacal Fire triad (Aries, Leo, Sagittarius): physical vitality, leadership, solar clarity & eastern sector alignment",
    recommendedActivities: [
      "Orient main workspace or meditation seat toward East",
      "Keep eastern plot boundary open with morning sunlight",
      "Initiate leadership decisions facing East",
    ],
    vastuGuidelines: [
      "Ideal for residential plots with slope descending towards East or North-East (Ishanya).",
      "Plot entrance facing East brings Surya's blessings, robust physical health, societal dignity, and lineage vitality.",
      "Ensure maximum open space in East and minimal heavy obstruction along the eastern boundary.",
    ],
  },
  {
    direction: "South",
    key: "south",
    sanskritName: "Dakshina (दक्षिण)",
    hindiName: "दक्षिण दिशा",
    signIndices: [1, 5, 9], // Taurus, Virgo, Capricorn
    trikonaName: "Prithvi Rashi Trikona (Vrishabha • Kanya • Makara)",
    element: "Earth (Prithvi / पृथ्वी)",
    significance: "Zodiacal Earth triad (Taurus, Virgo, Capricorn): material assets, structural stability & southern sector grounding",
    recommendedActivities: [
      "Strengthen southern perimeter walls and grounded assets",
      "Ideal sector for commercial storage or heavy execution",
      "Preserve tangible wealth with solid southern anchoring",
    ],
    vastuGuidelines: [
      "Optimal for commercial plots, industrial real estate, corporate offices, or wealth-generating assets.",
      "Ensure the southern perimeter is elevated, heavy, and solid to ground and preserve financial gains.",
      "Avoid low-lying or declining slopes towards South; combine with North-facing interior entrance.",
    ],
  },
  {
    direction: "West",
    key: "west",
    sanskritName: "Pashchima (पश्चिम)",
    hindiName: "पश्चिम दिशा",
    signIndices: [2, 6, 10], // Gemini, Libra, Aquarius
    trikonaName: "Vayu Rashi Trikona (Mithuna • Tula • Kumbha)",
    element: "Air (Vayu / वायु)",
    significance: "Zodiacal Air triad (Gemini, Libra, Aquarius): trade, networks, partnerships & western commercial leverage",
    recommendedActivities: [
      "Expand collaborative partnerships and client networks",
      "Conduct trade negotiations in western sector",
      "Maintain balanced elevation on western plot boundaries",
    ],
    vastuGuidelines: [
      "Highly lucrative for trading centers, retail complexes, rental commercial lands, and partnership hubs.",
      "Elevated western boundary with heavy perimeter planting safeguards steady profit inflows.",
      "Facilitates public networking, large client footfall, and fulfillment of material ambitions.",
    ],
  },
  {
    direction: "North",
    key: "north",
    sanskritName: "Uttara (उत्तर)",
    hindiName: "उत्तर दिशा",
    signIndices: [3, 7, 11], // Cancer, Scorpio, Pisces
    trikonaName: "Jala Rashi Trikona (Karka • Vrischika • Meena)",
    element: "Water (Jala / जल)",
    significance: "Zodiacal Water triad (Cancer, Scorpio, Pisces): Kubera treasury flow, intellectual intuition & northern openness",
    recommendedActivities: [
      "Keep northern sector open, bright, and cleanly graded",
      "Align study, treasury safe, or healing sanctum northward",
      "Leverage intuitive calm and liquid wealth inflows",
    ],
    vastuGuidelines: [
      "Supreme direction for tranquil family homes, ancestral sanctums, and perpetual wealth (Kubera Sthana).",
      "Keep the northern and north-eastern boundary wide, open, and cleanly graded with underground water reserves.",
      "Bestows mental tranquility, high intellectual accomplishments, domestic bliss, and financial liquidity.",
    ],
  },
];

function summarizeQuadrantBindus(arr: number[]): {
  east: number;
  south: number;
  west: number;
  north: number;
  bestDirection: CardinalDirection;
  bestBindus: number;
} {
  const east = (arr[0] ?? 0) + (arr[4] ?? 0) + (arr[8] ?? 0);
  const south = (arr[1] ?? 0) + (arr[5] ?? 0) + (arr[9] ?? 0);
  const west = (arr[2] ?? 0) + (arr[6] ?? 0) + (arr[10] ?? 0);
  const north = (arr[3] ?? 0) + (arr[7] ?? 0) + (arr[11] ?? 0);
  const sorted = [
    { dir: "East" as const, val: east },
    { dir: "South" as const, val: south },
    { dir: "West" as const, val: west },
    { dir: "North" as const, val: north },
  ].sort((a, b) => b.val - a.val);
  return { east, south, west, north, bestDirection: sorted[0].dir, bestBindus: sorted[0].val };
}

const PLANET_PURPOSES: Record<string, string> = {
  Sun: "Leadership, Government dealings, Vitality, Authority, Career initiation",
  Moon: "Residence, Mental peace, Emotional wellbeing, Water activities, Mother's blessings",
  Mars: "Property / Land purchase, Real estate, Surgery, Sports, Legal victory",
  Mercury: "Business ventures, Higher education, Commerce, Accounting, Writing & Trading",
  Jupiter: "Spiritual pilgrimage, Wealth accumulation, Guru blessings, Temple worship, Financial investments",
  Venus: "Marriage, Purchasing vehicles/luxury, Artistic creation, Romantic harmony",
  Saturn: "Long-term factories, Labor, Mining, Deep spiritual discipline, Property foundation",
  Lagna: "Plot & Land Purchase Direction (वास्तु भूमि क्रय दिशा), Bodily vitality, General physical orientation, Health & Longevity",
};

export function calculateAshtakavarga(ephemeris: EphemerisResult): AshtakavargaResult {
  const planets = ephemeris.planets;
  const lagnaRashiIndex = ephemeris.ascendant.rashi.index;

  // Positions of 7 Grahas and Lagna in 0-11 sign indices
  const contributorPositions: Record<string, number> = {
    sun: planets["Sun"] ? planets["Sun"].rashi.index : 0,
    moon: planets["Moon"] ? planets["Moon"].rashi.index : 0,
    mars: planets["Mars"] ? planets["Mars"].rashi.index : 0,
    mercury: planets["Mercury"] ? planets["Mercury"].rashi.index : 0,
    jupiter: planets["Jupiter"] ? planets["Jupiter"].rashi.index : 0,
    venus: planets["Venus"] ? planets["Venus"].rashi.index : 0,
    saturn: planets["Saturn"] ? planets["Saturn"].rashi.index : 0,
    lagna: lagnaRashiIndex,
  };

  const classicalPlanets = [
    { id: "Sun", name: "Sun", sanskrit: "Surya", symbol: "☉", color: "#FFB300" },
    { id: "Moon", name: "Moon", sanskrit: "Chandra", symbol: "☽", color: "#E0E0E0" },
    { id: "Mars", name: "Mars", sanskrit: "Mangala", symbol: "♂", color: "#E53935" },
    { id: "Mercury", name: "Mercury", sanskrit: "Budha", symbol: "☿", color: "#43A047" },
    { id: "Jupiter", name: "Jupiter", sanskrit: "Guru", symbol: "♃", color: "#FFD54F" },
    { id: "Venus", name: "Venus", sanskrit: "Shukra", symbol: "♀", color: "#F06292" },
    { id: "Saturn", name: "Saturn", sanskrit: "Shani", symbol: "♄", color: "#5C6BC0" },
  ];

  const allEntities = [
    ...classicalPlanets,
    { id: "Lagna", name: "Lagna (Ascendant)", sanskrit: "Lagna", symbol: "Asc", color: "#10b981" },
  ];

  const bavResults: Record<string, GrahaBAVDetail> = {};
  const sarvaRashiBindus = new Array(12).fill(0);
  const sarvaHouseBindus = new Array(12).fill(0);
  let totalSAV = 0;

  for (const cp of allEntities) {
    const rules = BAV_RULES[cp.id];
    if (!rules) continue;

    const rashiBindus = new Array(12).fill(0);
    const matrix: Record<string, number[]> = {
      sun: new Array(12).fill(0),
      moon: new Array(12).fill(0),
      mars: new Array(12).fill(0),
      mercury: new Array(12).fill(0),
      jupiter: new Array(12).fill(0),
      venus: new Array(12).fill(0),
      saturn: new Array(12).fill(0),
      lagna: new Array(12).fill(0),
    };

    let totalBindus = 0;

    // Process each contributor
    for (const [contribKey, ruleOffsets] of Object.entries(rules)) {
      const sourceSign = contributorPositions[contribKey];
      for (const offset of ruleOffsets) {
        const targetSign = (sourceSign + offset - 1) % 12;
        matrix[contribKey][targetSign] = 1;
        rashiBindus[targetSign] += 1;
        totalBindus += 1;
      }
    }

    // Map sign bindus to house bindus (House 1 = Lagna sign)
    const houseBindus = new Array(12).fill(0);
    for (let h = 0; h < 12; h++) {
      const signIdx = (lagnaRashiIndex + h) % 12;
      houseBindus[h] = rashiBindus[signIdx];
      // Only 7 classical planets accumulate into 337-Bindu Sarvashtakavarga (SAV)
      if (cp.id !== "Lagna") {
        sarvaHouseBindus[h] += rashiBindus[signIdx];
      }
    }

    if (cp.id !== "Lagna") {
      for (let s = 0; s < 12; s++) {
        sarvaRashiBindus[s] += rashiBindus[s];
      }
      totalSAV += totalBindus;
    }

    // House-based Purushartha directions ([1,5,9], [2,6,10], [3,7,11], [4,8,12]) vs. Rashi-fixed Vastu directions ([0,4,8], [1,5,9], [2,6,10], [3,7,11])
    const houseQuad = summarizeQuadrantBindus(houseBindus);
    const rashiQuad = summarizeQuadrantBindus(rashiBindus);
    // Lagna BAV directional telemetry directly governs Vastu Plot Purchase (fixed zodiacal signs/elements)
    const primaryQuad = cp.id === "Lagna" ? rashiQuad : houseQuad;

    bavResults[cp.id] = {
      planetId: cp.id,
      planetName: cp.name,
      sanskritName: cp.sanskrit,
      symbol: cp.symbol,
      color: cp.color,
      totalBindus,
      rashiBindus,
      houseBindus,
      matrix,
      directional: {
        ...primaryQuad,
        purpose: PLANET_PURPOSES[cp.id] || "General auspicious endeavors",
      },
      rashiDirectional: rashiQuad,
    };
  }

  // Calculate Overall Sarvashtakavarga Directional Analysis
  const savEast = sarvaHouseBindus[0] + sarvaHouseBindus[4] + sarvaHouseBindus[8];
  const savSouth = sarvaHouseBindus[1] + sarvaHouseBindus[5] + sarvaHouseBindus[9];
  const savWest = sarvaHouseBindus[2] + sarvaHouseBindus[6] + sarvaHouseBindus[10];
  const savNorth = sarvaHouseBindus[3] + sarvaHouseBindus[7] + sarvaHouseBindus[11];

  const directionalList: DirectionalStrength[] = [
    {
      direction: "East",
      sanskritName: "Purva (पूर्व)",
      hindiName: "पूर्व दिशा",
      houses: [1, 5, 9],
      trikonaName: "Dharma Trikona (धर्म त्रिकोण)",
      element: "Fire (Agni / अग्नि)",
      bindus: savEast,
      percentage: Math.round((savEast / 337) * 100),
      significance: "Self-expression, Wisdom, Higher Education, Spiritual Guidance, Vitality",
      recommendedActivities: [
        "Starting new enterprises & leadership roles",
        "Temple visits, mantra recitation, and meditation",
        "Higher learning, scientific research, and innovation",
      ],
    },
    {
      direction: "South",
      sanskritName: "Dakshina (दक्षिण)",
      hindiName: "दक्षिण दिशा",
      houses: [2, 6, 10],
      trikonaName: "Artha Trikona (अर्थ त्रिकोण)",
      element: "Earth (Prithvi / पृथ्वी)",
      bindus: savSouth,
      percentage: Math.round((savSouth / 337) * 100),
      significance: "Career Growth, Professional Prestige, Wealth Accumulation, Competitive Success",
      recommendedActivities: [
        "Expanding profession, business operations, and jobs",
        "Overcoming competitors, litigation, and debt clearance",
        "Commercial investments and asset building",
      ],
    },
    {
      direction: "West",
      sanskritName: "Pashchima (पश्चिम)",
      hindiName: "पश्चिम दिशा",
      houses: [3, 7, 11],
      trikonaName: "Kama Trikona (काम त्रिकोण)",
      element: "Air (Vayu / वायु)",
      bindus: savWest,
      percentage: Math.round((savWest / 337) * 100),
      significance: "Social Network, Partnerships, Business Trade, Large Financial Inflows",
      recommendedActivities: [
        "Forming alliances, partnerships, and marriage",
        "Large-scale trade, marketing, and networking",
        "Realizing long-term aspirations and dreams",
      ],
    },
    {
      direction: "North",
      sanskritName: "Uttara (उत्तर)",
      hindiName: "उत्तर दिशा",
      houses: [4, 8, 12],
      trikonaName: "Moksha Trikona (मोक्ष त्रिकोण)",
      element: "Water (Jala / जल)",
      bindus: savNorth,
      percentage: Math.round((savNorth / 337) * 100),
      significance: "Domestic Bliss, Peace of Mind, Property Ownership, Spiritual Liberation",
      recommendedActivities: [
        "Buying home, land, vehicles, and settling residences",
        "Spiritual retreats, foreign travels, and healing",
        "Ancestor worship and deep inner reflection",
      ],
    },
  ];

  // Sort to find the highest direction
  const sortedDirections = [...directionalList].sort((a, b) => b.bindus - a.bindus);
  const bestDirection = sortedDirections[0];

  const planetDirections: AshtakavargaDirectionAnalysis["planetDirections"] = {};
  for (const cp of allEntities) {
    const b = bavResults[cp.id];
    if (!b) continue;
    planetDirections[cp.id] = {
      planetId: cp.id,
      planetName: cp.name,
      sanskritName: (cp as any).sanskrit || (cp as any).sanskritName || cp.name,
      symbol: cp.symbol,
      color: cp.color,
      east: b.directional.east,
      south: b.directional.south,
      west: b.directional.west,
      north: b.directional.north,
      bestDirection: b.directional.bestDirection,
      bestBindus: b.directional.bestBindus,
      purpose: b.directional.purpose,
    };
  }

  const directionalAnalysis: AshtakavargaDirectionAnalysis = {
    overall: {
      east: savEast,
      south: savSouth,
      west: savWest,
      north: savNorth,
      directions: directionalList,
      bestDirection,
    },
    planetDirections,
  };

  // Rashi-fixed Zodiacal Vastu Directional Analysis (Aries/Leo/Sag = East/Agni, etc.)
  const savRashiQuad = summarizeQuadrantBindus(sarvaRashiBindus);
  const rashiDirectionalList: DirectionalStrength[] = ZODIAC_RASHI_DIRECTIONS.map((meta) => {
    const bindus = savRashiQuad[meta.key];
    const houses = meta.signIndices.map((sIdx) => ((sIdx - lagnaRashiIndex + 12) % 12) + 1) as [number, number, number];
    return {
      direction: meta.direction,
      sanskritName: meta.sanskritName,
      hindiName: meta.hindiName,
      houses,
      trikonaName: meta.trikonaName,
      element: meta.element,
      bindus,
      percentage: Math.round((bindus / 337) * 100),
      significance: meta.significance,
      recommendedActivities: meta.recommendedActivities,
    };
  });
  const sortedRashiDirections = [...rashiDirectionalList].sort((a, b) => b.bindus - a.bindus);
  const rashiPlanetDirections: AshtakavargaDirectionAnalysis["planetDirections"] = {};
  for (const cp of allEntities) {
    const b = bavResults[cp.id];
    if (!b || !b.rashiDirectional) continue;
    rashiPlanetDirections[cp.id] = {
      planetId: cp.id,
      planetName: cp.name,
      sanskritName: (cp as any).sanskrit || (cp as any).sanskritName || cp.name,
      symbol: cp.symbol,
      color: cp.color,
      east: b.rashiDirectional.east,
      south: b.rashiDirectional.south,
      west: b.rashiDirectional.west,
      north: b.rashiDirectional.north,
      bestDirection: b.rashiDirectional.bestDirection,
      bestBindus: b.rashiDirectional.bestBindus,
      purpose: b.directional.purpose,
    };
  }
  const rashiDirectionalAnalysis: AshtakavargaDirectionAnalysis = {
    overall: {
      east: savRashiQuad.east,
      south: savRashiQuad.south,
      west: savRashiQuad.west,
      north: savRashiQuad.north,
      directions: rashiDirectionalList,
      bestDirection: sortedRashiDirections[0],
    },
    planetDirections: rashiPlanetDirections,
  };

  // 🏡 Ascendant (Lagna) Bhinnashtakavarga Directional Plot / Land Purchase Analysis (Fixed Zodiacal Sign Triads)
  const lagnaBav = bavResults["Lagna"];
  const lagnaRashiDir = lagnaBav?.rashiDirectional;

  const rawPlotDirections = ZODIAC_RASHI_DIRECTIONS.map((meta) => {
    const bindus = lagnaRashiDir ? lagnaRashiDir[meta.key] : 0;
    const houses = meta.signIndices.map((sIdx) => ((sIdx - lagnaRashiIndex + 12) % 12) + 1) as [number, number, number];
    const rashiNames = meta.signIndices.map((sIdx) => RASHIS[sIdx].sanskritName) as [string, string, string];
    return {
      direction: meta.direction,
      sanskritName: meta.sanskritName,
      hindiName: meta.hindiName,
      houses,
      rashiNames,
      trikonaName: meta.trikonaName,
      element: meta.element,
      bindus,
      percentage: Math.round((bindus / 49) * 100),
      vastuGuidelines: meta.vastuGuidelines,
    };
  });

  // Sort descending by bindus to determine rankings
  const sortedPlotDirections = [...rawPlotDirections].sort((a, b) => b.bindus - a.bindus);
  const bestPlotDir = sortedPlotDirections[0];

  const directionalRankings: DirectionalPlotRanking[] = sortedPlotDirections.map((d, index) => {
    const rank = index + 1;
    let status: "Highly Auspicious" | "Favorable" | "Moderate" | "Avoid";
    let plotVerdict: string;

    if (rank === 1) {
      status = "Highly Auspicious";
      plotVerdict = `Primary & Most Auspicious Direction: Highest bindu concentration (${d.bindus} Bindus / ${d.percentage}%) in Lagna BAV across ${d.rashiNames.join(", ")} guarantees maximum physical vitality, wealth retention, and structural harmony. Recommended prime sector to purchase land, plots, or construct residences.`;
    } else if (rank === 2) {
      status = "Favorable";
      plotVerdict = `Secondary Favorable Direction: Strong supporting bindu score (${d.bindus} Bindus) suitable for secondary investments, rental estates, or business infrastructure.`;
    } else if (rank === 3) {
      status = "Moderate";
      plotVerdict = `Neutral Direction (${d.bindus} Bindus): Requires Vastu balancing and specific entryway alignment before finalizing plot purchase.`;
    } else {
      status = "Avoid";
      plotVerdict = `Least Supported Direction: Lowest bindu score (${d.bindus} Bindus) in Ascendant BAV. Exercise caution or avoid purchasing major residential plots in this direction without expert Vastu rectifications.`;
    }

    return {
      ...d,
      rank,
      status,
      plotVerdict,
    };
  });

  const lagnaPlotPurchase: LagnaPlotPurchaseAnalysis = {
    bestDirection: bestPlotDir.direction,
    bestBindus: bestPlotDir.bindus,
    totalLagnaBindus: 49,
    percentage: bestPlotDir.percentage,
    sanskritName: bestPlotDir.sanskritName,
    hindiName: bestPlotDir.hindiName,
    element: bestPlotDir.element,
    trikonaName: bestPlotDir.trikonaName,
    rashiNames: bestPlotDir.rashiNames,
    houseNumbers: bestPlotDir.houses,
    plotPurchaseRecommendation: `As per classical Parashari Ashtakavarga and Vastu Shastra principles, your Ascendant (Lagna) Bhinnashtakavarga concentrates its highest directional strength in the ${bestPlotDir.direction} (${bestPlotDir.sanskritName}) across ${bestPlotDir.rashiNames.join(", ")} (${bestPlotDir.element}) with ${bestPlotDir.bindus} Bindus (${bestPlotDir.percentage}%). Purchasing a plot or land in the ${bestPlotDir.direction} sector provides the strongest karmic alignment for physical vitality, wealth accumulation, and architectural peace.`,
    directionalRankings,
  };

  return {
    sarvaRashiBindus,
    sarvaHouseBindus,
    totalSAV,
    bav: bavResults,
    lagnaRashiIndex,
    directionalAnalysis,
    rashiDirectionalAnalysis,
    lagnaPlotPurchase,
  };
}