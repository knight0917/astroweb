/**
 * Professional Vedic AI Chat Context Synthesizer ("Acharya Jyotish AI Pro")
 * Calibrated with B.V. Raman's 300 Important Combinations, Astrology for Beginners,
 * Bhava and Graha Balas (1996), How to Judge a Horoscope (Vols 1 & 2),
 * A Textbook of Scientific Hindu Astrology, Bhrigu Nandi Nadi, Bhrigu Saral Paddhati,
 * and Classical Parashari Jyotish.
 */

import { EphemerisResult } from "./types";
import { resolveTimezoneOffset, parseIsoDateAndTimeToUtc } from "./timeUtils";
import { calculateVimshottariDasha, formatChatbotSixLevelSchedule } from "./dasha";
import { calculateGochar } from "./gochar";
import { calculateShodashavargaChart } from "./shodashavarga";
import { calculateShadbala } from "./shadbala";
import {
  CLASSICAL_SEVEN_PLANETS,
  generateAshtakavargaPredictiveReport,
} from "./ashtakavargaPredictive";
import {
  evaluateRotatedBavDasha,
  generateAshtakavargaSecretsReport,
} from "./ashtakavargaSecrets";
import {
  generateVargaAshtakavargaReport,
  evaluateDashaPlanetVargaSupport,
} from "./vargaAshtakavarga";
import { evaluateAshtakavargaLifeStages } from "./ashtakavargaLifeStages";
import { calculateJaiminiKarakas, calculateArudhaPadas, analyzeKarakamsha, calculateArgala } from "./jaimini";
import { evaluateRamanYogas } from "./ramanYogas";
import { mapYogaActivationTimeline } from "./yogaActivation";
import { evaluatePanchadaMaitri } from "./panchadaMaitri";
import { calculateIshtaKashta } from "./ishtaKashta";
import { evaluate12BhavasJudgement } from "./bhavaJudgement";
import { calculateBadhakaAvasthas } from "./badhakaAvasthas";
import { evaluateBhriguNadi } from "./bhriguNadi";
import { evaluateKarmaRebirth } from "./karmaRebirth";
import { calculateDoubleTransit } from "./doubleTransit";
import { evaluateMarriageTiming } from "./marriageTiming";
import { evaluateKnRaoTechniques } from "./knRaoTechniques";
import { evaluateEducationStream } from "./educationStream";
import { evaluateMultiDashaSystems } from "./dashaSystems";
import { evaluateBphsCore } from "./bphsCore";
import { synthesizeBphsKarmicShanti } from "./bphsKarmicShanti";
import { evaluateBrihatJataka } from "./brihatJataka";
import { evaluateBrihatSamhita } from "./brihatSamhita";
import { evaluateDevaKeralam } from "./devaKeralam";
import { calculateSukaNadi } from "./sukaNadi";
import { evaluateJaiminiSutrasComplete } from "./jaiminiSutras";
import { evaluateGayatriJyotish } from "./gayatriJyotish";
import { evaluateJatakaAlankara } from "./jatakaAlankara";
import { evaluateJatakNirnay } from "./jatakNirnay";
import { evaluateJatakaParijata } from "./jatakaParijata";
import { evaluateSaravali } from "./saravali";
import { evaluatePhaladeepika } from "./phaladeepika";
import { evaluatePrasnaMarga } from "./prasnaMarga";
import { evaluateSamhitaSkandha } from "./samhitaSkandha";
import { evaluateSanketanidhi } from "./sanketanidhi";
import { evaluateSarvarthaChintamani } from "./sarvarthaChintamani";
import { evaluateStriJataka } from "./striJataka";
import { evaluateSatyaJataka } from "./satyaJataka";
import { evaluateSugamJyotish } from "./sugamJyotish";
import { evaluateUttaraKalamrita } from "./uttaraKalamrita";
import { evaluateVedicPredictions } from "./vedicPredictions";
import { evaluateJatakaChandrika } from "./jatakaChandrika";
import { evaluateChappannaPrasna } from "./chappannaPrasna";
import { evaluateBhriguSamhita } from "./bhriguSamhita";
import { evaluateBhavarthaRatnakara } from "./bhavarthaRatnakara";
import { evaluateJaiminiRangacharya } from "./jaiminiRangacharya";
import { evaluateCruxOfAstrology } from "./cruxOfVedicAstrology";
import { evaluateCuspalInterlinks } from "./cuspalInterlinks";
import { evaluateMeenaNadi } from "./meenaNadi";
import { evaluateJatakaTattvam } from "./jatakaTattvam";
import { evaluatePadmaChakra } from "./padmaChakra";
import { evaluateShashtiamsha, evaluateBcpWheel } from "./shashtiamsha";
import { evaluatePatanjaliYoga } from "./patanjaliYoga";
import { evaluateKotaChakra, evaluateDashaLordTransit } from "./kotaChakra";
import { evaluateRaman300Combinations, evaluateLalKitabTeva, evaluateNarayanaKavacham } from "./raman300Combinations";
import { evaluateBenchmarkResonance } from "./benchmarkHoroscopes";
import { evaluatePrasnaTantra, evaluateMargabandhuStotram } from "./prasnaTantra";
import { evaluatePatelAshtakavarga } from "./patelAshtakavarga";
import { analyzeCareerJobBusiness } from "./careerJobBusiness";
import { evaluatePushkaraNavamsha } from "./pushkaraNavamsha";
import { evaluateMarriageMasterSynthesis } from "./marriageMasterSynthesis";
import { evaluateRelationshipAffairs } from "./relationshipAffairsMaster";
import { evaluateBhriguNadiMarriageTiming } from "./bhriguNadiMarriageTiming";
import { calculateAdhanaKundali } from "./adhanaKundali";
import { evaluateVedicNameMatrix } from "./nameAnalysis";
import { analyzeNameVibrationalEnergy, evaluateChartNameCongruence } from "./lunarAstroNameEnergy";
import { calculatePlanetaryMaturationTimeline } from "./planetaryAgeActivation";
import { calculateMatchmaking } from "./matchmaking";
import { calculateLappingCompatibility } from "./lappingCompatibility";
import { generateDrSamirTripathiSummary } from "./samirTripathiSuite";
import { generateRashiTulyaNavamshaSummary } from "./rashiTulyaNavamsha";
import { calculateSamirTripathiPanchang, calculatePersonalPanchangaAlignment } from "./samirTripathiPanchang";
import { generateNakshatraActivationSummary } from "./nakshatraActivation";
import { calculateVedicEphemeris } from "./ephemeris";
import { calculatePredictiveDecisionGates } from "./predictiveDecisionGates";
import { calculateBhavaChalitChart } from "./bhavaChalit";
import { calculateDayMuhurta, evaluatePersonalBavMuhurta } from "./muhurta";
import { generateAnnualActivationMasterSummary } from "./annualHouseProgression";
import { generateMedhajGocharaMasterReport } from "./medhajGochara";
import { generateMedhajActivationMasterReport } from "./medhajActivation";
import { generateMedhajArudhaMasterReport } from "./medhajArudha";
import { generateMedhajBaadhakMasterReport } from "./medhajBaadhak";
import { generateMedhajInduLagnaMasterReport } from "./medhajInduLagna";
import { generateMedhajMksPastLifeMasterReport } from "./medhajMksPastLife";
import { generateMedhajRahuKetuTransitMasterReport } from "./medhajRahuKetuTransit";
import { generateAgniTransitLineageReport } from "./agniTransitLineage";
import { generateBhagyaBinduSecretCodeReport } from "./bhagyaBinduSecretCode";
import { generateLifestyleRemediesReport } from "./lifestyleRemediesWayOfLife";
import { generateNatalPanchangaDeepReport } from "./natalPanchangaDeep";
import { generateMakaraKurmaMasterReport } from "./makaraKurmaSaturn";
import { generateKumbhaAquariusMasterReport } from "./kumbhaAquariusRahu";
import { generateMeenaKalapurushaDrishtiMasterReport } from "./meenaKalapurushaDrishti";
import { generateUchhaNeechaAwarenessMasterReport } from "./uchhaNeechaAwareness";
import { generateRishiDrekkanaMasterReport } from "./rishiDrekkanaAwareness";
import { calculateAshtakavargaVastuStrength, calculateJaiminiArudhaVastu } from "./vastuEngine";
import { generateBtrMasterSummary } from "./btrEngine";
import { detectRahuConjunctions } from "./rahuConjunctionsMaster";
import { calculateLaypersonReport } from "./laypersonReportEngine";
import { evaluateProgenyMaster } from "./progenyMaster";
import { calculateOmniAspectMatrix } from "./omniAspectEngine";
import { calculateAllLagnas, UnifiedLagnaInfo } from "./allLagnas";
import { GeoLocation } from "./types";
import { RASHI_NAMES } from "./constants";

export interface MatchmakingContextData {
  boy: { name: string; dateIso: string; location: GeoLocation };
  girl: { name: string; dateIso: string; location: GeoLocation };
}

export type AstroConsultationIntent =
  | "all"
  | "career"
  | "marriage"
  | "progeny_children"
  | "name_phonetics"
  | "btr_verification"
  | "panchang_muhurta"
  | "remedies_health"
  | "vastu"
  | "ashtakavarga"
  | "dasha_timing"
  | "spirituality";

export function detectConsultationIntent(query: string, activeCategory?: string): AstroConsultationIntent {
  const q = query.toLowerCase();

  if (
    activeCategory === "education" ||
    /\b(progeny|child|children|kid|kids|son|daughter|baby|babies|pregnancy|pregnant|conceive|conception|fertility|fecundity|santana|saptamsha|d7|d-7|beeja|kshetra|miscarriage|garbha|putra|kanya|adoption)\b/.test(q)
  ) {
    return "progeny_children";
  }
  if (activeCategory === "career" || /\b(career|job|business|profession|promotion|salary|wealth|money|finance|work|income|success|interview|company|startup|boss|d10|dasamsa|trading|invest|investment)\b/.test(q)) {
    return "career";
  }
  if (activeCategory === "marriage" || /\b(marriage|spouse|wife|husband|wedding|love|relationship|divorce|separation|partner|compatibility|matchmaking|vivah|milan|d9|navamsha)\b/.test(q)) {
    return "marriage";
  }
  if (/\b(name|letter|first letter|initial|calling name|svara|syllable|akshara|nakshatra nama|spelling|vibration|phonetic|phonetics|age 36|maturation)\b/.test(q)) {
    return "name_phonetics";
  }
  if (/\b(birth time|exact moment|moment of birth|first breath|first cry|cord cut|umbilical|bhupatana|shirodarshana|rectification|btr|accurate|accuracy|doubt|past life|milestone|exact minute|conception|adhana)\b/.test(q)) {
    return "btr_verification";
  }
  if (activeCategory === "panchang" || /\b(panchang|tithi|muhurta|rahu kalam|abhijit|sunrise|sunset|nakshatra today|hora|choghadiya|festival)\b/.test(q)) {
    return "panchang_muhurta";
  }
  if (/\b(vastu|vaastu|plot|land|property|entrance|main door|brahmasthana|ishanya|nairutya|agneya|vayu|bedroom|kitchen|direction of home|house direction|buy house)\b/.test(q)) {
    return "vastu";
  }
  if (/\b(ashtakavarga|ashtakvarga|bindu|bindus|sarvashtakavarga|\bsav\b|bhinnashtakavarga|\bbav\b|kakshya|prastara|shodhya pinda)\b/.test(q)) {
    return "ashtakavarga";
  }
  if (activeCategory === "remedies" || /\b(remedy|remedies|mantra|gemstone|puja|upay|parihara|donation|chakra|rudraksha|sadhana|totke|lal kitab|health|disease|illness|vitality|dosha)\b/.test(q)) {
    return "remedies_health";
  }
  if (/\b(dasha|mahadasha|antardasha|pratyantardasha|sookshma|prana|deha|yogini dasha|chara dasha|sadhe? sati|sade sati|gochar|transit|when will)\b/.test(q)) {
    return "dasha_timing";
  }
  if (/\b(spiritual|spirituality|moksha|ishta devata|dharma|meditation|atmakaraka|karakamsha|swamsha|karmic purpose)\b/.test(q)) {
    return "spirituality";
  }

  return "all";
}

function compactSummaryLines(text: string, maxLines = 18, maxChars = 2200): string {
  if (!text) return "";
  const lines = text.split("\n").filter((l) => l.trim().length > 0);
  const sliced = lines.length > maxLines ? [...lines.slice(0, maxLines), "- *(Additional details indexed via Shastric RAG)*"] : lines;
  const joined = sliced.join("\n");
  if (joined.length <= maxChars) return joined;
  return joined.slice(0, maxChars).trimEnd() + "...";
}

// 24-entry bounded LRU cache for buildAstroDossier
const DOSSIER_CACHE_MAX_SIZE = 24;
const dossierCache = new Map<string, string>();

export function buildAstroDossier(
  natalEphemeris: EphemerisResult,
  transitEphemeris: EphemerisResult,
  evaluationDate: Date = new Date(),
  gender: "male" | "female" = "male",
  matchmaking?: MatchmakingContextData,
  intent: AstroConsultationIntent = "all"
): string {
  const cacheKey = [
    natalEphemeris.utcDate,
    natalEphemeris.ayanamshaType,
    natalEphemeris.houses?.system || "WholeSign",
    transitEphemeris.utcDate?.slice(0, 16),
    Math.floor(evaluationDate.getTime() / 60000),
    gender,
    intent,
    matchmaking ? `${matchmaking.boy?.dateIso}_${matchmaking.girl?.dateIso}` : "none",
  ].join("::");

  const cached = dossierCache.get(cacheKey);
  if (cached) return cached;

  const normalizedIntent: AstroConsultationIntent =
    (intent as string) === "dasha" ? "dasha_timing" : intent;

  const KNOWN_SLICED_INTENTS = new Set<AstroConsultationIntent>([
    "career",
    "marriage",
    "progeny_children",
    "name_phonetics",
    "btr_verification",
    "panchang_muhurta",
    "remedies_health",
    "vastu",
    "ashtakavarga",
    "dasha_timing",
    "spirituality",
  ]);
  const isAll = !KNOWN_SLICED_INTENTS.has(normalizedIntent);
  const need = (...allowed: AstroConsultationIntent[]) => isAll || allowed.includes(normalizedIntent);
  const isFastUtilitySlice =
    normalizedIntent === "name_phonetics" ||
    normalizedIntent === "panchang_muhurta" ||
    normalizedIntent === "vastu" ||
    normalizedIntent === "ashtakavarga";
  const birthDate = new Date(natalEphemeris.utcDate);
  const location = natalEphemeris.location;
  const tzOffset = resolveTimezoneOffset(location, 0);
  const tzOffsetMs = tzOffset * 3600 * 1000;
  const localBirthDate = new Date(birthDate.getTime() + tzOffsetMs);
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const localYear = localBirthDate.getUTCFullYear();
  const localMonth = monthNames[localBirthDate.getUTCMonth()];
  const localDay = localBirthDate.getUTCDate();
  const localHours = String(localBirthDate.getUTCHours()).padStart(2, "0");
  const localMinutes = String(localBirthDate.getUTCMinutes()).padStart(2, "0");
  const localSecondsNum = localBirthDate.getUTCSeconds();
  const localSecondsSuffix = localSecondsNum > 0 ? `:${String(localSecondsNum).padStart(2, "0")}` : "";
  const tzSign = tzOffset >= 0 ? "+" : "-";
  const tzAbsH = Math.floor(Math.abs(tzOffset));
  const tzAbsM = Math.round((Math.abs(tzOffset) - tzAbsH) * 60);
  const tzFormatted = `UTC${tzSign}${String(tzAbsH).padStart(2, "0")}:${String(tzAbsM).padStart(2, "0")}`;
  const localBirthStr = `${localMonth} ${localDay}, ${localYear} at ${localHours}:${localMinutes}${localSecondsSuffix} (${tzFormatted} Local Standard Time)`;

  const moonLon = natalEphemeris.planets.Moon?.siderealLongitude || 0;
  const ascLon = natalEphemeris.ascendant.siderealLongitude;
  const ascRashiIdx = Math.floor(ascLon / 30);
  const ascRashi = RASHI_NAMES[ascRashiIdx];

  // 1. Dasha Calculation
  const dasha = calculateVimshottariDasha(birthDate, moonLon, evaluationDate);
  const activeDasha = dasha.activeDasha;
  const activeDashaLords = activeDasha
    ? [activeDasha.mahadasha.name, activeDasha.antardasha.name, activeDasha.pratyantardasha.name]
    : [];

  // 2. Gochar & Sade Sati
  const gochar = calculateGochar(natalEphemeris, transitEphemeris);
  const omniMatrix = !isFastUtilitySlice
    ? calculateOmniAspectMatrix(natalEphemeris, transitEphemeris, evaluationDate)
    : null;

  // 3. D9 Navamsha & D10 Dashamsha Varga Charts
  const d9Chart = calculateShodashavargaChart(natalEphemeris, "D9");
  const d10Chart = calculateShodashavargaChart(natalEphemeris, "D10");

  const d9Summary: string[] = [];
  d9Chart.entities.forEach((e) => {
    if (["Uranus", "Neptune", "Pluto"].includes(e.id)) return;
    d9Summary.push(e.name + ": " + e.vargaRashi.englishName + " (H" + e.house + ")");
  });

  const d10Summary: string[] = [];
  d10Chart.entities.forEach((e) => {
    if (["Uranus", "Neptune", "Pluto"].includes(e.id)) return;
    d10Summary.push(e.name + ": " + e.vargaRashi.englishName + " (H" + e.house + ")");
  });

  // 4. Shadbala Planetary Strengths (% Requirement Ratio Standard Hierarchy)
  let shadbalaSummary = "Computed on demand (Shadbala telemetry skipped on utility slice).";
  if (!isFastUtilitySlice) {
    try {
      const shadbalaResult = calculateShadbala(natalEphemeris);
      shadbalaSummary = shadbalaResult.rankedPlanets
        .map(
          (p, idx) =>
            `#${idx + 1} ${p.name}: **${p.percentageEfficiency}% Strength** (${p.strengthRatio.toFixed(2)}x Quota • ${p.totalRupas.toFixed(2)} R / ${p.requiredRupas.toFixed(1)} R req) • [${p.isBalavan ? "Balavan / Strong (बलवान)" : "Deficient / Requires Upaya"}]`
        )
        .join("\n");
    } catch (_) {}
  }

  // 5. Pancha-da Maitri (5-Fold Compound Relationship with Sign Dispositor)
  let panchadaSummary = "";
  if (!isFastUtilitySlice) {
    try {
      const pm = evaluatePanchadaMaitri(natalEphemeris);
      panchadaSummary = Object.values(pm.planets)
        .map((p) => "- " + p.planet + " in House " + p.occupiedHouse + " -> Dispositor (" + p.dispositor + "): **" + p.compoundRelation + " (" + p.sanskritName + ")** [Score: " + p.scorePercent + "%]")
        .join("\n");
    } catch (_) {}
  }

  // 6. Ishta Phala & Kashta Phala & Residential % (Dr. B.V. Raman 1996)
  let ishtaKashtaSummary = "";
  if (!isFastUtilitySlice) {
    try {
      const ik = calculateIshtaKashta(natalEphemeris);
      ishtaKashtaSummary = Object.values(ik.planets)
        .map(
          (p) =>
            "- " + p.name + ": **Ishta " + p.ishtaPhala + "** vs **Kashta " + p.kashtaPhala + "** • Residential: " + p.residentialPercent + "% • [" + p.qualityBadge + "]"
        )
        .join("\n");
    } catch (_) {}
  }

  // 7. Jaimini Chara Karakas, Arudhas, Karakamsha & Argala
  let jaiminiSummary = "";
  let karakamshaBrief = "";
  try {
    const jaimini = calculateJaiminiKarakas(natalEphemeris);
    const padas = calculateArudhaPadas(natalEphemeris);
    const kl = analyzeKarakamsha(natalEphemeris);
    const alPada = padas[0]; // AL
    const ulPada = padas[11]; // UL
    const a7Pada = padas[6]; // A7
    const a10Pada = padas[9]; // A10

    const lagnaArgala = calculateArgala(natalEphemeris, ascRashiIdx, "Lagna");
    const alArgala = calculateArgala(natalEphemeris, alPada.padaSignIndex, "Arudha Lagna");
    karakamshaBrief = `AK **${jaimini.atmakaraka.planetName}** -> **Karakamsha Lagna (KL) in ${kl.karakamshaRashi.englishName}** • Ishta Devata: **${kl.ishtaDevata.deity}** (via ${kl.ishtaDevata.graha}) • Moksha / 12th from KL: ${kl.twelfthFromKarakamsha.spiritualSignification}`;

    jaiminiSummary = [
      "- **Atmakaraka (AK - Soul & Destiny):** " + jaimini.atmakaraka.planetName + " in " + jaimini.atmakaraka.rashi.englishName + " (" + jaimini.atmakaraka.formattedDegrees + ")",
      "- **Amatyakaraka (AmK - Career & Livelihood):** " + jaimini.amatyakaraka.planetName + " in " + jaimini.amatyakaraka.rashi.englishName + " (" + jaimini.amatyakaraka.formattedDegrees + ")",
      "- **Darakaraka (DK - Spouse & Partnerships):** " + jaimini.darakaraka.planetName + " in " + jaimini.darakaraka.rashi.englishName + " (" + jaimini.darakaraka.formattedDegrees + ")",
      "- **Bhratrikaraka (BK - Siblings & Guru):** " + jaimini.bhratrikaraka.planetName + " | **Matrikaraka (MK - Mother/Land):** " + jaimini.matrikaraka.planetName,
      "- **Putrakaraka (PK - Intellect/Children):** " + jaimini.putrakaraka.planetName + " | **Gnatikaraka (GK - Competitors):** " + jaimini.gnatikaraka.planetName,
      "- **Arudha Lagna (AL - Public Image & Reputation):** " + alPada.padaSign.englishName + " (House " + alPada.padaHouse + " in D1)",
      "- **Upapada Lagna (UL - Marriage & In-laws):** " + ulPada.padaSign.englishName + " (House " + ulPada.padaHouse + " in D1)",
      "- **Dara Pada (A7 - Partnerships):** " + a7Pada.padaSign.englishName + " | **Rajya Pada (A10 - Authority):** " + a10Pada.padaSign.englishName,
      "- **Karakamsha (KL in D9):** " + kl.karakamshaRashi.englishName + " • **Ishta Devata:** " + kl.ishtaDevata.deity + " (via " + kl.ishtaDevata.graha + ")",
      "- **Moksha Indicator (12th from KL):** " + kl.twelfthFromKarakamsha.spiritualSignification,
      "- **Argala on Lagna:** " + lagnaArgala.unobstructedShubhaCount + " Shubha / " + lagnaArgala.unobstructedPapaCount + " Papa (" + lagnaArgala.overallVerdict + ")",
      "- **Argala on Arudha Lagna (AL):** " + alArgala.unobstructedShubhaCount + " Shubha / " + alArgala.unobstructedPapaCount + " Papa",
    ].join("\n");
  } catch (_) {}

  // 8. Ashtakavarga SAV Points + 7-Planet BAV + BVB / R.C. Dadwal Predictive Telemetry + Manoj Kaushik Secrets + V.P. Goel Divisional Bindus
  let ashtakavargaSummary = "";
  let bvbAshtakavargaPredictiveSummary = "";
  let kaushikAshtakavargaSecretsSummary = "";
  let goelVargaAshtakavargaSummary = "";
  let goelLifeStagesSummary = "";
  let ashtakavargaResult: any = null;
  if (need("career", "marriage", "remedies_health", "vastu", "ashtakavarga", "dasha_timing")) {
  try {
    const pred = generateAshtakavargaPredictiveReport(
      natalEphemeris,
      transitEphemeris,
      birthDate,
      evaluationDate
    );
    const av = pred.av;
    ashtakavargaResult = av;

    const sevenPlanetBavLines = CLASSICAL_SEVEN_PLANETS.map((pId) => {
      const detail = av.bav[pId];
      if (!detail) return "";
      const signStr = RASHI_NAMES.map((r, idx) => `${r.englishName.slice(0, 3)}:${detail.rashiBindus[idx]}`).join(" ");
      return `  - ${pId} BAV (${detail.totalBindus}): ${signStr}`;
    }).filter(Boolean);

    const todayPersonalMuhurta = evaluatePersonalBavMuhurta(
      natalEphemeris,
      evaluationDate,
      location,
      natalEphemeris.ayanamshaType,
      "generalAuspicious",
      av
    );

    ashtakavargaSummary = [
      "SAV Points in Houses (Strict 337 Parashari Total; Lagna 49 Kept Separate) -> 1st (Tanu): " + av.sarvaHouseBindus[0] + ", 2nd (Dhana): " + av.sarvaHouseBindus[1] + ", 3rd (Sahaja): " + av.sarvaHouseBindus[2] + ", 4th (Sukha): " + av.sarvaHouseBindus[3] + ", 5th (Putra): " + av.sarvaHouseBindus[4] + ", 6th (Roga): " + av.sarvaHouseBindus[5] + ", 7th (Kalatra): " + av.sarvaHouseBindus[6] + ", 8th (Ayu): " + av.sarvaHouseBindus[7] + ", 9th (Bhagya): " + av.sarvaHouseBindus[8] + ", 10th (Karma): " + av.sarvaHouseBindus[9] + ", 11th (Labha): " + av.sarvaHouseBindus[10] + ", 12th (Vyaya): " + av.sarvaHouseBindus[11],
      "- **7-Planet Bhinnashtakavarga (BAV) Bindus by Sign:**",
      ...sevenPlanetBavLines,
      av.bav.Lagna ? `- **Ascendant (Lagna) Bhinnashtakavarga (49 Bindus) by Sign:** ${RASHI_NAMES.map((r, idx) => `${r.englishName}: ${av.bav.Lagna.rashiBindus[idx]}`).join(", ")}` : "",
      av.lagnaPlotPurchase ? `- **Lagna BAV 4-Direction Plot & Land Purchase Totals:** ${av.lagnaPlotPurchase.directionalRankings.map((d) => `${d.direction} (${d.sanskritName} • ${d.element} • Houses ${d.houses.join("-")}): **${d.bindus} Bindus** (${d.percentage}% • ${d.status})`).join(" | ")}` : "",
      av.lagnaPlotPurchase ? `- **🏡 Best Direction to Buy Plot / Land / Property:** **${av.lagnaPlotPurchase.bestDirection} (${av.lagnaPlotPurchase.sanskritName} / ${av.lagnaPlotPurchase.hindiName})** with **${av.lagnaPlotPurchase.bestBindus} Bindus** (${av.lagnaPlotPurchase.percentage}% • Rashis: ${av.lagnaPlotPurchase.rashiNames.join(", ")})` : "",
      av.lagnaPlotPurchase ? `- **Plot Purchase Verdict:** ${av.lagnaPlotPurchase.plotPurchaseRecommendation}` : "",
      av.lagnaPlotPurchase ? `- **Vastu & Bhumi Guidance:** ${av.lagnaPlotPurchase.directionalRankings[0]?.vastuGuidelines.join(" • ") || ""}` : "",
    ].filter(Boolean).join("\n");

    const kt = pred.kendraTrikonaBalance;
    const lr = pred.lagnaResilience;
    const mdBav = pred.activeDashas.mahadasha;
    const adBav = pred.activeDashas.antardasha;
    if (need("career", "remedies_health", "ashtakavarga", "dasha_timing")) {
      const zeroStr =
        pred.zeroBinduAlerts.length > 0
          ? pred.zeroBinduAlerts
              .slice(0, 8)
              .map((a) => `${a.planetId} 0-pts in H${a.houseNumber} (${a.signName}) [${a.severity}: ${a.collisionTags.join("/")}]`)
              .join(" | ")
          : "None (all 7 planets hold >=1 bindu across all 12 signs)";
      const transitAvStr = pred.transitAshtakavarga
        .map(
          (t) =>
            `${t.planetId} H${t.transitHouseFromLagna} (${t.transitSignName}): SAV ${t.savBindus} (${t.isSavAbove28 ? ">=28" : "<28"}), BAV ${t.bavBindus}/8, K#${t.kakshya.kakshyaNumber} ${t.kakshya.lord} (${t.kakshyaHasBindu ? "Bindu 1" : "Bindu 0"})`
        )
        .join(" | ");
      const remedyStr = pred.bavRemedies
        .slice(0, 4)
        .map((r) => `${r.planetId} -> Peak ${r.primaryPeakSignName} (${r.primaryPeakBindus}/8): ${r.sevaRecommendation}`)
        .join(" | ");

      bvbAshtakavargaPredictiveSummary = [
        `- **SAV 337 Standard (North vs. South Dispute):** ${lr.northSouthDisputeNote}`,
        `- **Kendra+Trikona (1,4,5,7,9,10) vs. Remaining (2,3,6,8,11,12) Balance:** **${kt.kendraTrikonaTotal}** vs. **${kt.remainingTotal}** (Total ${kt.grandTotal}) -> **${kt.archetypeTitle}**`,
        `- **Lagna BAV Health & Personal Freedom (Nehru Rule):** Lagna BAV H1 = **${lr.lagnaBavHouse1}/8** (${lr.vitalityFreedomTier}) • ${lr.statusVsFreedomNote}`,
        `- **8th House vs. Lagna Resilience Cross-Check:** SAV H1 (${lr.savHouse1}) vs H8 (${lr.savHouse8}) | Lagna BAV H1 (${lr.lagnaBavHouse1}) vs H8 (${lr.lagnaBavHouse8}) -> **${lr.resilienceStatus}**`,
        `- **Bindu-Shunya (0-Point) BAV Alerts:** ${zeroStr}`,
        mdBav
          ? `- **Active Mahadasha BAV (${mdBav.dashaPlanet}${mdBav.evaluatedViaDispositor ? ` via ${mdBav.bavPlanetUsed}` : ""}):** Own ${mdBav.ownPlacementBindus}/8 | Owned Avg ${mdBav.ownedHousesAverage}/8 | 10th-from-Lord ${mdBav.tenthFromPlanetBindus}/8 (H${mdBav.tenthFromPlanetHouseFromLagna}) | H10-from-Lagna ${mdBav.tenthHouseFromLagnaBindus}/8 -> **${mdBav.deliveryTier}** (${mdBav.pillarsPassed}/3)`
          : "",
        adBav
          ? `- **Active Antardasha BAV (${adBav.dashaPlanet}${adBav.evaluatedViaDispositor ? ` via ${adBav.bavPlanetUsed}` : ""}):** Own ${adBav.ownPlacementBindus}/8 | Owned Avg ${adBav.ownedHousesAverage}/8 | 10th-from-Lord ${adBav.tenthFromPlanetBindus}/8 -> **${adBav.deliveryTier}** (${adBav.pillarsPassed}/3)`
          : "",
        `- **Live Transit SAV / BAV / Live Kakshya:** ${transitAvStr}`,
        `- **Today's Personal BAV Muhurta Gate (${todayPersonalMuhurta.dateIso}):** Transit Moon in ${todayPersonalMuhurta.transitMoonSignName} = **${todayPersonalMuhurta.moonBavBindus}/8 BAV** (${todayPersonalMuhurta.moonBavPass ? "PASS >=5" : "CAUTION <5"}) | SAV ${todayPersonalMuhurta.moonSavBindus} | ${todayPersonalMuhurta.karakaPlanet} BAV ${todayPersonalMuhurta.karakaBavBindus}/8 -> **${todayPersonalMuhurta.personalStatus}**`,
        `- **Peak-Bindu BAV Remedies:** ${remedyStr}`,
      ].filter(Boolean).join("\n");

      const secrets = generateAshtakavargaSecretsReport(
        natalEphemeris,
        transitEphemeris,
        birthDate,
        evaluationDate,
        av
      );
      const fk = secrets.fourKhandas;
      const ps = secrets.prastaraSecrets;
      const ss = secrets.sadeSatiMoonBav;
      const ag = secrets.annualGrowth;
      const activeRotMd = mdBav ? evaluateRotatedBavDasha(mdBav.dashaPlanet, natalEphemeris, av) : null;
      const pairsStr = secrets.housePairComparisons
        .map((p) => `${p.id}: ${p.headline}`)
        .join(" | ");
      const mod27Str = secrets.shodhyaPindaTriggers
        .map(
          (t) =>
            `${t.planetId} (${t.houseFromPlanet}th): ${
              t.primaryNakshatraName
                ? `#${t.primaryNakshatraNumber} ${t.primaryNakshatraName} [Trines: ${t.trinalNakshatras.map((x) => x.name).join("/")}]${t.isTriggeredNow ? ` 🔥ACTIVE: ${t.activeSlowTransitHits.join(", ")}` : ""}`
                : `Reduced to 0 (${t.rawFallbackReference || "no raw fallback"})`
            }`
        )
        .join(" | ");

      kaushikAshtakavargaSecretsSummary = [
        `- **Four Character Khandas (Avg 84.25/337):** ${fk.khandas.map((k) => `${k.name} (${k.houses.join("-")})=${k.bindus}`).join(" | ")} -> ${fk.synthesis}`,
        `- **Seven SAV House-to-House Pairings:** ${pairsStr}`,
        `- **Sun Immunity (<4 Bindus):** ${ps.sunImmunity.currentStatusLabel} | Low-immunity signs: ${ps.sunImmunity.lowImmunityWindows.map((w) => `${w.signName}(${w.bindus})`).join(", ") || "None"}`,
        `- **Moon 6+ Harmony & Live Kakshya Mood:** ${ps.moonSecrets.compatibilitySummary} | Active Moon Kakshya #${ps.moonSecrets.activeMoodSlot.kakshyaNumber} (${ps.moonSecrets.activeMoodSlot.lord}): **${ps.moonSecrets.activeMoodSlot.actionCue}**`,
        `- **Happiness OF vs. FROM:** Mars Property (OF ${ps.marsPropertyHappiness.ofBindus}/8 vs FROM 4th ${ps.marsPropertyHappiness.fromBindus}/8 -> ${ps.marsPropertyHappiness.quadrantTitle}) | Jupiter Progeny (OF ${ps.jupiterProgenyHappiness.ofBindus}/8 vs FROM 5th ${ps.jupiterProgenyHappiness.fromBindus}/8 -> ${ps.jupiterProgenyHappiness.quadrantTitle})`,
        `- **Mercury Speech (H2 ${ps.mercurySpeech.secondHouseSignName} = ${ps.mercurySpeech.mercuryH2Bindus}/8):** ${ps.mercurySpeech.eloquenceTier} | Contributors to cultivate: ${ps.mercurySpeech.contributingPlanets.map((c) => c.lord).join(", ") || "None"}`,
        activeRotMd
          ? `- **Rotated BAV Active Mahadasha (${activeRotMd.dashaPlanet}):** K+T from Planet = **${activeRotMd.rotatedKendraTrikonaBindus}/${activeRotMd.planetTotalBindus} (${activeRotMd.rotatedPercent}%, ${activeRotMd.passesLiteral24 ? ">24" : "<=24"})**${activeRotMd.hasDignityParadox ? ` | ⚠️ ${activeRotMd.paradoxNote}` : ""}`
          : "",
        `- **Sade Sati Moon BAV (3 Phases):** ${ss.overallSadeSatiQuality} (${ss.totalMoonBavAcross3Phases}/24) -> ${ss.phases.map((p) => `${p.phase} ${p.signName}:${p.moonBavBindus}/8`).join(" | ")}`,
        `- **Annual House + Live Jupiter Overlay:** ${ag.synthesis} -> **${ag.growthRating}**`,
        `- **Shodhya Pinda Mod-27 Sensitive Nakshatras:** ${mod27Str}`,
      ].filter(Boolean).join("\n");
    }

    const goelVarga = generateVargaAshtakavargaReport(natalEphemeris, av);
    const gD9 = goelVarga.priorityVargas.D9;
    const gD10 = goelVarga.priorityVargas.D10;
    const gD60 = goelVarga.priorityVargas.D60;
    const fmtSignDelta = (n: number) => (n > 0 ? `+${n}` : `${n}`);
    const keyVargasLine = goelVarga.allDivisionalVargas
      .map(
        (v) =>
          `${v.vargaId}: SAV ${v.vargaSavTotal} (${fmtSignDelta(v.savDelta)}), BAV ${v.vargaBavTotal} (${fmtSignDelta(v.bavDelta)}), Helpers(>Avg): ${v.dashaHelpers.join("/") || "None"}`
      )
      .join(" | ");
    const mdGoelSupport = mdBav
      ? evaluateDashaPlanetVargaSupport(mdBav.dashaPlanet, natalEphemeris, goelVarga)
      : null;

    goelVargaAshtakavargaSummary = [
      `- **Personal D1 Baselines (7 Classical Planets, ${goelVarga.d1LagnaSignName} Lagna):** D1 SAV Baseline = **${goelVarga.d1BaselineSav} pts** | D1 BAV Baseline = **${goelVarga.d1BaselineBav} pts**`,
      `- **D9 Navamsha (Prarabdha / Overall Life Trajectory — NOT Marriage-Only):** SAV **${gD9.vargaSavTotal}** (${fmtSignDelta(gD9.savDelta)} vs D1 -> ${gD9.savTier}) | BAV **${gD9.vargaBavTotal}** (${fmtSignDelta(gD9.bavDelta)} vs D1 -> ${gD9.bavTier}) | Dasha Helpers (>Math Avg): **${gD9.dashaHelpers.join(", ") || "None"}**`,
      `- **D10 Dashamsha (Career & Status):** SAV **${gD10.vargaSavTotal}** (${fmtSignDelta(gD10.savDelta)} vs D1 -> ${gD10.savTier}) | BAV **${gD10.vargaBavTotal}** (${fmtSignDelta(gD10.bavDelta)} vs D1 -> ${gD10.bavTier}) | Career Drivers: **${gD10.careerDirection?.summary || gD10.dashaHelpers.join(", ")}**`,
      `- **D60 Shashtiamsha (Supreme Karmic Root + Birth-Time Guard):** SAV **${gD60.vargaSavTotal}** (${fmtSignDelta(gD60.savDelta)}) | BAV **${gD60.vargaBavTotal}** (${fmtSignDelta(gD60.bavDelta)}) | Helpers: **${gD60.dashaHelpers.join(", ") || "None"}**${gD60.birthTimeGuard ? ` | Guard: ${gD60.birthTimeGuard.boundaryVulnerabilityIndex} (~${gD60.birthTimeGuard.timeSpanMinutesTotal}m/sign)` : ""}`,
      `- **Key Vargas Matrix (vs D1 Baseline):** ${keyVargasLine}`,
      mdGoelSupport ? `- **Active Mahadasha (${mdGoelSupport.dashaPlanet}) Varga BAV Support:** ${mdGoelSupport.overallSummary}` : "",
    ].filter(Boolean).join("\n");

    const nativeAgeNow = Math.max(
      0,
      Math.floor((evaluationDate.getTime() - birthDate.getTime()) / (365.2425 * 24 * 3600 * 1000))
    );
    const ls = evaluateAshtakavargaLifeStages(
      av,
      natalEphemeris.ascendant.rashi.index,
      nativeAgeNow
    );
    const stageLines = ls.stages
      .map(
        (s) =>
          `Stage ${s.stageNumber} (${s.ageRange}, H${s.houses.join("+")}): **${s.score} pts** (Classical ${s.stageNumber === 3 ? "Ideal" : "Floor"} ${s.classicalBenchmark}, vs Avg 112.3: ${s.deltaFromFlatAvg >= 0 ? "+" : ""}${s.deltaFromFlatAvg}) -> ${s.tier}${s.isCurrentStage ? " [CURRENT STAGE]" : ""}`
      )
      .join(" | ");
    const houseIdealsLine = ls.houseIdeals
      .map((hi) => `H${hi.house}:${hi.actualBindus}/${hi.idealBindus}(${hi.status})`)
      .join(", ");

    goelLifeStagesSummary = [
      `- **Life Arc Headline (337 Bindus, Stage Avg 112.3):** ${ls.lifeArcHeadline}`,
      `- **Three Stages of Life (Lagna House-Based):** ${stageLines}`,
      `- **337-Bindu Conservation:** ${ls.conservationSummary}`,
      `- **12 Houses vs. Classical Ideals (25,22,29,24,25,34,19,24,29,36,54,16):** ${houseIdealsLine}`,
      `- **High Positive Houses:** ${ls.highPositiveHouses.map((n) => `H${n}`).join(", ") || "None"} | **Trik Watch (H8/H12 High):** ${ls.trikWatchHouses.map((n) => `H${n}`).join(", ") || "Balanced"}`,
      `- **Diagnostic Scope:** ${ls.shadbalaVsAshtakavargaNote} ${ls.brahmaVakyaDisclaimer}`,
    ].join("\n");
  } catch (_) {}
  }

  // 9A. Complete 12 Houses (Bhava) Occupancy & Lordship Matrix
  const HOUSE_NAMES_SANSKRIT = [
    "1st - Tanu Bhava (Lagna / Self)",
    "2nd - Dhana Bhava (Wealth / Family / Speech)",
    "3rd - Sahaja Bhava (Siblings / Courage / Effort)",
    "4th - Sukha Bhava (Mother / Home / Vehicles)",
    "5th - Putra Bhava (Children / Intellect / Purva Punya)",
    "6th - Shatru/Roga Bhava (Debts / Enemies / Diseases)",
    "7th - Kalatra Bhava (Spouse / Marriage / Partnerships)",
    "8th - Ayu/Randhra Bhava (Longevity / Occult / Transformations)",
    "9th - Bhagya Bhava (Fortune / Dharma / Higher Wisdom)",
    "10th - Karma Bhava (Career / Profession / Status / Public Authority)",
    "11th - Labha Bhava (Gains / Network / Elder Siblings)",
    "12th - Vyaya Bhava (Expenditure / Foreign / Moksha / Sleep)",
  ];

  const houseOccupants: Record<number, string[]> = {};
  const houseUpagrahas: Record<number, string[]> = {};
  const houseLagnas: Record<number, string[]> = {};
  for (let h = 1; h <= 12; h++) {
    houseOccupants[h] = [];
    houseUpagrahas[h] = [];
    houseLagnas[h] = [];
  }

  const bhavaChalitMethod = natalEphemeris.houses?.system === "Equal" ? "equal_chalit" : "sripati";
  let bhavaChalitResult: ReturnType<typeof calculateBhavaChalitChart> | null = null;
  const chalitById = new Map<string, ReturnType<typeof calculateBhavaChalitChart>["entities"][number]>();
  try {
    bhavaChalitResult = calculateBhavaChalitChart(natalEphemeris, bhavaChalitMethod, false, false);
    bhavaChalitResult.entities.forEach((ent) => chalitById.set(ent.id, ent));
  } catch (_) {}

  Object.values(natalEphemeris.planets).forEach((p) => {
    const isRetro = p.isRetrograde ? " [R]" : "";
    const rashiIdx = Math.floor(((p.siderealLongitude % 360) + 360) % 360 / 30);
    const wholeSignHouse = ((rashiIdx - ascRashiIdx + 12) % 12) + 1;
    const chEnt = chalitById.get(p.id);
    const chalitTag = chEnt && chEnt.chalitHouse !== wholeSignHouse ? ` [BC->H${chEnt.chalitHouse}]` : "";
    const nameStr = `${p.name}${isRetro} (${(p.siderealLongitude % 30).toFixed(1)}°)${chalitTag}`;
    if (houseOccupants[wholeSignHouse]) {
      houseOccupants[wholeSignHouse].push(nameStr);
    }
  });

  if (natalEphemeris.upagrahas) {
    Object.values(natalEphemeris.upagrahas).forEach((u) => {
      const rashiIdx = Math.floor(((u.siderealLongitude % 360) + 360) % 360 / 30);
      const wholeSignHouse = ((rashiIdx - ascRashiIdx + 12) % 12) + 1;
      const uStr = `${u.name} (${(u.siderealLongitude % 30).toFixed(1)}°)`;
      if (houseUpagrahas[wholeSignHouse]) {
        houseUpagrahas[wholeSignHouse].push(uStr);
      }
    });
  }

  let allLagnas: UnifiedLagnaInfo[] = [];
  try {
    allLagnas = calculateAllLagnas(natalEphemeris);
    allLagnas.forEach((l) => {
      const rashiIdx = Math.floor(((l.siderealLongitude % 360) + 360) % 360 / 30);
      const wholeSignHouse = ((rashiIdx - ascRashiIdx + 12) % 12) + 1;
      if (houseLagnas[wholeSignHouse]) {
        houseLagnas[wholeSignHouse].push(`${l.code} (${(l.siderealLongitude % 30).toFixed(1)}°)`);
      }
    });
  } catch (_) {}

  const twelveHousesFormatted: string[] = [];
  for (let h = 1; h <= 12; h++) {
    const signIdx = (ascRashiIdx + (h - 1)) % 12;
    const sign = RASHI_NAMES[signIdx];
    const occupants = houseOccupants[h].length > 0 ? houseOccupants[h].join(", ") : "None (Vacant)";
    const upagrahas = houseUpagrahas[h].length > 0 ? ` | Upagrahas: ${houseUpagrahas[h].join(", ")}` : "";
    const lagnas = houseLagnas[h].length > 0 ? ` | Lagnas: ${houseLagnas[h].join(", ")}` : "";
    twelveHousesFormatted.push(
      `- **House ${h} (${HOUSE_NAMES_SANSKRIT[h - 1]}):** Sign: **${sign.englishName} (${sign.sanskritName})** • Ruling Lord: **${sign.lord}** • **Occupants:** **${occupants}**${upagrahas}${lagnas}`
    );
  }

  // 9B. Natal Planetary Positions (D1 Navagrahas & Outer Planets + Bhava Chalit Distinction)
  const planetsSummary: string[] = [];
  Object.values(natalEphemeris.planets).forEach((p) => {
    const rashiIdx = Math.floor(((p.siderealLongitude % 360) + 360) % 360 / 30);
    const rashi = RASHI_NAMES[rashiIdx];
    const wholeSignHouse = ((rashiIdx - ascRashiIdx + 12) % 12) + 1;
    const chEnt = chalitById.get(p.id);
    const chalitSuffix =
      chEnt && chEnt.chalitHouse !== wholeSignHouse
        ? ` | **Sripati Bhava Chalit: House ${chEnt.chalitHouse}** (Rashi stays ${rashi.englishName})`
        : "";
    const deg = (p.siderealLongitude % 30).toFixed(2);
    const isRetro = p.isRetrograde ? " [Retrograde / वक्री]" : " [Direct / मार्गी]";
    const isCombust = (p as any).isCombust ? " ⚠️ [Combust / अस्त]" : "";
    const speed = p.speed ? ` • Speed: ${p.speed.toFixed(2)}°/day` : "";
    planetsSummary.push(
      `- **${p.name} (${p.symbol}):** **House ${wholeSignHouse}** in **${rashi.englishName} (${rashi.sanskritName})** at **${deg}°** (${p.siderealLongitude.toFixed(2)}° absolute) in **${p.nakshatra.sanskritName} Pada ${p.nakshatra.pada}** (Lord: ${p.nakshatra.lord})${isRetro}${isCombust}${speed}${chalitSuffix}`
    );
  });

  // 9E. Bhava Chalita (Sripati) House Shifts, Sandhi Proximity & Karakamsha (KL) Synthesis
  const bhavaChalitSectionLines: string[] = [];
  if (bhavaChalitResult) {
    const shiftedEntities = bhavaChalitResult.entities.filter((e) => e.shifted !== "same");
    const sandhiWarnings = bhavaChalitResult.entities
      .filter((e) => {
        const cusp = bhavaChalitResult!.houses[e.chalitHouse - 1];
        if (!cusp) return false;
        const dStart = Math.abs((((e.siderealLongitude - cusp.sandhiStart) + 540) % 360) - 180);
        const dEnd = Math.abs((((e.siderealLongitude - cusp.sandhiEnd) + 540) % 360) - 180);
        return Math.min(dStart, dEnd) < 3.0;
      })
      .map((e) => `${e.name} (within 3° of H${e.chalitHouse} Bhava Sandhi)`);
    bhavaChalitSectionLines.push(
      `- **Configured House System:** **${natalEphemeris.houses?.system || "WholeSign"}** (D1 Rashi Sign Matrix above uses strict WholeSign rashis for lordship & dignity; Sripati Chalit shifts below govern house-event delivery).`,
      shiftedEntities.length > 0
        ? `- **Shifted Planets (D1 Rashi House ≠ Sripati Bhava Chalit House — ${shiftedEntities.length} total):** ${shiftedEntities.map((e) => `**${e.name}** (${e.rashi.englishName} ${e.degInSign.toFixed(1)}°): D1 House ${e.d1House} → **Bhava Chalit House ${e.chalitHouse}** [${e.shifted}]`).join(" | ")}`
        : "- **Shifted Planets:** None (all classical planets occupy the same house in WholeSign D1 and Sripati Bhava Chalit).",
      `- **Bhava Sandhi (<3° Cusp Transition) Sensitivity:** ${sandhiWarnings.length > 0 ? sandhiWarnings.join(" • ") : "None (all planets well inside Bhava Madhya orbs)."}`,
      karakamshaBrief ? `- **Jaimini Karakamsha (KL) & Swamsha Axis:** ${karakamshaBrief}` : ""
    );
  } else if (karakamshaBrief) {
    bhavaChalitSectionLines.push(`- **Jaimini Karakamsha (KL) & Swamsha Axis:** ${karakamshaBrief}`);
  }

  // 9C. 11 Classical Upagrahas & Sub-Planets (छाया ग्रह एवं उपग्रह स्थिति)
  const upagrahasFormatted: string[] = [];
  if (natalEphemeris.upagrahas) {
    Object.values(natalEphemeris.upagrahas).forEach((u) => {
      const rashi = u.rashi;
      const deg = (u.siderealLongitude % 30).toFixed(2);
      upagrahasFormatted.push(
        `- **${u.name} (${u.sanskritName}):** **House ${u.house}** in **${rashi.englishName} (${rashi.sanskritName})** at **${deg}°** in **${u.nakshatra.sanskritName} Pada ${u.nakshatra.pada}** [${u.category}] -> ${u.description}`
      );
    });
  }

  // 9D. 15 Classical & Special Lagnas Matrix (सर्वविध लग्न स्थिति)
  const lagnasFormatted: string[] = allLagnas.map((l) => {
    const deg = (l.siderealLongitude % 30).toFixed(2);
    return `- **${l.name} (${l.code} / ${l.sanskritName}):** **House ${l.house}** in **${l.rashi.englishName} (${l.rashi.sanskritName})** at **${deg}°** (${l.formattedLongitude}) in **${l.nakshatra.sanskritName} Pada ${l.nakshatra.pada}** [${l.system}] -> ${l.signification} (${l.dossierDescription})`;
  });

  // 10. B.V. Raman 300 Yogas with Potency & Bhanga Analysis
  const ramanAnalysis = evaluateRamanYogas(natalEphemeris);
  let activeYogasFormatted = "- Condensed for utility focus.";
  let lifelongYogasFormatted = "- Standard constitutional distribution.";
  let upcomingYogasFormatted = "- Condensed for utility focus.";
  let cancelledYogasFormatted = "- No cancelled or corrupt combinations detected.";
  let dominantLifeTheme = "Balanced evolutionary path";

  if (!isFastUtilitySlice) {
    const yogaActivation = mapYogaActivationTimeline(ramanAnalysis.yogas, dasha);
    dominantLifeTheme = yogaActivation.dominantLifeTheme;

    activeYogasFormatted = yogaActivation.currentlyActive.length > 0
      ? yogaActivation.currentlyActive
          .map((r) => "- **" + r.yoga.name + " (" + r.yoga.sanskritName + ")** [Potency: " + r.yoga.potencyPercent + "%] -> " + r.timingDescription + " | Effects: " + r.yoga.practicalEffects)
          .join("\n")
      : "- No high-potency event yogas active in this specific sub-period. Results unfold via general Dasha lordship significations.";

    lifelongYogasFormatted = yogaActivation.lifelongYogas.length > 0
      ? yogaActivation.lifelongYogas
          .map((r) => "- **" + r.yoga.name + " (" + r.yoga.sanskritName + ")** -> " + r.yoga.classicalDescription + " | Lifelong Trait: " + r.yoga.practicalEffects)
          .join("\n")
      : "- Standard constitutional distribution.";

    upcomingYogasFormatted = yogaActivation.upcomingYogas.slice(0, 4).length > 0
      ? yogaActivation.upcomingYogas.slice(0, 4)
          .map((r) => "- **" + r.yoga.name + "** [Potency: " + r.yoga.potencyPercent + "%] -> " + r.timingDescription)
          .join("\n")
      : "- All major yogas have completed primary cycles or remain dormant.";

    cancelledYogasFormatted = yogaActivation.cancelledYogas.length > 0
      ? yogaActivation.cancelledYogas
          .map((r) => "- **" + r.yoga.name + "**: " + r.timingDescription)
          .join("\n")
      : "- No cancelled or corrupt combinations detected.";
  }

  const functionalRolesFormatted = Object.entries(ramanAnalysis.functionalRoles)
    .map(([graha, role]) => "- **" + graha + ":** " + role)
    .join("\n");

  const pastDashaWindows: string[] = [];
  const nowMs = evaluationDate.getTime();
  for (const md of dasha.mahadashas) {
    for (const ad of md.antardashas) {
      if (ad.endDate.getTime() <= nowMs && ad.startDate.getTime() >= birthDate.getTime()) {
        pastDashaWindows.push(md.lord.name + "-" + ad.lord.name + " (" + ad.startDate.getFullYear() + "-" + ad.endDate.getFullYear() + ")");
      }
    }
  }
  const recentPastPeriods = pastDashaWindows.slice(-6).join(", ");

  const activeDashaSection = activeDasha
    ? [
        "- **Active Mahadasha (MD • Level 1):** " + activeDasha.mahadasha.name + " (" + activeDasha.mahadasha.hindiName + ") [" + activeDasha.mdStart.toLocaleDateString() + " to " + activeDasha.mdEnd.toLocaleDateString() + "]",
        "- **Active Antardasha (AD • Level 2):** " + activeDasha.antardasha.name + " (" + activeDasha.antardasha.hindiName + ") [" + activeDasha.adStart.toLocaleDateString() + " to " + activeDasha.adEnd.toLocaleDateString() + "]",
        "- **Active Pratyantardasha (PD • Level 3, BPHS Ch. 61):** " + activeDasha.pratyantardasha.name + " (" + activeDasha.pratyantardasha.hindiName + ") [" + activeDasha.pdStart.toLocaleDateString() + " to " + activeDasha.pdEnd.toLocaleDateString() + "] -> " + activeDasha.bphsPdEffect,
        "- **Active Sookshma Dasha (SD • Level 4, BPHS Ch. 62):** " + activeDasha.sookshmadasha.name + " (" + activeDasha.sookshmadasha.hindiName + ") [" + activeDasha.sdStart.toLocaleString() + " to " + activeDasha.sdEnd.toLocaleString() + "] -> " + activeDasha.bphsSdEffect,
        "- **Active Prana Dasha (PrD • Level 5, BPHS Ch. 63):** " + activeDasha.pranadasha.name + " (" + activeDasha.pranadasha.hindiName + ") [" + activeDasha.prdStart.toLocaleString() + " to " + activeDasha.prdEnd.toLocaleString() + "] -> " + activeDasha.bphsPrdEffect,
        "- **Active Deha Dasha (DD • Level 6 Final, Udu Dasas Sec. 5.4.4):** " + activeDasha.dehadasha.name + " (" + activeDasha.dehadasha.hindiName + ") [" + activeDasha.ddStart.toLocaleTimeString() + " to " + activeDasha.ddEnd.toLocaleTimeString() + "] -> " + activeDasha.bphsDdEffect,
        "- **Recent Past Dasha Windows (For BTR & Past Event Verification):** " + (recentPastPeriods || "Early childhood"),
        "- **Dasha Progress:** " + activeDasha.percentageCompleteMD + "% of MD, " + activeDasha.percentageCompleteAD + "% of AD, " + activeDasha.percentageCompletePD + "% of PD, " + activeDasha.percentageCompleteSD + "% of SD, " + activeDasha.percentageCompletePrD + "% of PrD, " + activeDasha.percentageCompleteDD + "% of DD completed.",
        "- **Dominant Operational Theme:** " + dominantLifeTheme,
        need("dasha_timing", "btr_verification", "panchang_muhurta")
          ? "- **Complete 6-Level ('Until Last') Sub-Period Schedules (PD → Sookshma → Prana → Deha):**\n" + formatChatbotSixLevelSchedule(dasha)
          : "- **Extended 6-Level Dasha Tree:** Active levels listed above; ask about Dasha timing to expand full Prana/Deha tables.",
      ].join("\n")
    : "- Dasha calculated.";

  // 11. 12 Bhavas Tripartite Judgement (How to Judge a Horoscope)
  let bhavaJudgementSummary = "";
  if (!isFastUtilitySlice) {
  try {
    const bj = evaluate12BhavasJudgement(natalEphemeris);
    const top3 = Object.values(bj.bhavas).sort((a, b) => b.compositeScore - a.compositeScore).slice(0, 3);
    const bottom2 = Object.values(bj.bhavas).sort((a, b) => a.compositeScore - b.compositeScore).slice(0, 2);

    const top3Str = top3.map((b) => "- **House " + b.houseNumber + " (" + b.sanskritName + "):** " + b.compositeScore + "% • [" + b.qualityBadge + "] -> " + b.domain).join("\n");
    const bottom2Str = bottom2.map((b) => "- **House " + b.houseNumber + " (" + b.sanskritName + "):** " + b.compositeScore + "% • [" + b.qualityBadge + "] -> " + b.domain + " (Advice: " + b.remedialAdvice + ")").join("\n");

    bhavaJudgementSummary = [
      "- **Overall Chart Average House Index:** " + bj.averageScore + "%",
      "- **Top Flourishing Houses (Supreme Support):**",
      top3Str,
      "- **Challenged / Sensitive Houses (Require Remedial Focus):**",
      bottom2Str,
    ].join("\n");
  } catch (_) {}
  }

  // 12. Badhaka Sthana & Planetary Avasthas (Scientific Hindu Astrology)
  let badhakaAvasthasSummary = "";
  if (!isFastUtilitySlice) {
  try {
    const ba = calculateBadhakaAvasthas(natalEphemeris, activeDashaLords);
    const avasthaList = Object.values(ba.avasthas)
      .map((a) => "- **" + a.planet + ":** " + a.baladiAvastha + " (Vitality: " + a.baladiPotencyPercent + "%) & " + a.jagradadiAvastha + " (Alertness: " + a.jagradadiPotencyPercent + "%) -> Effective Potency: **" + a.effectivePotencyPercent + "%**" + (a.isBadhakesh ? " ⚠️ [BADHAKESH]" : ""))
      .join("\n");

    badhakaAvasthasSummary = [
      "- **Lagna Modality:** " + ba.badhaka.modality + " Ascendant (" + ba.badhaka.ascendantSignName + ")",
      "- **Badhaka Sthana (Obstruction House):** **House " + ba.badhaka.badhakaHouseNumber + "** in " + ba.badhaka.badhakaSignName + " (Ruled by: **" + ba.badhaka.badhakadhipati + "**)",
      "- **Badhakesh House Location:** Situated in House " + ba.badhaka.badhakeshHouse,
      "- **Active Dasha Status of Badhakesh:** " + (ba.badhaka.isBadhakeshActiveInDasha ? "⚠️ YES (Currently Running - navigate with strategic patience)" : "Dormant / Inactive in current running periods"),
      "- **Guidance:** " + ba.badhaka.remedialAdvice,
      "- **Planetary Avasthas Breakdown (Baladi & Jagradadi):**",
      avasthaList,
    ].join("\n");
  } catch (_) {}
  }

  // 13. Bhrigu Nandi Nadi (BNN) & Bhrigu Saral Paddhati (BSP Age Triggers)
  let bhriguSummary = "";
  if (!isFastUtilitySlice) {
  try {
    const bnn = evaluateBhriguNadi(natalEphemeris, evaluationDate);
    const quadSummary = Object.entries(bnn.directionalClusters)
      .map(([k, c]) => "- **" + c.direction + " [" + c.signs.join("/") + "]:** " + (c.planets.length ? c.planets.join(" + ") : "Empty"))
      .join("\n");

    const bspTriggers = bnn.currentYearBsp.specificBspTriggers.length > 0
      ? bnn.currentYearBsp.specificBspTriggers
          .map((t) => "- 🎯 **" + t.ruleName + " (" + t.activatedPlanet + " -> House " + t.activatedHouse + "):** " + t.karmicOutcome)
          .join("\n")
      : "- Standard 12-year wheel progression through House " + bnn.currentYearBsp.cycleHouseNumber + " (" + bnn.currentYearBsp.cycleHouseTheme + ").";

    bhriguSummary = [
      "- **Current Native Running Age:** **Year " + bnn.runningAge + "**",
      "- **12-Year Wheel Active House:** **House " + bnn.currentYearBsp.cycleHouseNumber + "** (" + bnn.currentYearBsp.cycleHouseTheme + ")",
      "- **Active Bhrigu Saral Paddhati (BSP) Karmic Triggers for Age " + bnn.runningAge + ":**",
      bspTriggers,
      "- **BNN 4-Directional Quadrant Alignments (1-5-9 Trine Conjunctions):**",
      quadSummary,
      "- **Jiva Nadi Path (Jupiter):** " + bnn.jivaProfile.synthesisVerdict,
      "- **Karma Nadi Path (Saturn Vocation):** " + bnn.karmaProfile.synthesisVerdict,
    ].join("\n");
  } catch (_) {}
  }

  // 14. K.N. Rao Karma & Rebirth Intelligence
  let karmaSummary = "";
  if (isAll) {
  try {
    const kr = evaluateKarmaRebirth(natalEphemeris);
    const vakriStr = kr.retrogradeContracts.length > 0
      ? kr.retrogradeContracts.map((c) => "- **" + c.planet + " (Retrograde in " + c.sign + "):** " + c.unfinishedLesson + " (Remedy: " + c.karmicResolution + ")").join("\n")
      : "- No retrograde physical planets; forward karmic momentum.";

    karmaSummary = [
      "- **Loka of Origin (Soul Descent):** **" + kr.lokaOfDescent.lokaName + "** (" + kr.lokaOfDescent.sanskritLoka + ") via " + kr.lokaOfDescent.strongerLuminary + " in " + kr.lokaOfDescent.d3Lord + "'s D3 ray.",
      "- **Soul Heritage:** " + kr.lokaOfDescent.spiritualHeritage,
      "- **22nd Dreshkona (Kharesh / Past Vulnerability):** " + kr.kharesh.twentySecondDreshkonaSignName + " (Ruled by: **" + kr.kharesh.khareshLord + "** in House " + kr.kharesh.khareshHouseInD1 + ") -> " + kr.kharesh.vulnerabilityTheme,
      "- **Purva Punya Capacity (5th/9th Merit Index):** **" + kr.purvaPunya.purvaPunyaScore + "%** (" + kr.purvaPunya.pastSadhanaMerits + ")",
      "- **Rinanubandhana (Past Karmic Debts):** " + kr.purvaPunya.rinanubandhanaChildrenDebts,
      "- **Rahu-Ketu Karmic Axis:** Ketu in " + kr.rahuKetuAxis.ketuSign + " (H" + kr.rahuKetuAxis.ketuHouse + " - Past Mastery) -> Rahu in " + kr.rahuKetuAxis.rahuSign + " (H" + kr.rahuKetuAxis.rahuHouse + " - Future Frontier: " + kr.rahuKetuAxis.rahuFutureFrontier + ")",
      "- **Retrograde Unfinished Soul Contracts:**",
      vakriStr,
    ].join("\n");
  } catch (_) {}
  }

  // 15. K.N. Rao Double Transit (DTP) & PAC-DARES
  let dtpSummary = "";
  if (need("career", "marriage", "btr_verification", "progeny_children", "dasha_timing")) {
  try {
    const dtp = calculateDoubleTransit(natalEphemeris, transitEphemeris);
    const milestonesStr = Object.values(dtp.milestones)
      .map((m) => "- " + m.icon + " **" + m.name + ":** [" + (m.isDtpFulfilled ? "⚡ DTP ACTIVE - " + m.readinessScorePercent + "%" : "Dormant / " + m.readinessScorePercent + "%") + "] -> " + m.classicalVerdict)
      .join("\n");

    const pacDaresStr = dtp.pacDares
      .map((v) => "- **" + v.category + " (" + v.scorePercent + "%):** " + v.verdict)
      .join("\n");

    dtpSummary = [
      "- **Double Transit Overview:** " + dtp.masterTimingSummary,
      "- **Saturn Transit Position:** " + dtp.transitAspects.transitSaturnSignName + " (House #" + dtp.transitAspects.transitSaturnHouseFromLagna + " from Lagna)",
      "- **Jupiter Transit Position:** " + dtp.transitAspects.transitJupiterSignName + " (House #" + dtp.transitAspects.transitJupiterHouseFromLagna + " from Lagna)",
      "- **4 Major Life Milestone Readiness Status:**",
      milestonesStr,
      "- **PAC-DARES Diagnostic Summary:**",
      pacDaresStr,
    ].join("\n");
  } catch (_) {}
  }

  // 16. K.N. Rao Timing of Marriage Suite
  let marriageSummary = "";
  if (need("marriage")) {
  try {
    const mt = evaluateMarriageTiming(natalEphemeris, transitEphemeris, evaluationDate);
    marriageSummary = [
      "- **Composite Marital Readiness:** **" + mt.compositeReadinessPercent + "%** (" + mt.masterTimingVerdict + ")",
      "- **Tier 1 (Natal Marital Band):** " + mt.promise.maritalBand + " (" + mt.promise.sanskritBand + ") • 7th House: " + mt.promise.seventhHouseSign + " (Lord: " + mt.promise.seventhLord + " in H" + mt.promise.seventhLordHouseInD1 + ") • " + mt.promise.venusStatus,
      "- **Navamsha (D9) & Upapada (UL):** D9 Lagna in " + mt.promise.d9LagnaSign + " (D9 7th Lord: " + mt.promise.d9SeventhLord + ") • Upapada Lagna (UL) in " + mt.promise.upapadaSign,
      "- **Tier 2 (Dual Dasha Convergence):** " + (mt.dualDasha.isDualConvergenceActive ? "🌟 YES (Vimshottari " + mt.dualDasha.activeVimshottariMD + "/" + mt.dualDasha.activeVimshottariAD + " + Chara " + mt.dualDasha.activeCharaMD + "/" + mt.dualDasha.activeCharaAD + ")" : "Single/Dormant Dasha Window") + " -> " + mt.dualDasha.timingWindowVerdict,
      "- **Tier 3 (Double Transit Trigger):** " + (mt.doubleTransit.isDoubleTransitFulfilled ? "⚡ FULFILLED (Saturn & Jupiter simultaneously sanction marital axis)" : "Pending dual transit aspect on 1-7 axis"),
      "- **Remedial Guidance:** " + mt.remedialGuidance,
    ].join("\n");
  } catch (_) {}
  }

  // 17. K.N. Rao Advanced Predictive Techniques
  let techniquesSummary = "";
  if (need("btr_verification")) {
  try {
    const tech = evaluateKnRaoTechniques(natalEphemeris);
    techniquesSummary = [
      "- **Saturn-Venus Paradox Vector:** " + tech.saturnVenusParadox.mutualRelationshipD1 + " (" + tech.saturnVenusParadox.saturnDignity + " / " + tech.saturnVenusParadox.venusDignity + ") -> " + tech.saturnVenusParadox.dashaPeriodEffect,
      "- **Beeja Sphuta (Male Virility Point):** " + tech.beejaSphuta.signName + " (" + tech.beejaSphuta.degreeInSign + ") • Navamsha: " + tech.beejaSphuta.navamshaSignName + " • [" + tech.beejaSphuta.fertilityRating + "] -> " + tech.beejaSphuta.classicalInterpretation,
      "- **Kshetra Sphuta (Female Fecundity Point):** " + tech.kshetraSphuta.signName + " (" + tech.kshetraSphuta.degreeInSign + ") • Navamsha: " + tech.kshetraSphuta.navamshaSignName + " • [" + tech.kshetraSphuta.fertilityRating + "] -> " + tech.kshetraSphuta.classicalInterpretation,
      "- **D7 Progeny & D10 Career Synchronization:** D7 Lagna in " + tech.crossVarga.d7SaptamshaLagna + " • D10 Lagna in " + tech.crossVarga.d10DashamshaLagna + " (" + tech.crossVarga.d10Synthesis + ")",
      "- **Master Predictive Verdict:** " + tech.masterPredictiveSynthesis,
    ].join("\n");
  } catch (_) {}
  }

  // 18. K.N. Rao & Naval Singh Planets & Education
  let educationSummary = "";
  if (need("career", "progeny_children")) {
  try {
    const edu = evaluateEducationStream(natalEphemeris);
    const topStreams = edu.streamAptitudes.slice(0, 3)
      .map((s) => "- " + s.icon + " **" + s.streamName + ":** " + s.aptitudeScorePercent + "% Aptitude • Formal Study: " + s.recommendedDegrees.slice(0, 2).join(", ") + (s.practicalAndNonDegreePathways ? " • Hands-On / Non-Degree / Self-Taught: " + s.practicalAndNonDegreePathways.slice(0, 2).join(", ") : ""))
      .join("\n");

    const vb = edu.vidhyaBhangaRisk;
    const vbLine = vb
      ? `- **Vidhya Bhanga (Academic Interruption / Non-Linear Timeline Audit):** **[${vb.severity} RISK — ${vb.hasAcademicBreakRisk ? "BREAK / DELAY SIGNATURE PRESENT" : "CONTINUOUS"}]** • ${vb.classicalSynthesis}`
      : "";

    educationSummary = [
      "- **Primary Recommended Stream:** **" + edu.topRecommendedStream.streamName + "** (" + edu.topRecommendedStream.aptitudeScorePercent + "% Match)",
      "- **Top Academic Orientations:**",
      topStreams,
      "- **Tripartite Academic Houses:** 4th House (Schooling): " + edu.tripartiteHouses.fourthHouse.signName + " (Lord: " + edu.tripartiteHouses.fourthHouse.lord + ") • 5th House (Buddhi): " + edu.tripartiteHouses.fifthHouse.signName + " (Lord: " + edu.tripartiteHouses.fifthHouse.lord + ", Occupants: " + (edu.tripartiteHouses.fifthHouse.occupants.join(", ") || "None") + ") • 9th House (Higher Vidya): " + edu.tripartiteHouses.ninthHouse.signName + " (Lord: " + edu.tripartiteHouses.ninthHouse.lord + ")",
      vbLine,
      "- **D24 Siddhamsa (Higher Learning & Distinction):** Lagna in " + edu.d24Siddhamsa.d24LagnaSign + " • Distinction Score: " + edu.d24Siddhamsa.academicDistinctionScore + "% (" + edu.d24Siddhamsa.researchPotential + ")",
      "- **Master Educational Guidance:** " + edu.masterAcademicGuidance,
    ].filter(Boolean).join("\n");
  } catch (_) {}
  }

  // 19. Parashari Multi-Dasha & Yogini Dasha
  let multiDashaSummary = "";
  if (need("career", "marriage", "progeny_children", "dasha_timing", "spirituality")) {
  try {
    const multiDasha = evaluateMultiDashaSystems(natalEphemeris, evaluationDate);
    const eligibleCond = multiDasha.conditionalEligibilities
      .filter((c) => c.isEligible)
      .map((c) => c.name)
      .join(", ") || "Standard Vimshottari & Yogini active";

    multiDashaSummary = [
      "- **Active Yogini Dasha (36-Year Cycle):** **" + multiDasha.activeYogini.mahadasha.name + " (" + multiDasha.activeYogini.mahadasha.lord + ")** / **" + multiDasha.activeYogini.antardasha.name + " (" + multiDasha.activeYogini.antardasha.lord + ")**",
      "- **Yogini Influence:** " + multiDasha.activeYogini.interpretation,
      "- **Conditional Dasha Eligibility:** " + multiDasha.activeConditionalCount + " Active Systems (" + eligibleCond + ")",
      "- **Multi-Dasha Triangulation:** " + multiDasha.multiDashaTriangulation.triangulationVerdict + " (Concurrence: " + multiDasha.multiDashaTriangulation.concurrenceScorePercent + "%)",
    ].join("\n");
  } catch (_) {}
  }

  // 20. Primordial Parashari BPHS Core (Vols 1 & 2)
  let bphsSummary = "";
  if (isAll) {
  try {
    const bphs = evaluateBphsCore(natalEphemeris);
    const avasthaStr = bphs.sayanadiAvasthas.slice(0, 5)
      .map((a) => a.planetName + ": " + a.avasthaName + " (" + a.sanskritName + " " + a.icon + ")")
      .join(" • ");

    bphsSummary = [
      "- **Special Lagnas (BPHS Ch. 5):** Hora Lagna (HL - Wealth): " + bphs.specialLagnas.horaLagna.signName + " (H#" + bphs.specialLagnas.horaLagna.houseFromLagna + ") • Ghatika Lagna (GL - Power): " + bphs.specialLagnas.ghatikaLagna.signName + " (H#" + bphs.specialLagnas.ghatikaLagna.houseFromLagna + ") • Shree Lagna (SL - Fortune): " + bphs.specialLagnas.shreeLagna.signName + " (H#" + bphs.specialLagnas.shreeLagna.houseFromLagna + ")",
      "- **Sudarshana Chakra (BPHS Ch. 74):** Highest Triple Confluence on House #" + bphs.sudarshanaChakra.highestFortifiedHouse + " (" + bphs.sudarshanaChakra.highestFortifiedHouseTheme + ")",
      "- **12 Sayanadi Planetary Avasthas (BPHS Ch. 45):** " + avasthaStr,
      "- **Ashtakavarga Shodhana & Pinda Sadhana (BPHS Ch. 66-70):** Total Sarvashtakavarga Yoga Pinda = " + bphs.sarvaYogaPinda + " Units",
      "- **Vishnu Avatara Archetype (BPHS Ch. 2):** **" + bphs.leadingAvatara.avataraName + "** (" + bphs.leadingAvatara.planetName + " - " + bphs.leadingAvatara.divineArchetype + ")",
      "- **Master BPHS Synthesis:** " + bphs.masterBphsSynthesis,
    ].join("\n");
  } catch (_) {}
  }

  // 20B. BPHS Karmic Curses (Ch. 83) & Arishta Janma Shantis (Ch. 85-96)
  let bphsKarmicSummary = "";
  if (need("marriage", "progeny_children", "remedies_health", "spirituality")) {
  try {
    const ks = synthesizeBphsKarmicShanti(natalEphemeris);
    const activeCurseList = ks.curses.filter((c) => c.isActive).map((c) => `${c.name} [${c.severity}] (${c.classicalRemedy.sanskritTitle})`);
    const activeShantiList = ks.birthShantis.filter((s) => s.isAfflicted).map((s) => `${s.name} [Ch. ${s.bphsChapter}, ${s.severity}] (${s.classicalVedicShanti.ritualName})`);

    bphsKarmicSummary = [
      `- **Parashari Karmic Destiny Verdict:** ${ks.karmicDestinyVerdict}`,
      `- **Active Pūrva Janma Shāpas (BPHS Ch. 83 - Progeny/Lineage Vetoes):** ${activeCurseList.length > 0 ? activeCurseList.join(" • ") : "None (Spotless Progeny Lineage / Vamsha Vriddhi)"}`,
      `- **Active Inauspicious Birth Afflictions (BPHS Ch. 85-96):** ${activeShantiList.length > 0 ? activeShantiList.join(" • ") : "None (Auspicious Birth Moment)"}`,
      `- **Prescribed Parashari Shānti Protocols:** ${ks.curses.filter((c) => c.isActive).map((c) => `[${c.name}]: ${c.classicalRemedy.prescription} (Mantra: ${c.classicalRemedy.mantra}) (Dāna: ${c.classicalRemedy.danaItems.join(", ")})`).concat(ks.birthShantis.filter((s) => s.isAfflicted).map((s) => `[${s.name}]: ${s.classicalVedicShanti.kalashaWorship} (Japa: ${s.classicalVedicShanti.mantraRecitation})`)).join(" || ") || "Perform regular Nitya Gayatri and Shiva Aradhana."}`
    ].join("\n");
  } catch (_) {}
  }

  // 21. Acharya Varahamihira Brihat Jataka
  let bjSummary = "";
  if (isAll) {
  try {
    const bj = evaluateBrihatJataka(natalEphemeris);
    bjSummary = [
      "- **Karma Jeeva Vocational Sutra (B.J. Ch. 10):** Primary Artha Dispositor: **" + bj.karmaJeeva.navamshaDispositor + "** (D9 Ruler of H10 Lord " + bj.karmaJeeva.tenthLordFromLagna + " in " + bj.karmaJeeva.tenthLordNavamshaSign + ")",
      "- **Classical Wealth Title:** " + bj.karmaJeeva.sanskritTradeTitle,
      "- **Recommended Modern Sectors:** " + bj.karmaJeeva.recommendedIndustries.slice(0, 3).join(", ") + " • High-Yield Roles: " + bj.karmaJeeva.modernCareerAlignments.slice(0, 2).join(", "),
      "- **36 Drekkanas (Decanate Archetypes):** Lagna: " + bj.drekkanas.lagnaDrekkana.archetype + " (" + bj.drekkanas.lagnaDrekkana.icon + ") • Moon: " + bj.drekkanas.moonDrekkana.archetype + " (" + bj.drekkanas.moonDrekkana.icon + ") • Sun: " + bj.drekkanas.sunDrekkana.archetype + " (" + bj.drekkanas.sunDrekkana.icon + ")",
      "- **32 Nabhasa Yogas (B.J. Ch. 12):** **" + bj.nabhasaYoga.activeYogaName + "** (" + bj.nabhasaYoga.sanskritName + " - " + bj.nabhasaYoga.yogaCategory + ") • " + bj.nabhasaYoga.lifelongPhala,
      "- **Master Varahamihira Synthesis:** " + bj.masterVarahamihiraSynthesis,
    ].join("\n");
  } catch (_) {}
  }

  // 22. Acharya Varahamihira Brihat Samhita Suite (Kurma Chakra, Graha Yuddha, Ratna Pariksha)
  let bsSummary = "";
  if (isAll) {
  try {
    const bs = evaluateBrihatSamhita(natalEphemeris);
    const yuddhaStr = bs.grahaYuddhas.length > 0
      ? bs.grahaYuddhas.map((y) => `- ⚔️ **${y.planet1} vs ${y.planet2} (${y.warfareTypeSanskrit}):** Separation ${y.separationDegrees}° • Victor: **${y.victorPlanet}** (${y.victorReason}) -> ${y.natalImpact}`).join("\n")
      : "- No active planetary warfare (Graha Yuddha) in natal chart; peaceful celestial rays.";

    const cautionGemsStr = bs.ratnaPariksha.cautionGems.length > 0
      ? bs.ratnaPariksha.cautionGems.map((g) => `${g.gemstoneName} (${g.planet})`).join(", ")
      : "None";

    bsSummary = [
      "- **Kurma Chakra (B.S. Ch. 14 - 9-Directional Spatial Grid):** Highest Fortification in **" + bs.kurmaChakra.sectors[bs.kurmaChakra.mostFortifiedDirection].sanskritDirection + "** (" + bs.kurmaChakra.sectors[bs.kurmaChakra.mostFortifiedDirection].rulingDeity + ") • Most Afflicted Sector: **" + bs.kurmaChakra.sectors[bs.kurmaChakra.mostAfflictedDirection].sanskritDirection + "** (" + bs.kurmaChakra.sectors[bs.kurmaChakra.mostAfflictedDirection].status + ")",
      "- **Kurma Cosmic Synthesis:** " + bs.kurmaChakra.cosmicSynthesis,
      "- **Graha Yuddha (B.S. Ch. 17 - Planetary Warfare Status):**",
      yuddhaStr,
      "- **Ratna Pariksha (B.S. Ch. 80-83 - 9 Gems Prescription):**",
      "- **Primary Life Gem (Jeeva Ratna):** **" + bs.ratnaPariksha.primaryGem.gemstoneName + " (" + bs.ratnaPariksha.primaryGem.sanskritName + ")** • Metal: " + bs.ratnaPariksha.primaryGem.metal + " • Finger: " + bs.ratnaPariksha.primaryGem.wearingFinger + " • Mantra: " + bs.ratnaPariksha.primaryGem.classicalVedicMantra,
      bs.ratnaPariksha.secondaryGem ? "- **Secondary Fortune Gem (Bhagya Ratna):** **" + bs.ratnaPariksha.secondaryGem.gemstoneName + " (" + bs.ratnaPariksha.secondaryGem.sanskritName + ")** • " + bs.ratnaPariksha.secondaryGem.justification : "",
      "- **Strictly Prohibited Gemstones (Harmful Dusthana Rays):** " + cautionGemsStr,
      "- **Dakargala & Environmental Hydrology (B.S. Ch. 54):** " + bs.environmentalMundane.dakargalaWaterVerdict + " (Subterranean Water Index: " + bs.environmentalMundane.dakargalaGroundWaterIndex + "%)",
      "- **Master Brihat Samhita Synthesis:** " + bs.masterBrihatSamhitaSynthesis,
    ].filter(Boolean).join("\n");
  } catch (_) {}
  }

  // 23. Deva Keralam (Chandra Kala Nadi) 150 Nadi Amshas Suite
  let dkSummary = "";
  if (isAll) {
  try {
    const dk = evaluateDevaKeralam(natalEphemeris, transitEphemeris);
    const triggersStr = dk.activeTransitTriggers.length > 0
      ? dk.activeTransitTriggers.map((t) => `- 🪐 **${t.transitPlanet} Transit over ${t.natalPoint}:** ${t.status} • ${t.karmicEffect} -> **Shanti:** ${t.shantiRemedy}`).join("\n")
      : "- No critical adverse Nadi degree transit crossings active at present.";

    dkSummary = [
      "- **Ascendant (Lagna) Nadi Amsha:** **" + dk.lagnaNadi.name + " (" + dk.lagnaNadi.sanskritName + " — #" + dk.lagnaNadi.index + ")** in " + dk.lagnaNadi.halfBhagaSanskrit + " (" + dk.lagnaNadi.nature + ")",
      "- **Lagna Nadi Deity & Archetype:** Deity: " + dk.lagnaNadi.rulingDeity + " • Archetype: **" + dk.lagnaNadi.archetype + "**",
      "- **Classical Deva Keralam Sutra:** *" + dk.lagnaNadi.classicalSutra + "*",
      "- **Career & Wealth Phala:** " + dk.lagnaNadi.careerAndWealthPhala,
      "- **Karmic Lesson:** " + dk.lagnaNadi.karmicLesson,
      "- **Moon (Chandra) Nadi Amsha:** **" + dk.moonNadi.name + " (" + dk.moonNadi.sanskritName + " — #" + dk.moonNadi.index + ")** in " + dk.moonNadi.halfBhagaSanskrit,
      "- **Sun (Surya) Nadi Amsha:** **" + dk.sunNadi.name + " (" + dk.sunNadi.sanskritName + " — #" + dk.sunNadi.index + ")** in " + dk.sunNadi.halfBhagaSanskrit,
      "- **Deva Keralam Dhana & Raja Yogas:** " + [...dk.dhanaYogas, ...dk.rajaYogas].slice(0, 3).join(" • "),
      "- **Active Nadi Transit Triggers (Gochar over Nadi Points):**",
      triggersStr,
      "- **Master Deva Keralam Synthesis:** " + dk.masterDevaKeralamSynthesis,
    ].join("\n");
  } catch (_) {}
  }

  // 24. Doctrines of Suka Nadi (Maharshi Shukacharya) Suite
  let sukaSummary = "";
  if (isAll) {
  try {
    const suka = calculateSukaNadi(natalEphemeris);
    const topTrine = suka.directionalTrines.sort((a, b) => b.strengthScore - a.strengthScore)[0];
    const pastLifeStr = suka.pastLifeKarma.length > 0
      ? suka.pastLifeKarma.map((k) => `- ☸️ **${k.sanskritTitle} (${k.karmaPattern}):** ${k.manifestationInPresentLife} -> **Suka Parihara:** ${k.classicalSukaParihara}`).join("\n")
      : "- High Deva Punya; auspicious karmic continuity.";

    sukaSummary = [
      "- **Jeeva Karaka (Jupiter — Soul & Life Path):** Situated in " + suka.jeevaKaraka.signName + " (" + suka.jeevaKaraka.degrees + "°) • Archetype: **" + suka.jeevaKaraka.primaryArchetype + "** • Trine Connections: " + (suka.jeevaKaraka.trinePlanets.join(", ") || "None") + " • 2nd Feeder: " + (suka.jeevaKaraka.secondHousePlanets.join(", ") || "None"),
      "- **Jeeva Nadi Synthesis:** " + suka.jeevaKaraka.synthesis,
      "- **Karma Karaka (Saturn — Professional Destiny):** Situated in " + suka.karmaKaraka.signName + " (" + suka.karmaKaraka.degrees + "°) • Archetype: **" + suka.karmaKaraka.primaryArchetype + "** • Connections: " + ([...suka.karmaKaraka.conjoinedPlanets, ...suka.karmaKaraka.trinePlanets, ...suka.karmaKaraka.secondHousePlanets].join(", ") || "Independent") + " • Career Impact: " + suka.karmaKaraka.careerAndDestinyImpact,
      "- **Bhoga Karaka (Venus — Prosperity & Harmony):** " + suka.bhogaKaraka.signName + " • " + suka.bhogaKaraka.primaryArchetype,
      "- **Dominant Directional Trine (1-5-9 Matrix):** **" + topTrine.sanskritName + "** (" + topTrine.direction + ") with " + topTrine.planetsPresent.join(", ") + " • " + topTrine.lifeSignification,
      "- **Past Life Karma Diagnosis & Classical Suka Pariharas:**",
      pastLifeStr,
      "- **Special Suka Nadi Yogas:** " + suka.specialYogas.join(" • "),
      "- **Master Suka Nadi Synthesis:** " + suka.masterSukaSynthesis,
    ].join("\n");
  } catch (_) {}
  }

  // 25. Maharshi Jaimini Upadesha Sutras (Complete 4 Adhyayas) Suite
  let jsSummary = "";
  if (isAll) {
  try {
    const js = evaluateJaiminiSutrasComplete(natalEphemeris);
    const topKLBhavas = js.karakamshaBhavas.filter((b) => [1, 2, 4, 5, 9, 12].includes(b.bhavaNum));
    const klBhavasStr = topKLBhavas.map((b) => `- **House ${b.bhavaNum} from KL (${b.signName}):** Occupants: ${b.planetsPresent.join(", ") || "None"} | Aspects: ${b.aspectingPlanets.join(", ") || "None"} -> ${b.sutraPhala}`).join("\n");

    jsSummary = [
      "- **Atmakaraka (AK):** **" + js.atmakarakaPlanet + "** | **Amatyakaraka (AmK):** **" + js.amatyakarakaPlanet + "**",
      "- **Karakamsha Sign (Navamsha D9 AK):** **" + js.karakamshaSign + "** | **Swamsha:** **" + js.swamshaSign + "**",
      "- **Ishta Devata & Dharma Devata (12th from KL in " + js.ishtaDevata.twelfthSignFromKL + "):**",
      "  - Supreme Tutelary Deity: **" + js.ishtaDevata.ishtaDevataName + "** (Primary Graha: " + js.ishtaDevata.primaryIshtaPlanet + ")",
      "  - Dharma Devata: **" + js.ishtaDevata.dharmaDevataName + "**",
      "  - Sacred Bija/Mantra: `" + js.ishtaDevata.mantraRecommendation + "`",
      "  - Spiritual Path: " + js.ishtaDevata.spiritualPath,
      "- **Key Karakamsha Bhavas (Sage Jaimini Sutras):**",
      klBhavasStr,
      "- **Jaimini Chara Dasha System (" + js.charaDasha.progressionDirection + "):**",
      "  - Active Chara Mahadasha: **" + js.charaDasha.activeMahadasha.signName + "** (" + js.charaDasha.activeMahadasha.durationYears + " Years, " + js.charaDasha.activeMahadasha.startDate + " to " + js.charaDasha.activeMahadasha.endDate + ") — Lord: " + js.charaDasha.activeMahadasha.lord,
      "  - Dasha Significations: " + js.charaDasha.activeMahadasha.keySignifications,
      "- **Jaimini 3-Pair Longevity (Ayurdaya):** **" + js.longevity.compositeLongevity + "** (Rudra: " + js.longevity.rudraGraha + ", Brahma: " + js.longevity.brahmaGraha + ")",
      "- **Upapada Lagna (UL - 12th Arudha in " + js.upapada.upapadaSign + "):** Harmony Score: " + js.upapada.maritalHarmonyScore + "/100 • " + js.upapada.spouseProfile + " • " + js.upapada.maritalLongevityVerdict,
      "- **Jaimini Raja Yogas:** " + js.jaiminiRajaYogas.join(" • "),
      "- **Master Jaimini Synthesis:** " + js.masterJaiminiSynthesis,
    ].join("\n");
  } catch (_) {}
  }

  // 26. Gayatri Jyotish (Savita Solar Resonance & 24 Aksharas) Suite
  let gayatriSummary = "";
  if (isAll) {
  try {
    const gj = evaluateGayatriJyotish(natalEphemeris);
    const koshasStr = gj.koshaDiagnostics.map((k) => `- **${k.sanskritTitle}:** ${k.vitalityScore}% (${k.pranicStatus}) • Guidance: ${k.harmonizationGuidance}`).join("\n");
    const afflictedGayatris = gj.grahaGayatris.filter((g) => g.afflictionScore >= 35);
    const gayatrisStr = afflictedGayatris.length > 0
      ? afflictedGayatris.map((g) => `- 🕉️ **${g.planetName} Gayatri (${g.presidingDevata} — Affliction: ${g.afflictionScore}%):** \`${g.sanskritMantra}\` (${g.recommendedDailyMalas} Malas/day) -> ${g.therapeuticEffect}`).join("\n")
      : "- All 9 Grahas in serene cosmic harmony; standard Rigvedic Gayatri recitation sufficient.";

    gayatriSummary = [
      "- **Personal Gayatri Akshara (Janma Nakshatra Pada):** **" + gj.personalAkshara.syllable + "** (Pada " + gj.personalAkshara.padaNumber + ") • Presiding Deity: **" + gj.personalAkshara.presidingDeity + "** • Rishi: **" + gj.personalAkshara.presidingRishi + "** • Tattwa: " + gj.personalAkshara.tattwa,
      "- **Savita Solar Resonance Score:** **" + gj.savitaSolarResonanceScore + "%** (Solar Core Prana)",
      "- **5 Kosha Spiritual Vitality Diagnostics (पञ्चकोश विश्लेषण):**",
      koshasStr,
      "- **Targeted Graha Gayatri Remedial Mantras:**",
      gayatrisStr,
      "- **Personalized Gayatri Anushthana Prescription:**",
      "  - Recommended Form: **" + gj.anushthanaPlan.recommendedAnushthana + "** (" + gj.anushthanaPlan.targetJapaCount + " Total Japa, " + gj.anushthanaPlan.dailyMalaCount + " Malas/day for " + gj.anushthanaPlan.durationDays + " days)",
      "  - Optimal Timing: " + gj.anushthanaPlan.optimalSandhyaTiming,
      "  - Surya Arghya Ritual: " + gj.anushthanaPlan.suryaArghyaGuidance,
      "  - Savita Dhyana Visualization: " + gj.anushthanaPlan.savitaMeditationVisualization,
      "  - Protective Shield: " + gj.anushthanaPlan.recommendedKavacham,
      "- **Master Gayatri Synthesis:** " + gj.masterGayatriSynthesis,
    ].join("\n");
  } catch (_) {}
  }

  // 27. Acharya Ganesh Kavi Jataka Alankara (1613 CE) Suite
  let alankaraSummary = "";
  if (isAll) {
  try {
    const ja = evaluateJatakaAlankara(natalEphemeris);
    const topHouses = [...ja.bhavaAlankaras].sort((a, b) => b.alankaraScore - a.alankaraScore).slice(0, 4);
    const topHousesStr = topHouses.map((b) => `- **House ${b.bhavaNum} (${b.sanskritTitle.split(" ")[0]}):** ${b.alankaraScore}% (${b.ornamentationGrade}) • Lord: ${b.lordName} in H${b.lordPlacementHouse} • Occupants: ${b.occupants.join(", ") || "None"} -> ${b.classicalPhala}`).join("\n");
    const activeYogas = ja.specialYogas.filter((y) => y.isFormed);
    const yogasStr = activeYogas.length > 0
      ? activeYogas.map((y) => `- 👑 **${y.yogaName}:** ${y.description} -> *${y.classicalShlokaEffect}*`).join("\n")
      : "- Steady baseline planetary ornamentation.";
    const diseaseStr = ja.diseaseDiagnostics.map((d) => `- **${d.diseaseCategory}:** ${d.vulnerabilityLevel} -> Remedy: ${d.classicalRemedy}`).join("\n");

    alankaraSummary = [
      "- **Supreme Ornamented House (उत्तम भाव अलंकार):** House " + ja.strongestBhava.bhavaNum + " (" + ja.strongestBhava.sanskritTitle + ") with " + ja.strongestBhava.alankaraScore + "% (" + ja.strongestBhava.ornamentationGrade + ")",
      "- **Leading House Ornamentation Hierarchy (Ganesh Kavi Shlokas):**",
      topHousesStr,
      "- **Detected Jataka Alankara Special Yogas:**",
      yogasStr,
      "- **Arishta & Disease Diagnostics (रोग एवं अरिष्ट निर्णय):**",
      diseaseStr,
      "- **Stri Jataka & Marital Fortune (दाम्पत्य सौख्य):** Saubhagya Score: " + ja.maritalFortune.saubhagyaScore + "% • Spouse: " + ja.maritalFortune.spouseCharacter + " • " + ja.maritalFortune.maritalProsperityVerdict + " • Remedy: " + ja.maritalFortune.ganeshKaviRemedy,
      "- **Master Jataka Alankara Synthesis:** " + ja.masterAlankaraSynthesis,
    ].join("\n");
  } catch (_) {}
  }

  // 28. Dr. B.V. Raman Jatak Nirnay (Parts 1 & 2 - How to Judge a Horoscope) Suite
  let nirnaySummary = "";
  if (isAll) {
  try {
    const jn = evaluateJatakNirnay(natalEphemeris);
    const topBhavas = [...jn.bhavaJudgements].sort((a, b) => b.compositeRamanScore - a.compositeRamanScore).slice(0, 4);
    const topBhavasStr = topBhavas.map((b) => `- **House ${b.bhavaNum} (${b.sanskritTitle.split(" ")[0]}):** ${b.compositeRamanScore}% (${b.potencyGrade}) • Tripartite: Bhava ${b.bhavaScore}%, Lord ${b.lordScore}% (H${b.lordPlacementHouse}), Karaka ${b.primaryKaraka} ${b.karakaScore}% • Status: ${b.vriddhiNashaStatus} -> ${b.lifePredictions}`).join("\n");
    const vriddhiList = jn.vriddhiNashaSummaries.filter((v) => v.status === "Bhava Vriddhi (Flourishing)");
    const nashaList = jn.vriddhiNashaSummaries.filter((v) => v.status === "Bhava Nasha (Afflicted)");
    const vriddhiStr = vriddhiList.length > 0
      ? vriddhiList.map((v) => `H${v.bhavaNum} (${v.sanskritTitle.split(" ")[0]})`).join(", ")
      : "None";
    const nashaStr = nashaList.length > 0
      ? nashaList.map((n) => `H${n.bhavaNum} (${n.sanskritTitle.split(" ")[0]} -> ${n.astrologicalBasis})`).join("; ")
      : "None (All Bhavas well-fortified)";

    nirnaySummary = [
      "- **Supreme Raman House (अग्रणी भाव निर्णय):** House " + jn.strongestBhava.bhavaNum + " (" + jn.strongestBhava.sanskritTitle + ") with " + jn.strongestBhava.compositeRamanScore + "% (" + jn.strongestBhava.potencyGrade + ")",
      "- **Lowest Scoring House:** House " + jn.weakestBhava.bhavaNum + " (" + jn.weakestBhava.sanskritTitle + ") with " + jn.weakestBhava.compositeRamanScore + "% (" + jn.weakestBhava.potencyGrade + ")",
      "- **Top Tripartite Judged Bhavas (भाव, भावेश, भावकारक):**",
      topBhavasStr,
      "- **Bhava Vriddhi (Flourishing Houses):** " + vriddhiStr,
      "- **Bhava Nasha (Afflicted Houses Requiring Shanti):** " + nashaStr,
      "- **Dr. B.V. Raman Remedial Prescription:** " + jn.weakestBhava.ramanRemedy,
      "- **Master Jatak Nirnay Synthesis:** " + jn.masterNirnaySynthesis,
    ].join("\n");
  } catch (_) {}
  }

  // 29. Vaidyanatha Dikshita Jataka Parijata (Volumes 1-3, 18 Adhyayas) Suite
  let parijataSummary = "";
  if (isAll) {
  try {
    const jp = evaluateJatakaParijata(natalEphemeris);
    const activeYogas = jp.shodashaYogas.filter((y) => y.isFormed);
    const yogasStr = activeYogas.length > 0
      ? activeYogas.map((y) => `- 👑 **${y.yogaName}:** ${y.description} -> *${y.classicalShlokaEffect}*`).join("\n")
      : "- Baseline planetary configuration in the 16 Shodasha Yogas.";
    const topMastery = [...jp.bhavaMastery].sort((a, b) => b.parijataScore - a.parijataScore).slice(0, 4);
    const topMasteryStr = topMastery.map((b) => `- **House ${b.bhavaNum} (${b.sanskritTitle.split(" ")[0]}):** ${b.parijataScore}% (${b.masteryGrade}) • Lord: ${b.lordName} in H${b.lordPlacementHouse} -> ${b.classicalPhala}`).join("\n");

    parijataSummary = [
      "- **Formed Shodasha Parijata Yogas (षोडश पारिजात योगाः):**",
      yogasStr,
      "- **64th Navamsha & 22nd Drekkana (Kharesh Engine):**",
      "  - 64th Navamsha from Moon: **" + jp.khareshAndNavamsha.navamsha64Moon.signName + "** (Lord: " + jp.khareshAndNavamsha.navamsha64Moon.lord + ", Range: " + jp.khareshAndNavamsha.navamsha64Moon.degreeRange + ")",
      "  - 64th Navamsha from Lagna: **" + jp.khareshAndNavamsha.navamsha64Lagna.signName + "** (Lord: " + jp.khareshAndNavamsha.navamsha64Lagna.lord + ")",
      "  - 22nd Drekkana Kharesh Lord: **" + jp.khareshAndNavamsha.drekkana22Kharesh.khareshLord + "** (Governs House 8 vulnerability)",
      "  - Gulika Position: House " + jp.khareshAndNavamsha.gulika.house + " in " + jp.khareshAndNavamsha.gulika.signName + " (" + jp.khareshAndNavamsha.gulika.longitude + "°)",
      "  - Protection: " + jp.khareshAndNavamsha.protectionGuidelines,
      "- **Kalachakra Dasha Deha & Jeeva Diagnostic (" + jp.kalachakraDiagnostics.group + "):**",
      "  - Deha (Body) Sign: **" + jp.kalachakraDiagnostics.dehaRashi + "** (Lord: " + jp.kalachakraDiagnostics.dehaLord + ")",
      "  - Jeeva (Life Force) Sign: **" + jp.kalachakraDiagnostics.jeevaRashi + "** (Lord: " + jp.kalachakraDiagnostics.jeevaLord + ")",
      "  - Diagnostic Status: " + jp.kalachakraDiagnostics.vitalityAlert,
      "- **Leading 12 Bhavas Parijata Mastery Hierarchy:**",
      topMasteryStr,
      "- **Master Jataka Parijata Synthesis:** " + jp.masterParijataSynthesis,
    ].join("\n");
  } catch (_) {}
  }

  // 30. Maharaja Kalyana Varma Saravali (800 CE, 45 Adhyayas) Suite
  let saravaliSummary = "";
  if (isAll) {
  try {
    const sv = evaluateSaravali(natalEphemeris);
    const activeYogas = sv.royalYogas.filter((y) => y.isFormed);
    const yogasStr = activeYogas.length > 0
      ? activeYogas.map((y) => `- 👑 **${y.yogaName}:** ${y.description} -> *${y.classicalShlokaEffect}*`).join("\n")
      : "- Baseline planetary dispositions in Saravali royal combinations.";

    const conjStr = sv.conjunctions.length > 0
      ? sv.conjunctions.map((c) => `- 🪐 **${c.yogaTitle} (House ${c.house}, ${c.signName}):** ${c.planets.join(" + ")} -> ${c.saravaliPhala}`).join("\n")
      : "- No multi-planet conjunctions in natal chart.";

    const topBhavas = [...sv.bhavaPotency].sort((a, b) => b.saravaliScore - a.saravaliScore).slice(0, 4);
    const topBhavasStr = topBhavas.map((b) => `- **House ${b.bhavaNum} (${b.sanskritTitle.split(" ")[0]}):** ${b.saravaliScore}% (${b.royalGrade}) • Lord: ${b.lordName} in H${b.lordPlacementHouse} -> ${b.classicalPhala}`).join("\n");

    saravaliSummary = [
      "- **Active Saravali Sovereign & Dhana Yogas (महाराज एवं वसुमती योगाः):**",
      yogasStr,
      "- **Multi-Graha Conjunction Matrix (Adhyayas 15-21):**",
      conjStr,
      "- **Stri Jataka & Trimsamsha Disposition (Adhyaya 43):**",
      "  - Lagna Trimsamsha Lord: **" + sv.striJataka.trimsamshaLord + "** (" + sv.striJataka.trimsamshaSign + ")",
      "  - Moral Disposition: " + sv.striJataka.trimsamshaNature,
      "  - Visha Kanya Evaluation: " + (sv.striJataka.vishaKanyaDetected ? (sv.striJataka.vishaKanyaBhanga ? "Formed but Neutralized by Kendra Benefics (Visha Kanya Bhanga)" : "Active (Shiva Shanti Required)") : "None Formed"),
      "- **Top 12 Bhavas Saravali Royal Potency Hierarchy:**",
      topBhavasStr,
      "- **Master Saravali Synthesis:** " + sv.masterSaravaliSynthesis,
    ].join("\n");
  } catch (_) {}
  }

  // 31. Acharya Mantreswara Phaladeepika (28 Adhyayas) Suite
  let phaladeepikaSummary = "";
  if (isAll) {
  try {
    const pd = evaluatePhaladeepika(natalEphemeris);
    const activeViparita = pd.viparitaRajaYogas.filter((v) => v.isFormed);
    const viparitaStr = activeViparita.length > 0
      ? activeViparita.map((v) => `- ⚡ **${v.yogaName} (${v.sanskritName}):** ${v.description} -> *${v.classicalShlokaEffect}*`).join("\n")
      : "- Baseline planetary placements in 6th, 8th, 12th houses (no Viparita Raja Yoga).";

    const neechaStr = pd.neechaBhangaYogas.length > 0
      ? pd.neechaBhangaYogas.map((n) => `- 👑 **Neecha Bhanga (${n.debilitatedPlanet} in ${n.debilitatedSign}):** ${n.rajaYogaGrade} -> ${n.classicalPhala} (Conditions: ${n.cancellationConditionsMet.join("; ")})`).join("\n")
      : "- No debilitated planets in natal chart (all Grahas possess natural strength).";

    const avasthasStr = pd.planetaryAvasthas.map((a) => `${a.planetName}: ${a.avasthaName} (${a.potencyPercentage}%)`).join(", ");

    const topBhavas = [...pd.bhavaMastery].sort((a, b) => b.phaladeepikaScore - a.phaladeepikaScore).slice(0, 4);
    const topBhavasStr = topBhavas.map((b) => `- **House ${b.bhavaNum} (${b.sanskritTitle.split(" ")[0]}):** ${b.phaladeepikaScore}% (${b.masteryGrade}) • Lord: ${b.lordName} in H${b.lordPlacementHouse} -> ${b.classicalPhala}`).join("\n");

    phaladeepikaSummary = [
      "- **Mantreswara Viparita Raja Yogas (विपरीत राजयोग - Shloka 63):**",
      viparitaStr,
      "- **5-Fold Neecha Bhanga Raja Yoga Diagnostics (Shlokas 26-30):**",
      neechaStr,
      "- **9 Classical Planetary Avasthas (Adhyaya 3):** " + avasthasStr,
      "- **Top 12 Bhavas Phaladeepika Mastery Hierarchy:**",
      topBhavasStr,
      "- **Master Phaladeepika Synthesis:** " + pd.masterPhaladeepikaSynthesis,
    ].join("\n");
  } catch (_) {}
  }

  // 32. Prasna Marga (32 Adhyayas) & Prasna Arudha Phala Horary Suite
  let prasnaMargaSummary = "";
  if (need("panchang_muhurta")) {
  try {
    const pm = evaluatePrasnaMarga(natalEphemeris);
    const sutrasStr = pm.panchaSutras.map((s) => `- **${s.sutraName} (${s.sanskritName.split(" ")[0]}):** ${s.status} -> ${s.diagnosticVerdict}`).join("\n");
    const topVerdicts = pm.bhavaVerdicts.filter((v) => v.successProbability >= 70).slice(0, 4);
    const topVerdictsStr = topVerdicts.length > 0
      ? topVerdicts.map((v) => `- **${v.queryTopic.split(" (")[0]}:** ${v.verdict} (${v.successProbability}%) • Timeline: ${v.timingWindow}`).join("\n")
      : "- General steady effort required across standard queries.";

    prasnaMargaSummary = [
      "- **Tri-Lagna Horary Trinity (आरूढ़, उदय एवं छत्र लग्न):**",
      `  - Udaya Lagna: **${pm.triLagnas.udayaSign}** • Arudha Lagna: **${pm.triLagnas.arudhaSign}** • Chatra Lagna: **${pm.triLagnas.chatraSign}** (Veedhi: ${pm.triLagnas.veedhiRashi})`,
      `  - Alignment: ${pm.triLagnas.relationship}`,
      "- **Pancha Sutras Diagnostics (पञ्च सूत्र निर्णय - Adhyaya 8):**",
      sutrasStr,
      "- **Ashtamangala & Deva/Abhichara Diagnostics:**",
      `  - Ashtamangala Number: **${pm.ashtamangala.ashtamangalaNumber}** (Sanctity Score: ${pm.ashtamangala.auspiciousScore}%)`,
      `  - Deva Dosha (Ancestral Deity): ${pm.ashtamangala.devaDoshaDetected ? "Affliction Present -> " + pm.ashtamangala.devaDoshaDetails : "Clean (Daiva Kripa Active)"}`,
      `  - Abhichara / Shatru Dosha: ${pm.ashtamangala.abhicharaDetected ? "Warning -> " + pm.ashtamangala.abhicharaDetails : "Zero Malice / Aura Protected"}`,
      `  - Deepa Lakshana (Flame): ${pm.ashtamangala.deepaLakshana}`,
      `  - Prescribed Kerala Parihara: ${pm.ashtamangala.keralaParihara}`,
      "- **High-Probability Favorable Query Domains:**",
      topVerdictsStr,
      "- **Master Horary Verdict:** " + pm.masterPrasnaVerdict,
    ].join("\n");
  } catch (_) {}
  }

  // 33. Acharya Sadananda Samhita Skandha (Mundane & Astrometeorology)
  let samhitaSummary = "";
  if (isAll) {
  try {
    const ss = evaluateSamhitaSkandha(natalEphemeris);
    const commoditiesStr = ss.arghaCommodities.map((c) => `- **${c.commodityName}:** ${c.trend} -> ${c.classicalArghaReasoning}`).join("\n");
    const seismicStr = ss.seismicMandalas.map((m) => `- **${m.mandalaName}:** ${m.riskLevel} (${m.geographicVulnerability})`).join("\n");

    samhitaSummary = [
      "- **Planetary Cabinet of the Year (संवत्सराधिपति एवं मन्त्रीमण्डल):**",
      `  - King of the Year (Raja): **${ss.planetaryCabinet.kingPlanet}** -> ${ss.planetaryCabinet.kingEffect}`,
      `  - Prime Minister (Mantri): **${ss.planetaryCabinet.ministerPlanet}** -> ${ss.planetaryCabinet.ministerEffect}`,
      `  - Commander (Senadhipati): **${ss.planetaryCabinet.commanderPlanet}** • Lord of Agriculture (Sasyesha): **${ss.planetaryCabinet.sasyeshaPlanet}**`,
      "- **Astrometeorology & Varsha Monsoon Index (मेघ गर्भाधान एवं वर्षा):**",
      `  - Rainfall Score: **${ss.varshaAstrology.rainfallScore}%** (${ss.varshaAstrology.precipitationGrade})`,
      `  - Cloud Gestation (Megha Garbha): ${ss.varshaAstrology.meghaGarbhaStatus}`,
      `  - Solar Ingress Outlook: ${ss.varshaAstrology.rohiniIngressEffect} • ${ss.varshaAstrology.ardraIngressEffect}`,
      "- **4 Earthly Seismic & Wind Mandalas (भूकमक एवं उत्पात):**",
      seismicStr,
      "- **Argha Krama Commodity Market Trends (धातु एवं धान्य भाव):**",
      commoditiesStr,
      "- **Master Samhita Synthesis:** " + ss.masterSamhitaSynthesis,
    ].join("\n");
  } catch (_) {}
  }

  // 34. Acharya Ramadayalu Sanketanidhi (9 Sanketas) Suite
  let sanketanidhiSummary = "";
  if (isAll) {
  try {
    const sn = evaluateSanketanidhi(natalEphemeris);
    const topVridhiBhavas = sn.bhavaVitality.filter((b) => b.vridhiScore >= 70).slice(0, 4);
    const vridhiStr = topVridhiBhavas.map((b) => `- **${b.sanskritTitle.split(" (")[0]}:** ${b.status} (${b.vridhiScore}%) • Anatomical Zone: ${b.anatomicalZone.split(" (")[0]}`).join("\n");
    const activeShields = sn.arishtaBhangaShields.filter((s) => s.isActive);
    const shieldsStr = activeShields.length > 0
      ? activeShields.map((s) => `- **${s.shieldName} (${s.sanskritName.split(" ")[0]}):** ${s.protectiveEffect}`).join("\n")
      : "- General steady planetary resilience active.";

    sanketanidhiSummary = [
      "- **12 Bhavas Vridhi vs Nashana Potency (भाव वृद्धि एवं भाव नाशन - Sanketas 1-3):**",
      vridhiStr,
      "- **Ayurvedic Medical Tridosha Diagnostics (रोग निदान एवं त्रिदोष - Sanketa 8):**",
      `  - Constitution: **${sn.medicalDiagnostics.dominantDosha}** (Vata: ${sn.medicalDiagnostics.vataPercentage}%, Pitta: ${sn.medicalDiagnostics.pittaPercentage}%, Kapha: ${sn.medicalDiagnostics.kaphaPercentage}%)`,
      `  - Vulnerable Biological Systems: ${sn.medicalDiagnostics.vulnerableOrgans.join(", ")}`,
      `  - Prescribed Ayurvedic Lifestyle & Diet: ${sn.medicalDiagnostics.ayurvedicParihara}`,
      "- **Ayurdaya & Maraka Longevity Diagnostics (आयुर्दाय एवं मारक विचार - Sanketa 6):**",
      `  - Longevity Tier: **${sn.ayurdayaLongevity.longevityTier}** (Vitality Index: ${sn.ayurdayaLongevity.vitalityIndex}%)`,
      `  - Analysis: ${sn.ayurdayaLongevity.longevityAnalysis}`,
      "- **Arishta Bhanga Neutralization Shields (अरिष्ट भङ्ग कवच - Sanketa 9):**",
      shieldsStr,
      "- **Master Sanketanidhi Synthesis:** " + sn.masterSanketanidhiSynthesis,
    ].join("\n");
  } catch (_) {}
  }

  // 35. Acharya Venkatesha Sharma Sarvartha Chintamani (13 Adhyayas)
  let chintamaniSummary = "";
  if (need("career")) {
  try {
    const sc = evaluateSarvarthaChintamani(natalEphemeris);
    const topBhavas = sc.bhavaPredictions.filter((b) => b.chintamaniScore >= 70).slice(0, 4);
    const bhavasStr = topBhavas.map((b) => `- **${b.sanskritTitle.split(" (")[0]}:** ${b.fulfillmentGrade} (${b.chintamaniScore}%) -> ${b.primaryPrediction}`).join("\n");
    const activeYogas = sc.specialYogas.filter((y) => y.isFormed);
    const yogasStr = activeYogas.length > 0
      ? activeYogas.map((y) => `- **${y.yogaName} (${y.sanskritName.split(" ")[0]}):** ${y.classicalEffect}`).join("\n")
      : "- General Kendra/Trikona standard potency.";
    const activeAges = sc.bhagyodayaAges.filter((a) => a.isActive).slice(0, 4);
    const agesStr = activeAges.map((a) => `- **Age ${a.ageYear} (${a.triggerPlanet.split(" ")[0]}):** ${a.fortuneManifestation}`).join("\n");

    chintamaniSummary = [
      "- **12 Bhavas Wish-Fulfilling Potency (द्वादश भाव सर्वार्थ निर्णय - Adhyayas 1-12):**",
      bhavasStr,
      "- **Special Classical Yogas of Sarvartha Chintamani (विशिष्ट राजयोग):**",
      yogasStr,
      "- **Bhagyodaya Fortune Rise Age Milestones (भाग्योदय वर्ष - Adhyaya 9):**",
      agesStr,
      "- **Master Sarvartha Chintamani Synthesis:** " + sc.masterChintamaniSynthesis,
    ].join("\n");
  } catch (_) {}
  }

  // 36. Classical Stri Jataka (Female Horoscopy & Trimsamsha)
  let striJatakaSummary = "";
  if (need("marriage")) {
  try {
    const sj = evaluateStriJataka(natalEphemeris);
    striJatakaSummary = [
      `- **Lagna & Moon Disposition (युग्म/अयुग्म):** ${sj.disposition.ascendantSignType} | ${sj.disposition.moonSignType} -> ${sj.disposition.summary}`,
      "- **Trimsamsha D-30 Archetypes (त्रिंशांश विचार):**",
      `  - ${sj.trimsamshaAnalysis.moralDisposition}`,
      `  - ${sj.trimsamshaAnalysis.spiritualInclination}`,
      "- **Mangalya & Soubhagya Sthana (7th, 8th & 9th Bhavas):**",
      `  - Mangalya Score: **${sj.mangalyaSoubhagya.mangalyaScore}%** (${sj.mangalyaSoubhagya.maritalBlissGrade}) • Soubhagya Score: **${sj.mangalyaSoubhagya.soubhagyaScore}%**`,
      `  - Marital Outlook: ${sj.mangalyaSoubhagya.partnerLongevityOutlook}`,
      "- **Visha Kanya & Arishta Bhanga Shield:** " + sj.vishaKanya.cancellationFactor,
      "- **Master Stri Jataka Synthesis:** " + sj.masterStriJatakaSynthesis,
    ].join("\n");
  } catch (_) {}
  }

  // 37. Maharshi Satyacharya Satya Jataka (Dhruva Nadi)
  let satyaJatakaSummary = "";
  if (isAll) {
  try {
    const satya = evaluateSatyaJataka(natalEphemeris);
    const starLordsStr = satya.planetaryStarLords.slice(0, 4).map((s) => `- **${s.planetName} in ${s.nakshatraName} (${s.starLord}):** Manifests House(s) ${s.manifestedBhavas.join(", ")}`).join("\n");
    const subhaLords = satya.functionalDignities.filter((f) => f.dignityType.includes("Subha")).map((f) => `${f.planetName} (${f.role})`).join(", ");
    const favTaras = satya.janmaTaraMatrix.filter((t) => t.isFavorable).slice(0, 4).map((t) => `${t.planetName} in ${t.taraName.split(" (")[0]}`).join(", ");

    satyaJatakaSummary = [
      "- **Satyacharya's Starlord Principle (नक्षत्र स्वामी सिद्धान्त - Dispositor Deliverers):**",
      starLordsStr,
      "- **Functional Dignities of Satyacharya:**",
      `  - Auspicious Trikonadhipatis (1, 5, 9): **${subhaLords || "Balanced"}**`,
      "- **9 Janma Tara Matrix (नवतारा चक्र):**",
      `  - Key Auspicious Taras Active: **${favTaras}**`,
      "- **Master Satya Jataka Synthesis:** " + satya.masterSatyaJatakaSynthesis,
    ].join("\n");
  } catch (_) {}
  }

  // 38. Sugam Jyotish (Practical Predictive Manual & Everyday Remedies)
  let sugamJyotishSummary = "";
  if (need("remedies_health")) {
  try {
    const sj = evaluateSugamJyotish(natalEphemeris);
    const topBhavas = sj.bhavaDiagnostics.filter((b) => b.practicalScore >= 70).slice(0, 4);
    const bhavasStr = topBhavas.map((b) => `- **${b.sanskritTitle.split(" (")[0]}:** ${b.practicalGrade} (${b.practicalScore}%) -> ${b.practicalOutcome}`).join("\n");
    const yuvaPlanets = sj.baladiAvasthas.filter((a) => a.avasthaName.includes("Yuva")).map((a) => `${a.planetName} (${a.avasthaName})`).join(", ");
    const lagnaKartari = sj.kartariAnalysis[0]?.effectSummary || "Open neutral flanking.";
    const remediesStr = sj.practicalRemedies.slice(0, 3).map((r) => `- **${r.grahaName}:** ${r.easyRemedy} • *Mantra:* ${r.mantra}`).join("\n");

    sugamJyotishSummary = [
      "- **12 Bhavas Practical Diagnostics (द्वादश भाव व्यावहारिक फल):**",
      bhavasStr,
      "- **Baladi Avastha Potency Capacity (ग्रह अवस्था):**",
      `  - Peak 100% Fruition Grahas (Yuva): **${yuvaPlanets || "All Active"}**`,
      "- **Kartari Flanking Status (कर्तरी विचार):**",
      `  - ${lagnaKartari}`,
      "- **Sugam Everyday Accessible Remedies (दैनिक सरल उपाय):**",
      remediesStr,
      "- **Master Sugam Jyotish Synthesis:** " + sj.masterSugamSynthesis,
    ].join("\n");
  } catch (_) {}
  }

  // 39. Uttara Kalamrita (Mahakavi Kalidasa - VRY, Shukra-Shani Paradox & Karakatva)
  let uttaraKalamritaSummary = "";
  if (isAll) {
  try {
    const uk = evaluateUttaraKalamrita(natalEphemeris);
    const activeVrys = uk.viparitaRajaYogas.filter((v) => v.isActive).map((v) => `- **${v.yogaName}:** ${v.potency} (${v.dusthanaLord} in H${v.placedHouse}) -> ${v.effects}`).join("\n");
    const retroGrahas = uk.vakraPotencies.filter((v) => v.isRetrograde).map((v) => `${v.planetName} (Uchcha-Sama)`).join(", ");
    const rahuDispositor = uk.nodeMechanics.find((n) => n.nodeName === "Rahu")?.fruitionPattern || "";

    uttaraKalamritaSummary = [
      "- **Viparita Raja Yogas (विपरीत राजयोग - Harsha, Sarala, Vimala):**",
      activeVrys || "  - No pure Dusthana Lord Viparita Raja Yogas active.",
      "- **Shukra-Shani Mutual Dasha Paradox (शनि-शुक्र परस्पर दशा नियम):**",
      `  - Paradox Classification: **${uk.shukraShaniParadox.paradoxType}**`,
      `  - Fruition Mechanism: ${uk.shukraShaniParadox.mutualDashaEffect}`,
      "- **Rahu & Ketu Shadow Dispositor & Yogakaraka Engine:**",
      `  - ${rahuDispositor}`,
      "- **Vakra Graha Exaltation-Equivalence Potency (वक्र ग्रह बल):**",
      `  - Retrograde Potent Grahas: **${retroGrahas || "None (All Direct)"}**`,
      "- **Master Uttara Kalamrita Synthesis:** " + uk.masterUttaraKalamritaSynthesis,
    ].join("\n");
  } catch (_) {}
  }

  // 40. Vedic Astrology and Predictions (Multi-Tier Event Forecasting & Milestones)
  let vedicPredictionsSummary = "";
  if (need("btr_verification")) {
  try {
    const vp = evaluateVedicPredictions(natalEphemeris);
    const topMilestones = vp.milestonePredictions.slice(0, 3).map((m) => `- **${m.title} (${m.sanskritTitle}):** ${m.probabilityTier} (${m.probabilityScore}%) • *Horizon:* ${m.timeHorizon} -> ${m.predictiveVerdict}`).join("\n");
    const horizonsStr = `Immediate: ${vp.activeTimeHorizons.immediateCount} | Near-Term: ${vp.activeTimeHorizons.nearTermCount} | Long-Term: ${vp.activeTimeHorizons.longTermCount}`;

    vedicPredictionsSummary = [
      "- **6 Life Milestones Probability Forecaster (त्रिसूत्रीय फल सम्भावना):**",
      topMilestones,
      "- **Predictive Potency & Timing Horizons:**",
      `  - Overall Potency: **${vp.overallPredictivePotency}%** | Event Horizons: **${horizonsStr}**`,
      "- **Master Vedic Predictions Synthesis:** " + vp.masterPredictionsSynthesis,
    ].join("\n");
  } catch (_) {}
  }

  // 41. Jataka Chandrika (Laghu Parashari - Prof. B. Suryanarain Rao)
  let jatakaChandrikaSummary = "";
  if (isAll) {
  try {
    const jc = evaluateJatakaChandrika(natalEphemeris);
    const rolesStr = jc.grahaRoles.map((r) => `- **${r.grahaName}:** ${r.functionalNature} (H${r.housesOwned.join(",")}) -> ${r.classicalReasoning}`).join("\n");
    const ryStr = jc.sambandhas.filter((s) => s.isRajaYoga).map((s) => `- **${s.planetA}-${s.planetB} (${s.sambandhaType.split(" (")[0]}):** ${s.fruitionDescription}`).join("\n");

    jatakaChandrikaSummary = [
      `- **Ascendant Functional Disposition (${jc.ascendantSign} Lagna):**`,
      `  - Premier Yogakaraka: **${jc.yogakarakas.join(", ") || "None"}** | Benefics: **${jc.benefics.join(", ") || "None"}**`,
      `  - Trishadaya Malefics: **${jc.malefics.join(", ")}** | Marakas: **${jc.marakas.join(", ")}**`,
      `  - Kendradhipati Dosha: **${jc.kendradhipatiDoshaGrahas.join(", ") || "None"}**`,
      "- **Planetary Roles & Classical Reasoning:**",
      rolesStr,
      "- **4-Fold Sambandha Raja Yogas:**",
      ryStr || "  - No classical Kendra-Trikona Sambandha Raja Yogas active.",
      "- **Master Jataka Chandrika Synthesis:** " + jc.masterChandrikaSynthesis,
    ].join("\n");
  } catch (_) {}
  }

  // 42. Chappanna Prasna Sastra (56 Questions Horary Oracle - Prof. B. Suryanarain Rao)
  let chappannaPrasnaSummary = "";
  if (isAll) {
  try {
    const cp = evaluateChappannaPrasna(natalEphemeris, 1);
    const sampleQueries = [1, 8, 15, 22, 29, 36, 43, 50].map((id) => {
      const q = cp.allQuestions.find((item) => item.id === id);
      return q ? `- **[Q${q.id} - ${q.category}] ${q.questionTitle}:** ${q.outcomeStatus} (${q.successProbability}%) • *Timing:* ${q.timingOfFruition}` : "";
    }).filter(Boolean).join("\n");

    chappannaPrasnaSummary = [
      `- **Prasna Lagna & Moon Disposition:** Lagna **${cp.lagnaSign}** (${cp.lagnaLord}), Moon in **${cp.moonSign}** (${cp.moonLord})`,
      "- **Sample Representative Horary Judgements (from 56 Archetypes):**",
      sampleQueries,
      "- **Master Chappanna Prasna Synthesis:** " + cp.masterPrasnaSynthesis,
    ].join("\n");
  } catch (_) {}
  }

  // 43. Maharshi Bhrigu Samhita (Karmic Debts, Past Life Sins & Pariharas)
  let bhriguSamhitaSummary = "";
  if (isAll) {
  try {
    const bs = evaluateBhriguSamhita(natalEphemeris);
    const debtsStr = bs.karmicDebts.map(
      (d) => `  - **${d.debtName}:** Status: **${d.severity}** (Afflicting: ${d.afflictingPlanets.join(", ") || "None"})\n    - *Karmic Root:* ${d.karmicReason}\n    - *Manifestation:* ${d.symptomsInCurrentLife}\n    - *Bhrigu Parihara:* ${d.bhriguSamhitaRemedy}`
    ).join("\n");

    bhriguSamhitaSummary = [
      `- **Dominant Past-Life Karmic Theme:** ${bs.dominantPastLifeTheme}`,
      "- **6 Past-Life Karmic Debts (Purva Janma Rinas) & Specific Scriptural Remedies:**",
      debtsStr,
      "- **Master Bhrigu Samhita Synthesis:** " + bs.masterSamhitaSynthesis,
    ].join("\n");
  } catch (_) {}
  }

  // 44. Sri Ramanujacharya Bhavartha Ratnakara (Dr. B.V. Raman)
  let bhavarthaRatnakaraSummary = "";
  if (isAll) {
  try {
    const br = evaluateBhavarthaRatnakara(natalEphemeris);
    const activeYogasStr = [...br.activeYogas, ...br.dhanaYogas, ...br.dashaExceptions]
      .map((y) => `  - **${y.yogaName}** (Adhyaya ${y.adhyayaNumber}, ${y.fruitionStrength}): ${y.classicalSlokaSummary} -> ${y.drBvRamanCommentary}`)
      .join("\n");

    bhavarthaRatnakaraSummary = [
      `- **Ascendant Disposition (${br.ascendantSign} Lagna):** Premier Yogakaraka: **${br.premierRatnakaraYogakaraka}**`,
      "- **Active Bhavartha Ratnakara Yogas & Dasha Exceptions:**",
      activeYogasStr || "  - Standard Parashari principles apply.",
      "- **Master Ratnakara Synthesis:** " + br.masterRatnakaraSynthesis,
    ].join("\n");
  } catch (_) {}
  }

  // 47. Jaimini Master Suite (Iranganti Rangacharya & Arudha Exceptions)
  let jaiminiRangacharyaSummary = "";
  if (isAll) {
  try {
    const jr = evaluateJaiminiRangacharya(natalEphemeris);
    const padasStr = jr.varnadaPadas.slice(0, 6).map((p) => `  - **${p.name}:** Sign: ${p.signName} (${p.vitalityImpact})`).join("\n");
    const arudhaExcStr = jr.arudhaPadasWithExceptions.filter((a) => a.isExceptionApplied).map((a) => `  - **${a.code} (${a.houseName}):** Sign: ${a.signName} -> *${a.exceptionRuleNote}*`).join("\n");

    jaiminiRangacharyaSummary = [
      `- **Varnada Lagna (VL):** ${jr.varnadaLagnaSign} (Determining societal status, endurance & bodily vitality)`,
      `- **Brahma, Rudra & Maheshwara:** ${jr.brahmaRudra.longevityAssessment}`,
      "- **Key Varnada Padas (V1 to V6):**",
      padasStr,
      "- **Arudha Pada Exception Adjustments (BPHS & Jaimini Canon):**",
      arudhaExcStr || "  - Standard 12 Arudha projections apply.",
      "- **Active Arudha Raja & Dhana Yogas:** " + (jr.arudhaRajaYogas.join(" | ") || "None active in standard alignment."),
      "- **Master Jaimini Synthesis:** " + jr.masterRangacharyaSynthesis,
    ].join("\n");
  } catch (_) {}
  }

  // 48. Crux of Vedic Astrology (Pt. Sanjay Rath) & Parashari Conditional Dashas
  let cruxOfAstrologySummary = "";
  if (isAll) {
  try {
    const ca = evaluateCruxOfAstrology(natalEphemeris);
    const condDashaStr = ca.conditionalDashas.map((cd) => `  - **${cd.dashaName}:** ${cd.isEligible ? "✅ ACTIVE" : "❌ INACTIVE"} (${cd.eligibilityReason})`).join("\n");

    cruxOfAstrologySummary = [
      `- **Active Narayana Dasha Sign:** ${ca.activeNarayanaSign} (Direct Rashi Dasha of BPHS & Pt. Sanjay Rath)`,
      "- **Parashari Conditional Nakshatra Dashas Eligibility:**",
      condDashaStr,
      "- **Tithi Pravesha Annual Chart Principles:** " + ca.tithiPraveshaOverview,
      "- **Master Crux Synthesis:** " + ca.masterCruxSynthesis,
    ].join("\n");
  } catch (_) {}
  }

  // 49. Kalamsa & Cuspal Interlinks Theory (KCIL — S.P. Khullar)
  let cuspalInterlinksSummary = "";
  if (isAll) {
  try {
    const kcil = evaluateCuspalInterlinks(natalEphemeris);
    const cuspsStr = kcil.cuspalData.slice(0, 6).map((c) => `  - **Cusp ${c.cuspNum} (${c.signName}):** RL: ${c.signLord} | NL: ${c.starLord} | SL: ${c.subLord} | SSL: **${c.subSubLord}** (PS: ${c.positionalStatus ? "Yes" : "No"}) -> *Links: [${c.linkedHouses.join(", ")}]*`).join("\n");
    const promisesStr = kcil.domainPromises.map((dp) => `  - **${dp.domain}:** ${dp.promiseVerdict} (${dp.kcilAnalysis})`).join("\n");

    cuspalInterlinksSummary = [
      `- **Lagna SSL (Kalamsa):** ${kcil.btrDiagnostic.lagnaSsl} (BTR Status: ${kcil.btrDiagnostic.isBtrAligned ? "Aligned" : "Fine-tune"})`,
      "- **Core Cuspal Hierarchy (C1 to C6):**",
      cuspsStr,
      "- **KCIL Life Domain Promises:**",
      promisesStr,
      "- **Master KCIL Synthesis:** " + kcil.masterKcilSynthesis,
    ].join("\n");
  } catch (_) {}
  }

  // 51. Meena Nadi (Jeeva & Sareera Stellar Theory)
  let meenaNadiSummary = "";
  if (isAll) {
  try {
    const mn = evaluateMeenaNadi(natalEphemeris);
    const planetsStr = Object.values(mn.planets).slice(0, 7).map((p) => `  - **${p.planetName}:** Jeeva: ${p.jeevaPlanet} (H${p.jeevaHouse}) | Sareera: ${p.sareeraPlanet} (H${p.sareeraHouse}) -> **${p.vitalityGrade}** (${p.fruitOutcome})`).join("\n");
    const domainsStr = mn.domainPromises.map((d) => `  - **${d.domain}:** ${d.promiseGrade} (${d.nadiGuidance})`).join("\n");
    meenaNadiSummary = [
      "- **Planetary Jeeva-Sareera Status:**",
      planetsStr,
      "- **6 Life Domain Promises:**",
      domainsStr,
      "- **Master Meena Synthesis:** " + mn.masterMeenaSynthesis,
    ].join("\n");
  } catch (_) {}
  }

  // 52. Mahadeva's Jataka Tattvam (5 Sutra Vivekas)
  let jatakaTattvamSummary = "";
  if (isAll) {
  try {
    const jt = evaluateJatakaTattvam(natalEphemeris);
    const activeSutrasStr = jt.activeSutras.filter((s) => s.isActivated).slice(0, 5).map((s) => `  - **${s.id} (${s.viveka}):** *"${s.sanskritSutra}"* -> ${s.englishTranslation}`).join("\n");
    const bhavaScoresStr = jt.bhavaScores.slice(0, 6).map((b) => `H${b.bhavaNumber} (${b.bhavaName}): ${b.compositeHealth}%`).join(", ");
    jatakaTattvamSummary = [
      "- **Bhava Composite Health Index:** " + bhavaScoresStr,
      "- **Activated Classical Sutras:**",
      activeSutrasStr,
      "- **Prakirna Raja/Dhana Yogas:** " + (jt.prakirnaRajaYogas.join(" | ") || "Standard"),
      "- **Master Jataka Tattvam Synthesis:** " + jt.masterJatakaTattvamSynthesis,
    ].join("\n");
  } catch (_) {}
  }

  // 53. D-12 Padma Chakra & Dwadasamsa Nadi
  let padmaChakraSummary = "";
  if (isAll) {
  try {
    const pc = evaluatePadmaChakra(natalEphemeris);
    const petalsStr = pc.petals.slice(0, 6).map((p) => `  - **Petal ${p.petalNumber} (${p.solarAditya}):** ${p.ancestralKarmicType} (${p.lifeBlessing})`).join("\n");
    padmaChakraSummary = [
      `- **Ancestral Grace Index:** **${pc.ancestralBlessingScore}%**`,
      `- **Ascendant Lotus Anchor:** ${pc.lagnaPetalAditya}`,
      `- **Paternal Lineage (Sun D12):** ${pc.sunFatherLineagePetal} | **Maternal Lineage (Moon D12):** ${pc.moonMotherLineagePetal}`,
      "- **Key Petals & Lineage Blessings:**",
      petalsStr,
      "- **Master Padma Chakra Synthesis:** " + pc.masterPadmaChakraSynthesis,
    ].join("\n");
  } catch (_) {}
  }

  // 54. D-60 Shashtiamsha 60 Deities & Bhrigu Chakra Paddhati (BCP)
  let shashtiamshaBcpSummary = "";
  if (need("remedies_health", "spirituality")) {
  try {
    const d60 = evaluateShashtiamsha(natalEphemeris);
    const nativeAge = Math.max(1, evaluationDate.getFullYear() - birthDate.getFullYear());
    const bcp = evaluateBcpWheel(natalEphemeris, nativeAge);
    const planetsD60Str = Object.values(d60.planets).slice(0, 7).map((p) => `  - **${p.planetName}:** D60 ${p.d60SignName} (${p.d60Degree}°) • #${p.shashtiamshaNumber} **${p.deityName}** [${p.deityCategory}] -> ${p.sanchitaKarmaSignification}`).join("\n");
    const ghoraWarnings = d60.ghoraDeityRemedialWarnings.length > 0 ? d60.ghoraDeityRemedialWarnings.map((w) => `  - ⚠️ ${w}`).join("\n") : "  - No severe Ghora Shashtiamsha afflictions.";

    shashtiamshaBcpSummary = [
      `- **D-60 Sanchita Karma Score:** **${d60.sanchitaKarmaScore}%** (${d60.dominantKarmicOrientation})`,
      `- **Ascendant (Lagna) D-60 Anchor:** #${d60.lagnaResult.shashtiamshaNumber} **${d60.lagnaResult.deityName}** [${d60.lagnaResult.deityCategory}] -> *${d60.lagnaResult.sanchitaKarmaSignification}*`,
      "- **Key Planets Shashtiamsha Deities & Past-Life Root:**",
      planetsD60Str,
      "- **Ghora Deity Remedial Directives:**",
      ghoraWarnings,
      `- **Bhrigu Chakra Paddhati (BCP) Age ${nativeAge} Activation:** **House ${bcp.currentActiveCycle.activeHouseNum} (${bcp.currentActiveCycle.houseSignName})** [${bcp.currentActiveCycle.activationGrade}] -> *${bcp.currentActiveCycle.primaryKarmicTrigger}*`,
      "- **Master D60 & BCP Synthesis:** " + d60.masterShashtiamshaSynthesis + " " + bcp.masterBcpSynthesis,
    ].join("\n");
  } catch (_) {}
  }

  // 55. Maharshi Patanjali Yoga Sutras & Astrological Chakra Sadhana
  let patanjaliYogaSummary = "";
  if (need("remedies_health", "spirituality")) {
  try {
    const py = evaluatePatanjaliYoga(natalEphemeris);
    const chakrasStr = py.chakras.map((c) => `  - **${c.chakraNumber}. ${c.sanskritName} (${c.englishName}):** ${c.balanceScore}% (${c.status.split(" ")[0]}) | Grahas: ${c.rulingGrahas.join(", ")} | Asana: ${c.recommendedAsana} | Pranayama: ${c.recommendedPranayama} | Bija: ${c.bijaMantra}`).join("\n");
    const limbsStr = py.ashtangaLimbs.slice(0, 4).map((l) => `  - **Limb ${l.limbNumber} (${l.limbName.split(" ")[0]}):** ${l.planetaryAlignment} -> ${l.dailyPracticeProtocol}`).join("\n");

    patanjaliYogaSummary = [
      `- **Overall Chakra Harmony Index:** **${py.overallChakraHarmonyScore}%**`,
      `- **Chitta Vritti Mental Orientation:** **${py.chittaVrittiState}**`,
      `- **Kaivalya Spiritual Readiness:** ${py.kaivalyaLiberationReadiness}`,
      "- **7 Chakra-Graha Energetic Matrix:**",
      chakrasStr,
      "- **Core Ashtanga Sadhana Directives:**",
      limbsStr,
      "- **Master Patanjali Synthesis:** " + py.masterPatanjaliSynthesis,
    ].join("\n");
  } catch (_) {}
  }

  // 56. Classical Kota Chakra & Dasha-Lord Transit Defense
  let kotaChakraSummary = "";
  if (need("remedies_health")) {
  try {
    const kc = evaluateKotaChakra(natalEphemeris);
    const dlt = evaluateDashaLordTransit(natalEphemeris);
    const occupiedSegments = kc.segments.filter((s) => s.occupyingPlanets.length > 0).map((s) => `  - **${s.zone.split(" ")[0]} (${s.nakshatraName} #${s.nakshatraNumber28}):** ${s.occupyingPlanets.join(", ")} [${s.segmentVulnerabilityGrade}]`).join("\n");
    const mdTransitsStr = dlt.transitsFromMahaDasha.map((t) => `${t.planetName} in H${t.houseFromDasha}`).join(" | ");

    kotaChakraSummary = [
      `- **Fort Defense Integrity:** **${kc.fortDefenseScore}%** (${kc.isKotaBhangaActive ? "⚠️ Active Kota Bhanga / Siege Alert" : "🛡️ Impregnable Fortification"})`,
      `- **Kota Swami (Lord of Fort):** ${kc.kotaSwamiPlanet} in ${kc.kotaSwamiZone.split(" ")[0]}`,
      `- **Kota Pala (Guardian of Gates):** ${kc.kotaPalaPlanet} in ${kc.kotaPalaZone.split(" ")[0]}`,
      "- **Planetary Deployment Across 4 Concentric Zones:**",
      occupiedSegments || "  - No major planetary clustering.",
      "- **Dasha-Lord Transit Alignment:** " + mdTransitsStr,
      "- **Master Kota Synthesis:** " + kc.masterKotaSynthesis + " " + dlt.masterDashaTransitSynthesis,
    ].join("\n");
  } catch (_) {}
  }

  // 57. Dr. B.V. Raman 300 Important Combinations, Lal Kitab & Narayana Kavacham
  let raman300Summary = "";
  if (need("remedies_health")) {
  try {
    const r300 = evaluateRaman300Combinations(natalEphemeris);
    const lk = evaluateLalKitabTeva(natalEphemeris);
    const nk = evaluateNarayanaKavacham(natalEphemeris);
    const yogasStr = r300.activeYogas.slice(0, 5).map((y) => `  - **Yoga #${y.combinationNumber} (${y.yogaName} - ${y.sanskritTitle}):** [${y.category}] -> ${y.lifeFruition}`).join("\n");
    const lkRemediesStr = lk.targetedLalKitabRemedies.slice(0, 2).join(" | ");

    raman300Summary = [
      `- **Active Classical Combinations Count:** **${r300.totalActiveCount} Yogas** (Premier: **${r300.premierYoga.yogaName}**)`,
      `- **Raja Yoga Index:** **${r300.rajaYogaScore}%** | **Dhana Yoga Index:** **${r300.dhanaYogaScore}%**`,
      `- **Lal Kitab Chart Archetype:** **${lk.tevaType}** (${lk.tevaSignification})`,
      "- **Key Activated Classical Combinations:**",
      yogasStr,
      "- **Lal Kitab Targeted Pariharas:** " + lkRemediesStr,
      `- **Sri Narayana Kavacham Supreme Shield:** ${nk.supremeProtectorForm}`,
      "- **Master Raman & Lal Kitab Synthesis:** " + r300.masterRamanSynthesis + " " + lk.masterLalKitabSynthesis,
    ].join("\n");
  } catch (_) {}
  }

  // 58. Empirical Benchmark Horoscopes & Archetypal Karmic Resonance
  let benchmarkSummary = "";
  if (isAll) {
  try {
    const bm = evaluateBenchmarkResonance(natalEphemeris);
    const archetypesStr = bm.archetypes.map((a) => `  - **${a.category}:** **${a.resonancePercentage}% Affinity** (Closest Titans: ${a.closestTitanMatch}) -> ${a.karmicTakeaway}`).join("\n");

    benchmarkSummary = [
      `- **Primary Dominant Archetype:** **${bm.topArchetype.category}** (**${bm.topArchetype.resonancePercentage}% Resonance**)`,
      `- **Closest Historical Titan Match:** **${bm.topTitanMatch.name}** (${bm.topTitanMatch.destinyMilestone})`,
      "- **Archetypal Affinity Across 5 Life Spheres:**",
      archetypesStr,
      "- **Master Benchmark Synthesis:** " + bm.masterBenchmarkSynthesis,
    ].join("\n");
  } catch (_) {}
  }

  // 59. Sri Neelakanta Prasna Tantra 16 Tajik Yogas, 12 Sahams & Margabandhu Shield
  let prasnaTantraSummary = "";
  if (need("panchang_muhurta")) {
  try {
    const pt = evaluatePrasnaTantra(natalEphemeris);
    const mb = evaluateMargabandhuStotram(natalEphemeris);
    const sahamsStr = pt.sahams.slice(0, 6).map((s) => `  - **${s.sahamName.split(" ")[0]} Saham (${s.sanskritTitle}):** ${s.signName} ${s.degreesInSign}° (H${s.houseNumber}) -> ${s.significance}`).join("\n");
    const activeYogasStr = pt.activeYogas.map((y) => `  - **${y.yogaName} (${y.sanskritTitle}):** [${y.aspectType}] -> ${y.horaryFruitionVerdict}`).join("\n");

    prasnaTantraSummary = [
      `- **Query Success Potency:** **${pt.querySuccessScore}%** (${pt.primaryIthasalaStatus})`,
      "- **Active Classical Tajik Yogas:**",
      activeYogasStr || "  - Operating via secondary aspects.",
      "- **Key 6 Classical Tajik Sahams (Sensitive Points):**",
      sahamsStr,
      `- **Sri Margabandhu Journey Shield:** Active (${mb.shieldActivationScore}% Strength) -> Protective Kavacham for all travels and transitions.`,
      "- **Master Prasna Verdict:** " + pt.masterPrasnaVerdict + " " + mb.masterMargabandhuSynthesis,
    ].join("\n");
  } catch (_) {}
  }

  // 60. C.S. Patel & Aiyar Ashtakavarga Shodhana, Shodhya Pinda & 8 Kakshyas
  let patelAshtakavargaSummary = "";
  if (isAll) {
  try {
    const pa = evaluatePatelAshtakavarga(natalEphemeris, transitEphemeris);
    const pindasStr = pa.shodhyaPindas.map((p) => `  - **${p.planetName}:** **${p.shodhyaPinda} Shodhya Pinda** (Rashi: ${p.rashiPinda}, Graha: ${p.grahaPinda}) -> ~${p.longevityAyurContributionYears} Ayur Units`).join("\n");
    const activeKakshya = pa.kakshyas.find((k) => k.currentTransitingPlanets.length > 0) || pa.kakshyas[0];

    patelAshtakavargaSummary = [
      `- **Total Sarvashtaka Shodhya Pinda:** **${pa.sarvashtakaShodhyaPindaTotal} Points**`,
      `- **Active Transit Kakshya:** Kakshya #${activeKakshya.kakshyaNumber} (${activeKakshya.governingLord} — ${activeKakshya.degreeSpan})`,
      "- **7 Planetary Shodhya Pindas (Post Trikona & Ekadhipatya Shodhana):**",
      pindasStr,
      "- **Master Patel Synthesis:** " + pa.masterPatelSynthesis,
    ].join("\n");
  } catch (_) {}
  }

  // 24. Kundli Milan & Ashtakoota 36-Guna Compatibility (Active Pair)
  let matchmakingSummary = "";
  if (need("marriage") && matchmaking && matchmaking.boy && matchmaking.girl) {
    try {
      const boyTzOffset = resolveTimezoneOffset(matchmaking.boy.location);
      const girlTzOffset = resolveTimezoneOffset(matchmaking.girl.location);
      const parseLocal = (iso: string, loc?: GeoLocation) => {
        const [dPart, tPart] = iso.split("T");
        if (!dPart || !tPart) return new Date(iso);
        const targetLoc = loc || { cityName: "Default", latitude: 25.4358, longitude: 81.8463, timezoneOffsetHours: 5.5 };
        return parseIsoDateAndTimeToUtc(dPart, tPart, targetLoc)?.utcDate ?? new Date(iso);
      };

      const boyUtc = parseLocal(matchmaking.boy.dateIso, matchmaking.boy.location);
      const girlUtc = parseLocal(matchmaking.girl.dateIso, matchmaking.girl.location);
      const fmtTz = (tz: number) => `UTC${tz >= 0 ? "+" : ""}${tz}`;

      const boyEphem = calculateVedicEphemeris(boyUtc, matchmaking.boy.location, natalEphemeris.ayanamshaType);
      const girlEphem = calculateVedicEphemeris(girlUtc, matchmaking.girl.location, natalEphemeris.ayanamshaType);

      const matchRes = calculateMatchmaking(boyEphem, girlEphem);
      const lappingRes = calculateLappingCompatibility(boyEphem, girlEphem);

      const boyD1 = calculateShodashavargaChart(boyEphem, "D1");
      const boyD9 = calculateShodashavargaChart(boyEphem, "D9");
      const girlD1 = calculateShodashavargaChart(girlEphem, "D1");
      const girlD9 = calculateShodashavargaChart(girlEphem, "D9");

      // Lagna to Lagna relationship
      const boyLagnaSign = Math.floor(boyEphem.ascendant.siderealLongitude / 30);
      const girlLagnaSign = Math.floor(girlEphem.ascendant.siderealLongitude / 30);
      const lagnaDiff = ((girlLagnaSign - boyLagnaSign + 12) % 12) + 1;
      const lagnaAxisName =
        lagnaDiff === 1 ? "Sama-Lagna (1-1 Identical / Highly Attuned)" :
        lagnaDiff === 7 ? "Saptama-Kendra (1-7 Complementary Polarity)" :
        lagnaDiff === 5 || lagnaDiff === 9 ? "Trikona (1-5-9 Harmonious Trine)" :
        lagnaDiff === 4 || lagnaDiff === 10 ? "Kendra (1-4-10 Dynamic Action Axis)" :
        lagnaDiff === 3 || lagnaDiff === 11 ? "Upachaya (3-11 Mutual Growth Axis)" :
        lagnaDiff === 6 || lagnaDiff === 8 ? "Shadashtaka (6-8 Karmic / Transformation Tension)" :
        "Dwirdwadashe (2-12 Financial/Resource Adjustment)";

      // Moon to Moon relationship
      const boyMoonSign = Math.floor((boyEphem.planets.Moon?.siderealLongitude || 0) / 30);
      const girlMoonSign = Math.floor((girlEphem.planets.Moon?.siderealLongitude || 0) / 30);
      const moonDiff = ((girlMoonSign - boyMoonSign + 12) % 12) + 1;
      const moonAxisName =
        moonDiff === 1 ? "Sama-Rashi (1-1 Emotional Mirroring)" :
        moonDiff === 7 ? "Saptama-Rashi (1-7 Emotional Attraction)" :
        moonDiff === 5 || moonDiff === 9 ? "Trikona (5-9 Mutual Emotional Resonance)" :
        moonDiff === 3 || moonDiff === 11 ? "Mitra (3-11 Friendly Growth)" :
        moonDiff === 6 || moonDiff === 8 ? "Shadashtaka (6-8 Bhakoot Tension / Adjustments)" :
        "Dwirdwadashe (2-12 Psychological Difference)";

      matchmakingSummary = [
        "- **Dual Profile Identity in Matchmaking Suite:**",
        "  - ♂ **Groom (वर):** " + matchmaking.boy.name + " • Born: " + matchmaking.boy.dateIso + " at " + matchmaking.boy.location.cityName + " (TZ: " + fmtTz(boyTzOffset) + ")",
        "    - **D1 Lagna:** " + boyD1.ascendant.vargaRashi.englishName + " (" + boyD1.ascendant.vargaRashi.sanskritName + ") at " + (boyEphem.ascendant.siderealLongitude % 30).toFixed(2) + "° (" + boyEphem.ascendant.nakshatra.sanskritName + " Pada " + (boyEphem.ascendant.nakshatra.pada || 1) + ")",
        "    - **Moon:** " + (boyEphem.planets.Moon?.rashi.englishName || "N/A") + " at " + ((boyEphem.planets.Moon?.siderealLongitude || 0) % 30).toFixed(2) + "° (" + (boyEphem.planets.Moon?.nakshatra.sanskritName || "") + " Pada " + (boyEphem.planets.Moon?.nakshatra.pada || 1) + ")",
        "    - **D9 Navamsha Lagna:** " + boyD9.ascendant.vargaRashi.englishName + " (" + boyD9.ascendant.vargaRashi.sanskritName + ")",
        "  - ♀ **Bride (कन्या):** " + matchmaking.girl.name + " • Born: " + matchmaking.girl.dateIso + " at " + matchmaking.girl.location.cityName + " (TZ: " + fmtTz(girlTzOffset) + ")",
        "    - **D1 Lagna:** " + girlD1.ascendant.vargaRashi.englishName + " (" + girlD1.ascendant.vargaRashi.sanskritName + ") at " + (girlEphem.ascendant.siderealLongitude % 30).toFixed(2) + "° (" + girlEphem.ascendant.nakshatra.sanskritName + " Pada " + (girlEphem.ascendant.nakshatra.pada || 1) + ")",
        "    - **Moon:** " + (girlEphem.planets.Moon?.rashi.englishName || "N/A") + " at " + ((girlEphem.planets.Moon?.siderealLongitude || 0) % 30).toFixed(2) + "° (" + (girlEphem.planets.Moon?.nakshatra.sanskritName || "") + " Pada " + (girlEphem.planets.Moon?.nakshatra.pada || 1) + ")",
        "    - **D9 Navamsha Lagna:** " + girlD9.ascendant.vargaRashi.englishName + " (" + girlD9.ascendant.vargaRashi.sanskritName + ")",
        "- **Ashtakoota 36-Guna Scoring:** **" + matchRes.totalScore + " / 36 Gunas (" + matchRes.verdict + ")**",
        "  - 1. Varna Koota (1 pt): **" + matchRes.kootas.varna.obtainedScore + "/1** (" + matchRes.kootas.varna.description + ")",
        "  - 2. Vashya Koota (2 pts): **" + matchRes.kootas.vashya.obtainedScore + "/2** (" + matchRes.kootas.vashya.description + ")",
        "  - 3. Tara Koota (3 pts): **" + matchRes.kootas.tara.obtainedScore + "/3** (" + matchRes.kootas.tara.description + ")",
        "  - 4. Yoni Koota (4 pts): **" + matchRes.kootas.yoni.obtainedScore + "/4** (" + matchRes.kootas.yoni.description + ")",
        "  - 5. Graha Maitri (5 pts): **" + matchRes.kootas.grahaMaitri.obtainedScore + "/5** (" + matchRes.kootas.grahaMaitri.description + ")",
        "  - 6. Gana Koota (6 pts): **" + matchRes.kootas.gana.obtainedScore + "/6** (" + matchRes.kootas.gana.description + ")",
        "  - 7. Bhakoot Koota (7 pts): **" + matchRes.kootas.bhakoot.obtainedScore + "/7** (" + matchRes.kootas.bhakoot.description + ")",
        "  - 8. Nadi Koota (8 pts): **" + matchRes.kootas.nadi.obtainedScore + "/8** (" + matchRes.kootas.nadi.description + ")",
        "- **Classical Marriage Destiny Gate (विवाह निर्णय पीठिका — BPHS, Muhurta Chintamani, Prasna Marga, Raman):**",
        "  - **Decision Status:** **" + matchRes.destinyVerdict.decisionTitle + "** (Marriage Advised: " + (matchRes.destinyVerdict.isMarriageAdvised ? "YES" : "NO / FORBIDDEN") + ")",
        "  - **Destiny Synthesis:** " + matchRes.destinyVerdict.summaryReasoning,
        (matchRes.destinyVerdict.fatalImpediments.length > 0
          ? "  - **FATAL CLASSICAL IMPEDIMENTS (OVERRULES NUMERICAL GUNAS):**\n" +
            matchRes.destinyVerdict.fatalImpediments
              .map((f) => "    * ⛔ **" + f.doshaName + "**: " + f.consequence + " [Source: " + f.shastricSource + " • Rule: " + f.rule + "]")
              .join("\n")
          : "  - **Fatal Classical Vetoes:** None detected (Pure / Clean foundation)."),
        "- **Classical Rajju Koota (रज्जु कूट — Prasna Marga & Raman):**",
        "  - Status: **" + (matchRes.rajju.isDosha ? (matchRes.rajju.isMarriageForbidden ? "FATAL DOSHA (VERBOID)" : "DOSHA") : "PURE (निर्दोष)") + "** (Groom: " + matchRes.rajju.boyRajju + " ⇄ Bride: " + matchRes.rajju.girlRajju + ")",
        "  - Effect & Source: " + matchRes.rajju.doshaEffect + " [" + matchRes.rajju.shastricRule + "]",
        "- **Classical Vedha Koota (वेध कूट — Muhurta Chintamani):**",
        "  - Status: **" + (matchRes.vedha.isDosha ? "VEDHA DOSHA PRESENT" : "NO VEDHA (निर्दोष)") + "** (" + matchRes.vedha.boyNakshatra + " ⮂ " + matchRes.vedha.girlNakshatra + ")",
        "  - Effect & Source: " + matchRes.vedha.description + " [" + matchRes.vedha.shastricRule + "]",
        "- **Stree Deergha Koota (स्त्री दीर्घ):**",
        "  - Distance: **" + matchRes.streeDeergha.nakshatraDistance + " Stars (" + matchRes.streeDeergha.tier + ")** -> " + matchRes.streeDeergha.description,
        "- **Upapada Lagna (UL) Cross-Check (BPHS Ch. 30 & Jaimini Sutras 1.4):**",
        "  - Axis: **" + matchRes.upapadaMatch.mutualRelationship + "** (Groom UL: " + matchRes.upapadaMatch.boyULSign + " ⇄ Bride UL: " + matchRes.upapadaMatch.girlULSign + ") • Afflicted: " + (matchRes.upapadaMatch.isAfflicted ? "YES (Caution)" : "NO (Harmonious)"),
        "  - Description: " + matchRes.upapadaMatch.description,
        "- **Manglik Dosha & Bhanga Status:**",
        "  - Groom Manglik: " + (matchRes.boyManglik.isManglik ? "Manglik (Mars in H" + matchRes.boyManglik.marsHouseFromLagna + ")" : "Non-Manglik") + " • Bride Manglik: " + (matchRes.girlManglik.isManglik ? "Manglik (Mars in H" + matchRes.girlManglik.marsHouseFromLagna + ")" : "Non-Manglik"),
        "  - Manglik Harmony Verdict: **" + (matchRes.manglikCompatibility.isCompatible ? "Compatible (सम्मत)" : "Caution") + "** -> " + matchRes.manglikCompatibility.description,
        "- **Classical Ashtakavarga Synastry (C.S. Patel & Parashara):**",
        "  - Overall Ashtakavarga Compatibility: **" + matchRes.ashtakavargaCompatibility.verdict + " (" + matchRes.ashtakavargaCompatibility.ashtakavargaScore + "% Harmony)**",
        "  - Groom Lagna in Bride SAV: **" + matchRes.ashtakavargaCompatibility.boyLagnaSAVInGirlChart + " Bindus** • Bride Lagna in Groom SAV: **" + matchRes.ashtakavargaCompatibility.girlLagnaSAVInBoyChart + " Bindus**",
        "  - Groom Moon BAV in Bride: **" + matchRes.ashtakavargaCompatibility.boyMoonBAVInGirl + "/8** • Bride Moon BAV in Groom: **" + matchRes.ashtakavargaCompatibility.girlMoonBAVInBoy + "/8**",
        "  - 7th House SAV Strength: Groom **" + matchRes.ashtakavargaCompatibility.boy7thHouseSAV + " Bindus** • Bride **" + matchRes.ashtakavargaCompatibility.girl7thHouseSAV + " Bindus**",
        "  - Key Principles: " + matchRes.ashtakavargaCompatibility.principles.join(" | "),
        "- **Cross-Kundli Synastry:**",
        "  - Lagna-to-Lagna Axis: **" + lagnaAxisName + "**",
        "  - Moon-to-Moon Axis: **" + moonAxisName + "**",
        "- **D-1 & D-9 Multi-Varga Cross-Synastry (Parashara & Stri Jataka):**",
        "  - Overall D1/D9 Cross-Synastry Score: **" + matchRes.d1d9Synastry.crossSynastryScorePercent + "% (" + matchRes.d1d9Synastry.verdict + ")**",
        "  - D-9 Navamsha Lagna Axis: **" + matchRes.d1d9Synastry.d9LagnaRelationship + "** (Groom D-9: " + matchRes.d1d9Synastry.boyD9LagnaRashi + ", Bride D-9: " + matchRes.d1d9Synastry.girlD9LagnaRashi + ")",
        "  - D-9 Lagna Lord Cross-Placement: " + matchRes.d1d9Synastry.d9LagnaLordCrossVerdict,
        "  - D-1 to D-9 Moon Resonance: " + matchRes.d1d9Synastry.moonResonanceDescription,
        "  - D-9 4th House Domestic Joy: " + matchRes.d1d9Synastry.d9FourthHouseHarmony,
        "  - Birth Dasha Lord Linkage: " + matchRes.d1d9Synastry.birthDashaLinkDescription,
        "- **Marriage Masterclass (Sexual Compatibility & Lapping Systems / रोपण पद्धति):**",
        "  - Overall Lapping Verdict: **" + lappingRes.overallVerdict + " (" + lappingRes.overallLappingScore + "/100)**",
        "  - Physical & Sexual Drive Index: **" + lappingRes.sexualAttractionScore + "/100** • Longevity & Devotion: **" + lappingRes.longevityDevotionScore + "/100** • Material Joy: **" + lappingRes.materialJoyScore + "/100**",
        "  - Primary Karmic Gifts: " + (lappingRes.primaryGifts.join(" • ") || "Neutral baseline"),
        "  - Critical Risks & Preacher Warning: " + (lappingRes.criticalRisks.join(" • ") || "No severe Venus lapping afflictions"),
        "  - 8th-House Solitude & Fasting Remedy: " + lappingRes.eighthHouseAnalysis.solitudeRemedy,
        "  - Masterclass Synthesis: " + lappingRes.samirTripathiVerdict,
        "- **Classical Shastric Verdict:** " + matchRes.verdictDescription,
        "- **Classical Final Verdict Law:** " + matchRes.destinyVerdict.finalVerdictText,
      ].join("\n");
    } catch (_) {}
  }

  // Real-Time Live Panchanga & Muhurta for Active Consultation Location (e.g. Rome)
  let livePanchangaSummary = "";
  try {
    const transitLoc = transitEphemeris.location || location;
    const transitTzOffset = transitLoc.timezoneOffsetHours ?? 0;
    const transitTzSign = transitTzOffset >= 0 ? "+" : "-";
    const transitTzAbsH = Math.floor(Math.abs(transitTzOffset));
    const transitTzAbsM = Math.round((Math.abs(transitTzOffset) - transitTzAbsH) * 60);
    const transitTzFormatted = `UTC${transitTzSign}${String(transitTzAbsH).padStart(2, "0")}:${String(transitTzAbsM).padStart(2, "0")}`;

    const muhurta = calculateDayMuhurta(evaluationDate, transitLoc);
    const abhijit = muhurta.auspiciousSlots.find((s) => s.type === "Abhijit");
    const rahu = muhurta.inauspiciousSlots.find((s) => s.type === "RahuKaal");
    const gulika = muhurta.inauspiciousSlots.find((s) => s.type === "GulikaKaal");
    const yamaganda = muhurta.inauspiciousSlots.find((s) => s.type === "Yamaganda");

    const formatTime = (d: Date) => {
      const localD = new Date(d.getTime() + transitTzOffset * 3600 * 1000);
      const hh = String(localD.getUTCHours()).padStart(2, "0");
      const mm = String(localD.getUTCMinutes()).padStart(2, "0");
      return `${hh}:${mm}`;
    };

    const transitMoon = transitEphemeris.planets.Moon;
    const transitSun = transitEphemeris.planets.Sun;

    livePanchangaSummary = [
      "- 📍 **Active Consultation / Current Transit Location:** **" + transitLoc.cityName + (transitLoc.country ? ", " + transitLoc.country : "") + "** (Lat: " + transitLoc.latitude.toFixed(2) + "°, Lon: " + transitLoc.longitude.toFixed(2) + "°, Timezone: " + transitTzFormatted + ")",
      "- 📅 **Current Real-Time Date & Time (Local City Time):** " + evaluationDate.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" }) + " at " + formatTime(evaluationDate) + " (" + transitTzFormatted + ")",
      "- 🌖 **Today's Live Tithi:** **" + transitEphemeris.panchanga.tithi.name + " (" + transitEphemeris.panchanga.tithi.paksha + " Paksha)**" + (transitEphemeris.panchanga.tithi.endTime ? " • Ends at: " + transitEphemeris.panchanga.tithi.endTime + (transitEphemeris.panchanga.tithi.remainingFormatted ? " (" + transitEphemeris.panchanga.tithi.remainingFormatted + " remaining)" : "") : ""),
      "- ⭐ **Today's Live Nakshatra:** **" + transitEphemeris.panchanga.nakshatra.sanskritName + " (Pada " + transitEphemeris.panchanga.nakshatra.pada + ")** • Lord: **" + transitEphemeris.panchanga.nakshatra.lord + "** • Deity: " + transitEphemeris.panchanga.nakshatra.deity + (transitEphemeris.panchanga.nakshatra.endTime ? " • Ends at: " + transitEphemeris.panchanga.nakshatra.endTime : ""),
      "- 🌅 **Today's Live Vara (Day):** **" + transitEphemeris.panchanga.vara.name + "** (Day Lord: **" + transitEphemeris.panchanga.vara.lord + "**)",
      "- 🧘 **Today's Live Yoga:** **" + transitEphemeris.panchanga.yoga.name + "** | **Karana:** **" + transitEphemeris.panchanga.karana.name + "**",
      "- 🌞 **Sunrise & Sunset at " + transitLoc.cityName + ":** Sunrise: **" + formatTime(muhurta.sunrise) + "** | Sunset: **" + formatTime(muhurta.sunset) + "**",
      "- 👑 **Abhijit Muhurta (Most Auspicious Window Today):** " + (abhijit ? "**" + formatTime(abhijit.startTime) + " – " + formatTime(abhijit.endTime) + "**" : "N/A"),
      "- ⚠️ **Rahu Kalam (Inauspicious Window to Avoid Today):** " + (rahu ? "**" + formatTime(rahu.startTime) + " – " + formatTime(rahu.endTime) + "**" : "N/A"),
      "- ⏱️ **Yamaganda:** " + (yamaganda ? formatTime(yamaganda.startTime) + " – " + formatTime(yamaganda.endTime) : "N/A") + " | **Gulika Kalam:** " + (gulika ? formatTime(gulika.startTime) + " – " + formatTime(gulika.endTime) : "N/A"),
      "- 🌙 **Current Live Moon Transit (Chandra Gochar):** In **" + (transitMoon?.rashi.englishName || "") + "** (" + (((transitMoon?.siderealLongitude || 0) % 30).toFixed(2)) + "°) | Nakshatra: **" + (transitMoon?.nakshatra.sanskritName || "") + "**",
      "- ☀️ **Current Live Sun Transit (Surya Gochar):** In **" + (transitSun?.rashi.englishName || "") + "** (" + (((transitSun?.siderealLongitude || 0) % 30).toFixed(2)) + "°)",
    ].join("\n");
  } catch (_) {}

  const decisionGates = !isFastUtilitySlice
    ? calculatePredictiveDecisionGates(natalEphemeris, transitEphemeris, evaluationDate)
    : null;

  // 61. Job vs Business & D-10 Dasamsa Career Phala (Unified Multi-Book & Handwritten Rules)
  let careerDossierSummary = "";
  if (need("career")) {
  try {
    const careerAnalysis = analyzeCareerJobBusiness(natalEphemeris);
    careerDossierSummary = [
      `- **Primary Career Recommendation:** **${careerAnalysis.primaryRecommendation}**`,
      `- **Chart Hemisphere Distribution:** ${careerAnalysis.leftCount} Left (Houses 10-3) vs ${careerAnalysis.rightCount} Right (Houses 4-9) • Dominance: **${careerAnalysis.hemisphereDominance}**`,
      `  - *Hemisphere Synthesis:* ${careerAnalysis.hemisphereSynthesis}`,
      `- **6th House (Service/Job) vs 7th House (Trade/Business):** **${careerAnalysis.verdict6vs7}**`,
      `  - 6th House Lord: ${careerAnalysis.house6Strength} (${careerAnalysis.savHouse6} SAV Bindus) | 7th House Lord: ${careerAnalysis.house7Strength} (${careerAnalysis.savHouse7} SAV Bindus)`,
      `- **Ashtakavarga SAV Career Verdict (C.S. Patel Standard):**`,
      `  - 6th House: ${careerAnalysis.savHouse6} pts • 7th House: ${careerAnalysis.savHouse7} pts • 10th House: ${careerAnalysis.savHouse10} pts • 11th House: ${careerAnalysis.savHouse11} pts`,
      `  - *SAV Synthesis:* ${careerAnalysis.ashtakavargaCareerVerdict}`,
      `- **Jaimini Amatyakaraka (AmK — Career Soul Indicator):**`,
      `  - Planet: **${careerAnalysis.amatyakarakaPlanet}** in ${careerAnalysis.amatyakarakaRashi} (House ${careerAnalysis.amatyakarakaHouse})`,
      `  - *AmK Vocation:* ${careerAnalysis.amatyakarakaVocation}`,
      `- **Bhrigu Nandi Nadi (BNN) Saturn Karma Vector (R.G. Rao):**`,
      `  - Saturn Vector: ${careerAnalysis.bnnSaturnKarmaVector}`,
      `  - Archetype: **${careerAnalysis.bnnCareerArchetype}**`,
      `- **Recommended Professional Streams (K.N. Rao & B.V. Raman):** **${careerAnalysis.recommendedVocationStreams.join(", ")}**`,
      `- **D-10 Dasamsa In-Depth Diagnostics (Classical Parashari Shastra & Lunar Astro):**`,
      `  - **D-1 Lagna Lord in D-10 (Soul's Field of Karma & Personal Style):** **${careerAnalysis.d1LagnaLordInD10.d1LagnaLord}** in **${careerAnalysis.d1LagnaLordInD10.d10SignName}** (House ${careerAnalysis.d1LagnaLordInD10.d10House} in D-10, Dignity: ${careerAnalysis.d1LagnaLordInD10.dignityInD10})`,
      `  - *Career Modality:* **${careerAnalysis.d1LagnaLordInD10.modality}** — ${careerAnalysis.d1LagnaLordInD10.modalityCareerBehavior}`,
      `  - *Sign Archetype:* **${careerAnalysis.d1LagnaLordInD10.signArchetypeTitle}** — ${careerAnalysis.d1LagnaLordInD10.signArchetypeDescription}`,
      `  - *D-1 10th House Workplace Physical Environment:* ${careerAnalysis.d1LagnaLordInD10.d1TenthHouseSurroundings.workplaceEnvironmentDescription} (Likely surroundings: ${careerAnalysis.d1LagnaLordInD10.d1TenthHouseSurroundings.likelyPhysicalSurroundings.slice(0, 3).join(", ")})`,
      ...(careerAnalysis.d1LagnaLordInD10.historicalBenchmark ? [`  - *Historical Benchmark:* **${careerAnalysis.d1LagnaLordInD10.historicalBenchmark.matchedLeader}** (${careerAnalysis.d1LagnaLordInD10.historicalBenchmark.astrologicalParallel} -> ${careerAnalysis.d1LagnaLordInD10.historicalBenchmark.historicalSignificance})`] : []),
      `  - *D-10 Conjunctions:* ${careerAnalysis.d1LagnaLordInD10.conjunctionsInD10.length > 0 ? careerAnalysis.d1LagnaLordInD10.conjunctionsInD10.join(", ") : "None (Solitary execution)"}`,
      `  - *Saturnian Leadership Signature:* ${careerAnalysis.d1LagnaLordInD10.saturnConnection.leadershipVerdict}`,
      ...(careerAnalysis.d1LagnaLordInD10.debilitationSynthesis ? [`  - *Debilitation Caveat:* ${careerAnalysis.d1LagnaLordInD10.debilitationSynthesis}`] : []),
      `  - D-10 Lagna: **${careerAnalysis.d10LagnaSign}** (Lord: **${careerAnalysis.d10LagnaLord}** - governs career mindset & purpose)`,
      `  - D-1 10th Lord in D-10: **${careerAnalysis.d110thLordInD10}** placed in **House ${careerAnalysis.d110thLordD10House} of D-10** (${careerAnalysis.d110thLordD10Dignity})`,
      `  - D-10 Lagna Benefic Aspects: ${careerAnalysis.d10AspectOnLagna.length > 0 ? careerAnalysis.d10AspectOnLagna.join(", ") : "Neutral foundation"}`,
      `  - D-10 10th House Occupants: ${careerAnalysis.d10TenthHouseOccupants.length > 0 ? careerAnalysis.d10TenthHouseOccupants.join(", ") : "None (D-10 10th lord active)"}`,
      `- **Sun & Royal Authority Formations:**`,
      `  - Sun in Upachaya (3, 6, 10, 11) with Jupiter Aspect: ${careerAnalysis.sunUpachayaWithJupiterAspect ? "YES (Eminence, public recognition & royal favor)" : "Standard"}`,
      `  - Sun in Angles (Kendras 1, 4, 7, 10): ${careerAnalysis.sunInKendras ? "YES (High status, administrative authority, visionary leadership)" : "Non-kendra"}`,
      `- **Key Professional Combinations:**`,
      `  - 10th Lord in 3rd House: ${careerAnalysis.lord10In3rd ? "YES (Favorable for entrepreneurship, media, self-initiative & business)" : "No"}`,
      `  - 3rd Lord conjunct 10th Lord: ${careerAnalysis.lord3WithLord10 ? "YES (Commission-based business, agency, creative enterprise)" : "No"}`,
      `  - 10th Lord in 6th House: ${careerAnalysis.lord10In6th ? "YES (Service industry, competitive corporate roles, legal/medical/consulting)" : "No"}`,
      `  - 10th Lord in 12th House: ${careerAnalysis.lord10In12th ? "YES (MNC, foreign trade, overseas employment, remote tech)" : "No"}`,
      `  - 10th Lord in 2nd House: ${careerAnalysis.lord10In2nd ? "YES (Dynamic wealth generation through active professional trade)" : "No"}`,
      `  - 1st Lord in 6th House: ${careerAnalysis.lord1In6th ? "YES (Overcomes competition; can do job + business hybrid side-hustle)" : "No"}`,
      `- **Saturn & Moon Capacity:** ${careerAnalysis.saturnDignityAndPlacement} | ${careerAnalysis.moonStrengthNote}`,
      `- **Promotion & Acceleration Timing:** ${careerAnalysis.promotionsAndTimingNote}`,
      `- **Executive Multi-Book Verdict:** ${careerAnalysis.executiveSummary}`,
    ].join("\n");
  } catch (_) {}
  }

  // 62. Pushkara Navamsha, Pushkara Bhaga & Pushkara Vargottama (Jataka Parijata)
  let pushkaraSummary = "";
  if (isAll) {
  try {
    const pushkaraRes = evaluatePushkaraNavamsha(natalEphemeris);
    const pushkaraList = pushkaraRes.pushkaraEntities.map((e) => {
      let tag = `**${e.name}** at ${e.rashiName} ${e.formattedDegree} -> D-9 ${e.d9RashiName} (${e.d9RashiLord})`;
      if (e.isPushkaraVargottama) tag += ` 👑 **[PUSHKARA VARGOTTAMA]**`;
      else if (e.isPushkaraBhaga) tag += ` 🌸 **[EXACT PUSHKARA BHAGA (${e.exactPushkaraBhagaDegree}°)]**`;
      else tag += ` 🛡️ [Pushkara Navamsha (${e.pushkaraNavamshaType})]`;
      return tag;
    });

    pushkaraSummary = [
      `- **Total Pushkara Placements Count:** **${pushkaraRes.totalPushkaraEntitiesCount} Active Placements**`,
      `- **Pushkara Entities List:** ${pushkaraList.length > 0 ? pushkaraList.join(" | ") : "No direct Pushkara Navamshas"}`,
      `- **Key Cardinal Indicators:** Lagna in Pushkara: **${pushkaraRes.isLagnaInPushkara ? "YES (Extraordinary Vitality & Charisma)" : "No"}** | Moon: **${pushkaraRes.isMoonInPushkara ? "YES (Emotional Resilience & Wealth)" : "No"}** | Sun: **${pushkaraRes.isSunInPushkara ? "YES (Royal Aura & Public Honor)" : "No"}** | 10th Lord: **${pushkaraRes.is10thLordInPushkara ? "YES (Career Phoenix Recovery & Renown)" : "No"}** | 7th Lord: **${pushkaraRes.is7thLordInPushkara ? "YES (Auspicious Partner & Marital Harmony)" : "No"}**`,
      `- **Pushkara Blessing Synthesis:** ${pushkaraRes.overallPushkaraBlessingSummary}`,
    ].join("\n");
  } catch (_) {}
  }

  // 63. Master Multi-Varga Marriage & Separation Shields (Stri Jataka, D-9 & D-30)
  let marriageMasterSummary = "";
  if (need("marriage")) {
  try {
    const marriageMaster = evaluateMarriageMasterSynthesis(natalEphemeris, gender);
    marriageMasterSummary = [
      `- **Timing Band & Readiness:** **${marriageMaster.marriageTimingClassification}** (${marriageMaster.timingSynthesisReason})`,
      `- **Marital Quality & Stability Score:** **${marriageMaster.qualityOfMarriageScore}/100** • Risk Tier: **${marriageMaster.divorceSeparationRiskLevel}**`,
      `  - *Separation & Divorce Synthesis:* ${marriageMaster.divorceSeparationSynthesis}`,
      `- **Foreign / Inter-Cultural Marriage Indicators:** **${marriageMaster.isForeignSpouseIndicated ? "YES" : "NO"}**`,
      `  - *Details:* ${marriageMaster.foreignSpouseReason}`,
      `- **D-9 4th House Domestic Happiness:** ${marriageMaster.d9FourthHouseHappiness}`,
      `- **D-30 Trimsamsha Moral & Temperament Disposition:** ${marriageMaster.d30TrimsamshaHarmony}`,
      `- **Spouse Longevity & Mangalya Sthana:** ${marriageMaster.spouseLongevityNotes}`,
      `- **Spouse Physical Appearance & Complexion (Classical Matrix):** **${marriageMaster.spouseComplexion}**`,
      `  - *Archetype Profile:* ${marriageMaster.spouseArchetypeDetails}`,
      `- **Executive Multi-Varga Verdict:** ${marriageMaster.executiveMarriageSummary}`,
    ].join("\n");
  } catch (_) {}
  }

  // 64. Love Affairs, Elopement, Sexual Vitality & Yogini Dasha
  let relationshipAffairsSummary = "";
  if (need("marriage")) {
  try {
    const relRes = evaluateRelationshipAffairs(natalEphemeris, gender);
    relationshipAffairsSummary = [
      `- **Love Marriage vs Arranged Marriage:** **${relRes.isLoveMarriageLikely ? "Love Marriage (Gandharva Vivaha) Favored" : "Arranged Marriage Favored"}** (${relRes.loveMarriageSynthesis})`,
      `- **Secret Marriage & Elopement Risk:** **${relRes.isElopementRiskPresent ? "Active Indicators Present" : "Low / Conventional Path"}** (${relRes.elopementSynthesis})`,
      `- **Romantic & Sensory Drive Vector:** ${relRes.sexualDesireSynthesis}`,
      `- **D-9 Affairs & Multiple Union Tendencies:** ${relRes.d9AffairsSynthesis}`,
      `- **Social Honor & Family Sanskars:** ${relRes.jupiterSocialBindingStatus} • ${relRes.d9SecondHouseSanskar}`,
      `- **Yogini Dasha Timing Matrix (36-Year Cycle):** Active Yogini Dasha: **${relRes.activeYoginiDasha.name} (${relRes.activeYoginiDasha.sanskritName})** ruled by **${relRes.activeYoginiDasha.lord}** (${relRes.activeYoginiDasha.years} Years)`,
      `- **Triple Dasha Timing Synthesis:** ${relRes.tripleDashaMarriageConvergence}`,
      `- **Executive Relationship Synthesis:** ${relRes.executiveRelationshipSummary}`,
    ].join("\n");
  } catch (_) {}
  }

  // 65. Bhrigu Nandi Nadi, Vivah Saham & Rashi Tulya Navamsha
  let bhriguNadiSummary = "";
  if (need("marriage")) {
  try {
    const bnnRes = evaluateBhriguNadiMarriageTiming(natalEphemeris, transitEphemeris, gender);
    bhriguNadiSummary = [
      `- **Brighu Bindu (Midpoint of Moon-Rahu):** **${bnnRes.brighuBinduDegreeStr}** • Status: **${bnnRes.isTransitBeneficOnBB ? "BENEFIC TRANSIT ACTIVE (Marriage Catalyst)" : "Dormant"}**`,
      `  - *Timing Note:* ${bnnRes.brighuBinduTimingNote}`,
      `- **Bhrigu Nandi Nadi (BNN) Sensitive Spouse Point:** **${bnnRes.sensitiveNadiSignName}** (from Natal Mars ${bnnRes.natalMarsRashi})`,
      `  - *Nadi Transit Verdict:* ${bnnRes.bnnTransitMarriageVerdict}`,
      `- **Vivah Saham (Arabic Marriage Degree):** **${bnnRes.vivahSahamDegreeStr}** • Status: **${bnnRes.isTransitJupiterOnVivahSaham ? "JUPITER TRANSIT ACTIVE" : "Awaiting Trigger"}**`,
      `  - *Saham Verdict:* ${bnnRes.vivahSahamVerdict}`,
      `- **Rashi Tulya Navamsha (Tattva & Kaal Purusha Blending):** ${bnnRes.d9TattvaSummary}`,
      `  - *D-9 10th House Vocation:* ${bnnRes.d9VocationElementNote}`,
      `- **Dasha-Lord Transit on Venus / 7th Lord:** ${bnnRes.dashaLordTransitNote}`,
      `- **Executive BNN & Saham Verdict:** ${bnnRes.executiveBnnTimingSummary}`,
    ].join("\n");
  } catch (_) {}
  }

  // 66. Adhana Kundali (Garbhadhana / Nisheka Lagna Conception Chart & 10-Month Foetal Gestation)
  let adhanaSummary = "";
  if (need("btr_verification", "progeny_children")) {
  try {
    const adhanaRes = calculateAdhanaKundali(natalEphemeris, birthDate, location);
    const topMonths = adhanaRes.gestationalMonths.map((m) =>
      `  - Month ${m.monthNumber} (${m.rulingPlanet} • ${m.sanskritStage}): ${m.stageTranslation} -> Status: **${m.status}** (${m.vitalityScore}% vitality in ${m.planetRashi})`
    );
    adhanaSummary = [
      `- **Estimated Conception Date (Adhana Epoch):** **${adhanaRes.estimatedConceptionDate.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}** (Gestation: **${adhanaRes.gestationDurationDays} Days / ${adhanaRes.gestationDurationWeeks} Weeks**)`,
      `- **Adhana Ascendant (Lagna):** **${adhanaRes.adhanaLagnaDegreeStr}** (Lord: **${adhanaRes.adhanaLagnaLord}**) | **Adhana Moon:** **${adhanaRes.adhanaMoonDegreeStr}** (${adhanaRes.adhanaMoonNakshatra})`,
      `- **Garbha Raksha (Foetal Protection Index):** **${adhanaRes.garbhaRaksha.verdict} (${adhanaRes.garbhaRaksha.protectionScore}% Vitality)**`,
      `  - *Protective Shields (Garbha Kavacham):* ${adhanaRes.garbhaRaksha.garbhaKavachamFactors.length > 0 ? adhanaRes.garbhaRaksha.garbhaKavachamFactors.join(" | ") : "Balanced constitution"}`,
      `- **10-Month Foetal Organogenesis Timeline (Brihat Jataka Ch. 4):**`,
      ...topMonths,
      `- **Adhana-to-Janma BTR Cross-Check:** ${adhanaRes.btrSummary}`,
      `- **Executive Adhana Synthesis:** ${adhanaRes.executiveSummary}`,
    ].join("\n");
  } catch (_) {}
  }

  // 67. Vedic Name Decoding, Svara Jyotish & Calling Name Phonetics
  let nameSummary = "";
  if (need("name_phonetics")) {
  try {
    const nameRes = evaluateVedicNameMatrix(natalEphemeris, gender);
    const dominantList = nameRes.dominantLagnaPlanets.map((d) =>
      `  - ${d.planet} (${d.role}) -> Svara Group: **${d.varnaGroup.sanskritVarga}** (Letters: **${d.suggestedLetters.join(", ")}**)`
    );
    nameSummary = [
      `- **Sacred Janma / Sankalpa Syllable (Moon Nakshatra Matrix):** **"${nameRes.janmaSyllableEnglish}" (${nameRes.janmaSyllableSanskrit})** • ${nameRes.janmaNakshatraName} Pada ${nameRes.janmaNakshatraPada} (${nameRes.janmaRashiName} Rashi)`,
      `  - *Classical Example Names:* ${nameRes.janmaExampleNames.join(", ")}`,
      `- **Surya Nakshatra & Solar Vowel Vibration:** **"${nameRes.suryaSyllableEnglish}"** (${nameRes.suryaNakshatraName} Pada ${nameRes.suryaNakshatraPada}) • ${nameRes.suryaVowelResonance}`,
      `- **Lagna & Lagnesha Dominant Planetary Imprint (Calling Name Svara Matrix):**`,
      ...dominantList,
      `- **Predicted Worldly Calling / Certificate Name Letters:** **${nameRes.predictedCallingLetters.join(", ")}**`,
      `  - *Calling Name Synthesis:* ${nameRes.primaryCallingLetterSummary}`,
      `- **Arudha Lagna (AL) Public Name Aura:** ${nameRes.arudhaLagnaSign} (Letters: **${nameRes.arudhaLagnaLetters.join(", ")}**)`,
      `- **Predicted Spouse Initial Letters (Bhrigu Nandi Nadi Axis):** **${nameRes.predictedSpouseLetters.join(", ")}**`,
      `  - *Spouse Naming Reasoning:* ${nameRes.spouseNamingReasoning}`,
      `- **Executive Name Synthesis:** ${nameRes.executiveNameSummary}`,
    ].join("\n");
  } catch (_) {}
  }

  // 68. Dr. Samir Tripathi Vedic Master Suite (Indu Lagna, Age Triggers, Baadhak & Bhagya Bindu)
  let samirTripathiSummary = "";
  if (need("career")) {
  try {
    samirTripathiSummary = generateDrSamirTripathiSummary(natalEphemeris, transitEphemeris, evaluationDate);
  } catch (_) {}
  }

  // 69. Rashi Tulya Navamsha (RTN) Cross-Varga Projection Dossier (Deva Keralam & C.S. Patel)
  let rtnSummary = "";
  if (need("career", "marriage")) {
  try {
    const calculatedAge = Math.max(0, Math.floor((evaluationDate.getTime() - birthDate.getTime()) / (365.25 * 24 * 60 * 60 * 1000)));
    rtnSummary = generateRashiTulyaNavamshaSummary(natalEphemeris, transitEphemeris, calculatedAge);
  } catch (_) {}
  }

  // 70. Classical Daily Vedic Panchanga & Astro Guidance Dossier
  let samirPanchangSummary = "";
  if (need("panchang_muhurta")) {
  try {
    const panchangRes = calculateSamirTripathiPanchang(evaluationDate, transitEphemeris.location || location, natalEphemeris.ayanamshaType);
    const personalPanchang = calculatePersonalPanchangaAlignment(panchangRes, natalEphemeris);
    const cbStrong = panchangRes.chandraBalaList.filter((cb) => cb.strength.includes("Shubha")).map((cb) => cb.rashiName).join(", ");
    const cbCaution = panchangRes.chandraBalaList.filter((cb) => cb.strength.includes("Ashubha")).map((cb) => cb.rashiName).join(", ");

    samirPanchangSummary = [
      `- **Samvatsara & Almanac:** **${panchangRes.lunarMonth.samvatsaraName}** (${panchangRes.lunarMonth.samvatsaraHindi}, #${panchangRes.lunarMonth.samvatsaraNumber}/60) • Vikram Samvat ${panchangRes.lunarMonth.vikramSamvat} • Shaka ${panchangRes.lunarMonth.shakaSamvat} • ${panchangRes.lunarMonth.ayanam} • ${panchangRes.lunarMonth.rituHindi} • Masa: ${panchangRes.lunarMonth.purnimantaMonth} (Purnimanta) / ${panchangRes.lunarMonth.amantaMonth} (Amanta)`,
      `- **Today's 5 Angas (पञ्चाङ्ग):**`,
      `  - **Tithi:** **${panchangRes.tithi.name} (${panchangRes.tithi.pakshaHindi}, ${panchangRes.tithi.categoryHindi})** • Ends: **${panchangRes.tithi.endTimeFormatted}** (${panchangRes.tithi.remainingHoursFormatted}) • Tithi Lord: **${panchangRes.tithi.tithiLord}** • Deity: ${panchangRes.tithi.deity} • Tatva: ${panchangRes.tithi.tatvaHindi} • Dagdha Rashis: ${panchangRes.tithi.dagdhaRashis.join(", ") || "None"}`,
      `  - **Vara:** **${panchangRes.vara.hindiName}** (${panchangRes.vara.dayName}) • Ruling Lord: **${panchangRes.vara.rulingPlanet}** (${panchangRes.vara.planetHindi}) • Deity: ${panchangRes.vara.deity}`,
      `  - **Nakshatra:** **${panchangRes.nakshatra.name} (Pada ${panchangRes.nakshatra.pada}, ${panchangRes.nakshatra.sanskritName})** • Ends: **${panchangRes.nakshatra.endTimeFormatted}** (${panchangRes.nakshatra.remainingHoursFormatted}) • Lord: **${panchangRes.nakshatra.lord}** • Gana: ${panchangRes.nakshatra.gana} • Nature: **${panchangRes.nakshatra.natureHindi}**`,
      `  - **Yoga:** **${panchangRes.yoga.name}** (${panchangRes.yoga.nature}) • Ends: ${panchangRes.yoga.endTimeFormatted} • Shunned: ${panchangRes.yoga.shunnedPortion} • Yogi Planet: **${panchangRes.yoga.yogiPlanet}** (${panchangRes.yoga.yogiNakshatra}) • Avayogi: **${panchangRes.yoga.avayogiPlanet}** (${panchangRes.yoga.avayogiNakshatra})`,
      `  - **Karana:** **${panchangRes.karana.name}** (${panchangRes.karana.type}, Lord: ${panchangRes.karana.karanaLord}) • Ends: ${panchangRes.karana.endTimeFormatted}${panchangRes.karana.isBhadra ? ` • ⚠️ **${panchangRes.karana.bhadraVaasHindi}** (${panchangRes.karana.bhadraImpact})` : ""}`,
      `- **🪐 Active Planetary Hora & Choghadiya:**`,
      `  - Active Hora (#${panchangRes.activeHora.horaNumber}/24): **${panchangRes.activeHora.lord} (${panchangRes.activeHora.lordHindi})** [${panchangRes.activeHora.startFormatted} – ${panchangRes.activeHora.endFormatted}] • Next Hora: **${panchangRes.nextHora.lord}**`,
      `  - Active Choghadiya: **${panchangRes.activeChoghadiya.name} (${panchangRes.activeChoghadiya.hindiName})** [${panchangRes.activeChoghadiya.quality}, ${panchangRes.activeChoghadiya.startFormatted} – ${panchangRes.activeChoghadiya.endFormatted}]`,
      `  - Special Siddhi Yogas: ${panchangRes.siddhiYogas.map((y) => `${y.name} (${y.hindiName})`).join(", ")}`,
      `  - Panchaka Status: **${panchangRes.panchakaStatus.name}** (${panchangRes.panchakaStatus.hindiName})`,
      `  - Agnivasa: **${panchangRes.vasaSanctions.agnivasa.hindiResidence}** • Shivavasa: **${panchangRes.vasaSanctions.shivavasa.hindiResidence}**`,
      `- **🎯 Native's Personal Tarabala & Chandrabala Today:**`,
      `  - Tarabala (${personalPanchang.natalNakshatra} -> ${personalPanchang.todayNakshatra}): **#${personalPanchang.tarabala.taraNumber} ${personalPanchang.tarabala.taraName} (${personalPanchang.tarabala.taraHindi})** [${personalPanchang.tarabala.strength}] — ${personalPanchang.tarabala.guidance}`,
      `  - Chandrabala (${personalPanchang.natalRashi} -> ${personalPanchang.todayRashi}): **House ${personalPanchang.chandrabala.houseFromJanmaRashi} from Janma Rashi** [${personalPanchang.chandrabala.strength}]`,
      `- **👕 Auspicious Colors of the Day (आज का शुभ रंग):** **${panchangRes.auspiciousColors.join(", ")}** (Avoid: ${panchangRes.inauspiciousColors.join(", ")})`,
      `- **🧭 Disha Shool & Exit Remedy (आज का दिशाशूल एवं घर से निकलने से पूर्व उपाय):**`,
      `  - Prohibited Direction: **${panchangRes.dishaShool.prohibitedDirection}** • Chandra Vaas: **${panchangRes.dishaShool.chandraVaas}** (${panchangRes.chandraRashi})`,
      `  - *Parihara / Upaya:* **${panchangRes.exitRemedy}**`,
      `- **🕉️ Prescribed Mantra of the Day & Sadhana:** **${panchangRes.dayMantra}**`,
      `  - **🎁 Recommended Daily Charity (दान):** ${panchangRes.recommendedCharity}`,
      `- **⏱️ Key Muhurta Timelines at ${panchangRes.cityName}:**`,
      `  - Abhijit Muhurta: ${panchangRes.auspiciousMuhurtas.find((m) => m.name === "Abhijit Muhurta") ? `**${panchangRes.auspiciousMuhurtas.find((m) => m.name === "Abhijit Muhurta")?.startFormatted} – ${panchangRes.auspiciousMuhurtas.find((m) => m.name === "Abhijit Muhurta")?.endFormatted}**` : "Prohibited Today (Wednesday)"}`,
      `  - Rahu Kaalam: **${panchangRes.inauspiciousMuhurtas.find((m) => m.name === "Rahu Kaalam")?.startFormatted} – ${panchangRes.inauspiciousMuhurtas.find((m) => m.name === "Rahu Kaalam")?.endFormatted}** (Avoid major agreements/starts)`,
      `  - Brahma Muhurta: ${panchangRes.auspiciousMuhurtas.find((m) => m.name === "Brahma Muhurta")?.startFormatted} – ${panchangRes.auspiciousMuhurtas.find((m) => m.name === "Brahma Muhurta")?.endFormatted}`,
      `  - Amrit Kaal: ${panchangRes.auspiciousMuhurtas.find((m) => m.name === "Amrit Kaal")?.startFormatted} – ${panchangRes.auspiciousMuhurtas.find((m) => m.name === "Amrit Kaal")?.endFormatted}`,
      `- **🌙 12-Rashi Chandra Bala Today (Moon in ${panchangRes.chandraRashi}):**`,
      `  - Strong Moon (कार्य सिद्धि): **${cbStrong}**`,
      `  - Caution / Chandrashtama (जोखिम न लें): **${cbCaution}**`,
      `- **Panchanga Shuddhi Score:** **${panchangRes.shuddhiScore}%**`,
    ].join("\n");
  } catch (_) {}
  }


  // 72. Classical & Personalized Vastu Shastra Blueprint (Samarāṅgaṇa-Sūtradhāra & Dr. D.N. Shukla)
  let vastuSummary = "";
  if (need("vastu")) {
  try {
    const moonNak = natalEphemeris.planets.Moon?.nakshatra.sanskritName || "Ashwini";
    const ascSign = natalEphemeris.ascendant.rashi.englishName;
    const ascTattva = ["Aries", "Leo", "Sagittarius"].includes(ascSign)
      ? "Agni (Fire)"
      : ["Taurus", "Virgo", "Capricorn"].includes(ascSign)
      ? "Prithvi (Earth)"
      : ["Gemini", "Libra", "Aquarius"].includes(ascSign)
      ? "Vayu (Air)"
      : "Jala (Water)";

    const savList = ashtakavargaResult?.sarvaRashiBindus || (natalEphemeris as any).sarvashtakavarga || [28, 30, 32, 29, 31, 33, 27, 34, 30, 29, 32, 28];
    const vastuStrength = calculateAshtakavargaVastuStrength(savList);
    const jVastu = calculateJaiminiArudhaVastu(natalEphemeris);

    vastuSummary = [
      `- **Native's Astrological Vastu Alignment:**`,
      `  - Lagna: **${ascSign} (${ascTattva} Tattva)** • Moon Janma Nakshatra: **${moonNak}**`,
      `  - **Personalized Ashtakavarga Directional Power (SAV Rashi Dik-Bala):**`,
      `    - East (Agni • Aries/Leo/Sag): **${vastuStrength.eastSAV} Bindus** | South (Prithvi • Taurus/Virgo/Cap): **${vastuStrength.southSAV} Bindus**`,
      `    - West (Vayu • Gemini/Libra/Aqu): **${vastuStrength.westSAV} Bindus** | North (Jala • Cancer/Scorpio/Pis): **${vastuStrength.northSAV} Bindus**`,
      `  - **Peak Wealth & Opportunity Direction (Dhana-Disha):** **${vastuStrength.peakDirection}** (${vastuStrength.peakDirectionTheme})`,
      `  - **Sensitive Direction Requiring Shielding:** **${vastuStrength.vulnerableDirection}** (${vastuStrength.vulnerableDirectionWarning})`,
      `- **🕉️ Jaimini Arudha & Upapada Directional Alignment:**`,
      `  - **Arudha Lagna (AL - Public Facade & Wealth Portal):** In **${jVastu.arudhaLagna.signName} (House #${jVastu.arudhaLagna.houseNumberInD1})** -> Aligns with **${jVastu.arudhaLagna.direction}**. ${jVastu.arudhaLagna.spatialRecommendation}`,
      jVastu.arudhaLagna.gainZone11th ? `  - **11th from AL (Supreme Inflow Zone):** In **${jVastu.arudhaLagna.gainZone11th.direction}** (${jVastu.arudhaLagna.gainZone11th.signName})` : "",
      jVastu.arudhaLagna.lossZone12th ? `  - **12th from AL (Expense/Leakage Zone):** In **${jVastu.arudhaLagna.lossZone12th.direction}** (${jVastu.arudhaLagna.lossZone12th.signName})` : "",
      `  - **Upapada Lagna (UL - Marital Sanctum & Bedroom Harmony):** In **${jVastu.upapadaLagna.signName} (House #${jVastu.upapadaLagna.houseNumberInD1})** -> Aligns with **${jVastu.upapadaLagna.direction}**. ${jVastu.upapadaLagna.spatialRecommendation}`,
      jVastu.upapadaLagna.gainZone11th ? `  - **2nd from UL (Marital Sustenance):** In **${jVastu.upapadaLagna.gainZone11th.direction}** (${jVastu.upapadaLagna.gainZone11th.signName})` : "",
      `  - **Rajya Pada (A10 - Career Authority):** In **${jVastu.rajyaPada.direction}** (${jVastu.rajyaPada.signName}) • **Dara Pada (A7 - Partnerships):** In **${jVastu.daraPada.direction}** (${jVastu.daraPada.signName})`,
      `- **8-Directional Functional Room Allocations (Samarāṅgaṇa-Sūtradhāra Standard):**`,
      `  - **North-East (Īśānya - Water/Space):** Meditation, Pooja Mandir, Study, Underground Water (Strictly NO Toilets/Kitchen).`,
      `  - **South-East (Āgneya - Fire):** Kitchen, Cooktop, Electricals, Geyser (Cook strictly facing East).`,
      `  - **South-West (Nairṛtya - Earth):** Master Bedroom, Heavy Wardrobes, Overhead Tank, Maximum Floor Height.`,
      `  - **North-West (Vāyavya - Air):** Guest Room, Finished Goods, Movement, Living space.`,
      `  - **North (Uttara - Water/Mercury):** Cash Safe, Study, Balconies, Wealth Portal.`,
      `  - **Center (Brahmasthāna - Ether):** Open courtyard, pristine light, zero structural columns or toilets.`,
      `- **Canonical 32-Pada Auspicious Entrance Zones (Dvāra-Niveśa):**`,
      `  - East: **Jayanta (E3)** & **Indra (E4)** | North: **Mukhya (N2/N3)**, **Bhallata (N4)** & **Soma/Kuber (N5)**`,
      `  - South: **Vitatha (S3)** & **Grihakshata (S4)** | West: **Sugriva (W3)** & **Pushpadanta (W4)**`,
      `- **Non-Destructive Vastu Remedies (Vāstu-Parihāras - Dr. D.N. Shukla Vol. II):**`,
      `  - Directional Metal Conduits: Pure Copper wire (SE/East), Silver/Zinc (NE/North), Brass (West/NW), Lead strip (SW).`,
      `  - Elemental Color Therapy: Mint Green (North), Golden Saffron (East), Soft Coral/Pink (SE), Earthy Ochre (SW), Sky Blue/White (NE).`,
      `  - Sacred Yantras: 3D Siddha Meru Sri Yantra in NE, Kuber Yantra in North, Vastu Dosh Nivaran Yantra on Main Door.`,
    ].filter(Boolean).join("\n");
  } catch (_) {}
  }

  // 71. 27 Nakshatras Activation Years & Cosmic Awakening Dossier (Dr. Samir Tripathi & Nadi Shastra)
  let nakshatraActivationSummary = "";
  if (need("career", "progeny_children", "btr_verification")) {
  try {
    nakshatraActivationSummary = generateNakshatraActivationSummary(natalEphemeris, birthDate, evaluationDate);
  } catch (_) {}
  }

  // 73. Classical Birth Time Rectification (BTR) & Full Event Dasha Timeline
  let btrMasterSummary = "";
  if (need("btr_verification")) {
  try {
    btrMasterSummary = generateBtrMasterSummary(natalEphemeris, gender);
  } catch (_) {}
  }

  // 75. Classical Gochara Vedha & Real-Time Transit Telemetry (Phaladeepika Ch. 26)
  let gocharaVedhaSummary = "";
  if (need("career", "marriage", "remedies_health", "dasha_timing")) {
  try {
    const transitLines = gochar.transits.map((t) => {
      let statusIcon = "🟢";
      if (t.netEfficacy === "Obstructed (Vedha)") statusIcon = "⚠️ [VEDHA LOCKED]";
      else if (t.netEfficacy === "Shielded (Vipareeta Vedha)") statusIcon = "🛡️ [VIPAREETA SHIELDED]";
      else if (t.netEfficacy === "Inauspicious") statusIcon = "🔴 [INAUSPICIOUS]";
      else if (t.netEfficacy === "Full Auspicious") statusIcon = "✨ [FULL AUSPICIOUS]";

      const vedhaNote = t.isObstructed
        ? ` (Obstructed by ${t.obstructingPlanets.join(", ")} in House #${t.vedhaHouse})`
        : t.isVipareetaVedha
        ? ` (Shielded by ${t.shieldingPlanets.join(", ")})`
        : "";

      return `- **${t.name} (${t.symbol}):** House ${t.transitHouseFromMoon} from Moon (${t.transitRashiName}) • Net Efficacy: ${statusIcon} **${t.netEfficacy}**${vedhaNote} -> ${t.effectsSummary}`;
    });

    gocharaVedhaSummary = [
      `- **Natal Moon Sign:** ${gochar.natalMoonRashiName} • **Ascendant:** ${gochar.natalAscRashiName}`,
      `- **Active Sade Sati / Dhaiya:** **${gochar.sadeSati.statusTitle}** (${gochar.sadeSati.phaseName})`,
      `  - *Timing Window:* ${gochar.sadeSati.currentPhaseEndFormatted ? `Current phase ends: ${gochar.sadeSati.currentPhaseEndFormatted}` : "No active Sade Sati"} • ${gochar.sadeSati.remainingDurationFormatted || ""}`,
      `- **Jupiter (Guru) Transit Telemetry:** House ${gochar.guruHouseFromMoon} from Moon • Auspicious: ${gochar.guruGocharAuspicious ? "YES" : "No"}`,
      `- **Total Obstructed Transits (Vedha):** ${gochar.obstructedCount} | **Shielded Transits (Vipareeta Vedha):** ${gochar.shieldedCount}`,
      `- **Planetary Transit Breakdown:**`,
      ...transitLines,
    ].join("\n");
  } catch (_) {}
  }

  // 76. Acharya Vishnukripa Rahu & Ketu Conjunctions Master Dossier
  let rahuConjunctionsSummary = "";
  if (need("career", "marriage", "remedies_health", "spirituality")) {
  try {
    const rc = detectRahuConjunctions(natalEphemeris);
    const conjLines = rc.conjunctions.map((c) => {
      return `- 🌪️ **${c.node} + ${c.conjoinedPlanet} (${c.yogaName} / ${c.sanskritName}):** House ${c.house} (${c.signName}) at exact orb **${c.exactOrbDegrees}°** [${c.potencyTier}] • *Superpower:* ${c.signatureSuperpower} • *Psychology:* ${c.psychologicalImpact} • *Remedy:* ${c.shastricRemedies[0]}`;
    });

    rahuConjunctionsSummary = [
      `- **Total Nodal Conjunctions Detected:** **${rc.totalConjunctionsCount} Active Alignment(s)**`,
      `- **Karmic Evolution Summary:** ${rc.karmicEvolutionSummary}`,
      `- **Detailed Conjunction Profiles:**`,
      conjLines.length > 0 ? conjLines.join("\n") : "- No tight planetary conjunctions with Rahu or Ketu (Nodal axis operates primarily through house placement).",
    ].join("\n");
  } catch (_) {}
  }

  // 77. Kundli Life Report Complete Synthesis & Executive Pocket Blueprint
  let lifeReportSummary = "";
  if (need("career")) {
  try {
    const lr = calculateLaypersonReport({
      natalEphemeris,
      birthDate,
      location,
      name: "Native",
      gender,
    });
    lifeReportSummary = [
      `- **1-Page Executive Pocket Card:** ${lr.pocketCard.cosmicSignature} • Dominant Pillar: ${lr.pocketCard.dominantPillar} • Power Direction: ${lr.pocketCard.powerDirection}`,
      `- **Timeline of Destiny (Age Milestones):** Current Age ${lr.destinyTimeline.currentAge} -> Active Focus: **${lr.destinyTimeline.currentMilestone.title}** (${lr.destinyTimeline.currentMilestone.guidance})`,
      `- **Upcoming Future Golden Windows:** ${lr.destinyTimeline.futureWindows.map((w) => `Age ${w.age} (${w.title})`).join(" • ")}`,
      `- **The Sacred Partner Blueprint:** ${lr.sacredPartner.spousePersona} • Upapada Lagna in ${lr.sacredPartner.upapadaLagna.sign} (Harmony Score: ${lr.sacredPartner.upapadaLagna.harmonyScore}%)`,
      `- **Active Raja & Dhana Yogas & Indu Lagna:** Indu Lagna House #${lr.wealthYogas.induLagna.houseInD1} (${lr.wealthYogas.induLagna.sign}) -> ${lr.wealthYogas.induLagna.strategy}`,
      `- **Soul's Guardian Deity (Ishta Devata):** **${lr.ishtaDevata.ishtaDevataName}** • Sacred Mantra: **${lr.ishtaDevata.sacredMantra}** • Path: ${lr.ishtaDevata.spiritualPath}`,
    ].join("\n");
  } catch (_) {}
  }

  // 78. Classical Progeny, Children & Saptamsha (D-7) Santana Nirnaya Dossier
  let progenyMasterSummary = "";
  if (need("progeny_children")) {
  try {
    const pm = evaluateProgenyMaster(natalEphemeris, gender);
    const pregLines = pm.pregnancies.map((p) => {
      return `  - **${p.title} (D-7 House #${p.d7HouseNumber} in ${p.d7SignName}):** Ruler: ${p.d7Lord} (House #${p.d7LordPlacementHouse}, ${p.d7LordDignity}) • *Gender Tendency:* **${p.genderTendency}** (${p.genderConfidenceScore}% confidence) • *Vitality:* ${p.vitalityAndHealth} • *Bond:* **${p.parentChildSambandha.relationshipDynamic}** (${p.parentChildSambandha.description})`;
    });

    progenyMasterSummary = [
      `- **Primary Fertility Point (${pm.primarySphuta.sphutaType}):** ${pm.primarySphuta.signName} (${pm.primarySphuta.degreeFormatted}) • Navamsha: ${pm.primarySphuta.navamshaSignName} • Score: **${pm.primarySphuta.fecundityScore}%** [**${pm.primarySphuta.fecundityStatus}**]`,
      `  - *Classical Diagnostic:* ${pm.primarySphuta.classicalVerdict}`,
      `- **Secondary Theoretical Point (${pm.secondarySphuta.sphutaType}):** ${pm.secondarySphuta.signName} (${pm.secondarySphuta.degreeFormatted}) • Score: ${pm.secondarySphuta.fecundityScore}%`,
      `- **Saptamsha (D-7) Lagna:** **${pm.saptamshaLagna.signName}** (${pm.saptamshaLagna.isOddSign ? "Odd / Masculine Sign" : "Even / Feminine Sign"}) • Lord: ${pm.saptamshaLagna.lord} in House #${pm.saptamshaLagna.lordPlacementHouse}`,
      `- **Classical Manduka Gati Pregnancy Progression:** ${pm.saptamshaLagna.mandukaGatiMode}`,
      `- **Individual Child Pregnancies (D-7 Matrix):**`,
      ...pregLines,
      `- **Progeny Impediments & Lineage Safeguards:** Overall Lineage Verdict: **${pm.impediments.overallProgenyVerdict}**`,
      pm.impediments.hasEunuchTrineAffliction ? `  - ⚠️ *Eunuch Trine Alert:* Mercury/Saturn in D-7 trines (${pm.impediments.eunuchTrinePlanets.join(", ")}). Procreation requires spiritual pacification.` : "  - ✨ *Trine Integrity:* No eunuch or barren planet blockages on D-7 trines.",
      pm.impediments.hasDuttaPutraIndicator ? `  - 👶 *Dutta Putra Indicator:* ${pm.impediments.duttaPutraExplanation}` : "",
      pm.impediments.karmicCursesImpactingChildren.length > 0 ? `  - ⚠️ *Active BPHS Karmic Curses:* ${pm.impediments.karmicCursesImpactingChildren.join(", ")}` : "  - 🛡️ *Pūrva Janma Purity:* No active BPHS progeny curses.",
      `- **Authentic Classical Remedies (Santana Prapti Pariharas):**`,
      `  - *Primary Mantra:* **${pm.remedies.primaryMantra.name}** -> \`${pm.remedies.primaryMantra.sanskritMantra}\` (${pm.remedies.primaryMantra.prescription})`,
      `  - *Vedic Rituals:* ${pm.remedies.vedicRituals.join(" | ")}`,
      `  - *Charities & Seva:* ${pm.remedies.recommendedCharities.join(" | ")}`,
      `- **Executive Synthesis:** ${pm.executiveSynthesis}`,
    ].filter(Boolean).join("\n");
  } catch (_) {}
  }

  // 79. Lunar Astro Name Vibrational Energy & Parashara Planetary Maturation Ages (Deepanshu Giri)
  let lunarAstroNameSummary = "";
  if (need("name_phonetics")) {
  try {
    const ageReport = calculatePlanetaryMaturationTimeline(natalEphemeris, birthDate, evaluationDate);
    const activeName = "Seeker";
    const nameProfile = analyzeNameVibrationalEnergy(activeName);
    const nameCongruence = evaluateChartNameCongruence(activeName, natalEphemeris);

    const saturnAlert = ageReport.retrogradeAgeAlertDossier
      ? `  - **⚠️ SATURN MATURATION STATUS:** ${ageReport.retrogradeAgeAlertDossier}`
      : `  - **Active Milestone Theme:** ${ageReport.activeMilestone.planet} (${ageReport.activeMilestone.startAge}–${ageReport.activeMilestone.endAge} Yrs) • ${ageReport.activeMilestone.isRetrograde ? "VAKRI (RETROGRADE)" : "Direct"} • ${ageReport.activeMilestone.standardManifestation}`;

    lunarAstroNameSummary = [
      `- **Native Current Age:** **${ageReport.currentAge} Years Old**`,
      `- **Active Parashari Maturation Window (BPHS Ch. 45):** **${ageReport.activeMilestone.planet}** (Age ${ageReport.activeMilestone.startAge} to ${ageReport.activeMilestone.endAge}) • Theme: *${ageReport.activeMilestone.classicalSignification}*`,
      saturnAlert,
      `- **Upcoming Maturation Milestone:** **${ageReport.upcomingMilestone.planet}** (Age ${ageReport.upcomingMilestone.startAge} to ${ageReport.upcomingMilestone.endAge})`,
      `- **Lunar Astro Calling Name Vibration ("${activeName}"):**`,
      `  - **Primary Resonant Planets:** **${nameProfile.primaryPlanets.join(" + ")}** • Secondary: ${nameProfile.secondaryPlanets.join(" + ")}`,
      `  - **Acoustic Archetype:** **${nameProfile.archetypeName}**`,
      `  - **Ancestral Protection Shield:** ${nameProfile.ancestralShieldStatus ? "Active (Lineage Grace Shielded)" : "Standard Individual Karma"}`,
      `  - **Psychological Blueprint:** ${nameProfile.psychologicalBlueprint}`,
      `  - **Relationship Dynamics:** ${nameProfile.relationshipTendency}`,
      `  - **Career & Service Vector:** ${nameProfile.careerAndServiceVector}`,
      `  - **Predicted Chart Signatures:** ${nameProfile.predictedChartPlacements.join(" | ")}`,
      `- **Chart-to-Name Congruence Index:** **${nameCongruence.congruenceScore}% (${nameCongruence.harmonyStatus})**`,
      `  - *Lagna Resonance:* ${nameCongruence.resonanceWithLagnaLord}`,
      `  - *Moon Resonance:* ${nameCongruence.resonanceWithMoon}`,
      `  - *Overall Audit:* ${nameCongruence.overallAudit}`,
      `- **Vak Siddhi & Astrological Intuition Guideline:** ${ageReport.vakSiddhiIntuitionSummary}`,
      `- **Shastric Botanical / Living Upaya:** ${ageReport.activeMilestone.shastricRemedy}`,
    ].join("\n");
  } catch (_) {}
  }

  // 80. Paka Lagna, Annual House Progression, Rahu-Ketu Nuclear Bomb Effect & 9th House Bhagyodaya
  let annualActivationSummary = "";
  if (need("career")) {
  try {
    const masterAnnualReport = generateAnnualActivationMasterSummary(natalEphemeris, birthDate, evaluationDate);
    annualActivationSummary = masterAnnualReport.masterExecutiveSummary;
  } catch (_) {}
  }

  // 81. Medhaj Astro Gochara & Planetary Transits Suite (Sessions 52–60)
  let medhajGocharaSummary = "";
  if (need("career")) {
  try {
    const medhajReport = generateMedhajGocharaMasterReport(natalEphemeris, transitEphemeris, birthDate, evaluationDate);
    medhajGocharaSummary = medhajReport.masterExecutiveSummary;
  } catch (_) {}
  }

  // 82. Medhaj Astro Planetary Activations, 8/12 Manglik Yoga & 5 Geometric Sambandhas (Sessions 68–70)
  let medhajActivationSummary = "";
  if (need("career", "marriage")) {
  try {
    const medhajActReport = generateMedhajActivationMasterReport(natalEphemeris, birthDate, evaluationDate);
    medhajActivationSummary = medhajActReport.masterExecutiveSummary;
  } catch (_) {}
  }

  // 83. Medhaj Astro Arudha Lagna, Jyotirlinga, Tide Theory & Grand Raj Yogas (Sessions 75–79)
  let medhajArudhaSummary = "";
  if (need("career", "marriage")) {
  try {
    const medhajArudhaMaster = generateMedhajArudhaMasterReport(natalEphemeris, transitEphemeris, birthDate, evaluationDate);
    medhajArudhaSummary = medhajArudhaMaster.masterExecutiveSummary;
  } catch (_) {}
  }

  // 84. Medhaj Astro Baadhak Theory & Nodal Transits (Sessions 82, 84 & 85)
  let medhajBaadhakSummary = "";
  if (need("career", "marriage")) {
  try {
    const medhajBaadhakMaster = generateMedhajBaadhakMasterReport(natalEphemeris, transitEphemeris, birthDate, evaluationDate);
    medhajBaadhakSummary = medhajBaadhakMaster.masterExecutiveSummary;
  } catch (_) {}
  }

  // 85. Medhaj Astro Indu Lagna Wealth Masterclass (Sessions 86 & 87)
  let medhajInduLagnaSummary = "";
  if (need("career", "marriage")) {
  try {
    const medhajInduMaster = generateMedhajInduLagnaMasterReport(natalEphemeris, transitEphemeris, birthDate, evaluationDate);
    medhajInduLagnaSummary = medhajInduMaster.masterExecutiveSummary;
  } catch (_) {}
  }

  // 86. Medhaj Astro MKS, Rahu-Ketu Past Life Roots & Saturn Cosmic Law (Sessions 71, 72 & 74)
  let medhajMksPastLifeSummary = "";
  if (need("career", "marriage", "remedies_health", "spirituality")) {
  try {
    const medhajMksMaster = generateMedhajMksPastLifeMasterReport(natalEphemeris, birthDate, evaluationDate);
    medhajMksPastLifeSummary = medhajMksMaster.masterExecutiveSummary;
  } catch (_) {}
  }

  // 87. Medhaj Astro Rahu-Ketu Transit, Rohini Bhedana & Sacred Remedies (Sessions 83, 88 & 89)
  let medhajRahuKetuTransitSummary = "";
  if (need("career", "marriage", "remedies_health")) {
  try {
    const medhajNodalMaster = generateMedhajRahuKetuTransitMasterReport(natalEphemeris, transitEphemeris, birthDate, evaluationDate);
    medhajRahuKetuTransitSummary = medhajNodalMaster.masterExecutiveSummary;
  } catch (_) {}
  }

  // 88. Agni Transits in Fire Signs, Divine Lineage Triad & Dual Sign Matrix (Sessions 90, 91 & 92)
  let agniTransitLineageSummary = "";
  if (need("remedies_health", "spirituality")) {
  try {
    const agniMaster = generateAgniTransitLineageReport(natalEphemeris, transitEphemeris);
    agniTransitLineageSummary = agniMaster.executiveSummary;
  } catch (_) {}
  }

  // 89. Bhagya Bindu (Pars Fortuna) Triggers & Secret Code of Planets (Sessions 97 & 99)
  let bhagyaBinduSecretCodeSummary = "";
  if (need("remedies_health")) {
  try {
    const bbScMaster = generateBhagyaBinduSecretCodeReport(natalEphemeris, transitEphemeris);
    bhagyaBinduSecretCodeSummary = bbScMaster.synthesisSummary;
  } catch (_) {}
  }

  // 90. Lifestyle Remedies as a Way of Life & The 40-Day Rule (Session 41)
  let lifestyleRemediesWayOfLifeSummary = "";
  if (need("remedies_health")) {
  try {
    const lifestyleMaster = generateLifestyleRemediesReport(natalEphemeris);
    lifestyleRemediesWayOfLifeSummary = lifestyleMaster.masterDossierSummary;
  } catch (_) {}
  }

  // 91. Natal Panchanga Deep Blueprint, Dagdha Rashis & Yogi/Avayogi (Sessions 46, 47, 48, 49, 96, 98)
  let natalPanchangaDeepSummary = "";
  if (need("remedies_health")) {
  try {
    natalPanchangaDeepSummary = generateNatalPanchangaDeepReport(natalEphemeris);
  } catch (_) {}
  }

  // 92. Makara Rashi (Capricorn), Kurma Avatara Archetype & Saturn's 5-Fold Influence (Sessions 36, 37, 38)
  let makaraKurmaSaturnSummary = "";
  if (need("remedies_health")) {
  try {
    const makaraReport = generateMakaraKurmaMasterReport(natalEphemeris, birthDate.toISOString());
    makaraKurmaSaturnSummary = makaraReport.masterExecutiveSummary;
  } catch (_) {}
  }

  // 93. Kumbha Rashi (Aquarius), Bhrigu Bindu, Rahu Triad & Bhairava Shield (Sessions 39, 40)
  let kumbhaAquariusRahuSummary = "";
  if (need("remedies_health")) {
  try {
    const kumbhaReport = generateKumbhaAquariusMasterReport(natalEphemeris);
    kumbhaAquariusRahuSummary = kumbhaReport.holisticDossierSummary;
  } catch (_) {}
  }

  // 94. Meena Rashi (Pisces), Kalapurusha Script Overlay, Elemental Immunity & Special Drishti Matrix (Sessions 42-45)
  let meenaKalapurushaDrishtiSummary = "";
  if (need("remedies_health")) {
  try {
    const meenaReport = generateMeenaKalapurushaDrishtiMasterReport(natalEphemeris);
    meenaKalapurushaDrishtiSummary = meenaReport.holisticDossierSummary;
  } catch (_) {}
  }

  // 95. Planetary Dignities, Conscious Awareness vs. Blind Spot & Transit Geometric Axes (Sessions 80, 81)
  let uchhaNeechaAwarenessSummary = "";
  if (need("career", "remedies_health")) {
  try {
    const uchhaNeechaReport = generateUchhaNeechaAwarenessMasterReport(natalEphemeris, transitEphemeris);
    uchhaNeechaAwarenessSummary = uchhaNeechaReport.masterDossierSummary;
  } catch (_) {}
  }

  // 96. Three Rishis Modality Framework, Sacred Lineage Deities & Sign Lord Blind Spots (Sessions 93, 94 & 95)
  let rishiDrekkanaSummary = "";
  if (need("career", "remedies_health", "spirituality")) {
  try {
    const rishiDrekkanaReport = generateRishiDrekkanaMasterReport(natalEphemeris, evaluationDate);
    rishiDrekkanaSummary = rishiDrekkanaReport.masterDossierSummary;
  } catch (_) {}
  }

  const lines = [
    "### NATIVE'S COMPREHENSIVE VEDIC ASTROLOGICAL DOSSIER (B.V. RAMAN & PARASHARI STANDARD):",
    "- **Current Real-Time Consultation Date:** " + evaluationDate.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" }) + " (Year: " + evaluationDate.getFullYear() + ")",
    "- **Active Consultation / Current Transit Location:** " + (transitEphemeris.location?.cityName || location.cityName) + ((transitEphemeris.location?.country || location.country) ? ", " + (transitEphemeris.location?.country || location.country) : "") + " (Lat: " + (transitEphemeris.location?.latitude || location.latitude).toFixed(2) + "°, Lon: " + (transitEphemeris.location?.longitude || location.longitude).toFixed(2) + "°)",
    "- **Date & Time of Birth (Local Civil Time / जन्म समय):** " + localBirthStr,
    "- **Astronomical Calculation Epoch (UTC):** " + birthDate.toUTCString(),
    "- **Birth Location:** " + location.cityName + (location.country ? ", " + location.country : "") + " (Lat: " + location.latitude.toFixed(2) + "°, Lon: " + location.longitude.toFixed(2) + "°)",
    "- **Ayanamsha Model:** " + natalEphemeris.ayanamshaType + " (" + natalEphemeris.ayanamshaValue.toFixed(3) + "°)",
    "",
    ...(decisionGates ? [
      "#### 🎯 0. EXECUTIVE PRE-COMPUTED PREDICTIVE DECISION GATES (VERIFIED MATHEMATICAL TRUTHS):",
      "- 💼 **CAREER & WEALTH GATE:**",
      "  - 10th House: " + decisionGates.careerGate.tenthHouseSign + " | 10th Lord: " + decisionGates.careerGate.tenthLord + " in House " + decisionGates.careerGate.tenthLordHouse + " (" + decisionGates.careerGate.tenthLordDignity + ") | Occupants: " + (decisionGates.careerGate.tenthHouseOccupants.join(", ") || "None"),
      "  - Amatyakaraka (AmK): " + decisionGates.careerGate.amatyakaraka.planet + " in " + decisionGates.careerGate.amatyakaraka.rashi + " (House " + decisionGates.careerGate.amatyakaraka.house + ", " + decisionGates.careerGate.amatyakaraka.dignity + ")",
      "  - D10 Dashamsha 10th Lord: " + decisionGates.careerGate.d10TenthLord + " in " + decisionGates.careerGate.d10TenthLordRashi,
      "  - Double Transit Active on 10th/10th Lord: " + (decisionGates.careerGate.isDoubleTransitOn10th || decisionGates.careerGate.isDoubleTransitOn10thLord ? "YES (Active Catalyst)" : "NO (Standard)"),
      "  - Rajya Prapti / Dhana Potential: " + (decisionGates.careerGate.hasRajyaPraptiYoga ? "Strong Rajya Prapti Yoga Present" : "Standard Growth") + " | Active Dhana Houses: " + decisionGates.careerGate.activeDhanaHouses.join(", "),
      "  - Bhagyodaya Fortune Rise Ages: " + decisionGates.careerGate.primaryBhagyodayaAges.join(", ") + " Years",
      "  - **Career Verdict & Timing Window:** " + decisionGates.careerGate.careerVerdict + " -> **" + decisionGates.careerGate.timingWindow + "**",
      "",
      "- 💍 **MARRIAGE & RELATIONSHIP GATE:**",
      "  - 7th House: " + decisionGates.marriageGate.seventhHouseSign + " | 7th Lord: " + decisionGates.marriageGate.seventhLord + " in House " + decisionGates.marriageGate.seventhLordHouse + " (" + decisionGates.marriageGate.seventhLordDignity + ") | Occupants: " + (decisionGates.marriageGate.seventhHouseOccupants.join(", ") || "None"),
      "  - D9 Navamsha Lagna: " + decisionGates.marriageGate.d9LagnaSign + " (Occupants: " + (decisionGates.marriageGate.d9LagnaOccupants.join(", ") || "None") + ") | D9 7th Lord: " + decisionGates.marriageGate.d9SeventhLord + " in " + decisionGates.marriageGate.d9SeventhLordRashi,
      "  - Chara Darakaraka (DK): " + decisionGates.marriageGate.darakaraka.planet + " in " + decisionGates.marriageGate.darakaraka.rashi + " (House " + decisionGates.marriageGate.darakaraka.house + ") | Upapada Lagna (UL): " + decisionGates.marriageGate.upapadaLagnaRashi,
      "  - Double Transit Active on 7th/7th Lord: " + (decisionGates.marriageGate.isDoubleTransitOn7th || decisionGates.marriageGate.isDoubleTransitOn7thLord ? "YES (Marriage Gate Active)" : "NO (Maturity Focus)"),
      "  - Manglik Status: " + (decisionGates.marriageGate.isManglik ? (decisionGates.marriageGate.isManglikCancelled ? "Manglik Cancelled (" + decisionGates.marriageGate.manglikBhangaReason + ")" : "Active Manglik") : "Non-Manglik"),
      "  - Saturn/Ketu/Mars in D9 Lagna Fact: " + (decisionGates.marriageGate.delayIndicatorSaturnD9Lagna ? "Saturn in D9 Lagna -> Vilamba Vivaha (Delay to Age 28-32+), NOT Denial" : decisionGates.marriageGate.delayIndicatorKetuD9Lagna ? "Ketu in D9 Lagna -> Spiritual Connection" : "Normal Disposition"),
      "  - **Marriage Promise & Timing Window:** **" + decisionGates.marriageGate.marriagePromiseStatus + "** -> **" + decisionGates.marriageGate.timingWindow + "**",
      "  - Spouse Archetype: " + decisionGates.marriageGate.spouseProfile.temperament + " • Direction: " + decisionGates.marriageGate.spouseProfile.direction,
      "",
      "- 🩺 **HEALTH & VITALITY GATE:**",
      "  - Lagna Lord: " + decisionGates.healthGate.lagnaLord + " in House " + decisionGates.healthGate.lagnaLordHouse + " (" + decisionGates.healthGate.lagnaLordDignity + ") | Vitality: **" + decisionGates.healthGate.vitalityStatus + "**",
      "  - Viparita Raja Yogas: Harsha (" + (decisionGates.healthGate.hasHarshaYoga ? "YES" : "NO") + "), Sarala (" + (decisionGates.healthGate.hasSaralaYoga ? "YES" : "NO") + "), Vimala (" + (decisionGates.healthGate.hasVimalaYoga ? "YES" : "NO") + ")",
      "  - Dominant Tridosha Constitution: " + decisionGates.healthGate.primaryTridoshaDominance,
      "  - Prescribed Lifestyle Remedy: " + decisionGates.healthGate.vitalityPrescription,
      "",
      "- 🎓 **EDUCATION & CAREER STREAMS GATE:**",
      "  - 5th House Lord: " + decisionGates.educationGate.fifthLord + " in House " + decisionGates.educationGate.fifthLordHouse + " (" + decisionGates.educationGate.fifthLordDignity + ") | D24 5th Lord: " + decisionGates.educationGate.d24FifthLord,
      "  - Mercury Dignity: " + decisionGates.educationGate.mercuryDignity + " | Jupiter Dignity: " + decisionGates.educationGate.jupiterDignity,
      "  - Recommended Fields: **" + decisionGates.educationGate.recommendedStreams.join(", ") + "** | Exam Potential: **" + decisionGates.educationGate.competitiveExamPotential + "**",
      "",
    ] : []),
    ...(omniMatrix ? [
      "#### 🌐 0Z. 360° OMNI-ASPECT MATRIX & WEIGHTED PROBABILITY VECTORS (FULL-SPECTRUM SYNTHESIS):",
      "- **Deterministic Weighted Probability Scores across 5 Life Vectors:**",
      "  - 💼 **Career & Status:** **" + omniMatrix.lifeVectorScores.career.favorablePct + "% Favorable** vs **" + omniMatrix.lifeVectorScores.career.frictionPct + "% Friction** • Status: *" + omniMatrix.lifeVectorScores.career.statusTitle + "* | Window: **" + omniMatrix.lifeVectorScores.career.timingWindow + "**",
      "    - *Key Drivers:* " + omniMatrix.lifeVectorScores.career.primaryDrivers.join(" | "),
      "    - *Practical Action:* " + omniMatrix.lifeVectorScores.career.practicalAction,
      "  - 💰 **Wealth & Inflow:** **" + omniMatrix.lifeVectorScores.wealth.favorablePct + "% Favorable** vs **" + omniMatrix.lifeVectorScores.wealth.frictionPct + "% Friction** • Status: *" + omniMatrix.lifeVectorScores.wealth.statusTitle + "* | Window: **" + omniMatrix.lifeVectorScores.wealth.timingWindow + "**",
      "    - *Key Drivers:* " + omniMatrix.lifeVectorScores.wealth.primaryDrivers.join(" | "),
      "  - 💍 **Marriage & Relationships:** **" + omniMatrix.lifeVectorScores.relationships.favorablePct + "% Favorable** vs **" + omniMatrix.lifeVectorScores.relationships.frictionPct + "% Friction** • Status: *" + omniMatrix.lifeVectorScores.relationships.statusTitle + "*",
      "  - 🌿 **Vitality & Health:** **" + omniMatrix.lifeVectorScores.health.favorablePct + "% Favorable** vs **" + omniMatrix.lifeVectorScores.health.frictionPct + "% Friction** • Status: *" + omniMatrix.lifeVectorScores.health.statusTitle + "*",
      "  - 🧘 **Spiritual Mission:** **" + omniMatrix.lifeVectorScores.spirituality.favorablePct + "% Favorable** vs **" + omniMatrix.lifeVectorScores.spirituality.frictionPct + "% Friction** • Status: *" + omniMatrix.lifeVectorScores.spirituality.statusTitle + "*",
      "- **Planetary Nuance & Neecha-Vakri Inversions (Uttara Kalamrita 2.6):**",
      (omniMatrix.neechaVakriPlanets.filter((p) => p.isNeechaVakri || p.isUcchaVakri).map((p) => "  - 🔄 **" + p.name + " in " + p.signName + " (House " + p.house + "):** " + p.classicalVerdict + " -> *" + p.actionGuidance + "*").join("\n") || "  - All planets operating in normal direct/dignity parameters."),
      "- **Multi-Tier Combustion Nuance & Shastric Immunity Shields:**",
      (omniMatrix.combustionNuances.filter((c) => c.isCombust).map((c) => "  - 🔥 **" + c.name + " in " + c.signName + " (House " + c.house + "):** " + c.separationDeg + "° from Sun (" + c.combustionTier + ") • Exaltation Shield: " + (c.hasExaltationShield ? "YES (Active Immunity)" : "No") + " • D-9 Decoupled: " + (c.isD9Decoupled ? "YES (" + c.d9PlanetSign + " vs Sun in " + c.d9SunSign + ")" : "No") + " • Immunity Score: **" + c.immunityScore + "%** -> *" + c.effectiveVerdict + "*").join("\n") || "  - No major planetary combustions."),
      "- **Jaimini Argala & Virodhargala Synthesis (5th/9th Dispositor Resonance):**",
      "  - Status: " + (omniMatrix.argalaSynthesis.is5thObstructedBy9th ? "5th House Argala filtered by 9th House Virodha" : "Unobstructed Argala"),
      "  - Karmic Firewall Insight: " + omniMatrix.argalaSynthesis.karmicFirewallExplanation,
      "- **Double Transit Activation Gates (Jupiter & Saturn):**",
      "  - " + omniMatrix.doubleTransitGates.doubleTransitSummary,
      "- **Suggested Context-Aware Inquiries (Dynamic Prompt Chips):**",
      omniMatrix.suggestedFollowUpChips.map((c) => "  - Chip [" + c.category + "]: \"" + c.label + "\" -> Prompt: \"" + c.prompt + "\"").join("\n"),
      "",
    ] : []),
    "#### 🌟 1. CORE LAGNA & FUNCTIONAL ROLES:",
    "- **Native Gender (लिंग):** " + (gender === "female" ? "Female (स्त्री) ♀" : "Male (पुरुष) ♂"),
    "- **Gender Interpretive Directive:** " + (gender === "female" ? "Apply classical Stree Jataka principles (BPHS Ch. 80 / Varahamihira Ch. 22). When interpreting marriage, relationships, and spouse, treat Jupiter (Guru), 7th Lord, and 8th House (Mangalya Sthana / marital longevity) as primary indicators for husband. For progeny and motherhood, evaluate Kshetra Sphuta and 5th/9th houses." : "When interpreting marriage, relationships, and spouse, treat Venus (Shukra), 7th Lord, and Upapada Lagna (UL) as primary indicators for wife. For progeny and virility, evaluate Beeja Sphuta and 5th/9th houses."),
    "- **Ascendant (Lagna / लग्न):** " + ascRashi.englishName + " (" + ascRashi.sanskritName + ") at " + (ascLon % 30).toFixed(2) + "° • Ruling Lord: " + ascRashi.lord,
    "- **Moon Sign (Janma Rashi / चन्द्र राशि):** " + RASHI_NAMES[Math.floor(moonLon / 30)].englishName + " (" + RASHI_NAMES[Math.floor(moonLon / 30)].sanskritName + ") • Lord: " + RASHI_NAMES[Math.floor(moonLon / 30)].lord,
    "- **Moon Nakshatra:** " + (natalEphemeris.planets.Moon?.nakshatra.sanskritName || "") + " Pada " + (natalEphemeris.planets.Moon?.nakshatra.pada || 1) + " (Deity: " + (natalEphemeris.planets.Moon?.nakshatra.deity || "") + ", Lord: " + (natalEphemeris.planets.Moon?.nakshatra.lord || "") + ")",
    "- **Sun Sign (Surya Rashi):** " + RASHI_NAMES[Math.floor((natalEphemeris.planets.Sun?.siderealLongitude || 0) / 30)].englishName + " (" + RASHI_NAMES[Math.floor((natalEphemeris.planets.Sun?.siderealLongitude || 0) / 30)].sanskritName + ")",
    "- **Functional Lordship Matrix for this Lagna:**",
    functionalRolesFormatted,
    "",
    "#### 📜 1B. JANMA PANCHANGA (NATIVE'S 5 CELESTIAL LIMBS AT BIRTH — जन्म पञ्चाङ्ग):",
    `- **1. Janma Tithi (जन्म तिथि):** **${natalEphemeris.panchanga?.tithi?.name || "N/A"}** (${natalEphemeris.panchanga?.tithi?.paksha || ""} Paksha, #${natalEphemeris.panchanga?.tithi?.index || 1}) • Progress: ${natalEphemeris.panchanga?.tithi?.progressPercent?.toFixed(1) || 0}%`,
    `- **2. Janma Vara (जन्म वार / Birth Weekday):** **${natalEphemeris.panchanga?.vara?.name || "N/A"}** (Day Lord / Ruling Planet: **${natalEphemeris.panchanga?.vara?.lord || "N/A"}**)`,
    `- **3. Janma Nakshatra (जन्म नक्षत्र):** **${natalEphemeris.panchanga?.nakshatra?.sanskritName || natalEphemeris.planets.Moon?.nakshatra?.sanskritName || "N/A"} (Pada ${natalEphemeris.panchanga?.nakshatra?.pada || natalEphemeris.planets.Moon?.nakshatra?.pada || 1})** • Lord: **${natalEphemeris.panchanga?.nakshatra?.lord || natalEphemeris.planets.Moon?.nakshatra?.lord || "N/A"}** • Deity: ${natalEphemeris.panchanga?.nakshatra?.deity || natalEphemeris.planets.Moon?.nakshatra?.deity || "N/A"}`,
    `- **4. Janma Nitya Yoga (जन्म योग):** **${natalEphemeris.panchanga?.yoga?.name || "N/A"}** (Yoga #${natalEphemeris.panchanga?.yoga?.index || 1})`,
    `- **5. Janma Karana (जन्म करण):** **${natalEphemeris.panchanga?.karana?.name || "N/A"}** (Karana #${natalEphemeris.panchanga?.karana?.index || 1})`,
    natalEphemeris.panchanga?.masa ? `- **Janma Masa (वैदिक मास):** **${natalEphemeris.panchanga.masa}**` : "",
    "",
    "#### 🏛️ 2A. COMPLETE 12 HOUSES (BHAVA) OCCUPANCY & LORDSHIP MATRIX (HOUSES 1 TO 12):",
    twelveHousesFormatted.join("\n"),
    "",
    "#### 🪐 2B. NATAL PLANETARY POSITIONS (D1 KUNDLI HOUSES & EXACT DEGREES):",
    planetsSummary.join("\n"),
    "",
    "#### 🌑 2C. 11 CLASSICAL UPAGRAHAS & SUB-PLANETS (छाया ग्रह एवं उपग्रह स्थिति):",
    upagrahasFormatted.length > 0 ? upagrahasFormatted.join("\n") : "- Standard shadow points calculated.",
    "",
    "#### 🏛️ 2D. 15 CLASSICAL & SPECIAL LAGNAS MATRIX (सर्वविध लग्न स्थिति):",
    lagnasFormatted.length > 0 ? lagnasFormatted.join("\n") : "- Classical ascendants calculated.",
    "",
    ...(bhavaChalitSectionLines.length > 0 ? [
      "#### 🧭 2E. BHAVA CHALIT (SRIPATI PADDHATI) HOUSE SHIFTS, SANDHI ALERTS & KARAKAMSHA (KL) SUMMARY:",
      ...bhavaChalitSectionLines,
      "",
    ] : []),
    ...(panchadaSummary ? [
      "#### 🤝 3. PANCHA-DA MAITRI (5-FOLD RELATIONSHIP WITH SIGN DISPOSITOR):",
      panchadaSummary,
      "",
    ] : []),
    ...(ishtaKashtaSummary ? [
      "#### ⚖️ 4. ISHTA PHALA, KASHTA PHALA & RESIDENTIAL STRENGTH (0-60 SCALE):",
      ishtaKashtaSummary,
      "",
    ] : []),
    ...(!isFastUtilitySlice ? [
      "#### 📜 5. B.V. RAMAN 300 YOGAS & ACTIVATION TIMELINE:",
      "- **Currently Active Yogas in Running Dasha (" + (activeDasha ? activeDasha.mahadasha.name + "/" + activeDasha.antardasha.name : "N/A") + "):**",
      activeYogasFormatted,
      "",
      "- **Lifelong Constitutional & Archetypal Yogas:**",
      lifelongYogasFormatted,
      "",
      "- **Upcoming Yogas (Scheduled in Next Dasha Periods):**",
      upcomingYogasFormatted,
      "",
      "- **Cancelled Yogas / Neutralized Doshas (Bhanga Status):**",
      cancelledYogasFormatted,
      "",
    ] : []),
    "#### 👑 6. CURRENT VIMSHOTTARI DASHA TIMELINE:",
    activeDashaSection,
    "",
    ...(bhavaJudgementSummary ? [
      "#### 🏛️ 7. 12 BHAVAS TRIPARTITE JUDGEMENT (RAMAN HOW TO JUDGE A HOROSCOPE):",
      bhavaJudgementSummary,
      "",
    ] : []),
    ...(badhakaAvasthasSummary ? [
      "#### 🛡️ 8. BADHAKA STHANA & PLANETARY AVASTHAS (SCIENTIFIC HINDU ASTROLOGY):",
      badhakaAvasthasSummary,
      "",
    ] : []),
    ...(bhriguSummary ? [
      "#### 📜 9. BHRIGU NANDI NADI (BNN) & BHRIGU SARAL PADDHATI (BSP AGE TRIGGERS):",
      bhriguSummary,
      "",
    ] : []),
    "#### 💎 10. DIVISIONAL CHARTS (VARGAS):",
    "- **D9 Navamsha (Dharma, Marriage & Potential):** Lagna in " + d9Chart.ascendant.vargaRashi.englishName + " • Placements: " + d9Summary.join(", "),
    "- **D10 Dashamsha (Career, Profession & Power):** Lagna in " + d10Chart.ascendant.vargaRashi.englishName + " • Placements: " + d10Summary.join(", "),
    "",
    "#### ⚖️ 11. JAIMINI CHARA KARAKAS (SOUL & PURPOSE):",
    jaiminiSummary,
    "",
    ...(!isFastUtilitySlice ? [
      "#### ⚡ 12. SHADBALA (PLANETARY STRENGTHS & CAPACITY):",
      shadbalaSummary,
      "",
    ] : []),
    ...(ashtakavargaSummary ? [
      "#### 📊 13. ASHTAKAVARGA STRENGTH (BENEFIC POINTS):",
      ashtakavargaSummary,
      "",
    ] : []),
    "#### 🪐 14. SHANI SADE SATI & GOCHAR TRANSITS:",
    "- **Sade Sati Status:** " + gochar.sadeSati.statusTitle + " (" + gochar.sadeSati.phaseName + ")",
    "- **Saturn Transit Position:** House " + gochar.sadeSati.houseFromMoon + " from Natal Moon in " + gochar.sadeSati.saturnTransitRashi,
    "- **Remaining Duration:** " + (gochar.sadeSati.remainingDurationFormatted || "N/A"),
    gochar.sadeSati.currentPhaseEndFormatted ? "- Current Phase Ends: " + gochar.sadeSati.currentPhaseEndFormatted : "",
    gochar.sadeSati.totalCompletionFormatted ? "- Total Sade Sati Ends: " + gochar.sadeSati.totalCompletionFormatted : "",
    gochar.sadeSati.nextCycleStartFormatted ? "- Next Cycle Begins: " + gochar.sadeSati.nextCycleStartFormatted : "",
    "",
    "#### 📅 15. REAL-TIME TODAY'S LIVE PANCHANGA & MUHURTA (FOR ACTIVE CURRENT LOCATION):",
    livePanchangaSummary,
  ];

  // INTENT-BASED SELECTIVE DOSSIER SLICING (4x LATENCY & TOKEN OPTIMIZATION)
  if (normalizedIntent === "career") {
    lines.push(
      "",
      "#### ⏳ 21. CLASSICAL MULTI-DASHA & YOGINI DASHA DOSSIER:",
      multiDashaSummary,
      "",
      "#### 💼 61. JOB VS BUSINESS, CAREER ORIENTATION & D-10 DASAMSA PHALA DOSSIER (15 CLASSICAL RULES):",
      careerDossierSummary,
      "",
      "#### 🎓 20. K.N. RAO & NAVAL SINGH PLANETS & EDUCATION DOSSIER:",
      educationSummary,
      "",
      "#### ⚡ 17. K.N. RAO DOUBLE TRANSIT (DTP) & PAC-DARES REAL-TIME TIMING:",
      dtpSummary,
      "",
      "#### 💎 37. ACHARYA VENKATESHA SHARMA SARVARTHA CHINTAMANI (13 ADHYAYAS) DOSSIER:",
      chintamaniSummary,
      "",
      "#### 🌟 68. CLASSICAL VEDIC MASTER SUITE (INDU LAGNA, AGE TRIGGERS & BAADHAK DYNAMICS):",
      samirTripathiSummary,
      "",
      "#### 🌸 69. RASHI TULYA NAVAMSHA (RTN) & CROSS-VARGA PROJECTION DOSSIER:",
      rtnSummary,
      "",
      "#### 🌟 71. 27 NAKSHATRA ACTIVATION YEARS & COSMIC AWAKENING DOSSIER:",
      nakshatraActivationSummary,
      "",
      "#### ⚡ 75. CLASSICAL GOCHARA VEDHA (TRANSIT OBSTRUCTION & VIPAREETA SHIELDS) DOSSIER:",
      gocharaVedhaSummary,
      "",
      "#### 🌪️ 76. ACHARYA VISHNUKRIPA RAHU & KETU CONJUNCTIONS MASTER DOSSIER:",
      rahuConjunctionsSummary,
      "",
      "#### 📜 77. KUNDLI LIFE REPORT COMPLETE SYNTHESIS & EXECUTIVE BLUEPRINT DOSSIER:",
      lifeReportSummary,
      "",
      "#### ⚡ 80. PAKA LAGNA (OPERATING SELF), ANNUAL HOUSE PROGRESSION (VARSHA CHAKRA), NUCLEAR BOMB NODAL SQUARES & 9TH HOUSE BHAGYODAYA DOSSIER:",
      compactSummaryLines(annualActivationSummary, 12, 1600),
      "",
      "#### 🪐 81. CLASSICAL PLANETARY TRANSITS (GOCHARA), SOMATIC SADE SATI, CONTACT OVERLAYS & GENERATIONAL TELEMETRY DOSSIER:",
      compactSummaryLines(medhajGocharaSummary, 12, 1600),
      "",
      "#### ⚡ 82. PLANETARY ACTIVATIONS, 8/12 MANGLIK YOGA & 5 GEOMETRIC SAMBANDHAS DOSSIER:",
      compactSummaryLines(medhajActivationSummary, 12, 1600),
      "",
      "#### 🕉️ 83. ARUDHA LAGNA, CONNECTING JYOTIRLINGA, TIDE THEORY & GRAND RAJ YOGAS DOSSIER:",
      compactSummaryLines(medhajArudhaSummary, 12, 1600),
      "",
      "#### 🛡️ 84. BAADHAK THEORY, MULTI-LAGNA AUDIT & RAHU-KETU NODAL DYNAMICS DOSSIER:",
      compactSummaryLines(medhajBaadhakSummary, 12, 1600),
      "",
      "#### 💰 85. INDU LAGNA WEALTH & PROSPERITY MASTERCLASS DOSSIER:",
      compactSummaryLines(medhajInduLagnaSummary, 12, 1600),
      "",
      "#### 💀 86. MARANA KARAKA STHANA (MKS), PAST LIFE ROOTS & SATURN COSMIC LAW DOSSIER:",
      compactSummaryLines(medhajMksPastLifeSummary, 12, 1600),
      "",
      "#### 🌪️ 87. RAHU-KETU TRANSIT, ROHINI BHEDANA & REMEDIES DOSSIER:",
      compactSummaryLines(medhajRahuKetuTransitSummary, 12, 1600),
      "",
      "#### ⚖️ 95. PLANETARY DIGNITIES, CONSCIOUS AWARENESS VS. BLIND SPOT & TRANSIT GEOMETRIC AXES DOSSIER:",
      compactSummaryLines(uchhaNeechaAwarenessSummary, 12, 1600),
      "",
      "#### 🧘 96. THREE RISHIS MODALITY, SACRED LINEAGE DEITIES & SIGN LORD BLIND SPOTS DOSSIER:",
      compactSummaryLines(rishiDrekkanaSummary, 12, 1600),
      "",
      "#### ☸️ 97. BHARATIYA VIDYA BHAVAN (R.C. DADWAL) PREDICTIVE ASHTAKAVARGA, BAV DASHA/TRANSIT/MUHURTA & LAGNA RESILIENCE DOSSIER:",
      bvbAshtakavargaPredictiveSummary,
      "",
      "#### ✨ 98. MANOJ KAUSHIK (BVB) ASHTAKAVARGA SECRETS — 4 KHANDAS, 7 SAV PAIRINGS, PRASTARA SECRETS, ROTATED BAV DASHA, SADE SATI MOON BAV & SHODHYA PINDA MOD-27 NAKSHATRA TRIGGERS:",
      kaushikAshtakavargaSecretsSummary,
      "",
      "#### 📊 99. V.P. GOEL (BVB / SARAL JYOTISH) ASHTAKAVARGA ON DIVISIONAL CHARTS — PERSONAL D1 BASELINES, D9 PRARABDHA, D10 CAREER, D60 SENSITIVITY & VARGA BAV DASHA FILTER:",
      goelVargaAshtakavargaSummary,
      "",
      "#### ⏳ 100. V.P. GOEL THREE STAGES OF LIFE (CHILDHOOD H1–4, MIDDLE AGE H5–8, OLD AGE H9–12) & CLASSICAL IDEAL HOUSE BINDUS (25..16 = 337):",
      goelLifeStagesSummary
    );
  } else if (normalizedIntent === "marriage") {
    lines.push(
      "",
      "#### ⏳ 21. CLASSICAL MULTI-DASHA & YOGINI DASHA DOSSIER:",
      multiDashaSummary,
      "",
      "#### ⚡ 17. K.N. RAO DOUBLE TRANSIT (DTP) & PAC-DARES REAL-TIME TIMING:",
      dtpSummary,
      "",
      "#### 💍 63. MASTER MULTI-VARGA MARRIAGE, SPOUSE COMPLEXION & SEPARATION SHIELDS (STRI JATAKA) DOSSIER:",
      marriageMasterSummary,
      "",
      "#### 💍 18. K.N. RAO TIMING OF MARRIAGE (3-TIER PREDICTIVE FILTER):",
      marriageSummary,
      "",
      "#### 💘 64. LOVE AFFAIRS, ELOPEMENT, SEXUAL VITALITY & YOGINI DASHA (STRI JATAKA) DOSSIER:",
      relationshipAffairsSummary,
      "",
      "#### 🕊️ 65. BHRIGU NANDI NADI, VIVAH SAHAM & RASHI TULYA NAVAMSHA DOSSIER:",
      bhriguNadiSummary,
      "",
      "#### 🌸 69. RASHI TULYA NAVAMSHA (RTN) & CROSS-VARGA PROJECTION DOSSIER:",
      rtnSummary,
      "",
      "#### 🌺 38. STRI JATAKA (FEMALE HOROSCOPY & TRIMSAMSHA) DOSSIER:",
      striJatakaSummary,
      "",
      "#### 🔱 74. BPHS KARMIC CURSES (CH. 83) & ARISHTA JANMA SHĀNTIS (CH. 85–96) DOSSIER:",
      bphsKarmicSummary,
      "",
      "#### ⚡ 75. CLASSICAL GOCHARA VEDHA (TRANSIT OBSTRUCTION & VIPAREETA SHIELDS) DOSSIER:",
      gocharaVedhaSummary,
      "",
      "#### 🌪️ 76. ACHARYA VISHNUKRIPA RAHU & KETU CONJUNCTIONS MASTER DOSSIER:",
      rahuConjunctionsSummary,
      "",
      "#### ⚡ 82. PLANETARY ACTIVATIONS, 8/12 MANGLIK YOGA & 5 GEOMETRIC SAMBANDHAS DOSSIER:",
      compactSummaryLines(medhajActivationSummary, 12, 1600),
      "",
      "#### 🕉️ 83. ARUDHA LAGNA, CONNECTING JYOTIRLINGA, TIDE THEORY & GRAND RAJ YOGAS DOSSIER:",
      compactSummaryLines(medhajArudhaSummary, 12, 1600),
      "",
      "#### 🛡️ 84. BAADHAK THEORY, MULTI-LAGNA AUDIT & RAHU-KETU NODAL DYNAMICS DOSSIER:",
      compactSummaryLines(medhajBaadhakSummary, 12, 1600),
      "",
      "#### 💰 85. INDU LAGNA WEALTH & PROSPERITY MASTERCLASS DOSSIER:",
      compactSummaryLines(medhajInduLagnaSummary, 12, 1600),
      "",
      "#### 💀 86. MARANA KARAKA STHANA (MKS), PAST LIFE ROOTS & SATURN COSMIC LAW DOSSIER:",
      compactSummaryLines(medhajMksPastLifeSummary, 12, 1600),
      "",
      "#### 🌪️ 87. RAHU-KETU TRANSIT, ROHINI BHEDANA & REMEDIES DOSSIER:",
      compactSummaryLines(medhajRahuKetuTransitSummary, 12, 1600),
      "",
      "#### 📊 99. V.P. GOEL (BVB / SARAL JYOTISH) ASHTAKAVARGA ON DIVISIONAL CHARTS — PERSONAL D1 BASELINES, D9 PRARABDHA, D10 CAREER, D60 SENSITIVITY & VARGA BAV DASHA FILTER:",
      goelVargaAshtakavargaSummary,
      "",
      "#### ⏳ 100. V.P. GOEL THREE STAGES OF LIFE (CHILDHOOD H1–4, MIDDLE AGE H5–8, OLD AGE H9–12) & CLASSICAL IDEAL HOUSE BINDUS (25..16 = 337):",
      goelLifeStagesSummary
    );
  } else if (normalizedIntent === "progeny_children") {
    lines.push(
      "",
      "#### ⏳ 21. CLASSICAL MULTI-DASHA & YOGINI DASHA DOSSIER:",
      multiDashaSummary,
      "",
      "#### 👶 78. PROGENY, CHILDREN & SAPTAMSHA (D-7) SANTANA NIRNAYA DOSSIER:",
      progenyMasterSummary,
      "",
      "#### 🔱 74. BPHS KARMIC CURSES (CH. 83) & ARISHTA JANMA SHĀNTIS (CH. 85–96) DOSSIER:",
      bphsKarmicSummary,
      "",
      "#### 🎓 20. K.N. RAO & NAVAL SINGH PLANETS & EDUCATION DOSSIER:",
      educationSummary,
      "",
      "#### 🤰 66. ADHANA KUNDALI (CONCEPTION CHART) & 10-MONTH FOETAL GESTATION DOSSIER:",
      adhanaSummary,
      "",
      "#### ⚡ 17. K.N. RAO DOUBLE TRANSIT (DTP) & PAC-DARES REAL-TIME TIMING:",
      dtpSummary,
      "",
      "#### 🌟 71. 27 NAKSHATRA ACTIVATION YEARS & COSMIC AWAKENING DOSSIER:",
      nakshatraActivationSummary
    );
  } else if (normalizedIntent === "name_phonetics") {
    lines.push(
      "",
      "#### 🔤 67. VEDIC NAME DECODING, SVARA JYOTISH & CALLING NAME PHONETICS DOSSIER:",
      nameSummary,
      "",
      "#### 🪷 79. ASTRO-PHONETIC NAME VIBRATIONAL ENERGY & PARASHARA PLANETARY MATURATION AGES DOSSIER:",
      lunarAstroNameSummary
    );
  } else if (normalizedIntent === "btr_verification") {
    lines.push(
      "",
      "#### ⏱️ 73. CLASSICAL BIRTH TIME RECTIFICATION (BTR), PRANAPADA, KUNDA, TATTVA & FULL EVENT DASHA TIMELINE:",
      btrMasterSummary,
      "",
      "#### 🎯 42. VEDIC ASTROLOGY AND PREDICTIONS (MULTI-TIER EVENT FORECASTING & MILESTONES) DOSSIER:",
      vedicPredictionsSummary,
      "",
      "#### 🤰 66. ADHANA KUNDALI (CONCEPTION CHART) & 10-MONTH FOETAL GESTATION DOSSIER:",
      adhanaSummary,
      "",
      "#### ⚡ 17. K.N. RAO DOUBLE TRANSIT (DTP) & PAC-DARES REAL-TIME TIMING:",
      dtpSummary,
      "",
      "#### 🌟 19. K.N. RAO ADVANCED PREDICTIVE TECHNIQUES (SATURN-VENUS & SPHUTAS):",
      techniquesSummary,
      "",
      "#### 🌟 71. 27 NAKSHATRA ACTIVATION YEARS & COSMIC AWAKENING DOSSIER:",
      nakshatraActivationSummary
    );
  } else if (normalizedIntent === "panchang_muhurta") {
    lines.push(
      "",
      "#### 🌸 70. CLASSICAL DAILY VEDIC PANCHANGA & ASTRO GUIDANCE DOSSIER:",
      samirPanchangSummary,
      "",
      "#### 🔮 59. SRI NEELAKANTA PRASNA TANTRA 16 TAJIK YOGAS & 12 SAHAMS DOSSIER:",
      prasnaTantraSummary,
      "",
      "#### 🔮 34. PRASNA MARGA (32 ADHYAYAS) & PRASNA ARUDHA PHALA DOSSIER:",
      prasnaMargaSummary
    );
  } else if (normalizedIntent === "vastu") {
    lines.push(
      "",
      "#### 🏛️ 72. CLASSICAL VĀSTU ŚĀSTRA, 81-GRID PURUSHA MANDALA & JAIMINI ARUDHA DIRECTIONAL DOSSIER:",
      vastuSummary,
      "",
      "#### 📊 99. V.P. GOEL (BVB / SARAL JYOTISH) ASHTAKAVARGA ON DIVISIONAL CHARTS — PERSONAL D1 BASELINES, D9 PRARABDHA, D10 CAREER, D60 SENSITIVITY & VARGA BAV DASHA FILTER:",
      goelVargaAshtakavargaSummary,
      "",
      "#### ⏳ 100. V.P. GOEL THREE STAGES OF LIFE (CHILDHOOD H1–4, MIDDLE AGE H5–8, OLD AGE H9–12) & CLASSICAL IDEAL HOUSE BINDUS (25..16 = 337):",
      goelLifeStagesSummary
    );
  } else if (normalizedIntent === "ashtakavarga") {
    lines.push(
      "",
      "#### ☸️ 97. BHARATIYA VIDYA BHAVAN (R.C. DADWAL) PREDICTIVE ASHTAKAVARGA, BAV DASHA/TRANSIT/MUHURTA & LAGNA RESILIENCE DOSSIER:",
      bvbAshtakavargaPredictiveSummary,
      "",
      "#### ✨ 98. MANOJ KAUSHIK (BVB) ASHTAKAVARGA SECRETS — 4 KHANDAS, 7 SAV PAIRINGS, PRASTARA SECRETS, ROTATED BAV DASHA, SADE SATI MOON BAV & SHODHYA PINDA MOD-27 NAKSHATRA TRIGGERS:",
      kaushikAshtakavargaSecretsSummary,
      "",
      "#### 📊 99. V.P. GOEL (BVB / SARAL JYOTISH) ASHTAKAVARGA ON DIVISIONAL CHARTS — PERSONAL D1 BASELINES, D9 PRARABDHA, D10 CAREER, D60 SENSITIVITY & VARGA BAV DASHA FILTER:",
      goelVargaAshtakavargaSummary,
      "",
      "#### ⏳ 100. V.P. GOEL THREE STAGES OF LIFE (CHILDHOOD H1–4, MIDDLE AGE H5–8, OLD AGE H9–12) & CLASSICAL IDEAL HOUSE BINDUS (25..16 = 337):",
      goelLifeStagesSummary
    );
  } else if (normalizedIntent === "dasha_timing") {
    lines.push(
      "",
      "#### ⏳ 21. CLASSICAL MULTI-DASHA & YOGINI DASHA DOSSIER:",
      multiDashaSummary,
      "",
      "#### ⚡ 17. K.N. RAO DOUBLE TRANSIT (DTP) & PAC-DARES REAL-TIME TIMING:",
      dtpSummary,
      "",
      "#### ⚡ 75. CLASSICAL GOCHARA VEDHA (TRANSIT OBSTRUCTION & VIPAREETA SHIELDS) DOSSIER:",
      gocharaVedhaSummary,
      "",
      "#### ☸️ 97. BHARATIYA VIDYA BHAVAN (R.C. DADWAL) PREDICTIVE ASHTAKAVARGA, BAV DASHA/TRANSIT/MUHURTA & LAGNA RESILIENCE DOSSIER:",
      bvbAshtakavargaPredictiveSummary,
      "",
      "#### ✨ 98. MANOJ KAUSHIK (BVB) ASHTAKAVARGA SECRETS — 4 KHANDAS, 7 SAV PAIRINGS, PRASTARA SECRETS, ROTATED BAV DASHA, SADE SATI MOON BAV & SHODHYA PINDA MOD-27 NAKSHATRA TRIGGERS:",
      kaushikAshtakavargaSecretsSummary,
      "",
      "#### 📊 99. V.P. GOEL (BVB / SARAL JYOTISH) ASHTAKAVARGA ON DIVISIONAL CHARTS — PERSONAL D1 BASELINES, D9 PRARABDHA, D10 CAREER, D60 SENSITIVITY & VARGA BAV DASHA FILTER:",
      goelVargaAshtakavargaSummary,
      "",
      "#### ⏳ 100. V.P. GOEL THREE STAGES OF LIFE (CHILDHOOD H1–4, MIDDLE AGE H5–8, OLD AGE H9–12) & CLASSICAL IDEAL HOUSE BINDUS (25..16 = 337):",
      goelLifeStagesSummary
    );
  } else if (normalizedIntent === "spirituality") {
    lines.push(
      "",
      "#### ⏳ 21. CLASSICAL MULTI-DASHA & YOGINI DASHA DOSSIER:",
      multiDashaSummary,
      "",
      "#### 🧘 55. MAHARSHI PATANJALI YOGA SUTRAS & CHAKRA SADHANA DOSSIER:",
      patanjaliYogaSummary,
      "",
      "#### 💎 54. D-60 SHASHTIAMSHA (60 DEITIES & SANCHITA KARMA) & BCP AGE WHEEL DOSSIER:",
      shashtiamshaBcpSummary,
      "",
      "#### 🔱 74. BPHS KARMIC CURSES (CH. 83) & ARISHTA JANMA SHĀNTIS (CH. 85–96) DOSSIER:",
      bphsKarmicSummary,
      "",
      "#### 🌪️ 76. ACHARYA VISHNUKRIPA RAHU & KETU CONJUNCTIONS MASTER DOSSIER:",
      rahuConjunctionsSummary,
      "",
      "#### 💀 86. MARANA KARAKA STHANA (MKS), PAST LIFE ROOTS & SATURN COSMIC LAW DOSSIER:",
      compactSummaryLines(medhajMksPastLifeSummary, 12, 1600),
      "",
      "#### 🔥 88. AGNI TRANSITS IN FIRE SIGNS, DIVINE LINEAGE TRIAD & DUAL-SIGN DEGREE BIFURCATION DOSSIER:",
      compactSummaryLines(agniTransitLineageSummary, 12, 1600),
      "",
      "#### 🧘 96. THREE RISHIS MODALITY, SACRED LINEAGE DEITIES & SIGN LORD BLIND SPOTS DOSSIER:",
      compactSummaryLines(rishiDrekkanaSummary, 12, 1600)
    );
  } else if (normalizedIntent === "remedies_health") {
    lines.push(
      "",
      "#### 🌿 40. SUGAM JYOTISH (PRACTICAL PREDICTIVE MANUAL & EVERYDAY REMEDIES) DOSSIER:",
      sugamJyotishSummary,
      "",
      "#### 🧘 55. MAHARSHI PATANJALI YOGA SUTRAS & CHAKRA SADHANA DOSSIER:",
      patanjaliYogaSummary,
      "",
      "#### 🏰 56. CLASSICAL KOTA CHAKRA & DASHA-LORD TRANSIT DEFENSE DOSSIER:",
      kotaChakraSummary,
      "",
      "#### 🌟 57. DR. B.V. RAMAN 300 IMPORTANT COMBINATIONS & LAL KITAB TEVA DOSSIER:",
      raman300Summary,
      "",
      "#### 💎 54. D-60 SHASHTIAMSHA (60 DEITIES & SANCHITA KARMA) & BCP AGE WHEEL DOSSIER:",
      shashtiamshaBcpSummary,
      "",
      "#### 🔱 74. BPHS KARMIC CURSES (CH. 83) & ARISHTA JANMA SHĀNTIS (CH. 85–96) DOSSIER:",
      bphsKarmicSummary,
      "",
      "#### ⚡ 75. CLASSICAL GOCHARA VEDHA (TRANSIT OBSTRUCTION & VIPAREETA SHIELDS) DOSSIER:",
      gocharaVedhaSummary,
      "",
      "#### 🌪️ 76. ACHARYA VISHNUKRIPA RAHU & KETU CONJUNCTIONS MASTER DOSSIER:",
      rahuConjunctionsSummary,
      "",
      "#### 💀 86. MARANA KARAKA STHANA (MKS), PAST LIFE ROOTS & SATURN COSMIC LAW DOSSIER:",
      compactSummaryLines(medhajMksPastLifeSummary, 12, 1600),
      "",
      "#### 🌪️ 87. RAHU-KETU TRANSIT, ROHINI BHEDANA & REMEDIES DOSSIER:",
      compactSummaryLines(medhajRahuKetuTransitSummary, 12, 1600),
      "",
      "#### 🔥 88. AGNI TRANSITS IN FIRE SIGNS, DIVINE LINEAGE TRIAD & DUAL-SIGN DEGREE BIFURCATION DOSSIER:",
      compactSummaryLines(agniTransitLineageSummary, 12, 1600),
      "",
      "#### 🎯 89. BHAGYA BINDU (PARS FORTUNA) & SECRET CODE OF PLANETS DOSSIER:",
      compactSummaryLines(bhagyaBinduSecretCodeSummary, 12, 1600),
      "",
      "#### 🌿 90. ASTROLOGICAL REMEDIES AS A WAY OF LIFE & THE 40-DAY RULE:",
      compactSummaryLines(lifestyleRemediesWayOfLifeSummary, 12, 1600),
      "",
      "#### 🌌 91. NATAL PANCHANGA DEEP BLUEPRINT, DAGDHA RASHIS, YOGI/AVAYOGI & VISHNU ARMOR:",
      compactSummaryLines(natalPanchangaDeepSummary, 12, 1600),
      "",
      "#### 🐢 92. MAKARA RASHI (CAPRICORN), KURMA AVATARA, SATURN'S 5-FOLD REACH & KALI YUGA REDEMPTION:",
      compactSummaryLines(makaraKurmaSaturnSummary, 12, 1600),
      "",
      "#### 🏺 93. KUMBHA RASHI (AQUARIUS), BHRIGU BINDU, RAHU TRIAD & BHAIRAVA SHIELD:",
      compactSummaryLines(kumbhaAquariusRahuSummary, 12, 1600),
      "",
      "#### 🐟 94. MEENA RASHI (PISCES), KALAPURUSHA SCRIPT OVERLAY, ELEMENTAL IMMUNITY & SPECIAL DRISHTI MATRIX:",
      compactSummaryLines(meenaKalapurushaDrishtiSummary, 12, 1600),
      "",
      "#### ⚖️ 95. PLANETARY DIGNITIES, CONSCIOUS AWARENESS VS. BLIND SPOT & TRANSIT GEOMETRIC AXES DOSSIER:",
      compactSummaryLines(uchhaNeechaAwarenessSummary, 12, 1600),
      "",
      "#### 🧘 96. THREE RISHIS MODALITY, SACRED LINEAGE DEITIES & SIGN LORD BLIND SPOTS DOSSIER:",
      compactSummaryLines(rishiDrekkanaSummary, 12, 1600),
      "",
      "#### ☸️ 97. BHARATIYA VIDYA BHAVAN (R.C. DADWAL) PREDICTIVE ASHTAKAVARGA, BAV DASHA/TRANSIT/MUHURTA & LAGNA RESILIENCE DOSSIER:",
      bvbAshtakavargaPredictiveSummary,
      "",
      "#### ✨ 98. MANOJ KAUSHIK (BVB) ASHTAKAVARGA SECRETS — 4 KHANDAS, 7 SAV PAIRINGS, PRASTARA SECRETS, ROTATED BAV DASHA, SADE SATI MOON BAV & SHODHYA PINDA MOD-27 NAKSHATRA TRIGGERS:",
      kaushikAshtakavargaSecretsSummary,
      "",
      "#### 📊 99. V.P. GOEL (BVB / SARAL JYOTISH) ASHTAKAVARGA ON DIVISIONAL CHARTS — PERSONAL D1 BASELINES, D9 PRARABDHA, D10 CAREER, D60 SENSITIVITY & VARGA BAV DASHA FILTER:",
      goelVargaAshtakavargaSummary,
      "",
      "#### ⏳ 100. V.P. GOEL THREE STAGES OF LIFE (CHILDHOOD H1–4, MIDDLE AGE H5–8, OLD AGE H9–12) & CLASSICAL IDEAL HOUSE BINDUS (25..16 = 337):",
      goelLifeStagesSummary
    );
  } else {
    // INTENT === "all": FULL ENCYCLOPEDIC DOSSIER (compacted safely to stay well below API caps)
    lines.push(
      "",
      "#### 👶 15B. NATAL PANCHANGA AT BIRTH (HISTORICAL BIRTH RECORD):",
      `- **Birth Tithi:** ${natalEphemeris.panchanga.tithi.name} (${natalEphemeris.panchanga.tithi.paksha} Paksha)${natalEphemeris.panchanga.tithi.endTime ? ` (Ends at: ${natalEphemeris.panchanga.tithi.endTime}${natalEphemeris.panchanga.tithi.remainingFormatted ? `, ${natalEphemeris.panchanga.tithi.remainingFormatted}` : ""})` : ""}`,
      `- **Birth Nakshatra:** ${natalEphemeris.panchanga.nakshatra.sanskritName} Pada ${natalEphemeris.panchanga.nakshatra.pada} (Lord: ${natalEphemeris.panchanga.nakshatra.lord})${natalEphemeris.panchanga.nakshatra.endTime ? ` (Ends at: ${natalEphemeris.panchanga.nakshatra.endTime})` : ""}`,
      "- **Birth Vara (Weekday):** " + natalEphemeris.panchanga.vara.name + " (Ruler: " + natalEphemeris.panchanga.vara.lord + ")",
      "- **Birth Yoga:** " + natalEphemeris.panchanga.yoga.name,
      "- **Birth Karana:** " + natalEphemeris.panchanga.karana.name,
      "",
      "#### ☸️ 16. K.N. RAO KARMA, REBIRTH & PURVA PUNYA DOSSIER:",
      compactSummaryLines(karmaSummary, 14, 1800),
      "",
      "#### ⚡ 17. K.N. RAO DOUBLE TRANSIT (DTP) & PAC-DARES REAL-TIME TIMING:",
      compactSummaryLines(dtpSummary, 14, 1800),
      "",
      "#### 💍 18. K.N. RAO TIMING OF MARRIAGE (3-TIER PREDICTIVE FILTER):",
      compactSummaryLines(marriageSummary, 14, 1800),
      "",
      "#### 🌟 19. K.N. RAO ADVANCED PREDICTIVE TECHNIQUES (SATURN-VENUS & SPHUTAS):",
      compactSummaryLines(techniquesSummary, 14, 1800),
      "",
      "#### 🎓 20. K.N. RAO & NAVAL SINGH PLANETS & EDUCATION DOSSIER:",
      compactSummaryLines(educationSummary, 14, 1800),
      "",
      "#### ⏳ 21. CLASSICAL MULTI-DASHA & YOGINI DASHA DOSSIER:",
      compactSummaryLines(multiDashaSummary, 14, 1800),
      "",
      "#### 📜 22. PRIMORDIAL PARASHARI BPHS CORE DOSSIER:",
      compactSummaryLines(bphsSummary, 12, 1500),
      "",
      "#### 👑 23. ACHARYA VARAHAMIHIRA BRIHAT JATAKA DOSSIER:",
      compactSummaryLines(bjSummary, 12, 1500),
      "",
      "#### 🐢 24. ACHARYA VARAHAMIHIRA BRIHAT SAMHITA DOSSIER (KURMA CHAKRA & GEMS):",
      compactSummaryLines(bsSummary, 35, 3500),
      "",
      "#### 📜 25. DEVA KERALAM (CHANDRA KALA NADI) 150 NADI AMSHAS DOSSIER:",
      compactSummaryLines(dkSummary, 12, 1500),
      "",
      "#### 🦜 26. DOCTRINES OF SUKA NADI (MAHARSHI SHUKACHARYA) DOSSIER:",
      compactSummaryLines(sukaSummary, 12, 1500),
      "",
      "#### 📜 27. MAHARSHI JAIMINI UPADESHA SUTRAS (COMPLETE 4 ADHYAYAS) DOSSIER:",
      compactSummaryLines(jsSummary, 12, 1500),
      "",
      "#### ☀️ 28. GAYATRI JYOTISH (SAVITA SOLAR RESONANCE & 24 AKSHARAS) DOSSIER:",
      compactSummaryLines(gayatriSummary, 12, 1500),
      "",
      "#### 🏛️ 29. ACHARYA GANESH KAVI JATAKA ALANKARA (1613 CE) DOSSIER:",
      compactSummaryLines(alankaraSummary, 12, 1500),
      "",
      "#### 📖 30. DR. B.V. RAMAN JATAK NIRNAY (HOW TO JUDGE A HOROSCOPE 1 & 2) DOSSIER:",
      compactSummaryLines(nirnaySummary, 12, 1500),
      "",
      "#### 🌺 31. VAIDYANATHA DIKSHITA JATAKA PARIJATA (VOLS 1-3, 18 ADHYAYAS) DOSSIER:",
      compactSummaryLines(parijataSummary, 12, 1500),
      "",
      "#### 📜 32. MAHARAJA KALYANA VARMA SARAVALI (45 ADHYAYAS) DOSSIER:",
      compactSummaryLines(saravaliSummary, 12, 1500),
      "",
      "#### 📖 33. ACHARYA MANTRESWARA PHALADEEPIKA (28 ADHYAYAS) DOSSIER:",
      compactSummaryLines(phaladeepikaSummary, 12, 1500),
      "",
      "#### 🔮 34. PRASNA MARGA (32 ADHYAYAS) & PRASNA ARUDHA PHALA DOSSIER:",
      compactSummaryLines(prasnaMargaSummary, 12, 1500),
      "",
      "#### 🌧️ 35. ACHARYA SADANANDA SAMHITA SKANDHA (MUNDANE & ASTROMETEOROLOGY) DOSSIER:",
      compactSummaryLines(samhitaSummary, 12, 1500),
      "",
      "#### 📜 36. ACHARYA RAMADAYALU SANKETANIDHI (9 SANKETAS) DOSSIER:",
      compactSummaryLines(sanketanidhiSummary, 12, 1500),
      "",
      "#### 💎 37. ACHARYA VENKATESHA SHARMA SARVARTHA CHINTAMANI (13 ADHYAYAS) DOSSIER:",
      compactSummaryLines(chintamaniSummary, 12, 1500),
      "",
      "#### 🌺 38. STRI JATAKA (FEMALE HOROSCOPY & TRIMSAMSHA) DOSSIER:",
      compactSummaryLines(striJatakaSummary, 12, 1500),
      "",
      "#### ⭐ 39. MAHARSHI SATYACHARYA SATYA JATAKA (DHRUVA NADI) DOSSIER:",
      compactSummaryLines(satyaJatakaSummary, 12, 1500),
      "",
      "#### 🌿 40. SUGAM JYOTISH (PRACTICAL PREDICTIVE MANUAL & EVERYDAY REMEDIES) DOSSIER:",
      compactSummaryLines(sugamJyotishSummary, 12, 1500),
      "",
      "#### 📜 41. MAHAKAVI KALIDASA UTTARA KALAMRITA (VRY, SHUKRA-SHANI PARADOX & KARAKATVA) DOSSIER:",
      compactSummaryLines(uttaraKalamritaSummary, 12, 1500),
      "",
      "#### 🎯 42. VEDIC ASTROLOGY AND PREDICTIONS (MULTI-TIER EVENT FORECASTING & MILESTONES) DOSSIER:",
      compactSummaryLines(vedicPredictionsSummary, 12, 1500),
      "",
      "#### 🌙 43. JATAKA CHANDRIKA (LAGHU PARASHARI - PROF. B. SURYANARAIN RAO) DOSSIER:",
      compactSummaryLines(jatakaChandrikaSummary, 12, 1500),
      "",
      "#### 🔮 44. CHAPPANNA PRASNA SASTRA (56 QUESTIONS HORARY ORACLE - PROF. B. SURYANARAIN RAO) DOSSIER:",
      compactSummaryLines(chappannaPrasnaSummary, 12, 1500),
      "",
      "#### 📜 45. MAHARSHI BHRIGU SAMHITA (KARMIC DEBTS, PAST LIFE SINS & PARIHARAS) DOSSIER:",
      compactSummaryLines(bhriguSamhitaSummary, 12, 1500),
      "",
      "#### 📖 46. BHAVARTHA RATNAKARA (SRI RAMANUJACHARYA / DR. B.V. RAMAN) DOSSIER:",
      compactSummaryLines(bhavarthaRatnakaraSummary, 12, 1500),
      "",
      "#### 🌿 47. JAIMINI MASTER SUITE (VARNADA LAGNA, SHOOLA DASHA, BRAHMA/RUDRA & ARUDHA EXCEPTIONS) DOSSIER:",
      compactSummaryLines(jaiminiRangacharyaSummary, 12, 1500),
      "",
      "#### 🌐 48. CRUX OF VEDIC ASTROLOGY (PT. SANJAY RATH) & PARASHARI CONDITIONAL DASHAS DOSSIER:",
      compactSummaryLines(cruxOfAstrologySummary, 12, 1500),
      "",
      "#### 📐 49. KALAMSA & CUSPAL INTERLINKS THEORY (KCIL — S.P. KHULLAR) DOSSIER:",
      compactSummaryLines(cuspalInterlinksSummary, 12, 1500),
      "",
      "#### 🌿 51. MEENA NADI (JEEVA & SAREERA STELLAR THEORY) DOSSIER:",
      compactSummaryLines(meenaNadiSummary, 12, 1500),
      "",
      "#### 📜 52. MAHADEVA'S JATAKA TATTVAM (5 SUTRA VIVEKAS & 12 BHAVAS) DOSSIER:",
      compactSummaryLines(jatakaTattvamSummary, 12, 1500),
      "",
      "#### 🪷 53. D-12 PADMA CHAKRA (DWADASAMSA ANCESTRAL NADI & 12 ADITYAS) DOSSIER:",
      compactSummaryLines(padmaChakraSummary, 12, 1500),
      "",
      "#### 💎 54. D-60 SHASHTIAMSHA (60 DEITIES & SANCHITA KARMA) & BCP AGE WHEEL DOSSIER:",
      compactSummaryLines(shashtiamshaBcpSummary, 12, 1500),
      "",
      "#### 🧘 55. MAHARSHI PATANJALI YOGA SUTRAS & CHAKRA SADHANA DOSSIER:",
      compactSummaryLines(patanjaliYogaSummary, 12, 1500),
      "",
      "#### 🏰 56. CLASSICAL KOTA CHAKRA & DASHA-LORD TRANSIT DEFENSE DOSSIER:",
      compactSummaryLines(kotaChakraSummary, 12, 1500),
      "",
      "#### 🌟 57. DR. B.V. RAMAN 300 IMPORTANT COMBINATIONS & LAL KITAB TEVA DOSSIER:",
      compactSummaryLines(raman300Summary, 12, 1500),
      "",
      "#### 🏛️ 58. EMPIRICAL BENCHMARK HOROSCOPES & ARCHETYPAL RESONANCE DOSSIER:",
      compactSummaryLines(benchmarkSummary, 12, 1500),
      "",
      "#### 🔮 59. SRI NEELAKANTA PRASNA TANTRA 16 TAJIK YOGAS & 12 SAHAMS DOSSIER:",
      compactSummaryLines(prasnaTantraSummary, 12, 1500),
      "",
      "#### 📐 60. C.S. PATEL ASHTAKAVARGA SHODHANA & 8 KAKSHYAS DOSSIER:",
      compactSummaryLines(patelAshtakavargaSummary, 12, 1500),
      "",
      "#### 💼 61. JOB VS BUSINESS, CAREER ORIENTATION & D-10 DASAMSA PHALA DOSSIER (15 CLASSICAL RULES):",
      careerDossierSummary,
      "",
      "#### 🌸 62. PUSHKARA NAVAMSHA, PUSHKARA BHAGA & PUSHKARA VARGOTTAMA (JATAKA PARIJATA) DOSSIER:",
      pushkaraSummary,
      "",
      "#### 💍 63. MASTER MULTI-VARGA MARRIAGE, SPOUSE COMPLEXION & SEPARATION SHIELDS (STRI JATAKA) DOSSIER:",
      marriageMasterSummary,
      "",
      "#### 💘 64. LOVE AFFAIRS, ELOPEMENT, SEXUAL VITALITY & YOGINI DASHA (STRI JATAKA) DOSSIER:",
      relationshipAffairsSummary,
      "",
      "#### 🕊️ 65. BHRIGU NANDI NADI, VIVAH SAHAM & RASHI TULYA NAVAMSHA DOSSIER:",
      bhriguNadiSummary,
      "",
      "#### 🤰 66. ADHANA KUNDALI (CONCEPTION CHART) & 10-MONTH FOETAL GESTATION DOSSIER:",
      adhanaSummary,
      "",
      "#### 🔤 67. VEDIC NAME DECODING, SVARA JYOTISH & CALLING NAME PHONETICS DOSSIER:",
      nameSummary,
      "",
      "#### 🌟 68. CLASSICAL VEDIC MASTER SUITE (INDU LAGNA, AGE TRIGGERS & BAADHAK DYNAMICS):",
      samirTripathiSummary,
      "",
      "#### 🌸 69. RASHI TULYA NAVAMSHA (RTN) & CROSS-VARGA PROJECTION DOSSIER:",
      rtnSummary,
      "",
      "#### 🌸 70. CLASSICAL DAILY VEDIC PANCHANGA & ASTRO GUIDANCE DOSSIER:",
      samirPanchangSummary,
      "",
      "#### 🌟 71. 27 NAKSHATRA ACTIVATION YEARS & COSMIC AWAKENING DOSSIER:",
      nakshatraActivationSummary,
      "",
      "#### 🏛️ 72. CLASSICAL VĀSTU ŚĀSTRA, 81-GRID PURUSHA MANDALA & JAIMINI ARUDHA DIRECTIONAL DOSSIER:",
      vastuSummary,
      "",
      "#### ⏱️ 73. CLASSICAL BIRTH TIME RECTIFICATION (BTR), PRANAPADA, KUNDA, TATTVA & FULL EVENT DASHA TIMELINE:",
      btrMasterSummary,
      "",
      "#### 🔱 74. BPHS KARMIC CURSES (CH. 83) & ARISHTA JANMA SHĀNTIS (CH. 85–96) DOSSIER:",
      bphsKarmicSummary,
      "",
      "#### ⚡ 75. CLASSICAL GOCHARA VEDHA (TRANSIT OBSTRUCTION & VIPAREETA SHIELDS) DOSSIER:",
      gocharaVedhaSummary,
      "",
      "#### 🌪️ 76. ACHARYA VISHNUKRIPA RAHU & KETU CONJUNCTIONS MASTER DOSSIER:",
      rahuConjunctionsSummary,
      "",
      "#### 📜 77. KUNDLI LIFE REPORT COMPLETE SYNTHESIS & EXECUTIVE BLUEPRINT DOSSIER:",
      lifeReportSummary,
      "",
      "#### 👶 78. PROGENY, CHILDREN & SAPTAMSHA (D-7) SANTANA NIRNAYA DOSSIER:",
      progenyMasterSummary,
      "",
      "#### 🪷 79. ASTRO-PHONETIC NAME VIBRATIONAL ENERGY & PARASHARA PLANETARY MATURATION AGES DOSSIER:",
      lunarAstroNameSummary,
      "",
      "#### ⚡ 80. PAKA LAGNA (OPERATING SELF), ANNUAL HOUSE PROGRESSION (VARSHA CHAKRA), NUCLEAR BOMB NODAL SQUARES & 9TH HOUSE BHAGYODAYA DOSSIER:",
      compactSummaryLines(annualActivationSummary, 14, 1800),
      "",
      "#### 🪐 81. CLASSICAL PLANETARY TRANSITS (GOCHARA), SOMATIC SADE SATI, CONTACT OVERLAYS & GENERATIONAL TELEMETRY DOSSIER:",
      compactSummaryLines(medhajGocharaSummary, 14, 1800),
      "",
      "#### ⚡ 82. PLANETARY ACTIVATIONS, 8/12 MANGLIK YOGA & 5 GEOMETRIC SAMBANDHAS DOSSIER:",
      compactSummaryLines(medhajActivationSummary, 14, 1800),
      "",
      "#### 🕉️ 83. ARUDHA LAGNA, CONNECTING JYOTIRLINGA, TIDE THEORY & GRAND RAJ YOGAS DOSSIER:",
      compactSummaryLines(medhajArudhaSummary, 14, 1800),
      "",
      "#### 🛡️ 84. BAADHAK THEORY, MULTI-LAGNA AUDIT & RAHU-KETU NODAL DYNAMICS DOSSIER:",
      compactSummaryLines(medhajBaadhakSummary, 14, 1800),
      "",
      "#### 💰 85. INDU LAGNA WEALTH & PROSPERITY MASTERCLASS DOSSIER:",
      compactSummaryLines(medhajInduLagnaSummary, 14, 1800),
      "",
      "#### 💀 86. MARANA KARAKA STHANA (MKS), PAST LIFE ROOTS & SATURN COSMIC LAW DOSSIER:",
      compactSummaryLines(medhajMksPastLifeSummary, 14, 1800),
      "",
      "#### 🌪️ 87. RAHU-KETU TRANSIT, ROHINI BHEDANA & REMEDIES DOSSIER:",
      compactSummaryLines(medhajRahuKetuTransitSummary, 14, 1800),
      "",
      "#### 🔥 88. AGNI TRANSITS IN FIRE SIGNS, DIVINE LINEAGE TRIAD & DUAL-SIGN DEGREE BIFURCATION DOSSIER:",
      compactSummaryLines(agniTransitLineageSummary, 14, 1800),
      "",
      "#### 🎯 89. BHAGYA BINDU (PARS FORTUNA) & SECRET CODE OF PLANETS DOSSIER:",
      compactSummaryLines(bhagyaBinduSecretCodeSummary, 14, 1800),
      "",
      "#### 🌿 90. ASTROLOGICAL REMEDIES AS A WAY OF LIFE & THE 40-DAY RULE:",
      compactSummaryLines(lifestyleRemediesWayOfLifeSummary, 14, 1800),
      "",
      "#### 🌌 91. NATAL PANCHANGA DEEP BLUEPRINT, DAGDHA RASHIS, YOGI/AVAYOGI & VISHNU ARMOR:",
      compactSummaryLines(natalPanchangaDeepSummary, 14, 1800),
      "",
      "#### 🐢 92. MAKARA RASHI (CAPRICORN), KURMA AVATARA, SATURN'S 5-FOLD REACH & KALI YUGA REDEMPTION:",
      compactSummaryLines(makaraKurmaSaturnSummary, 14, 1800),
      "",
      "#### 🏺 93. KUMBHA RASHI (AQUARIUS), BHRIGU BINDU, RAHU TRIAD & BHAIRAVA SHIELD:",
      compactSummaryLines(kumbhaAquariusRahuSummary, 14, 1800),
      "",
      "#### 🐟 94. MEENA RASHI (PISCES), KALAPURUSHA SCRIPT OVERLAY, ELEMENTAL IMMUNITY & SPECIAL DRISHTI MATRIX:",
      compactSummaryLines(meenaKalapurushaDrishtiSummary, 14, 1800),
      "",
      "#### ⚖️ 95. PLANETARY DIGNITIES, CONSCIOUS AWARENESS VS. BLIND SPOT & TRANSIT GEOMETRIC AXES DOSSIER:",
      compactSummaryLines(uchhaNeechaAwarenessSummary, 14, 1800),
      "",
      "#### 🧘 96. THREE RISHIS MODALITY, SACRED LINEAGE DEITIES & SIGN LORD BLIND SPOTS DOSSIER:",
      compactSummaryLines(rishiDrekkanaSummary, 14, 1800),
      "",
      "#### ☸️ 97. BHARATIYA VIDYA BHAVAN (R.C. DADWAL) PREDICTIVE ASHTAKAVARGA, BAV DASHA/TRANSIT/MUHURTA & LAGNA RESILIENCE DOSSIER:",
      bvbAshtakavargaPredictiveSummary,
      "",
      "#### ✨ 98. MANOJ KAUSHIK (BVB) ASHTAKAVARGA SECRETS — 4 KHANDAS, 7 SAV PAIRINGS, PRASTARA SECRETS, ROTATED BAV DASHA, SADE SATI MOON BAV & SHODHYA PINDA MOD-27 NAKSHATRA TRIGGERS:",
      kaushikAshtakavargaSecretsSummary,
      "",
      "#### 📊 99. V.P. GOEL (BVB / SARAL JYOTISH) ASHTAKAVARGA ON DIVISIONAL CHARTS — PERSONAL D1 BASELINES, D9 PRARABDHA, D10 CAREER, D60 SENSITIVITY & VARGA BAV DASHA FILTER:",
      goelVargaAshtakavargaSummary,
      "",
      "#### ⏳ 100. V.P. GOEL THREE STAGES OF LIFE (CHILDHOOD H1–4, MIDDLE AGE H5–8, OLD AGE H9–12) & CLASSICAL IDEAL HOUSE BINDUS (25..16 = 337):",
      goelLifeStagesSummary
    );
  }

  if (matchmakingSummary && (isAll || normalizedIntent === "marriage")) {
    lines.push("");
    lines.push("#### 💍 50. KUNDLI MILAN & 36-GUNA COMPATIBILITY DOSSIER (ACTIVE PARTNERSHIP):");
    lines.push(matchmakingSummary);
  }

  const result = lines
    .filter(Boolean)
    .join("\n")
    .replace(/\bDeepanshu\s+Giri\b/gi, "Classical Tradition")
    .replace(/\bDeepanshu\b/gi, "Classical")
    .replace(/\bNavneet\s+Chitkara\b/gi, "Classical BTR Canon")
    .replace(/\bLunar\s+Astro\b/gi, "Astro-Phonetics");
  if (dossierCache.size >= DOSSIER_CACHE_MAX_SIZE) {
    const firstKey = dossierCache.keys().next().value;
    if (firstKey) dossierCache.delete(firstKey);
  }
  dossierCache.set(cacheKey, result);
  return result;
}
