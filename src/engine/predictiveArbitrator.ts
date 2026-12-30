import { EphemerisResult, CelestialBodyPosition } from "./types";
import { calculateD1D9RootFruitProjections } from "./rootFruitProjection";
import { calculateAshtakavarga } from "./ashtakavarga";
import { findDashaTriggerWindowsForPlanets, DashaTargetTriggerWindows } from "./dasha";
import { calculateShadbala, ShadbalaPlanetId } from "./shadbala";
import { evaluateRamanYogas } from "./ramanYogas";
import { calculateShodashavargaChart, VargaId } from "./shodashavarga";
import { calculateGochar } from "./gochar";
import { calculateBhavaChalitChart } from "./bhavaChalit";

export type PredictiveVerdictCategory =
  | "DESTINED_FRUITFUL"
  | "CONDITIONAL_TESTING"
  | "KARMIC_RESTRUCTURING";

export interface GateEvaluation {
  gateName: string;
  score: number;
  maxScore: number;
  classicalWeightPercent: number;
  status: "PASSED" | "PARTIAL" | "OBSTRUCTED";
  classicalRationale: string;
}

export interface PredictiveArbitrationResult {
  domain: string;
  compositeScore: number; // 0 to 100
  verdictCategory: PredictiveVerdictCategory;
  verdictTitle: string;
  verdictDescription: string;
  clarityPercent: number;
  activeTimingWindow: string;
  sixLevelTimingWindows?: DashaTargetTriggerWindows;
  primaryPositiveDriver: string;
  primaryFrictionFactor: string;
  recommendedUpaya: string;
  gates: {
    d1FoundationalSeed: GateEvaluation;
    d9NavamshaFruit: GateEvaluation;
    dashaTemporalPermission: GateEvaluation;
    doubleTransitSanction: GateEvaluation;
    ashtakavargaPotency: GateEvaluation;
    afflictionNeutralization: GateEvaluation;
  };
  conciseSummaryProof: string;
}

/**
 * Maps standard signs (0=Aries ... 11=Pisces) to their classical rulers.
 */
const SIGN_LORDS: Record<number, string> = {
  0: "Mars",      // Aries
  1: "Venus",     // Taurus
  2: "Mercury",   // Gemini
  3: "Moon",      // Cancer
  4: "Sun",       // Leo
  5: "Mercury",   // Virgo
  6: "Venus",     // Libra
  7: "Mars",      // Scorpio
  8: "Jupiter",   // Sagittarius
  9: "Saturn",    // Capricorn
  10: "Saturn",   // Aquarius
  11: "Jupiter",  // Pisces
};

const EXALTATION_SIGNS: Record<string, number> = {
  Sun: 0,
  Moon: 1,
  Mars: 9,
  Mercury: 5,
  Jupiter: 3,
  Venus: 11,
  Saturn: 6,
};

const DEBILITATION_SIGNS: Record<string, number> = {
  Sun: 6,
  Moon: 7,
  Mars: 3,
  Mercury: 11,
  Jupiter: 9,
  Venus: 5,
  Saturn: 0,
};

const OWN_SIGNS: Record<string, number[]> = {
  Sun: [4],
  Moon: [3],
  Mars: [0, 7],
  Mercury: [2, 5],
  Jupiter: [8, 11],
  Venus: [1, 6],
  Saturn: [9, 10],
};

function getPlanetDignity(p?: CelestialBodyPosition): "EXALTED" | "DEBILITATED" | "OWN" | "NEUTRAL" {
  if (!p) return "NEUTRAL";
  const signIdx = p.rashi.index;
  if (EXALTATION_SIGNS[p.name] === signIdx) return "EXALTED";
  if (DEBILITATION_SIGNS[p.name] === signIdx) return "DEBILITATED";
  if (OWN_SIGNS[p.name]?.includes(signIdx)) return "OWN";
  return "NEUTRAL";
}

/**
 * Arbitrates an astrological predictive query across the 6 Classical Shastric Gates:
 * 1. D1 Foundational Seed (25%)
 * 2. D9 Navamsha Manifestation Fruit (25%)
 * 3. Dasha Temporal Permission (20%)
 * 4. Double Transit Sanction of Jupiter & Saturn (15%)
 * 5. Samudaya Ashtakavarga Dynamic Potency (10%)
 * 6. Affliction & Bhanga Neutralization (5%)
 */
export function arbitratePredictiveQuery(
  domain: string,
  natalEphemeris: EphemerisResult,
  transitEphemeris?: EphemerisResult,
  runningDasha?: {
    mahadashaLord: string;
    antardashaLord: string;
    pratyantardashaLord?: string;
    sookshmadashaLord?: string;
    pranadashaLord?: string;
    dehadashaLord?: string;
  },
  gender: "male" | "female" = "male"
): PredictiveArbitrationResult {
  // 1. Determine Target House, Domain Varga, and Gender-Calibrated Karaka
  let targetHouse = 10; // default career
  let naturalKaraka = "Sun";
  let secondaryHouses: number[] = [];
  let domainVarga: VargaId = "D10";
  let specificSubDomain: "progeny" | "education" | "wealth" | "trading" | "health" | "marriage" | "career" | "property" | "other" = "career";

  const d = domain.toLowerCase();
  if (
    /\b(marri\w*|spouse|relationship\w*|love|wife|husband|partner\w*|wedding|divorce|7th\s+house|seventh\s+house|d-?9)\b/.test(
      d
    )
  ) {
    targetHouse = 7;
    naturalKaraka = gender === "female" ? "Jupiter" : "Venus";
    secondaryHouses = gender === "female" ? [8, 2] : [2, 11];
    domainVarga = "D9";
    specificSubDomain = "marriage";
  } else if (
    /\b(child|children|progeny|pregnan\w*|baby|santana|son|daughter|ivf|conceiv\w*|d-?7)\b/.test(d)
  ) {
    targetHouse = 5;
    naturalKaraka = "Jupiter";
    secondaryHouses = [9, 11];
    domainVarga = "D7";
    specificSubDomain = "progeny";
  } else if (
    /\b(educat\w*|exam\w*|study\w*|studies|college|degree|university|scholarship|school\w*|academ\w*|d-?24)\b/.test(
      d
    )
  ) {
    targetHouse = 5;
    naturalKaraka = "Mercury";
    secondaryHouses = [4, 9];
    domainVarga = "D24";
    specificSubDomain = "education";
  } else if (
    /\b(plot\w*|land\w*|propert\w*|real\s+estate|flat|apartment|villa|vastu|home\s+(?:buy\w*|loan|purchase)|buy\w*\s+(?:a\s+)?(?:house|home)|own\s+(?:a\s+)?(?:house|home)|vehicle\w*|car|cars|bike|automobile|conveyance|4th\s+house|fourth\s+house|d-?4|d-?16)\b/.test(
      d
    )
  ) {
    targetHouse = 4;
    naturalKaraka = "Mars";
    secondaryHouses = [11];
    domainVarga = "D4";
    specificSubDomain = "property";
  } else if (
    /\b(career\w*|job\w*|promot\w*|profession\w*|business\w*|work\w*|office|interview\w*|employ\w*|startup|boss|10th\s+house|tenth\s+house|d-?10)\b/.test(
      d
    )
  ) {
    targetHouse = 10;
    naturalKaraka = /\b(business|startup|trade)\b/.test(d) ? "Mercury" : "Sun";
    secondaryHouses = /\b(business|startup|trade)\b/.test(d) ? [7, 11] : [6, 11];
    domainVarga = "D10";
    specificSubDomain = "career";
  } else if (
    /\b(foreign|abroad|visa|settle\w*|relocat\w*|immigra\w*|overseas|citizenship|12th\s+house|twelfth\s+house)\b/.test(
      d
    )
  ) {
    targetHouse = 12;
    naturalKaraka = "Rahu";
    secondaryHouses = [9, 4];
    domainVarga = "D4";
    specificSubDomain = "other";
  } else if (
    /\b(wealth\w*|money|financ\w*|income|rich|crore\w*|million\w*|profit\w*|invest\w*|trading|stock\w*|salary|bank|2nd\s+house|11th\s+house|d-?2)\b/.test(
      d
    )
  ) {
    const isTrading = /\b(trading|stock\w*|speculat\w*|invest\w*)\b/.test(d);
    targetHouse = isTrading ? 5 : 2;
    naturalKaraka = isTrading ? "Mercury" : "Jupiter";
    secondaryHouses = isTrading ? [8, 11] : [11, 9];
    domainVarga = "D2";
    specificSubDomain = isTrading ? "trading" : "wealth";
  } else if (
    /\b(litigat\w*|court|debt\w*|loan\w*|enem\w*|dispute\w*|legal|lawsuit)\b/.test(d)
  ) {
    targetHouse = 6;
    naturalKaraka = "Mars";
    secondaryHouses = [11];
    domainVarga = "D30";
    specificSubDomain = "other";
  } else if (
    /\b(health\w*|diet|disease\w*|illness|medical|surgery|vitality|longevity|hospital|pain|6th\s+house|8th\s+house|d-?30)\b/.test(
      d
    )
  ) {
    targetHouse = 6;
    naturalKaraka = "Sun";
    secondaryHouses = [1, 8];
    domainVarga = "D30";
    specificSubDomain = "health";
  } else if (
    /\b(spirit\w*|moksha|dharma|deity|mantra\w*|meditat\w*|luck|fortune|guru|pilgrim\w*|9th\s+house|d-?20)\b/.test(
      d
    )
  ) {
    targetHouse = 9;
    naturalKaraka = "Jupiter";
    secondaryHouses = [12, 5];
    domainVarga = "D20";
    specificSubDomain = "other";
  } else {
    targetHouse = 10;
    naturalKaraka = "Sun";
    secondaryHouses = [1, 9];
    domainVarga = "D10";
    specificSubDomain = "career";
  }

  // 2. Gate 1: D1 Foundational Seed (Max 25 points) + Shadbala + Functional Roles + Bhava Chalit
  const d1LagnaSignIdx = natalEphemeris.ascendant.rashi.index;
  const targetSignIdx = (d1LagnaSignIdx + (targetHouse - 1)) % 12;
  const targetLordName = SIGN_LORDS[targetSignIdx] || "Sun";
  const eighthSignIdx = (d1LagnaSignIdx + 7) % 12;
  const eighthLordName = SIGN_LORDS[eighthSignIdx] || "Mars";

  const targetLord = natalEphemeris.planets[targetLordName];
  const karakaPlanet = natalEphemeris.planets[naturalKaraka];

  let gate1Score = 15; // baseline moderate
  let gate1Rationale = `Target House ${targetHouse} ruled by ${targetLordName}; Karaka is ${naturalKaraka}${
    specificSubDomain === "marriage"
      ? gender === "female"
        ? " (Stri Jataka husband indicator)"
        : " (wife indicator)"
      : ""
  }.`;

  const lordDignity = getPlanetDignity(targetLord);
  if (lordDignity === "EXALTED") {
    gate1Score += 7;
    gate1Rationale += ` Lord ${targetLordName} is exalted (+7).`;
  } else if (lordDignity === "DEBILITATED") {
    gate1Score -= 7;
    gate1Rationale += ` Lord ${targetLordName} is debilitated (-7).`;
  } else if (lordDignity === "OWN") {
    gate1Score += 4;
    gate1Rationale += ` Lord ${targetLordName} is in own sign (+4).`;
  }

  // Shadbala calibration on Target Lord
  try {
    const shadbala = calculateShadbala(natalEphemeris);
    const lordBala = shadbala.planets[targetLordName as ShadbalaPlanetId];
    if (lordBala) {
      if (lordBala.strengthRatio >= 1.15) {
        gate1Score += 2;
        gate1Rationale += ` Shadbala Balavan (${lordBala.percentageEfficiency}%).`;
      } else if (lordBala.strengthRatio < 0.85) {
        gate1Score -= 2;
        gate1Rationale += ` Shadbala Sub-Quota (${lordBala.percentageEfficiency}%).`;
      }
    }
  } catch (_) {}

  // Functional role calibration (Yogakaraka / Benefic / Badhakesh / Maraka)
  try {
    const ramanRoles = evaluateRamanYogas(natalEphemeris).functionalRoles;
    const roleDesc = ramanRoles[targetLordName] || "";
    if (/Yogakaraka|Functional Benefic/i.test(roleDesc)) {
      gate1Score += 2;
      gate1Rationale += ` ${targetLordName} acts as ${/Yogakaraka/i.test(roleDesc) ? "Yogakaraka" : "Functional Benefic"}.`;
    } else if (/Badhakesh|Functional Malefic/i.test(roleDesc) && lordDignity === "NEUTRAL") {
      gate1Score -= 2;
      gate1Rationale += ` Caution: ${targetLordName} carries functional/Badhaka friction.`;
    }
  } catch (_) {}

  // Sripati Bhava Chalit shift awareness
  try {
    const chalitMethod = natalEphemeris.houses?.system === "Equal" ? "equal_chalit" : "sripati";
    const chalit = calculateBhavaChalitChart(natalEphemeris, chalitMethod, false, false);
    const targetChalitEnt = chalit.entities.find((e) => e.id === targetLordName);
    if (targetChalitEnt && targetChalitEnt.shifted !== "same") {
      gate1Rationale += ` Sripati Bhava Chalit shift: ${targetLordName} moves D1 H${targetChalitEnt.d1House}→H${targetChalitEnt.chalitHouse}.`;
    }
  } catch (_) {}

  if (targetLord) {
    const tSign = targetLord.rashi.index;
    const tDeg = targetLord.siderealLongitude % 30;
    const isGandanta = ([3, 7, 11].includes(tSign) && tDeg >= 26.66) || ([0, 4, 8].includes(tSign) && tDeg <= 3.33);
    if (isGandanta) {
      gate1Score -= 3;
      gate1Rationale += ` Lord ${targetLordName} is in Gandānta knot (-3; initial karmic shock before breakthrough).`;
    }
  }

  const eighthLordWholeSignHouse = natalEphemeris.planets[eighthLordName]
    ? ((natalEphemeris.planets[eighthLordName].rashi.index - d1LagnaSignIdx + 12) % 12) + 1
    : undefined;
  if (targetHouse !== 8 && eighthLordWholeSignHouse === targetHouse) {
    gate1Score -= 3;
    gate1Rationale += ` 8th Lord ${eighthLordName} occupies House ${targetHouse} (-3; non-linear break/restructuring factor).`;
  }

  if (getPlanetDignity(karakaPlanet) === "EXALTED") {
    gate1Score += 2;
  } else if (getPlanetDignity(karakaPlanet) === "DEBILITATED") {
    gate1Score -= 2;
  }
  gate1Score = Math.max(0, Math.min(25, gate1Score));

  // 3. Gate 2: D9 Navamsha & Domain-Specific Varga Manifestation Fruit (Max 25 points)
  const rf = calculateD1D9RootFruitProjections(natalEphemeris);
  let gate2Score = 15;
  let gate2Rationale = "";

  if (targetHouse === 7) {
    if (rf.marriageFruition.isTurmoilTrap) {
      gate2Score = 6;
      gate2Rationale = `D1 7th house sign falls in D9 ${rf.marriageFruition.d9HouseOfSeventhSign}th house (Dusthana conflict trap).`;
    } else if ([1, 4, 7, 10, 5, 9].includes(rf.marriageFruition.d9HouseOfSeventhSign)) {
      gate2Score = 24;
      gate2Rationale = `D1 7th house sign falls in D9 ${rf.marriageFruition.d9HouseOfSeventhSign}th house (Kendra/Trikona auspicious elevation).`;
    } else {
      gate2Score = 16;
      gate2Rationale = `D1 7th house sign projects into D9 House ${rf.marriageFruition.d9HouseOfSeventhSign}.`;
    }
  } else if (targetHouse === 10) {
    if (rf.careerFruition.d9HouseOfTenthSign === 4) {
      gate2Score = 21;
      gate2Rationale = `D1 10th sign falls in D9 4th house (Domestic sanctuary and autonomous architecture).`;
    } else if ([1, 7, 10].includes(rf.careerFruition.d9HouseOfTenthSign)) {
      gate2Score = 23;
      gate2Rationale = `D1 10th sign projects into D9 Kendra ${rf.careerFruition.d9HouseOfTenthSign}th house (High executive authority).`;
    } else {
      gate2Score = 16;
      gate2Rationale = `D1 10th sign projects into D9 House ${rf.careerFruition.d9HouseOfTenthSign}.`;
    }
  } else {
    const proj = rf.projections[targetHouse - 1];
    if ([1, 4, 7, 10, 5, 9].includes(proj.d9House)) {
      gate2Score = 21;
      gate2Rationale = `D1 House ${targetHouse} projects into D9 House ${proj.d9House} (Benefic manifestation).`;
    } else {
      gate2Score = 12;
      gate2Rationale = `D1 House ${targetHouse} projects into D9 House ${proj.d9House}.`;
    }
  }

  // Domain-specific Varga refinement (D10 Career, D7 Progeny, D24 Education, D4 Property)
  if (["D10", "D7", "D24", "D4"].includes(domainVarga)) {
    try {
      const vChart = calculateShodashavargaChart(natalEphemeris, domainVarga, false, false);
      const vLordEntity = vChart.entities.find((e) => e.id === targetLordName);
      if (vLordEntity) {
        const isDignified =
          vLordEntity.dignity === "Exalted" ||
          vLordEntity.dignity === "Moolatrikona" ||
          vLordEntity.dignity === "Own Sign" ||
          vLordEntity.isVargottama;
        const isDusthana = [6, 8, 12].includes(vLordEntity.house);
        if (isDignified && !isDusthana) {
          gate2Score += 2;
        } else if (vLordEntity.dignity === "Debilitated" || isDusthana) {
          gate2Score -= 2;
        }
        gate2Rationale += ` ${domainVarga} confirm: ${targetLordName} in ${domainVarga} H${vLordEntity.house} (${vLordEntity.vargaRashi.englishName}${vLordEntity.dignity ? `, ${vLordEntity.dignity}` : ""}).`;
      }
    } catch (_) {}
  }
  gate2Score = Math.max(0, Math.min(25, gate2Score));

  // 4. Gate 3: Dasha Temporal Permission (Max 20 points) — Classical 6-Level (MD -> AD -> PD -> Sookshma -> Prana -> Deha)
  let gate3Score = 12;
  let gate3Rationale = "Standard Dasha progression active.";
  const evalDateObj = transitEphemeris?.utcDate ? new Date(transitEphemeris.utcDate) : new Date();
  const moonSidLon = natalEphemeris.planets["Moon"]?.siderealLongitude;
  const sixLevelTimingWindows: DashaTargetTriggerWindows | undefined =
    natalEphemeris.utcDate && typeof moonSidLon === "number"
      ? findDashaTriggerWindowsForPlanets(
          new Date(natalEphemeris.utcDate),
          moonSidLon,
          [targetLordName, naturalKaraka],
          evalDateObj
        )
      : undefined;

  const md = runningDasha?.mahadashaLord || "";
  const ad = runningDasha?.antardashaLord || "";
  const pd = runningDasha?.pratyantardashaLord || "";
  const sd = runningDasha?.sookshmadashaLord || "";
  const prd = runningDasha?.pranadashaLord || "";
  const dd = runningDasha?.dehadashaLord || "";

  if (md && ad) {
    const activeLordsLower = [md.toLowerCase(), ad.toLowerCase(), pd.toLowerCase()].filter(Boolean);
    const microLordsLower = [sd.toLowerCase(), prd.toLowerCase(), dd.toLowerCase()].filter(Boolean);
    const isLordActive = activeLordsLower.includes(targetLordName.toLowerCase());
    const isKarakaActive = activeLordsLower.includes(naturalKaraka.toLowerCase());
    const isMicroTargetActive =
      microLordsLower.includes(targetLordName.toLowerCase()) ||
      microLordsLower.includes(naturalKaraka.toLowerCase()) ||
      Boolean(sixLevelTimingWindows && sixLevelTimingWindows.activeTargetLevels.length > 0);
    const mdPlanet = natalEphemeris.planets[md];
    const adPlanet = natalEphemeris.planets[ad];
    const occupiesTarget = mdPlanet?.house === targetHouse || adPlanet?.house === targetHouse;
    const chainLabel = [md, ad, pd, sd, prd, dd].filter(Boolean).join("-");

    if ((isLordActive && isKarakaActive) || (isLordActive && occupiesTarget)) {
      gate3Score = 20;
      gate3Rationale = `Both target lord (${targetLordName}) and Karaka/Bhava (${naturalKaraka}) activated under ${chainLabel} Dasha!`;
    } else if (isLordActive || isKarakaActive || occupiesTarget) {
      gate3Score = 17;
      gate3Rationale = `Dasha ${chainLabel} directly activates ${isLordActive ? targetLordName : isKarakaActive ? naturalKaraka : `House ${targetHouse} occupant`}.`;
    } else if (isMicroTargetActive && sixLevelTimingWindows) {
      gate3Score = 14;
      gate3Rationale = `Running ${chainLabel} Dasha activates target significators in micro-levels (${sixLevelTimingWindows.activeTargetLevels.join(", ")}).`;
    } else {
      gate3Score = 11;
      gate3Rationale = `Running ${chainLabel} Dasha provides neutral ambient activation.`;
    }

    if (sixLevelTimingWindows?.upcomingPratyantardashaWindow) {
      const w = sixLevelTimingWindows.upcomingPratyantardashaWindow;
      gate3Rationale += ` Next L3 PD trigger (${w.lord}): ${w.startDate} to ${w.endDate}.`;
    }
    if (sixLevelTimingWindows?.upcomingSookshmadashaWindow) {
      const sw = sixLevelTimingWindows.upcomingSookshmadashaWindow;
      gate3Rationale += ` Next L4 Sookshma trigger (${sw.lord}): ${sw.startDateTime} to ${sw.endDateTime}.`;
    }

    if (md.toLowerCase() === eighthLordName.toLowerCase() && targetHouse !== 8) {
      gate3Score -= 2;
      gate3Rationale += ` Note: Mahadasha lord ${md} rules the 8th House (Randhresha), enforcing an initial break/restructuring or non-linear delay before delivering full results.`;
    }
  } else if (sixLevelTimingWindows) {
    gate3Rationale = sixLevelTimingWindows.formattedSummary;
  }
  gate3Score = Math.max(0, Math.min(20, gate3Score));

  // 5. Gate 4: Double Transit Sanction of Jupiter & Saturn + Gochara Vedha + BAV (Max 15 points)
  const sav = calculateAshtakavarga(natalEphemeris);
  let gate4Score = 9;
  let gate4Rationale = "Transits provide standard ambient pacing.";

  if (transitEphemeris) {
    const trJupiter = transitEphemeris.planets["Jupiter"];
    const trSaturn = transitEphemeris.planets["Saturn"];

    let jupiterTouches = false;
    let saturnTouches = false;

    if (trJupiter) {
      const diffJ = (targetSignIdx - trJupiter.rashi.index + 12) % 12;
      // Jupiter aspects 1st (conjunction), 5th, 7th, 9th houses
      if ([0, 4, 6, 8].includes(diffJ)) jupiterTouches = true;
    }

    if (trSaturn) {
      const diffS = (targetSignIdx - trSaturn.rashi.index + 12) % 12;
      // Saturn aspects 1st (conjunction), 3rd, 7th, 10th houses
      if ([0, 2, 6, 9].includes(diffS)) saturnTouches = true;
    }

    if (jupiterTouches && saturnTouches) {
      gate4Score = 15;
      gate4Rationale = `Double Transit confirmed: BOTH Saturn (karmic sanction) and Jupiter (divine expansion) touch House ${targetHouse}!`;
    } else if (jupiterTouches || saturnTouches) {
      gate4Score = 10;
      gate4Rationale = `${jupiterTouches ? "Jupiter" : "Saturn"} transit actively supports House ${targetHouse}.`;
    } else {
      gate4Score = 6;
      gate4Rationale = `Transits of Saturn and Jupiter are currently operating in non-aspecting houses.`;
    }

    // Check Gochara Vedha obstruction & transit BAV quality for Jupiter & Saturn
    try {
      const gochar = calculateGochar(natalEphemeris, transitEphemeris);
      const vedhaNotes: string[] = [];
      for (const pId of ["Jupiter", "Saturn"]) {
        const gInfo = gochar.transits.find((t) => t.id === pId);
        if (!gInfo) continue;
        if (gInfo.isObstructed || gInfo.netEfficacy === "Obstructed (Vedha)") {
          gate4Score -= 2;
          vedhaNotes.push(
            `⚠️ ${pId} H${gInfo.transitHouseFromMoon} from Moon [VEDHA LOCKED] by ${gInfo.obstructingPlanets.join(", ") || "opposing graha"}`
          );
        } else if (gInfo.isVipareetaVedha) {
          vedhaNotes.push(`🛡️ ${pId} [Vipareeta Shielded]`);
        }
        const bavAtSign = sav.bav[pId as "Jupiter" | "Saturn"]?.rashiBindus?.[gInfo.transitRashi];
        if (typeof bavAtSign === "number") {
          if (bavAtSign === 0) {
            gate4Score -= 1;
            vedhaNotes.push(`${pId} traverses 0-bindu BAV sign`);
          } else if (bavAtSign >= 5) {
            gate4Score += 1;
          }
        }
      }
      if (vedhaNotes.length > 0) {
        gate4Rationale += ` (${vedhaNotes.join("; ")}).`;
      }
    } catch (_) {}
  }
  gate4Score = Math.max(0, Math.min(15, gate4Score));

  // 6. Gate 5: Samudaya Ashtakavarga Dynamic Potency + Secondary House Cross-Check (Max 10 points)
  const targetSavBindus = sav.sarvaHouseBindus[targetHouse - 1] ?? 28;
  const secondarySavAvg =
    secondaryHouses.length > 0
      ? Math.round(
          secondaryHouses.reduce((acc, h) => acc + (sav.sarvaHouseBindus[h - 1] ?? 28), 0) /
            secondaryHouses.length
        )
      : targetSavBindus;
  const blendedSav = Math.round(targetSavBindus * 0.7 + secondarySavAvg * 0.3);
  const savDetailStr =
    secondaryHouses.length > 0
      ? `SAV H${targetHouse}: ${targetSavBindus} pts; linked H${secondaryHouses.join("/H")} avg ${secondarySavAvg} -> composite ${blendedSav}`
      : `SAV H${targetHouse}: ${targetSavBindus} bindus`;
  let gate5Score = 7;
  let gate5Rationale = savDetailStr + ".";

  if (blendedSav >= 32) {
    gate5Score = 10;
    gate5Rationale = `High Ashtakavarga strength (${savDetailStr}): effortless manifestation.`;
  } else if (blendedSav >= 28) {
    gate5Score = 8;
    gate5Rationale = `Solid Ashtakavarga capacity (${savDetailStr}).`;
  } else if (blendedSav >= 25) {
    gate5Score = 5;
    gate5Rationale = `Moderate Ashtakavarga capacity (${savDetailStr}).`;
  } else {
    gate5Score = 2;
    gate5Rationale = `Low Ashtakavarga score (${savDetailStr}): uphill resistance and delays.`;
  }
  if (targetHouse === 4 && sav.lagnaPlotPurchase) {
    gate5Rationale += ` Lagna BAV (49 Bindus) favors ${sav.lagnaPlotPurchase.bestDirection} (${sav.lagnaPlotPurchase.sanskritName}, ${sav.lagnaPlotPurchase.bestBindus} bindus) for plot/home purchase.`;
  }
  gate5Score = Math.max(0, Math.min(10, gate5Score));

  // 7. Gate 6: Affliction & Bhanga Neutralization (Max 5 points) — Dynamic Astronomical Check
  let gate6Score = 4;
  const gate6Notes: string[] = [];
  const sunPos = natalEphemeris.planets["Sun"];
  const jupPos = natalEphemeris.planets["Jupiter"];
  const rahuPos = natalEphemeris.planets["Rahu"];
  const ketuPos = natalEphemeris.planets["Ketu"];

  if (targetLord && targetLordName !== "Sun" && sunPos) {
    let angDiff = Math.abs(targetLord.siderealLongitude - sunPos.siderealLongitude) % 360;
    if (angDiff > 180) angDiff = 360 - angDiff;
    if (angDiff <= 8.5) {
      gate6Score -= 2;
      gate6Notes.push(`${targetLordName} is in solar combustion (${angDiff.toFixed(1)}° from Sun)`);
    }
  }
  if (targetLord && (targetLord.rashi.index === rahuPos?.rashi.index || targetLord.rashi.index === ketuPos?.rashi.index)) {
    gate6Score -= 1;
    gate6Notes.push(`${targetLordName} shares nodal axis with Rahu/Ketu`);
  }
  if (jupPos && targetLord) {
    const jupDiff = (targetLord.rashi.index - jupPos.rashi.index + 12) % 12;
    if ([0, 4, 6, 8].includes(jupDiff)) {
      gate6Score += 2;
      gate6Notes.push(`Jupiter casts protective Shubha Drishti on ${targetLordName}`);
    }
  }
  if (lordDignity === "DEBILITATED" && targetLord) {
    const dispName = SIGN_LORDS[targetLord.rashi.index];
    const dispPlanet = dispName ? natalEphemeris.planets[dispName] : undefined;
    if (dispPlanet && [1, 4, 7, 10].includes(dispPlanet.house)) {
      gate6Score += 2;
      gate6Notes.push(`Neecha Bhanga Raja Yoga active via dispositor ${dispName} in Kendra H${dispPlanet.house}`);
    }
  }
  gate6Score = Math.max(1, Math.min(5, gate6Score));
  const gate6Rationale =
    gate6Notes.length > 0
      ? gate6Notes.join("; ") + "."
      : "No unmitigated combustion or nodal eclipse detected on the active Bhava lord.";

  // 8. Total Composite Fulfillment Score
  const totalComposite = gate1Score + gate2Score + gate3Score + gate4Score + gate5Score + gate6Score;
  const clampedScore = Math.max(0, Math.min(100, Math.round(totalComposite)));

  // 9. Verdict Classification
  let category: PredictiveVerdictCategory = "CONDITIONAL_TESTING";
  let title = "Attainable Through Conscious Effort & Discipline";
  let description =
    "The potential exists across chart dimensions, but fruition requires deliberate patience, navigating secondary tests, and targeted remedies.";

  if (clampedScore >= 72) {
    category = "DESTINED_FRUITFUL";
    title = "High Auspicious Realization (Fruitful Gateway)";
    description =
      "Primary shastric indicators converge with high harmony across seed, fruit, and operating timelines. Milestone crystallization is strongly supported.";
  } else if (clampedScore < 45) {
    category = "KARMIC_RESTRUCTURING";
    title = "Karmic Maturation & Protective Reorientation";
    description =
      "Challenging alignments in Navamsha or transit timing indicate an evolutionary chapter of clearing past obligations rather than rapid worldly expansion.";
  }

  // 10. Upaya & Drivers
  const primaryDriver = gate2Score >= 20 ? gate2Rationale : gate1Rationale;
  const primaryFriction =
    gate2Score < 15
      ? gate2Rationale
      : gate4Score < 8
      ? gate4Rationale
      : "Standard temporal pacing requiring patient execution.";

  let recommendedUpaya = "Perform daily morning Surya Arghya with Gayatri Japa and feed birds on Wednesdays.";
  if (targetHouse === 7) {
    recommendedUpaya = "Perform sacred cow service (Gau-Seva) or offer white fragrant flowers on Fridays.";
  } else if (targetHouse === 4) {
    recommendedUpaya = "Perform Vastu Bhumi Pujan, honor the Mother/Kula Devata, and offer sweet milk or white rice on Mondays and Tuesdays.";
  } else if (targetHouse === 5) {
    recommendedUpaya = "Chant Santana Gopala / Saraswati Stotram on Thursdays and donate educational books or yellow gram to students.";
  } else if (targetHouse === 2) {
    recommendedUpaya = "Recite Sri Suktam on Fridays, maintain ethical speech (Satya Vachana), and offer turmeric/saffron tilak on Thursdays.";
  } else if (targetHouse === 6) {
    recommendedUpaya = "Recite Aditya Hridaya Stotram and Hanuman Chalisa on Tuesdays, and offer black sesame or stray dog feeding on Saturdays.";
  } else if (targetHouse === 9) {
    recommendedUpaya = "Honor your Guru/mentors on Thursdays, light a ghee lamp at dawn, and perform Vishnu Sahasranama parayana.";
  } else if (targetHouse === 12) {
    recommendedUpaya = "Practice 10 minutes of evening Prana-Dhyana before sleep and donate blankets or footwear to travelers/shelters on Saturdays.";
  } else if (targetHouse === 10) {
    recommendedUpaya = "Light a mustard oil lamp under a sacred tree on Saturdays and practice selfless workplace duty.";
  }

  const evalYear = transitEphemeris?.utcDate
    ? new Date(transitEphemeris.utcDate).getUTCFullYear()
    : new Date().getUTCFullYear();
  const baseMacroWindow = runningDasha
    ? `${evalYear}–${evalYear + 1} (${[
        runningDasha.mahadashaLord,
        runningDasha.antardashaLord,
        runningDasha.pratyantardashaLord,
        runningDasha.sookshmadashaLord,
        runningDasha.pranadashaLord,
        runningDasha.dehadashaLord,
      ]
        .filter(Boolean)
        .join("–")} Window)`
    : `${evalYear}–${evalYear + 1} (Upcoming 6 to 12 Months)`;
  const dynamicTimingWindow = sixLevelTimingWindows
    ? `${baseMacroWindow} | ${sixLevelTimingWindows.formattedSummary}`
    : baseMacroWindow;

  const conciseSummaryProof = [
    `### NEURO-SYMBOLIC ARBITRATION VERDICT: ${title.toUpperCase()} (${clampedScore}% FULFILLMENT)`,
    `- Category: ${category}`,
    `- Gate 1 (D1 Seed): ${gate1Score}/25 | ${gate1Rationale}`,
    `- Gate 2 (D9 Fruit): ${gate2Score}/25 | ${gate2Rationale}`,
    `- Gate 3 (Dasha Timing): ${gate3Score}/20 | ${gate3Rationale}`,
    `- Gate 4 (Double Transit): ${gate4Score}/15 | ${gate4Rationale}`,
    `- Gate 5 (Ashtakavarga): ${gate5Score}/10 | ${gate5Rationale}`,
    `- Gate 6 (Neutralization): ${gate6Score}/5 | ${gate6Rationale}`,
    ...(sixLevelTimingWindows
      ? [`- 6-Level Dasha Trigger Windows (MD→AD→PD→Sookshma→Prana→Deha): ${sixLevelTimingWindows.formattedSummary}`]
      : []),
    `- Primary Positive Driver: ${primaryDriver}`,
    `- Primary Karmic Constraint: ${primaryFriction}`,
    `- Recommended Classical Upaya: ${recommendedUpaya}`,
  ].join("\n");

  return {
    domain,
    compositeScore: clampedScore,
    verdictCategory: category,
    verdictTitle: title,
    verdictDescription: description,
    clarityPercent: Math.round(clampedScore * 0.95 + 5),
    activeTimingWindow: dynamicTimingWindow,
    sixLevelTimingWindows,
    primaryPositiveDriver: primaryDriver,
    primaryFrictionFactor: primaryFriction,
    recommendedUpaya,
    gates: {
      d1FoundationalSeed: {
        gateName: "D1 Foundational Seed",
        score: gate1Score,
        maxScore: 25,
        classicalWeightPercent: 25,
        status: gate1Score >= 18 ? "PASSED" : gate1Score >= 12 ? "PARTIAL" : "OBSTRUCTED",
        classicalRationale: gate1Rationale,
      },
      d9NavamshaFruit: {
        gateName: "D9 Navamsha Manifestation Fruit",
        score: gate2Score,
        maxScore: 25,
        classicalWeightPercent: 25,
        status: gate2Score >= 18 ? "PASSED" : gate2Score >= 12 ? "PARTIAL" : "OBSTRUCTED",
        classicalRationale: gate2Rationale,
      },
      dashaTemporalPermission: {
        gateName: "Dasha Temporal Permission",
        score: gate3Score,
        maxScore: 20,
        classicalWeightPercent: 20,
        status: gate3Score >= 15 ? "PASSED" : gate3Score >= 10 ? "PARTIAL" : "OBSTRUCTED",
        classicalRationale: gate3Rationale,
      },
      doubleTransitSanction: {
        gateName: "Double Transit Sanction (Jupiter & Saturn)",
        score: gate4Score,
        maxScore: 15,
        classicalWeightPercent: 15,
        status: gate4Score >= 12 ? "PASSED" : gate4Score >= 8 ? "PARTIAL" : "OBSTRUCTED",
        classicalRationale: gate4Rationale,
      },
      ashtakavargaPotency: {
        gateName: "Samudaya Ashtakavarga Dynamic Potency",
        score: gate5Score,
        maxScore: 10,
        classicalWeightPercent: 10,
        status: gate5Score >= 8 ? "PASSED" : gate5Score >= 5 ? "PARTIAL" : "OBSTRUCTED",
        classicalRationale: gate5Rationale,
      },
      afflictionNeutralization: {
        gateName: "Affliction & Bhanga Neutralization",
        score: gate6Score,
        maxScore: 5,
        classicalWeightPercent: 5,
        status: gate6Score >= 4 ? "PASSED" : "PARTIAL",
        classicalRationale: gate6Rationale,
      },
    },
    conciseSummaryProof,
  };
}
