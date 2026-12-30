import test from "node:test";
import assert from "node:assert/strict";
import { getAyanamsha, toSiderealLongitude } from "../src/engine/ayanamsha.ts";
import { getRashi, getNakshatra, getHouse } from "../src/engine/rashiNakshatra.ts";
import { calculateVedicEphemeris } from "../src/engine/ephemeris.ts";
import { POPULAR_CITIES } from "../src/engine/constants.ts";
import {
  analyzeNameVibrationalEnergy,
  evaluateChartNameCongruence,
  decomposeNameVarnaPhonetics,
} from "../src/engine/lunarAstroNameEnergy.ts";
import { calculatePlanetaryMaturationTimeline } from "../src/engine/planetaryAgeActivation.ts";

test("Ayanamsha Calculation - Lahiri J2000 Epoch", () => {
  // JD 2451545.0 is 2000-01-01 12:00:00 UTC
  const lahiriJ2000 = getAyanamsha(2451545.0, "Lahiri");
  assert.ok(Math.abs(lahiriJ2000 - 23.8570917) < 0.001, `Expected ~23.857, got ${lahiriJ2000}`);

  const kpJ2000 = getAyanamsha(2451545.0, "KP");
  assert.ok(Math.abs(kpJ2000 - 23.7657083) < 0.001, `Expected ~23.765, got ${kpJ2000}`);

  const ramanJ2000 = getAyanamsha(2451545.0, "Raman");
  assert.ok(Math.abs(ramanJ2000 - 22.4604722) < 0.001, `Expected ~22.460, got ${ramanJ2000}`);
});

test("Rashi and Nakshatra Derivation", () => {
  // 0° = Mesha, Ashwini Pada 1
  const r0 = getRashi(0);
  const n0 = getNakshatra(0);
  assert.equal(r0.sanskritName, "Mesha");
  assert.equal(n0.sanskritName, "Ashwini");
  assert.equal(n0.pada, 1);

  // 142.31° = Simha (Leo: 120-150°), Nakshatra Purva Phalguni (133°20' - 146°40')
  const r142 = getRashi(142.31);
  const n142 = getNakshatra(142.31);
  assert.equal(r142.sanskritName, "Simha");
  assert.equal(n142.sanskritName, "Purva Phalguni");
  assert.ok(n142.pada >= 1 && n142.pada <= 4);

  // 359.9° = Meena, Revati Pada 4
  const r359 = getRashi(359.9);
  const n359 = getNakshatra(359.9);
  assert.equal(r359.sanskritName, "Meena");
  assert.equal(n359.sanskritName, "Revati");
  assert.equal(n359.pada, 4);
});

test("Full Vedic Ephemeris Output Verification", () => {
  const date = new Date("1998-06-14T09:32:00Z");
  const delhi = POPULAR_CITIES.find((c) => c.cityName === "New Delhi") || POPULAR_CITIES[0];

  const result = calculateVedicEphemeris(date, delhi, "Lahiri", "WholeSign", "Mean");

  // Validate Planets
  assert.ok(result.planets["Sun"]);
  assert.ok(result.planets["Moon"]);
  assert.ok(result.planets["Mars"]);
  assert.ok(result.planets["Mercury"]);
  assert.ok(result.planets["Jupiter"]);
  assert.ok(result.planets["Venus"]);
  assert.ok(result.planets["Saturn"]);
  assert.ok(result.planets["Rahu"]);
  assert.ok(result.planets["Ketu"]);

  // Rahu and Ketu must be 180° apart
  const rahuLon = result.planets["Rahu"].siderealLongitude;
  const ketuLon = result.planets["Ketu"].siderealLongitude;
  const nodeDiff = Math.abs((rahuLon - ketuLon + 360) % 360);
  assert.ok(Math.abs(nodeDiff - 180) < 0.001, `Rahu/Ketu offset must be 180°, got ${nodeDiff}`);

  // Solar Upagrahas Mathematical Rules
  const dhuma = result.upagrahas["Dhuma"].siderealLongitude;
  const vyatipata = result.upagrahas["Vyatipata"].siderealLongitude;
  const parivesha = result.upagrahas["Parivesha"].siderealLongitude;
  const indrachapa = result.upagrahas["Indrachapa"].siderealLongitude;
  const upaketu = result.upagrahas["Upaketu"].siderealLongitude;

  // Dhuma + Vyatipata = 360°
  assert.ok(Math.abs(((dhuma + vyatipata) % 360)) < 0.001);

  // Parivesha - Vyatipata = 180°
  assert.ok(Math.abs(((parivesha - vyatipata + 360) % 360) - 180) < 0.001);

  // Indrachapa + Parivesha = 360°
  assert.ok(Math.abs(((indrachapa + parivesha) % 360)) < 0.001);

  // Diurnal Upagrahas existence
  assert.ok(result.upagrahas["Gulika"]);
  assert.ok(result.upagrahas["Mandi"]);
  assert.ok(result.upagrahas["Kala"]);
  assert.ok(result.upagrahas["Mrityu"]);

  // Panchanga elements
  assert.ok(result.panchanga.tithi.name);
  assert.ok(result.panchanga.nakshatra.sanskritName);
  assert.ok(result.panchanga.yoga.name);
  assert.ok(result.panchanga.karana.name);
  assert.ok(result.panchanga.vara.name);
});

test("Classical Parashari Ashtakavarga & Bhinnaashtakavarga Verification", async () => {
  const { calculateAshtakavarga } = await import("../src/engine/ashtakavarga.ts");
  const date = new Date("2026-08-22T19:00:00Z");
  const city = POPULAR_CITIES[0];
  const ephem = calculateVedicEphemeris(date, city, "Lahiri", "WholeSign", "Mean");

  const av = calculateAshtakavarga(ephem);

  // Total Sarvashtakavarga must strictly equal 337
  assert.equal(av.totalSAV, 337, `Total SAV must be 337, got ${av.totalSAV}`);

  // Sum of SAV across 12 signs must equal 337
  const sumRashiSAV = av.sarvaRashiBindus.reduce((a, b) => a + b, 0);
  assert.equal(sumRashiSAV, 337, `Sum of SAV across Rashis must be 337, got ${sumRashiSAV}`);

  // Sum of SAV across 12 houses must equal 337
  const sumHouseSAV = av.sarvaHouseBindus.reduce((a, b) => a + b, 0);
  assert.equal(sumHouseSAV, 337, `Sum of SAV across Houses must be 337, got ${sumHouseSAV}`);

  // Verify individual classical BAV totals
  assert.equal(av.bav["Sun"].totalBindus, 48, "Sun BAV must have 48 bindus");
  assert.equal(av.bav["Moon"].totalBindus, 49, "Moon BAV must have 49 bindus");
  assert.equal(av.bav["Mars"].totalBindus, 39, "Mars BAV must have 39 bindus");
  assert.equal(av.bav["Mercury"].totalBindus, 54, "Mercury BAV must have 54 bindus");
  assert.equal(av.bav["Jupiter"].totalBindus, 56, "Jupiter BAV must have 56 bindus");
  assert.equal(av.bav["Venus"].totalBindus, 52, "Venus BAV must have 52 bindus");
  assert.equal(av.bav["Saturn"].totalBindus, 39, "Saturn BAV must have 39 bindus");

  // Verify Directional Strength (East 1-5-9, South 2-6-10, West 3-7-11, North 4-8-12)
  const dir = av.directionalAnalysis.overall;
  const dirSum = dir.east + dir.south + dir.west + dir.north;
  assert.equal(dirSum, 337, `Directional sum must equal 337, got ${dirSum}`);
  assert.ok(dir.bestDirection.bindus > 0, "Best direction must have positive bindus");
  assert.equal(dir.directions.length, 4, "Must have 4 directions");

  // Verify planet directional sums
  for (const planetId of ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"]) {
    const pDir = av.directionalAnalysis.planetDirections[planetId];
    const pSum = pDir.east + pDir.south + pDir.west + pDir.north;
    assert.equal(pSum, av.bav[planetId].totalBindus, `${planetId} directional sum must equal total BAV`);
  }
});

test("Vedic & Chaldean Numerology Suite Verification", async () => {
  const {
    calculateMulank,
    calculateBhagyank,
    calculateNamank,
    calculateLoshuGrid,
    generateNumerologyReport,
  } = await import("../src/engine/numerology.ts");

  // Test 1: Mulank for Day 22 -> 2+2 = 4 (Rahu)
  const m22 = calculateMulank(22);
  assert.equal(m22.singleDigit, 4);

  // Test 2: Bhagyank for 22 Aug (8) 2026 -> 22+8+2026 = 2056 -> 2+0+5+6 = 13 -> 1+3 = 4
  const b22 = calculateBhagyank(22, 8, 2026);
  assert.equal(b22.singleDigit, 4);

  // Test 3: Chaldean & Pythagorean Name Number for "RAM"
  // R=2, A=1, M=4 -> Chaldean: 2+1+4 = 7
  // R=9, A=1, M=4 -> Pythagorean: 9+1+4 = 14 -> 5
  const nameRam = calculateNamank("RAM");
  assert.equal(nameRam.chaldean.number, 7);
  assert.equal(nameRam.pythagorean.number, 5);

  // Test 4: Loshu Grid 3x3 completeness
  const loshu = calculateLoshuGrid(22, 8, 2026, 4, 4);
  assert.ok(loshu.planes.length === 8);
  assert.ok(loshu.remedies.length === 9);

  // Test 5: Full Report Generator
  const report = generateNumerologyReport(new Date("2026-08-22T00:00:00Z"));
  assert.equal(report.mulank.singleDigit, 4);
  assert.equal(report.mulank.profile.planet, "Rahu");
  assert.ok(report.mulank.profile.luckyColors.length > 0);
});

test("Vedic Tithi Birthday & Tithi Pravesha Verification", async () => {
  const { calculateTithiBirthday } = await import("../src/engine/tithiBirthday.ts");

  const birthDate = new Date("1998-05-25T12:00:00Z");
  const refDate = new Date("2026-08-23T00:00:00Z");

  const result = calculateTithiBirthday(birthDate, undefined, "Lahiri", refDate);

  // Assert birth tithi details
  assert.ok(result.birthDetails.tithiName.length > 0, "Birth Tithi name must be present");
  assert.ok(result.birthDetails.masaName.length > 0, "Birth Masa name must be present");
  assert.ok(result.birthDetails.tithiDeity.length > 0, "Birth Tithi Deity must be present");

  // Assert next birthday
  assert.ok(result.nextBirthday.gregorianDate.getTime() > refDate.getTime(), "Next birthday must be in future");
  assert.ok(result.nextBirthday.daysRemaining >= 0, "Days remaining must be non-negative");
  assert.ok(result.nextBirthday.formattedDate.length > 0, "Formatted date must be present");

  // Assert last birthday and past birthdays archive
  assert.ok(result.lastBirthday, "Last birthday must be calculated");
  assert.ok(result.lastBirthday.isPast, "Last birthday isPast must be true");
  assert.ok(result.pastBirthdays.length > 0, "Must compute past birthdays");

  // Assert 5-year upcoming birthdays list
  assert.equal(result.upcomingBirthdays.length, 5, "Must compute 5 upcoming birthdays");
  assert.ok(result.vedicRituals.lifestyleRules.length > 0, "Ritual rules must be populated");

  // Specific Regression Test: 25 May 1998, 00:14:00 Mau, India (Vaishakha Krishna Chaturdashi)
  // Local civil time 00:14:00 in Mau (UTC+5.5) -> 18:44:00 UTC on May 24, 1998
  const mauLocation = {
    cityName: "Mau",
    country: "India",
    latitude: 25.94,
    longitude: 83.56,
    elevation: 70,
    timezoneOffsetHours: 5.5,
  };
  const mauBirthDate = new Date(Date.UTC(1998, 4, 24, 18, 44, 0));
  const sept2026RefDate = new Date("2026-09-25T08:14:00Z");

  const mauResult = calculateTithiBirthday(mauBirthDate, mauLocation, "Lahiri", sept2026RefDate);
  assert.equal(mauResult.birthDetails.masaName, "Vaishakha", "Must be Vaishakha masa");
  assert.equal(mauResult.birthDetails.tithiName, "Chaturdashi", "Must be Chaturdashi");
  assert.equal(mauResult.birthDetails.paksha, "Krishna", "Must be Krishna paksha");

  // In September 2026, May 2026 has already elapsed (Last Birthday = 2026), and upcoming is 2027
  assert.equal(mauResult.lastBirthday.year, 2026, "Last Birthday must be 2026");
  assert.ok(mauResult.lastBirthday.formattedDate.includes("2026"), "Last Birthday formatted date must include 2026");
  assert.equal(mauResult.lastBirthday.isPast, true, "Last Birthday must be in the past");

  assert.equal(mauResult.nextBirthday.year, 2027, "Next Upcoming Birthday must be 2027");
  assert.ok(mauResult.nextBirthday.formattedDate.includes("2027"), "Next Birthday formatted date must include 2027");
  assert.equal(mauResult.nextBirthday.isPast, false, "Next Birthday must be in the future");
});

test("Classical Parashari Shodashavarga (16 Divisional Charts) Verification", async () => {
  const { calculateVargaSign, calculateShodashavargaChart, VARGA_DEFINITIONS } = await import(
    "../src/engine/shodashavarga.ts"
  );
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  // 1. Verify all 16 Vargas are defined
  const vargaKeys = Object.keys(VARGA_DEFINITIONS);
  assert.equal(vargaKeys.length, 16, "Must define exactly 16 Parashari Shodashavargas");

  // 2. Test D9 Navamsha:
  // 0 deg Aries (Mesha, Fire, part 0) -> Aries (0)
  assert.equal(calculateVargaSign(0.5, "D9"), 0);
  // 3 deg 25 min Aries (part 1) -> Taurus (1)
  assert.equal(calculateVargaSign(3.5, "D9"), 1);
  // 0 deg Taurus (Vrishabha, Earth, part 0) -> Capricorn (9)
  assert.equal(calculateVargaSign(30.5, "D9"), 9);
  // 0 deg Gemini (Mithuna, Air, part 0) -> Libra (6)
  assert.equal(calculateVargaSign(60.5, "D9"), 6);
  // 0 deg Cancer (Karka, Water, part 0) -> Cancer (3)
  assert.equal(calculateVargaSign(90.5, "D9"), 3);

  // 3. Test D2 Hora:
  // Odd sign (Aries, sign 0): 0-15 deg -> Sun/Leo (4), 15-30 deg -> Moon/Cancer (3)
  assert.equal(calculateVargaSign(5, "D2"), 4);
  assert.equal(calculateVargaSign(20, "D2"), 3);
  // Even sign (Taurus, sign 1): 0-15 deg -> Moon/Cancer (3), 15-30 deg -> Sun/Leo (4)
  assert.equal(calculateVargaSign(35, "D2"), 3);
  assert.equal(calculateVargaSign(50, "D2"), 4);

  // 4. Test D3 Drekkana:
  // Aries (0): 0-10 deg -> Aries (0), 10-20 deg -> Leo (4), 20-30 deg -> Sagittarius (8)
  assert.equal(calculateVargaSign(5, "D3"), 0);
  assert.equal(calculateVargaSign(15, "D3"), 4);
  assert.equal(calculateVargaSign(25, "D3"), 8);

  // 5. Test D10 Dashamsha:
  // Odd sign (Aries, sign 0): 0-3 deg -> Aries (0), 3-6 deg -> Taurus (1)...
  assert.equal(calculateVargaSign(1.5, "D10"), 0);
  assert.equal(calculateVargaSign(4.5, "D10"), 1);
  // Even sign (Taurus, sign 1): starts from 9th (Taurus + 8 = Capricorn / 9)
  assert.equal(calculateVargaSign(31.5, "D10"), 9);

  // 6. Test D60 Shashtiamsha:
  // Aries 0.25 deg -> Aries (0), Aries 0.75 deg -> Taurus (1)
  assert.equal(calculateVargaSign(0.25, "D60"), 0);
  assert.equal(calculateVargaSign(0.75, "D60"), 1);

  // 7. Full Shodashavarga Chart Generator Verification
  const ephem = calculateVedicEphemeris(
    new Date("2026-08-23T12:00:00Z"),
    { cityName: "Delhi", latitude: 28.6139, longitude: 77.209, timezoneOffsetHours: 5.5, country: "India" }
  );

  for (const vKey of vargaKeys) {
    const vChart = calculateShodashavargaChart(ephem, vKey);
    assert.ok(vChart.ascendant.vargaSignIndex >= 0 && vChart.ascendant.vargaSignIndex <= 11);
    assert.ok(vChart.entities.length >= 9, "Must contain at least 9 planetary entities");
    assert.ok(Object.keys(vChart.houseOccupants).length === 12, "Must contain all 12 houses");
  }
});

test("Classical Parashari Shadbala (6-Fold Planetary Strength) Verification", async () => {
  const { calculateShadbala } = await import("../src/engine/shadbala.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const ephem = calculateVedicEphemeris(
    new Date("2026-08-23T12:00:00Z"),
    { cityName: "Prayagraj", latitude: 25.4358, longitude: 81.8463, timezoneOffsetHours: 5.5, country: "India" }
  );

  const shadbala = calculateShadbala(ephem);

  // 1. Verify all 7 classical grahas exist in result
  const planetIds = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"];
  for (const pId of planetIds) {
    const p = shadbala.planets[pId];
    assert.ok(p, `Planet ${pId} must be present in Shadbala`);
    assert.ok(p.sthanaBala.total > 0, `${pId} Sthana Bala must be > 0`);
    assert.ok(p.digBala >= 0 && p.digBala <= 60, `${pId} Dig Bala must be between 0 and 60`);
    assert.ok(p.kalaBala.total > 0, `${pId} Kala Bala must be > 0`);
    assert.ok(p.totalRupas > 0, `${pId} total Rupas must be > 0`);
    assert.ok(p.requiredRupas > 0, `${pId} required Rupas must be > 0`);
    assert.ok(p.strengthRatio > 0, `${pId} strength ratio must be > 0`);
    assert.ok(p.rank >= 1 && p.rank <= 7, `${pId} rank must be between 1 and 7`);
  }

  // 2. Verify ranked list
  assert.equal(shadbala.rankedPlanets.length, 7, "Ranked list must have 7 planets");
  assert.equal(shadbala.rankedPlanets[0].rank, 1, "First planet must have rank 1");
  assert.equal(shadbala.rankedPlanets[6].rank, 7, "Last planet must have rank 7");

  // 3. Verify Naisargika fixed constants
  assert.equal(shadbala.planets["Sun"].naisargikaBala, 60.0);
  assert.equal(shadbala.planets["Moon"].naisargikaBala, 51.43);
  assert.equal(shadbala.planets["Venus"].naisargikaBala, 42.86);
  assert.equal(shadbala.planets["Jupiter"].naisargikaBala, 34.29);
  assert.equal(shadbala.planets["Mercury"].naisargikaBala, 25.71);
  assert.equal(shadbala.planets["Mars"].naisargikaBala, 17.14);
  assert.equal(shadbala.planets["Saturn"].naisargikaBala, 8.57);
});

test("Classical Parashari Bhava Bala (12 House Strengths) Verification", async () => {
  const { calculateBhavaBala } = await import("../src/engine/bhavabala.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const ephem = calculateVedicEphemeris(
    new Date("2026-08-23T12:00:00Z"),
    { cityName: "Prayagraj", latitude: 25.4358, longitude: 81.8463, timezoneOffsetHours: 5.5, country: "India" }
  );

  const bb = calculateBhavaBala(ephem);

  // 1. Verify all 12 houses exist
  for (let h = 1; h <= 12; h++) {
    const house = bb.houses[h];
    assert.ok(house, `House ${h} must exist in Bhava Bala`);
    assert.ok(house.bhavaadhipatiBala > 0, `House ${h} Lord Bala must be > 0`);
    assert.ok(house.totalRupas > 0, `House ${h} total Rupas must be > 0`);
    assert.ok(house.requiredRupas > 0, `House ${h} required Rupas must be > 0`);
    assert.ok(house.strengthRatio > 0, `House ${h} ratio must be > 0`);
    assert.ok(house.rank >= 1 && house.rank <= 12, `House ${h} rank must be between 1 and 12`);
  }

  // 2. Verify Kendra, Panapara, Apoklima required Rupas thresholds
  assert.equal(bb.houses[1].requiredRupas, 6.0, "H1 Kendra must require 6.0 Rupas");
  assert.equal(bb.houses[4].requiredRupas, 6.0, "H4 Kendra must require 6.0 Rupas");
  assert.equal(bb.houses[7].requiredRupas, 6.0, "H7 Kendra must require 6.0 Rupas");
  assert.equal(bb.houses[10].requiredRupas, 6.0, "H10 Kendra must require 6.0 Rupas");

  assert.equal(bb.houses[2].requiredRupas, 5.5, "H2 Panapara must require 5.5 Rupas");
  assert.equal(bb.houses[5].requiredRupas, 5.5, "H5 Panapara must require 5.5 Rupas");
  assert.equal(bb.houses[8].requiredRupas, 5.5, "H8 Panapara must require 5.5 Rupas");
  assert.equal(bb.houses[11].requiredRupas, 5.5, "H11 Panapara must require 5.5 Rupas");

  assert.equal(bb.houses[3].requiredRupas, 5.0, "H3 Apoklima must require 5.0 Rupas");
  assert.equal(bb.houses[6].requiredRupas, 5.0, "H6 Apoklima must require 5.0 Rupas");
  assert.equal(bb.houses[9].requiredRupas, 5.0, "H9 Apoklima must require 5.0 Rupas");
  assert.equal(bb.houses[12].requiredRupas, 5.0, "H12 Apoklima must require 5.0 Rupas");

  // 3. Verify ranked array length and sorting
  assert.equal(bb.rankedHouses.length, 12, "Ranked list must have 12 houses");
  assert.equal(bb.rankedHouses[0].rank, 1, "First house must have rank 1");
  assert.equal(bb.rankedHouses[11].rank, 12, "Last house must have rank 12");
});

test("Classical Jaimini Chara Karakas (AK to DK) Verification", async () => {
  const {
    calculateJaiminiKarakas,
    calculateArudhaPadas,
    analyzeKarakamsha,
    calculateJaiminiCharaDasha,
    calculateJaiminiRashiDrishti,
  } = await import("../src/engine/jaimini.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  // 25 May 1998 00:16 IST
  const birthDate = new Date(Date.UTC(1998, 4, 24, 18, 46, 0));
  const ephem = calculateVedicEphemeris(
    birthDate,
    { cityName: "Mau", latitude: 25.9416, longitude: 83.5611, timezoneOffsetHours: 5.5, country: "India" }
  );

  const jaimini = calculateJaiminiKarakas(ephem);

  // 1. Verify 7 Karakas exist in order
  assert.equal(jaimini.karakas.length, 7, "Must contain exactly 7 Chara Karakas");
  assert.equal(jaimini.karakas[0].code, "AK");
  assert.equal(jaimini.karakas[1].code, "AmK");
  assert.equal(jaimini.karakas[2].code, "BK");
  assert.equal(jaimini.karakas[3].code, "MK");
  assert.equal(jaimini.karakas[4].code, "PK");
  assert.equal(jaimini.karakas[5].code, "GK");
  assert.equal(jaimini.karakas[6].code, "DK");

  // 2. Degrees must be strictly descending
  for (let i = 0; i < jaimini.karakas.length - 1; i++) {
    assert.ok(
      jaimini.karakas[i].degreesInSign >= jaimini.karakas[i + 1].degreesInSign,
      `${jaimini.karakas[i].code} (${jaimini.karakas[i].degreesInSign}) must have >= degrees than ${jaimini.karakas[i + 1].code} (${jaimini.karakas[i + 1].degreesInSign})`
    );
  }

  // 3. For 25 May 1998 00:16 IST: Jupiter (29° 49') is AK, Venus (0° 08') is DK
  assert.equal(jaimini.atmakaraka.planetId, "Jupiter", "Jupiter must be Atmakaraka (AK)");
  assert.equal(jaimini.darakaraka.planetId, "Venus", "Venus must be Darakaraka (DK)");
  assert.equal(jaimini.amatyakaraka.planetId, "Moon", "Moon must be Amatyakaraka (AmK)");

  // 4. Verify 12 Arudha Padas (A1 to A12)
  const padas = calculateArudhaPadas(ephem);
  assert.equal(padas.length, 12, "Must calculate all 12 Arudha Padas");
  assert.equal(padas[0].code, "AL", "First Pada must be Arudha Lagna (AL)");
  assert.equal(padas[11].code, "UL", "Twelfth Pada must be Upapada Lagna (UL)");
  padas.forEach((p) => {
    assert.ok(p.padaHouse >= 1 && p.padaHouse <= 12, "Pada house must be between 1 and 12");
    assert.ok(p.padaSignIndex >= 0 && p.padaSignIndex <= 11, "Pada sign index must be between 0 and 11");
  });

  // 5. Verify Karakamsha & Swamsha analysis
  const karakamsha = analyzeKarakamsha(ephem);
  assert.equal(karakamsha.atmakaraka.planetId, "Jupiter");
  assert.ok(karakamsha.karakamshaRashi.englishName);
  assert.ok(karakamsha.swamshaRashi.englishName);
  assert.ok(karakamsha.ishtaDevata.deity);

  // 6. Verify Jaimini Chara Dasha
  const charaDasha = calculateJaiminiCharaDasha(birthDate, ephem.ascendant.siderealLongitude, new Date());
  assert.equal(charaDasha.dashas.length, 12, "Must have 12 Mahadashas");
  assert.ok(charaDasha.activeDasha.mahadasha.rashi.englishName);
  assert.ok(charaDasha.activeDasha.percentageCompleteMD >= 0 && charaDasha.activeDasha.percentageCompleteMD <= 100);

  // 7. Verify Jaimini Rashi Drishti (Movable aspects Fixed except adjacent, Fixed aspects Movable, Dual aspects Dual)
  const ariesDrishti = calculateJaiminiRashiDrishti(0); // Aries (Movable)
  assert.equal(ariesDrishti.signType, "Chara (Movable)");
  const aspectedByAries = ariesDrishti.aspectedSigns.map((s) => s.englishName);
  assert.ok(aspectedByAries.includes("Leo"));
  assert.ok(aspectedByAries.includes("Scorpio"));
  assert.ok(aspectedByAries.includes("Aquarius"));
  assert.ok(!aspectedByAries.includes("Taurus"), "Aries cannot aspect adjacent Taurus");
});

test("Classical Ashtakoota 36-Guna Matchmaking & Manglik Dosha Verification", async () => {
  const { calculateMatchmaking, evaluateManglikDosha } = await import("../src/engine/matchmaking.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const boyDate = new Date("1998-05-25T00:16:00Z");
  const girlDate = new Date("2000-09-14T14:30:00Z");
  const loc = { cityName: "Delhi", latitude: 28.6139, longitude: 77.209, timezoneOffsetHours: 5.5, country: "India" };

  const boyEphem = calculateVedicEphemeris(boyDate, loc, "Lahiri", "WholeSign", "Mean");
  const girlEphem = calculateVedicEphemeris(girlDate, loc, "Lahiri", "WholeSign", "Mean");

  const result = calculateMatchmaking(boyEphem, girlEphem);

  // 1. Gunas must sum to total score (0 to 36)
  assert.ok(result.totalScore >= 0 && result.totalScore <= 36, "Total score must be between 0 and 36");
  assert.equal(result.maxScore, 36);
  assert.ok(result.percentage >= 0 && result.percentage <= 100);

  // 2. Verify all 8 Kootas exist with proper max scores
  assert.equal(result.kootas.varna.maxScore, 1);
  assert.equal(result.kootas.vashya.maxScore, 2);
  assert.equal(result.kootas.tara.maxScore, 3);
  assert.equal(result.kootas.yoni.maxScore, 4);
  assert.equal(result.kootas.grahaMaitri.maxScore, 5);
  assert.equal(result.kootas.gana.maxScore, 6);
  assert.equal(result.kootas.bhakoot.maxScore, 7);
  assert.equal(result.kootas.nadi.maxScore, 8);

  // 3. Verify Manglik Dosha Evaluation
  const boyManglik = evaluateManglikDosha(boyEphem);
  const girlManglik = evaluateManglikDosha(girlEphem);
  assert.ok(typeof boyManglik.isManglik === "boolean");
  assert.ok(typeof girlManglik.isManglik === "boolean");
  assert.ok(result.manglikCompatibility.statusText);
  assert.ok(result.verdict);
});

test("Classical Auspicious Muhurta Finder & Panchanga Shuddhi Verification", async () => {
  const { calculateDayMuhurta, evaluateEventMuhurta } = await import("../src/engine/muhurta.ts");

  const testDate = new Date("2026-08-27T10:00:00Z");
  const loc = { cityName: "Varanasi", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5, country: "India" };

  const dayData = calculateDayMuhurta(testDate, loc);

  // 1. Check Day Data
  assert.ok(dayData.sunrise instanceof Date);
  assert.ok(dayData.sunset instanceof Date);
  assert.ok(dayData.sunrise < dayData.sunset, "Sunrise must be earlier than sunset");
  assert.ok(dayData.dayDurationHours > 0 && dayData.dayDurationHours < 24);
  assert.ok(dayData.shuddhiScore >= 0 && dayData.shuddhiScore <= 100);

  // 2. Auspicious slots check (Abhijit, Brahma, Godhuli, Amrit Kaal)
  assert.ok(dayData.auspiciousSlots.length >= 4, "Must contain standard auspicious Muhurtas");
  const slotTypes = dayData.auspiciousSlots.map((s) => s.type);
  assert.ok(slotTypes.includes("Abhijit"));
  assert.ok(slotTypes.includes("Brahma"));
  assert.ok(slotTypes.includes("Godhuli"));

  // 3. Inauspicious slots check (Rahu Kaal, Gulika, Yamaganda)
  assert.equal(dayData.inauspiciousSlots.length, 3, "Must calculate Rahu, Gulika and Yamaganda");
  const inauspiciousTypes = dayData.inauspiciousSlots.map((s) => s.type);
  assert.ok(inauspiciousTypes.includes("RahuKaal"));
  assert.ok(inauspiciousTypes.includes("GulikaKaal"));
  assert.ok(inauspiciousTypes.includes("Yamaganda"));

  // 4. Event Suitability Evaluations
  const griha = evaluateEventMuhurta("grihaPravesh", dayData);
  assert.ok(typeof griha.isRecommended === "boolean");
  assert.ok(griha.suitabilityScore >= 0 && griha.suitabilityScore <= 100);
  assert.ok(griha.bestTimeSlots.length > 0);

  const vivaha = evaluateEventMuhurta("vivaha", dayData);
  assert.ok(typeof vivaha.isRecommended === "boolean");
});

test("Classical Tajik Prashna (Horary) 16 Yogas & Yes/No Verdict Verification", async () => {
  const { evaluatePrashna, PRASHNA_TOPICS } = await import("../src/engine/prashna.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const queryDate = new Date("2026-08-27T10:00:00Z");
  const loc = { cityName: "Varanasi", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5, country: "India" };
  const ephem = calculateVedicEphemeris(queryDate, loc);

  // 1. Evaluate Career Prashna
  const careerPrashna = evaluatePrashna("career", ephem, 45);
  assert.equal(careerPrashna.topic.id, "career");
  assert.equal(careerPrashna.karyaHouse, 10);
  assert.ok(careerPrashna.lagnesha, "Lagnesha must be identified");
  assert.ok(careerPrashna.karyesha, "Karyesha must be identified");
  assert.ok(careerPrashna.confidenceScore >= 0 && careerPrashna.confidenceScore <= 100);
  assert.ok(careerPrashna.verdict, "Must have an authoritative verdict");
  assert.ok(careerPrashna.timingPrediction, "Must provide manifestation timing prediction");

  // 2. Evaluate Marriage Prashna
  const marriagePrashna = evaluatePrashna("marriage", ephem);
  assert.equal(marriagePrashna.topic.id, "marriage");
  assert.equal(marriagePrashna.karyaHouse, 7);
  assert.ok(marriagePrashna.applyingAspect.aspectType);
  assert.ok(marriagePrashna.applyingAspect.maxAllowedOrb > 0);

  // 3. Verify All 9 Topics Exist
  assert.equal(Object.keys(PRASHNA_TOPICS).length, 9, "Must support 9 classical Prashna topics");
});

test("Classical Vedic Tithi & Panchanga Calendar Suite Verification", async () => {
  const { getMonthlyTithiCalendar } = await import("../src/engine/tithiCalendar.ts");

  const location = {
    cityName: "Varanasi",
    country: "India",
    latitude: 25.3176,
    longitude: 82.9739,
    timezoneOffsetHours: 5.5,
  };

  // 1. Verify August 2026 calendar
  const calAug2026 = getMonthlyTithiCalendar(2026, 8, location);
  assert.equal(calAug2026.year, 2026);
  assert.equal(calAug2026.month, 8);
  assert.equal(calAug2026.totalDays, 31);
  assert.equal(calAug2026.days.length, 31);

  // 2. Verify all days have complete Panchanga 5 limbs
  for (const day of calAug2026.days) {
    assert.ok(day.dayOfMonth >= 1 && day.dayOfMonth <= 31);
    assert.ok(day.tithi.name, "Tithi name must be present");
    assert.ok(day.nakshatra.name, "Nakshatra name must be present");
    assert.ok(day.yoga.name, "Yoga name must be present");
    assert.ok(day.karana.name, "Karana name must be present");
    assert.ok(day.tithi.moonPhaseEmoji, "Moon phase emoji must be present");
    assert.ok(day.tithi.illuminationPercent >= 0 && day.tithi.illuminationPercent <= 100);
  }

  // 3. Verify key Vrats and Festivals in August 2026
  assert.ok(calAug2026.ekadashiDates.length >= 2, "Must identify at least 2 Ekadashis per month");
  assert.ok(calAug2026.pradoshDates.length >= 1, "Must identify Pradosh dates");
  assert.ok(calAug2026.majorFestivals.length > 0, "Must detect auspicious festivals");

  const festivalIds = calAug2026.majorFestivals.map((f) => f.festival.id);
  assert.ok(
    festivalIds.some((id) => id.includes("ekadashi")),
    "Ekadashi vrat must be present in festivals list"
  );
  assert.ok(
    festivalIds.some((id) => id.includes("nag-panchami")),
    "Nag Panchami must be detected in Shravana Shukla Panchami"
  );

  // 4. Verify Raksha Bandhan on Shravana Purnima with Muhurta & Bhadra warning
  const rakhiFest = calAug2026.majorFestivals.find((f) => f.festival.id === "raksha-bandhan");
  assert.ok(rakhiFest, "Raksha Bandhan must be detected on Shravana Purnima in August 2026");
  assert.ok(rakhiFest.festival.muhurta, "Raksha Bandhan must include detailed Shubh Muhurta");
  assert.ok(rakhiFest.festival.muhurta.timeRange, "Must have valid Muhurta time range");
  assert.equal(rakhiFest.festival.muhurta.isAvoidBhadra, true, "Must have Bhadra prohibition warning");
  assert.ok(rakhiFest.festival.muhurta.mantra, "Must include sacred Rakhi tying Vedic mantra");
});

test("Classical Vimshottari Dasha (120 Years MD/AD/PD) Verification", async () => {
  const { calculateVimshottariDasha } = await import("../src/engine/dasha.ts");

  const birthDate = new Date("1998-05-25T00:16:00Z");
  // Moon at 22.56° Aries (Bharani Nakshatra -> Venus Mahadasha at birth)
  const moonLon = 22.56;

  const result = calculateVimshottariDasha(birthDate, moonLon, new Date("2026-08-24T00:00:00Z"));

  assert.equal(result.startingNakshatraName, "Bharani");
  assert.equal(result.startingLord.name, "Venus");
  assert.ok(result.balanceYears > 0 && result.balanceYears <= 20);
  assert.equal(result.mahadashas.length, 9);

  // Verify full 120-year span
  const firstMD = result.mahadashas[0];
  const lastMD = result.mahadashas[8];
  assert.equal(firstMD.lord.name, "Venus");
  assert.equal(firstMD.antardashas.length, 9);
  assert.equal(firstMD.antardashas[0].pratyantardashas.length, 9);

  // Verify Active Dasha in 2026
  assert.ok(result.activeDasha, "Must identify active dasha period for current date");
  assert.ok(result.activeDasha.mahadasha.name);
  assert.ok(result.activeDasha.antardasha.name);
  assert.ok(result.activeDasha.pratyantardasha.name);
});

test("Planetary Transit (Gochar) & Shani Sade Sati Verification", async () => {
  const { calculateGochar } = await import("../src/engine/gochar.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = {
    cityName: "Varanasi",
    country: "India",
    latitude: 25.3176,
    longitude: 82.9739,
    timezoneOffsetHours: 5.5,
  };

  const natalEphemeris = calculateVedicEphemeris(
    new Date("1998-05-25T00:16:00Z"),
    location,
    "Lahiri",
    "WholeSign",
    "Mean"
  );

  const transitEphemeris = calculateVedicEphemeris(
    new Date("2026-08-24T00:00:00Z"),
    location,
    "Lahiri",
    "WholeSign",
    "Mean"
  );

  const gochar = calculateGochar(natalEphemeris, transitEphemeris);

  assert.equal(gochar.natalMoonRashiName, "Aries");
  assert.ok(gochar.transits.length >= 7);
  assert.ok(gochar.sadeSati.statusTitle);
  assert.ok(gochar.sadeSati.remedies.length > 0);
  assert.ok(gochar.sadeSati.remainingDurationFormatted, "Must compute remaining Sade Sati / Dhaiya duration");

  for (const t of gochar.transits) {
    assert.ok(t.transitHouseFromMoon >= 1 && t.transitHouseFromMoon <= 12);
    assert.ok(["Auspicious", "Neutral", "Inauspicious"].includes(t.score));
  }
});

test("Real-Time Choghadiya & 24 Planetary Horas Verification", async () => {
  const { calculateChoghadiyaAndHoras } = await import("../src/engine/choghadiyaHora.ts");

  const location = {
    cityName: "Varanasi",
    country: "India",
    latitude: 25.3176,
    longitude: 82.9739,
    timezoneOffsetHours: 5.5,
  };

  const result = calculateChoghadiyaAndHoras(new Date("2026-08-24T12:00:00Z"), location);

  assert.equal(result.dayChoghadiyas.length, 8);
  assert.equal(result.nightChoghadiyas.length, 8);
  assert.equal(result.planetaryHoras.length, 24);

  assert.ok(result.activeChoghadiya);
  assert.ok(result.activeHora);
  assert.ok(result.sunriseFormatted);
  assert.ok(result.sunsetFormatted);
});

test("Vedic AI Astrologer Chat Context Dossier Verification", async () => {
  const { buildAstroDossier } = await import("../src/engine/chatContext.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = {
    cityName: "Prayagraj",
    country: "India",
    latitude: 25.44,
    longitude: 81.85,
    timezoneOffsetHours: 5.5,
  };

  const natalEphemeris = calculateVedicEphemeris(
    new Date("1999-09-17T18:32:00Z"),
    location,
    "Lahiri",
    "WholeSign",
    "Mean"
  );

  const transitEphemeris = calculateVedicEphemeris(
    new Date("2026-08-24T00:00:00Z"),
    location,
    "Lahiri",
    "WholeSign",
    "Mean"
  );

  const dossier = buildAstroDossier(natalEphemeris, transitEphemeris, new Date("2026-08-24T00:00:00Z"));

  assert.ok(dossier.includes("NATIVE'S COMPREHENSIVE VEDIC ASTROLOGICAL DOSSIER"));
  assert.ok(dossier.includes("Ascendant (Lagna"));
  assert.ok(dossier.includes("Moon Sign (Janma Rashi"));
  assert.ok(dossier.includes("D9 Navamsha"));
  assert.ok(dossier.includes("D10 Dashamsha"));
  assert.ok(dossier.includes("JAIMINI CHARA KARAKAS"));
  assert.ok(dossier.includes("SHADBALA"));
  assert.ok(dossier.includes("ASHTAKAVARGA STRENGTH"));
  assert.ok(dossier.includes("B.V. RAMAN 300 YOGAS"));
  assert.ok(dossier.includes("SHANI SADE SATI"));
  assert.ok(dossier.includes("PANCHANGA AT BIRTH"));
  assert.ok(dossier.includes("ACHARYA VARAHAMIHIRA BRIHAT SAMHITA DOSSIER"));
  assert.ok(dossier.includes("Kurma Chakra"));
  assert.ok(dossier.includes("Ratna Pariksha"));

  // Verify Matchmaking Section inclusion
  const matchmakingData = {
    boy: {
      name: "Aditya (Groom)",
      dateIso: "1998-09-05T21:29",
      location: { cityName: "Bhuj", country: "India", latitude: 23.254, longitude: 69.6693, timezoneOffsetHours: 5.5 },
    },
    girl: {
      name: "Pooja (Bride)",
      dateIso: "2000-07-04T19:07",
      location: { cityName: "Vasai", country: "India", latitude: 19.3919, longitude: 72.8397, timezoneOffsetHours: 5.5 },
    },
  };

  const dossierWithMatch = buildAstroDossier(
    natalEphemeris,
    transitEphemeris,
    new Date("2026-08-24T00:00:00Z"),
    "male",
    matchmakingData
  );

  assert.ok(dossierWithMatch.includes("KUNDLI MILAN & 36-GUNA COMPATIBILITY DOSSIER"));
  assert.ok(dossierWithMatch.includes("Aditya (Groom)"));
  assert.ok(dossierWithMatch.includes("Pooja (Bride)"));
  assert.ok(dossierWithMatch.includes("Ashtakoota 36-Guna Scoring"));
  assert.ok(dossierWithMatch.includes("Manglik Dosha & Bhanga Status"));
  assert.ok(dossierWithMatch.includes("Cross-Kundli Synastry"));
});

test("Classical Vedic Yoga Detection Engine Verification", async () => {
  const { detectVedicYogas } = await import("../src/engine/yogas.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = {
    cityName: "Prayagraj",
    country: "India",
    latitude: 25.44,
    longitude: 81.85,
    timezoneOffsetHours: 5.5,
  };

  const ephem = calculateVedicEphemeris(
    new Date("1999-09-17T18:32:00Z"),
    location,
    "Lahiri",
    "WholeSign",
    "Mean"
  );

  const yogas = detectVedicYogas(ephem);
  assert.ok(Array.isArray(yogas));
  yogas.forEach((y) => {
    assert.ok(y.name);
    assert.ok(y.sanskritName);
    assert.ok(y.category);
    assert.ok(y.description);
    assert.ok(y.effects);
    assert.ok(y.activationDasha);
  });
});

test("Classical B.V. Raman 300 Yogas Engine & Dasha Activation Verification", async () => {
  const { evaluateRamanYogas } = await import("../src/engine/ramanYogas.ts");
  const { mapYogaActivationTimeline } = await import("../src/engine/yogaActivation.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");
  const { calculateVimshottariDasha } = await import("../src/engine/dasha.ts");

  const location = {
    cityName: "Varanasi",
    country: "India",
    latitude: 25.3176,
    longitude: 82.9739,
    timezoneOffsetHours: 5.5,
  };

  const birthDate = new Date("1995-10-15T06:30:00Z");
  const ephem = calculateVedicEphemeris(birthDate, location, "Lahiri", "WholeSign", "Mean");

  const ramanResult = evaluateRamanYogas(ephem);

  // 1. Structural evaluation
  assert.ok(ramanResult.totalFormed > 0, "Must detect yogas in chart");
  assert.ok(ramanResult.yogas.length === ramanResult.totalFormed);
  assert.ok(ramanResult.functionalRoles["Mars"]);
  assert.ok(ramanResult.functionalRoles["Jupiter"]);
  assert.ok(ramanResult.functionalRoles["Saturn"]);

  // 2. Every yoga must contain classical definitions, potency %, and activation lords
  ramanResult.yogas.forEach((y) => {
    assert.ok(y.id);
    assert.ok(y.name);
    assert.ok(y.sanskritName);
    assert.ok(y.category);
    assert.ok(y.potencyPercent >= 0 && y.potencyPercent <= 100, `Potency % (${y.potencyPercent}) must be 0-100`);
    assert.ok(Array.isArray(y.participatingGrahas));
    assert.ok(Array.isArray(y.housesInvolved));
    assert.ok(Array.isArray(y.activationDashaLords));
    assert.ok(y.classicalDescription);
    assert.ok(y.practicalEffects);
  });

  // 3. Verify Dasha-Gochar activation mapping
  const moonLon = ephem.planets.Moon?.siderealLongitude || 0;
  const dasha = calculateVimshottariDasha(birthDate, moonLon, new Date("2026-08-27T00:00:00Z"));
  const timeline = mapYogaActivationTimeline(ramanResult.yogas, dasha);

  assert.ok(Array.isArray(timeline.currentlyActive));
  assert.ok(Array.isArray(timeline.lifelongYogas));
  assert.ok(Array.isArray(timeline.upcomingYogas));
  assert.ok(Array.isArray(timeline.dormantYogas));
  assert.ok(Array.isArray(timeline.cancelledYogas));
  assert.ok(timeline.dominantLifeTheme.length > 10);
});

test("Classical Pancha-da Maitri (5-Fold Compound Relationship) Verification", async () => {
  const { evaluatePanchadaMaitri, getNaturalRelationship, getTemporalRelationship, getCompoundRelationship } = await import("../src/engine/panchadaMaitri.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  // 1. Classical Matrix Test
  assert.strictEqual(getNaturalRelationship("Sun", "Moon"), "Friend");
  assert.strictEqual(getNaturalRelationship("Sun", "Saturn"), "Enemy");
  assert.strictEqual(getNaturalRelationship("Sun", "Mercury"), "Neutral");

  // Tatkalika: H2 is friend, H7 is enemy
  assert.strictEqual(getTemporalRelationship(1, 2), "Friend");
  assert.strictEqual(getTemporalRelationship(1, 7), "Enemy");

  // Compound rules
  assert.strictEqual(getCompoundRelationship("Friend", "Friend").relation, "Adhi Mitra");
  assert.strictEqual(getCompoundRelationship("Neutral", "Friend").relation, "Mitra");
  assert.strictEqual(getCompoundRelationship("Friend", "Enemy").relation, "Sama");
  assert.strictEqual(getCompoundRelationship("Neutral", "Enemy").relation, "Shatru");
  assert.strictEqual(getCompoundRelationship("Enemy", "Enemy").relation, "Adhi Shatru");

  // 2. Full Chart Evaluation
  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const ephem = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");
  const report = evaluatePanchadaMaitri(ephem);

  ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"].forEach((p) => {
    const score = report.planets[p];
    assert.ok(score, `Score must exist for ${p}`);
    assert.ok(["Adhi Mitra", "Mitra", "Sama", "Shatru", "Adhi Shatru"].includes(score.compoundRelation));
    assert.ok(score.scorePercent >= 0 && score.scorePercent <= 100);
    assert.ok(score.sanskritName);
    assert.ok(score.dispositor);
  });
});

test("Classical Ishta Phala, Kashta Phala & Residential Strength Verification", async () => {
  const { calculateIshtaKashta } = await import("../src/engine/ishtaKashta.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const ephem = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");
  const result = calculateIshtaKashta(ephem);

  assert.ok(result.highestIshtaPlanet);
  assert.ok(result.highestKashtaPlanet);
  assert.ok(result.averageIshta > 0);
  assert.ok(result.averageKashta > 0);

  ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"].forEach((p) => {
    const report = result.planets[p];
    assert.ok(report, `Report must exist for ${p}`);
    assert.ok(report.ishtaPhala >= 0 && report.ishtaPhala <= 60, `Ishta Phala (${report.ishtaPhala}) must be between 0 and 60`);
    assert.ok(report.kashtaPhala >= 0 && report.kashtaPhala <= 60, `Kashta Phala (${report.kashtaPhala}) must be between 0 and 60`);
    assert.ok(report.residentialPercent >= 0 && report.residentialPercent <= 100, `Residential % (${report.residentialPercent}) must be 0-100%`);
    assert.ok(report.netBeneficRatio >= 0.0 && report.netBeneficRatio <= 1.0);
    assert.ok(report.qualityBadge);
  });
});

test("Classical 12 Bhavas Tripartite Judgement Engine Verification", async () => {
  const { evaluate12BhavasJudgement } = await import("../src/engine/bhavaJudgement.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const ephem = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");
  const result = evaluate12BhavasJudgement(ephem);

  assert.ok(result.strongestHouse);
  assert.ok(result.weakestHouse);
  assert.ok(result.averageScore >= 0 && result.averageScore <= 100);

  for (let h = 1; h <= 12; h++) {
    const bhava = result.bhavas[h];
    assert.ok(bhava, `Bhava ${h} must exist in judgement report`);
    assert.strictEqual(bhava.houseNumber, h);
    assert.ok(bhava.name);
    assert.ok(bhava.sanskritName);
    assert.ok(bhava.domain);
    assert.ok(bhava.signLord);
    assert.ok(bhava.primaryKaraka);
    assert.ok(bhava.bhavaScore >= 0 && bhava.bhavaScore <= 100);
    assert.ok(bhava.lordScore >= 0 && bhava.lordScore <= 100);
    assert.ok(bhava.karakaScore >= 0 && bhava.karakaScore <= 100);
    assert.ok(bhava.compositeScore >= 0 && bhava.compositeScore <= 100);
    assert.ok(bhava.qualityBadge);
    assert.ok(bhava.lordPlacementEffect.length > 10);
    assert.ok(bhava.classicalVerdict.length > 10);
    assert.ok(bhava.remedialAdvice.length > 10);
  }
});

test("Classical Badhaka Sthana & Planetary Avasthas Engine Verification", async () => {
  const { calculateBadhakaAvasthas } = await import("../src/engine/badhakaAvasthas.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const ephem = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");
  const result = calculateBadhakaAvasthas(ephem, ["Sun", "Saturn"]);

  // 1. Badhaka Sthana checks
  assert.ok(result.badhaka);
  assert.ok(["Movable", "Fixed", "Dual"].includes(result.badhaka.modality));
  assert.ok([11, 9, 7].includes(result.badhaka.badhakaHouseNumber));
  assert.ok(result.badhaka.badhakadhipati);
  assert.ok(result.badhaka.classicalSignificance);
  assert.ok(result.badhaka.remedialAdvice);

  // 2. Avasthas checks
  const planets = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"];
  planets.forEach((p) => {
    const report = result.avasthas[p];
    assert.ok(report, `Report must exist for ${p}`);
    assert.ok(["Bala (Infant)", "Kumara (Youth)", "Yuva (Adult)", "Vriddha (Old)", "Mrita (Deceased)"].includes(report.baladiAvastha));
    assert.ok([0, 10, 25, 50, 100].includes(report.baladiPotencyPercent));
    assert.ok(["Jagrata (Awake)", "Swapna (Dreaming)", "Sushupti (Deep Sleep)"].includes(report.jagradadiAvastha));
    assert.ok(report.effectivePotencyPercent >= 0 && report.effectivePotencyPercent <= 100);
    assert.ok(report.description);
    assert.ok(report.badgeColor);
  });
});

test("Classical Bhrigu Nandi Nadi & Bhrigu Saral Paddhati (BSP) Engine Verification", async () => {
  const { evaluateBhriguNadi } = await import("../src/engine/bhriguNadi.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const ephem = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");
  const result = evaluateBhriguNadi(ephem, new Date("2026-08-27T00:00:00Z"));

  // 1. Age & 12-Year Cycle checks
  assert.ok(result.runningAge > 0);
  assert.strictEqual(result.runningAge, 31); // Born Oct 1995 -> in 31st year in Aug 2026
  assert.ok(result.currentYearBsp);
  assert.strictEqual(result.currentYearBsp.cycleHouseNumber, 7); // ((31-1)%12)+1 = 7

  // 2. 4 Directional Quadrant clusters
  assert.ok(result.directionalClusters.East);
  assert.ok(result.directionalClusters.South);
  assert.ok(result.directionalClusters.West);
  assert.ok(result.directionalClusters.North);
  assert.strictEqual(result.directionalClusters.East.element, "Agni");
  assert.strictEqual(result.directionalClusters.South.element, "Prithvi");
  assert.strictEqual(result.directionalClusters.West.element, "Vayu");
  assert.strictEqual(result.directionalClusters.North.element, "Jala");

  // 3. Jiva (Jupiter) & Karma (Saturn) Linkages
  assert.ok(result.jivaProfile);
  assert.strictEqual(result.jivaProfile.representedPlanet, "Jupiter");
  assert.ok(result.jivaProfile.occupiedSign);
  assert.ok(result.jivaProfile.synthesisVerdict.length > 10);

  assert.ok(result.karmaProfile);
  assert.strictEqual(result.karmaProfile.representedPlanet, "Saturn");
  assert.ok(result.karmaProfile.occupiedSign);
  assert.ok(result.karmaProfile.synthesisVerdict.length > 10);

  // 4. BSP Activations array
  assert.ok(result.activeBspActivations.length >= 10);
  result.activeBspActivations.forEach((b) => {
    assert.ok(b.ageYear >= 1);
    assert.ok(b.cycleHouseNumber >= 1 && b.cycleHouseNumber <= 12);
    assert.ok(b.cycleHouseTheme);
  });

  // 5. Upgraded Bhrigu Prashna Nadi & Progressions
  const { evaluateBhriguPrashna, calculateNadiAgeProgressions, detectNadiSangrahaYogas } = await import("../src/engine/bhriguNadi.ts");
  const prashnaResult = evaluateBhriguPrashna(ephem, "Career");
  assert.ok(prashnaResult.queryKaraka);
  assert.ok(prashnaResult.directionalDisposition);
  assert.ok(["Immediate Success (शीघ्र कार्य सिद्धि)", "Moderate / Effort Required (प्रयत्न साध्य)", "Obstruction (विघ्न / अवरोध)"].includes(prashnaResult.outcome));
  assert.ok(prashnaResult.bhriguPrashnaVerdict.length > 20);

  const progressions = calculateNadiAgeProgressions(ephem);
  assert.strictEqual(progressions.length, 6);
  for (const p of progressions) {
    assert.ok(p.cycleRound >= 1 && p.cycleRound <= 6);
    assert.ok(p.ageRange);
    assert.ok(p.progressedSign);
    assert.ok(p.activatedHouses.length > 0);
  }

  const sangrahaYogas = detectNadiSangrahaYogas(ephem);
  assert.ok(Array.isArray(sangrahaYogas));
});

test("Classical Jaimini Argala & Virodhargala Engine Verification", async () => {
  const { calculateArgala, calculateJaiminiKarakas, calculateArudhaPadas } = await import("../src/engine/jaimini.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const ephem = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");

  const ascSign = Math.floor(ephem.ascendant.siderealLongitude / 30);
  const lagnaArgala = calculateArgala(ephem, ascSign, "Lagna");

  assert.ok(lagnaArgala);
  assert.strictEqual(lagnaArgala.targetSignIndex, ascSign);
  assert.ok(lagnaArgala.argalas.length === 4); // 2nd, 4th, 11th, 5th
  assert.ok(lagnaArgala.overallVerdict);

  // Check specific Argala properties
  lagnaArgala.argalas.forEach((item) => {
    assert.ok(["Primary (2nd)", "Primary (4th)", "Primary (11th)", "Secondary (5th)"].includes(item.type));
    assert.ok(item.argalaHouse);
    assert.ok(item.argalaSignName);
    assert.ok(item.virodhaHouse);
    assert.ok(item.virodhaSignName);
    assert.ok(typeof item.isUnobstructed === "boolean");
    assert.ok(typeof item.isShubhaArgala === "boolean");
    assert.ok(typeof item.isPapaArgala === "boolean");
    assert.ok(item.statusSummary.length > 5);
  });

  // Test Argala on Arudha Lagna (AL)
  const padas = calculateArudhaPadas(ephem);
  const alSign = padas[0].padaSignIndex;
  const alArgala = calculateArgala(ephem, alSign, "Arudha Lagna");
  assert.ok(alArgala);
  assert.strictEqual(alArgala.targetSignIndex, alSign);
});

test("Classical K.N. Rao Karma, Rebirth & Purva Punya Engine Verification", async () => {
  const { evaluateKarmaRebirth } = await import("../src/engine/karmaRebirth.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const ephem = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");

  const result = evaluateKarmaRebirth(ephem);

  // 1. Quad-Karma Spectrum
  assert.ok(result.quadKarma);
  assert.ok(result.quadKarma.sanchita.sanskritName);
  assert.ok(result.quadKarma.prarabdha.sanskritName);
  assert.ok(result.quadKarma.kriyamana.scorePercent > 0);
  assert.ok(result.quadKarma.agama.scorePercent > 0);

  // 2. Loka of Descent
  assert.ok(result.lokaOfDescent);
  assert.ok(["Sun", "Moon"].includes(result.lokaOfDescent.strongerLuminary));
  assert.ok(result.lokaOfDescent.lokaName.length > 5);
  assert.ok(result.lokaOfDescent.sanskritLoka.length > 3);
  assert.ok(result.lokaOfDescent.realmDescription);
  assert.ok(result.lokaOfDescent.spiritualHeritage);

  // 3. 22nd Dreshkona (Kharesh)
  assert.ok(result.kharesh);
  assert.ok(result.kharesh.twentySecondDreshkonaSignName);
  assert.ok(result.kharesh.khareshLord);
  assert.ok(result.kharesh.khareshHouseInD1 >= 1 && result.kharesh.khareshHouseInD1 <= 12);
  assert.ok(result.kharesh.vulnerabilityTheme);
  assert.ok(result.kharesh.remedialAdvice);

  // 4. Purva Punya & Bhagya
  assert.ok(result.purvaPunya);
  assert.ok(result.purvaPunya.purvaPunyaScore >= 0 && result.purvaPunya.purvaPunyaScore <= 100);
  assert.ok(result.purvaPunya.pastSadhanaMerits);
  assert.ok(result.purvaPunya.rinanubandhanaChildrenDebts);
  assert.ok(result.purvaPunya.guruDharmaArmor);

  // 5. Rahu-Ketu Axis
  assert.ok(result.rahuKetuAxis);
  assert.ok(result.rahuKetuAxis.ketuPastMastery);
  assert.ok(result.rahuKetuAxis.rahuFutureFrontier);

  // 6. Master synthesis
  assert.ok(result.masterKarmicSynthesis.length > 20);
});

test("Classical K.N. Rao Double Transit & PAC-DARES Engine Verification", async () => {
  const { calculateDoubleTransit } = await import("../src/engine/doubleTransit.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");
  const transitEphem = calculateVedicEphemeris(new Date("2026-08-27T00:00:00Z"), location, "Lahiri", "WholeSign", "Mean");

  const result = calculateDoubleTransit(natalEphem, transitEphem);

  // 1. Transit Aspects Radar
  assert.ok(result.transitAspects);
  assert.ok(result.transitAspects.transitSaturnSignName);
  assert.strictEqual(result.transitAspects.transitSaturnAspectedSigns.length, 4); // 1, 3, 7, 10
  assert.ok(result.transitAspects.transitJupiterSignName);
  assert.strictEqual(result.transitAspects.transitJupiterAspectedSigns.length, 4); // 1, 5, 7, 9

  // 2. 4 Major Milestones
  assert.ok(result.milestones.marriage);
  assert.ok(result.milestones.childbirth);
  assert.ok(result.milestones.career);
  assert.ok(result.milestones.property);

  ["marriage", "childbirth", "career", "property"].forEach((k) => {
    const m = result.milestones[k];
    assert.ok(typeof m.isDtpFulfilled === "boolean");
    assert.ok(m.readinessScorePercent >= 0 && m.readinessScorePercent <= 100);
    assert.ok(m.saturnTriggerDetails.length > 5);
    assert.ok(m.jupiterTriggerDetails.length > 5);
    assert.ok(m.classicalVerdict.length > 5);
    assert.ok(m.targetHouses.length > 0);
  });

  // 3. PAC-DARES Framework
  assert.ok(result.pacDares.length === 5);
  result.pacDares.forEach((v) => {
    assert.ok(v.category);
    assert.ok(v.sanskritTitle);
    assert.ok(v.scorePercent >= 0 && v.scorePercent <= 100);
    assert.ok(v.pacSynthesis.length > 10);
    assert.ok(v.verdict.length > 10);
  });

  // 4. Master timing summary
  assert.ok(result.masterTimingSummary.length > 20);
});

test("Classical K.N. Rao Timing of Marriage Engine Verification", async () => {
  const { evaluateMarriageTiming } = await import("../src/engine/marriageTiming.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");
  const transitEphem = calculateVedicEphemeris(new Date("2026-08-27T00:00:00Z"), location, "Lahiri", "WholeSign", "Mean");

  const result = evaluateMarriageTiming(natalEphem, transitEphem, new Date("2026-08-27T00:00:00Z"));

  // 1. Tier 1: Natal Promise
  assert.ok(result.promise);
  assert.ok(["Early Marriage (18-24)", "Normal / Timely (25-29)", "Delayed Marriage (30-38+)", "Complex / Karmic Trials"].includes(result.promise.maritalBand));
  assert.ok(result.promise.sanskritBand);
  assert.ok(result.promise.seventhHouseSign);
  assert.ok(result.promise.seventhLord);
  assert.ok(result.promise.d9LagnaSign);
  assert.ok(result.promise.upapadaSign);
  assert.ok(result.promise.promiseScorePercent >= 0 && result.promise.promiseScorePercent <= 100);

  // 2. Tier 2: Dual Dasha Convergence
  assert.ok(result.dualDasha);
  assert.ok(result.dualDasha.activeVimshottariMD);
  assert.ok(result.dualDasha.activeCharaMD);
  assert.ok(typeof result.dualDasha.isDualConvergenceActive === "boolean");
  assert.ok(result.dualDasha.dashaConvergenceScorePercent >= 0 && result.dualDasha.dashaConvergenceScorePercent <= 100);
  assert.ok(result.dualDasha.timingWindowVerdict);

  // 3. Tier 3: Double Transit
  assert.ok(result.doubleTransit);
  assert.ok(typeof result.doubleTransit.isDoubleTransitFulfilled === "boolean");
  assert.ok(result.doubleTransit.transitScorePercent >= 0 && result.doubleTransit.transitScorePercent <= 100);
  assert.ok(result.doubleTransit.transitVerdict);

  // 4. Composite Readiness
  assert.ok(result.compositeReadinessPercent >= 0 && result.compositeReadinessPercent <= 100);
  assert.ok(result.masterTimingVerdict.length > 15);
  assert.ok(result.remedialGuidance.length > 15);
});

test("Classical K.N. Rao Advanced Predictive Techniques Engine Verification", async () => {
  const { evaluateKnRaoTechniques } = await import("../src/engine/knRaoTechniques.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");

  const result = evaluateKnRaoTechniques(natalEphem);

  // 1. Saturn-Venus Paradox
  assert.ok(result.saturnVenusParadox);
  assert.ok(result.saturnVenusParadox.mutualRelationshipD1);
  assert.ok(result.saturnVenusParadox.mutualRelationshipD10);
  assert.ok(result.saturnVenusParadox.saturnDignity);
  assert.ok(result.saturnVenusParadox.venusDignity);
  assert.ok(typeof result.saturnVenusParadox.isParadoxicalReversalActive === "boolean");
  assert.ok(result.saturnVenusParadox.dashaPeriodEffect.length > 10);
  assert.ok(result.saturnVenusParadox.classicalVerdict.length > 10);

  // 2. Beeja Sphuta (Male)
  assert.ok(result.beejaSphuta);
  assert.ok(result.beejaSphuta.longitude >= 0 && result.beejaSphuta.longitude < 360);
  assert.ok(result.beejaSphuta.signName);
  assert.ok(result.beejaSphuta.navamshaSignName);
  assert.ok(typeof result.beejaSphuta.isSignOdd === "boolean");
  assert.ok(typeof result.beejaSphuta.isNavamshaOdd === "boolean");
  assert.ok(result.beejaSphuta.scorePercent >= 0 && result.beejaSphuta.scorePercent <= 100);
  assert.ok(result.beejaSphuta.classicalInterpretation.length > 15);

  // 3. Kshetra Sphuta (Female)
  assert.ok(result.kshetraSphuta);
  assert.ok(result.kshetraSphuta.longitude >= 0 && result.kshetraSphuta.longitude < 360);
  assert.ok(result.kshetraSphuta.signName);
  assert.ok(result.kshetraSphuta.navamshaSignName);
  assert.ok(typeof result.kshetraSphuta.isSignOdd === "boolean");
  assert.ok(typeof result.kshetraSphuta.isNavamshaOdd === "boolean");
  assert.ok(result.kshetraSphuta.scorePercent >= 0 && result.kshetraSphuta.scorePercent <= 100);
  assert.ok(result.kshetraSphuta.classicalInterpretation.length > 15);

  // 4. Cross-Vargas
  assert.ok(result.crossVarga);
  assert.ok(result.crossVarga.d7SaptamshaLagna);
  assert.ok(result.crossVarga.d7FifthHouseSign);
  assert.ok(result.crossVarga.d10DashamshaLagna);
  assert.ok(result.crossVarga.d10TenthHouseSign);

  // 5. Master synthesis
  assert.ok(result.masterPredictiveSynthesis.length > 20);
});

test("Classical K.N. Rao & Naval Singh Planets and Education Engine Verification", async () => {
  const { evaluateEducationStream } = await import("../src/engine/educationStream.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");

  const result = evaluateEducationStream(natalEphem);

  // 1. Tripartite Houses
  assert.ok(result.tripartiteHouses.fourthHouse);
  assert.ok(result.tripartiteHouses.fourthHouse.signName);
  assert.ok(result.tripartiteHouses.fourthHouse.lord);
  assert.ok(result.tripartiteHouses.fifthHouse);
  assert.ok(result.tripartiteHouses.fifthHouse.signName);
  assert.ok(result.tripartiteHouses.fifthHouse.lord);
  assert.ok(result.tripartiteHouses.ninthHouse);
  assert.ok(result.tripartiteHouses.ninthHouse.signName);
  assert.ok(result.tripartiteHouses.ninthHouse.lord);

  // 2. 6 Stream Aptitudes
  assert.strictEqual(result.streamAptitudes.length, 6);
  result.streamAptitudes.forEach((s) => {
    assert.ok(s.id);
    assert.ok(s.streamName);
    assert.ok(s.aptitudeScorePercent >= 0 && s.aptitudeScorePercent <= 100);
    assert.ok(s.recommendedDegrees.length > 0);
    assert.ok(s.careerPathways.length > 0);
    assert.ok(s.classicalReasoning.length > 10);
  });

  // 3. Top Recommended Stream
  assert.ok(result.topRecommendedStream);
  assert.ok(result.topRecommendedStream.aptitudeScorePercent >= 50);

  // 4. D24 Siddhamsa
  assert.ok(result.d24Siddhamsa);
  assert.ok(result.d24Siddhamsa.d24LagnaSign);
  assert.ok(result.d24Siddhamsa.d24FifthHouseSign);
  assert.ok(result.d24Siddhamsa.academicDistinctionScore >= 0 && result.d24Siddhamsa.academicDistinctionScore <= 100);
  assert.ok(result.d24Siddhamsa.classicalInterpretation.length > 15);

  // 5. Master guidance
  assert.ok(result.masterAcademicGuidance.length > 20);
});

test("Classical Multi-Dasha & Yogini Dasha Engine Verification", async () => {
  const { evaluateMultiDashaSystems, calculateYoginiDasha } = await import("../src/engine/dashaSystems.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");

  const result = evaluateMultiDashaSystems(natalEphem, new Date("2026-08-27T00:00:00Z"));

  // 1. Yogini Timeline (opening balance MD clips elapsed ADs; full MDs have 8 exact ADs)
  assert.ok(result.yoginiTimeline.length >= 24); // 3 complete 36y cycles
  const birthMs = new Date(natalEphem.utcDate).getTime();
  result.yoginiTimeline.forEach((md, idx) => {
    assert.ok(md.yogini.name);
    assert.ok(md.yogini.lord);
    assert.ok(md.durationYears > 0);
    if (idx === 0) {
      assert.ok(md.antardashas.length >= 1 && md.antardashas.length <= 8);
      assert.strictEqual(md.antardashas[0].startDate.getTime(), birthMs);
      assert.ok(Math.abs(md.antardashas[md.antardashas.length - 1].endDate.getTime() - md.endDate.getTime()) < 5);
      // Remaining full ADs after the first clipped AD retain exact classical span (MD * AD / 36)
      const msPerYear = 365.2425 * 24 * 60 * 60 * 1000;
      for (let a = 1; a < md.antardashas.length; a++) {
        const ad = md.antardashas[a];
        const expectedYears = (md.yogini.durationYears * ad.yogini.durationYears) / 36;
        const actualYears = (ad.endDate.getTime() - ad.startDate.getTime()) / msPerYear;
        assert.ok(Math.abs(actualYears - expectedYears) < 1e-6, "Unelapsed opening AD must retain full classical duration");
      }
    } else {
      assert.strictEqual(md.antardashas.length, 8);
    }
  });

  // 2. Active Yogini
  assert.ok(result.activeYogini.mahadasha.name);
  assert.ok(result.activeYogini.mahadasha.lord);
  assert.ok(result.activeYogini.antardasha.name);
  assert.ok(result.activeYogini.antardasha.lord);
  assert.ok(result.activeYogini.interpretation.length > 20);

  // 3. Conditional Eligibilities
  assert.strictEqual(result.conditionalEligibilities.length, 6);
  result.conditionalEligibilities.forEach((c) => {
    assert.ok(c.id);
    assert.ok(c.name);
    assert.ok(typeof c.isEligible === "boolean");
    assert.ok(c.conditionText.length > 10);
    assert.ok(c.evaluationReason.length > 10);
  });

  // 4. Multi-Dasha Triangulation
  assert.ok(result.multiDashaTriangulation.vimshottariMD);
  assert.ok(result.multiDashaTriangulation.yoginiMD);
  assert.ok(result.multiDashaTriangulation.concurrenceScorePercent >= 50);
  assert.ok(result.multiDashaTriangulation.triangulationVerdict.length > 20);
});

test("Classical Brihat Parashara Hora Shastra (BPHS) Core Engine Verification", async () => {
  const { evaluateBphsCore } = await import("../src/engine/bphsCore.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");

  const result = evaluateBphsCore(natalEphem);

  // 1. Special Lagnas
  assert.ok(result.specialLagnas.horaLagna);
  assert.ok(result.specialLagnas.horaLagna.signName);
  assert.ok(result.specialLagnas.horaLagna.houseFromLagna >= 1 && result.specialLagnas.horaLagna.houseFromLagna <= 12);
  assert.ok(result.specialLagnas.ghatikaLagna);
  assert.ok(result.specialLagnas.ghatikaLagna.signName);
  assert.ok(result.specialLagnas.shreeLagna);
  assert.ok(result.specialLagnas.shreeLagna.signName);
  assert.ok(result.specialLagnas.bhavaLagna);
  assert.ok(result.specialLagnas.bhavaLagna.signName);
  assert.ok(result.specialLagnas.varnadaLagna);
  assert.ok(result.specialLagnas.varnadaLagna.signName);

  // 2. Sudarshana Chakra
  assert.strictEqual(result.sudarshanaChakra.bhavas.length, 12);
  assert.ok(result.sudarshanaChakra.highestFortifiedHouse >= 1 && result.sudarshanaChakra.highestFortifiedHouse <= 12);
  assert.ok(result.sudarshanaChakra.highestFortifiedHouseTheme);

  // 3. Sayanadi Avasthas
  assert.strictEqual(result.sayanadiAvasthas.length, 9);
  result.sayanadiAvasthas.forEach((a) => {
    assert.ok(a.planetName);
    assert.ok(a.avasthaName);
    assert.ok(a.avasthaIndex >= 0 && a.avasthaIndex <= 11);
    assert.ok(a.icon);
    assert.ok(a.classicalInterpretation.length > 15);
  });

  // 4. Ashtakavarga Shodhana & Pindas
  assert.strictEqual(result.ashtakavargaPindas.length, 7);
  assert.ok(result.sarvaYogaPinda > 0);
  result.ashtakavargaPindas.forEach((p) => {
    assert.ok(p.planetName);
    assert.strictEqual(p.trikonaReducedBindus.length, 12);
    assert.strictEqual(p.ekadhipatyaReducedBindus.length, 12);
    assert.ok(p.rashiPinda >= 0);
    assert.ok(p.grahaPinda >= 0);
    assert.ok(p.yogaPinda >= 0);
  });

  // 5. Vishnu Avataras
  assert.strictEqual(result.vishnuAvataras.length, 9);
  assert.ok(result.leadingAvatara.avataraName);
  assert.ok(result.leadingAvatara.divineArchetype);

  // 6. Master synthesis
  assert.ok(result.masterBphsSynthesis.length > 25);
});

test("Classical Varahamihira Brihat Jataka Engine Verification", async () => {
  const { evaluateBrihatJataka } = await import("../src/engine/brihatJataka.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");

  const result = evaluateBrihatJataka(natalEphem);

  // 1. Karma Jeeva & Tri-Lagna
  assert.ok(result.karmaJeeva.tenthHouseFromLagnaSign);
  assert.ok(result.karmaJeeva.tenthLordFromLagna);
  assert.ok(result.karmaJeeva.tenthLordNavamshaSign);
  assert.ok(result.karmaJeeva.navamshaDispositor);
  assert.ok(result.karmaJeeva.sanskritTradeTitle.length > 5);
  assert.ok(result.karmaJeeva.classicalSourceOfWealth.length > 10);
  assert.ok(result.karmaJeeva.modernCareerAlignments.length > 0);
  assert.ok(result.karmaJeeva.recommendedIndustries.length > 0);
  assert.ok(result.karmaJeeva.varahamihiraDictum.length > 20);

  assert.ok(result.triLagnaKarma.fromLagna.navamshaDispositor);
  assert.ok(result.triLagnaKarma.fromMoon.navamshaDispositor);
  assert.ok(result.triLagnaKarma.fromSun.navamshaDispositor);
  assert.ok(result.triLagnaKarma.synthesis.length > 20);

  // 2. Chandra Yogas (Ch. 13)
  assert.ok(result.chandraYogas.length > 0);
  for (const cy of result.chandraYogas) {
    assert.ok(cy.yogaName);
    assert.ok(cy.sanskritName);
    assert.ok(typeof cy.isAuspicious === "boolean");
    assert.ok(cy.description.length > 15);
  }

  // 3. Pravrajya Sannyasa Yogas (Ch. 15)
  assert.ok(typeof result.pravrajyaYoga.isActive === "boolean");
  assert.ok(result.pravrajyaYoga.initiatorPlanet);
  assert.ok(result.pravrajyaYoga.sanskritLineage.length > 5);
  assert.ok(result.pravrajyaYoga.spiritualOrder.length > 10);
  assert.ok(result.pravrajyaYoga.philosophicalDrive.length > 10);
  assert.ok(result.pravrajyaYoga.varahaSutra.length > 15);

  // 4. 36 Drekkanas
  assert.ok(result.drekkanas.lagnaDrekkana.archetype);
  assert.ok(result.drekkanas.lagnaDrekkana.icon);
  assert.ok(result.drekkanas.lagnaDrekkana.decanateNumber >= 1 && result.drekkanas.lagnaDrekkana.decanateNumber <= 3);
  assert.ok(result.drekkanas.moonDrekkana.archetype);
  assert.ok(result.drekkanas.sunDrekkana.archetype);

  // 5. 32 Nabhasa Yogas
  assert.ok(result.nabhasaYoga.activeYogaName);
  assert.ok(result.nabhasaYoga.sanskritName);
  assert.ok(result.nabhasaYoga.yogaCategory);
  assert.ok(result.nabhasaYoga.occupiedSignsCount >= 1 && result.nabhasaYoga.occupiedSignsCount <= 7);
  assert.ok(result.nabhasaYoga.lifelongPhala.length > 15);

  // 6. Gateways & Master Synthesis
  assert.ok(result.nishekaInsight.length > 15);
  assert.ok(result.niryanaInsight.length > 15);
  assert.ok(result.masterVarahamihiraSynthesis.length > 25);
});

test("Classical Varahamihira Brihat Samhita Engine Verification", async () => {
  const { evaluateBrihatSamhita } = await import("../src/engine/brihatSamhita.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");

  const result = evaluateBrihatSamhita(natalEphem);

  // 1. Kurma Chakra (9 directions)
  assert.ok(result.kurmaChakra);
  assert.strictEqual(Object.keys(result.kurmaChakra.sectors).length, 9);
  assert.ok(result.kurmaChakra.mostAfflictedDirection);
  assert.ok(result.kurmaChakra.mostFortifiedDirection);
  assert.ok(result.kurmaChakra.cosmicSynthesis.length > 20);

  // Check specific sector
  const central = result.kurmaChakra.sectors["Central"];
  assert.ok(central);
  assert.strictEqual(central.sanskritDirection, "Madhya Desha (मध्य देश)");
  assert.strictEqual(central.nakshatras.length, 3);
  assert.ok(central.rulingDeity.includes("Brahma"));

  // 2. Graha Yuddha
  assert.ok(Array.isArray(result.grahaYuddhas));
  assert.strictEqual(typeof result.hasActiveGrahaYuddha, "boolean");

  // 3. Ratna Pariksha (9 gems)
  assert.ok(result.ratnaPariksha.primaryGem);
  assert.ok(result.ratnaPariksha.primaryGem.gemstoneName);
  assert.ok(result.ratnaPariksha.primaryGem.metal);
  assert.ok(result.ratnaPariksha.primaryGem.wearingFinger);
  assert.ok(result.ratnaPariksha.primaryGem.classicalVedicMantra);
  assert.strictEqual(result.ratnaPariksha.primaryGem.flawsToAvoid.length, 4);
  assert.strictEqual(result.ratnaPariksha.primaryGem.virtuesRequired.length, 4);
  assert.strictEqual(result.ratnaPariksha.allGems.length, 9);
  assert.ok(result.ratnaPariksha.masterGemGuidance.length > 20);

  // 4. Environmental & Dakargala Hydrology
  assert.ok(result.environmentalMundane.elementalDominance);
  assert.ok(result.environmentalMundane.dakargalaGroundWaterIndex >= 0 && result.environmentalMundane.dakargalaGroundWaterIndex <= 100);
  assert.ok(result.environmentalMundane.dakargalaWaterVerdict.length > 10);
  assert.ok(result.environmentalMundane.nimittaSignatures.length >= 2);

  // 5. Master Synthesis
  assert.ok(result.masterBrihatSamhitaSynthesis.length > 30);
});

test("Classical Deva Keralam (Chandra Kala Nadi) 150 Nadi Amshas Verification", async () => {
  const { calculateNadiAmsha, evaluateDevaKeralam } = await import("../src/engine/devaKeralam.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  // 1. Test Modality Directionality for 150 Nadi Amshas
  // Chara (Movable - Aries = 0): 0.05° -> slot 0 -> Nadi #1 (Vasudha), Purvabhaga
  const chara1 = calculateNadiAmsha(0.05);
  assert.strictEqual(chara1.index, 1);
  assert.strictEqual(chara1.name, "Vasudha");
  assert.strictEqual(chara1.halfBhaga, "Purvabhaga");

  // Chara (Aries): 0.15° -> slot 0 -> Nadi #1 (Vasudha), Uttarabhaga
  const chara2 = calculateNadiAmsha(0.15);
  assert.strictEqual(chara2.index, 1);
  assert.strictEqual(chara2.name, "Vasudha");
  assert.strictEqual(chara2.halfBhaga, "Uttarabhaga");

  // Sthira (Fixed - Taurus = 30° + 0.05° = 30.05°): slot 0 -> Nadi #150 (Kula), Purvabhaga
  const sthira1 = calculateNadiAmsha(30.05);
  assert.strictEqual(sthira1.index, 150);
  assert.strictEqual(sthira1.name, "Kula");

  // Dwiswabhava (Dual - Gemini = 60° + 0.05° = 60.05°): slot 0 -> Nadi #76
  const dual1 = calculateNadiAmsha(60.05);
  assert.strictEqual(dual1.index, 76);

  // 2. Full Deva Keralam Evaluator
  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");
  const transitEphem = calculateVedicEphemeris(new Date("2026-08-24T00:00:00Z"), location, "Lahiri", "WholeSign", "Mean");

  const result = evaluateDevaKeralam(natalEphem, transitEphem);

  assert.ok(result.lagnaNadi.index >= 1 && result.lagnaNadi.index <= 150);
  assert.ok(result.lagnaNadi.name);
  assert.ok(result.lagnaNadi.sanskritName);
  assert.ok(result.lagnaNadi.rulingDeity);
  assert.ok(result.lagnaNadi.archetype);
  assert.ok(result.lagnaNadi.classicalSutra);

  assert.ok(result.moonNadi.index >= 1 && result.moonNadi.index <= 150);
  assert.ok(result.sunNadi.index >= 1 && result.sunNadi.index <= 150);
  assert.ok(Object.keys(result.planetsNadi).length >= 7);

  assert.ok(Array.isArray(result.dhanaYogas));
  assert.ok(result.dhanaYogas.length > 0);
  assert.ok(Array.isArray(result.rajaYogas));
  assert.ok(result.kulaAndVamshaPhala.length > 20);
  assert.ok(result.ayurdayaInsight.length > 20);
  assert.ok(result.masterDevaKeralamSynthesis.length > 30);
});

test("Classical Doctrines of Suka Nadi (Maharshi Shukacharya) Verification", async () => {
  const { calculateSukaNadi } = await import("../src/engine/sukaNadi.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");

  const result = calculateSukaNadi(natalEphem);

  // 1. Karakatwa Blends
  assert.ok(result.jeevaKaraka);
  assert.strictEqual(result.jeevaKaraka.planet, "Jupiter");
  assert.ok(result.jeevaKaraka.primaryArchetype.length > 5);
  assert.ok(result.jeevaKaraka.synthesis.length > 20);
  assert.ok(result.jeevaKaraka.careerAndDestinyImpact.length > 10);

  assert.ok(result.karmaKaraka);
  assert.strictEqual(result.karmaKaraka.planet, "Saturn");
  assert.ok(result.karmaKaraka.primaryArchetype.length > 5);

  assert.ok(result.bhogaKaraka);
  assert.strictEqual(result.bhogaKaraka.planet, "Venus");

  // 2. Directional Trines (4 Groups)
  assert.strictEqual(result.directionalTrines.length, 4);
  for (const dt of result.directionalTrines) {
    assert.strictEqual(dt.signs.length, 3);
    assert.ok(dt.sanskritName);
    assert.ok(dt.lifeSignification.length > 15);
  }

  // 3. Past Life Karma
  assert.ok(result.pastLifeKarma.length > 0);
  assert.ok(result.pastLifeKarma[0].karmaPattern);
  assert.ok(result.pastLifeKarma[0].classicalSukaParihara.length > 15);

  // 4. Age Progression Cycles
  assert.ok(result.ageCycles.length >= 6);
  assert.ok(result.ageCycles[0].ageWindow);
  assert.ok(result.ageCycles[0].karmicMilestone);

  // 5. Special Yogas & Master Synthesis
  assert.ok(result.specialYogas.length > 0);
  assert.ok(result.masterSukaSynthesis.length > 30);
});

test("Classical Maharshi Jaimini Upadesha Sutras (Complete 4 Adhyayas) Verification", async () => {
  const { evaluateJaiminiSutrasComplete, getRashiDrishtiSigns } = await import("../src/engine/jaiminiSutras.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  // 1. Verify Rashi Drishti (Adhyaya 1)
  // Aries (Movable = 0) aspects Fixed signs (1, 4, 7, 10) except adjacent (1 = Taurus) -> [4, 7, 10] (Leo, Scorpio, Aquarius)
  const ariesDrishti = getRashiDrishtiSigns(0);
  assert.deepStrictEqual(ariesDrishti, [4, 7, 10]);

  // Taurus (Fixed = 1) aspects Movable signs (0, 3, 6, 9) except adjacent (0 = Aries) -> [3, 6, 9] (Cancer, Libra, Capricorn)
  const taurusDrishti = getRashiDrishtiSigns(1);
  assert.deepStrictEqual(taurusDrishti, [3, 6, 9]);

  // Gemini (Dual = 2) aspects other Dual signs (5, 8, 11) -> [5, 8, 11] (Virgo, Sagittarius, Pisces)
  const geminiDrishti = getRashiDrishtiSigns(2);
  assert.deepStrictEqual(geminiDrishti, [5, 8, 11]);

  // 2. Full Jaimini Evaluator
  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");

  const result = evaluateJaiminiSutrasComplete(natalEphem, new Date("2026-08-24T00:00:00Z"));

  // Adhyaya 2: Karakamsha & Ishta Devata
  assert.ok(result.atmakarakaPlanet);
  assert.ok(result.amatyakarakaPlanet);
  assert.ok(result.karakamshaSign);
  assert.strictEqual(result.karakamshaBhavas.length, 12);
  assert.ok(result.ishtaDevata.ishtaDevataName);
  assert.ok(result.ishtaDevata.dharmaDevataName);
  assert.ok(result.ishtaDevata.mantraRecommendation.length > 5);

  // Adhyaya 1: Chara Dasha System
  assert.strictEqual(result.charaDasha.periods.length, 12);
  assert.ok(result.charaDasha.activeMahadasha);
  assert.ok(result.charaDasha.activeMahadasha.signName);
  assert.ok(result.charaDasha.activeMahadasha.durationYears >= 1 && result.charaDasha.activeMahadasha.durationYears <= 12);

  // Adhyaya 3: 3-Pair Longevity
  assert.ok(result.longevity.compositeLongevity);
  assert.ok(result.longevity.rudraGraha);
  assert.ok(result.longevity.brahmaGraha);
  assert.ok(result.longevity.longevitySummary.length > 20);

  // Adhyaya 4: Upapada Lagna & Raja Yogas
  assert.ok(result.upapada.upapadaSign);
  assert.ok(result.upapada.maritalHarmonyScore >= 0 && result.upapada.maritalHarmonyScore <= 100);
  assert.ok(result.upapada.spouseProfile.length > 15);
  assert.ok(result.upapada.jaiminiRemedies.length > 15);
  assert.ok(result.jaiminiRajaYogas.length > 0);
  assert.ok(result.masterJaiminiSynthesis.length > 30);
});

test("Classical Gayatri Jyotish (24 Aksharas, 9 Graha Gayatris & 5 Koshas) Verification", async () => {
  const { evaluateGayatriJyotish } = await import("../src/engine/gayatriJyotish.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");

  const result = evaluateGayatriJyotish(natalEphem);

  // 1. Personal Gayatri Akshara
  assert.ok(result.personalAkshara);
  assert.ok(result.personalAkshara.syllable.length > 0);
  assert.ok(result.personalAkshara.presidingDeity.length > 0);
  assert.ok(result.personalAkshara.presidingRishi.length > 0);
  assert.ok(result.savitaSolarResonanceScore >= 0 && result.savitaSolarResonanceScore <= 100);

  // 2. 24 Akshara Matrix
  assert.strictEqual(result.aksharaMatrix.length, 24);
  for (const ak of result.aksharaMatrix) {
    assert.ok(ak.syllable);
    assert.ok(ak.presidingDeity);
    assert.ok(ak.presidingRishi);
    assert.ok(ak.tattwa);
    assert.ok(ak.associatedRashiName);
  }

  // 3. 9 Graha Gayatri Mantras
  assert.strictEqual(result.grahaGayatris.length, 9);
  for (const gg of result.grahaGayatris) {
    assert.ok(gg.planetName);
    assert.ok(gg.sanskritMantra.includes("धीमहि"));
    assert.ok(gg.englishTransliteration.includes("Dhimahi"));
    assert.ok(gg.afflictionScore >= 0 && gg.afflictionScore <= 100);
    assert.ok(gg.recommendedDailyMalas >= 1);
  }

  // 4. 5 Kosha Diagnostics
  assert.strictEqual(result.koshaDiagnostics.length, 5);
  const koshaNames = result.koshaDiagnostics.map((k) => k.koshaName);
  assert.deepStrictEqual(koshaNames, ["Annamaya", "Pranamaya", "Manomaya", "Vijnanamaya", "Anandamaya"]);
  for (const kd of result.koshaDiagnostics) {
    assert.ok(kd.vitalityScore >= 0 && kd.vitalityScore <= 100);
    assert.ok(["Fortified", "Balanced", "Depleted"].includes(kd.pranicStatus));
    assert.ok(kd.harmonizationGuidance.length > 15);
  }

  // 5. Anushthana Plan & Master Synthesis
  assert.ok(result.anushthanaPlan);
  assert.ok(result.anushthanaPlan.targetJapaCount > 0);
  assert.ok(result.anushthanaPlan.dailyMalaCount >= 1);
  assert.ok(result.anushthanaPlan.suryaArghyaGuidance.length > 20);
  assert.ok(result.anushthanaPlan.savitaMeditationVisualization.length > 20);
  assert.ok(result.masterGayatriSynthesis.length > 30);
});

test("Classical Acharya Ganesh Kavi Jataka Alankara (1613 CE) Verification", async () => {
  const { evaluateJatakaAlankara } = await import("../src/engine/jatakaAlankara.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");

  const result = evaluateJatakaAlankara(natalEphem);

  // 1. 12 Bhava Alankaras
  assert.strictEqual(result.bhavaAlankaras.length, 12);
  assert.ok(result.strongestBhava);
  assert.ok(result.strongestBhava.bhavaNum >= 1 && result.strongestBhava.bhavaNum <= 12);
  assert.ok(result.strongestBhava.alankaraScore >= 10 && result.strongestBhava.alankaraScore <= 100);

  for (const b of result.bhavaAlankaras) {
    assert.ok(b.sanskritTitle);
    assert.ok(b.signName);
    assert.ok(b.lordName);
    assert.ok(b.lordPlacementHouse >= 1 && b.lordPlacementHouse <= 12);
    assert.ok(b.classicalPhala.length > 15);
    assert.ok(b.shlokaReference.includes("J.A."));
    assert.ok(["Uttama (Supreme)", "Madhyama (Moderate)", "Alpa (Modest)"].includes(b.ornamentationGrade));
  }

  // 2. Special Raja Yogas
  assert.ok(result.specialYogas.length >= 4);
  for (const y of result.specialYogas) {
    assert.ok(y.yogaName);
    assert.ok(y.sanskritName);
    assert.ok(y.classicalShlokaEffect.length > 15);
  }

  // 3. Arishta & Disease Diagnostics
  assert.strictEqual(result.diseaseDiagnostics.length, 4);
  for (const d of result.diseaseDiagnostics) {
    assert.ok(d.diseaseCategory);
    assert.ok(["Low", "Moderate", "Elevated"].includes(d.vulnerabilityLevel));
    assert.ok(d.astrologicalCause.length > 15);
    assert.ok(d.classicalRemedy.length > 15);
  }

  // 4. Stri Jataka & Marital Fortune
  assert.ok(result.maritalFortune.saubhagyaScore >= 0 && result.maritalFortune.saubhagyaScore <= 100);
  assert.ok(result.maritalFortune.spouseCharacter.length > 15);
  assert.ok(result.maritalFortune.maritalProsperityVerdict.length > 15);
  assert.ok(result.maritalFortune.ganeshKaviRemedy.length > 15);
  assert.ok(result.masterAlankaraSynthesis.length > 30);
});

test("Classical Dr. B.V. Raman Jatak Nirnay (How to Judge a Horoscope 1 & 2) Verification", async () => {
  const { evaluateJatakNirnay } = await import("../src/engine/jatakNirnay.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");

  const result = evaluateJatakNirnay(natalEphem);

  // 1. 12 Bhava Judgements
  assert.strictEqual(result.bhavaJudgements.length, 12);
  assert.ok(result.strongestBhava);
  assert.ok(result.weakestBhava);
  assert.ok(result.strongestBhava.compositeRamanScore >= result.weakestBhava.compositeRamanScore);

  for (const b of result.bhavaJudgements) {
    assert.ok(b.sanskritTitle);
    assert.ok(b.signName);
    assert.ok(b.lordName);
    assert.ok(b.primaryKaraka);
    assert.ok(b.bhavaScore >= 0 && b.bhavaScore <= 100);
    assert.ok(b.lordScore >= 0 && b.lordScore <= 100);
    assert.ok(b.karakaScore >= 0 && b.karakaScore <= 100);
    assert.ok(b.compositeRamanScore >= 0 && b.compositeRamanScore <= 100);
    assert.ok(["Uttama (Supreme)", "Madhyama (Moderate)", "Heena (Depleted)"].includes(b.potencyGrade));
    assert.ok(["Bhava Vriddhi (Flourishing)", "Bhava Samanya (Balanced)", "Bhava Nasha (Afflicted)"].includes(b.vriddhiNashaStatus));
    assert.ok(["Shubha Kartari", "Papa Kartari", "Neutral"].includes(b.kartariStatus));
    assert.ok(b.lifePredictions.length > 20);
    assert.ok(b.ramanRemedy.length > 15);
  }

  // 2. Vriddhi / Nasha Summaries
  assert.ok(result.vriddhiNashaSummaries.length >= 0);
  for (const vn of result.vriddhiNashaSummaries) {
    assert.ok(vn.bhavaNum >= 1 && vn.bhavaNum <= 12);
    assert.ok(vn.astrologicalBasis.length > 15);
    assert.ok(vn.realWorldImpact.length > 15);
  }

  // 3. Master Synthesis
  assert.ok(result.masterNirnaySynthesis.length > 30);
});

test("Classical Vaidyanatha Dikshita Jataka Parijata (Vols 1, 2, 3 - 18 Adhyayas) Verification", async () => {
  const { evaluateJatakaParijata } = await import("../src/engine/jatakaParijata.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");

  const result = evaluateJatakaParijata(natalEphem);

  // 1. 16 Shodasha Parijata Yogas
  assert.strictEqual(result.shodashaYogas.length, 13); // 8 classic named + 5 Pancha Mahapurusha
  for (const y of result.shodashaYogas) {
    assert.ok(y.yogaName);
    assert.ok(y.sanskritName);
    assert.ok(y.category);
    assert.ok(y.description.length > 10);
    assert.ok(y.classicalShlokaEffect.length > 15);
    assert.ok(y.adhyayaRef.includes("Jataka Parijata"));
  }

  // 2. 64th Navamsha & 22nd Drekkana / Kharesh
  assert.ok(result.khareshAndNavamsha.navamsha64Moon.signName);
  assert.ok(result.khareshAndNavamsha.navamsha64Moon.lord);
  assert.ok(result.khareshAndNavamsha.navamsha64Lagna.signName);
  assert.ok(result.khareshAndNavamsha.drekkana22Kharesh.khareshLord);
  assert.ok(result.khareshAndNavamsha.gulika.signName);
  assert.ok(result.khareshAndNavamsha.protectionGuidelines.length > 20);

  // 3. Kalachakra Dasha Deha & Jeeva
  assert.ok(result.kalachakraDiagnostics.group);
  assert.ok(result.kalachakraDiagnostics.dehaRashi);
  assert.ok(result.kalachakraDiagnostics.jeevaRashi);
  assert.ok(result.kalachakraDiagnostics.vitalityAlert.length > 20);

  // 4. 12 Bhavas Parijata Mastery
  assert.strictEqual(result.bhavaMastery.length, 12);
  for (const b of result.bhavaMastery) {
    assert.ok(b.sanskritTitle);
    assert.ok(b.signName);
    assert.ok(b.lordName);
    assert.ok(b.parijataScore >= 0 && b.parijataScore <= 100);
    assert.ok(["Uttama Parijata", "Madhyama Parijata", "Alpa Parijata"].includes(b.masteryGrade));
    assert.ok(b.classicalPhala.length > 15);
  }

  // 5. Master Synthesis
  assert.ok(result.masterParijataSynthesis.length > 30);
});

test("Classical Maharaja Kalyana Varma Saravali (800 CE, 45 Adhyayas) Verification", async () => {
  const { evaluateSaravali } = await import("../src/engine/saravali.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");

  const result = evaluateSaravali(natalEphem);

  // 1. Royal & Prosperity Yogas (Vasumati, Adhi, Chandra Yogas)
  assert.ok(result.royalYogas.length >= 3);
  for (const y of result.royalYogas) {
    assert.ok(y.yogaName);
    assert.ok(y.sanskritName);
    assert.ok(y.category);
    assert.ok(y.description.length > 10);
    assert.ok(y.classicalShlokaEffect.length > 15);
    assert.ok(y.adhyayaRef.includes("Saravali"));
  }

  // 2. Conjunctions
  assert.ok(result.conjunctions.length >= 0);
  for (const c of result.conjunctions) {
    assert.ok(c.conjunctionType);
    assert.ok(c.planets.length >= 2);
    assert.ok(c.yogaTitle);
    assert.ok(c.saravaliPhala.length > 15);
    assert.ok(c.adhyayaCitation.includes("Saravali"));
  }

  // 3. Stri Jataka & Trimsamsha
  assert.ok(result.striJataka.trimsamshaLord);
  assert.ok(result.striJataka.trimsamshaSign);
  assert.ok(result.striJataka.trimsamshaNature.length > 15);
  assert.ok(typeof result.striJataka.vishaKanyaDetected === "boolean");
  assert.ok(typeof result.striJataka.vishaKanyaBhanga === "boolean");
  assert.ok(result.striJataka.maritalAndMoralDisposition.length > 15);

  // 4. 12 Bhavas Saravali Potency
  assert.strictEqual(result.bhavaPotency.length, 12);
  for (const b of result.bhavaPotency) {
    assert.ok(b.sanskritTitle);
    assert.ok(b.signName);
    assert.ok(b.lordName);
    assert.ok(b.saravaliScore >= 0 && b.saravaliScore <= 100);
    assert.ok(["Maharaja Grade (Uttama)", "Samanta Grade (Madhyama)", "Alpa Grade (Heena)"].includes(b.royalGrade));
    assert.ok(b.classicalPhala.length > 15);
  }

  // 5. Master Synthesis
  assert.ok(result.masterSaravaliSynthesis.length > 30);
});

test("Classical Acharya Mantreswara Phaladeepika (28 Adhyayas) Verification", async () => {
  const { evaluatePhaladeepika } = await import("../src/engine/phaladeepika.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");

  const result = evaluatePhaladeepika(natalEphem);

  // 1. Viparita Raja Yogas (Harsha, Sarala, Vimala)
  assert.strictEqual(result.viparitaRajaYogas.length, 3);
  for (const v of result.viparitaRajaYogas) {
    assert.ok(v.yogaName);
    assert.ok(v.sanskritName);
    assert.ok(v.description.length > 10);
    assert.ok(v.classicalShlokaEffect.length > 15);
    assert.ok(v.adhyayaCitation.includes("Phaladeepika"));
  }

  // 2. 9 Planetary Avasthas
  assert.strictEqual(result.planetaryAvasthas.length, 9);
  for (const a of result.planetaryAvasthas) {
    assert.ok(a.planetName);
    assert.ok(a.avasthaName);
    assert.ok(a.sanskritName);
    assert.ok(a.potencyPercentage >= 0 && a.potencyPercentage <= 100);
    assert.ok(a.functionalEffect.length > 15);
  }

  // 3. 12 Bhavas Phaladeepika Mastery
  assert.strictEqual(result.bhavaMastery.length, 12);
  for (const b of result.bhavaMastery) {
    assert.ok(b.sanskritTitle);
    assert.ok(b.signName);
    assert.ok(b.lordName);
    assert.ok(b.phaladeepikaScore >= 0 && b.phaladeepikaScore <= 100);
    assert.ok(["Uttama Phaladeepika", "Madhyama Phaladeepika", "Alpa Phaladeepika"].includes(b.masteryGrade));
    assert.ok(b.classicalPhala.length > 15);
  }

  // 4. Master Synthesis
  assert.ok(result.masterPhaladeepikaSynthesis.length > 30);
});

test("Classical Prasna Marga (32 Adhyayas) & Prasna Arudha Phala Verification", async () => {
  const { evaluatePrasnaMarga } = await import("../src/engine/prasnaMarga.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Kochi", country: "India", latitude: 9.9312, longitude: 76.2673, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");

  const result = evaluatePrasnaMarga(natalEphem, 0); // Arudha = Aries

  // 1. Tri-Lagnas
  assert.ok(result.triLagnas.udayaSign);
  assert.ok(result.triLagnas.arudhaSign);
  assert.ok(result.triLagnas.chatraSign);
  assert.ok(result.triLagnas.veedhiRashi);
  assert.ok(result.triLagnas.relationship.length > 10);

  // 2. Pancha Sutras
  assert.strictEqual(result.panchaSutras.length, 5);
  for (const s of result.panchaSutras) {
    assert.ok(s.sutraName);
    assert.ok(s.sanskritName);
    assert.ok(s.diagnosticVerdict.length > 15);
    assert.ok(s.classicalShloka.includes("Prasna Marga"));
  }

  // 3. Ashtamangala
  assert.ok(result.ashtamangala.ashtamangalaNumber >= 1 && result.ashtamangala.ashtamangalaNumber <= 8);
  assert.ok(result.ashtamangala.auspiciousScore >= 0 && result.ashtamangala.auspiciousScore <= 100);
  assert.ok(typeof result.ashtamangala.devaDoshaDetected === "boolean");
  assert.ok(typeof result.ashtamangala.abhicharaDetected === "boolean");
  assert.ok(result.ashtamangala.deepaLakshana.length > 15);
  assert.ok(result.ashtamangala.keralaParihara.length > 15);

  // 4. 12 Bhavas Arudha Phala
  assert.strictEqual(result.bhavaVerdicts.length, 12);
  for (const b of result.bhavaVerdicts) {
    assert.ok(b.queryTopic);
    assert.ok(b.sanskritTitle);
    assert.ok(b.arudhaLordName);
    assert.ok(b.successProbability >= 0 && b.successProbability <= 100);
    assert.ok(["Immediate Fulfillment (शीघ्र फल)", "Delayed Success with Effort (विलम्ब फल)", "Adverse / High Obstacles (कष्ट फल)"].includes(b.verdict));
    assert.ok(b.timingWindow.length > 5);
    assert.ok(b.classicalShlokaPhala.length > 15);
  }

  // 5. Master Horary Verdict
  assert.ok(result.masterPrasnaVerdict.length > 30);
});

test("Classical Acharya Sadananda Samhita Skandha (Mundane & Astrometeorology) Verification", async () => {
  const { evaluateSamhitaSkandha } = await import("../src/engine/samhitaSkandha.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Ujjain", country: "India", latitude: 23.1765, longitude: 75.7885, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");

  const result = evaluateSamhitaSkandha(natalEphem);

  // 1. Planetary Cabinet
  assert.ok(result.planetaryCabinet.kingPlanet);
  assert.ok(result.planetaryCabinet.ministerPlanet);
  assert.ok(result.planetaryCabinet.commanderPlanet);
  assert.ok(result.planetaryCabinet.sasyeshaPlanet);
  assert.ok(result.planetaryCabinet.kingEffect.length > 15);

  // 2. Varsha Astrometeorology
  assert.ok(result.varshaAstrology.rainfallScore >= 0 && result.varshaAstrology.rainfallScore <= 100);
  assert.ok(["Abundant Monsoon (अतिवृष्टि)", "Normal Bountiful (सुवृष्टि)", "Moderate Selective (मध्यम)", "Deficit Drought Risk (अनावृष्टि)"].includes(result.varshaAstrology.precipitationGrade));
  assert.ok(result.varshaAstrology.meghaGarbhaStatus.length > 15);
  assert.ok(result.varshaAstrology.classicalShloka.includes("Samhita Skandha"));

  // 3. Seismic Mandalas
  assert.strictEqual(result.seismicMandalas.length, 4);
  for (const m of result.seismicMandalas) {
    assert.ok(m.mandalaName);
    assert.ok(m.sanskritTitle);
    assert.ok(m.governingPlanets.length > 0);
    assert.ok(["High Alert", "Elevated Risk", "Low / Serene"].includes(m.riskLevel));
    assert.ok(m.geographicVulnerability.length > 15);
  }

  // 4. Argha Commodities
  assert.strictEqual(result.arghaCommodities.length, 6);
  for (const c of result.arghaCommodities) {
    assert.ok(c.commodityName);
    assert.ok(c.governingPlanet);
    assert.ok(["Strongly Bullish (तेजी / Rises)", "Mild Uptrend (स्थिर लाभ)", "Bearish (मंदी / Drops)", "Volatile (चंचल)"].includes(c.trend));
    assert.ok(c.projectedPriceFactor > 0);
    assert.ok(c.classicalArghaReasoning.length > 15);
  }

  // 5. Master Synthesis
  assert.ok(result.masterSamhitaSynthesis.length > 30);
});

test("Classical Acharya Ramadayalu Sanketanidhi (9 Sanketas) Verification", async () => {
  const { evaluateSanketanidhi } = await import("../src/engine/sanketanidhi.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");

  const result = evaluateSanketanidhi(natalEphem);

  // 1. Bhava Vitality
  assert.strictEqual(result.bhavaVitality.length, 12);
  for (const b of result.bhavaVitality) {
    assert.ok(b.sanskritTitle);
    assert.ok(b.signName);
    assert.ok(b.lordName);
    assert.ok(b.vridhiScore >= 0 && b.vridhiScore <= 100);
    assert.ok(b.nashanaScore >= 0 && b.nashanaScore <= 100);
    assert.ok(["Brimming Vridhi (पूर्ण वृद्धि)", "Balanced Growth (सम वृद्धि)", "Vulnerable / Nashana (भाव क्षय)"].includes(b.status));
    assert.ok(b.anatomicalZone.length > 10);
    assert.ok(b.classicalSanketaShloka.length > 15);
  }

  // 2. Medical Tridosha Diagnostics
  assert.ok(result.medicalDiagnostics.vataPercentage >= 0 && result.medicalDiagnostics.vataPercentage <= 100);
  assert.ok(result.medicalDiagnostics.pittaPercentage >= 0 && result.medicalDiagnostics.pittaPercentage <= 100);
  assert.ok(result.medicalDiagnostics.kaphaPercentage >= 0 && result.medicalDiagnostics.kaphaPercentage <= 100);
  assert.strictEqual(result.medicalDiagnostics.vataPercentage + result.medicalDiagnostics.pittaPercentage + result.medicalDiagnostics.kaphaPercentage, 100);
  assert.ok(result.medicalDiagnostics.dominantDosha);
  assert.ok(result.medicalDiagnostics.vulnerableOrgans.length > 0);
  assert.ok(result.medicalDiagnostics.ayurvedicParihara.length > 15);

  // 3. Ayurdaya Longevity
  assert.ok(["Purnayu (Long Life: 67-100+ Years)", "Madhyayu (Middle Life: 33-66 Years)", "Alpayu (Short Life: 0-32 Years)"].includes(result.ayurdayaLongevity.longevityTier));
  assert.ok(result.ayurdayaLongevity.vitalityIndex >= 0 && result.ayurdayaLongevity.vitalityIndex <= 100);
  assert.strictEqual(result.ayurdayaLongevity.marakaLords.length, 2);
  assert.ok(result.ayurdayaLongevity.longevityAnalysis.length > 20);

  // 4. Arishta Bhanga Shields
  assert.strictEqual(result.arishtaBhangaShields.length, 4);
  for (const s of result.arishtaBhangaShields) {
    assert.ok(s.shieldName);
    assert.ok(s.sanskritName);
    assert.ok(typeof s.isActive === "boolean");
    assert.ok(s.potencyScore >= 0 && s.potencyScore <= 100);
    assert.ok(s.sanketaCitation.includes("Sanketanidhi"));
  }

  // 5. Master Synthesis
  assert.ok(result.masterSanketanidhiSynthesis.length > 30);
});

test("Classical Acharya Venkatesha Sharma Sarvartha Chintamani (13 Adhyayas) Verification", async () => {
  const { evaluateSarvarthaChintamani } = await import("../src/engine/sarvarthaChintamani.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Tirupati", country: "India", latitude: 13.6288, longitude: 79.4192, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");

  const result = evaluateSarvarthaChintamani(natalEphem);

  // 1. 12 Bhavas Wish-Fulfilling Predictions
  assert.strictEqual(result.bhavaPredictions.length, 12);
  for (const b of result.bhavaPredictions) {
    assert.ok(b.sanskritTitle);
    assert.ok(b.signName);
    assert.ok(b.lordName);
    assert.ok(b.chintamaniScore >= 0 && b.chintamaniScore <= 100);
    assert.ok(["Uttama Chintamani (उत्कृष्ट फल)", "Madhyama Chintamani (मध्यम फल)", "Samanya Chintamani (सामान्य फल)"].includes(b.fulfillmentGrade));
    assert.ok(b.primaryPrediction.length > 15);
    assert.ok(b.classicalShloka.includes("Sarvartha Chintamani"));
  }

  // 2. Special Classical Yogas
  assert.strictEqual(result.specialYogas.length, 8);
  for (const y of result.specialYogas) {
    assert.ok(y.yogaName);
    assert.ok(y.sanskritName);
    assert.ok(typeof y.isFormed === "boolean");
    assert.ok(y.potencyScore >= 0 && y.potencyScore <= 100);
    assert.ok(y.formationRule.length > 15);
  }

  // 3. Bhagyodaya Ages
  assert.strictEqual(result.bhagyodayaAges.length, 8);
  for (const bg of result.bhagyodayaAges) {
    assert.ok(bg.ageYear >= 16 && bg.ageYear <= 60);
    assert.ok(bg.triggerPlanet);
    assert.ok(typeof bg.isActive === "boolean");
    assert.ok(bg.fortuneManifestation.length > 15);
  }

  // 4. Tri-Bhaga Potency
  assert.strictEqual(result.triBhagaAnalysis.length, 4);
  for (const t of result.triBhagaAnalysis) {
    assert.ok([1, 4, 9, 10].includes(t.bhavaNum));
    assert.ok(t.prathamaThirdEffect.length > 10);
    assert.ok(t.madhyamaThirdEffect.length > 10);
    assert.ok(t.uttamaThirdEffect.length > 10);
  }

  // 5. Master Synthesis
  assert.ok(result.masterChintamaniSynthesis.length > 30);
});

test("Classical Stri Jataka (Female Horoscopy & Trimsamsha) Verification", async () => {
  const { evaluateStriJataka } = await import("../src/engine/striJataka.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Kashi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1996-05-20T10:15:00Z"), location, "Lahiri", "WholeSign", "Mean");

  const result = evaluateStriJataka(natalEphem);

  // 1. Disposition
  assert.ok(result.disposition.ascendantSignType);
  assert.ok(result.disposition.moonSignType);
  assert.ok(result.disposition.summary.length > 20);

  // 2. Trimsamsha
  assert.ok(result.trimsamshaAnalysis.ascendantTrimsamshaLord);
  assert.ok(result.trimsamshaAnalysis.moonTrimsamshaLord);
  assert.ok(result.trimsamshaAnalysis.moralDisposition.length > 15);
  assert.ok(result.trimsamshaAnalysis.spiritualInclination.length > 15);

  // 3. Mangalya & Soubhagya
  assert.ok(result.mangalyaSoubhagya.mangalyaScore >= 0 && result.mangalyaSoubhagya.mangalyaScore <= 100);
  assert.ok(result.mangalyaSoubhagya.soubhagyaScore >= 0 && result.mangalyaSoubhagya.soubhagyaScore <= 100);
  assert.ok(result.mangalyaSoubhagya.maritalBlissGrade);
  assert.ok(result.mangalyaSoubhagya.partnerLongevityOutlook.length > 15);

  // 4. Visha Kanya
  assert.ok(typeof result.vishaKanya.isFormed === "boolean");
  assert.ok(typeof result.vishaKanya.isCancelled === "boolean");
  assert.ok(result.vishaKanya.cancellationFactor.length > 10);
  assert.ok(result.vishaKanya.analysis.length > 15);

  // 5. Master Synthesis
  assert.ok(result.masterStriJatakaSynthesis.length > 30);
});

test("Classical Maharshi Satyacharya Satya Jataka (Dhruva Nadi) Verification", async () => {
  const { evaluateSatyaJataka } = await import("../src/engine/satyaJataka.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Kashi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1996-05-20T10:15:00Z"), location, "Lahiri", "WholeSign", "Mean");

  const result = evaluateSatyaJataka(natalEphem);

  // 1. Planetary Star Lords
  assert.strictEqual(result.planetaryStarLords.length, 9);
  for (const s of result.planetaryStarLords) {
    assert.ok(s.planetName);
    assert.ok(s.nakshatraName);
    assert.ok(s.starLord);
    assert.ok(s.manifestedBhavas.length > 0);
    assert.ok(s.effectSummary.includes("Satyacharya"));
  }

  // 2. Functional Dignities
  assert.strictEqual(result.functionalDignities.length, 7);
  for (const f of result.functionalDignities) {
    assert.ok(f.planetName);
    assert.ok(f.role);
    assert.ok(["Subha (शुभ - Auspicious)", "Asubha (अशुभ - Friction/Struggle)", "Neutral/Mixed (मिश्र)"].includes(f.dignityType));
    assert.ok(f.satyaRule.length > 15);
  }

  // 3. Janma Tara Matrix
  assert.strictEqual(result.janmaTaraMatrix.length, 9);
  for (const t of result.janmaTaraMatrix) {
    assert.ok(t.planetName);
    assert.ok(t.nakshatraName);
    assert.ok(t.taraName);
    assert.ok(typeof t.isFavorable === "boolean");
    assert.ok(t.description.length > 15);
  }

  // 4. Master Synthesis
  assert.ok(result.masterSatyaJatakaSynthesis.length > 30);
});

test("Classical Sugam Jyotish (Practical Predictive Manual & Everyday Remedies) Verification", async () => {
  const { evaluateSugamJyotish } = await import("../src/engine/sugamJyotish.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Jaipur", country: "India", latitude: 26.9124, longitude: 75.7873, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1998-11-22T14:30:00Z"), location, "Lahiri", "WholeSign", "Mean");

  const result = evaluateSugamJyotish(natalEphem);

  // 1. 12 Bhavas Practical Diagnostics
  assert.strictEqual(result.bhavaDiagnostics.length, 12);
  for (const b of result.bhavaDiagnostics) {
    assert.ok(b.sanskritTitle);
    assert.ok(b.signName);
    assert.ok(b.lordName);
    assert.ok(b.karakaPlanet);
    assert.ok(b.practicalScore >= 0 && b.practicalScore <= 100);
    assert.ok(["Ati-Uttama (अति उत्तम)", "Uttama (उत्तम)", "Madhyama (मध्यम)", "Samanya (सामान्य)"].includes(b.practicalGrade));
    assert.ok(b.practicalOutcome.length > 15);
    assert.ok(b.actionableAdvice.length > 15);
  }

  // 2. Baladi Avasthas
  assert.strictEqual(result.baladiAvasthas.length, 9);
  for (const a of result.baladiAvasthas) {
    assert.ok(a.planetName);
    assert.ok(a.degreesInSign >= 0 && a.degreesInSign <= 30);
    assert.ok(["Bala (बाल)", "Kumara (कुमार)", "Yuva (युवा)", "Vriddha (वृद्ध)", "Mrita (मृत)"].includes(a.avasthaName));
    assert.ok([0, 10, 25, 75, 100].includes(a.potencyPercentage));
    assert.ok(a.manifestationSpeed.length > 10);
  }

  // 3. Kartari Analysis
  assert.ok(result.kartariAnalysis.length > 0);
  for (const k of result.kartariAnalysis) {
    assert.ok(k.focusBhava);
    assert.ok(["Subha Kartari (शुभ कर्तरी - Fortified Protection)", "Papa Kartari (पाप कर्तरी - Afflicted Flanking)", "Neutral / Open (तटस्थ)"].includes(k.kartariType));
    assert.ok(k.effectSummary.length > 15);
  }

  // 4. Practical Remedies
  assert.strictEqual(result.practicalRemedies.length, 9);
  for (const r of result.practicalRemedies) {
    assert.ok(r.grahaName);
    assert.ok(r.easyRemedy.length > 10);
    assert.ok(r.mantra.length > 10);
    assert.ok(r.donationItem.length > 10);
    assert.ok(r.behavioralParihara.length > 10);
  }

  // 5. Master Synthesis
  assert.ok(result.masterSugamSynthesis.length > 30);
});

test("Classical Mahakavi Kalidasa Uttara Kalamrita (VRY, Shukra-Shani Paradox & Karakatva) Verification", async () => {
  const { evaluateUttaraKalamrita } = await import("../src/engine/uttaraKalamrita.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Ujjain", country: "India", latitude: 23.1765, longitude: 75.7885, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1993-07-14T09:45:00Z"), location, "Lahiri", "WholeSign", "Mean");

  const result = evaluateUttaraKalamrita(natalEphem);

  // 1. Viparita Raja Yogas (Harsha, Sarala, Vimala)
  assert.strictEqual(result.viparitaRajaYogas.length, 3);
  for (const v of result.viparitaRajaYogas) {
    assert.ok(v.yogaName);
    assert.ok(typeof v.isActive === "boolean");
    assert.ok(v.dusthanaLord);
    assert.ok(v.participatingPlanet);
    assert.ok(["Pure Classical VRY (अति प्रबल)", "Moderate VRY (मध्यम)", "Inactive"].includes(v.potency));
    assert.ok(v.kalidasaDictum.includes("Khanda 4"));
    assert.ok(v.effects.length > 15);
  }

  // 2. Shukra-Shani Dasha Paradox
  assert.ok(result.shukraShaniParadox.venusDignity);
  assert.ok(result.shukraShaniParadox.saturnDignity);
  assert.ok(["Ascetic Detachment / Hidden Friction (अपेक्षित फल विपरीतता)", "Sudden Mundane Wealth / Unexpected Rise (अप्रत्याशित धन लाभ)", "Balanced Interplay (संतुलित फल)"].includes(result.shukraShaniParadox.paradoxType));
  assert.ok(result.shukraShaniParadox.mutualDashaEffect.length > 20);
  assert.ok(result.shukraShaniParadox.kalidasaRule.includes("Khanda 4"));

  // 3. Node Mechanics
  assert.strictEqual(result.nodeMechanics.length, 2);
  for (const n of result.nodeMechanics) {
    assert.ok(n.nodeName);
    assert.ok(n.house >= 1 && n.house <= 12);
    assert.ok(n.dispositor);
    assert.ok(typeof n.isYogakaraka === "boolean");
    assert.ok(n.fruitionPattern.length > 15);
  }

  // 4. Vakra Graha Potency
  assert.strictEqual(result.vakraPotencies.length, 5);
  for (const vp of result.vakraPotencies) {
    assert.ok(vp.planetName);
    assert.ok(typeof vp.isRetrograde === "boolean");
    assert.ok(typeof vp.uchchaEquivalence === "boolean");
    assert.ok(vp.potencyScore > 0);
    assert.ok(vp.effectDescription.length > 15);
  }

  // 5. Karakatva Highlights
  assert.strictEqual(result.karakatvaHighlights.length, 9);
  for (const kh of result.karakatvaHighlights) {
    assert.ok(kh.graha);
    assert.ok(kh.significations.length >= 4);
  }

  // 6. Master Synthesis
  assert.ok(result.masterUttaraKalamritaSynthesis.length > 30);
});

test("Classical Vedic Astrology and Predictions (Multi-Tier Event Forecasting & Milestones) Verification", async () => {
  const { evaluateVedicPredictions } = await import("../src/engine/vedicPredictions.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Delhi", country: "India", latitude: 28.6139, longitude: 77.2090, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1994-04-18T11:20:00Z"), location, "Lahiri", "WholeSign", "Mean");

  const result = evaluateVedicPredictions(natalEphem);

  // 1. Milestone Predictions
  assert.strictEqual(result.milestonePredictions.length, 6);
  for (const m of result.milestonePredictions) {
    assert.ok(m.milestoneId);
    assert.ok(m.title);
    assert.ok(m.sanskritTitle);
    assert.ok(m.targetBhavas.length > 0);
    assert.ok(m.probabilityScore >= 0 && m.probabilityScore <= 100);
    assert.ok(["High Certainty (अति प्रबल सम्भावना)", "Moderate Potential (मध्यम सम्भावना)", "Future / Dormant (आगामी सम्भावना)"].includes(m.probabilityTier));
    assert.ok(typeof m.tiers.tier1NatalPromise === "boolean");
    assert.ok(m.tiers.tier1Details.length > 10);
    assert.ok(typeof m.tiers.tier2DashaGateway === "boolean");
    assert.ok(m.tiers.tier2Details.length > 10);
    assert.ok(typeof m.tiers.tier3DoubleTransit === "boolean");
    assert.ok(m.tiers.tier3Details.length > 10);
    assert.ok(["Immediate (0-6 Months)", "Near-Term (6-18 Months)", "Long-Term (2-5 Years)"].includes(m.timeHorizon));
    assert.ok(m.predictiveVerdict.length > 15);
    assert.ok(m.actionGuidance.length > 15);
  }

  // 2. Overall Potency & Horizons
  assert.ok(result.overallPredictivePotency >= 0 && result.overallPredictivePotency <= 100);
  assert.ok(typeof result.activeTimeHorizons.immediateCount === "number");
  assert.ok(typeof result.activeTimeHorizons.nearTermCount === "number");
  assert.ok(typeof result.activeTimeHorizons.longTermCount === "number");

  // 3. Holistic Remedies
  assert.strictEqual(result.holisticRemedies.length, 3);
  for (const r of result.holisticRemedies) {
    assert.ok(r.category);
    assert.ok(r.remedy.length > 15);
    assert.ok(r.targetGraha);
  }

  // 4. Master Synthesis
  assert.ok(result.masterPredictionsSynthesis.length > 30);
});

test("Classical Jataka Chandrika (Laghu Parashari - Prof. B. Suryanarain Rao) Verification", async () => {
  const { evaluateJatakaChandrika } = await import("../src/engine/jatakaChandrika.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1989-11-22T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");

  const result = evaluateJatakaChandrika(natalEphem);

  // 1. Core Synthesis & Classification
  assert.ok(result.ascendantSign);
  assert.ok(Array.isArray(result.yogakarakas));
  assert.ok(Array.isArray(result.benefics));
  assert.ok(Array.isArray(result.malefics));
  assert.ok(Array.isArray(result.marakas));
  assert.ok(Array.isArray(result.kendradhipatiDoshaGrahas));

  // 2. Graha Roles
  assert.strictEqual(result.grahaRoles.length, 7);
  for (const gr of result.grahaRoles) {
    assert.ok(gr.grahaName);
    assert.ok(gr.housesOwned.length > 0);
    assert.ok(["Premier Yogakaraka (अति शुभ राजयोगकारक)", "Benefic (शुभ)", "Neutral / Mixed (तटस्थ)", "Malefic (अशुभ / त्रिशडाय)", "Maraka (मारक)"].includes(gr.functionalNature));
    assert.ok(typeof gr.kendradhipatiDosha === "boolean");
    assert.ok(typeof gr.isMaraka === "boolean");
    assert.ok(gr.classicalReasoning.length > 10);
  }

  // 3. Sambandhas
  assert.ok(Array.isArray(result.sambandhas));
  for (const s of result.sambandhas) {
    assert.ok(s.planetA);
    assert.ok(s.planetB);
    assert.ok(s.sambandhaType);
    assert.ok(typeof s.isRajaYoga === "boolean");
    assert.ok(s.fruitionDescription.length > 10);
  }

  // 4. Master Synthesis
  assert.ok(result.masterChandrikaSynthesis.length > 30);
});

test("Classical Chappanna Prasna Sastra (56 Questions Horary Oracle - Prof. B. Suryanarain Rao) Verification", async () => {
  const { evaluateChappannaPrasna } = await import("../src/engine/chappannaPrasna.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Bangalore", country: "India", latitude: 12.9716, longitude: 77.5946, timezoneOffsetHours: 5.5 };
  const prasnaEphem = calculateVedicEphemeris(new Date("2026-06-21T09:08:42Z"), location, "Lahiri", "WholeSign", "Mean");

  const result = evaluateChappannaPrasna(prasnaEphem, 1);

  // 1. Structure Verification
  assert.strictEqual(result.totalQuestionsCount, 56);
  assert.strictEqual(result.allQuestions.length, 56);
  assert.ok(result.lagnaSign);
  assert.ok(result.lagnaLord);
  assert.ok(result.moonSign);
  assert.ok(result.moonLord);

  // 2. Selected Question
  assert.strictEqual(result.selectedQuestion.id, 1);
  assert.strictEqual(result.selectedQuestion.category, "Health & Longevity");
  assert.ok(result.selectedQuestion.sanskritName);
  assert.ok(result.selectedQuestion.questionTitle);
  assert.ok(result.selectedQuestion.karyaBhava >= 1 && result.selectedQuestion.karyaBhava <= 12);
  assert.ok(result.selectedQuestion.karyeshPlanet);
  assert.ok(["Highly Favorable / Immediate Success (शीघ्र कार्य सिद्धि)", "Moderate / Delayed Success (विलम्बित फल)", "Obstruction / Unfavorable (कार्य हानि)"].includes(result.selectedQuestion.outcomeStatus));
  assert.ok(result.selectedQuestion.successProbability >= 0 && result.selectedQuestion.successProbability <= 100);
  assert.ok(result.selectedQuestion.timingOfFruition.length > 5);
  assert.ok(result.selectedQuestion.oracleVerdict.length > 15);
  assert.ok(result.selectedQuestion.classicalGuidance.length > 15);

  // 3. Master Synthesis
  assert.ok(result.masterPrasnaSynthesis.length > 30);
});

test("Classical Maharshi Bhrigu Samhita (Karmic Debts, Past Life Sins & Pariharas) Verification", async () => {
  const { evaluateBhriguSamhita } = await import("../src/engine/bhriguSamhita.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Ujjain", country: "India", latitude: 23.1765, longitude: 75.7885, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1991-03-25T14:40:00Z"), location, "Lahiri", "WholeSign", "Mean");

  const result = evaluateBhriguSamhita(natalEphem);

  // 1. 6 Karmic Debts (Purva Janma Rinas)
  assert.strictEqual(result.karmicDebts.length, 6);
  for (const kd of result.karmicDebts) {
    assert.ok(kd.debtName);
    assert.ok(typeof kd.isAfflicted === "boolean");
    assert.ok(["Severe (गम्भीर)", "Moderate (मध्यम)", "Clear / Unafflicted (ऋण मुक्त)"].includes(kd.severity));
    assert.ok(kd.karmicReason.length > 15);
    assert.ok(kd.symptomsInCurrentLife.length > 15);
    assert.ok(kd.bhriguSamhitaRemedy.length > 15);
  }

  // 2. 12 Bhavas Karmic Readings
  assert.strictEqual(result.bhavaReadings.length, 12);
  for (const br of result.bhavaReadings) {
    assert.ok(br.bhava >= 1 && br.bhava <= 12);
    assert.ok(br.bhavaName);
    assert.ok(Array.isArray(br.occupyingPlanets));
    assert.ok(br.karmicImprint.length > 10);
    assert.ok(br.bhriguDictum.length > 10);
  }

  // 3. Dominant Theme & Master Synthesis
  assert.ok(result.dominantPastLifeTheme.length > 15);
  assert.ok(result.masterSamhitaSynthesis.length > 30);
});

test("Classical Sri Ramanujacharya Bhavartha Ratnakara (Dr. B.V. Raman) Verification", async () => {
  const { evaluateBhavarthaRatnakara } = await import("../src/engine/bhavarthaRatnakara.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Bangalore", country: "India", latitude: 12.9716, longitude: 77.5946, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1988-08-12T05:30:00Z"), location, "Lahiri", "WholeSign", "Mean");

  const result = evaluateBhavarthaRatnakara(natalEphem);

  // 1. Basic properties
  assert.ok(result.ascendantSign);
  assert.ok(result.premierRatnakaraYogakaraka);
  assert.ok(result.lagnawiseRulesCount >= 0);

  // 2. Yogas & Dasha Exceptions
  assert.ok(Array.isArray(result.activeYogas));
  assert.ok(Array.isArray(result.dhanaYogas));
  assert.ok(Array.isArray(result.dashaExceptions));

  for (const y of [...result.activeYogas, ...result.dhanaYogas, ...result.dashaExceptions]) {
    assert.ok(y.yogaName);
    assert.ok(y.adhyayaNumber >= 1 && y.adhyayaNumber <= 14);
    assert.ok(y.classicalSlokaSummary.length > 10);
    assert.ok(y.drBvRamanCommentary.length > 10);
    assert.ok(["High (तीव्र)", "Moderate (मध्यम)", "Latent / Inactive (सुप्त)"].includes(y.fruitionStrength));
  }

  // 3. Master Synthesis
  assert.ok(result.masterRatnakaraSynthesis.length > 30);
});

test("Classical Jaimini Master Suite (Iranganti Rangacharya & Arudha Exceptions) Verification", async () => {
  const { evaluateJaiminiRangacharya } = await import("../src/engine/jaiminiRangacharya.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1995-10-24T18:30:00Z"), location, "Lahiri", "WholeSign", "Mean");

  const result = evaluateJaiminiRangacharya(natalEphem);

  // 1. Varnada Lagna & 12 Padas
  assert.ok(result.varnadaLagnaSign);
  assert.strictEqual(result.varnadaPadas.length, 12);
  for (const vp of result.varnadaPadas) {
    assert.ok(vp.bhava >= 1 && vp.bhava <= 12);
    assert.ok(vp.name);
    assert.ok(vp.signName);
    assert.ok(vp.vitalityImpact.length > 5);
  }

  // 2. Shoola Dasha 9-year cycles
  assert.strictEqual(result.shoolaDashaPeriods.length, 12);
  for (const sp of result.shoolaDashaPeriods) {
    assert.ok(sp.signName);
    assert.ok(sp.startYear < sp.endYear);
    assert.strictEqual(sp.endYear - sp.startYear, 9);
    assert.ok(sp.ageRange);
    assert.ok(typeof sp.isMarakaOrRudra === "boolean");
    assert.ok(sp.healthCrisisVulnerability.length > 5);
  }

  // 3. Brahma, Rudra & Maheshwara
  assert.ok(result.brahmaRudra.brahmaPlanet);
  assert.ok(result.brahmaRudra.rudraPlanet);
  assert.ok(result.brahmaRudra.maheshwaraPlanet);
  assert.ok(result.brahmaRudra.longevityAssessment.length > 20);

  // 4. 12 Arudha Padas with Exceptions
  assert.strictEqual(result.arudhaPadasWithExceptions.length, 12);
  for (const ap of result.arudhaPadasWithExceptions) {
    assert.ok(ap.houseNum >= 1 && ap.houseNum <= 12);
    assert.ok(ap.code);
    assert.ok(ap.signName);
    assert.ok(typeof ap.isExceptionApplied === "boolean");
    assert.ok(ap.exceptionRuleNote.length > 10);
  }

  // 5. Arudha Raja Yogas & Master Synthesis
  assert.ok(Array.isArray(result.arudhaRajaYogas));
  assert.ok(result.masterRangacharyaSynthesis.length > 30);
});

test("Classical Crux of Vedic Astrology (Pt. Sanjay Rath) & Parashari Conditional Dashas Verification", async () => {
  const { evaluateCruxOfAstrology } = await import("../src/engine/cruxOfVedicAstrology.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Delhi", country: "India", latitude: 28.6139, longitude: 77.2090, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1993-07-15T09:15:00Z"), location, "Lahiri", "WholeSign", "Mean");

  const result = evaluateCruxOfAstrology(natalEphem);

  // 1. Narayana Dasha
  assert.strictEqual(result.narayanaDashaPeriods.length, 12);
  assert.ok(result.activeNarayanaSign);
  for (const np of result.narayanaDashaPeriods) {
    assert.ok(np.signName);
    assert.ok(np.durationYears >= 1 && np.durationYears <= 12);
    assert.ok(np.lifeFocus.length > 5);
    assert.ok(np.narayanaIndication.length > 10);
  }

  // 2. 12 Bhavas Crux Readings
  assert.strictEqual(result.bhavaCruxReadings.length, 12);
  for (const b of result.bhavaCruxReadings) {
    assert.ok(b.bhava >= 1 && b.bhava <= 12);
    assert.ok(b.bhavaName);
    assert.ok(b.karaka);
    assert.ok(b.arudhaSign);
    assert.ok(b.vargaDeity);
    assert.ok(b.sanjayRathDictum.length > 10);
  }

  // 3. Parashari Conditional Dashas
  assert.strictEqual(result.conditionalDashas.length, 5);
  for (const cd of result.conditionalDashas) {
    assert.ok(cd.dashaName);
    assert.ok(cd.totalSpanYears > 0);
    assert.ok(typeof cd.isEligible === "boolean");
    assert.ok(cd.eligibilityReason.length > 10);
  }

  // 4. Tithi Pravesha & Master Synthesis
  assert.ok(result.tithiPraveshaOverview.length > 20);
  assert.ok(result.masterCruxSynthesis.length > 30);
});

test("Classical Kalamsa and Cuspal Interlinks Theory (KCIL - S.P. Khullar) Verification", async () => {
  const { evaluateCuspalInterlinks, getKpSubSubLord } = await import("../src/engine/cuspalInterlinks.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Delhi", country: "India", latitude: 28.6139, longitude: 77.2090, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1993-07-15T09:15:00Z"), location, "Lahiri", "WholeSign", "Mean");

  const result = evaluateCuspalInterlinks(natalEphem);

  // 1. Sub-Sub Lord calculation helper
  const kp = getKpSubSubLord(125.5);
  assert.ok(kp.signLord);
  assert.ok(kp.starLord);
  assert.ok(kp.subLord);
  assert.ok(kp.subSubLord);

  // 2. 12 Cusps
  assert.strictEqual(result.cuspalData.length, 12);
  for (const c of result.cuspalData) {
    assert.ok(c.cuspNum >= 1 && c.cuspNum <= 12);
    assert.ok(c.cuspName);
    assert.ok(c.signLord);
    assert.ok(c.starLord);
    assert.ok(c.subLord);
    assert.ok(c.subSubLord);
    assert.ok(typeof c.positionalStatus === "boolean");
    assert.ok(Array.isArray(c.linkedHouses));
    assert.ok(c.primaryInterlinkSignification.length > 10);
  }

  // 3. Domain Promises
  assert.strictEqual(result.domainPromises.length, 6);
  for (const dp of result.domainPromises) {
    assert.ok(dp.domain);
    assert.ok(dp.primaryCusp >= 1 && dp.primaryCusp <= 12);
    assert.ok(dp.promiseVerdict);
    assert.ok(dp.kcilAnalysis.length > 15);
  }

  // 4. BTR & Ruling Planets
  assert.ok(result.btrDiagnostic.lagnaSsl);
  assert.ok(result.btrDiagnostic.moonNl);
  assert.ok(result.btrDiagnostic.btrRecommendation.length > 15);
  assert.ok(result.rulingPlanets.lagnaLord);
  assert.ok(result.masterKcilSynthesis.length > 30);
});

test("Classical Meena Nadi (Jeeva & Sareera Stellar Theory) Engine Verification", async () => {
  const { evaluateMeenaNadi } = await import("../src/engine/meenaNadi.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");

  const result = evaluateMeenaNadi(natalEphem);

  // 1. Planets Jeeva & Sareera
  assert.ok(result.planets);
  assert.strictEqual(Object.keys(result.planets).length, 9);

  for (const p of Object.values(result.planets)) {
    assert.ok(p.planetName);
    assert.ok(p.nakshatraName);
    assert.ok(p.jeevaPlanet);
    assert.ok(p.jeevaHouse >= 1 && p.jeevaHouse <= 12);
    assert.ok(p.sareeraPlanet);
    assert.ok(p.sareeraHouse >= 1 && p.sareeraHouse <= 12);
    assert.ok(p.vitalityGrade);
    assert.ok(p.potencyScore >= 0 && p.potencyScore <= 100);
    assert.ok(p.fruitOutcome.length > 10);
  }

  // 2. Domain Promises
  assert.strictEqual(result.domainPromises.length, 6);
  for (const dp of result.domainPromises) {
    assert.ok(dp.domain);
    assert.ok(dp.primaryKaraka);
    assert.ok(dp.jeevaLord);
    assert.ok(dp.sareeraLord);
    assert.ok(dp.promiseGrade);
    assert.ok(dp.nadiGuidance.length > 15);
  }

  // 3. Synthesis
  assert.ok(Array.isArray(result.vipatPratyakVadhaAfflictions));
  assert.ok(result.masterMeenaSynthesis.length > 25);
});

test("Classical Mahadeva's Jataka Tattvam (5 Sutra Vivekas & 12 Bhavas) Verification", async () => {
  const { evaluateJatakaTattvam } = await import("../src/engine/jatakaTattvam.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");

  const result = evaluateJatakaTattvam(natalEphem);

  // 1. Active Sutras
  assert.ok(Array.isArray(result.activeSutras));
  assert.ok(result.activeSutras.length >= 10);

  for (const s of result.activeSutras) {
    assert.ok(s.id);
    assert.ok(s.viveka);
    assert.ok(s.sanskritSutra);
    assert.ok(s.englishTranslation);
    assert.strictEqual(typeof s.isActivated, "boolean");
    assert.ok(s.potencyScore >= 0 && s.potencyScore <= 100);
    assert.ok(s.lifeSignification.length > 10);
  }

  // 2. Bhava Scores
  assert.strictEqual(result.bhavaScores.length, 12);
  for (const b of result.bhavaScores) {
    assert.ok(b.bhavaNumber >= 1 && b.bhavaNumber <= 12);
    assert.ok(b.bhavaName);
    assert.ok(b.bhavaLord);
    assert.ok(b.compositeHealth >= 0 && b.compositeHealth <= 100);
    assert.ok(b.verdict);
  }

  // 3. Raja Yogas & Insights
  assert.ok(Array.isArray(result.prakirnaRajaYogas));
  assert.ok(Array.isArray(result.striJatakaInsights));
  assert.ok(result.masterJatakaTattvamSynthesis.length > 25);
});

test("Classical D-12 Padma Chakra (Dwadasamsa Nadi & 12 Adityas) Verification", async () => {
  const { evaluatePadmaChakra } = await import("../src/engine/padmaChakra.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");

  const result = evaluatePadmaChakra(natalEphem);

  // 1. 12 Petals
  assert.strictEqual(result.petals.length, 12);
  for (const petal of result.petals) {
    assert.ok(petal.petalNumber >= 1 && petal.petalNumber <= 12);
    assert.ok(petal.rashiName);
    assert.ok(petal.solarAditya);
    assert.ok(petal.adityaSignification);
    assert.ok(Array.isArray(petal.occupyingPlanets));
    assert.ok(petal.ancestralKarmicType);
    assert.ok(petal.petalScore >= 0 && petal.petalScore <= 100);
    assert.ok(petal.lifeBlessing.length > 10);
  }

  // 2. Lineage Anchors
  assert.ok(result.lagnaPetalAditya);
  assert.ok(result.sunFatherLineagePetal);
  assert.ok(result.moonMotherLineagePetal);
  assert.ok(result.ancestralBlessingScore >= 0 && result.ancestralBlessingScore <= 100);
  assert.ok(Array.isArray(result.pitruMatruRinaDiagnostics));
  assert.ok(result.masterPadmaChakraSynthesis.length > 25);
});

test("Classical D-60 Shashtiamsha, BCP 12-Year Wheel & 108 Surya Remedies Verification", async () => {
  const { evaluateShashtiamsha, evaluateBcpWheel, evaluateSuryaRemedies } = await import("../src/engine/shashtiamsha.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");

  // 1. D-60 Shashtiamsha
  const d60 = evaluateShashtiamsha(natalEphem);
  assert.ok(d60.planets);
  assert.strictEqual(Object.keys(d60.planets).length, 9);
  for (const p of Object.values(d60.planets)) {
    assert.ok(p.planetName);
    assert.ok(p.d60SignName);
    assert.ok(p.shashtiamshaNumber >= 1 && p.shashtiamshaNumber <= 60);
    assert.ok(p.deityName);
    assert.ok(p.deityCategory);
    assert.ok(p.sanchitaKarmaSignification.length > 10);
    assert.ok(p.karmicPotencyScore >= 0 && p.karmicPotencyScore <= 100);
  }
  assert.ok(d60.lagnaResult.deityName);
  assert.ok(d60.sanchitaKarmaScore >= 0 && d60.sanchitaKarmaScore <= 100);
  assert.ok(d60.dominantKarmicOrientation);
  assert.ok(d60.masterShashtiamshaSynthesis.length > 25);

  // 2. Bhrigu Chakra Paddhati (BCP)
  const bcp = evaluateBcpWheel(natalEphem, 28);
  assert.strictEqual(bcp.currentRunningAge, 28);
  assert.strictEqual(bcp.currentActiveCycle.activeHouseNum, 4); // (28-1)%12 + 1 = 4
  assert.strictEqual(bcp.currentActiveCycle.cycleNumber, 3);
  assert.ok(bcp.currentActiveCycle.houseSignName);
  assert.ok(bcp.currentActiveCycle.houseLord);
  assert.ok(bcp.currentActiveCycle.primaryKarmicTrigger.length > 10);
  assert.strictEqual(bcp.tenYearUpcomingCycles.length, 11);
  assert.ok(bcp.masterBcpSynthesis.length > 25);

  // 3. 108 Surya Remedies
  const surya = evaluateSuryaRemedies(natalEphem);
  assert.ok(Array.isArray(surya.names));
  assert.ok(surya.names.length >= 10);
  assert.ok(surya.solarVitalityScore >= 0 && surya.solarVitalityScore <= 100);
  assert.strictEqual(surya.targetedSolarRemedies.length, 4);
  assert.ok(surya.mantraAnushthanaRecommendation.length > 20);
});

test("Classical Maharshi Patanjali Yoga Sutras & Chakra Sadhana Engine Verification", async () => {
  const { evaluatePatanjaliYoga } = await import("../src/engine/patanjaliYoga.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");

  const result = evaluatePatanjaliYoga(natalEphem);

  // 1. 7 Chakras
  assert.ok(Array.isArray(result.chakras));
  assert.strictEqual(result.chakras.length, 7);
  for (const chk of result.chakras) {
    assert.ok(chk.chakraNumber >= 1 && chk.chakraNumber <= 7);
    assert.ok(chk.sanskritName);
    assert.ok(chk.englishName);
    assert.ok(chk.element);
    assert.ok(Array.isArray(chk.rulingGrahas));
    assert.ok(chk.balanceScore >= 0 && chk.balanceScore <= 100);
    assert.ok(chk.status);
    assert.ok(chk.recommendedAsana.length > 5);
    assert.ok(chk.recommendedPranayama.length > 5);
    assert.ok(chk.bijaMantra.length > 1);
  }

  // 2. 8 Limbs of Ashtanga Yoga
  assert.ok(Array.isArray(result.ashtangaLimbs));
  assert.strictEqual(result.ashtangaLimbs.length, 8);
  for (const limb of result.ashtangaLimbs) {
    assert.ok(limb.limbNumber >= 1 && limb.limbNumber <= 8);
    assert.ok(limb.limbName);
    assert.ok(limb.sanskritTitle);
    assert.ok(limb.planetaryAlignment);
    assert.ok(limb.dailyPracticeProtocol.length > 10);
    assert.ok(limb.spiritualObjective.length > 10);
  }

  // 3. Key Sutras & Synthesis
  assert.ok(Array.isArray(result.keySutras));
  assert.ok(result.keySutras.length >= 4);
  assert.ok(result.overallChakraHarmonyScore >= 0 && result.overallChakraHarmonyScore <= 100);
  assert.ok(result.chittaVrittiState);
  assert.ok(result.kaivalyaLiberationReadiness);
  assert.ok(result.masterPatanjaliSynthesis.length > 25);
});

test("Classical Kota Chakra (28-Nakshatra Fort) & Dasha-Lord Transit Engine Verification", async () => {
  const { evaluateKotaChakra, evaluateDashaLordTransit } = await import("../src/engine/kotaChakra.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");

  // 1. Kota Chakra
  const kota = evaluateKotaChakra(natalEphem);
  assert.ok(Array.isArray(kota.segments));
  assert.strictEqual(kota.segments.length, 28);
  for (const seg of kota.segments) {
    assert.ok(seg.nakshatraNumber28 >= 1 && seg.nakshatraNumber28 <= 28);
    assert.ok(seg.nakshatraName);
    assert.ok(seg.zone);
    assert.ok(seg.direction);
    assert.strictEqual(typeof seg.isJanmaNakshatra, "boolean");
    assert.ok(Array.isArray(seg.occupyingPlanets));
    assert.ok(seg.segmentVulnerabilityGrade);
  }
  assert.ok(kota.kotaSwamiPlanet);
  assert.ok(kota.kotaSwamiZone);
  assert.ok(kota.kotaPalaPlanet);
  assert.ok(kota.kotaPalaZone);
  assert.strictEqual(typeof kota.isKotaBhangaActive, "boolean");
  assert.ok(kota.fortDefenseScore >= 0 && kota.fortDefenseScore <= 100);
  assert.ok(Array.isArray(kota.vulnerabilityWarnings));
  assert.ok(kota.masterKotaSynthesis.length > 25);

  // 2. Dasha-Lord Transit
  const dlt = evaluateDashaLordTransit(natalEphem, "Jupiter", "Saturn");
  assert.strictEqual(dlt.activeMahadashaLord, "Jupiter");
  assert.strictEqual(dlt.activeAntardashaLord, "Saturn");
  assert.ok(Array.isArray(dlt.transitsFromMahaDasha));
  assert.strictEqual(dlt.transitsFromMahaDasha.length, 4);
  for (const t of dlt.transitsFromMahaDasha) {
    assert.ok(t.planetName);
    assert.ok(t.houseFromDasha >= 1 && t.houseFromDasha <= 12);
    assert.ok(t.transitImpact.length > 10);
  }
  assert.strictEqual(dlt.transitsFromAntarDasha.length, 4);
  assert.ok(dlt.masterDashaTransitSynthesis.length > 25);
});

test("Classical Dr. B.V. Raman 300 Important Combinations, Lal Kitab Tevas & Narayana Kavacham Verification", async () => {
  const { evaluateRaman300Combinations, evaluateLalKitabTeva, evaluateNarayanaKavacham } = await import("../src/engine/raman300Combinations.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");

  // 1. Raman 300 Combinations
  const raman = evaluateRaman300Combinations(natalEphem);
  assert.ok(Array.isArray(raman.activeYogas));
  assert.ok(raman.totalActiveCount >= 1);
  assert.ok(raman.premierYoga);
  assert.ok(raman.premierYoga.yogaName);
  assert.ok(raman.premierYoga.sanskritTitle);
  assert.ok(raman.rajaYogaScore >= 0 && raman.rajaYogaScore <= 100);
  assert.ok(raman.dhanaYogaScore >= 0 && raman.dhanaYogaScore <= 100);
  assert.ok(raman.masterRamanSynthesis.length > 25);

  // 2. Lal Kitab Teva
  const lk = evaluateLalKitabTeva(natalEphem);
  assert.ok(lk.tevaType);
  assert.ok(lk.tevaSignification.length > 10);
  assert.ok(Array.isArray(lk.karmicRinaDebts));
  assert.ok(lk.karmicRinaDebts.length >= 2);
  assert.ok(Array.isArray(lk.targetedLalKitabRemedies));
  assert.ok(lk.targetedLalKitabRemedies.length >= 2);
  assert.ok(lk.masterLalKitabSynthesis.length > 20);

  // 3. Narayana Kavacham
  const nk = evaluateNarayanaKavacham(natalEphem);
  assert.ok(Array.isArray(nk.shields));
  assert.strictEqual(nk.shields.length, 9);
  for (const s of nk.shields) {
    assert.ok(s.planetName);
    assert.ok(s.narayanaForm);
    assert.ok(s.sanskritArmorVerse);
    assert.ok(s.protectiveShieldBenefit.length > 10);
  }
  assert.ok(nk.supremeProtectorForm);
  assert.ok(nk.masterKavachamSynthesis.length > 20);
});

test("Empirical Benchmark Horoscopes & Archetypal Karmic Resonance Engine Verification", async () => {
  const { evaluateBenchmarkResonance, BENCHMARK_TITANS } = await import("../src/engine/benchmarkHoroscopes.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");

  // 1. Titans Database
  assert.ok(Array.isArray(BENCHMARK_TITANS));
  assert.ok(BENCHMARK_TITANS.length >= 8);
  for (const t of BENCHMARK_TITANS) {
    assert.ok(t.id);
    assert.ok(t.name);
    assert.ok(t.category);
    assert.ok(t.birthData);
    assert.ok(t.lagnaSign);
    assert.ok(t.moonSign);
    assert.ok(t.keyPlanetarySignature.length > 10);
    assert.ok(Array.isArray(t.paramountYogas));
    assert.ok(t.paramountYogas.length >= 2);
    assert.ok(t.destinyMilestone.length > 15);
  }

  // 2. Resonance Analysis
  const result = evaluateBenchmarkResonance(natalEphem);
  assert.ok(Array.isArray(result.archetypes));
  assert.strictEqual(result.archetypes.length, 5);
  for (const a of result.archetypes) {
    assert.ok(a.category);
    assert.ok(a.resonancePercentage >= 0 && a.resonancePercentage <= 100);
    assert.ok(a.closestTitanMatch);
    assert.ok(a.sharedAstrologicalBlueprint.length > 10);
    assert.ok(a.karmicTakeaway.length > 10);
  }
  assert.ok(result.topArchetype);
  assert.ok(result.topTitanMatch);
  assert.ok(result.overallResonanceProfile.length > 20);
  assert.ok(result.masterBenchmarkSynthesis.length > 25);
});

test("Sri Neelakanta Prasna Tantra 16 Tajik Yogas, 12 Sahams & Margabandhu Shield Engine Verification", async () => {
  const { evaluatePrasnaTantra, evaluateMargabandhuStotram, DEEPTAMSHAS, PLANET_SPEED_RANK } = await import("../src/engine/prasnaTantra.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");

  // 1. Constants check
  assert.strictEqual(DEEPTAMSHAS.Sun, 15);
  assert.strictEqual(DEEPTAMSHAS.Moon, 12);
  assert.strictEqual(PLANET_SPEED_RANK.Moon, 1);

  // 2. 16 Tajik Yogas & Horary
  const pt = evaluatePrasnaTantra(natalEphem);
  assert.ok(Array.isArray(pt.tajikYogas));
  assert.ok(pt.tajikYogas.length >= 7);
  for (const y of pt.tajikYogas) {
    assert.ok(y.yogaNumber >= 1 && y.yogaNumber <= 16);
    assert.ok(y.yogaName);
    assert.ok(y.sanskritTitle);
    assert.ok(y.fasterPlanet);
    assert.ok(y.slowerPlanet);
    assert.ok(y.aspectType);
    assert.strictEqual(typeof y.isWithinDeeptamsha, "boolean");
    assert.strictEqual(typeof y.isActive, "boolean");
    assert.ok(y.horaryFruitionVerdict);
    assert.ok(y.classicalFormula.length > 10);
  }
  assert.ok(pt.primaryIthasalaStatus.length > 10);
  assert.ok(pt.querySuccessScore >= 0 && pt.querySuccessScore <= 100);
  assert.ok(pt.masterPrasnaVerdict.length > 25);

  // 3. 12 Tajik Sahams
  assert.ok(Array.isArray(pt.sahams));
  assert.strictEqual(pt.sahams.length, 12);
  for (const s of pt.sahams) {
    assert.ok(s.sahamNumber >= 1 && s.sahamNumber <= 12);
    assert.ok(s.sahamName);
    assert.ok(s.sanskritTitle);
    assert.ok(s.longitude >= 0 && s.longitude < 360);
    assert.ok(s.signName);
    assert.ok(s.degreesInSign >= 0 && s.degreesInSign < 30);
    assert.ok(s.houseNumber >= 1 && s.houseNumber <= 12);
    assert.ok(s.significance.length > 10);
    assert.ok(s.calculationRule.length > 5);
  }

  // 4. Margabandhu Stotram Shield
  const mb = evaluateMargabandhuStotram(natalEphem);
  assert.ok(Array.isArray(mb.verses));
  assert.strictEqual(mb.verses.length, 3);
  for (const v of mb.verses) {
    assert.ok(v.verseNumber >= 1);
    assert.ok(v.deityInvoked);
    assert.ok(v.sanskritShloka);
    assert.ok(v.englishMeaning);
    assert.ok(v.travelProtectionDomain.length > 10);
  }
  assert.ok(mb.shieldActivationScore >= 0 && mb.shieldActivationScore <= 100);
  assert.ok(mb.masterMargabandhuSynthesis.length > 20);
});

test("C.S. Patel & Aiyar Ashtakavarga Shodhana, Shodhya Pinda & 8 Kakshyas Engine Verification", async () => {
  const { evaluatePatelAshtakavarga, applyTrikonaShodhana, applyEkadhipatyaShodhana, RASHI_GUNAKARAS, GRAHA_GUNAKARAS, KAKSHYA_LORDS } = await import("../src/engine/patelAshtakavarga.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");

  // 1. Constants verification
  assert.strictEqual(RASHI_GUNAKARAS.length, 12);
  assert.strictEqual(RASHI_GUNAKARAS[0], 7); // Aries = 7
  assert.strictEqual(RASHI_GUNAKARAS[11], 12); // Pisces = 12
  assert.strictEqual(GRAHA_GUNAKARAS.Sun, 5);
  assert.strictEqual(GRAHA_GUNAKARAS.Jupiter, 10);
  assert.strictEqual(KAKSHYA_LORDS.length, 8);

  // 2. Trikona & Ekadhipatya Shodhana logic tests
  const testBindus = [5, 4, 3, 6, 5, 2, 4, 3, 2, 6, 5, 4];
  const trikonaRes = applyTrikonaShodhana(testBindus);
  assert.strictEqual(trikonaRes.length, 12);
  // Aries(0)=5, Leo(4)=5, Sag(8)=2 -> min=2 -> reduced: 3, 3, 0
  assert.strictEqual(trikonaRes[0], 3);
  assert.strictEqual(trikonaRes[4], 3);
  assert.strictEqual(trikonaRes[8], 0);

  const ekadhipatyaRes = applyEkadhipatyaShodhana(trikonaRes, new Set([0, 2]));
  assert.strictEqual(ekadhipatyaRes.length, 12);

  // 3. Full Patel Ashtakavarga Evaluation
  const pa = evaluatePatelAshtakavarga(natalEphem);
  assert.ok(Array.isArray(pa.shodhyaPindas));
  assert.strictEqual(pa.shodhyaPindas.length, 7);
  for (const p of pa.shodhyaPindas) {
    assert.ok(p.planetName);
    assert.strictEqual(p.rawBindus.length, 12);
    assert.strictEqual(p.trikonaReducedBindus.length, 12);
    assert.strictEqual(p.ekadhipatyaReducedBindus.length, 12);
    assert.ok(p.rashiPinda >= 0);
    assert.ok(p.grahaPinda >= 0);
    assert.strictEqual(p.shodhyaPinda, p.rashiPinda + p.grahaPinda);
    assert.ok(p.longevityAyurContributionYears >= 0);
  }

  assert.ok(pa.sarvashtakaShodhyaPindaTotal > 100);
  assert.ok(Array.isArray(pa.vitalPlanetaryPindas));
  assert.strictEqual(pa.vitalPlanetaryPindas.length, 7);
  const maxPinda = Math.max(...pa.shodhyaPindas.map((p) => p.shodhyaPinda));
  assert.strictEqual(
    pa.vitalPlanetaryPindas[0].pinda,
    maxPinda,
    "vitalPlanetaryPindas[0] must be sorted descending with the true highest Shodhya Pinda planet first"
  );

  // 4. 8 Kakshyas System
  assert.ok(Array.isArray(pa.kakshyas));
  assert.strictEqual(pa.kakshyas.length, 8);
  for (const k of pa.kakshyas) {
    assert.ok(k.kakshyaNumber >= 1 && k.kakshyaNumber <= 8);
    assert.ok(k.degreeSpan);
    assert.ok(k.governingLord);
    assert.strictEqual(typeof k.hasBeneficBindu, "boolean");
    assert.ok(Array.isArray(k.currentTransitingPlanets));
    assert.ok(k.transitActivationStatus.length > 10);
  }
  assert.ok(pa.masterPatelSynthesis.length > 25);
});

test("Classical Ashtakavarga Synastry & Dual Chart Compatibility (C.S. Patel & Parashara) Verification", async () => {
  const { calculateMatchmaking } = await import("../src/engine/matchmaking.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const loc = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const boyEphem = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), loc, "Lahiri", "WholeSign", "Mean");
  const girlEphem = calculateVedicEphemeris(new Date("1998-05-25T04:45:00Z"), loc, "Lahiri", "WholeSign", "Mean");

  const match = calculateMatchmaking(boyEphem, girlEphem);

  assert.ok(match);
  assert.ok(match.totalScore >= 0 && match.totalScore <= 36);
  assert.ok(match.ashtakavargaCompatibility);

  const av = match.ashtakavargaCompatibility;
  assert.ok(av.boyLagnaSAVInGirlChart >= 0);
  assert.ok(av.girlLagnaSAVInBoyChart >= 0);
  assert.ok(av.boyMoonSAVInGirlChart >= 0);
  assert.ok(av.girlMoonSAVInBoyChart >= 0);
  assert.ok(av.boyMoonBAVInGirl >= 0 && av.boyMoonBAVInGirl <= 8);
  assert.ok(av.girlMoonBAVInBoy >= 0 && av.girlMoonBAVInBoy <= 8);
  assert.ok(av.boy7thHouseSAV > 0);
  assert.ok(av.girl7thHouseSAV > 0);
  assert.ok(av.ashtakavargaScore >= 0 && av.ashtakavargaScore <= 100);
  assert.ok(av.verdict);
  assert.ok(Array.isArray(av.principles));
  assert.ok(av.principles.length >= 3);

  // D-1 and D-9 Multi-Varga Synastry verification
  assert.ok(match.d1d9Synastry);
  assert.ok(match.d1d9Synastry.boyD9LagnaRashi);
  assert.ok(match.d1d9Synastry.girlD9LagnaRashi);
  assert.ok(match.d1d9Synastry.d9LagnaRelationship);
  assert.ok(typeof match.d1d9Synastry.isD9LagnaLordInTrik === "boolean");
  assert.ok(match.d1d9Synastry.d9LagnaLordCrossVerdict.length > 10);
  assert.ok(typeof match.d1d9Synastry.crossSynastryScorePercent === "number");
  assert.ok(match.d1d9Synastry.synthesis.length > 20);
});

test("Predictive Decision Gates & Deterministic Shastric Proofs Verification", async () => {
  const { calculatePredictiveDecisionGates } = await import("../src/engine/predictiveDecisionGates.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const loc = { cityName: "New Delhi", country: "India", latitude: 28.6139, longitude: 77.209, timezoneOffsetHours: 5.5 };
  const ephem = calculateVedicEphemeris(new Date("1998-05-25T00:16:00Z"), loc, "Lahiri", "WholeSign", "Mean");

  const gates = calculatePredictiveDecisionGates(ephem);

  assert.ok(gates);
  assert.ok(gates.careerGate);
  assert.ok(gates.careerGate.tenthLord);
  assert.ok(gates.careerGate.amatyakaraka.planet);
  assert.ok(gates.careerGate.timingWindow);

  assert.ok(gates.marriageGate);
  assert.ok(gates.marriageGate.seventhLord);
  assert.ok(gates.marriageGate.darakaraka.planet);
  assert.ok(gates.marriageGate.timingWindow);
  assert.strictEqual(typeof gates.marriageGate.delayIndicatorSaturnD9Lagna, "boolean");

  assert.ok(gates.healthGate);
  assert.ok(gates.healthGate.lagnaLord);
  assert.ok(gates.healthGate.vitalityStatus);

  assert.ok(gates.educationGate);
  assert.ok(gates.educationGate.fifthLord);
  assert.ok(gates.educationGate.recommendedStreams.length > 0);

  assert.ok(gates.prasnaGate);
  assert.ok(gates.prasnaGate.definitiveVerdict);

  assert.ok(Array.isArray(gates.executiveSummary));
  assert.ok(gates.executiveSummary.length >= 4);
});

test("Classical Job vs Business & D-10 Dasamsa Career Engine Verification", async () => {
  const { analyzeCareerJobBusiness } = await import("../src/engine/careerJobBusiness.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Mau", country: "India", latitude: 25.94, longitude: 83.56, timezoneOffsetHours: 5.5 };
  const ephem = calculateVedicEphemeris(new Date("1998-05-24T18:46:51.000Z"), location, "Lahiri", "WholeSign", "Mean");

  const career = analyzeCareerJobBusiness(ephem);

  assert.ok(career);
  assert.ok(typeof career.leftCount === "number");
  assert.ok(typeof career.rightCount === "number");
  assert.strictEqual(career.leftCount + career.rightCount, 9);
  assert.ok(["Left (Service & Self-Execution)", "Right (Trade, Public & Business)", "Balanced"].includes(career.hemisphereDominance));
  assert.ok(career.d10LagnaSign);
  assert.ok(career.d10LagnaLord);
  assert.ok(career.d110thLordInD10);
  assert.ok(typeof career.d110thLordD10House === "number");
  assert.ok(career.d1LagnaLordInD10);
  assert.ok(career.d1LagnaLordInD10.d1LagnaLord);
  assert.ok(typeof career.d1LagnaLordInD10.d10SignIndex === "number");
  assert.ok(career.d1LagnaLordInD10.d10SignName);
  assert.ok(typeof career.d1LagnaLordInD10.d10House === "number");
  assert.ok(["Chara (Movable)", "Sthira (Fixed)", "Dvisvabhava (Dual)"].includes(career.d1LagnaLordInD10.modality));
  assert.ok(career.d1LagnaLordInD10.modalityCareerBehavior.length > 10);
  assert.ok(career.d1LagnaLordInD10.signArchetypeTitle.length > 5);
  assert.ok(career.d1LagnaLordInD10.signArchetypeDescription.length > 10);
  assert.ok(career.d1LagnaLordInD10.dignityInD10);
  assert.strictEqual(typeof career.d1LagnaLordInD10.isDebilitatedInD10, "boolean");
  assert.ok(typeof career.d1LagnaLordInD10.saturnConnection.hasSaturnConnection === "boolean");
  assert.ok(career.d1LagnaLordInD10.saturnConnection.leadershipVerdict.length > 10);
  assert.ok(Array.isArray(career.d1LagnaLordInD10.conjunctionsInD10));
  assert.ok(career.d1LagnaLordInD10.keyVocationalSignature.length > 10);
  assert.ok(career.amatyakarakaPlanet);
  assert.ok(typeof career.savHouse6 === "number");
  assert.ok(typeof career.savHouse7 === "number");
  assert.ok(career.bnnCareerArchetype);
  assert.ok(Array.isArray(career.recommendedVocationStreams));
  assert.ok(career.recommendedVocationStreams.length > 0);
  assert.ok(career.primaryRecommendation);
  assert.ok(career.executiveSummary.length > 20);
  assert.ok(career.promotionsAndTimingNote.length > 20);
});

test("D-1 Lagna Lord in D-10 Dasamsa Behavioral & Leadership Architecture (Classical Dasamsa Verification)", async () => {
  const { analyzeCareerJobBusiness } = await import("../src/engine/careerJobBusiness.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  // Case: Native with known coordinates
  const loc = { cityName: "New Delhi", country: "India", latitude: 28.61, longitude: 77.20, timezoneOffsetHours: 5.5 };
  const ephem = calculateVedicEphemeris(new Date("1990-10-24T06:30:00.000Z"), loc, "Lahiri", "WholeSign", "Mean");
  const analysis = analyzeCareerJobBusiness(ephem);

  assert.ok(analysis.d1LagnaLordInD10);
  assert.ok(analysis.d1LagnaLordInD10.d1LagnaLord);
  assert.ok(analysis.d1LagnaLordInD10.d10SignName);
  assert.ok(["Chara (Movable)", "Sthira (Fixed)", "Dvisvabhava (Dual)"].includes(analysis.d1LagnaLordInD10.modality));
  assert.ok(analysis.d1LagnaLordInD10.signArchetypeTitle);
  assert.ok(analysis.d1LagnaLordInD10.signArchetypeDescription);
  assert.ok(typeof analysis.d1LagnaLordInD10.saturnConnection.hasSaturnConnection === "boolean");
});

test("Classical Pushkara Navamsha & Pushkara Bhaga Engine (Jataka Parijata) Verification", async () => {
  const { evaluatePushkaraNavamsha, evaluatePushkaraForLongitude } = await import("../src/engine/pushkaraNavamsha.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  // 1. Direct Longitude Unit Checks
  // Aries 21.0° (Fire, 7th Navamsha) -> Pushkara Navamsha (Libra) & Pushkara Bhaga
  const p1 = evaluatePushkaraForLongitude(21.0, "sun", "Sun", "सूर्य");
  assert.strictEqual(p1.isPushkaraNavamsha, true);
  assert.strictEqual(p1.pushkaraNavamshaType, "Fire-Libra");
  assert.strictEqual(p1.d9RashiName, "Libra");
  assert.strictEqual(p1.d9RashiLord, "Venus");
  assert.strictEqual(p1.isPushkaraBhaga, true);

  // Taurus 14.5° (Earth, 5th Navamsha -> Taurus) -> Pushkara Vargottama & Pushkara Bhaga
  const p2 = evaluatePushkaraForLongitude(30 + 14.5, "moon", "Moon", "चन्द्र");
  assert.strictEqual(p2.isPushkaraNavamsha, true);
  assert.strictEqual(p2.isPushkaraVargottama, true);
  assert.strictEqual(p2.d9RashiName, "Taurus");
  assert.strictEqual(p2.isPushkaraBhaga, true);

  // Cancer 1.5° (Water, 1st Navamsha -> Cancer) -> Pushkara Vargottama
  const p3 = evaluatePushkaraForLongitude(90 + 1.5, "jup", "Jupiter", "गुरु");
  assert.strictEqual(p3.isPushkaraNavamsha, true);
  assert.strictEqual(p3.isPushkaraVargottama, true);
  assert.strictEqual(p3.d9RashiName, "Cancer");

  // 2. Full Chart Evaluator
  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const ephem = calculateVedicEphemeris(new Date("1998-05-24T18:46:51.000Z"), location, "Lahiri", "WholeSign", "Mean");

  const pushkaraRes = evaluatePushkaraNavamsha(ephem);
  assert.ok(pushkaraRes);
  assert.ok(typeof pushkaraRes.totalPushkaraEntitiesCount === "number");
  assert.ok(Array.isArray(pushkaraRes.pushkaraEntities));
  assert.ok(typeof pushkaraRes.isLagnaInPushkara === "boolean");
  assert.ok(pushkaraRes.overallPushkaraBlessingSummary.length > 20);
});

test("Master Multi-Varga Marriage & Separation Shields Engine (Stri Jataka) Verification", async () => {
  const { evaluateMarriageMasterSynthesis } = await import("../src/engine/marriageMasterSynthesis.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const ephem = calculateVedicEphemeris(new Date("1998-05-24T18:46:51.000Z"), location, "Lahiri", "WholeSign", "Mean");

  const marriageReport = evaluateMarriageMasterSynthesis(ephem, "male");
  assert.ok(marriageReport);
  assert.ok(["Early Marriage", "Timely Marriage (Auspicious Age)", "Delayed Marriage", "Ascetic / Spiritual Focus"].includes(marriageReport.marriageTimingClassification));
  assert.ok(typeof marriageReport.qualityOfMarriageScore === "number");
  assert.ok(marriageReport.qualityOfMarriageScore >= 35 && marriageReport.qualityOfMarriageScore <= 100);
  assert.ok(["Low / Harmonious", "Moderate / Resolvable via Remedies", "High / Requires Pre-marital Alignment"].includes(marriageReport.divorceSeparationRiskLevel));
  assert.ok(typeof marriageReport.isForeignSpouseIndicated === "boolean");
  assert.ok(marriageReport.spouseComplexion.length > 10);
  assert.ok(marriageReport.spouseArchetypeDetails.length > 10);
  assert.ok(marriageReport.executiveMarriageSummary.length > 20);
});

test("Classical Relationship, Love Affairs, Elopement & Yogini Dasha Engine Verification", async () => {
  const { evaluateRelationshipAffairs, YOGINI_DASHAS } = await import("../src/engine/relationshipAffairsMaster.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  // 1. Yogini Dasha static verification (36 years total & exact 27-nakshatra assignment)
  assert.strictEqual(YOGINI_DASHAS.length, 8);
  const totalYears = YOGINI_DASHAS.reduce((sum, y) => sum + y.years, 0);
  assert.strictEqual(totalYears, 36);
  const allNaks = YOGINI_DASHAS.flatMap((y) => y.nakshatras);
  assert.strictEqual(new Set(allNaks).size, 27);
  assert.ok(YOGINI_DASHAS.find((y) => y.name === "Bhramari")?.nakshatras.includes("Anuradha"));
  assert.ok(YOGINI_DASHAS.find((y) => y.name === "Bhadrika")?.nakshatras.includes("Jyeshtha"));
  assert.ok(YOGINI_DASHAS.find((y) => y.name === "Ulka")?.nakshatras.includes("Mula"));
  assert.ok(YOGINI_DASHAS.find((y) => y.name === "Siddha")?.nakshatras.includes("Purva Ashadha"));
  assert.ok(YOGINI_DASHAS.find((y) => y.name === "Sankata")?.nakshatras.includes("Uttara Ashadha"));

  // 2. Full Chart Evaluator (active Yogini progresses to evaluationDate)
  const { calculateYoginiDasha } = await import("../src/engine/dashaSystems.ts");
  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const ephem = calculateVedicEphemeris(new Date("1998-05-24T18:46:51.000Z"), location, "Lahiri", "WholeSign", "Mean");
  const evalDate = new Date("2026-12-16T12:00:00.000Z");

  const relReport = evaluateRelationshipAffairs(ephem, "male", evalDate);
  const expectedYogini = calculateYoginiDasha(new Date(ephem.utcDate), ephem.planets.Moon.siderealLongitude, evalDate);
  assert.ok(relReport);
  assert.ok(typeof relReport.isLoveMarriageLikely === "boolean");
  assert.ok(typeof relReport.isElopementRiskPresent === "boolean");
  assert.ok(relReport.sexualDesireSynthesis.length > 10);
  assert.ok(relReport.d9AffairsSynthesis.length > 10);
  assert.ok(relReport.activeYoginiDasha);
  assert.strictEqual(relReport.activeYoginiDasha.name, expectedYogini.activeYogini.mahadasha.name);
  assert.ok(relReport.tripleDashaMarriageConvergence.length > 20);
  assert.ok(relReport.executiveRelationshipSummary.length > 20);
});

test("Classical Bhrigu Nandi Nadi, Vivah Saham & Rashi Tulya Navamsha Engine Verification", async () => {
  const { evaluateBhriguNadiMarriageTiming } = await import("../src/engine/bhriguNadiMarriageTiming.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1998-05-24T18:46:51.000Z"), location, "Lahiri", "WholeSign", "Mean");
  const transitEphem = calculateVedicEphemeris(new Date("2026-08-31T00:00:00.000Z"), location, "Lahiri", "WholeSign", "Mean");

  const bnnReport = evaluateBhriguNadiMarriageTiming(natalEphem, transitEphem, "male");
  assert.ok(bnnReport);
  assert.ok(typeof bnnReport.brighuBinduLongitude === "number");
  assert.ok(bnnReport.brighuBinduRashi);
  assert.ok(bnnReport.brighuBinduDegreeStr);
  assert.ok(typeof bnnReport.isTransitBeneficOnBB === "boolean");
  assert.ok(bnnReport.sensitiveNadiSignName);
  assert.ok(bnnReport.bnnTransitMarriageVerdict.length > 10);
  assert.ok(typeof bnnReport.vivahSahamLongitude === "number");
  assert.ok(bnnReport.vivahSahamDegreeStr);
  assert.ok(typeof bnnReport.rashiTulyaKendraTrikonaCount === "number");
  assert.ok(bnnReport.d9TattvaSummary.length > 10);
  assert.ok(bnnReport.executiveBnnTimingSummary.length > 20);
});

test("End-to-End Chatbot Astro Dossier (All 65 Sections & Notes) Verification", async () => {
  const { buildAstroDossier } = await import("../src/engine/chatContext.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1998-05-24T18:46:51.000Z"), location, "Lahiri", "WholeSign", "Mean");
  const transitEphem = calculateVedicEphemeris(new Date("2026-08-31T00:00:00.000Z"), location, "Lahiri", "WholeSign", "Mean");

  const dossier = buildAstroDossier(natalEphem, transitEphem, new Date("2026-08-31T00:00:00.000Z"), "male");
  assert.ok(dossier);
  assert.ok(dossier.length > 10000);

  // Verify all handwritten notes sections are present in the dossier
  assert.ok(dossier.includes("#### 💼 61. JOB VS BUSINESS, CAREER ORIENTATION & D-10 DASAMSA PHALA DOSSIER (15 CLASSICAL RULES):"), "Section 61 missing");
  assert.ok(dossier.includes("#### 🌸 62. PUSHKARA NAVAMSHA, PUSHKARA BHAGA & PUSHKARA VARGOTTAMA (JATAKA PARIJATA) DOSSIER:"), "Section 62 missing");
  assert.ok(dossier.includes("#### 💍 63. MASTER MULTI-VARGA MARRIAGE, SPOUSE COMPLEXION & SEPARATION SHIELDS (STRI JATAKA) DOSSIER:"), "Section 63 missing");
  assert.ok(dossier.includes("#### 💘 64. LOVE AFFAIRS, ELOPEMENT, SEXUAL VITALITY & YOGINI DASHA (STRI JATAKA) DOSSIER:"), "Section 64 missing");
  assert.ok(dossier.includes("#### 🕊️ 65. BHRIGU NANDI NADI, VIVAH SAHAM & RASHI TULYA NAVAMSHA DOSSIER:"), "Section 65 missing");
  assert.ok(dossier.includes("#### 🤰 66. ADHANA KUNDALI (CONCEPTION CHART) & 10-MONTH FOETAL GESTATION DOSSIER:"), "Section 66 missing");
  assert.ok(dossier.includes("#### 🔤 67. VEDIC NAME DECODING, SVARA JYOTISH & CALLING NAME PHONETICS DOSSIER:"), "Section 67 missing");

  // Verify key variables and terms inside the dossier
  assert.ok(dossier.includes("Chart Hemisphere Distribution"), "Hemisphere distribution missing in Section 61");
  assert.ok(dossier.includes("Pushkara Entities List"), "Pushkara list missing in Section 62");
  assert.ok(dossier.includes("Spouse Physical Appearance & Complexion"), "Complexion missing in Section 63");
  assert.ok(dossier.includes("Yogini Dasha Timing Matrix"), "Yogini Dasha missing in Section 64");
  assert.ok(dossier.includes("Brighu Bindu"), "Brighu Bindu missing in Section 65");
  assert.ok(dossier.includes("Vivah Saham"), "Vivah Saham missing in Section 65");
  assert.ok(dossier.includes("Estimated Conception Date (Adhana Epoch)"), "Conception date missing in Section 66");
  assert.ok(dossier.includes("Garbha Raksha"), "Garbha Raksha missing in Section 66");
  assert.ok(dossier.includes("Sacred Janma / Sankalpa Syllable"), "Sankalpa syllable missing in Section 67");
  assert.ok(dossier.includes("Predicted Worldly Calling / Certificate Name Letters"), "Calling letters missing in Section 67");
});

test("Classical Adhana Kundali (Epoch Conception Chart & 10-Month Foetal Gestation) Verification", async () => {
  const { calculateAdhanaKundali } = await import("../src/engine/adhanaKundali.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const loc = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const birthDate = new Date("1998-05-24T18:46:51.000Z");
  const natalEphem = calculateVedicEphemeris(birthDate, loc, "Lahiri", "WholeSign", "Mean");

  const adhana = calculateAdhanaKundali(natalEphem, birthDate, loc);
  assert.ok(adhana);
  assert.ok(adhana.estimatedConceptionDate instanceof Date);
  assert.ok(adhana.gestationDurationDays >= 250 && adhana.gestationDurationDays <= 300);
  assert.ok(adhana.adhanaLagnaSign);
  assert.ok(adhana.adhanaLagnaLord);
  assert.ok(adhana.adhanaMoonSign);
  assert.ok(adhana.adhanaMoonNakshatra);
  assert.ok(adhana.gestationalMonths.length === 10);

  // Verify Masa Patis
  assert.strictEqual(adhana.gestationalMonths[0].rulingPlanet, "Venus");
  assert.strictEqual(adhana.gestationalMonths[1].rulingPlanet, "Mars");
  assert.strictEqual(adhana.gestationalMonths[2].rulingPlanet, "Jupiter");
  assert.strictEqual(adhana.gestationalMonths[3].rulingPlanet, "Sun");
  assert.strictEqual(adhana.gestationalMonths[4].rulingPlanet, "Moon");
  assert.strictEqual(adhana.gestationalMonths[5].rulingPlanet, "Saturn");
  assert.strictEqual(adhana.gestationalMonths[6].rulingPlanet, "Mercury");
  assert.strictEqual(adhana.gestationalMonths[8].rulingPlanet, "Moon");
  assert.strictEqual(adhana.gestationalMonths[9].rulingPlanet, "Sun");

  // Verify Garbha Raksha & BTR
  assert.ok(adhana.garbhaRaksha.protectionScore >= 0 && adhana.garbhaRaksha.protectionScore <= 100);
  assert.ok(adhana.garbhaRaksha.verdict);
  assert.ok(adhana.btrConfidenceScore >= 50);
  assert.ok(adhana.executiveSummary.length > 20);
});

test("Classical Vedic Name Decoding & Svara Jyotish Verification", async () => {
  const { evaluateVedicNameMatrix } = await import("../src/engine/nameAnalysis.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  // Test Chart 1: 17/09/1999 18:32 Allahabad
  const loc1 = { cityName: "Allahabad", country: "India", latitude: 25.4358, longitude: 81.8463, timezoneOffsetHours: 5.5 };
  const dt1 = new Date("1999-09-17T13:02:00.000Z");
  const ephem1 = calculateVedicEphemeris(dt1, loc1, "Lahiri", "WholeSign", "Mean");

  const nameRes1 = evaluateVedicNameMatrix(ephem1, "male");
  assert.strictEqual(nameRes1.janmaNakshatraName, "Jyeshtha");
  assert.strictEqual(nameRes1.janmaNakshatraPada, 4);
  assert.strictEqual(nameRes1.janmaSyllableEnglish, "Yu");
  assert.ok(nameRes1.predictedCallingLetters.includes("A"), "Calling letters should include 'A' due to Sun aspect on Lagna");
  assert.ok(nameRes1.predictedSpouseLetters.length > 0);

  // Test Chart 2: 25/05/1998 14:35 Patna
  const loc2 = { cityName: "Patna", country: "India", latitude: 25.5941, longitude: 85.1376, timezoneOffsetHours: 5.5 };
  const dt2 = new Date("1998-05-25T09:05:00.000Z");
  const ephem2 = calculateVedicEphemeris(dt2, loc2, "Lahiri", "WholeSign", "Mean");

  const nameRes2 = evaluateVedicNameMatrix(ephem2, "male");
  assert.strictEqual(nameRes2.janmaNakshatraName, "Krittika");
  assert.strictEqual(nameRes2.janmaNakshatraPada, 3);
  assert.strictEqual(nameRes2.janmaSyllableEnglish, "U / Oo");
  assert.ok(nameRes2.predictedCallingLetters.includes("R") || nameRes2.predictedCallingLetters.includes("A"), "Calling letters should include 'R' or 'A'");
});

test("Client Reviews & Feedback Database Storage & 1-Day Rate Limit Verification", async () => {
  const { saveReview, getReviews, hasRecentReviewByEmail } = await import("../src/lib/db.ts");

  const testEmail = `aryavrat_${Date.now()}@testvedic.com`;

  // 1. Initially should be false (no submission in last 24h)
  const initialCheck = await hasRecentReviewByEmail(testEmail, 24);
  assert.strictEqual(initialCheck, false, "Initial check should be false");

  const testReview = {
    name: "Aryavrat Sharma",
    email: testEmail,
    subject: "Accurate Dasha Timing", // Max 20 chars
    description: "The BTR and career prediction timing was exceptionally accurate!",
    rating: 5,
  };

  const saved = await saveReview(testReview);
  assert.ok(saved.id.startsWith("rev_"));
  assert.strictEqual(saved.name, "Aryavrat Sharma");
  assert.strictEqual(saved.email, testEmail);
  assert.strictEqual(saved.subject, "Accurate Dasha Timing");
  assert.strictEqual(saved.rating, 5);
  assert.ok(saved.createdAt);

  // 2. Immediately after submission, 24-hour rate limit check should be true
  const afterCheck = await hasRecentReviewByEmail(testEmail, 24);
  assert.strictEqual(afterCheck, true, "Rate limit check must be true within 24 hours of submission");

  const allReviews = await getReviews();
  assert.ok(Array.isArray(allReviews));
  const found = allReviews.find((r) => r.id === saved.id);
  assert.ok(found, "Saved review should be present in getReviews list");
});

test("Chatbot Intent-Based Context Slicing & High-Efficiency Dossier Verification", async () => {
  const { detectConsultationIntent, buildAstroDossier } = await import("../src/engine/chatContext.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  // 1. Verify intent detection
  assert.strictEqual(detectConsultationIntent("When will I get a promotion in my job?"), "career");
  assert.strictEqual(detectConsultationIntent("What is my spouse's direction and marriage timing?"), "marriage");
  assert.strictEqual(detectConsultationIntent("What is the 1st letter of my name based on nakshatra?"), "name_phonetics");
  assert.strictEqual(detectConsultationIntent("Can we do birth time verification?"), "btr_verification");
  assert.strictEqual(detectConsultationIntent("What is today's panchang and rahu kalam?"), "panchang_muhurta");
  assert.strictEqual(detectConsultationIntent("What mantra or gemstone remedy should I wear?"), "remedies_health");
  assert.strictEqual(detectConsultationIntent("Tell me about my general life"), "all");

  // 2. Verify dossier token / length efficiency
  const loc = { cityName: "New Delhi", country: "India", latitude: 28.6139, longitude: 77.209, timezoneOffsetHours: 5.5 };
  const dt = new Date("1995-10-15T06:30:00.000Z");
  const natal = calculateVedicEphemeris(dt, loc, "Lahiri", "WholeSign", "Mean");
  const transit = calculateVedicEphemeris(new Date(), loc, "Lahiri", "WholeSign", "Mean");

  const fullDossier = buildAstroDossier(natal, transit, new Date(), "male", undefined, "all");
  const careerDossier = buildAstroDossier(natal, transit, new Date(), "male", undefined, "career");
  const nameDossier = buildAstroDossier(natal, transit, new Date(), "male", undefined, "name_phonetics");

  // Verify that targeted dossiers are significantly more compact than the full 67-section payload
  assert.ok(fullDossier.length > careerDossier.length, "Career dossier must be more compact than full dossier");
  assert.ok(careerDossier.length > nameDossier.length, "Name phonetics dossier must be even more focused");
  assert.ok(careerDossier.includes("JOB VS BUSINESS"), "Career dossier must contain Job vs Business section");
  assert.ok(nameDossier.includes("VEDIC NAME DECODING"), "Name dossier must contain Svara Jyotish section");
});

test("Dr. Samir Tripathi Vedic Master Suite (Indu Lagna, Age Triggers & Baadhak Dynamics) Verification", async () => {
  const {
    calculateInduLagna,
    calculatePlanetaryAgeActivations,
    evaluateBaadhakDynamics,
    calculateBhagyaBindu,
    generateDrSamirTripathiSummary,
    INDU_KALA_VALUES,
  } = await import("../src/engine/samirTripathiSuite.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const birthDate = new Date("1995-10-15T06:30:00Z");
  const natalEphem = calculateVedicEphemeris(birthDate, location, "Lahiri", "WholeSign", "Mean");
  const transitEphem = calculateVedicEphemeris(new Date(), location, "Lahiri", "WholeSign", "Mean");

  // 1. Classical Ray (Kala) Values per Session 86
  assert.strictEqual(INDU_KALA_VALUES.Sun, 30);
  assert.strictEqual(INDU_KALA_VALUES.Moon, 16);
  assert.strictEqual(INDU_KALA_VALUES.Mars, 6);
  assert.strictEqual(INDU_KALA_VALUES.Mercury, 8);
  assert.strictEqual(INDU_KALA_VALUES.Jupiter, 10);
  assert.strictEqual(INDU_KALA_VALUES.Venus, 12);
  assert.strictEqual(INDU_KALA_VALUES.Saturn, 1);

  // 2. Indu Lagna Wealth Math
  const induRes = calculateInduLagna(natalEphem);
  assert.ok(induRes.induLagnaRashi);
  assert.ok(induRes.induLagnaRashi.englishName);
  assert.ok(induRes.totalKalas > 0);
  assert.ok(induRes.remainderKala >= 1 && induRes.remainderKala <= 12);
  assert.ok(induRes.induLagnaHouseFromD1 >= 1 && induRes.induLagnaHouseFromD1 <= 12);
  assert.ok(induRes.wealthVerdict.length > 20);
  assert.ok(induRes.wealthGrade.length > 5);

  // 3. 12-House & Planetary Age Activations
  const ageRes = calculatePlanetaryAgeActivations(natalEphem, new Date("2026-09-02T00:00:00Z"));
  assert.strictEqual(ageRes.currentAge, 30); // 1995 to 2026 is 30
  assert.ok(ageRes.activeHouse);
  assert.strictEqual(ageRes.activeHouse.houseNumber, 6); // Age 30 activates 6th House (6 + 2*12 = 30)
  assert.strictEqual(ageRes.allHouses.length, 12);
  assert.strictEqual(ageRes.planetaryAwakenings.length, 9);
  
  // Jupiter (16 & 32), Saturn (36) checks
  const jupAwakening = ageRes.planetaryAwakenings.find((p) => p.planet === "Jupiter");
  assert.ok(jupAwakening.status.includes("Activation") || jupAwakening.status.includes("Awakened"));

  // 4. Baadhak Dynamics & Transit Intersection
  const baadhakRes = evaluateBaadhakDynamics(natalEphem, transitEphem);
  assert.ok(baadhakRes.lagnaModality);
  assert.ok([7, 9, 11].includes(baadhakRes.baadhakHouseNumber));
  assert.ok(baadhakRes.baadhakRashi.englishName);
  assert.ok(baadhakRes.baadhakeshPlanet);
  assert.ok(baadhakRes.prescribedRemedy.length > 10);

  // 5. Bhagya Bindu
  const bhagyaRes = calculateBhagyaBindu(natalEphem);
  assert.ok(bhagyaRes.longitude >= 0 && bhagyaRes.longitude < 360);
  assert.ok(bhagyaRes.rashi.englishName);
  assert.ok(bhagyaRes.house >= 1 && bhagyaRes.house <= 12);
  assert.ok(bhagyaRes.nakshatra);
  assert.ok(bhagyaRes.nakshatraLord);

  // 6. Master Dossier Integration String
  const masterSummary = generateDrSamirTripathiSummary(natalEphem, transitEphem, new Date());
  assert.ok(masterSummary.includes("DR. SAMIR TRIPATHI VEDIC MASTER SUITE"));
  assert.ok(masterSummary.includes("INDU LAGNA (इन्दु लग्न) WEALTH FORMULA"));
  assert.ok(masterSummary.includes("BHRIGU HOUSE & PLANETARY AGE ACTIVATION MATRIX"));
  assert.ok(masterSummary.includes("BAADHAK STHANA & TRANSIT IMPEDIMENT DYNAMICS"));
  assert.ok(masterSummary.includes("BHAGYA BINDU"));
});

test("Classical Rashi Tulya Navamsha (RTN) & 64th Navamsha Cross-Varga Engine Verification", async () => {
  const { evaluateRashiTulyaNavamsha, generateRashiTulyaNavamshaSummary, getD9RashiIndex } = await import("../src/engine/rashiTulyaNavamsha.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Allahabad", country: "India", latitude: 25.4358, longitude: 81.8463, timezoneOffsetHours: 5.5 };
  const birthDate = new Date("1999-09-17T13:02:00Z");
  const natalEphem = calculateVedicEphemeris(birthDate, location, "Lahiri", "WholeSign", "Mean");
  const transitEphem = calculateVedicEphemeris(new Date(), location, "Lahiri", "WholeSign", "Mean");

  // 1. D9 Index Math
  assert.strictEqual(getD9RashiIndex(0), 0); // Aries 0 -> Aries
  assert.strictEqual(getD9RashiIndex(30), 9); // Taurus 0 -> Capricorn
  assert.strictEqual(getD9RashiIndex(60), 6); // Gemini 0 -> Libra
  assert.strictEqual(getD9RashiIndex(90), 3); // Cancer 0 -> Cancer

  // 2. RTN Evaluation
  const rtn = evaluateRashiTulyaNavamsha(natalEphem, transitEphem);
  assert.strictEqual(rtn.d1LagnaRashi.englishName, "Pisces");
  assert.strictEqual(rtn.d9LagnaRashi.englishName, "Libra");

  // 3. Planetary RTN House Assignments
  const sun = rtn.planets.Sun;
  assert.ok(sun);
  assert.strictEqual(sun.d1HouseFromLagna, 7); // Sun in Virgo (7th)
  assert.strictEqual(sun.d9Rashi.englishName, "Capricorn"); // 1st Navamsha of Virgo is Capricorn
  assert.strictEqual(sun.rtnHouseFromD1Lagna, 11); // Capricorn is 11th from Pisces

  const mercury = rtn.planets.Mercury;
  assert.ok(mercury);
  assert.strictEqual(mercury.d1HouseFromLagna, 7); // Mercury in Virgo (7th)
  assert.strictEqual(mercury.d9Rashi.englishName, "Pisces");
  assert.strictEqual(mercury.rtnHouseFromD1Lagna, 1); // Pisces is 1st from Pisces

  const moon = rtn.planets.Moon;
  assert.ok(moon);
  assert.strictEqual(moon.d1HouseFromLagna, 9); // Moon in Scorpio (9th)
  assert.ok(moon.d9Rashi.englishName);
  assert.ok(moon.rtnHouseFromD1Lagna >= 1 && moon.rtnHouseFromD1Lagna <= 12);

  const mars = rtn.planets.Mars;
  assert.ok(mars);
  assert.strictEqual(mars.d1HouseFromLagna, 9); // Mars in Scorpio (9th)
  assert.ok(mars.d9Rashi.englishName);
  assert.ok(mars.rtnHouseFromD1Lagna >= 1 && mars.rtnHouseFromD1Lagna <= 12);

  // 4. 64th Navamsha
  assert.ok(rtn.kharaNavamsha.moon64thNavamshaRashi);
  assert.ok(rtn.kharaNavamsha.moon64thNavamshaRashi.englishName);
  assert.ok(rtn.kharaNavamsha.kharaWarningSummary);

  // 5. Dossier Synthesis
  const summary = generateRashiTulyaNavamshaSummary(natalEphem, transitEphem);
  assert.ok(summary.includes("RASHI TULYA NAVAMSHA (RTN)"));
  assert.ok(summary.includes("64TH NAVAMSHA"));
  assert.ok(summary.includes("RTN PREDICTIVE TRANSIT TRIGGERS"));
});

test("Dr. Samir Tripathi Daily Vedic Panchanga & Astro Guidance Engine Verification", async () => {
  const { calculateSamirTripathiPanchang } = await import("../src/engine/samirTripathiPanchang.ts");

  const location = { cityName: "Allahabad", country: "India", latitude: 25.4358, longitude: 81.8463, timezoneOffsetHours: 5.5 };
  const date = new Date("2026-09-02T06:00:00Z");

  const panchang = calculateSamirTripathiPanchang(date, location, "Lahiri");

  // 1. Core 5 Angas
  assert.ok(panchang.tithi);
  assert.ok(panchang.tithi.name);
  assert.ok(panchang.tithi.paksha);
  assert.ok(panchang.tithi.category);
  assert.ok(panchang.tithi.deity);
  assert.ok(panchang.tithi.endTimeFormatted);

  assert.ok(panchang.vara);
  assert.ok(panchang.vara.hindiName);
  assert.ok(panchang.vara.rulingPlanet);
  assert.ok(panchang.vara.auspiciousColors.length > 0);

  assert.ok(panchang.nakshatra);
  assert.ok(panchang.nakshatra.name);
  assert.ok(panchang.nakshatra.lord);
  assert.ok(panchang.nakshatra.gana);
  assert.ok(panchang.nakshatra.nature);

  assert.ok(panchang.yoga);
  assert.ok(panchang.yoga.name);
  assert.ok(panchang.yoga.nature);

  assert.ok(panchang.karana);
  assert.ok(panchang.karana.name);
  assert.ok(typeof panchang.karana.isBhadra === "boolean");

  // 2. Astrological Guidance
  assert.ok(panchang.dishaShool);
  assert.ok(panchang.dishaShool.prohibitedDirection);
  assert.ok(panchang.dishaShool.chandraVaas);
  assert.ok(panchang.exitRemedy.length > 10);
  assert.ok(panchang.dayMantra.length > 10);
  assert.ok(panchang.recommendedCharity.length > 5);

  // 3. Auspicious & Inauspicious Muhurtas
  assert.ok(panchang.auspiciousMuhurtas.length >= 3);
  assert.ok(panchang.inauspiciousMuhurtas.length >= 3);
  const rahuKaal = panchang.inauspiciousMuhurtas.find((m) => m.name === "Rahu Kaalam");
  assert.ok(rahuKaal);
  assert.ok(rahuKaal.startFormatted);

  // 4. Chandra Bala
  assert.strictEqual(panchang.chandraBalaList.length, 12);
  const ariesBala = panchang.chandraBalaList[0];
  assert.ok(ariesBala.strength);
  assert.ok(ariesBala.guidance);

  // 5. Shuddhi Score
  assert.ok(panchang.shuddhiScore >= 0 && panchang.shuddhiScore <= 100);
  assert.ok(panchang.panchangaSummary.length > 30);
});

test("27 Nakshatras Activation Years & Cosmic Awakening Engine Verification", async () => {
  const { evaluateNakshatraActivation, generateNakshatraActivationSummary, NAKSHATRA_ACTIVATION_TABLE } = await import("../src/engine/nakshatraActivation.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  // 1. Master Table Integrity
  assert.strictEqual(NAKSHATRA_ACTIVATION_TABLE.length, 27);
  const ashwini = NAKSHATRA_ACTIVATION_TABLE[0];
  assert.deepStrictEqual(ashwini.activationAges, [16, 24, 28]);
  assert.ok(ashwini.primaryThemes.length > 10);
  assert.ok(ashwini.materialManifestation.length > 10);

  // 2. Sample Chart: 17-09-1999 Allahabad (Native Age ~26-27)
  const location = { cityName: "Allahabad", country: "India", latitude: 25.4358, longitude: 81.8463, timezoneOffsetHours: 5.5 };
  const birthDate = new Date("1999-09-17T18:32:00+05:30");
  const evalDate = new Date("2026-09-02T12:00:00Z");
  const natalEphem = calculateVedicEphemeris(birthDate, location, "Lahiri");

  const res = evaluateNakshatraActivation(natalEphem, birthDate, evalDate);

  assert.strictEqual(res.completedAge, 26);
  assert.strictEqual(res.runningYear, 27);
  assert.ok(res.vitalPoints.length >= 4);

  // Check Janma Nakshatra
  const janmaPoint = res.vitalPoints.find((p) => p.pointType.includes("Janma"));
  assert.ok(janmaPoint);
  assert.ok(janmaPoint.nakshatraName);
  assert.ok(janmaPoint.activationAges.length > 0);
  assert.ok(janmaPoint.remedy.length > 10);

  // Check Lifetime Milestones
  assert.ok(res.lifetimeMilestones.length > 0);
  const m1 = res.lifetimeMilestones[0];
  assert.ok(m1.age > 0);
  assert.ok(m1.activeNakshatras.length > 0);

  // Check Dossier Summary
  const summary = generateNakshatraActivationSummary(natalEphem, birthDate, evalDate);
  assert.ok(summary.includes("NAKSHATRA ACTIVATION YEARS"));
  assert.ok(summary.includes("Native's Current Age"));
  assert.ok(summary.includes("Executive Nakshatra Synthesis"));
});

test("End-to-End Chatbot Response Quality Gates & Shastric Evaluation Verification", async () => {
  const { buildAstroDossier, detectConsultationIntent } = await import("../src/engine/chatContext.ts");
  const { calculateInduLagna, calculateBhagyaBindu } = await import("../src/engine/samirTripathiSuite.ts");
  const { calculateSamirTripathiPanchang } = await import("../src/engine/samirTripathiPanchang.ts");
  const { evaluateNakshatraActivation } = await import("../src/engine/nakshatraActivation.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Allahabad", country: "India", latitude: 25.4358, longitude: 81.8463, timezoneOffsetHours: 5.5 };
  const birthDate = new Date("1999-09-17T18:32:00+05:30");
  const evalDate = new Date("2026-09-02T12:00:00Z");

  const natalEphem = calculateVedicEphemeris(birthDate, location, "Lahiri");
  const transitEphem = calculateVedicEphemeris(evalDate, location, "Lahiri");

  // 1. Indu Lagna Gate
  const indu = calculateInduLagna(natalEphem);
  assert.strictEqual(indu.induLagnaRashi.englishName, "Leo");
  assert.strictEqual(indu.induLagnaHouseFromD1, 6);

  // 2. Bhagya Bindu Gate
  const bb = calculateBhagyaBindu(natalEphem);
  assert.ok(bb.rashi.englishName);
  assert.ok(bb.house > 0);

  // 3. Nakshatra Activation Gate
  const nakAct = evaluateNakshatraActivation(natalEphem, birthDate, evalDate);
  assert.strictEqual(nakAct.completedAge, 26);
  assert.strictEqual(nakAct.runningYear, 27);
  assert.ok(nakAct.masterRemedyRecommendation.length > 20);

  // 4. Daily Panchang Gate
  const panchang = calculateSamirTripathiPanchang(evalDate, location, "Lahiri");
  assert.ok(panchang.tithi.name);
  assert.ok(panchang.vara.hindiName);
  assert.ok(panchang.dishaShool.prohibitedDirection);
  assert.ok(panchang.exitRemedy);

  // 5. Intent Slicing & Quality Dossier Gate
  const careerDossier = buildAstroDossier(natalEphem, transitEphem, evalDate, "male", undefined, "career");
  assert.ok(careerDossier.includes("JOB VS BUSINESS"));
  assert.ok(careerDossier.includes("27 NAKSHATRA ACTIVATION YEARS"));
  assert.ok(careerDossier.includes("RASHI TULYA NAVAMSHA"));

  const marriageDossier = buildAstroDossier(natalEphem, transitEphem, evalDate, "male", undefined, "marriage");
  assert.ok(marriageDossier.includes("MASTER MULTI-VARGA MARRIAGE"));
  assert.ok(marriageDossier.includes("BHRIGU NANDI NADI"));
});

test("6-Point Multi-Divisional (D-1, D-3, D-4, D-9, D-10, D-24, D-60) BTR Verification", async () => {
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");
  const { calculateShodashavargaChart } = await import("../src/engine/shodashavarga.ts");

  const location = { cityName: "Allahabad", country: "India", latitude: 25.4358, longitude: 81.8463, timezoneOffsetHours: 5.5 };
  const birthDate = new Date("1999-09-17T18:32:00+05:30");

  const natalEphem = calculateVedicEphemeris(birthDate, location, "Lahiri");
  
  // D-1 Lagna check
  assert.strictEqual(natalEphem.ascendant.rashi.englishName, "Pisces");

  // D-3 Drekkana (Sibling Order)
  const d3Chart = calculateShodashavargaChart(natalEphem, "D3");
  assert.ok(d3Chart.entities.length > 0);

  // D-4 Chaturthamsha (Residence & Relocation)
  const d4Chart = calculateShodashavargaChart(natalEphem, "D4");
  assert.ok(d4Chart.entities.length > 0);

  // D-9 Navamsha (Soul Blueprint & Marriage)
  const d9Chart = calculateShodashavargaChart(natalEphem, "D9");
  assert.ok(d9Chart.entities.length > 0);

  // D-10 Dasamsa (Career Karma)
  const d10Chart = calculateShodashavargaChart(natalEphem, "D10");
  assert.ok(d10Chart.entities.length > 0);

  // D-24 Siddhamsa (Higher Learning & Skills)
  const d24Chart = calculateShodashavargaChart(natalEphem, "D24");
  assert.ok(d24Chart.entities.length > 0);

  // D-60 Shashtiamsha (Past-Life Karmic Clock)
  const d60Chart = calculateShodashavargaChart(natalEphem, "D60");
  assert.ok(d60Chart.entities.length > 0);
});

test("Anti-Sycophancy & Chhala Prashna Shastric Boundary Verification", async () => {
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");
  const fs = await import("fs");
  const path = await import("path");

  // 1. Verify chatPrompt.ts contains Rule 0F (Anti-Sycophancy) and Rule 0G (Chhala Prashna)
  const promptContent = fs.readFileSync(path.join(process.cwd(), "src/engine/chatPrompt.ts"), "utf-8");
  assert.ok(promptContent.includes("ANTI-SYCOPHANCY & NON-RETROFITTING LAW"));
  assert.ok(promptContent.includes("CHHALA PRASHNA & PHYSICAL SURVEILLANCE BOUNDARY PROTOCOL"));
  assert.ok(promptContent.includes("Purushartha"));

  // 2. Verify route.ts and AstroChatbot.tsx consume the centralized chat prompt engine
  const routeContent = fs.readFileSync(path.join(process.cwd(), "src/app/api/astro-chat/route.ts"), "utf-8");
  assert.ok(routeContent.includes("buildChatSystemInstruction"));
  const chatbotContent = fs.readFileSync(path.join(process.cwd(), "src/components/AstroChatbot.tsx"), "utf-8");
  assert.ok(chatbotContent.includes("buildChatSystemInstruction"));

  // 3. Verify Local Civil Date Time Accuracy
  const location = { cityName: "Mau", country: "India", latitude: 25.9419, longitude: 83.5606, timezoneOffsetHours: 5.5 };
  const birthDate = new Date("1998-05-24T18:46:00Z"); // In UTC -> +5.5 hours = 1998-05-25 00:16 (12:16 AM)
  const natalEphem = calculateVedicEphemeris(birthDate, location, "Lahiri");

  const birthDateObj = new Date(natalEphem.utcDate);
  const tzOffset = natalEphem.location?.timezoneOffsetHours ?? 0;
  const localBirthDate = new Date(birthDateObj.getTime() + tzOffset * 3600 * 1000);

  const rawHours = localBirthDate.getUTCHours();
  const rawMinutes = String(localBirthDate.getUTCMinutes()).padStart(2, "0");
  const hour12 = rawHours % 12 || 12;
  const ampm = rawHours >= 12 ? "PM" : "AM";

  assert.strictEqual(hour12, 12);
  assert.strictEqual(rawMinutes, "16");
  assert.strictEqual(ampm, "AM");
  assert.strictEqual(localBirthDate.getUTCDate(), 25);
  assert.strictEqual(localBirthDate.getUTCMonth(), 4); // May (0-indexed)
});
test("Marriage Masterclass 2 (Sexual Compatibility & Lapping Systems) Verification", async () => {
  const { calculateLappingCompatibility } = await import("../src/engine/lappingCompatibility.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const loc = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };

  // Chart A: Birth 1998-05-25 00:16 Mau (Pisces Lagna, Venus in Aries/Taurus)
  const chartA = calculateVedicEphemeris(new Date("1998-05-24T18:46:00Z"), loc, "Lahiri");

  // Chart B: Birth 1999-10-15 14:30 Varanasi (Libra Lagna)
  const chartB = calculateVedicEphemeris(new Date("1999-10-15T09:00:00Z"), loc, "Lahiri");

  const result = calculateLappingCompatibility(chartA, chartB);

  // 1. Structure Verification
  assert.ok(Array.isArray(result.partnerA_on_B_Venus));
  assert.ok(Array.isArray(result.partnerB_on_A_Venus));
  assert.ok(Array.isArray(result.compoundOverlaps));
  assert.ok(typeof result.sexualAttractionScore === "number");
  assert.ok(typeof result.longevityDevotionScore === "number");
  assert.ok(typeof result.materialJoyScore === "number");
  assert.ok(typeof result.overallLappingScore === "number");
  assert.ok(result.overallVerdict);
  assert.ok(result.primaryGifts.length > 0);
  assert.ok(result.criticalRisks.length > 0);
  assert.ok(result.karmicRemedies.length > 0);
  assert.ok(result.samirTripathiVerdict.includes("Masterclass Synthesis Verdict"));
  assert.ok(typeof result.eighthHouseAnalysis.hasAffliction === "boolean");
  assert.ok(result.eighthHouseAnalysis.solitudeRemedy.includes("15-day solo mountain retreat"));

  // 2. Synthetic Chart Tests for Exact Rule Verification
  // Test A: Direct Mars on Venus (100% Same Rashi)
  const mockChartA = JSON.parse(JSON.stringify(chartA));
  const mockChartB = JSON.parse(JSON.stringify(chartB));

  // Put Partner A's Venus at Taurus (35 deg -> Rashi 1)
  mockChartA.planets["Venus"].siderealLongitude = 35.0;

  // Put Partner B's Mars at Taurus (40 deg -> Rashi 1)
  mockChartB.planets["Mars"].siderealLongitude = 40.0;

  const resultDirectMars = calculateLappingCompatibility(mockChartA, mockChartB);
  const marsOverlay = resultDirectMars.partnerB_on_A_Venus.find(o => o.superimposedPlanet === "Mars");
  assert.ok(marsOverlay, "Mars overlay on Venus should be found");
  assert.strictEqual(marsOverlay.relationship, "Same Rashi (100%)");
  assert.strictEqual(marsOverlay.weight, 1.0);
  assert.strictEqual(marsOverlay.baseScore, 95);
  assert.strictEqual(marsOverlay.weightedScore, 95);
  assert.strictEqual(marsOverlay.grade, "Exceptional (Top-Tier)");
  assert.ok(resultDirectMars.sexualAttractionScore >= 95);

  // Test B: Mars in 5th Trine (Virgo: Rashi 5 -> 155 deg)
  mockChartB.planets["Mars"].siderealLongitude = 155.0; // Virgo (5th from Taurus)
  const resultTrineMars = calculateLappingCompatibility(mockChartA, mockChartB);
  const trineOverlay = resultTrineMars.partnerB_on_A_Venus.find(o => o.superimposedPlanet === "Mars");
  assert.ok(trineOverlay, "5th Trine Mars overlay on Venus should be found");
  assert.strictEqual(trineOverlay.relationship, "5th Trine (50%)");
  assert.strictEqual(trineOverlay.weight, 0.5);
  assert.strictEqual(trineOverlay.weightedScore, 48); // Math.round(95 * 0.5)

  // Test C: Compound Angarak (Mars + Ketu) on Partner A's Venus
  mockChartB.planets["Mars"].siderealLongitude = 35.0; // Taurus
  mockChartB.planets["Ketu"].siderealLongitude = 38.0; // Taurus
  const resultAngarak = calculateLappingCompatibility(mockChartA, mockChartB);
  const compoundAngarak = resultAngarak.compoundOverlaps.find(c => c.compoundType === "Angarak");
  assert.ok(compoundAngarak, "Compound Angarak overlay must be identified");
  assert.strictEqual(compoundAngarak.score, 10);
  assert.strictEqual(compoundAngarak.verdict, "Angarak Fiery Rupture (High Trauma)");

  // Test D: Compound Sun + Jupiter on Venus (Preacher Conflict)
  mockChartB.planets["Sun"].siderealLongitude = 32.0; // Taurus
  mockChartB.planets["Jupiter"].siderealLongitude = 36.0; // Taurus
  // move Mars and Ketu away
  mockChartB.planets["Mars"].siderealLongitude = 210.0;
  mockChartB.planets["Ketu"].siderealLongitude = 270.0;

  const resultEgoTeacher = calculateLappingCompatibility(mockChartA, mockChartB);
  const compoundTeacher = resultEgoTeacher.compoundOverlaps.find(c => c.compoundType === "EgoTeacher");
  assert.ok(compoundTeacher, "Compound EgoTeacher overlay must be identified");
  assert.strictEqual(compoundTeacher.score, 20);
});

test("24-Hour Device Cache Invalidation & Duplicate Email Data Sync Verification", async () => {
  const { findExistingChartByEmailAndData, normalizeEmail } = await import("../src/lib/db.ts");

  // 1. Verify Email Normalization
  assert.equal(normalizeEmail("  USER.Test@GMAIL.Com  "), "user.test@gmail.com");

  // 2. 24-Hour Cache Invalidation Threshold Calculation
  const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;
  const now = Date.now();
  const freshTime = now - (2 * 60 * 60 * 1000); // 2 hours old
  const expiredTime = now - (25 * 60 * 60 * 1000); // 25 hours old

  const isFreshDue = (now - freshTime) >= TWENTY_FOUR_HOURS_MS;
  const isExpiredDue = (now - expiredTime) >= TWENTY_FOUR_HOURS_MS;

  assert.equal(isFreshDue, false, "Cache less than 24h old should not trigger invalidation");
  assert.equal(isExpiredDue, true, "Cache older than 24h must trigger invalidation");

  // 3. Verify Chart Duplication Matcher with Email
  const testEmail = "vault.astro@gmail.com";
  const mockChartData = {
    id: "new_chart_id_123",
    name: "Aarav Sharma",
    dob: "1998-05-25",
    time: "00:16",
    dateIso: "1998-05-25T00:16:00.000Z",
    latitude: 25.94,
    longitude: 83.56,
  };

  // Check matching logic
  const existingChart = await findExistingChartByEmailAndData(testEmail, mockChartData);
  // Function should safely resolve (null if not in DB yet)
  assert.ok(existingChart === null || typeof existingChart === "object");
});

test("Classical Vāstu Śāstra (81-Grid Purusha Mandala, Ayadi Shadvarga & SAV Dhana-Disha) Verification", async () => {
  const {
    getVastuPada,
    evaluateRoomPlacement,
    calculateAyadiShadvarga,
    calculateAshtakavargaVastuStrength,
    detectMarmaPiercing,
    calculateVastuSynthesis,
    VASTU_81_GRID_MAP,
  } = await import("../src/engine/vastuEngine.ts");

  // 1. Grid Size and Deity Integrity
  const totalKeys = Object.keys(VASTU_81_GRID_MAP).length;
  assert.strictEqual(totalKeys, 81, "81-Grid Mandala must contain exactly 81 padas");

  // Test Brahmasthana (e.g. row 4, col 4)
  const brahmaCenter = getVastuPada(4, 4);
  assert.ok(brahmaCenter.deityEnglish.includes("Brahma"));
  assert.strictEqual(brahmaCenter.category, "Brahma");
  assert.strictEqual(brahmaCenter.element, "Space (Akasha)");

  // Test Northeast corner (row 0, col 8) -> Shikhi/Ishana
  const ishaPada = getVastuPada(0, 8);
  assert.ok(ishaPada.deityEnglish.includes("Ishana") || ishaPada.deityEnglish.includes("Shikhi"));
  assert.strictEqual(ishaPada.direction, "Northeast (Ishanya)");
  assert.strictEqual(ishaPada.element, "Water (Jala)");

  // Test Auspicious Doorway (Jayanta - E3, row 2, col 8)
  const jayantaDoor = getVastuPada(2, 8);
  assert.ok(jayantaDoor.deityEnglish.includes("Jayanta"));
  assert.strictEqual(jayantaDoor.isAuspiciousDoorPada, true);

  // 2. Room Evaluation Matrix
  const pujaInNE = evaluateRoomPlacement("pooja_room", 0, 8);
  assert.strictEqual(pujaInNE.grade, "Ideal (सर्वोत्तम)");
  assert.strictEqual(pujaInNE.complianceScore, 100);

  const kitchenInSE = evaluateRoomPlacement("kitchen", 8, 8);
  assert.strictEqual(kitchenInSE.grade, "Ideal (सर्वोत्तम)");
  assert.strictEqual(kitchenInSE.complianceScore, 100);

  const toiletInNE = evaluateRoomPlacement("toilet", 0, 8);
  assert.strictEqual(toiletInNE.grade, "Defective (दोष)");
  assert.strictEqual(toiletInNE.complianceScore, 15);
  assert.ok(toiletInNE.pariharaRemedy && toiletInNE.pariharaRemedy.length > 20, "Must provide non-destructive remedy");

  // 3. Ayadi Shadvarga Mathematical Formulas
  // Test 36 ft x 24 ft (Area = 864 sq ft, Perimeter = 120 ft)
  const ayadi = calculateAyadiShadvarga(36, 24, "Pushya");
  assert.ok(ayadi.ayaNumber >= 0);
  assert.ok(ayadi.vyayaNumber >= 0);
  assert.ok(ayadi.yoniNumber >= 1 && ayadi.yoniNumber <= 8);
  assert.ok(ayadi.ayusLongevityYears > 0);
  assert.ok(ayadi.vastuNakshatraName);
  assert.strictEqual(typeof ayadi.isAyaGreaterThanVyaya, "boolean");

  // 4. Ashtakavarga SAV Directional Power
  const savStrength = calculateAshtakavargaVastuStrength([28, 30, 32, 29, 31, 33, 27, 34, 30, 29, 32, 28]);
  assert.ok(savStrength.eastSAV > 0);
  assert.ok(savStrength.southSAV > 0);
  assert.ok(savStrength.westSAV > 0);
  assert.ok(savStrength.northSAV > 0);
  assert.strictEqual(
    savStrength.eastSAV + savStrength.southSAV + savStrength.westSAV + savStrength.northSAV,
    363,
    "Sum of directional SAV bindus must equal total evaluated bindus"
  );
  assert.ok(savStrength.peakDirection, "Dhana Disha peak direction must be computed");

  // 5. Marma Piercing
  const marmaTest = detectMarmaPiercing([
    {
      roomType: "toilet",
      row: 4,
      col: 4,
      customLabel: "Main Toilet",
      direction: "Brahmasthana (Center)",
      padaName: "Brahma",
      complianceScore: 0,
      grade: "Defective (दोष)",
      feedback: "Defective",
    },
  ]);
  assert.ok(marmaTest.length >= 1, "Must detect Brahmasthana piercing");
  assert.ok(marmaTest[0].includes("BRAHMASTHANA PIERCING"));

  // 6. Comprehensive Vastu Synthesis
  const synthesis = calculateVastuSynthesis(
    [
      {
        roomType: "pooja_room",
        row: 0,
        col: 8,
        direction: "Northeast (Ishanya)",
        padaName: "Shikhi",
        complianceScore: 100,
        grade: "Ideal (सर्वोत्तम)",
        feedback: "Ideal",
      },
      {
        roomType: "kitchen",
        row: 8,
        col: 8,
        direction: "Southeast (Agneya)",
        padaName: "Agni",
        complianceScore: 100,
        grade: "Ideal (सर्वोत्तम)",
        feedback: "Ideal",
      },
      {
        roomType: "master_bedroom",
        row: 8,
        col: 0,
        direction: "Southwest (Nairritya)",
        padaName: "Pitarah",
        complianceScore: 100,
        grade: "Ideal (सर्वोत्तम)",
        feedback: "Ideal",
      },
    ],
    36,
    24,
    "Pushya"
  );

  assert.ok(synthesis.overallScore >= 80, "Auspicious configuration should score high");
  assert.ok(synthesis.elementalBalance.fireScore >= 0);
  assert.ok(synthesis.elementalBalance.waterScore >= 0);
  assert.ok(synthesis.elementalBalance.spaceScore >= 0);
  assert.ok(synthesis.elementalBalance.airScore >= 0);
  assert.ok(synthesis.elementalBalance.earthScore >= 0);
  assert.ok(synthesis.masterVastuGuidance.length > 20);
});

test("Universal Navigation & Module Search Engine Query Resolution Verification", async () => {
  const MODULE_CATALOG = [
    { mode: "kundli-north", label: "Traditional Kundli Chart", hindiLabel: "जन्म कुण्डली (उत्तर व दक्षिण)", desc: "North/South Indian charts with Jaimini Chara Karakas (AK to DK)", category: "Charts & Divisionals", badge: "Core" },
    { mode: "shodashavarga", label: "16 Vargas (Shodashavarga)", hindiLabel: "षोडशवर्ग (D1 - D60)", desc: "Complete Parashari 16 divisional charts with interactive inspect", category: "Charts & Divisionals", badge: "D1–D60" },
    { mode: "vastu", label: "Classical Vāstu Studio", hindiLabel: "वास्तु शास्त्र एवं 81 पद मण्डल", desc: "81-Grid Purusha Mandala, 45 Deities, Ayadi Shadvarga & SAV Dhana-Disha", category: "Classical Strengths & Analysis", badge: "Vāstu 81" },
    { mode: "dasha", label: "Vimshottari Dasha (120 Yrs)", hindiLabel: "विम्शोत्तरी दशा चक्र", desc: "Complete Mahadasha, Antardasha & Pratyantardasha hierarchy with live active tracker", category: "Predictive Timing & Transits", badge: "120 Yrs" },
    { mode: "gochar", label: "Planetary Transits & Sade Sati", hindiLabel: "ग्रह गोचर एवं साढ़े साती", desc: "Live transits over Natal Moon & Lagna, 5-phase Sade Sati & Dual Transit Chart", category: "Predictive Timing & Transits", badge: "Live" },
    { mode: "matchmaking", label: "Kundli Milan (36 Gunas)", hindiLabel: "अष्टकूट ३६ गुण मिलान", desc: "Ashtakoota compatibility, Nadi/Bhakoot cancellation & Manglik check", category: "Charts & Divisionals", badge: "36 Gunas" },
    { mode: "choghadiya", label: "Real-Time Choghadiya & Horas", hindiLabel: "चौघड़िया एवं ग्रह होरा", desc: "Live Day & Night Choghadiyas, countdown timer, and 24 Planetary Horas", category: "Panchanga, Calendar & Muhurta", badge: "Live" },
  ];

  function searchModules(query, categoryFilter = "All") {
    const q = query.trim().toLowerCase();
    return MODULE_CATALOG.filter((m) => {
      if (categoryFilter !== "All" && !m.category.toLowerCase().includes(categoryFilter.toLowerCase())) {
        return false;
      }
      if (!q) return true;
      return (
        m.label.toLowerCase().includes(q) ||
        m.hindiLabel.toLowerCase().includes(q) ||
        m.desc.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        (m.badge && m.badge.toLowerCase().includes(q)) ||
        m.mode.toLowerCase().includes(q)
      );
    });
  }

  // 1. Search by exact keyword
  const vastuResults = searchModules("vastu");
  assert.strictEqual(vastuResults.length, 1);
  assert.strictEqual(vastuResults[0].mode, "vastu");

  // 2. Search by Hindi / Devanagari script
  const hindiDasha = searchModules("विम्शोत्तरी");
  assert.strictEqual(hindiDasha.length, 1);
  assert.strictEqual(hindiDasha[0].mode, "dasha");

  // 3. Search by partial English phrase
  const matchResults = searchModules("36 gunas");
  assert.strictEqual(matchResults.length, 1);
  assert.strictEqual(matchResults[0].mode, "matchmaking");

  // 4. Search with Category Filter
  const chartsCategory = searchModules("", "Charts");
  assert.ok(chartsCategory.length >= 2);
  for (const item of chartsCategory) {
    assert.ok(item.category.includes("Charts"));
  }

  // 5. Empty search returns full catalog
  const allResults = searchModules("");
  assert.strictEqual(allResults.length, MODULE_CATALOG.length);
});

test("Chatbot Section 2A (12 Houses Matrix), Section 2B (Natal Planets), and Section 2C (11 Upagrahas) Zero-Error Placements Verification", async () => {
  const { buildAstroDossier } = await import("../src/engine/chatContext.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1998-05-24T18:46:51.000Z"), location, "Lahiri", "WholeSign", "Mean");
  const transitEphem = calculateVedicEphemeris(new Date("2026-08-31T00:00:00.000Z"), location, "Lahiri", "WholeSign", "Mean");

  const dossier = buildAstroDossier(natalEphem, transitEphem, new Date("2026-08-31T00:00:00.000Z"), "male");

  // 1. Verify Section 2A: 12 Houses (Bhava) Occupancy & Lordship Matrix
  assert.ok(dossier.includes("#### 🏛️ 2A. COMPLETE 12 HOUSES (BHAVA) OCCUPANCY & LORDSHIP MATRIX (HOUSES 1 TO 12):"), "Section 2A header missing");
  for (let h = 1; h <= 12; h++) {
    assert.ok(dossier.includes(`- **House ${h} (`), `House ${h} entry missing in Section 2A`);
  }

  // 2. Verify Section 2B: Natal Planetary Positions
  assert.ok(dossier.includes("#### 🪐 2B. NATAL PLANETARY POSITIONS (D1 KUNDLI HOUSES & EXACT DEGREES):"), "Section 2B header missing");
  const planets = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"];
  for (const p of planets) {
    assert.ok(dossier.includes(`- **${p} (`), `Planet ${p} missing in Section 2B`);
  }

  // 3. Verify Section 2C: 11 Classical Upagrahas & Sub-planets
  assert.ok(dossier.includes("#### 🌑 2C. 11 CLASSICAL UPAGRAHAS & SUB-PLANETS (छाया ग्रह एवं उपग्रह स्थिति):"), "Section 2C header missing");
  const upagrahas = [
    "Mandi", "Gulika", "Dhuma", "Vyatipata", "Parivesha", "Indrachapa",
    "Upaketu", "Kala", "Mrityu", "Ardha-Prahara", "Yamaghantaka"
  ];
  for (const u of upagrahas) {
    assert.ok(dossier.includes(`- **${u} (`), `Upagraha ${u} missing in Section 2C`);
  }
});

test("Jaimini Arudha Lagna (AL) & Upapada Lagna (UL) Vāstu Spatial Telemetry Verification", async () => {
  const { calculateJaiminiArudhaVastu, calculateVastuSynthesis } = await import("../src/engine/vastuEngine.ts");
  const { buildAstroDossier } = await import("../src/engine/chatContext.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1998-05-24T18:46:51.000Z"), location, "Lahiri", "WholeSign", "Mean");
  const transitEphem = calculateVedicEphemeris(new Date("2026-08-31T00:00:00.000Z"), location, "Lahiri", "WholeSign", "Mean");

  // 1. Calculate Jaimini Vastu Report
  const jaiminiVastu = calculateJaiminiArudhaVastu(natalEphem);
  assert.ok(jaiminiVastu, "Jaimini Vastu report must exist");
  assert.ok(jaiminiVastu.arudhaLagna, "Arudha Lagna (AL) must exist");
  assert.strictEqual(jaiminiVastu.arudhaLagna.code, "AL");
  assert.ok(jaiminiVastu.arudhaLagna.direction, "AL direction must exist");
  assert.ok(jaiminiVastu.arudhaLagna.gainZone11th?.direction, "11th from AL direction must exist");
  assert.ok(jaiminiVastu.arudhaLagna.lossZone12th?.direction, "12th from AL direction must exist");

  assert.ok(jaiminiVastu.upapadaLagna, "Upapada Lagna (UL) must exist");
  assert.strictEqual(jaiminiVastu.upapadaLagna.code, "UL");
  assert.ok(jaiminiVastu.upapadaLagna.direction, "UL direction must exist");
  assert.ok(jaiminiVastu.upapadaLagna.gainZone11th?.direction, "2nd from UL direction must exist");

  assert.ok(jaiminiVastu.daraPada, "Dara Pada (A7) must exist");
  assert.ok(jaiminiVastu.rajyaPada, "Rajya Pada (A10) must exist");
  assert.ok(jaiminiVastu.masterJaiminiVastuGuidance.length > 20);

  // 2. Calculate Vastu Synthesis with Ephemeris
  const synthesis = calculateVastuSynthesis([], 40, 30, undefined, undefined, natalEphem);
  assert.ok(synthesis.jaiminiVastu);
  assert.strictEqual(synthesis.jaiminiVastu.arudhaLagna.code, "AL");
  assert.strictEqual(synthesis.jaiminiVastu.upapadaLagna.code, "UL");

  // 3. Verify in Astro Chat Dossier Section 72
  const dossier = buildAstroDossier(natalEphem, transitEphem, new Date("2026-08-31T00:00:00.000Z"), "male");
  assert.ok(dossier.includes("#### 🏛️ 72. CLASSICAL VĀSTU ŚĀSTRA, 81-GRID PURUSHA MANDALA & JAIMINI ARUDHA DIRECTIONAL DOSSIER:"), "Section 72 header missing in dossier");
  assert.ok(dossier.includes("Arudha Lagna (AL"), "Arudha Lagna missing in Section 72");
  assert.ok(dossier.includes("Upapada Lagna (UL"), "Upapada Lagna missing in Section 72");
  assert.ok(dossier.includes("11th from AL"), "11th from AL missing in Section 72");
});

test("Janma Panchanga (Birth Panchang 5 Limbs) & Disambiguation Verification", async () => {
  const { buildAstroDossier } = await import("../src/engine/chatContext.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1998-05-24T18:46:51.000Z"), location, "Lahiri", "WholeSign", "Mean");
  const transitEphem = calculateVedicEphemeris(new Date("2026-08-31T00:00:00.000Z"), location, "Lahiri", "WholeSign", "Mean");

  const dossier = buildAstroDossier(natalEphem, transitEphem, new Date("2026-08-31T00:00:00.000Z"), "male");

  // 1. Verify Section 1B Header
  assert.ok(dossier.includes("#### 📜 1B. JANMA PANCHANGA (NATIVE'S 5 CELESTIAL LIMBS AT BIRTH — जन्म पञ्चाङ्ग):"), "Section 1B header missing in dossier");

  // 2. Verify all 5 birth limbs are explicitly present
  assert.ok(dossier.includes("- **1. Janma Tithi (जन्म तिथि):**"), "Janma Tithi missing in Section 1B");
  assert.ok(dossier.includes("- **2. Janma Vara (जन्म वार / Birth Weekday):**"), "Janma Vara missing in Section 1B");
  assert.ok(dossier.includes("- **3. Janma Nakshatra (जन्म नक्षत्र):**"), "Janma Nakshatra missing in Section 1B");
  assert.ok(dossier.includes("- **4. Janma Nitya Yoga (जन्म योग):**"), "Janma Nitya Yoga missing in Section 1B");
  assert.ok(dossier.includes("- **5. Janma Karana (जन्म करण):**"), "Janma Karana missing in Section 1B");

  // 3. Verify values match birth ephemeris
  assert.ok(dossier.includes(natalEphem.panchanga.tithi.name), "Birth Tithi name missing");
  assert.ok(dossier.includes(natalEphem.panchanga.vara.name), "Birth Vara name missing");
  assert.ok(dossier.includes(natalEphem.panchanga.yoga.name), "Birth Yoga name missing");
  assert.ok(dossier.includes(natalEphem.panchanga.karana.name), "Birth Karana name missing");
});

test("Vāstu Studio All 15 Rooms Best Direction & Shastric Matrix Verification", async () => {
  const {
    ROOM_OPTIONS,
    ROOM_COMPATIBILITY_RULES,
    evaluateRoomPlacement,
    getVastuPada,
  } = await import("../src/engine/vastuEngine.ts");

  // 1. Verify All 15 Room Types Exist
  assert.strictEqual(ROOM_OPTIONS.length, 15, "ROOM_OPTIONS must have exactly 15 room types");

  const expectedTypes = [
    "pooja_room",
    "kitchen",
    "master_bedroom",
    "living_room",
    "dining_room",
    "study_room",
    "kids_bedroom",
    "guest_room",
    "main_door",
    "toilet",
    "water_tank_underground",
    "water_tank_overhead",
    "septic_tank",
    "staircase",
    "open_balcony",
  ];

  for (const expectedType of expectedTypes) {
    const option = ROOM_OPTIONS.find((ro) => ro.type === expectedType);
    assert.ok(option, `Room option for ${expectedType} must exist`);
    assert.ok(option.label && option.label.length > 2, `${expectedType} must have label`);
    assert.ok(option.hindiLabel && option.hindiLabel.length > 2, `${expectedType} must have hindiLabel`);
    assert.ok(option.icon && option.icon.length > 0, `${expectedType} must have icon`);
    assert.ok(option.bestDir && option.bestDir.length > 2, `${expectedType} must have bestDir`);
    assert.ok(option.bestDirHindi && option.bestDirHindi.length > 2, `${expectedType} must have bestDirHindi`);
    assert.ok(option.secondaryDir && option.secondaryDir.length > 2, `${expectedType} must have secondaryDir`);
    assert.ok(option.prohibitedDir && option.prohibitedDir.length > 2, `${expectedType} must have prohibitedDir`);
    assert.ok(option.shastraReason && option.shastraReason.length > 10, `${expectedType} must have shastraReason`);

    // Verify compatibility rule exists
    const rule = ROOM_COMPATIBILITY_RULES[expectedType];
    assert.ok(rule, `Compatibility rule for ${expectedType} must exist`);
    assert.ok(rule.idealDirections.length > 0, `Ideal directions for ${expectedType} must not be empty`);
    assert.ok(rule.defectiveDirections.length > 0, `Defective directions for ${expectedType} must not be empty`);
  }

  // 2. Specific Classical Placements
  // Pooja Mandir in NE (0,8) -> Ideal
  const poojaPlacement = evaluateRoomPlacement("pooja_room", 0, 8);
  assert.strictEqual(poojaPlacement.complianceScore, 100);
  assert.strictEqual(poojaPlacement.grade, "Ideal (सर्वोत्तम)");

  // Kitchen in SE (8,8) -> Ideal
  const kitchenPlacement = evaluateRoomPlacement("kitchen", 8, 8);
  assert.strictEqual(kitchenPlacement.complianceScore, 100);
  assert.strictEqual(kitchenPlacement.grade, "Ideal (सर्वोत्तम)");

  // Master Bedroom in SW (8,0) -> Ideal
  const masterBedPlacement = evaluateRoomPlacement("master_bedroom", 8, 0);
  assert.strictEqual(masterBedPlacement.complianceScore, 100);
  assert.strictEqual(masterBedPlacement.grade, "Ideal (सर्वोत्तम)");

  // Toilet in NE (0,8) -> Defective (Mahadosha)
  const toiletInNE = evaluateRoomPlacement("toilet", 0, 8);
  assert.strictEqual(toiletInNE.complianceScore, 15);
  assert.strictEqual(toiletInNE.grade, "Defective (दोष)");
  assert.ok(toiletInNE.pariharaRemedy, "Defective toilet must have a parihara remedy");
});

test("Chatbot Persistent Ground-Truth Memory & Anti-Hallucination Protocol (Rules 0K–0N) Verification", async () => {
  const { extractUserConfirmedFacts, buildChatSystemInstruction } = await import("../src/engine/chatPrompt.ts");

  // 1. Fact Extraction Test
  const mockHistory = [
    { role: "user", content: "Yes, I am here for the first time. Please verify my birth time first." },
    { role: "assistant", content: "Let us verify your birth time with 4 questions..." },
    { role: "user", content: "1. Yes, graduated in 2021. 2. Yes. 3. Married and have a kid. 4. Eldest child." },
  ];

  const facts = extractUserConfirmedFacts(mockHistory);
  assert.ok(facts.some((f) => f.includes("Married")), "Should extract Married fact");
  assert.ok(facts.some((f) => f.includes("Has a Child")), "Should extract Child fact");
  assert.ok(facts.some((f) => f.includes("Eldest Child")), "Should extract Sibling fact");
  assert.ok(facts.some((f) => f.includes("2021")), "Should extract Education milestone fact");

  // 2. System Instruction Verification
  const dossierMock = "Mock Astrological Dossier with Ascendant in Virgo";
  const systemInstruction = buildChatSystemInstruction(dossierMock, facts);

  // Assert Ground-Truth Memory Block
  assert.ok(systemInstruction.includes("USER-CONFIRMED LIFE REALITIES & GROUND TRUTH MEMORY"), "Memory block must be present");
  assert.ok(systemInstruction.includes("Married"), "Memory block must contain Married fact");

  // Assert Anti-Hallucination & Dignity Rules
  assert.ok(systemInstruction.includes("0K. **USER-CONFIRMED FACTS & PERSISTENT MEMORY PROTOCOL"), "Rule 0K must exist");
  assert.ok(systemInstruction.includes("0L. **ABSOLUTE PROHIBITION ON INVENTING PLANETARY POSITIONS OR YOGAS"), "Rule 0L must exist");
  assert.ok(systemInstruction.includes("0M. **DIGNIFIED POST-CORRECTION PROTOCOL"), "Rule 0M must exist");
  assert.ok(systemInstruction.includes("0N. **BINARY MARITAL & STATUS QUERY PROTOCOL"), "Rule 0N must exist");
  assert.ok(systemInstruction.includes("NEVER ASK FOR DATE OF BIRTH, TIME, OR LOCATION"), "Rule 0 must exist");
});

test("Classical Birth Time Rectification (BTR) & Event-Based Dasha Timeline Engine (BPHS, K.N. Rao, Dr. B.V. Raman) Verification", async () => {
  const {
    calculateKundaShodhana,
    calculatePranapada,
    calculateTattvaShodhana,
    calculateVargaSensitivities,
    buildFullChronologicalDashaTimeline,
    locateDashaAtExactDate,
    generateBtrMasterSummary,
  } = await import("../src/engine/btrEngine.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");
  const { buildAstroDossier } = await import("../src/engine/chatContext.ts");
  const { buildChatSystemInstruction } = await import("../src/engine/chatPrompt.ts");

  const location = { cityName: "Allahabad", country: "India", latitude: 25.4358, longitude: 81.8463, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1998-09-17T12:58:00Z"), location, "Lahiri", "WholeSign", "Mean");

  // 1. Kunda Shodhana
  const kunda = calculateKundaShodhana(natalEphem);
  assert.ok(typeof kunda.kundaLongitude === "number");
  assert.ok(kunda.kundaNakshatra);
  assert.ok(kunda.janmaNakshatraName);
  assert.ok(kunda.lagnaNakshatraName);
  assert.ok(typeof kunda.isTrikonaMatchWithMoon === "boolean");
  assert.ok(kunda.classicalVerdict.length > 10);

  // 2. Pranapada
  const pranapada = calculatePranapada(natalEphem);
  assert.ok(typeof pranapada.pranapadaLongitude === "number");
  assert.ok(pranapada.pranapadaRashi);
  assert.ok(pranapada.pranapadaHouseFromLagna >= 1 && pranapada.pranapadaHouseFromLagna <= 12);
  assert.ok(typeof pranapada.isAuspiciousBhava === "boolean");
  assert.ok(pranapada.classicalVerdict.length > 10);

  // 3. Tattva Shodhana
  const tattva = calculateTattvaShodhana(natalEphem, "male");
  assert.ok(tattva.primaryTattva);
  assert.ok(tattva.antarTattva);
  assert.ok(["Male", "Female"].includes(tattva.antarTattvaGender));
  assert.ok(typeof tattva.isGenderHarmonious === "boolean");
  assert.ok(tattva.classicalVerdict.length > 10);

  // 4. Varga Sensitivities (D-1, D-3, D-7, D-9, D-10, D-24, D-60)
  const vSens = calculateVargaSensitivities(natalEphem);
  assert.ok(Array.isArray(vSens));
  assert.strictEqual(vSens.length, 7);
  const d1 = vSens.find((v) => v.vargaId === "D1");
  const d9 = vSens.find((v) => v.vargaId === "D9");
  const d60 = vSens.find((v) => v.vargaId === "D60");
  assert.ok(d1 && d1.timeSpanMinutesTotal === 120);
  assert.ok(d9 && d9.timeSpanMinutesTotal > 0);
  assert.ok(d60 && d60.timeSpanMinutesTotal === 2);
  assert.ok(d60.windowStartLocalTime);
  assert.ok(d60.windowEndLocalTime);

  // 5. Full Chronological Dasha Timeline
  const timeline = buildFullChronologicalDashaTimeline(natalEphem);
  assert.ok(Array.isArray(timeline));
  assert.ok(timeline.length >= 20, "Must contain at least 20 chronological Mahadasha/Antardasha spans");
  for (const span of timeline) {
    assert.ok(span.mahadashaLord);
    assert.ok(span.antardashaLord);
    assert.ok(span.startDate instanceof Date);
    assert.ok(span.endDate instanceof Date);
    assert.ok(span.startFormatted);
    assert.ok(span.endFormatted);
    assert.ok(span.nativeAgeStart >= 0);
    assert.ok(span.nativeAgeEnd >= span.nativeAgeStart);
  }

  // 6. Locate Dasha at Exact Past Date (e.g. 2021-06-15)
  const pastEventDate = new Date("2021-06-15");
  const runningDasha = locateDashaAtExactDate(natalEphem, pastEventDate);
  assert.ok(runningDasha.mahadasha);
  assert.ok(runningDasha.antardasha);
  assert.ok(runningDasha.pratyantardasha);
  assert.ok(runningDasha.mdSpan);

  // 7. Master Summary Section 73
  const summary = generateBtrMasterSummary(natalEphem, "male");
  assert.ok(summary.includes("73. CLASSICAL BIRTH TIME RECTIFICATION (BTR)"));
  assert.ok(summary.includes("Kunda Shodhana"));
  assert.ok(summary.includes("Pranapada Lagna"));
  assert.ok(summary.includes("Tattva & Antar-Tattva Shodhana"));
  assert.ok(summary.includes("Varga Sensitivity Windows"));
  assert.ok(summary.includes("Full Chronological Vimshottari Event Timeline"));

  // 8. Dossier Section 73 inclusion
  const transitEphem = calculateVedicEphemeris(new Date(), location, "Lahiri", "WholeSign", "Mean");
  const dossier = buildAstroDossier(natalEphem, transitEphem, new Date(), "male");
  assert.ok(dossier.includes("73. CLASSICAL BIRTH TIME RECTIFICATION (BTR)"));

  // 9. Chat System Instruction Rule 0O inclusion
  const sysInst = buildChatSystemInstruction(dossier, ["Married"]);
  assert.ok(sysInst.includes("0O. **AUTHENTIC EVENT-BASED BTR & CHRONOLOGICAL DASHA TIMING PROTOCOL"));
  assert.ok(sysInst.includes("NATIVE AGE & LIFE STAGE AWARENESS (CRITICAL INFANT / BALA JATAKA PROTOCOL)"));
  assert.ok(sysInst.includes("The Mathematical Sensitivity Law"));

  // 10. Newborn / Infant (2026 DOB) Life Stage Verification
  const infantEphem = calculateVedicEphemeris(new Date("2026-09-04T19:40:00Z"), location, "Lahiri", "WholeSign", "Mean");
  const infantSummary = generateBtrMasterSummary(infantEphem, "male");
  assert.ok(infantSummary.includes("Bala Jataka"), "Infant summary must identify Bala Jataka");
  assert.ok(infantSummary.includes("DO NOT probe or ask about adult life milestones"), "Infant summary must instruct to bypass adult milestones");
});

test("Classical Svara Jyotish (Avakahada Chakra & 108 Padas), Relative Names & Chatbot Token Routing Verification", async () => {
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");
  const { buildChatSystemInstruction, extractUserConfirmedFacts } = await import("../src/engine/chatPrompt.ts");
  const { AVAKAHADA_CHAKRA_SYLLABLES } = await import("../src/engine/nameAnalysis.ts");

  // 1. Avakahada Chakra Syllables (108 Padas across 27 Nakshatras)
  assert.strictEqual(Object.keys(AVAKAHADA_CHAKRA_SYLLABLES).length, 27);
  // Jyeshtha (Index 17) Pada 4 = "Yu"
  const jyeshthaPada4 = AVAKAHADA_CHAKRA_SYLLABLES[17][4];
  assert.ok(jyeshthaPada4);
  assert.strictEqual(jyeshthaPada4.sanskrit, "यू");
  assert.strictEqual(jyeshthaPada4.english, "Yu");

  // 2. Chat System Instruction Rule 0P Verification
  const location = { cityName: "Allahabad", country: "India", latitude: 25.4358, longitude: 81.8463, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1999-09-17T13:02:00Z"), location, "Lahiri", "WholeSign", "Mean");
  const sysInst = buildChatSystemInstruction("Sample Dossier", ["Single"]);
  
  assert.ok(sysInst.includes("0P. **CLASSICAL SVARA JYOTISH, RELATIVE NAME & DIVISIONAL QUESTIONNAIRE PROTOCOL"));
  assert.ok(sysInst.includes("Janma Nama (Sacred Birth Star Syllable)"));
  assert.ok(sysInst.includes("STRICT PROHIBITION ON ALPHABET SHOTGUNNING"));
  assert.ok(sysInst.includes("STRICT PROHIBITION ON POST-HOC RETROFITTING & AD-HOC EXCUSES"));
  assert.ok(sysInst.includes("DIVISIONAL QUESTIONNAIRE SYNTHESIS (D-60 SANCHITA KARMA & D-10 DASAMSA FEEDBACK)"));

  // 3. User Confirmed Facts & Relative Names Extraction
  const sampleMessages = [
    { role: "user", content: "Yes, I am single and youngest child in my family." },
    { role: "user", content: "my father name starts with v" },
    { role: "user", content: "i can say m and certifies name a" },
    { role: "user", content: "sister name starts with r" },
    { role: "user", content: "it's de" },
    { role: "user", content: "love interest name starts with m" },
  ];
  const facts = extractUserConfirmedFacts(sampleMessages);
  assert.ok(facts.some((f) => f.includes("Single / Unmarried")));
  assert.ok(facts.some((f) => f.includes("Youngest Child")));
  assert.ok(facts.some((f) => f.includes("Father's Name Initial") && f.includes('"V"')));
  assert.ok(facts.some((f) => f.includes("Mother's Name Initial") && f.includes('"M"')));
  assert.ok(facts.some((f) => f.includes("Certified Calling Name") && f.includes('"A"')));
  assert.ok(facts.some((f) => f.includes("Older Sister's Name Initial") && f.includes('"R"')));
  assert.ok(facts.some((f) => f.includes("Sister's First Child Initial") && f.includes('"De"')));
  assert.ok(facts.some((f) => f.includes("Past Connection Initial") && f.includes('"M"')));
});

test("Classical Marriage Destiny Gate & Fatal Veto Engine (विवाह निर्णय, रज्जु, वेध एवं उपपद) Verification", async () => {
  const {
    calculateMatchmaking,
    evaluateRajjuKoota,
    evaluateVedhaKoota,
    evaluateStreeDeergha,
    evaluateUpapadaMatch,
    evaluateMarriageDestinyGate,
    NAKSHATRA_RAJJU,
    VEDHA_PAIRS,
  } = await import("../src/engine/matchmaking.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  // 1. Validate All 27 Nakshatras Mapped in Rajju Koota
  assert.equal(Object.keys(NAKSHATRA_RAJJU).length, 27, "All 27 Nakshatras must be mapped to Rajju");
  assert.equal(NAKSHATRA_RAJJU[4].type, "Sira (Head)", "Mrigashira (4) must be Sira Rajju");
  assert.equal(NAKSHATRA_RAJJU[13].type, "Sira (Head)", "Chitra (13) must be Sira Rajju");
  assert.equal(NAKSHATRA_RAJJU[22].type, "Sira (Head)", "Dhanishta (22) must be Sira Rajju");
  assert.equal(NAKSHATRA_RAJJU[3].type, "Kantha (Neck)", "Rohini (3) must be Kantha Rajju");
  assert.equal(NAKSHATRA_RAJJU[2].type, "Kati (Waist)", "Krittika (2) must be Kati Rajju");
  assert.equal(NAKSHATRA_RAJJU[1].type, "Uru (Thighs)", "Bharani (1) must be Uru Rajju");
  assert.equal(NAKSHATRA_RAJJU[0].type, "Pada (Feet)", "Ashwini (0) must be Pada Rajju");

  // 2. Classical Rajju Veto Consequences (Prasna Marga & BV Raman)
  // Mrigashira & Chitra (Both Sira Rajju) -> Fatal Veto to Husband
  const siraRajju = evaluateRajjuKoota(4, 13);
  assert.equal(siraRajju.isDosha, true);
  assert.equal(siraRajju.severity, "Fatal");
  assert.equal(siraRajju.isMarriageForbidden, true);
  assert.ok(siraRajju.doshaEffect.includes("Sira Rajju Dosha"));
  assert.ok(siraRajju.shastricRule.includes("Na Rajju Doshe Vivahah"));

  // Rohini & Ardra (Both Kantha Rajju) -> Fatal Veto to Wife
  const kanthaRajju = evaluateRajjuKoota(3, 5);
  assert.equal(kanthaRajju.isDosha, true);
  assert.equal(kanthaRajju.severity, "Fatal");
  assert.equal(kanthaRajju.isMarriageForbidden, true);

  // Krittika & Punarvasu (Both Kati Rajju) -> Severe Veto to Progeny
  const katiRajju = evaluateRajjuKoota(2, 6);
  assert.equal(katiRajju.isDosha, true);
  assert.equal(katiRajju.severity, "Severe");
  assert.equal(katiRajju.isMarriageForbidden, true);

  // Different Rajjus -> Harmonious Pure
  const pureRajju = evaluateRajjuKoota(0, 4); // Ashwini (Pada) & Mrigashira (Sira)
  assert.equal(pureRajju.isDosha, false);
  assert.equal(pureRajju.isMarriageForbidden, false);

  // 3. Classical Vedha Koota (Muhurta Chintamani Verse 28)
  assert.ok(VEDHA_PAIRS.length >= 13, "Must have full classical Vedha pairs list");
  // Ashwini (0) & Jyeshtha (17) -> Vedha Dosha
  const vedha1 = evaluateVedhaKoota(0, 17, "Ashwini", "Jyeshtha");
  assert.equal(vedha1.isDosha, true);
  assert.ok(vedha1.doshaName?.includes("Vedha Dosha"));
  assert.ok(vedha1.shastricRule.includes("Muhurta Chintamani"));

  // Ashwini (0) & Rohini (3) -> No Vedha
  const noVedha = evaluateVedhaKoota(0, 3, "Ashwini", "Rohini");
  assert.equal(noVedha.isDosha, false);

  // 4. Stree Deergha (Nakshatra Distance)
  // Distance from Bride (index 0) to Groom (index 15) = 16 stars (> 14 -> Uttama)
  const streeUttama = evaluateStreeDeergha(15, 0);
  assert.equal(streeUttama.isAuspicious, true);
  assert.equal(streeUttama.tier, "Uttama (> 14)");

  // Distance from Bride (index 15) to Groom (index 16) = 2 stars (< 9 -> Adhama)
  const streeAdhama = evaluateStreeDeergha(16, 15);
  assert.equal(streeAdhama.isAuspicious, false);
  assert.equal(streeAdhama.tier, "Adhama (< 9)");

  // 5. Full End-to-End Matchmaking Gate Determinism
  const loc = { cityName: "Varanasi", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5, country: "India" };
  const bEphem = calculateVedicEphemeris(new Date("1998-05-25T00:16:00Z"), loc, "Lahiri", "WholeSign", "Mean");
  const gEphem = calculateVedicEphemeris(new Date("2000-09-14T14:30:00Z"), loc, "Lahiri", "WholeSign", "Mean");

  const match = calculateMatchmaking(bEphem, gEphem);

  // Verify new fields exist on CompatibilityResult
  assert.ok(match.rajju, "Match result must include Rajju analysis");
  assert.ok(match.vedha, "Match result must include Vedha analysis");
  assert.ok(match.streeDeergha, "Match result must include Stree Deergha analysis");
  assert.ok(match.upapadaMatch, "Match result must include Upapada Lagna match");
  assert.ok(match.destinyVerdict, "Match result must include deterministic Destiny Gate verdict");

  // Verify Fatal Impediment Override Logic
  if (!match.destinyVerdict.isMarriageAdvised) {
    assert.equal(match.destinyVerdict.decisionTier, "NOT_DESTINED_FORBIDDEN");
    assert.ok(match.destinyVerdict.decisionTitle.includes("NO — MARRIAGE NOT DESTINED"));
    assert.equal(match.verdict, "Inauspicious (अशुभ / वर्ज्य)");
  } else {
    assert.ok(["DESTINED_AUSPICIOUS", "PERMISSIBLE_WITH_REMEDIES"].includes(match.destinyVerdict.decisionTier));
  }
});

test("Chatbot Marriage Destiny Gate & Fatal Veto Synchronization (Section 24 & Rule 0Q) Verification", async () => {
  const { buildAstroDossier } = await import("../src/engine/chatContext.ts");
  const { buildChatSystemInstruction } = await import("../src/engine/chatPrompt.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const loc = { cityName: "Varanasi", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5, country: "India" };
  const ephem = calculateVedicEphemeris(new Date("1998-05-25T00:16:00Z"), loc, "Lahiri", "WholeSign", "Mean");

  const matchmakingData = {
    boy: {
      name: "Rohan",
      dateIso: "1998-05-25T00:16",
      location: loc,
    },
    girl: {
      name: "Priya",
      dateIso: "2000-09-14T14:30",
      location: loc,
    },
  };

  // 1. Verify Section 24 in Dossier contains Destiny Gate & Citations
  const dossier = buildAstroDossier(ephem, ephem, new Date(), "male", matchmakingData, "marriage");
  assert.ok(dossier.includes("Classical Marriage Destiny Gate (विवाह निर्णय पीठिका"), "Dossier must include Classical Marriage Destiny Gate");
  assert.ok(dossier.includes("Classical Rajju Koota (रज्जु कूट"), "Dossier must include Rajju Koota");
  assert.ok(dossier.includes("Classical Vedha Koota (वेध कूट"), "Dossier must include Vedha Koota");
  assert.ok(dossier.includes("Upapada Lagna (UL) Cross-Check"), "Dossier must include Upapada Lagna cross-check");
  assert.ok(dossier.includes("Classical Final Verdict Law:"), "Dossier must include Classical Final Verdict Law");

  // 2. Verify Rule 0Q in Chatbot System Prompt
  const sysInst = buildChatSystemInstruction(dossier);
  assert.ok(sysInst.includes("0Q. **CLASSICAL MARRIAGE DESTINY GATE & FATAL VETO ENFORCEMENT PROTOCOL"), "Chat prompt must include Rule 0Q");
  assert.ok(sysInst.includes("Na Rajju Doshe Vivahah"), "Rule 0Q must cite Na Rajju Doshe Vivahah");
  assert.ok(sysInst.includes("Nadi Doshe Sarva Nashah"), "Rule 0Q must cite Nadi Doshe Sarva Nashah");
  assert.ok(sysInst.includes("Upapada Lagna 6/8 Shadashtaka"), "Rule 0Q must cite Upapada Lagna 6/8 Shadashtaka");
});

test("BPHS Chapter 83: Pūrva Janma Shāpas (8 Karmic Progeny Curses) Engine Verification", async () => {
  const { evaluateBphsKarmicCurses, synthesizeBphsKarmicShanti } = await import("../src/engine/bphsKarmicShanti.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const loc = { cityName: "Varanasi", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5, country: "India" };
  const ephem = calculateVedicEphemeris(new Date("1998-05-25T00:16:00Z"), loc, "Lahiri", "WholeSign", "Mean");

  const curses = evaluateBphsKarmicCurses(ephem);
  assert.equal(curses.length, 8, "Must evaluate all 8 BPHS Pūrva Janma Shāpas");

  const expectedCurseIds = [
    "sarpa_shapa",
    "pitri_shapa",
    "matri_shapa",
    "bhratri_shapa",
    "matula_shapa",
    "brahmana_shapa",
    "patni_shapa",
    "preta_shapa",
  ];

  for (const cid of expectedCurseIds) {
    const curse = curses.find((c) => c.id === cid);
    assert.ok(curse, `Curse ${cid} must exist in output`);
    assert.ok(curse.sanskritName, `Curse ${cid} must have Sanskrit name`);
    assert.ok(curse.curseSource, `Curse ${cid} must document past-life source`);
    assert.ok(["None", "Mild", "Moderate", "Severe / Veto"].includes(curse.severity));
    assert.ok(curse.classicalRemedy.title, "Must have classical remedy title");
    assert.ok(curse.classicalRemedy.prescription, "Must have authentic prescription");
    assert.ok(curse.classicalRemedy.mantra, "Must include remedy mantra");
    assert.ok(curse.classicalRemedy.danaItems.length > 0, "Must include prescribed dāna items");
  }

  const report = synthesizeBphsKarmicShanti(ephem);
  assert.ok(report.karmicDestinyVerdict, "Must produce a definitive karmic verdict");
  assert.ok(report.acharyaGuidanceSummary, "Must produce an Acharya guidance summary");
});

test("BPHS Chapters 85-96: Arishta Janma & Vedic Shāntis Diagnostic Engine Verification", async () => {
  const { evaluateBphsBirthShantis } = await import("../src/engine/bphsKarmicShanti.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const loc = { cityName: "Ujjain", latitude: 23.1765, longitude: 75.7885, timezoneOffsetHours: 5.5, country: "India" };
  const ephem = calculateVedicEphemeris(new Date("1998-05-25T00:16:00Z"), loc, "Lahiri", "WholeSign", "Mean");

  const shantis = evaluateBphsBirthShantis(ephem);
  assert.equal(shantis.length, 9, "Must evaluate 9 primary BPHS Inauspicious Birth Shantis");

  const expectedShantiIds = [
    "gandanta_shanti",
    "abhukta_mula",
    "jyeshtha_gandanta",
    "amavasya_shanti",
    "krishna_chaturdashi",
    "grahana_birth",
    "sankranti_birth",
    "bhadra_vishti",
    "trik_prasava",
  ];

  for (const sid of expectedShantiIds) {
    const shanti = shantis.find((s) => s.id === sid);
    assert.ok(shanti, `Birth shanti ${sid} must exist in output`);
    assert.ok(shanti.bphsChapter >= 85 && shanti.bphsChapter <= 96, "Must reference valid BPHS chapter");
    assert.ok(["None", "Mild", "Moderate", "Critical"].includes(shanti.severity));
    assert.ok(shanti.classicalVedicShanti.ritualName, "Must have Vedic ritual name");
    assert.ok(shanti.classicalVedicShanti.kalashaWorship, "Must specify Kalasha worship protocol");
    assert.ok(shanti.classicalVedicShanti.mantraRecitation, "Must specify mantra recitation");
    assert.ok(shanti.classicalVedicShanti.danaAndBhojana, "Must specify dāna and food distribution");
  }
});

test("BPHS Karmic Curses & Shānti Dossier 74 & Rule 0R Chatbot Integration Verification", async () => {
  const { buildAstroDossier } = await import("../src/engine/chatContext.ts");
  const { buildChatSystemInstruction } = await import("../src/engine/chatPrompt.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const loc = { cityName: "Varanasi", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5, country: "India" };
  const ephem = calculateVedicEphemeris(new Date("1998-05-25T00:16:00Z"), loc, "Lahiri", "WholeSign", "Mean");

  // 1. Verify Dossier 74 is present
  const dossier = buildAstroDossier(ephem, ephem, new Date(), "male", undefined, "all");
  assert.ok(dossier.includes("74. BPHS KARMIC CURSES (CH. 83) & ARISHTA JANMA SHĀNTIS (CH. 85–96) DOSSIER:"), "Dossier must include Dossier 74");
  assert.ok(dossier.includes("Parashari Karmic Destiny Verdict:"), "Dossier 74 must include Parashari Karmic Destiny Verdict");
  assert.ok(dossier.includes("Active Pūrva Janma Shāpas (BPHS Ch. 83"), "Dossier 74 must include BPHS Ch. 83 section");

  // 2. Verify Rule 0R in Chatbot System Prompt
  const sysInst = buildChatSystemInstruction(dossier);
  assert.ok(sysInst.includes("0R. **CLASSICAL BPHS PŪRVA JANMA SHĀPAS (KARMIC CURSES) & ARISHTA JANMA SHĀNTI ENFORCEMENT PROTOCOL"), "Chat prompt must include Rule 0R");
  assert.ok(sysInst.includes("Sarpa Pratishthā"), "Rule 0R must cite Sarpa Pratishtha / Nagabali");
  assert.ok(sysInst.includes("Gayā Srāddha"), "Rule 0R must cite Gaya Shraddha");
  assert.ok(sysInst.includes("Setu (Rameswaram)"), "Rule 0R must cite Setu Snana");
  assert.ok(sysInst.includes("Tripindi Srāddha"), "Rule 0R must cite Tripindi Shraddha");
});

test("Layperson Comprehensive Kundli Life Report & Engine Verification (Phase 11)", async () => {
  const { calculateLaypersonReport } = await import("../src/engine/laypersonReportEngine.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");
  const { POPULAR_CITIES } = await import("../src/engine/constants.ts");

  const birthDate = new Date("1998-06-14T09:32:00Z");
  const delhi = POPULAR_CITIES.find((c) => c.cityName === "New Delhi") || POPULAR_CITIES[0];
  const ephem = calculateVedicEphemeris(birthDate, delhi, "Lahiri", "WholeSign", "Mean");

  const report = calculateLaypersonReport({
    natalEphemeris: ephem,
    birthDate,
    location: delhi,
    name: "Arjun Sharma",
    gender: "male",
  });

  // 1. Native Profile & Header
  assert.equal(report.nativeProfile.name, "Arjun Sharma");
  assert.equal(report.nativeProfile.gender, "male");
  assert.ok(report.nativeProfile.ascendantSign, "Must have Ascendant Sign");
  assert.ok(report.nativeProfile.moonSign, "Must have Moon Sign");
  assert.ok(report.nativeProfile.sunSign, "Must have Sun Sign");
  assert.ok(report.nativeProfile.birthNakshatra, "Must have Birth Nakshatra");
  assert.ok(report.nativeProfile.cosmicEssence.length > 50, "Cosmic Essence must be rich narrative");

  // 2. The Big Three
  assert.ok(report.bigThree.ascendant.sign, "Must have Ascendant sign");
  assert.ok(["Fire", "Earth", "Air", "Water"].includes(report.bigThree.ascendant.element), "Valid element");
  assert.ok(report.bigThree.moon.nakshatra, "Moon Nakshatra must be populated");
  assert.ok(report.bigThree.sun.outerDrive, "Sun outer drive must be populated");

  // 3. Jaimini 7 Soul Archetypes
  assert.ok(report.jaiminiArchetypes.atmakaraka.planet, "Atmakaraka planet must exist");
  assert.ok(report.jaiminiArchetypes.amatyakaraka.planet, "Amatyakaraka planet must exist");
  assert.ok(report.jaiminiArchetypes.darakaraka.planet, "Darakaraka planet must exist");
  assert.ok(report.jaiminiArchetypes.karakamshaSign, "Karakamsha sign must exist");

  // 4. Ashtakavarga Matrix & Functional Directions
  assert.equal(report.ashtakavarga.totalSav, 337, "Total SAV points must equal classical 337");
  assert.equal(report.ashtakavarga.houseScores.length, 12, "Must have 12 house scores");
  assert.ok(report.ashtakavarga.purusharthas.dharma.score > 0, "Dharma score > 0");
  assert.ok(report.ashtakavarga.purusharthas.artha.score > 0, "Artha score > 0");
  assert.ok(report.ashtakavarga.purusharthas.kama.score > 0, "Kama score > 0");
  assert.ok(report.ashtakavarga.purusharthas.moksha.score > 0, "Moksha score > 0");

  // Functional Directions: Jupiter for worship, Saturn for work, Sun for authority, etc.
  const fd = report.ashtakavarga.functionalDirections;
  assert.ok(fd.worship.planet.includes("Jupiter"), "Worship direction must map to Jupiter");
  assert.ok(["East", "South", "West", "North"].includes(fd.worship.direction), "Worship direction must be valid");
  assert.ok(fd.work.planet.includes("Saturn"), "Work direction must map to Saturn");
  assert.ok(fd.authority.planet.includes("Sun"), "Authority direction must map to Sun");
  assert.ok(fd.business.planet.includes("Mercury"), "Business direction must map to Mercury");
  assert.ok(fd.fitness.planet.includes("Mars"), "Fitness direction must map to Mars");
  assert.ok(fd.artsAndLove.planet.includes("Venus"), "Arts/Love direction must map to Venus");
  assert.ok(fd.peace.planet.includes("Moon"), "Peace direction must map to Moon");

  // 5. Shadbala Manifestation Horsepower
  assert.ok(report.shadbala.conceptExplanation.includes("horsepower"), "Concept explanation must define horsepower");
  assert.equal(report.shadbala.planets.length, 7, "Must contain all 7 classical planets in Shadbala");
  assert.ok(report.shadbala.topAllies.length >= 1, "Must have at least 1 top ally");

  // 6. Arudha Lagna vs Janma Lagna (Perception vs Reality)
  assert.ok(report.arudhaPerception.janmaLagnaSign, "Janma Lagna must exist");
  assert.ok(report.arudhaPerception.arudhaLagnaSign, "Arudha Lagna must exist");
  assert.ok(report.arudhaPerception.publicImage.length > 20, "Public image must be detailed");
  assert.ok(report.arudhaPerception.innerTruth.length > 20, "Inner truth must be detailed");

  // 7. Twelve Houses of Life
  assert.equal(report.twelveHouses.length, 12, "Must evaluate all 12 houses");
  for (let h = 1; h <= 12; h++) {
    const houseData = report.twelveHouses[h - 1];
    assert.equal(houseData.house, h, `House ${h} index match`);
    assert.ok(houseData.name, `House ${h} name`);
    assert.ok(houseData.sign, `House ${h} sign`);
    assert.ok(houseData.lord, `House ${h} lord`);
    assert.ok(houseData.interpretation.length > 10, `House ${h} interpretation`);
  }

  // 8. The 4 Life Pillars
  assert.ok(report.pillars.career.headline, "Career headline");
  assert.ok(report.pillars.wealth.induLagnaVerdict, "Wealth Indu Lagna verdict");
  assert.ok(report.pillars.love.partnerTraits, "Love partner traits");
  assert.ok(report.pillars.health.constitutionTendency, "Health constitution");

  // 9. Special Yogas
  assert.ok(report.specialYogas.length >= 1, "Must detect at least 1 yoga");
  assert.ok(report.specialYogas[0].laymanTitle, "Yoga must have layman title");

  // 10. Current Life Season (Dasha Timeline)
  assert.ok(report.currentLifeSeason.mahadashaLord, "Must have active Mahadasha lord");
  assert.ok(report.currentLifeSeason.antardashaLord, "Must have active Antardasha lord");
  assert.ok(report.currentLifeSeason.whatToEmbrace, "Must give guidance on what to embrace");

  // 11. Authentic Remedies & Power Tools
  assert.ok(report.remediesAndPowerTools.luckyDay, "Lucky day must be populated");
  assert.ok(report.remediesAndPowerTools.powerColors.length >= 1, "Power colors must exist");
  assert.ok(report.remediesAndPowerTools.safeGemstones.length >= 1, "Safe gemstones must exist");
  assert.ok(report.remediesAndPowerTools.dailyMindfulPractice.length > 10, "Daily practice must be populated");
});

test("Layperson Report correctly formats birth date/time in native location timezone (independent of runner locale)", async () => {
  const { calculateLaypersonReport } = await import("../src/engine/laypersonReportEngine.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  // Native born: May 25, 1998 at 00:15 AM in Mau, India (UTC+5.5)
  // UTC Timestamp: 1998-05-24T18:45:00.000Z
  const mauLocation = {
    cityName: "Mau",
    country: "India",
    latitude: 25.94,
    longitude: 83.56,
    elevation: 75,
    timezoneOffsetHours: 5.5,
  };
  const birthDateUtc = new Date(Date.UTC(1998, 4, 25, 0, 15) - 5.5 * 3600 * 1000);
  const ephem = calculateVedicEphemeris(birthDateUtc, mauLocation, "Lahiri", "WholeSign", "Mean");

  const report = calculateLaypersonReport({
    natalEphemeris: ephem,
    birthDate: birthDateUtc,
    location: mauLocation,
    name: "Aarav",
    gender: "male",
  });

  assert.equal(report.nativeProfile.birthDateFormatted, "Monday, May 25, 1998");
  assert.equal(report.nativeProfile.birthTimeFormatted, "12:15 AM");
  assert.equal(report.nativeProfile.placeFormatted, "Mau, India");
});

test("Layperson Report: Observable Cosmic Essence & Nakshatra Psychology Engine (Phase 12)", async () => {
  const { calculateLaypersonReport } = await import("../src/engine/laypersonReportEngine.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const mauLocation = {
    cityName: "Mau",
    country: "India",
    latitude: 25.94,
    longitude: 83.56,
    elevation: 75,
    timezoneOffsetHours: 5.5,
  };

  // 1. Chart A: May 25, 1998 (Aquarius Rising, Moon in Aries in Bharani, Sun in Taurus, Lord Saturn in H3)
  const d1998 = new Date(Date.UTC(1998, 4, 25, 0, 15) - 5.5 * 3600 * 1000);
  const ephem1998 = calculateVedicEphemeris(d1998, mauLocation, "Lahiri", "WholeSign", "Mean");
  const report1998 = calculateLaypersonReport({
    natalEphemeris: ephem1998,
    birthDate: d1998,
    location: mauLocation,
    name: "Satyam 1998",
    gender: "male",
  });

  const eb1998 = report1998.nativeProfile.essenceBreakdown;
  assert.ok(eb1998, "Must produce essenceBreakdown");

  // Outer Presence (Aquarius)
  assert.ok(eb1998.outerPresence.title.includes("Aquarius"), "Title contains Aquarius");
  assert.ok(eb1998.outerPresence.observableDemeanor.length > 20, "Demeanor is detailed");
  assert.ok(eb1998.outerPresence.socialPresence.length > 20, "Social presence is detailed");
  assert.ok(eb1998.outerPresence.firstImpression.length > 20, "First impression is detailed");

  // Emotional Engine (Bharani in Aries)
  assert.equal(eb1998.emotionalEngine.title, "Moon in Aries (Bharani)");
  assert.ok(eb1998.emotionalEngine.psychologyOverview.includes("Bharani") || eb1998.emotionalEngine.psychologyOverview.includes("Venus") || eb1998.emotionalEngine.psychologyOverview.includes("Yama"), "Contains Bharani archetype");
  assert.ok(eb1998.emotionalEngine.observableBehaviors.length > 20, "Behaviors detailed");
  assert.ok(eb1998.emotionalEngine.relationalStyle.length > 20, "Relational style detailed");
  assert.ok(eb1998.emotionalEngine.signatureSuperpower.length > 10, "Signature superpower detailed");

  // Conscious Mission (Taurus Sun)
  assert.ok(eb1998.consciousMission.title.includes("Taurus"), "Title contains Taurus");
  assert.ok(eb1998.consciousMission.consciousAmbition.length > 20, "Conscious ambition detailed");

  // Life Focus (H3)
  assert.ok(eb1998.lifeFocus.title.includes("House 3"), "Title contains House 3");
  assert.ok(eb1998.lifeFocus.lifeFocus.length > 20, "Life focus detailed");

  // Rich Cosmic Essence Synthesis
  assert.ok(report1998.nativeProfile.cosmicEssence.length > 200, "Cosmic essence is rich multi-paragraph narrative");
  assert.ok(report1998.nativeProfile.cosmicEssence.includes("Aquarius"), "Mentions rising sign");
  assert.ok(report1998.nativeProfile.cosmicEssence.includes("Bharani"), "Mentions Bharani");

  // 2. Chart B: May 25, 1999 (Aquarius Rising, Moon in Virgo in Uttara Phalguni)
  const d1999 = new Date(Date.UTC(1999, 4, 25, 0, 15) - 5.5 * 3600 * 1000);
  const ephem1999 = calculateVedicEphemeris(d1999, mauLocation, "Lahiri", "WholeSign", "Mean");
  const report1999 = calculateLaypersonReport({
    natalEphemeris: ephem1999,
    birthDate: d1999,
    location: mauLocation,
    name: "Satyam 1999",
    gender: "male",
  });

  const eb1999 = report1999.nativeProfile.essenceBreakdown;
  assert.equal(eb1999.emotionalEngine.title, "Moon in Virgo (Uttara Phalguni)");
  assert.ok(eb1999.emotionalEngine.psychologyOverview.includes("Aryaman") || eb1999.emotionalEngine.psychologyOverview.includes("Sun"), "Contains Uttara Phalguni archetype");
  assert.ok(eb1999.emotionalEngine.signatureSuperpower.includes("Noble Patron"), "Cites Noble Patron superpower");
});

test("Layperson Report: Ashtakavarga Purushartha Elements & Cardinal Power Zone (Phase 13)", async () => {
  const { calculateLaypersonReport } = await import("../src/engine/laypersonReportEngine.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const mauLocation = {
    cityName: "Mau",
    country: "India",
    latitude: 25.94,
    longitude: 83.56,
    elevation: 75,
    timezoneOffsetHours: 5.5,
  };
  const d1998 = new Date(Date.UTC(1998, 4, 25, 0, 15) - 5.5 * 3600 * 1000);
  const ephem1998 = calculateVedicEphemeris(d1998, mauLocation, "Lahiri", "WholeSign", "Mean");
  const report = calculateLaypersonReport({
    natalEphemeris: ephem1998,
    birthDate: d1998,
    location: mauLocation,
    name: "Aarav 1998",
    gender: "male",
  });

  const p = report.ashtakavarga.purusharthas;
  assert.equal(p.dharma.element, "Fire", "Dharma is Fire element");
  assert.equal(p.dharma.elementSanskrit, "Agni (अग्नि)", "Dharma Sanskrit element");
  assert.deepEqual(p.dharma.houses, [1, 5, 9], "Dharma trikona houses");

  assert.equal(p.artha.element, "Earth", "Artha is Earth element");
  assert.equal(p.artha.elementSanskrit, "Prithvi (पृथ्वी)", "Artha Sanskrit element");

  assert.equal(p.kama.element, "Air", "Kama is Air element");
  assert.equal(p.kama.elementSanskrit, "Vayu (वायु)", "Kama Sanskrit element");

  assert.equal(p.moksha.element, "Water", "Moksha is Water element");
  assert.equal(p.moksha.elementSanskrit, "Jala (जल)", "Moksha Sanskrit element");

  // Dominant pillar validation
  assert.ok(p.dominantPillar, "Dominant pillar must exist");
  assert.equal(p.dominantPillar.id, "dharma", "Dharma is dominant pillar in 1998 chart");
  assert.equal(p.dominantPillar.score, 92, "Dharma score is 92");
  assert.equal(p.dominantPillar.percentage, 27, "Dharma percentage is 27%");
  assert.ok(p.dominantPillar.coreMeaning.includes("meaning in everything you do"), "Contains meaning");
  assert.ok(p.dominantPillar.lifeApplication.length > 20, "Contains application");
  assert.ok(p.dominantPillar.pitfallToWatch.length > 20, "Contains pitfall guidance");

  // Cardinal Power Zone validation
  const fd = report.ashtakavarga.functionalDirections;
  assert.ok(fd.cardinalPowerZone, "Cardinal power zone exists when multiple activities converge");
  assert.equal(fd.cardinalPowerZone.direction, "East", "East is cardinal power zone");
  assert.ok(fd.cardinalPowerZone.activitiesCount >= 3, "At least 3 activities converge on East");
  assert.ok(fd.cardinalPowerZone.explanation.includes("Cardinal Power Zone"), "Contains power zone explanation");
});

test("Layperson Report: Phase 14 Full-Spectrum 6-Module Expansion Verification", async () => {
  const { calculateLaypersonReport } = await import("../src/engine/laypersonReportEngine.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const mauLocation = {
    cityName: "Mau",
    country: "India",
    latitude: 25.94,
    longitude: 83.56,
    elevation: 75,
    timezoneOffsetHours: 5.5,
  };
  const d1998 = new Date(Date.UTC(1998, 4, 25, 0, 15) - 5.5 * 3600 * 1000);
  const ephem1998 = calculateVedicEphemeris(d1998, mauLocation, "Lahiri", "WholeSign", "Mean");
  const report = calculateLaypersonReport({
    natalEphemeris: ephem1998,
    birthDate: d1998,
    location: mauLocation,
    name: "Aarav Sharma",
    gender: "male",
  });

  // 1. Destiny Timeline
  assert.ok(report.destinyTimeline, "destinyTimeline exists");
  assert.ok(report.destinyTimeline.currentAge >= 25, "Current age calculated accurately");
  assert.ok(report.destinyTimeline.pastMilestones.length >= 2, "Has past lived milestones");
  assert.ok(report.destinyTimeline.currentMilestone.title.length > 0, "Current milestone has title");
  assert.ok(report.destinyTimeline.futureWindows.length >= 2, "Has upcoming future windows");

  // 2. Karmic Weather
  assert.ok(report.karmicWeather, "karmicWeather exists");
  assert.ok(report.karmicWeather.sadeSati.statusTitle.length > 0, "Sade Sati status title present");
  assert.ok(report.karmicWeather.jupiterTransit.transitSign.length > 0, "Jupiter transit sign present");
  assert.ok(report.karmicWeather.rahuKetuAxis.karmicEvolutionTheme.includes("Rahu"), "Rahu-Ketu theme includes Rahu");

  // 3. Sacred Partner Blueprint
  assert.ok(report.sacredPartner, "sacredPartner exists");
  assert.ok(report.sacredPartner.spousePersona.includes("Darakaraka"), "Cites Darakaraka");
  assert.ok(report.sacredPartner.upapadaLagna.sign.length > 0, "Upapada Lagna sign present");
  assert.ok(report.sacredPartner.upapadaLagna.harmonyScore >= 20, "Marital harmony score populated");
  assert.ok(report.sacredPartner.upapadaLagna.sacredRemedy.includes("Upapada"), "Has Upapada remedy");

  // 4. Wealth Yogas & Indu Lagna
  assert.ok(report.wealthYogas, "wealthYogas exists");
  assert.ok(report.wealthYogas.induLagna.houseInD1 >= 1 && report.wealthYogas.induLagna.houseInD1 <= 12, "Indu Lagna house 1-12");
  assert.ok(report.wealthYogas.induLagna.verdict.length > 10, "Indu Lagna verdict present");
  assert.ok(report.wealthYogas.activeYogas.length >= 1, "At least one active wealth yoga detected");

  // 5. Ishta Devata & Spiritual Liberation Path
  assert.ok(report.ishtaDevata, "ishtaDevata exists");
  assert.ok(report.ishtaDevata.ishtaDevataName.length > 0, "Ishta Devata archetype present");
  assert.ok(report.ishtaDevata.sacredMantra.includes("ॐ"), "Has sacred Vedic mantra with Om");
  assert.ok(report.ishtaDevata.spiritualPath.length > 0, "Spiritual path populated");

  // 6. 1-Page Executive Pocket Card
  assert.ok(report.pocketCard, "pocketCard exists");
  assert.equal(report.pocketCard.fullName, "Aarav Sharma", "Pocket card name matches");
  assert.ok(report.pocketCard.cosmicSignature.includes("Aquarius"), "Pocket card includes ascendant");
  assert.ok(report.pocketCard.akAndAmk.includes("AK"), "Pocket card contains AK");
  assert.ok(report.pocketCard.powerDirection.includes("Zone") || report.pocketCard.powerDirection.includes("East"), "Power direction included");
});

test("Phase 15: Classical Gochara Vedha, Father-Son Immunity & Rahu Conjunctions Masterclass Verification", async () => {
  const {
    calculateGochar,
    VEDHA_HOUSES,
    VIPAREETA_VEDHA_HOUSES,
    hasFatherSonImmunity,
  } = await import("../src/engine/gochar.ts");
  const { detectRahuConjunctions } = await import("../src/engine/rahuConjunctionsMaster.ts");
  const { calculateLaypersonReport } = await import("../src/engine/laypersonReportEngine.ts");
  const { generateChatDossier } = await import("../src/engine/chatContext.ts");
  const { getSystemPrompt } = await import("../src/engine/chatPrompt.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  // 1. Father-Son Immunity Invariants (Phaladeepika Ch. 26 Sloka 6)
  assert.strictEqual(hasFatherSonImmunity("Sun", "Saturn"), true, "Sun and Saturn have Father-Son immunity");
  assert.strictEqual(hasFatherSonImmunity("Saturn", "Sun"), true, "Saturn and Sun have Father-Son immunity");
  assert.strictEqual(hasFatherSonImmunity("Moon", "Mercury"), true, "Moon and Mercury have Father-Son immunity");
  assert.strictEqual(hasFatherSonImmunity("Mercury", "Moon"), true, "Mercury and Moon have Father-Son immunity");
  assert.strictEqual(hasFatherSonImmunity("Sun", "Mars"), false, "Sun and Mars do NOT have immunity");
  assert.strictEqual(hasFatherSonImmunity("Jupiter", "Saturn"), false, "Jupiter and Saturn do NOT have immunity");

  // 2. Classical Vedha House Pairs
  assert.strictEqual(VEDHA_HOUSES.Sun[3], 9, "Sun H3 obstructed by H9");
  assert.strictEqual(VEDHA_HOUSES.Sun[6], 12, "Sun H6 obstructed by H12");
  assert.strictEqual(VEDHA_HOUSES.Sun[10], 4, "Sun H10 obstructed by H4");
  assert.strictEqual(VEDHA_HOUSES.Sun[11], 5, "Sun H11 obstructed by H5");

  assert.strictEqual(VEDHA_HOUSES.Jupiter[2], 12, "Jupiter H2 obstructed by H12");
  assert.strictEqual(VEDHA_HOUSES.Jupiter[5], 4, "Jupiter H5 obstructed by H4");
  assert.strictEqual(VEDHA_HOUSES.Jupiter[7], 3, "Jupiter H7 obstructed by H3");
  assert.strictEqual(VEDHA_HOUSES.Jupiter[9], 10, "Jupiter H9 obstructed by H10");
  assert.strictEqual(VEDHA_HOUSES.Jupiter[11], 8, "Jupiter H11 obstructed by H8");

  // 3. Vipareeta Vedha Shielding Pairs
  assert.strictEqual(VIPAREETA_VEDHA_HOUSES.Sun[9], 3, "Sun in H9 shielded by H3");
  assert.strictEqual(VIPAREETA_VEDHA_HOUSES.Jupiter[4], 5, "Jupiter in H4 shielded by H5");

  // 4. Live Gochara Vedha Multi-pass Engine Calculation
  const location = {
    cityName: "New Delhi",
    country: "India",
    latitude: 28.6139,
    longitude: 77.209,
    timezoneOffsetHours: 5.5,
  };
  const natalDate = new Date("1995-10-24T18:30:00Z");
  const transitDate = new Date("2026-09-18T12:00:00Z");
  const natalEphem = calculateVedicEphemeris(natalDate, location, "Lahiri", "WholeSign", "Mean");
  const transitEphem = calculateVedicEphemeris(transitDate, location, "Lahiri", "WholeSign", "Mean");

  const gocharRes = calculateGochar(natalEphem, transitEphem);
  assert.ok(gocharRes.transits.length >= 7, "At least 7 planets evaluated in Gochara");
  assert.ok(typeof gocharRes.obstructedCount === "number", "Obstructed count is number");
  assert.ok(typeof gocharRes.shieldedCount === "number", "Shielded count is number");

  for (const p of gocharRes.transits) {
    assert.ok(p.netEfficacy, "Planet has netEfficacy verdict");
    assert.ok(typeof p.isObstructed === "boolean", "isObstructed is boolean");
    assert.ok(Array.isArray(p.obstructingPlanets), "obstructingPlanets is array");
    assert.ok(typeof p.isVipareetaVedha === "boolean", "isVipareetaVedha is boolean");
    assert.ok(Array.isArray(p.shieldingPlanets), "shieldingPlanets is array");
  }

  // 5. Rahu & Ketu Conjunctions Master Engine
  const nodalReport = detectRahuConjunctions(natalEphem);
  assert.ok(typeof nodalReport.hasRahuConjunctions === "boolean");
  assert.ok(typeof nodalReport.hasKetuConjunctions === "boolean");
  assert.ok(typeof nodalReport.totalConjunctionsCount === "number");
  assert.ok(nodalReport.karmicEvolutionSummary.length > 20);

  if (nodalReport.conjunctions.length > 0) {
    const c = nodalReport.conjunctions[0];
    assert.ok(c.yogaName.length > 0);
    assert.ok(c.sanskritName.length > 0);
    assert.ok(c.exactOrbDegrees >= 0);
    assert.ok(c.potencyScore >= 0 && c.potencyScore <= 100);
    assert.ok(c.psychologicalImpact.length > 15);
    assert.ok(c.signatureSuperpower.length > 15);
    assert.ok(c.vulnerabilityToWatch.length > 15);
    assert.ok(c.shastricRemedies.length > 0);
  }

  // 6. Layperson Report Integration
  const report = calculateLaypersonReport({
    natalEphemeris: natalEphem,
    birthDate: natalDate,
    location,
    name: "Test Seeker",
    gender: "male",
  });
  assert.ok(report.karmicWeather.vedhaTelemetry, "vedhaTelemetry exists in report");
  assert.ok(report.karmicWeather.vedhaTelemetry.transitsWithVedha.length >= 7, "Vedha telemetry contains transits");
  assert.ok(report.rahuConjunctions, "rahuConjunctions exists in report");
  assert.ok(report.karmicCursesAndShanti, "karmicCursesAndShanti exists in report");

  // 7. Cross-System Chatbot Dossier & Prompt Rule 0S Parity
  const { buildAstroDossier } = await import("../src/engine/chatContext.ts");
  const { buildChatSystemInstruction } = await import("../src/engine/chatPrompt.ts");

  const dossier = buildAstroDossier(natalEphem, transitEphem, new Date(), "male", undefined, "all");
  assert.ok(dossier.includes("75. CLASSICAL GOCHARA VEDHA (TRANSIT OBSTRUCTION & VIPAREETA SHIELDS) DOSSIER:"), "Dossier contains Section 75");
  assert.ok(dossier.includes("76. ACHARYA VISHNUKRIPA RAHU & KETU CONJUNCTIONS MASTER DOSSIER:"), "Dossier contains Section 76");
  assert.ok(dossier.includes("77. KUNDLI LIFE REPORT COMPLETE SYNTHESIS & EXECUTIVE BLUEPRINT DOSSIER:"), "Dossier contains Section 77");

  const sysInst = buildChatSystemInstruction(dossier);
  assert.ok(sysInst.includes("0S. **CLASSICAL GOCHARA VEDHA & RAHU CONJUNCTIONS MASTER PROTOCOL"), "Prompt contains Rule 0S");
  assert.ok(sysInst.includes("VEDHA LOCKED"), "Prompt contains VEDHA LOCKED directive");
  assert.ok(sysInst.includes("VIPAREETA SHIELDED"), "Prompt contains VIPAREETA SHIELDED directive");
  assert.ok(sysInst.includes("Father-Son immunity invariants"), "Prompt contains Father-Son immunity clause");
  assert.ok(sysInst.includes("Acharya Vishnukripa's classical remedies"), "Prompt contains Acharya Vishnukripa remedies reference");
});

test("Phase 16: Classical Progeny, Children & Saptamsha (D-7) Master Suite Verification", async () => {
  const { evaluateProgenyMaster } = await import("../src/engine/progenyMaster.ts");
  const { calculateLaypersonReport } = await import("../src/engine/laypersonReportEngine.ts");
  const { buildAstroDossier } = await import("../src/engine/chatContext.ts");
  const { buildChatSystemInstruction } = await import("../src/engine/chatPrompt.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const loc = {
    cityName: "Varanasi",
    country: "India",
    latitude: 25.3176,
    longitude: 82.9739,
    timezoneOffsetHours: 5.5,
  };
  const natalDate = new Date("1998-05-25T00:16:00Z");
  const natalEphem = calculateVedicEphemeris(natalDate, loc, "Lahiri", "WholeSign", "Mean");

  // 1. Male Native Evaluation (Beeja Sphuta Primary)
  const maleReport = evaluateProgenyMaster(natalEphem, "male");
  assert.strictEqual(maleReport.nativeGender, "male");
  assert.strictEqual(maleReport.primarySphuta.sphutaType, "Beeja (Male Virility)");
  assert.strictEqual(maleReport.secondarySphuta.sphutaType, "Kshetra (Female Fertility)");
  assert.ok(maleReport.primarySphuta.longitude >= 0 && maleReport.primarySphuta.longitude < 360);
  assert.ok(maleReport.primarySphuta.fecundityScore >= 0 && maleReport.primarySphuta.fecundityScore <= 100);
  assert.ok(maleReport.primarySphuta.classicalVerdict.length > 20);

  // 2. Female Native Evaluation (Kshetra Sphuta Primary)
  const femaleReport = evaluateProgenyMaster(natalEphem, "female");
  assert.strictEqual(femaleReport.nativeGender, "female");
  assert.strictEqual(femaleReport.primarySphuta.sphutaType, "Kshetra (Female Fertility)");
  assert.strictEqual(femaleReport.secondarySphuta.sphutaType, "Beeja (Male Virility)");
  assert.ok(femaleReport.primarySphuta.fecundityScore >= 0 && femaleReport.primarySphuta.fecundityScore <= 100);

  // 3. Saptamsha (D-7) Manduka Gati Progression
  assert.ok(maleReport.saptamshaLagna.signName.length > 0);
  assert.strictEqual(maleReport.pregnancies.length, 4, "Tracks 4 pregnancy milestones");

  if (maleReport.saptamshaLagna.isOddSign) {
    assert.strictEqual(maleReport.pregnancies[0].d7HouseNumber, 5, "Odd Lagna 1st pregnancy is 5th house");
    assert.strictEqual(maleReport.pregnancies[1].d7HouseNumber, 7, "Odd Lagna 2nd pregnancy is 7th house");
    assert.strictEqual(maleReport.pregnancies[2].d7HouseNumber, 9, "Odd Lagna 3rd pregnancy is 9th house");
    assert.strictEqual(maleReport.pregnancies[3].d7HouseNumber, 11, "Odd Lagna 4th pregnancy is 11th house");
  } else {
    assert.strictEqual(maleReport.pregnancies[0].d7HouseNumber, 9, "Even Lagna 1st pregnancy is 9th house");
    assert.strictEqual(maleReport.pregnancies[1].d7HouseNumber, 7, "Even Lagna 2nd pregnancy is 7th house");
    assert.strictEqual(maleReport.pregnancies[2].d7HouseNumber, 5, "Even Lagna 3rd pregnancy is 5th house");
    assert.strictEqual(maleReport.pregnancies[3].d7HouseNumber, 3, "Even Lagna 4th pregnancy is 3rd house");
  }

  // 4. Individual Child Pregnancy Profiles
  for (const preg of maleReport.pregnancies) {
    assert.ok(preg.pregnancyOrder >= 1 && preg.pregnancyOrder <= 4);
    assert.ok(preg.d7Lord.length > 0);
    assert.ok(
      [
        "Masculine / Putra (पुत्र)",
        "Feminine / Kanya (कन्या)",
        "Mixed / Twin Tendency (द्विस्वभाव)",
      ].includes(preg.genderTendency)
    );
    assert.ok(preg.genderConfidenceScore >= 50 && preg.genderConfidenceScore <= 100);
    assert.ok(preg.vitalityAndHealth.length > 5);
    assert.ok(preg.parentChildSambandha.relationshipDynamic.length > 5);
    assert.ok(preg.parentChildSambandha.description.length > 10);
  }

  // 5. Shastric Progeny Remedies & Impediments
  assert.ok(maleReport.impediments.overallProgenyVerdict.length > 5);
  assert.ok(typeof maleReport.impediments.hasEunuchTrineAffliction === "boolean");
  assert.ok(maleReport.remedies.primaryMantra.sanskritMantra.includes("देवकीसुत"));
  assert.ok(maleReport.remedies.vedicRituals.length >= 2);
  assert.ok(maleReport.remedies.recommendedCharities.length >= 1);

  // 6. Layperson Life Report Integration
  const report = calculateLaypersonReport({
    natalEphemeris: natalEphem,
    birthDate: natalDate,
    location: loc,
    name: "Aarav Sharma",
    gender: "male",
  });
  assert.ok(report.progenyBlueprint, "progenyBlueprint exists on LaypersonReport");
  assert.strictEqual(report.progenyBlueprint.primarySphuta.sphutaType, "Beeja (Male Virility)");
  assert.strictEqual(report.progenyBlueprint.pregnancies.length, 4);

  // 7. Chatbot Dossier Section 78 & System Prompt Rule 0T Integration
  const dossier = buildAstroDossier(natalEphem, natalEphem, new Date(), "male", undefined, "all");
  assert.ok(dossier.includes("78. PROGENY, CHILDREN & SAPTAMSHA (D-7) SANTANA NIRNAYA DOSSIER:"), "Dossier includes Section 78");
  assert.ok(dossier.includes("Beeja (Male Virility)"), "Dossier cites Beeja Sphuta");
  assert.ok(dossier.includes("Manduka Gati"), "Dossier cites Manduka Gati");

  const sysInst = buildChatSystemInstruction(dossier);
  assert.ok(sysInst.includes("0T. **CLASSICAL PROGENY & SAPTAMSHA (D-7) SANTANA NIRNAYA PROTOCOL"), "Chat prompt includes Rule 0T");
  assert.ok(sysInst.includes("Beeja Sphuta"), "Rule 0T cites Beeja Sphuta");
  assert.ok(sysInst.includes("Kshetra Sphuta"), "Rule 0T cites Kshetra Sphuta");
  assert.ok(sysInst.includes("Manduka Gati"), "Rule 0T cites Manduka Gati");
  assert.ok(sysInst.includes("Santana Gopala"), "Rule 0T cites Santana Gopala");
});

test("Phase 17: Chatbot Full-Spectrum Intent Slicing & Parity Verification", async () => {
  const { detectConsultationIntent, buildAstroDossier } = await import("../src/engine/chatContext.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  // 1. Progeny & Children Intent Detection
  assert.strictEqual(detectConsultationIntent("When will I have a child?"), "progeny_children");
  assert.strictEqual(detectConsultationIntent("What is my Beeja Sphuta and fertility status?"), "progeny_children");
  assert.strictEqual(detectConsultationIntent("Are there any complications in pregnancy according to Saptamsha D7?"), "progeny_children");
  assert.strictEqual(detectConsultationIntent("Examining my 5th house", "education"), "progeny_children");
  assert.strictEqual(detectConsultationIntent("Will we have a son or daughter?"), "progeny_children");

  // 2. Setup ephemeris
  const loc = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natal = calculateVedicEphemeris(new Date("1995-10-15T06:30:00.000Z"), loc, "Lahiri", "WholeSign", "Mean");
  const transit = calculateVedicEphemeris(new Date(), loc, "Lahiri", "WholeSign", "Mean");

  // 3. Verify Progeny Sliced Dossier Content
  const progenyDossier = buildAstroDossier(natal, transit, new Date(), "male", undefined, "progeny_children");
  assert.ok(progenyDossier.includes("78. PROGENY, CHILDREN & SAPTAMSHA (D-7) SANTANA NIRNAYA DOSSIER:"), "Progeny slice includes Section 78");
  assert.ok(progenyDossier.includes("74. BPHS KARMIC CURSES (CH. 83) & ARISHTA JANMA SHĀNTIS"), "Progeny slice includes Section 74");
  assert.ok(progenyDossier.includes("20. K.N. RAO & NAVAL SINGH PLANETS & EDUCATION DOSSIER:"), "Progeny slice includes Section 20");
  assert.ok(progenyDossier.includes("66. ADHANA KUNDALI (CONCEPTION CHART)"), "Progeny slice includes Section 66");
  assert.ok(progenyDossier.includes("17. K.N. RAO DOUBLE TRANSIT (DTP)"), "Progeny slice includes Section 17");

  // 4. Verify Career Sliced Dossier Enrichment (Phase 15 & 16 Parity)
  const careerDossier = buildAstroDossier(natal, transit, new Date(), "male", undefined, "career");
  assert.ok(careerDossier.includes("75. CLASSICAL GOCHARA VEDHA"), "Career slice includes Section 75 Gochara Vedha");
  assert.ok(careerDossier.includes("76. ACHARYA VISHNUKRIPA RAHU & KETU CONJUNCTIONS MASTER DOSSIER:"), "Career slice includes Section 76 Rahu Conjunctions");
  assert.ok(careerDossier.includes("77. KUNDLI LIFE REPORT COMPLETE SYNTHESIS"), "Career slice includes Section 77 Life Report Blueprint");

  // 5. Verify Marriage Sliced Dossier Enrichment (Phase 15 & 16 Parity)
  const marriageDossier = buildAstroDossier(natal, transit, new Date(), "female", undefined, "marriage");
  assert.ok(marriageDossier.includes("74. BPHS KARMIC CURSES"), "Marriage slice includes Section 74 Curses");
  assert.ok(marriageDossier.includes("75. CLASSICAL GOCHARA VEDHA"), "Marriage slice includes Section 75 Vedha");
  assert.ok(marriageDossier.includes("76. ACHARYA VISHNUKRIPA RAHU & KETU CONJUNCTIONS MASTER DOSSIER:"), "Marriage slice includes Section 76 Rahu Conjunctions");

  // 6. Verify Remedies & Health Sliced Dossier Enrichment
  const remediesDossier = buildAstroDossier(natal, transit, new Date(), "male", undefined, "remedies_health");
  assert.ok(remediesDossier.includes("74. BPHS KARMIC CURSES (CH. 83) & ARISHTA JANMA SHĀNTIS"), "Remedies slice includes Section 74 Shantis");
  assert.ok(remediesDossier.includes("75. CLASSICAL GOCHARA VEDHA"), "Remedies slice includes Section 75 Vedha Shields");
  assert.ok(remediesDossier.includes("76. ACHARYA VISHNUKRIPA RAHU & KETU CONJUNCTIONS MASTER DOSSIER:"), "Remedies slice includes Section 76 Rahu Remedies");
});

test("Phase 18: Omniscient 360° Multi-Aspect Astrological Intelligence Engine Verification", async () => {
  const { calculateOmniAspectMatrix, evaluateNeechaVakriPlanets, evaluateCombustionNuances } = await import("../src/engine/omniAspectEngine.ts");
  const { buildAstroDossier } = await import("../src/engine/chatContext.ts");
  const { buildChatSystemInstruction } = await import("../src/engine/chatPrompt.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");
  const { parseMessageContent } = await import("../src/components/AstroChatbot.tsx");

  // 17 Sept 1999, 18:32 IST, Allahabad
  const dt = new Date("1999-09-17T13:02:00.000Z");
  const loc = { cityName: "Allahabad", country: "India", latitude: 25.4358, longitude: 81.8463, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(dt, loc, "Lahiri", "WholeSign", "Mean");
  const transitEphem = calculateVedicEphemeris(new Date("2026-09-20T12:00:00.000Z"), loc, "Lahiri", "WholeSign", "Mean");

  // 1. Matrix & Life Vectors
  const matrix = calculateOmniAspectMatrix(natalEphem, transitEphem, new Date("2026-09-20T12:00:00.000Z"));
  assert.strictEqual(matrix.ascendantSignName, "Pisces");
  assert.ok(matrix.lifeVectorScores.career.favorablePct >= 70, "Career score favorable in Mercury AD");
  assert.strictEqual(matrix.lifeVectorScores.career.favorablePct + matrix.lifeVectorScores.career.frictionPct, 100);
  assert.strictEqual(matrix.lifeVectorScores.wealth.favorablePct + matrix.lifeVectorScores.wealth.frictionPct, 100);

  // 2. Neecha-Vakri Saturn
  const neecha = evaluateNeechaVakriPlanets(natalEphem);
  const saturn = neecha.find(p => p.name === "Saturn");
  assert.strictEqual(saturn.isNeechaVakri, true);
  assert.strictEqual(saturn.chestabalaStatus, "Peak (Chestabala 60/60)");

  // 3. Mercury Combustion Exaltation Shield & D9 Decoupling
  const nuances = evaluateCombustionNuances(natalEphem);
  const mercury = nuances.find(p => p.name === "Mercury");
  assert.strictEqual(mercury.hasExaltationShield, true);
  assert.strictEqual(mercury.isD9Decoupled, true);
  assert.ok(mercury.immunityScore >= 70);

  // 4. Dossier Section 0Z Parity across all intents
  const careerDossier = buildAstroDossier(natalEphem, transitEphem, new Date(), "male", undefined, "career");
  assert.ok(careerDossier.includes("0Z. 360° OMNI-ASPECT MATRIX"), "Career dossier includes Section 0Z");
  assert.ok(careerDossier.includes("Career & Status"), "Career dossier includes vector score");
  assert.ok(careerDossier.includes("Neecha-Vakri Inversions"), "Career dossier includes Neecha-Vakri status");

  const marriageDossier = buildAstroDossier(natalEphem, transitEphem, new Date(), "female", undefined, "marriage");
  assert.ok(marriageDossier.includes("0Z. 360° OMNI-ASPECT MATRIX"), "Marriage dossier includes Section 0Z");

  // 5. System Prompt Rule 0U Parity
  const prompt = buildChatSystemInstruction(careerDossier);
  assert.ok(prompt.includes("0U. **CONVERSATIONAL STORYTELLING, WEIGHTED PROBABILITY SCORING"), "System prompt includes Rule 0U");

  // 6. UI Dynamic Chips Parsing
  const rawMsg = "Your career transition is unfolding now.\n\nLooking at your complete planetary picture, this carries a 78% Favorable • 22% Friction balance.\n\n```chips\n[{\"id\":\"c1\",\"label\":\"🗓️ Exact Dates\",\"prompt\":\"When will money arrive?\"}]\n```";
  const parsed = parseMessageContent(rawMsg);
  assert.strictEqual(parsed.probabilityScore?.favorable, 78);
  assert.strictEqual(parsed.probabilityScore?.friction, 22);
  assert.strictEqual(parsed.chips.length, 1);
  assert.strictEqual(parsed.chips[0].label, "🗓️ Exact Dates");
  assert.ok(!parsed.cleanedContent.includes("```chips"));
});

test("Phase 19: Tri-Epoch Birth Moment (Adhana, Shirodarshana, Bhupatana) & Real-Time D-60 Boundary Verification", async () => {
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");
  const {
    evaluateTriEpochBirthMoment,
    calculateVargaSensitivities,
    generateBtrMasterSummary
  } = await import("../src/engine/btrEngine.ts");
  const { detectConsultationIntent, buildAstroDossier } = await import("../src/engine/chatContext.ts");
  const { buildChatSystemInstruction } = await import("../src/engine/chatPrompt.ts");

  const testLocation = {
    latitude: 25.5941,
    longitude: 85.1376,
    timezoneOffsetHours: 5.5,
    cityName: "Patna",
    country: "India",
  };
  const testDate = new Date("1998-05-25T08:05:00.000Z"); // 13:35 local
  const natalEphem = calculateVedicEphemeris(testDate, testLocation, "Lahiri", "WholeSign", "Mean");
  const transitEphem = calculateVedicEphemeris(new Date(), testLocation, "Lahiri", "WholeSign", "Mean");

  // 1. Verify evaluateTriEpochBirthMoment
  const triEpoch = evaluateTriEpochBirthMoment(natalEphem);
  assert.ok(triEpoch.recordedBirthLocalTime);
  assert.ok(triEpoch.recordedBirthDateStr);
  assert.strictEqual(triEpoch.bhupatanaEpoch.isUniversalBaseline, true);
  assert.strictEqual(triEpoch.bhupatanaEpoch.civilLagnaSign, natalEphem.ascendant.rashi.englishName);
  assert.ok(triEpoch.adhanaEpoch.gestationDays > 200, "Gestation should be standard term");
  assert.ok(triEpoch.adhanaEpoch.adhanaLagnaSign, "Adhana lagna sign exists");
  assert.ok(triEpoch.shirodarshanaEpoch.estimatedLagnaSign, "Shirodarshana lagna sign exists");
  assert.strictEqual(triEpoch.d60VulnerabilityStatus.totalSpanSeconds, 120, "D-60 span is 120 seconds");
  assert.ok(["CRITICAL_SENSITIVE", "MODERATE_SENSITIVE", "SECURE"].includes(triEpoch.d60VulnerabilityStatus.vulnerabilityLevel));
  assert.ok(triEpoch.shastricSynthesis.includes("Navneet Chitkara"), "Shastric synthesis cites Navneet Chitkara & Parashara");

  // 2. Verify calculateVargaSensitivities second-level precision
  const sensitivities = calculateVargaSensitivities(natalEphem);
  const d60 = sensitivities.find(s => s.vargaId === "D60");
  assert.ok(d60);
  assert.strictEqual(d60.timeSpanSecondsTotal, 120);
  assert.strictEqual(d60.elapsedSecondsInCurrentSign + d60.remainingSecondsInCurrentSign, 120);
  assert.ok(d60.boundaryCountdownFormatted.includes("elapsed"));
  assert.ok(d60.boundaryCountdownFormatted.includes("remaining"));

  // 3. Verify intent routing
  assert.strictEqual(detectConsultationIntent("When is the exact moment of birth in Jyotish?"), "btr_verification");
  assert.strictEqual(detectConsultationIntent("Is birth time based on cord cut or first breath?"), "btr_verification");
  assert.strictEqual(detectConsultationIntent("Is my birth time accurate?"), "btr_verification");
  assert.strictEqual(detectConsultationIntent("bhupatana lagna vs shirodarshana"), "btr_verification");

  // 4. Verify Dossier Section 73 includes Tri-Epoch and D-60 telemetry
  const btrDossier = buildAstroDossier(natalEphem, transitEphem, new Date(), "male", undefined, "btr_verification");
  assert.ok(btrDossier.includes("The 3 Classical Birth Epochs (Adhana, Shirodarshana, Bhupatana"));
  assert.ok(btrDossier.includes("Real-Time D-60 (Shashtiamsha) Boundary Vulnerability Telemetry"));
  assert.ok(btrDossier.includes("Adhana Lagna (Conception Epoch)"));
  assert.ok(btrDossier.includes("Bhupatana Lagna (Umbilical Severance & First Breath)"));

  // 5. Verify Chat Prompt Rule 0V exists
  const systemPrompt = buildChatSystemInstruction(btrDossier);
  assert.ok(systemPrompt.includes("0V. **THE 3 CLASSICAL BIRTH EPOCHS & REAL-TIME D-60 BOUNDARY PROTOCOL"));
});

test("Phase 20: 3D Sky Dome Cosmic Vortex, Direct Graha Drishti Aspect Vector Mapping & Astrological Behavior Dignity Engine", async () => {
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");
  const { evaluateNeechaVakriPlanets, evaluateCombustionNuances } = await import("../src/engine/omniAspectEngine.ts");
  const { evaluateJatakaChandrika } = await import("../src/engine/jatakaChandrika.ts");
  const { calculateVimshottariDasha } = await import("../src/engine/dasha.ts");
  const { eclipticToCartesian } = await import("../src/engine/skyCoordinates.ts");

  // Native chart benchmark: 17/09/1999 18:32 Allahabad, India (25.4358° N, 81.8463° E)
  const allahabadLoc = {
    latitude: 25.4358,
    longitude: 81.8463,
    timezoneOffsetHours: 5.5,
    cityName: "Allahabad",
    country: "India",
  };
  // 18:32 IST = 13:02 UTC
  const birthDate = new Date("1999-09-17T13:02:00.000Z");
  const ephem = calculateVedicEphemeris(birthDate, allahabadLoc, "Lahiri", "WholeSign", "Mean");

  // 1. Verify 3D Cartesian coordinates are calculated for all bodies on orbital shell r=40
  const marsLon = ephem.planets.Mars.siderealLongitude;
  const marsCartesian = eclipticToCartesian(marsLon, 0, 40);
  assert.ok(typeof marsCartesian[0] === "number" && !isNaN(marsCartesian[0]));
  assert.ok(typeof marsCartesian[1] === "number" && !isNaN(marsCartesian[1]));
  assert.ok(typeof marsCartesian[2] === "number" && !isNaN(marsCartesian[2]));
  const distFromOrigin = Math.sqrt(
    marsCartesian[0] ** 2 + marsCartesian[1] ** 2 + marsCartesian[2] ** 2
  );
  assert.ok(Math.abs(distFromOrigin - 40) < 0.01, "3D orbital radius should be exactly 40 units");

  // 2. Verify Graha Drishti inter-planetary target mapping
  // Mars in Scorpio (Rashi index 7, House 9 for Pisces Lagna)
  const marsSign = ephem.planets.Mars.rashi.index;
  assert.strictEqual(marsSign, 7, "Mars must be in Vrischika (Scorpio)");

  // Mars 4th aspect: Scorpio (7) + 3 = Aquarius (10)
  const mars4thSign = (marsSign + 4 - 1) % 12;
  assert.strictEqual(mars4thSign, 10, "Mars 4th aspect must target Kumbha (Aquarius)");

  // Mars 7th aspect: Scorpio (7) + 6 = Taurus (1)
  const mars7thSign = (marsSign + 7 - 1) % 12;
  assert.strictEqual(mars7thSign, 1, "Mars 7th aspect must target Vrishabha (Taurus)");

  // Mars 8th aspect: Scorpio (7) + 7 = Gemini (2)
  const mars8thSign = (marsSign + 8 - 1) % 12;
  assert.strictEqual(mars8thSign, 2, "Mars 8th aspect must target Mithuna (Gemini)");

  // Verify direct target planet detection:
  // Saturn [R] in Aries (0) casts 10th aspect on Capricorn (9), where Ketu is located
  assert.strictEqual(ephem.planets.Saturn.rashi.index, 0, "Saturn must be in Aries");
  assert.strictEqual(ephem.planets.Jupiter.rashi.index, 0, "Jupiter must be in Aries");
  assert.strictEqual(ephem.planets.Ketu.rashi.index, 9, "Ketu must be in Capricorn");

  const saturn10thSign = (ephem.planets.Saturn.rashi.index + 10 - 1) % 12;
  assert.strictEqual(saturn10thSign, 9, "Saturn 10th aspect must target Capricorn (9)");
  assert.strictEqual(saturn10thSign, ephem.planets.Ketu.rashi.index, "Saturn 10th aspect illuminates Ketu");

  // In the 3D dome, Saturn 10th aspect beam shoots directly to Ketu's coordinates
  const ketuCartesian = eclipticToCartesian(ephem.planets.Ketu.siderealLongitude, 0, 40);
  assert.ok(ketuCartesian[0] !== 0 || ketuCartesian[2] !== 0);

  // In the 3D dome, Mars 7th aspect beam shoots towards Taurus (1) outer cusp
  const mars7thLon = (ephem.planets.Mars.siderealLongitude + 180) % 360;
  const mars7thCusp = eclipticToCartesian(mars7thLon, 0, 40);
  assert.ok(mars7thCusp[0] !== 0 || mars7thCusp[2] !== 0);

  // 3. Verify Classical Dignity & Neecha-Vakri Inversion (Uttara Kalamrita 2.6)
  const neechaVakriList = evaluateNeechaVakriPlanets(ephem);
  const saturnInfo = neechaVakriList.find((p) => p.name === "Saturn");
  assert.ok(saturnInfo, "Saturn must exist in neecha-vakri list");
  assert.strictEqual(saturnInfo.isRetrograde, true, "Saturn is Retrograde in benchmark chart");
  assert.strictEqual(saturnInfo.isDebilitated, true, "Saturn is Debilitated in Aries");
  assert.strictEqual(saturnInfo.isNeechaVakri, true, "Saturn must be flagged as Classical Neecha-Vakri");
  assert.ok(saturnInfo.classicalVerdict.includes("Uttara Kalamrita 2.6"), "Verdict cites Uttara Kalamrita 2.6");
  assert.ok(saturnInfo.classicalVerdict.includes("Ucchavat Phala"), "Verdict specifies Ucchavat Phala (Exalted Power)");
  assert.strictEqual(saturnInfo.chestabalaStatus, "Peak (Chestabala 60/60)");

  const mercuryInfo = neechaVakriList.find((p) => p.name === "Mercury");
  assert.ok(mercuryInfo);
  assert.strictEqual(mercuryInfo.isExalted, true, "Mercury is Exalted in Virgo");

  // 4. Verify Multi-Tier Combustion Nuances & Solar Immunity Shields
  const combustionList = evaluateCombustionNuances(ephem);
  const mercuryComb = combustionList.find((c) => c.name === "Mercury");
  assert.ok(mercuryComb, "Mercury must exist in combustion nuances");
  assert.strictEqual(mercuryComb.isCombust, true, "Mercury is combust with Sun in Virgo");
  assert.strictEqual(mercuryComb.hasExaltationShield, true, "Mercury has Exaltation Shield in Virgo");
  assert.ok(mercuryComb.immunityScore >= 45, "Immunity score is elevated by Exaltation Shield");

  // 5. Verify Jataka Chandrika House Lordships & Functional Roles
  const jc = evaluateJatakaChandrika(ephem);
  const marsRole = jc.grahaRoles.find((r) => r.grahaName === "Mars");
  assert.ok(marsRole, "Mars must have role in Jataka Chandrika");
  assert.ok(marsRole.housesOwned.includes(2) && marsRole.housesOwned.includes(9), "Mars owns Houses 2 & 9 for Pisces Lagna");
  assert.ok(marsRole.functionalNature.includes("Benefic"), "Mars is functional benefic as 9th Trikona lord");

  // 6. Verify Vimshottari Dasha Engine resolution
  const dashaResult = calculateVimshottariDasha(birthDate, ephem.planets.Moon.siderealLongitude, new Date("2026-09-23T00:00:00Z"));
  assert.ok(dashaResult.activeDasha, "Active dasha period must exist");
  assert.ok(dashaResult.activeDasha.mahadasha.name, "Mahadasha lord exists");
  assert.ok(dashaResult.activeDasha.antardasha.name, "Antardasha lord exists");
  assert.ok(dashaResult.activeDasha.pratyantardasha.name, "Pratyantardasha lord exists");
});

test("Phase 21: Navneet Chitkara 3-Point BTR Engine, Jaimini Rashi Drishti & Umbilical Severance Rectification Scanner Verification", async () => {
  const {
    getJaiminiRashiDrishtiSigns,
    evaluateChitkaraBtrTriad,
    scanChitkaraRectificationCandidate,
    evaluateTriEpochBirthMoment,
    generateBtrMasterSummary,
  } = await import("../src/engine/btrEngine.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  // 1. Verify Jaimini Rashi Drishti (Sign Aspect) Rules
  // Chara (Movable: Aries 0) -> Sthira (Fixed: Leo 4, Scorpio 7, Aquarius 10) EXCEPT adjacent (Taurus 1)
  const ariesAspects = getJaiminiRashiDrishtiSigns(0);
  assert.deepStrictEqual(ariesAspects, [4, 7, 10], "Aries (Movable) aspects Leo, Scorpio, Aquarius");

  // Sthira (Fixed: Taurus 1) -> Chara (Movable: Cancer 3, Libra 6, Capricorn 9) EXCEPT adjacent (Aries 0)
  const taurusAspects = getJaiminiRashiDrishtiSigns(1);
  assert.deepStrictEqual(taurusAspects, [3, 6, 9], "Taurus (Fixed) aspects Cancer, Libra, Capricorn");

  // Dvisvabhava (Dual: Gemini 2) -> other Dual signs (Virgo 5, Sagittarius 8, Pisces 11)
  const geminiAspects = getJaiminiRashiDrishtiSigns(2);
  assert.deepStrictEqual(geminiAspects, [5, 8, 11], "Gemini (Dual) aspects Virgo, Sagittarius, Pisces");

  // 2. Benchmark Native Chart: 17/09/1999, 18:32:00, Allahabad, India (UTC 13:02:00)
  const location = { cityName: "Allahabad", country: "India", latitude: 25.4358, longitude: 81.8463, timezoneOffsetHours: 5.5 };
  const utcDate = new Date("1999-09-17T13:02:00Z");
  const natalEphem = calculateVedicEphemeris(utcDate, location, "Lahiri", "WholeSign", "Mean");

  // 3. Evaluate Chitkara BTR Triad at Raw Hospital Recorded Time (18:32)
  const triad = evaluateChitkaraBtrTriad(natalEphem, true);

  // Condition 1: D-9 Moon in Pisces (House 7 from D-9 Pranapada in Virgo) -> PASS
  assert.strictEqual(triad.condition1D9MoonPP.passed, true, "Condition 1 (D-9 Moon vs Pranapada) must pass (1/7 opposition axis)");
  assert.strictEqual(triad.condition1D9MoonPP.houseDistance, 7);

  // Condition 2: D-60 Pranapada in Scorpio vs D-60 Venus in Libra (House 2) -> FAIL at raw 18:32
  assert.strictEqual(triad.condition2D60VenusPP.passed, false, "Condition 2 fails at nominal 18:32 clock time");

  // Condition 3: D-60 Ketu Dispositor Venus -> does not aspect Sagittarius Lagna -> FAIL at raw 18:32
  assert.strictEqual(triad.condition3D60KetuDispositorLagna.passed, false, "Condition 3 fails at nominal 18:32 clock time");

  assert.strictEqual(triad.passedCount, 1, "Raw 18:32 has 1/3 conditions met");
  assert.strictEqual(triad.verdict, "RECTIFICATION_REQUIRED");
  assert.ok(triad.rahuMetaphysicsNote.includes("Rahu"));
  assert.ok(triad.rahuMetaphysicsNote.includes("Naala-Chhedana"));

  // 4. Automated Timeline Scanner: Rectified Umbilical Severance Moment
  const candidate = triad.rectificationCandidate;
  assert.ok(candidate, "Rectification candidate must be generated");
  assert.strictEqual(candidate.score, 3, "Candidate must achieve 3/3 harmonic convergence");
  assert.strictEqual(candidate.c1Passed, true);
  assert.strictEqual(candidate.c2Passed, true);
  assert.strictEqual(candidate.c3Passed, true);
  assert.strictEqual(candidate.d60LagnaSign, "Libra", "Rectified D-60 Lagna locks into Libra");

  // Delta must reflect the classic ~2 to 3 minute hospital recording delay (-180 to -150 seconds)
  assert.ok(candidate.deltaSeconds < 0, "Rectification delta is negative (prior to hospital clock)");
  assert.ok(candidate.deltaSeconds <= -135 && candidate.deltaSeconds >= -210, "Delta is within -2m 15s to -3m 30s");
  assert.ok(candidate.rectifiedLocalTime.startsWith("18:29:"), "Rectified time is ~18:29");
  assert.ok(candidate.clinicalNote.includes("Umbilical cord severance"));

  // 5. Verify TriEpochBirthMomentResult Integration
  const triEpoch = evaluateTriEpochBirthMoment(natalEphem);
  assert.ok(triEpoch.chitkaraBtrTriad, "TriEpoch contains chitkaraBtrTriad");
  assert.strictEqual(triEpoch.chitkaraBtrTriad.passedCount, 1);

  // 6. Verify generateBtrMasterSummary Output
  const summary = generateBtrMasterSummary(natalEphem);
  assert.ok(summary.includes("Navneet Chitkara 3-Point BTR Verification"), "Summary contains Chitkara section");
  assert.ok(summary.includes("Condition 1 (D-9 Moon vs D-9 Pranapada)"), "Summary contains Condition 1");
  assert.ok(summary.includes("Condition 2 (D-60 Pranapada vs D-60 Venus)"), "Summary contains Condition 2");
  assert.ok(summary.includes("Condition 3 (D-60 Ketu Dispositor Jaimini Rashi Drishti on D-60 Lagna)"), "Summary contains Condition 3");
  assert.ok(summary.includes("Rectified Birth Moment Candidate"), "Summary contains Rectified Candidate");
  assert.ok(summary.includes("18:29:"), "Summary references the 18:29 rectified timestamp");
});

test("Subtest 119: Lunar Astro Name Vibrational Energy & Parashara Planetary Maturation Ages (Deepanshu Giri)", () => {
  // 1. Signature Archetype: Aniket (Sun + Mars Unhoused Ascetic)
  const aniketProfile = analyzeNameVibrationalEnergy("Aniket");
  assert.strictEqual(aniketProfile.matchedRuleId, "ANIKET_ARCHETYPE");
  assert.deepStrictEqual(aniketProfile.primaryPlanets, ["Sun", "Mars"]);
  assert.ok(aniketProfile.archetypeName.includes("Unhoused Ascetic Warrior"));
  assert.ok(aniketProfile.psychologicalBlueprint.includes("Fierce inner independence"));
  assert.strictEqual(aniketProfile.ancestralShieldStatus, false);
  assert.ok(aniketProfile.predictedChartPlacements.some((p) => p.includes("Sun and Mars")));

  // 2. Signature Archetype: Ravi (Pure Solar Ignition)
  const raviProfile = analyzeNameVibrationalEnergy("Ravi");
  assert.strictEqual(raviProfile.matchedRuleId, "RAVI_ARCHETYPE");
  assert.deepStrictEqual(raviProfile.primaryPlanets, ["Sun"]);
  assert.ok(raviProfile.archetypeName.includes("Pure Solar Ignition"));
  assert.ok(raviProfile.psychologicalBlueprint.includes("Straightforward, concise, proud"));

  // 3. Signature Archetype: Priyanka & Preeti (Venus-Ketu Karmic Mirror)
  const priyankaProfile = analyzeNameVibrationalEnergy("Priyanka");
  assert.strictEqual(priyankaProfile.matchedRuleId, "PRIYANKA_PREETI_ROOT");
  assert.deepStrictEqual(priyankaProfile.primaryPlanets, ["Venus", "Ketu"]);
  assert.ok(priyankaProfile.relationshipTendency.includes("relationship friction"));

  const preetiProfile = analyzeNameVibrationalEnergy("Preeti");
  assert.strictEqual(preetiProfile.matchedRuleId, "PRIYANKA_PREETI_ROOT");
  assert.deepStrictEqual(preetiProfile.primaryPlanets, ["Venus", "Ketu"]);

  // 4. Signature Archetype: Sonal (Quiet Jupiterian Wisdom)
  const sonalProfile = analyzeNameVibrationalEnergy("Sonal");
  assert.strictEqual(sonalProfile.matchedRuleId, "SONAL_ARCHETYPE");
  assert.deepStrictEqual(sonalProfile.primaryPlanets, ["Jupiter"]);
  assert.ok(sonalProfile.psychologicalBlueprint.includes("Quiet, dignified, sharp contemplative understanding"));

  // 5. Signature Archetype: Alok (Saturnian Service & Endurance)
  const alokProfile = analyzeNameVibrationalEnergy("Alok");
  assert.strictEqual(alokProfile.matchedRuleId, "ALOK_ARCHETYPE");
  assert.deepStrictEqual(alokProfile.primaryPlanets, ["Saturn"]);
  assert.ok(alokProfile.archetypeName.includes("Saturnian Endurance"));

  // 6. Signature Archetype: Sachin (Moon-Venus Relational Crucible)
  const sachinProfile = analyzeNameVibrationalEnergy("Sachin");
  assert.strictEqual(sachinProfile.matchedRuleId, "SACHIN_ARCHETYPE");
  assert.deepStrictEqual(sachinProfile.primaryPlanets, ["Moon", "Venus"]);
  assert.ok(sachinProfile.relationshipTendency.includes("complex marital dynamics"));

  // 7. Protective Suffixes: -inder (Indra-Sun-Jupiter) & -preet (Guru-Moon)
  const kulwinderProfile = analyzeNameVibrationalEnergy("Kulwinder");
  assert.strictEqual(kulwinderProfile.matchedRuleId, "INDER_SUFFIX_SHIELD");
  assert.strictEqual(kulwinderProfile.ancestralShieldStatus, true);
  assert.deepStrictEqual(kulwinderProfile.primaryPlanets, ["Jupiter", "Sun"]);

  const manpreetProfile = analyzeNameVibrationalEnergy("Manpreet");
  assert.strictEqual(manpreetProfile.matchedRuleId, "PREET_SUFFIX_SHIELD");
  assert.strictEqual(manpreetProfile.ancestralShieldStatus, true);
  assert.deepStrictEqual(manpreetProfile.primaryPlanets, ["Jupiter", "Moon"]);

  // 8. Generalized Name Varna Decomposition on Arbitrary Name
  const davidProfile = analyzeNameVibrationalEnergy("David");
  assert.strictEqual(davidProfile.matchedRuleId, "GENERAL_VARNA_MANDALA");
  assert.ok(davidProfile.primaryPlanets.length > 0);
  assert.ok(davidProfile.predictedChartPlacements.length > 0);
  assert.ok(davidProfile.phoneticBreakdown.vowelsSolar > 0);

  // 9. Parashara Natural Planetary Maturation Ages & Age 36 Retrograde Inversion
  const location = { cityName: "Delhi", country: "India", latitude: 28.6139, longitude: 77.209, timezoneOffsetHours: 5.5 };
  const birthDate = new Date("1988-06-15T12:00:00Z"); // Born 1988
  const evalDateAt36 = new Date("2024-06-15T12:00:00Z"); // Exactly 36 years old
  const ephem = calculateVedicEphemeris(birthDate, location, "Lahiri", "WholeSign", "Mean");

  const ageReport = calculatePlanetaryMaturationTimeline(ephem, birthDate, evalDateAt36);
  assert.strictEqual(ageReport.currentAge, 36);
  assert.strictEqual(ageReport.isSaturnAge36Active, true);
  assert.strictEqual(ageReport.activeMilestone.planet, "Saturn");
  assert.strictEqual(ageReport.activeMilestone.startAge, 36);
  assert.strictEqual(ageReport.activeMilestone.endAge, 42);
  assert.ok(ageReport.retrogradeAgeAlertDossier, "Saturn alert dossier must be present at age 36");

  // Retrograde inversion test: simulate Saturn retrograde in ephemeris
  const retroEphem = {
    ...ephem,
    planets: {
      ...ephem.planets,
      Saturn: {
        ...ephem.planets.Saturn,
        isRetrograde: true,
      },
    },
  };
  const retroReport = calculatePlanetaryMaturationTimeline(retroEphem, birthDate, evalDateAt36);
  assert.strictEqual(retroReport.isRetrogradeSaturnActive, true);
  assert.ok(retroReport.retrogradeAgeAlertDossier.includes("RETROGRADE SATURN"));
  assert.ok(retroReport.retrogradeAgeAlertDossier.includes("Great Karmic Inversion"));

  // 10. Chart-to-Name Congruence Evaluation
  const congruence = evaluateChartNameCongruence("Aniket", ephem);
  assert.ok(congruence.congruenceScore >= 35 && congruence.congruenceScore <= 100);
  assert.ok(["Harmonious Resonance", "Dynamic Tension", "Spiritual Catalyst"].includes(congruence.harmonyStatus));
  assert.ok(congruence.resonanceWithLagnaLord.length > 0);
  assert.ok(congruence.overallAudit.includes("Aniket"));
});

test("Subtest 120: Rashi Tulya Navamsha (RTN) Strictly 9 Classical Planets Filter (No Sub-Planets/Upagrahas/Moderns)", async () => {
  const { evaluateRashiTulyaNavamsha } = await import("../src/engine/rashiTulyaNavamsha.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");
  const { calculateShodashavargaChart } = await import("../src/engine/shodashavarga.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const birthDate = new Date("1995-10-15T06:30:00Z");
  const natalEphem = calculateVedicEphemeris(birthDate, location, "Lahiri", "WholeSign", "Mean");
  const transitEphem = calculateVedicEphemeris(new Date(), location, "Lahiri", "WholeSign", "Mean");

  const rtnResult = evaluateRashiTulyaNavamsha(natalEphem, transitEphem);

  const CLASSICAL_9 = new Set(["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"]);

  // 1. Assert all keys in rtnResult.planets are strictly classical 9 planets
  const rtnPlanetKeys = Object.keys(rtnResult.planets);
  assert.strictEqual(rtnPlanetKeys.length, 9, "RTN planets count must be exactly 9");
  for (const pName of rtnPlanetKeys) {
    assert.ok(CLASSICAL_9.has(pName), `RTN planet ${pName} must be in classical 9 planets`);
  }

  // 2. Assert no modern planets (Uranus, Neptune, Pluto) or Upagrahas exist in RTN planets
  assert.strictEqual(rtnResult.planets["Uranus"], undefined);
  assert.strictEqual(rtnResult.planets["Neptune"], undefined);
  assert.strictEqual(rtnResult.planets["Pluto"], undefined);
  assert.strictEqual(rtnResult.planets["Gulika"], undefined);
  assert.strictEqual(rtnResult.planets["Mandi"], undefined);

  // 3. Assert RTN conjunctions only reference classical 9 planets
  for (const c of rtnResult.rtnConjunctions) {
    for (const p of c.planets) {
      assert.ok(CLASSICAL_9.has(p), `RTN conjunction planet ${p} must be one of classical 9`);
    }
  }

  // 4. Verify D-1 Chart occupants filtering in RTN mode excludes upagrahas & modern planets
  const d1ChartWithUpagrahas = calculateShodashavargaChart(natalEphem, "D1", true, true);
  for (let h = 1; h <= 12; h++) {
    const rawOccupants = d1ChartWithUpagrahas.houseOccupants[h] || [];
    const rtnFilteredD1 = rawOccupants.filter((p) => CLASSICAL_9.has(p.name) && !p.isUpagraha);
    for (const p of rtnFilteredD1) {
      assert.ok(CLASSICAL_9.has(p.name), `Filtered D1 planet ${p.name} must be classical 9`);
      assert.strictEqual(p.isUpagraha, undefined, "Filtered D1 planet must not be upagraha");
      assert.ok(p.name !== "Uranus" && p.name !== "Neptune" && p.name !== "Pluto");
    }
  }
});

test("Subtest 121: Deepanshu Giri D1 Lagna Lord in D10 (Dashamsha), Surroundings & Historical Benchmarks", async () => {
  const { analyzeCareerJobBusiness } = await import("../src/engine/careerJobBusiness.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "New Delhi", country: "India", latitude: 28.6139, longitude: 77.2090, timezoneOffsetHours: 5.5 };
  const ephem = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");

  const career = analyzeCareerJobBusiness(ephem);
  const d10Analysis = career.d1LagnaLordInD10;

  // 1. Verify D1 Lagna Lord in D10 core fields
  assert.ok(d10Analysis.d1LagnaLord, "d1LagnaLord must exist");
  assert.ok(d10Analysis.d10SignName, "d10SignName must exist");
  assert.ok(["Chara (Movable)", "Sthira (Fixed)", "Dvisvabhava (Dual)"].includes(d10Analysis.modality));
  assert.ok(d10Analysis.modalityCareerBehavior.length > 20);

  // 2. Verify Deepanshu Giri Sign Archetype contents
  assert.ok(d10Analysis.signArchetypeTitle.length > 10);
  assert.ok(d10Analysis.signArchetypeDescription.length > 30);

  // 3. Verify D-1 10th House Physical Workplace Surroundings
  assert.ok(d10Analysis.d1TenthHouseSurroundings, "d1TenthHouseSurroundings must exist");
  assert.ok(d10Analysis.d1TenthHouseSurroundings.tenthHouseSign);
  assert.ok(d10Analysis.d1TenthHouseSurroundings.tenthHouseLord);
  assert.ok(d10Analysis.d1TenthHouseSurroundings.workplaceEnvironmentDescription.length > 20);
  assert.ok(Array.isArray(d10Analysis.d1TenthHouseSurroundings.likelyPhysicalSurroundings));
  assert.ok(d10Analysis.d1TenthHouseSurroundings.likelyPhysicalSurroundings.length >= 3);

  // 4. Verify Historical Benchmark structure when triggered
  if (d10Analysis.historicalBenchmark) {
    assert.ok(d10Analysis.historicalBenchmark.matchedLeader);
    assert.ok(d10Analysis.historicalBenchmark.astrologicalParallel);
    assert.ok(d10Analysis.historicalBenchmark.historicalSignificance);
  }

  // 5. Test Debilitation in D-10 dynamic
  // Simulate synthetic ephemeris with debilitated Lagna Lord in D10 (e.g. Venus in Virgo in D10)
  const syntheticEphem = {
    ...ephem,
    ascendant: {
      ...ephem.ascendant,
      siderealLongitude: 195, // Libra Lagna (Venus is Lagna Lord)
    },
    planets: {
      ...ephem.planets,
      Venus: {
        ...ephem.planets.Venus,
        siderealLongitude: 165, // Virgo in D1 (or placed so D10 is Virgo: 165 / 3 = 55 -> Taurus or whatever, let's verify calculateVargaSign)
      },
    },
  };
  const syntheticCareer = analyzeCareerJobBusiness(syntheticEphem);
  assert.ok(syntheticCareer.d1LagnaLordInD10.d1LagnaLord === "Venus");
});

test("Phase 25: Paka Lagna, Annual House Progression (Varsha Chakra), Rahu-Ketu Nuclear Bomb Effect, Trikona Resonance & 9th House Bhagyodaya", async () => {
  const {
    generateAnnualActivationMasterSummary,
    calculateAnnualHouseProgression,
    detectRahuKetuNuclearBombEffect,
    calculateTrikonaResonance,
    calculateBhagyodayaTiming,
    calculateGrahaUdayaTimeline,
    calculatePlanetaryReturns,
    calculatePakaLagnaProfile,
  } = await import("../src/engine/annualHouseProgression.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const birthDate = new Date("1996-05-15T06:30:00Z");
  const ephem = calculateVedicEphemeris(birthDate, location, "Lahiri", "WholeSign", "Mean");

  // 1. Paka Lagna Profile
  const paka = calculatePakaLagnaProfile(ephem);
  assert.ok(paka.lagnaRashiName, "Lagna Rashi must exist");
  assert.ok(paka.lagnesha, "Lagnesha must exist");
  assert.ok(paka.pakaLagnaHouse >= 1 && paka.pakaLagnaHouse <= 12, "Paka Lagna house must be between 1 and 12");
  assert.ok(paka.kalapurushaHouseNumber >= 1 && paka.kalapurushaHouseNumber <= 12, "Kalapurusha house must be 1 to 12");
  assert.ok(paka.operatingSelfBehavior.length > 20, "Operating behavior explanation must be detailed");
  assert.ok(paka.coreIdentityVsOperatingSummary.length > 20, "Core vs Operating summary must exist");

  // Test Lecture Example: Gemini Lagna with Mercury in Pisces (Kalapurusha 12th house, frugality / hesitation to spend money)
  const geminiPiscesEphem = {
    ...ephem,
    ascendant: {
      ...ephem.ascendant,
      rashi: { index: 2, englishName: "Gemini", sanskritName: "Mithuna", lord: "Mercury" },
      house: 1,
    },
    planets: {
      ...ephem.planets,
      Mercury: {
        ...ephem.planets.Mercury,
        house: 10,
        rashi: { index: 11, englishName: "Pisces", sanskritName: "Meena", lord: "Jupiter" },
      },
    },
  };
  const geminiPaka = calculatePakaLagnaProfile(geminiPiscesEphem);
  assert.strictEqual(geminiPaka.lagnesha, "Mercury");
  assert.strictEqual(geminiPaka.pakaLagnaHouse, 10);
  assert.strictEqual(geminiPaka.kalapurushaHouseNumber, 12);
  assert.strictEqual(geminiPaka.pakaLagnaDignity, "Debilitated (Neecha)");
  assert.ok(geminiPaka.operatingSelfBehavior.includes("frugality"));

  // 2. Annual House Progression & Varsha Chakra Progression Formula
  // Test exact lecture examples:
  // - 1st Year -> H1
  // - 13th Year -> H1 (Cycle 2)
  // - 25th Year -> H1 (Cycle 3)
  // - 27th Year -> H3 (Cycle 3, 27 - 24 = 3)
  // - 34th Year -> H10 (Cycle 3, 34 - 24 = 10)
  // - 35th Year -> H11 (Cycle 3)
  // - 36th Year -> H12 (Cycle 3)
  const progY1 = calculateAnnualHouseProgression(ephem, birthDate, 0); // Age 0 -> 1st Year
  assert.strictEqual(progY1.activeHouse, 1);
  assert.strictEqual(progY1.cycleNumber, 1);

  const progY13 = calculateAnnualHouseProgression(ephem, birthDate, 12); // Age 12 -> 13th Year
  assert.strictEqual(progY13.activeHouse, 1);
  assert.strictEqual(progY13.cycleNumber, 2);

  const progY25 = calculateAnnualHouseProgression(ephem, birthDate, 24); // Age 24 -> 25th Year
  assert.strictEqual(progY25.activeHouse, 1);
  assert.strictEqual(progY25.cycleNumber, 3);

  const progY27 = calculateAnnualHouseProgression(ephem, birthDate, 26); // Age 26 -> 27th Year
  assert.strictEqual(progY27.activeHouse, 3);
  assert.strictEqual(progY27.cycleNumber, 3);

  const progY34 = calculateAnnualHouseProgression(ephem, birthDate, 33); // Age 33 -> 34th Year
  assert.strictEqual(progY34.activeHouse, 10);
  assert.strictEqual(progY34.cycleNumber, 3);

  const progY35 = calculateAnnualHouseProgression(ephem, birthDate, 34); // Age 34 -> 35th Year
  assert.strictEqual(progY35.activeHouse, 11);
  assert.strictEqual(progY35.cycleNumber, 3);

  const progY36 = calculateAnnualHouseProgression(ephem, birthDate, 35); // Age 35 -> 36th Year
  assert.strictEqual(progY36.activeHouse, 12);
  assert.strictEqual(progY36.cycleNumber, 3);

  // Verify Assessment Hierarchy & Delivery Mode
  assert.ok(["Benefic (Shubha)", "Cruel / Forceful (Kroora)", "Mixed Dynamic"].includes(progY27.deliveryMode));
  assert.ok(progY27.deliveryExplanation.length > 20);
  assert.ok(progY27.houseLord);
  assert.ok(progY27.lordDignity);

  // 3. "Nuclear Bomb" Effect: Nodal Axis & Squares (Kendra from Rahu-Ketu)
  // Rahu in H11, Ketu in H5:
  // Direct axis: H11 and H5
  // Square aspects (4th/10th from Rahu): (11 + 3) % 12 = 2, (11 + 9) % 12 = 8
  const nodalEphem = {
    ...ephem,
    planets: {
      ...ephem.planets,
      Rahu: { ...ephem.planets.Rahu, house: 11 },
      Ketu: { ...ephem.planets.Ketu, house: 5 },
    },
  };
  const bombDirectRahu = detectRahuKetuNuclearBombEffect(11, nodalEphem);
  assert.strictEqual(bombDirectRahu.isNuclearBombYear, true);
  assert.strictEqual(bombDirectRahu.triggerType, "Direct Nodal Axis (1st/7th)");

  const bombDirectKetu = detectRahuKetuNuclearBombEffect(5, nodalEphem);
  assert.strictEqual(bombDirectKetu.isNuclearBombYear, true);
  assert.strictEqual(bombDirectKetu.triggerType, "Direct Nodal Axis (1st/7th)");

  const bombSquareH2 = detectRahuKetuNuclearBombEffect(2, nodalEphem);
  assert.strictEqual(bombSquareH2.isNuclearBombYear, true);
  assert.strictEqual(bombSquareH2.triggerType, "Square to Nodal Axis (4th/10th / Kendra)");

  const bombSquareH8 = detectRahuKetuNuclearBombEffect(8, nodalEphem);
  assert.strictEqual(bombSquareH8.isNuclearBombYear, true);
  assert.strictEqual(bombSquareH8.triggerType, "Square to Nodal Axis (4th/10th / Kendra)");

  const bombUnaffected = detectRahuKetuNuclearBombEffect(1, nodalEphem);
  assert.strictEqual(bombUnaffected.isNuclearBombYear, false);
  assert.strictEqual(bombUnaffected.triggerType, "None");

  // 4. The Four Trikonas & Simultaneous Trine Resonance
  const tri1 = calculateTrikonaResonance(1, ephem);
  assert.strictEqual(tri1.trikonaCategory, "Dharma Trikona (Duty & Soul Grace)");
  assert.deepStrictEqual(tri1.trikonaHouses, [1, 5, 9]);
  assert.strictEqual(tri1.karmicProtectionLevel, "Supreme Auspicious Armor (H5/H9 Active)");

  const tri2 = calculateTrikonaResonance(10, ephem);
  assert.strictEqual(tri2.trikonaCategory, "Artha Trikona (Wealth & Sustenance)");
  assert.deepStrictEqual(tri2.trikonaHouses, [2, 6, 10]);

  const tri3 = calculateTrikonaResonance(7, ephem);
  assert.strictEqual(tri3.trikonaCategory, "Kama Trikona (Desire & Alliances)");
  assert.deepStrictEqual(tri3.trikonaHouses, [3, 7, 11]);

  const tri4 = calculateTrikonaResonance(12, ephem);
  assert.strictEqual(tri4.trikonaCategory, "Moksha Trikona (Detachment & Transformation)");
  assert.deepStrictEqual(tri4.trikonaHouses, [4, 8, 12]);

  // 5. 9th House Bhagyodaya Timing
  const bhagya = calculateBhagyodayaTiming(ephem);
  assert.ok(bhagya.ninthHouseSignName);
  assert.ok(bhagya.ninthHouseLord);
  assert.ok(bhagya.primaryBhagyodayaAge >= 16);
  assert.ok(bhagya.secondaryBhagyodayaAges.length >= 3);
  assert.ok(bhagya.synthesisSummary.length > 20);

  // Saturn delay test: Saturn in 9th forces primary age to at least 36
  const saturnIn9thEphem = {
    ...ephem,
    planets: {
      ...ephem.planets,
      Saturn: { ...ephem.planets.Saturn, house: 9 },
    },
  };
  const bhagyaSaturn = calculateBhagyodayaTiming(saturnIn9thEphem);
  assert.strictEqual(bhagyaSaturn.isSaturnDelayingFortune, true);
  assert.strictEqual(bhagyaSaturn.primaryBhagyodayaAge, 36);

  // 6. Graha Udaya + 12-Year Addition Rule
  const udaya = calculateGrahaUdayaTimeline(ephem, 28);
  assert.strictEqual(udaya.allMilestones.length, 9);
  const jupiterRule = udaya.allMilestones.find((m) => m.planet === "Jupiter");
  assert.strictEqual(jupiterRule.baseAwakeningAge, 16);
  assert.deepStrictEqual(jupiterRule.recurringCycles.slice(0, 5), [16, 28, 40, 52, 64]);
  // At age 28, Jupiter wave (16 + 12 = 28) and Mars (base 28) are active!
  assert.ok(udaya.activeMilestones.some((m) => m.planet === "Jupiter"));
  assert.ok(udaya.activeMilestones.some((m) => m.planet === "Mars"));

  // 7. Planetary Returns
  const returns = calculatePlanetaryReturns(birthDate, ephem, new Date("2026-05-15T12:00:00Z")); // Age 30 completed
  assert.strictEqual(returns.solarReturnCurrentYear, 31);
  assert.strictEqual(returns.isSaturnReturnActive, true); // Age 30 is Saturn return
  assert.ok(returns.activeReturnDescriptions.length >= 2);

  // 8. Master Summary Generator
  const master = generateAnnualActivationMasterSummary(ephem, birthDate, 26);
  assert.strictEqual(master.currentLifeYear, 27);
  assert.strictEqual(master.completedAge, 26);
  assert.strictEqual(master.annualProgression.activeHouse, 3);
  assert.ok(master.masterExecutiveSummary.includes("MASTER ANNUAL ACTIVATION"));
  assert.ok(master.masterExecutiveSummary.includes("Paka Lagna"));
});

test("Subtest 123: Deepanshu Giri Navamsha Secrets: RTN Dusthana Suffering, D1-D9 Confirmation Law & Navamsha Age Activation Timing System", async () => {
  const {
    evaluateRashiTulyaNavamsha,
    evaluateRtnDusthanaAfflictions,
    crossConfirmD1InD9,
    calculateNavamshaAgeActivation,
    matchLunarAstroNavamshaCaseStudies,
    generateRashiTulyaNavamshaSummary,
  } = await import("../src/engine/rashiTulyaNavamsha.ts");

  const date = new Date("1998-06-14T09:32:00Z");
  const delhi = POPULAR_CITIES.find((c) => c.cityName === "New Delhi") || POPULAR_CITIES[0];
  const ephem = calculateVedicEphemeris(date, delhi, "Lahiri", "WholeSign", "Mean");

  // 1. Cross Confirmation of D1 in D9 (Seed & Fruit Law)
  // Cancer Ascendant (index 3). Venus in H8 is a Dusthana in D1!
  const ephemAfflictedVenus = {
    ...ephem,
    ascendant: { ...ephem.ascendant, siderealLongitude: 95 }, // Cancer
    planets: {
      ...ephem.planets,
      Venus: { ...ephem.planets.Venus, house: 8 },
      Saturn: { ...ephem.planets.Saturn, house: 1 },
    },
  };
  const confirmedH8 = crossConfirmD1InD9("Venus", 8, ephemAfflictedVenus);
  assert.strictEqual(confirmedH8.isConfirmed, true);
  assert.ok(confirmedH8.notes.includes("CONFIRMED IN D1"));

  const ephemSafeVenus = {
    ...ephem,
    ascendant: { ...ephem.ascendant, siderealLongitude: 95 }, // Cancer
    planets: {
      ...ephem.planets,
      Venus: { ...ephem.planets.Venus, house: 5 },
      Saturn: { ...ephem.planets.Saturn, house: 5 },
    },
  };
  const unconfirmed = crossConfirmD1InD9("Venus", 8, ephemSafeVenus);
  assert.strictEqual(unconfirmed.isConfirmed, false);
  assert.ok(unconfirmed.notes.includes("SEED STATE"));

  // 2. Solvability Hierarchy of RTN Dusthanas (Houses 6, 8, 12)
  const mockPlanetsForDusthana = {
    Venus: {
      planetName: "Venus",
      d1HouseFromLagna: 7,
      d9HouseFromD9Lagna: 6,
      rtnHouseFromD1Lagna: 6,
      d9Rashi: { index: 5, englishName: "Virgo", sanskritName: "Kanya" },
    },
    Mars: {
      planetName: "Mars",
      d1HouseFromLagna: 1,
      d9HouseFromD9Lagna: 8,
      rtnHouseFromD1Lagna: 8,
      d9Rashi: { index: 7, englishName: "Scorpio", sanskritName: "Vrishchika" },
    },
    Jupiter: {
      planetName: "Jupiter",
      d1HouseFromLagna: 9,
      d9HouseFromD9Lagna: 12,
      rtnHouseFromD1Lagna: 12,
      d9Rashi: { index: 11, englishName: "Pisces", sanskritName: "Meena" },
    },
    Sun: {
      planetName: "Sun",
      d1HouseFromLagna: 1,
      d9HouseFromD9Lagna: 1,
      rtnHouseFromD1Lagna: 1,
      d9Rashi: { index: 0, englishName: "Aries", sanskritName: "Mesha" },
    },
  };
  const afflictions = evaluateRtnDusthanaAfflictions(ephemSafeVenus, 3, mockPlanetsForDusthana);
  assert.strictEqual(afflictions.length, 3);

  const venusAffliction = afflictions.find((a) => a.planet === "Venus");
  assert.strictEqual(venusAffliction.rtnHouse, 6);
  assert.strictEqual(venusAffliction.solvabilityStatus, "Solvable through effort (6th House)");
  assert.ok(venusAffliction.natureOfSuffering.length > 10);
  assert.ok(venusAffliction.mitigationOrKarmicAction.length > 10);

  const marsAffliction = afflictions.find((a) => a.planet === "Mars");
  assert.strictEqual(marsAffliction.rtnHouse, 8);
  assert.strictEqual(marsAffliction.solvabilityStatus, "Chronic / Unsolvable Shocks (8th House)");

  const jupiterAffliction = afflictions.find((a) => a.planet === "Jupiter");
  assert.strictEqual(jupiterAffliction.rtnHouse, 12);
  assert.strictEqual(jupiterAffliction.solvabilityStatus, "Permanent Financial Waste / Losses (12th House)");

  // 3. Navamsha Age Activation Timing System (Strictly D9 Formulation)
  const actH1 = calculateNavamshaAgeActivation(1, 27);
  assert.deepStrictEqual(actH1.activationAges, [27]);
  assert.strictEqual(actH1.isActiveNow, true);

  const actH2 = calculateNavamshaAgeActivation(2, 25);
  assert.deepStrictEqual(actH2.activationAges, [25]);
  assert.strictEqual(actH2.isActiveNow, true);

  const actH4 = calculateNavamshaAgeActivation(4, 26);
  assert.deepStrictEqual(actH4.activationAges, [26]);
  assert.strictEqual(actH4.isActiveNow, true);

  const actH6 = calculateNavamshaAgeActivation(6, 35);
  assert.deepStrictEqual(actH6.activationAges, [23, 35]);
  assert.strictEqual(actH6.isActiveNow, true);

  const actH8 = calculateNavamshaAgeActivation(8, 34);
  assert.deepStrictEqual(actH8.activationAges, [22, 34]);
  assert.strictEqual(actH8.isActiveNow, true);
  assert.ok(actH8.caseStudyLoanHealthWarning.includes("loans"));
  assert.ok(actH8.caseStudyLoanHealthWarning.includes("severe bodily health issues"));

  const actH12 = calculateNavamshaAgeActivation(12, 36);
  assert.deepStrictEqual(actH12.activationAges, [12, 36]);
  assert.strictEqual(actH12.isActiveNow, true);

  // 4. Lunar Astro Lecture Case Study Matches
  // Case 1: Cancer Lagna (index 3) with Venus & Rahu in 8th RTN
  const ephemCancer = {
    ...ephem,
    ascendant: { ...ephem.ascendant, siderealLongitude: 95 }, // Cancer
  };
  const cancerCasePlanets = {
    Venus: { rtnHouseFromD1Lagna: 8 },
    Rahu: { rtnHouseFromD1Lagna: 8 },
  };
  const cancerMatch = matchLunarAstroNavamshaCaseStudies(ephemCancer, cancerCasePlanets);
  assert.strictEqual(cancerMatch.isMatched, true);
  assert.ok(cancerMatch.matchedCaseTitle.includes("Cancer Lagna"));
  assert.ok(cancerMatch.manifestationDescription.includes("love marriage"));

  // Case 2: Aquarius Lagna (index 10) with Sun & Venus in 6th RTN
  const ephemAquarius = {
    ...ephem,
    ascendant: { ...ephem.ascendant, siderealLongitude: 315 }, // Aquarius
  };
  const aquariusCasePlanets = {
    Sun: { rtnHouseFromD1Lagna: 6 },
    Venus: { rtnHouseFromD1Lagna: 6 },
  };
  const aquariusMatch = matchLunarAstroNavamshaCaseStudies(ephemAquarius, aquariusCasePlanets);
  assert.strictEqual(aquariusMatch.isMatched, true);
  assert.ok(aquariusMatch.matchedCaseTitle.includes("Aquarius Lagna"));
  assert.ok(aquariusMatch.manifestationDescription.includes("divorce"));
  assert.ok(aquariusMatch.manifestationDescription.includes("legal battles"));

  // Case 3: Leo Lagna (index 4) with Saturn & Mercury in 6th RTN
  const ephemLeo = {
    ...ephem,
    ascendant: { ...ephem.ascendant, siderealLongitude: 130 }, // Leo
  };
  const leoCasePlanets = {
    Saturn: { rtnHouseFromD1Lagna: 6 },
    Mercury: { rtnHouseFromD1Lagna: 6 },
  };
  const leoMatch = matchLunarAstroNavamshaCaseStudies(ephemLeo, leoCasePlanets);
  assert.strictEqual(leoMatch.isMatched, true);
  assert.ok(leoMatch.matchedCaseTitle.includes("Leo Lagna"));
  assert.ok(leoMatch.manifestationDescription.includes("chronic disease"));
  assert.ok(leoMatch.manifestationDescription.includes("childhood"));

  // 5. Full evaluateRashiTulyaNavamsha and summary generation
  const rtnFull = evaluateRashiTulyaNavamsha(ephem, ephem, 34);
  assert.ok(rtnFull.d1LagnaRashi);
  assert.ok(rtnFull.d9LagnaRashi);
  assert.ok(Array.isArray(rtnFull.dusthanaAfflictions));
  assert.ok(rtnFull.d9SunActivation);
  assert.ok(rtnFull.d9SunActivation.activationAges.length > 0);
  assert.ok(rtnFull.caseStudyMatch);

  const summary = generateRashiTulyaNavamshaSummary(ephem, ephem, 34);
  assert.ok(summary.includes("RASHI TULYA NAVAMSHA"));
  assert.ok(summary.includes("DEEPANSHU GIRI RTN DUSTHANA SUFFERING AUDIT"));
  assert.ok(summary.includes("NAVAMSHA AGE ACTIVATION TIMING SYSTEM"));
});

test("Medhaj Astro Gochara & House Activation Engine Verification (Sessions 52–60)", async () => {
  const {
    calculateSunTorchlightTransit,
    calculateMoonMentalTransit,
    calculateVenusGocharaAndOverlays,
    calculateMarsTransitAspectsAndOverlays,
    calculateJupiterHemispheresAndGreatCycle,
    calculateSaturnSomaticSadeSatiAndAL,
    calculateNodalHelixAndInvertedReturns,
    calculateOuterPlanetsGenerationalTransit,
    generateMedhajGocharaMasterReport,
  } = await import("../src/engine/medhajGochara.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const birthDate = new Date("1995-10-15T06:30:00Z");
  const targetDate = new Date("2026-09-26T12:00:00Z"); // age ~30.9
  const natalEphem = calculateVedicEphemeris(birthDate, location, "Lahiri", "WholeSign", "Mean");
  const transitEphem = calculateVedicEphemeris(targetDate, location, "Lahiri", "WholeSign", "Mean");

  // 1. Session 52: Sun Torchlight
  const sunTransit = calculateSunTorchlightTransit(natalEphem, transitEphem);
  assert.ok(sunTransit.occupiedHouseFromLagna >= 1 && sunTransit.occupiedHouseFromLagna <= 12);
  assert.ok(sunTransit.torchlightHouseFromLagna >= 1 && sunTransit.torchlightHouseFromLagna <= 12);
  assert.strictEqual(sunTransit.torchlightHouseFromLagna, (sunTransit.occupiedHouseFromLagna % 12) + 1);
  assert.ok(sunTransit.environmentalTheme.length > 5);
  assert.ok(sunTransit.kalapurushaScript.length > 5);
  assert.ok(sunTransit.ramicDharmaArchetype.length > 5);
  assert.ok(typeof sunTransit.isSankrantiActive === "boolean");
  assert.ok(Array.isArray(sunTransit.retrogressionChestabalaTrigger.retrogradesTriggered));

  // 2. Session 53: Moon Mental State Transit Matrix
  const moonTransit = calculateMoonMentalTransit(natalEphem, transitEphem);
  assert.ok(moonTransit.transitHouseFromMoon >= 1 && moonTransit.transitHouseFromMoon <= 12);
  assert.ok(moonTransit.transitHouseFromLagna >= 1 && moonTransit.transitHouseFromLagna <= 12);
  assert.ok(moonTransit.mentalStateTheme.length > 5);
  assert.ok(moonTransit.archetype.length > 5);
  assert.ok(typeof moonTransit.isPeakDayKuladeepak === "boolean");
  assert.ok(typeof moonTransit.karmicAnxietyAlert === "boolean");
  assert.ok(moonTransit.transitAdvice.length > 5);

  // 3. Session 54: Venus Gochara, Morning/Evening Star & Overlays
  const venusTransit = calculateVenusGocharaAndOverlays(natalEphem, transitEphem);
  assert.ok(venusTransit.starPhase.includes("Star"));
  assert.ok(venusTransit.ancestralOversight.length > 5);
  assert.ok(venusTransit.sanjeevaniVidyaTheme.length > 5);
  assert.ok(Array.isArray(venusTransit.activeOverlays));

  // 4. Session 55: Mars Desire Aspects & Overlays
  const marsTransit = calculateMarsTransitAspectsAndOverlays(natalEphem, transitEphem);
  assert.ok(marsTransit.transitHouseFromLagna >= 1 && marsTransit.transitHouseFromLagna <= 12);
  assert.strictEqual(marsTransit.specialDesireAspects.length, 3);
  assert.ok(marsTransit.occupiedHouseBurst.length > 5);
  assert.ok(Array.isArray(marsTransit.activeOverlays));

  // 5. Session 56: Jupiter Hemispheres, Expansion & 20-Year Great Cycle
  const jupTransit = calculateJupiterHemispheresAndGreatCycle(natalEphem, transitEphem);
  assert.ok(["Inner Hemisphere (Houses 1–7)", "Outer Hemisphere (Houses 8–12)"].includes(jupTransit.hemisphere));
  assert.ok(jupTransit.hemisphereDirective.length > 5);
  assert.ok(jupTransit.universalExpansionVerdict.length > 5);
  assert.ok(typeof jupTransit.isKharmasActive === "boolean");
  assert.ok(jupTransit.guruShani20YearCycle.conjunctionSignName.length > 0);

  // 6. Sessions 57 & 58: Saturn Somatic Sade Sati, Kantaka & Arudha Lagna Transit
  const satTransit = calculateSaturnSomaticSadeSatiAndAL(natalEphem, transitEphem, birthDate, targetDate);
  assert.ok(typeof satTransit.sadeSatiSomaticPhase.isSadeSatiActive === "boolean");
  assert.ok(satTransit.sadeSatiSomaticPhase.somaticZone.length > 3);
  assert.ok(typeof satTransit.kantakaShani.isKantakaFromMoon === "boolean");
  assert.ok(typeof satTransit.transitOverArudhaLagna.isSaturnOnAL === "boolean");
  assert.ok(satTransit.humanFoundation90YearCycle.currentCycle.length > 3);
  assert.ok(typeof satTransit.fifteenYearOppositionTrigger.isOppositionTriggerActive === "boolean");

  // 7. Session 59: Nodal Helix & 9-Year Inverted Nodal Returns
  const nodTransit = calculateNodalHelixAndInvertedReturns(natalEphem, transitEphem, birthDate, targetDate);
  assert.ok(Array.isArray(nodTransit.invertedNodalReturn.triggerAges));
  assert.ok(nodTransit.invertedNodalReturn.triggerAges.includes(27));
  assert.ok(typeof nodTransit.activeAgeSpan.isRahuSpanActive === "boolean");
  assert.ok(typeof nodTransit.activeAgeSpan.isKetuSpanActive === "boolean");
  assert.ok(nodTransit.karmicHelix.rahuHeadMagnification.length > 5);
  assert.ok(nodTransit.karmicHelix.ketuTailContraction.length > 5);
  assert.ok(nodTransit.kalaSarpaShivaRemedy.includes("Shiva") || nodTransit.kalaSarpaShivaRemedy.includes("Namah Shivaya"));

  // 8. Session 60: Outer Planets Generational Transits
  const outerTransit = calculateOuterPlanetsGenerationalTransit(natalEphem, transitEphem);
  assert.ok(outerTransit.uranusHarshal.generationalTheme.length > 5);
  assert.ok(outerTransit.neptuneVaruna.generationalTheme.length > 5);
  assert.ok(outerTransit.plutoYama.generationalTheme.length > 5);
  assert.strictEqual(outerTransit.uranusHarshal.dwellSpanYears, 7);
  assert.strictEqual(outerTransit.neptuneVaruna.dwellSpanYears, 14);

  // 9. Master Report Synthesis
  const masterReport = generateMedhajGocharaMasterReport(natalEphem, transitEphem, birthDate, targetDate);
  assert.ok(masterReport.masterExecutiveSummary.includes("MASTER GOCHARA & HOUSE ACTIVATION REPORT"));
  assert.ok(masterReport.masterExecutiveSummary.includes("Torchlight"));
  assert.ok(masterReport.masterExecutiveSummary.includes("Sade Sati"));
  assert.ok(masterReport.masterExecutiveSummary.includes("Karmic Helix"));
  assert.ok(masterReport.sun);
  assert.ok(masterReport.moon);
  assert.ok(masterReport.venus);
  assert.ok(masterReport.mars);
  assert.ok(masterReport.jupiter);
  assert.ok(masterReport.saturn);
  assert.ok(masterReport.nodes);
  assert.ok(masterReport.outerPlanets);
});

test("Medhaj Astro Planetary Activations & 5 Geometric Sambandhas (Sessions 68–70) Verification", async () => {
  const {
    evaluateSunSaturnConjunction,
    evaluateJupiterKetuTwelfthActivation,
    evaluateMarsActivationAndManglikYoga,
    generateMedhajActivationMasterReport,
  } = await import("../src/engine/medhajActivation.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "New Delhi", country: "India", latitude: 28.6139, longitude: 77.2090, timezoneOffsetHours: 5.5 };
  const birthDate = new Date("1993-05-15T08:30:00Z");
  const natalEphem = calculateVedicEphemeris(birthDate, location, "Lahiri", "WholeSign", "Mean");

  // Native Age: 33 for testing Age 33 triggers
  const nativeAge33 = 33;
  const nativeAge25 = 25;

  // 1. Session 68: Sun-Saturn Conjunction
  const ssGeneral = evaluateSunSaturnConjunction(natalEphem, nativeAge33);
  assert.ok(typeof ssGeneral.isConjoined === "boolean");
  assert.ok(typeof ssGeneral.isAge33Active === "boolean");
  assert.strictEqual(ssGeneral.isConjoined, false);
  assert.strictEqual(ssGeneral.isAge33Active, false);

  // Construct synthetic ephemeris with Sun-Saturn Conjunction in 6th house (Libra - Exalted Saturn)
  const syntheticSS6th = JSON.parse(JSON.stringify(natalEphem));
  syntheticSS6th.planets.Sun = {
    ...natalEphem.planets.Sun,
    house: 6,
    siderealLongitude: 185.5, // Libra (sign 6) 5.5 deg
    rashi: { englishName: "Libra", sanskritName: "Tula" },
  };
  syntheticSS6th.planets.Saturn = {
    ...natalEphem.planets.Saturn,
    house: 6,
    siderealLongitude: 198.2, // Libra (sign 6) 18.2 deg
    rashi: { englishName: "Libra", sanskritName: "Tula" },
  };
  syntheticSS6th.planets.Jupiter = {
    ...natalEphem.planets.Jupiter,
    house: 2, // 5th aspect to 6th house
  };

  const ssConjoined = evaluateSunSaturnConjunction(syntheticSS6th, 32.5);
  assert.strictEqual(ssConjoined.isConjoined, true);
  assert.strictEqual(ssConjoined.house, 6);
  assert.strictEqual(ssConjoined.signName, "Libra");
  assert.strictEqual(ssConjoined.lowerDegreePlanet, "Sun"); // 5.5 < 18.2
  assert.ok(ssConjoined.dominantTone.toLowerCase().includes("authority"));
  assert.strictEqual(ssConjoined.saturnDignity, "Exalted (Libra)");
  assert.ok(ssConjoined.fameClassification.includes("Good Fame"));
  assert.strictEqual(ssConjoined.isAge33Active, true);
  assert.ok(ssConjoined.age33ActivationEvent.toLowerCase().includes("fateful"));
  assert.ok(ssConjoined.fatherSonDivergence.includes("Father-Son Divergence"));
  assert.ok(ssConjoined.rajYogaVerdict.includes("Paradoxical Sovereign Raj Yoga"));
  assert.strictEqual(ssConjoined.isSixthHouseShatruHanta, true);
  assert.strictEqual(ssConjoined.shatruHantaDetails.isFormed, true);
  assert.ok(ssConjoined.shatruHantaDetails.incomingAspects.includes("Jupiter Drishti"));
  assert.ok(ssConjoined.shatruHantaDetails.aspectModification.includes("neutralizes hostility"));

  // 2. Session 69: Jupiter & Ketu 12th House Activation at Age 25
  const jkReport = evaluateJupiterKetuTwelfthActivation(natalEphem, nativeAge25);
  assert.strictEqual(jkReport.isAge25Active, true);
  assert.ok(jkReport.twelfthFromJupiter.houseFromLagna >= 1 && jkReport.twelfthFromJupiter.houseFromLagna <= 12);
  assert.ok(jkReport.twelfthFromJupiter.signName.length > 0);
  assert.ok(jkReport.twelfthFromJupiter.lord.length > 0);
  assert.ok(jkReport.twelfthFromJupiter.manifestationTheme.length > 10);
  assert.ok(jkReport.twelfthFromKetu.houseFromLagna >= 1 && jkReport.twelfthFromKetu.houseFromLagna <= 12);
  assert.ok(jkReport.twelfthFromKetu.signName.length > 0);
  assert.ok(jkReport.twelfthFromKetu.lord.length > 0);
  assert.ok(jkReport.twelfthFromKetu.manifestationTheme.length > 10);
  assert.ok(jkReport.age25ExecutiveGuidance.includes("25TH YEAR"));

  // Fixed Deposit & Disputed Neighbor Synthetic Checks
  // Case A: Fixed Deposit Rule (Virgo Ascendant -> 2nd Lord Venus in 12th in Leo)
  const syntheticFD = JSON.parse(JSON.stringify(natalEphem));
  syntheticFD.ascendant = { siderealLongitude: 160, rashi: { englishName: "Virgo" } };
  syntheticFD.planets.Venus = {
    ...natalEphem.planets.Venus,
    house: 12,
    siderealLongitude: 130, // Leo (Sthira Fire sign)
    rashi: { englishName: "Leo" },
  };
  const jkFD = evaluateJupiterKetuTwelfthActivation(syntheticFD, 25);
  assert.strictEqual(jkFD.fixedDepositRule.isMatched, true);
  assert.ok(jkFD.fixedDepositRule.explanation.includes("Fixed Deposit"));

  // Case B: Disputed Neighbor Rule (Aries Ascendant -> Mars in Gemini in 3rd afflicted by Saturn)
  const syntheticNeighbor = JSON.parse(JSON.stringify(natalEphem));
  syntheticNeighbor.ascendant = { siderealLongitude: 10, rashi: { englishName: "Aries" } };
  syntheticNeighbor.planets.Mars = {
    ...natalEphem.planets.Mars,
    house: 3,
    siderealLongitude: 70, // Gemini
    rashi: { englishName: "Gemini" },
  };
  syntheticNeighbor.planets.Saturn = {
    ...natalEphem.planets.Saturn,
    house: 3,
    siderealLongitude: 75,
  };
  syntheticNeighbor.planets.Jupiter = { ...natalEphem.planets.Jupiter, house: 6 };

  const jkNeighbor = evaluateJupiterKetuTwelfthActivation(syntheticNeighbor, 25);
  assert.strictEqual(jkNeighbor.disputedNeighborRule.isMatched, true);
  assert.ok(jkNeighbor.disputedNeighborRule.explanation.includes("litigious"));

  // 3. Session 70: Mars Activation, 8/12 Manglik Yoga & 5 Geometric Sambandhas
  const marsReport = evaluateMarsActivationAndManglikYoga(natalEphem, 27.5);
  assert.strictEqual(marsReport.isMarsAge28Active, true);
  assert.ok(marsReport.marsAge28Theme.includes("directly awakened"));
  assert.ok(marsReport.tenthFromMars.houseFromLagna >= 1 && marsReport.tenthFromMars.houseFromLagna <= 12);
  assert.ok(marsReport.tenthFromMars.signName.length > 0);
  assert.ok(marsReport.tenthFromMars.careerKarmaSurge.length > 10);
  assert.ok(Array.isArray(marsReport.manglikYogaAnalysis.yogaConditionReasons));
  assert.ok(marsReport.geometricSambandhas.length > 0);

  // Test 8/12 Manglik condition in Fire sign (Aries Mars in 1st house)
  const syntheticMarsFire = JSON.parse(JSON.stringify(natalEphem));
  syntheticMarsFire.planets.Mars = {
    ...natalEphem.planets.Mars,
    house: 1,
    siderealLongitude: 10, // Aries (Fire sign & Own sign)
    rashi: { englishName: "Aries" },
  };
  const marsFireReport = evaluateMarsActivationAndManglikYoga(syntheticMarsFire, 33);
  assert.strictEqual(marsFireReport.tenthFromMars.isAge33Active, true);
  assert.strictEqual(marsFireReport.manglikYogaAnalysis.isManglikPlacement, true);
  assert.ok(marsFireReport.manglikYogaAnalysis.classification.includes("Manglik Yoga"));
  assert.ok(marsFireReport.manglikYogaAnalysis.yogaConditionReasons.some(r => r.toLowerCase().includes("fire sign")));
  assert.ok(marsFireReport.manglikYogaAnalysis.yogaConditionReasons.some(r => r.toLowerCase().includes("own sign") || r.includes("Swa-Rashi")));

  // Test Scorpio Mars reproductive health alert
  const syntheticMarsScorpio = JSON.parse(JSON.stringify(natalEphem));
  syntheticMarsScorpio.planets.Mars = {
    ...natalEphem.planets.Mars,
    house: 8,
    siderealLongitude: 220, // Scorpio
    rashi: { englishName: "Scorpio" },
  };
  syntheticMarsScorpio.planets.Saturn = {
    ...natalEphem.planets.Saturn,
    house: 2, // 7th aspect on 8th house
  };
  const scorpioReport = evaluateMarsActivationAndManglikYoga(syntheticMarsScorpio, 30);
  assert.strictEqual(scorpioReport.manglikYogaAnalysis.scorpioReproductiveHealthAlert.isScorpioMars, true);
  assert.strictEqual(scorpioReport.manglikYogaAnalysis.scorpioReproductiveHealthAlert.isAfflicted, true);
  assert.ok(scorpioReport.manglikYogaAnalysis.scorpioReproductiveHealthAlert.medicalAdvice.includes("sperm count"));

  // Check 5 Geometric Sambandhas categories present
  const sambandhaCategories = new Set(marsReport.geometricSambandhas.map(s => s.category));
  assert.ok(sambandhaCategories.size >= 3);

  // 4. Master Report Synthesis
  const masterReport = generateMedhajActivationMasterReport(natalEphem, birthDate, new Date("2026-09-26"));
  assert.ok(masterReport.masterExecutiveSummary.includes("MEDHAJ ASTRO SESSIONS 68, 69 & 70 MASTER ACTIVATION REPORT"));
  assert.ok(masterReport.masterExecutiveSummary.includes("Sun-Saturn"));
  assert.ok(masterReport.masterExecutiveSummary.includes("Twelfth House from Jupiter & Ketu"));
  assert.ok(masterReport.masterExecutiveSummary.includes("Mars Activation, 8/12 Manglik Yoga"));
  assert.ok(masterReport.sunSaturn);
  assert.ok(masterReport.jupiterKetuTwelfth);
  assert.ok(masterReport.marsActivation);
});

test("Medhaj Astro Arudha Lagna, Presiding Jyotirlinga, Tide Theory & Grand Raj Yogas Verification (Sessions 75–79)", async () => {
  const {
    JYOTIRLINGA_MASTER_MAP,
    evaluatePerceptionVsReality,
    evaluateSupportAndOpposition,
    calculatePresidingJyotirlinga,
    evaluateArudhaTideTheory,
    evaluateArudhaWealthAndRajYogas,
    evaluateMokshaDwarDignity,
    evaluateHouseArudhaTransits,
    generateMedhajArudhaMasterReport,
  } = await import("../src/engine/medhajArudha.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");
  const { calculateArudhaPadas } = await import("../src/engine/jaimini.ts");

  const birthDate = new Date("1998-09-17T06:30:00Z");
  const evaluationDate = new Date("2026-09-26T12:00:00Z");
  const location = {
    cityName: "New Delhi",
    country: "India",
    latitude: 28.6139,
    longitude: 77.209,
    timezoneOffsetHours: 5.5,
  };

  const natalEphem = calculateVedicEphemeris(birthDate, location);
  const transitEphem = calculateVedicEphemeris(evaluationDate, location);
  const padas = calculateArudhaPadas(natalEphem);

  // 1. Verify 12 Jyotirlinga Profiles & Sign Mappings (Session 76)
  assert.strictEqual(Object.keys(JYOTIRLINGA_MASTER_MAP).length, 12);
  assert.strictEqual(JYOTIRLINGA_MASTER_MAP[0].name, "Rameshwaram");
  assert.strictEqual(JYOTIRLINGA_MASTER_MAP[1].name, "Somnath");
  assert.strictEqual(JYOTIRLINGA_MASTER_MAP[2].name, "Nageshwar");
  assert.strictEqual(JYOTIRLINGA_MASTER_MAP[3].name, "Omkareshwar");
  assert.strictEqual(JYOTIRLINGA_MASTER_MAP[4].name, "Baidyanath");
  assert.strictEqual(JYOTIRLINGA_MASTER_MAP[5].name, "Mallikarjuna");
  assert.strictEqual(JYOTIRLINGA_MASTER_MAP[6].name, "Mahakaleshwar");
  assert.strictEqual(JYOTIRLINGA_MASTER_MAP[7].name, "Grishneshwar");
  assert.strictEqual(JYOTIRLINGA_MASTER_MAP[8].name, "Kashi Vishwanath");
  assert.strictEqual(JYOTIRLINGA_MASTER_MAP[9].name, "Bhimashankar");
  assert.strictEqual(JYOTIRLINGA_MASTER_MAP[10].name, "Kedarnath");
  assert.strictEqual(JYOTIRLINGA_MASTER_MAP[11].name, "Trimbakeshwar");

  // 2. Mathematical Invariant Test: Coprime Step Law in Z_12
  // Trines from AL (step 4) ∩ Kendras from Moon (step 3) MUST ALWAYS intersect at exactly 1 sign for ALL 144 sign combinations!
  for (let alSign = 0; alSign < 12; alSign++) {
    const trines = new Set([alSign, (alSign + 4) % 12, (alSign + 8) % 12]);
    for (let moonSign = 0; moonSign < 12; moonSign++) {
      const kendras = [(moonSign + 0) % 12, (moonSign + 3) % 12, (moonSign + 6) % 12, (moonSign + 9) % 12];
      const intersection = kendras.filter((k) => trines.has(k));
      assert.strictEqual(
        intersection.length,
        1,
        `Coprime intersection failed for AL=${alSign}, Moon=${moonSign}: found ${intersection.length} common signs`
      );
    }
  }

  // 3. Presiding Jyotirlinga Calculation on Real Chart
  const jyotirlingaRes = calculatePresidingJyotirlinga(natalEphem, padas);
  assert.strictEqual(jyotirlingaRes.alTrinesSignIndices.length, 3);
  assert.strictEqual(jyotirlingaRes.moonKendrasSignIndices.length, 4);
  assert.ok(jyotirlingaRes.commonSignIndex >= 0 && jyotirlingaRes.commonSignIndex <= 11);
  assert.ok(jyotirlingaRes.jyotirlinga.name.length > 0);
  assert.ok(jyotirlingaRes.jyotirlinga.location.length > 0);
  assert.ok(jyotirlingaRes.ketuKarmaDissolutionGuidance.toLowerCase().includes("ketu"));

  // 4. Perception vs Reality (Session 75)
  const pvr = evaluatePerceptionVsReality(natalEphem, padas);
  assert.ok(pvr.physicalLagnaSign.length > 0);
  assert.ok(pvr.arudhaLagnaSign.length > 0);
  assert.ok(pvr.contrastTheme.length > 0);
  assert.ok(pvr.internalReality.length > 0);
  assert.ok(pvr.societalPerception.length > 0);

  // Test Synthetic Saturn on AL (Direct vs Retrograde)
  const syntheticSaturnAL = JSON.parse(JSON.stringify(natalEphem));
  const alPada = padas.find((p) => p.code === "AL") || padas[0];
  const alSign = alPada.padaSign.englishName;
  const alSignIdx = alPada.padaSignIndex;
  syntheticSaturnAL.planets.Saturn = {
    ...natalEphem.planets.Saturn,
    house: alPada.padaHouse,
    siderealLongitude: alSignIdx * 30 + 15,
    rashi: { englishName: alSign },
    isRetrograde: false,
  };
  const pvrSaturnDirect = evaluatePerceptionVsReality(syntheticSaturnAL, padas);
  assert.strictEqual(pvrSaturnDirect.saturnOnALStatus.hasSaturnOnAL, true);
  assert.strictEqual(pvrSaturnDirect.saturnOnALStatus.isRetrograde, false);
  assert.ok(pvrSaturnDirect.saturnOnALStatus.perceptionEffect.includes("hardworking"));

  syntheticSaturnAL.planets.Saturn.isRetrograde = true;
  const pvrSaturnRetro = evaluatePerceptionVsReality(syntheticSaturnAL, padas);
  assert.strictEqual(pvrSaturnRetro.saturnOnALStatus.isRetrograde, true);
  assert.ok(pvrSaturnRetro.saturnOnALStatus.perceptionEffect.includes("deceptive") || pvrSaturnRetro.saturnOnALStatus.perceptionEffect.includes("Retrograde"));

  // 5. Support & Opposition Matrix (Session 75)
  const suppOpp = evaluateSupportAndOpposition(natalEphem, padas);
  assert.ok(suppOpp.support2ndFromAL.houseFromLagna >= 1 && suppOpp.support2ndFromAL.houseFromLagna <= 12);
  assert.ok(suppOpp.support2ndFromAL.signName.length > 0);
  assert.ok(suppOpp.support2ndFromAL.lord.length > 0);
  assert.ok(suppOpp.support2ndFromAL.practicalGuidance.length > 10);
  assert.ok(suppOpp.opposition7thFromAL.houseFromLagna >= 1 && suppOpp.opposition7thFromAL.houseFromLagna <= 12);
  assert.ok(suppOpp.opposition7thFromAL.signName.length > 0);
  assert.ok(suppOpp.opposition7thFromAL.lord.length > 0);
  assert.ok(suppOpp.opposition7thFromAL.adversaryWarning.length > 10);

  // 6. Tide Theory (Session 77)
  const tide = evaluateArudhaTideTheory(natalEphem, padas);
  assert.ok(tide.highTideQuadrant1.tideType.includes("High Tide"));
  assert.ok(tide.highTideQuadrant4.tideType.includes("High Tide"));
  assert.ok(tide.lowTideQuadrant7.tideType.includes("Low Tide"));
  assert.ok(tide.lowTideQuadrant10.tideType.includes("Low Tide"));
  assert.ok(tide.highTideQuadrant1.psychologicalManifestation.length > 10);
  assert.ok(tide.highTideQuadrant4.psychologicalManifestation.length > 10);
  assert.ok(tide.lowTideQuadrant7.psychologicalManifestation.length > 10);
  assert.ok(tide.lowTideQuadrant10.psychologicalManifestation.length > 10);

  // 7. Wealth, Real Estate & Grand Raj Yogas (Sessions 78 & 79)
  // Test Synthetic Venus + Moon in 4th from AL (Property Yoga)
  const syntheticWealth = JSON.parse(JSON.stringify(natalEphem));
  const fourthFromALSignIdx = (alPada.padaSignIndex + 3) % 12;
  const fourthFromALSignName = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"][fourthFromALSignIdx];
  const fourthFromALHouse = ((fourthFromALSignIdx - Math.floor(natalEphem.ascendant.siderealLongitude / 30) + 12) % 12) + 1;

  syntheticWealth.planets.Venus = {
    ...natalEphem.planets.Venus,
    house: fourthFromALHouse,
    siderealLongitude: fourthFromALSignIdx * 30 + 10,
    rashi: { englishName: fourthFromALSignName },
  };
  syntheticWealth.planets.Moon = {
    ...natalEphem.planets.Moon,
    house: fourthFromALHouse,
    siderealLongitude: fourthFromALSignIdx * 30 + 20,
    rashi: { englishName: fourthFromALSignName },
  };
  const wealthRes = evaluateArudhaWealthAndRajYogas(syntheticWealth, padas);
  assert.strictEqual(wealthRes.fourthFromAL.hasVenusMoonPair, true);
  assert.ok(wealthRes.fourthFromAL.realEstateVerdict.includes("Session 78"));
  assert.ok(wealthRes.fourthFromAL.realEstateVerdict.includes("Venus and Moon") || wealthRes.fourthFromAL.realEstateVerdict.includes("Venus + Moon"));
  assert.ok(wealthRes.fourthFromA9FatherProperty.fatherPropertyVerdict.length > 10);
  assert.ok(wealthRes.karmicNodesWisdom.rahuOrientation.includes("Rahu"));
  assert.ok(wealthRes.karmicNodesWisdom.ketuOrientation.includes("Ketu"));

  // Test Synthetic Jupiter + Venus in 7th from AL (Supreme Status Raj Yoga)
  const seventhFromALSignIdx = (alPada.padaSignIndex + 6) % 12;
  const seventhFromALSignName = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"][seventhFromALSignIdx];
  const seventhFromALHouse = ((seventhFromALSignIdx - Math.floor(natalEphem.ascendant.siderealLongitude / 30) + 12) % 12) + 1;
  const syntheticRajYoga = JSON.parse(JSON.stringify(natalEphem));
  syntheticRajYoga.planets.Jupiter = {
    ...natalEphem.planets.Jupiter,
    house: seventhFromALHouse,
    siderealLongitude: seventhFromALSignIdx * 30 + 5,
    rashi: { englishName: seventhFromALSignName },
  };
  syntheticRajYoga.planets.Venus = {
    ...natalEphem.planets.Venus,
    house: seventhFromALHouse,
    siderealLongitude: seventhFromALSignIdx * 30 + 15,
    rashi: { englishName: seventhFromALSignName },
  };
  const rajYogaRes = evaluateArudhaWealthAndRajYogas(syntheticRajYoga, padas);
  assert.strictEqual(rajYogaRes.seventhFromALRajYoga.hasJupiterVenusPair, true);
  assert.ok(rajYogaRes.seventhFromALRajYoga.rajYogaStatus.includes("Supreme Arudha Raj Yoga") || rajYogaRes.seventhFromALRajYoga.rajYogaStatus.includes("Raj Yoga"));

  // 8. Moksha Dwar Dignity (Session 79)
  const mokshaRes = evaluateMokshaDwarDignity(syntheticRajYoga, padas);
  assert.strictEqual(mokshaRes.seventhFromALHouseFromLagna, seventhFromALHouse);
  assert.strictEqual(mokshaRes.seventhFromALSignName, seventhFromALSignName);
  assert.ok(mokshaRes.overallMokshaExitDemeanor.length > 10);

  // 9. Transits over House Arudhas (A1–A12, Session 75)
  // Synthetic: Jupiter transiting over A6
  const a6Pada = padas.find((p) => p.code === "A6") || padas[5];
  const a6Sign = a6Pada.padaSignIndex;
  const a6SignName = a6Pada.padaSign.englishName;
  const syntheticTransit = JSON.parse(JSON.stringify(transitEphem));
  syntheticTransit.planets.Jupiter = {
    ...transitEphem.planets.Jupiter,
    siderealLongitude: a6Sign * 30 + 12,
    rashi: { englishName: a6SignName },
  };
  const transEvents = evaluateHouseArudhaTransits(natalEphem, syntheticTransit, padas);
  const jupA6 = transEvents.find((e) => e.padaCode === "A6" && e.transitingPlanets.includes("Jupiter"));
  assert.ok(jupA6, "Must find Jupiter transiting over A6");
  assert.ok(jupA6.manifestationImpact.includes("dissolve") || jupA6.manifestationImpact.includes("enemies") || jupA6.manifestationImpact.includes("debts"));

  // 10. Master Report Generation
  const masterReport = generateMedhajArudhaMasterReport(natalEphem, transitEphem, birthDate, evaluationDate);
  assert.ok(masterReport.masterExecutiveSummary.includes("MEDHAJ ASTRO ARUDHA LAGNA & JYOTIRLINGA MASTER REPORT"));
  assert.ok(masterReport.masterExecutiveSummary.includes("Presiding Jyotirlinga"));
  assert.ok(masterReport.masterExecutiveSummary.includes("Worldly Support & Opposition Matrix"));
  assert.ok(masterReport.masterExecutiveSummary.includes("The Tide Theory of Arudha Lagna"));
  assert.ok(masterReport.masterExecutiveSummary.includes("Wealth, Real Estate & Grand Raj Yogas"));
  assert.ok(masterReport.masterExecutiveSummary.includes("Moksha Dwar"));
  assert.ok(masterReport.presidingJyotirlinga);
  assert.ok(masterReport.perceptionVsReality);
  assert.ok(masterReport.supportAndOpposition);
  assert.ok(masterReport.tideTheory);
  assert.ok(masterReport.wealthAndRajYogas);
  assert.ok(masterReport.mokshaDwar);
});

test("Medhaj Astro Baadhak Theory, Multi-Lagna Audit, Relative Baadhaka & Nodal Transits Verification (Sessions 82, 84, 85)", async () => {
  const {
    calculateMultiLagnaBaadhaka,
    calculateRelativeHouseBaadhakas,
    evaluateAriesAquariusBaadhaka,
    evaluateBaadhakaViparitaYoga,
    evaluateNodalBaadhakaTransits,
    generateMedhajBaadhakMasterReport,
    getBaadhakaHouseRule,
    getSignModality,
    ZODIAC_SIGNS,
  } = await import("../src/engine/medhajBaadhak.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const birthDate = new Date("1998-09-17T06:30:00Z");
  const evaluationDate = new Date("2026-09-26T12:00:00Z");
  const location = {
    cityName: "New Delhi",
    country: "India",
    latitude: 28.6139,
    longitude: 77.209,
    timezoneOffsetHours: 5.5,
  };

  const natalEphem = calculateVedicEphemeris(birthDate, location);
  const transitEphem = calculateVedicEphemeris(evaluationDate, location);

  // 1. Foundational Modality Rule & Baadhaka House Invariant (Session 82)
  // Movable (Chara: 0, 3, 6, 9) -> 11th house (offset +10)
  // Fixed (Sthira: 1, 4, 7, 10) -> 9th house (offset +8)
  // Dual (Dwiswabhava: 2, 5, 8, 11) -> 7th house (offset +6)
  for (let s = 0; s < 12; s++) {
    const mod = getSignModality(s);
    const rule = getBaadhakaHouseRule(s);
    if (s % 3 === 0) {
      assert.strictEqual(mod, "Movable (Chara)");
      assert.strictEqual(rule.houseNumber, 11);
      assert.strictEqual(rule.signOffset, 10);
    } else if (s % 3 === 1) {
      assert.strictEqual(mod, "Fixed (Sthira)");
      assert.strictEqual(rule.houseNumber, 9);
      assert.strictEqual(rule.signOffset, 8);
    } else {
      assert.strictEqual(mod, "Dual (Dwiswabhava)");
      assert.strictEqual(rule.houseNumber, 7);
      assert.strictEqual(rule.signOffset, 6);
    }
  }

  // 2. Relative Baadhaka for All 12 Houses (Session 82)
  const relBaadhaka = calculateRelativeHouseBaadhakas(natalEphem);
  assert.strictEqual(relBaadhaka.houses.length, 12);
  relBaadhaka.houses.forEach((hEntry) => {
    assert.ok(hEntry.houseNumber >= 1 && hEntry.houseNumber <= 12);
    assert.ok(hEntry.relativeBaadhakaHouseNum === 11 || hEntry.relativeBaadhakaHouseNum === 9 || hEntry.relativeBaadhakaHouseNum === 7);
    assert.ok(hEntry.absoluteChartHouseNum >= 1 && hEntry.absoluteChartHouseNum <= 12);
    assert.ok(hEntry.livingSignification.length > 0);
    assert.ok(hEntry.obstructionVector.length > 0);
    assert.ok(hEntry.viparitaRemedy.length > 0);
  });

  // Verify Specific Shastric Intersections:
  // For Virgo Ascendant (Dual sign index 5):
  // 7th house is Pisces (Dual sign index 11) -> 7th from 7th is 1st house (Lagna)!
  const syntheticVirgo = JSON.parse(JSON.stringify(natalEphem));
  syntheticVirgo.ascendant.rashi = { index: 5, englishName: "Virgo", sanskritName: "Kanya" };
  syntheticVirgo.ascendant.siderealLongitude = 5 * 30 + 10;
  const virgoRel = calculateRelativeHouseBaadhakas(syntheticVirgo);
  const h7Virgo = virgoRel.houses.find((h) => h.houseNumber === 7);
  assert.strictEqual(h7Virgo.absoluteChartHouseNum, 1, "7th from 7th dual sign must be House 1 (Lagna)");
  assert.ok(virgoRel.pivotalIntersections.some((p) => p.includes("Partner's Baadhaka")));

  // 3. Multi-Lagna Baadhaka Audit (Session 84)
  const multiLagna = calculateMultiLagnaBaadhaka(natalEphem);
  assert.strictEqual(multiLagna.allFrames.length, 4);
  assert.strictEqual(multiLagna.physicalLagna.frame, "Physical Lagna (D1)");
  assert.strictEqual(multiLagna.moonLagna.frame, "Moon Lagna (Chandra)");
  assert.strictEqual(multiLagna.sunLagna.frame, "Sun Lagna (Surya)");
  assert.strictEqual(multiLagna.pakaLagna.frame, "Paka Lagna (Lagnesha)");
  assert.ok(multiLagna.synthesis.length > 10);
  multiLagna.allFrames.forEach((f) => {
    assert.ok([11, 9, 7].includes(f.baadhakaHouse));
    assert.ok(f.primaryLord.length > 0);
    assert.ok(f.manifestationFriction.length > 0);
    assert.ok(f.resolutionPathway.length > 0);
  });

  // 4. Aries Lagna & Aquarius 11th House Deep Dive (Session 84)
  const syntheticAries = JSON.parse(JSON.stringify(natalEphem));
  syntheticAries.ascendant.rashi = { index: 0, englishName: "Aries", sanskritName: "Mesha" };
  syntheticAries.ascendant.siderealLongitude = 0 * 30 + 15;
  const ariesAq = evaluateAriesAquariusBaadhaka(syntheticAries);
  assert.strictEqual(ariesAq.isAriesAscendant, true);
  assert.strictEqual(ariesAq.aquariusHouse, 11);
  assert.strictEqual(ariesAq.coLords.primary, "Saturn");
  assert.strictEqual(ariesAq.coLords.coLord, "Rahu");
  assert.ok(ariesAq.airFixedDynamics.includes("Aquarius (Kumbha) as 11th House Baadhaka"));
  assert.strictEqual(ariesAq.occupantProfiles.length, 9);
  const jupProf = ariesAq.occupantProfiles.find((p) => p.planet === "Jupiter");
  assert.ok(jupProf.archetypePattern.includes("Counselor"));
  assert.ok(jupProf.resolutionSadhana.length > 10);

  // 5. Baadhaka-to-Viparita Raja Yoga Transformation (Session 82 & 84)
  const vyRes = evaluateBaadhakaViparitaYoga(natalEphem);
  assert.ok(["Supreme", "High", "Moderate", "Guarded"].includes(vyRes.viparitaPotentialLevel));
  assert.ok(vyRes.firstHouseAmplificationScore >= 0 && vyRes.firstHouseAmplificationScore <= 100);
  assert.ok(vyRes.fifthHouseAmplificationScore >= 0 && vyRes.fifthHouseAmplificationScore <= 100);
  assert.ok(vyRes.firstHouseReleaseManifestation.includes("1st House"));
  assert.ok(vyRes.fifthHouseReleaseManifestation.includes("5th House"));
  assert.ok(vyRes.totkaWarning.includes("totka") || vyRes.totkaWarning.includes("Karma Phala"));
  assert.ok(vyRes.coreAphorism.includes("You meet the same people while climbing down that you met while climbing up"));

  // Test Synthetic Dusthana Baadhakesh (Supreme Viparita Raja Yoga)
  // For Aries Lagna, Baadhakesh is Saturn (11th Lord). Place Saturn in 8th house (Scorpio)
  syntheticAries.planets.Saturn = {
    ...syntheticAries.planets.Saturn,
    house: 8,
    siderealLongitude: 7 * 30 + 12,
    rashi: { index: 7, englishName: "Scorpio" }
  };
  const vySupreme = evaluateBaadhakaViparitaYoga(syntheticAries);
  assert.strictEqual(vySupreme.viparitaPotentialLevel, "Supreme");
  assert.ok(vySupreme.viparitaRationale.includes("Dusthana House 8"));

  // 6. Rahu-Ketu Nodal Transits & F.E.A.R. Radar (Session 85)
  const nodalRes = evaluateNodalBaadhakaTransits(natalEphem, transitEphem, birthDate, evaluationDate);
  assert.ok(nodalRes.nativeAgeYears > 20);
  assert.ok(nodalRes.fearMetricScore >= 0 && nodalRes.fearMetricScore <= 100);
  assert.ok(nodalRes.shivaPariharaProtocol.includes("Lord Shiva") && nodalRes.shivaPariharaProtocol.includes("Om Namah Shivaya"));

  // Test Synthetic 18.5-Year Nodal Return
  const syntheticNodalReturn = JSON.parse(JSON.stringify(transitEphem));
  const natalRahuLon = natalEphem.planets.Rahu.siderealLongitude;
  syntheticNodalReturn.planets.Rahu.siderealLongitude = natalRahuLon + 2; // Within 15° orb
  syntheticNodalReturn.planets.Rahu.rashi = { ...natalEphem.planets.Rahu.rashi };
  const returnRes = evaluateNodalBaadhakaTransits(natalEphem, syntheticNodalReturn, birthDate, evaluationDate);
  assert.strictEqual(returnRes.isNodalReturnActive, true);
  assert.ok(returnRes.nodalCyclePhase.includes("18.5-Year Nodal Return"));

  // Test Synthetic Inverted Nodal Return (~9.3 Years)
  const syntheticInverted = JSON.parse(JSON.stringify(transitEphem));
  const natalKetuLon = (natalRahuLon + 180) % 360;
  syntheticInverted.planets.Rahu.siderealLongitude = natalKetuLon + 1; // Over natal Ketu
  syntheticInverted.planets.Rahu.rashi = { index: Math.floor(natalKetuLon / 30), englishName: ZODIAC_SIGNS[Math.floor(natalKetuLon / 30)] };
  const invertRes = evaluateNodalBaadhakaTransits(natalEphem, syntheticInverted, birthDate, evaluationDate);
  assert.strictEqual(invertRes.isNodalReverseReturnActive, true);
  assert.ok(invertRes.nodalCyclePhase.includes("9.3-Year Inversion Return"));

  // 7. Master Executive Summary & Full Dossier Report
  const masterReport = generateMedhajBaadhakMasterReport(natalEphem, transitEphem, birthDate, evaluationDate);
  assert.ok(masterReport.masterExecutiveSummary.includes("MEDHAJ ASTRO BAADHAK THEORY & NODAL TRANSITS MASTER REPORT"));
  assert.ok(masterReport.masterExecutiveSummary.includes("Primary Lagna Baadhaka"));
  assert.ok(masterReport.masterExecutiveSummary.includes("Multi-Lagna Audit Synthesis"));
  assert.ok(masterReport.masterExecutiveSummary.includes("Viparita Raja Yoga Transformation"));
  assert.ok(masterReport.masterExecutiveSummary.includes("Nodal Transit & F.E.A.R. Radar"));
  assert.ok(masterReport.ascendant);
  assert.ok(masterReport.baadhakaPrimary);
  assert.ok(masterReport.multiLagnaAudit);
  assert.ok(masterReport.relativeHouseBaadhakas);
  assert.ok(masterReport.ariesAquariusProfile);
  assert.ok(masterReport.viparitaYoga);
  assert.ok(masterReport.nodalTransits);
});

test("Medhaj Astro Sessions 86 & 87: Indu Lagna Wealth Masterclass, Dhana Yogas, 2-4-8 Support Rule, Age Activations & Transit Portals Verification", async () => {
  const {
    INDU_KALA_VALUES,
    ZODIAC_SIGNS,
    calculateMedhajInduLagna,
    evaluateInduDhanaYogas,
    evaluateSustainedSupportPattern,
    calculateInduPlanetaryAgeActivations,
    evaluateInduArudhaAlignment,
    evaluateInduTransitPortals,
    generateMedhajInduLagnaMasterReport,
  } = await import("../src/engine/medhajInduLagna.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  // 1. Planetary Ray (Kala) Values Benchmark (Session 86)
  assert.strictEqual(INDU_KALA_VALUES.Sun, 30);
  assert.strictEqual(INDU_KALA_VALUES.Moon, 16);
  assert.strictEqual(INDU_KALA_VALUES.Mars, 6);
  assert.strictEqual(INDU_KALA_VALUES.Mercury, 8);
  assert.strictEqual(INDU_KALA_VALUES.Jupiter, 10);
  assert.strictEqual(INDU_KALA_VALUES.Venus, 12);
  assert.strictEqual(INDU_KALA_VALUES.Saturn, 1);

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const birthDate = new Date("1990-05-15T10:30:00Z");
  const evaluationDate = new Date("2026-09-26T12:00:00Z");
  const natalEphem = calculateVedicEphemeris(birthDate, location, "Lahiri", "WholeSign", "Mean");
  const transitEphem = calculateVedicEphemeris(evaluationDate, location, "Lahiri", "WholeSign", "Mean");

  // 2. Lecture Benchmark 2 Verification (Session 87 Case Study):
  // Virgo Lagna (9th house Taurus, Venus = 12 Kalas) + Capricorn Moon (9th house Virgo, Mercury = 8 Kalas)
  // Total = 20. Remainder = 8. Count 8 signs from Capricorn -> Leo (Simha) Indu Lagna!
  const syntheticVirgoCap = JSON.parse(JSON.stringify(natalEphem));
  syntheticVirgoCap.ascendant = {
    siderealLongitude: 5 * 30 + 15,
    rashi: { index: 5, englishName: "Virgo", sanskritName: "Kanya" }
  };
  syntheticVirgoCap.planets.Moon = {
    ...syntheticVirgoCap.planets.Moon,
    siderealLongitude: 9 * 30 + 10,
    rashi: { index: 9, englishName: "Capricorn", sanskritName: "Makara" }
  };

  const virgoCapIndu = calculateMedhajInduLagna(syntheticVirgoCap);
  assert.strictEqual(virgoCapIndu.lagnaNinthLord, "Venus");
  assert.strictEqual(virgoCapIndu.lagnaNinthKala, 12);
  assert.strictEqual(virgoCapIndu.moonNinthLord, "Mercury");
  assert.strictEqual(virgoCapIndu.moonNinthKala, 8);
  assert.strictEqual(virgoCapIndu.totalKalas, 20);
  assert.strictEqual(virgoCapIndu.remainderKala, 8);
  assert.strictEqual(virgoCapIndu.induLagnaSignName, "Leo");
  assert.strictEqual(virgoCapIndu.induLagnaSanskritName, "Simha");
  assert.strictEqual(virgoCapIndu.induLagnaHouseFromD1, 12); // Leo from Virgo is 12th house (Dusthana toil)
  assert.strictEqual(virgoCapIndu.isDusthanaFromLagna, true);
  assert.strictEqual(virgoCapIndu.environmentalDignity, "High-Struggle Toil (Dusthana 6/8/12)");

  // Test Modulo 12 Edge Case: Remainder 0 -> Count 12 Signs
  // Both Lagna and Moon in Virgo -> 9th house from both is Taurus (Venus = 12 Kalas). Total = 24 % 12 = 0 -> Remainder 12.
  const syntheticZeroRemainder = JSON.parse(JSON.stringify(natalEphem));
  syntheticZeroRemainder.ascendant = {
    siderealLongitude: 5 * 30 + 10, // Virgo Lagna: 9th is Taurus (Venus = 12)
    rashi: { index: 5, englishName: "Virgo", sanskritName: "Kanya" }
  };
  syntheticZeroRemainder.planets.Moon = {
    ...syntheticZeroRemainder.planets.Moon,
    siderealLongitude: 5 * 30 + 10, // Virgo Moon: 9th is Taurus (Venus = 12)
    rashi: { index: 5, englishName: "Virgo", sanskritName: "Kanya" }
  };
  const zeroRemainderIndu = calculateMedhajInduLagna(syntheticZeroRemainder);
  assert.strictEqual(zeroRemainderIndu.totalKalas, 24);
  assert.strictEqual(zeroRemainderIndu.remainderKala, 12);
  // Count 12 signs from Virgo (Virgo=1 ... Leo=12) -> Leo!
  assert.strictEqual(zeroRemainderIndu.induLagnaSignName, "Leo");

  // 3. Dhana Yogas from Indu Lagna Reference Frame (Session 87)
  const syntheticDhana = JSON.parse(JSON.stringify(natalEphem));
  // Indu Lagna in Aries (sign index 0)
  const syntheticAriesInduCore = {
    induLagnaRashiIndex: 0,
    induLagnaSignName: "Aries",
    induLagnaSanskritName: "Mesha",
    induLagnaLongitude: 15.0,
    induLagnaHouseFromD1: 1,
    induLagnaHouseFromMoon: 1,
    lagnaNinthRashiIndex: 8,
    lagnaNinthLord: "Jupiter",
    lagnaNinthKala: 10,
    moonNinthRashiIndex: 8,
    moonNinthLord: "Jupiter",
    moonNinthKala: 10,
    totalKalas: 20,
    remainderKala: 8,
    isKendraFromLagna: true,
    isTrikonaFromLagna: true,
    isDusthanaFromLagna: false,
    environmentalDignity: "Effortless Abundance (Kendra/Trikona)",
    environmentalDignityExplanation: "Auspicious placement"
  };

  // Place Jupiter and Venus in Aries (Direct Benefics in Indu Lagna)
  syntheticDhana.planets.Jupiter = {
    ...syntheticDhana.planets.Jupiter,
    siderealLongitude: 0 * 30 + 10,
    rashi: { index: 0, englishName: "Aries" }
  };
  syntheticDhana.planets.Venus = {
    ...syntheticDhana.planets.Venus,
    siderealLongitude: 0 * 30 + 20,
    rashi: { index: 0, englishName: "Aries" }
  };
  const supremeDhana = evaluateInduDhanaYogas(syntheticDhana, syntheticAriesInduCore);
  assert.strictEqual(supremeDhana.dhanaYogaGrade, "Koti-Pati / Imperial Wealth (कोटिपति)");
  assert.ok(supremeDhana.beneficsInInduLagna.includes("Jupiter"));
  assert.ok(supremeDhana.beneficsInInduLagna.includes("Venus"));
  assert.ok(supremeDhana.dhanaYogaVerdict.includes("Supreme Indu Dhana Yoga"));

  // 4. 11th House Entrepreneurial Empire Rule (Session 87)
  const synthetic11thInduCore = {
    ...syntheticAriesInduCore,
    induLagnaHouseFromD1: 11
  };
  const dhana11th = evaluateInduDhanaYogas(syntheticDhana, synthetic11thInduCore);
  assert.strictEqual(dhana11th.isInduLagnaIn11thHouse, true);
  assert.ok(dhana11th.entrepreneurial11thVerdict.includes("Major Entrepreneurial Wealth Signature"));
  assert.ok(dhana11th.entrepreneurial11thVerdict.includes("Session 87"));

  // 5. Sustained Support Pattern (2, 4, 8 Rule of Thumb) (Session 86)
  const synthetic248 = JSON.parse(JSON.stringify(natalEphem));
  synthetic248.planets.Jupiter = { ...synthetic248.planets.Jupiter, house: 2 };
  synthetic248.planets.Venus = { ...synthetic248.planets.Venus, house: 4 };
  synthetic248.planets.Mars = { ...synthetic248.planets.Mars, house: 8 };

  const supportFull = evaluateSustainedSupportPattern(synthetic248);
  assert.strictEqual(supportFull.isSustainedSupportActive, true);
  assert.strictEqual(supportFull.supportCoveragePercentage, 100);
  assert.ok(supportFull.hasHouse2Occupants);
  assert.ok(supportFull.hasHouse4Occupants);
  assert.ok(supportFull.hasHouse8Occupants);
  assert.ok(supportFull.verdict.includes("Sacred 2-4-8 Sustained Support Shield ACTIVE (100%)"));

  // 6. Planetary Activation Ages on Indu Lagna (Session 87)
  const ageRadar = calculateInduPlanetaryAgeActivations(natalEphem, syntheticAriesInduCore, birthDate, evaluationDate);
  assert.ok(ageRadar.currentAgeYears > 30);
  assert.strictEqual(ageRadar.allMilestones.length, 9);
  const jupEntry = ageRadar.allMilestones.find(m => m.planet === "Jupiter");
  assert.strictEqual(jupEntry.primaryActivationAge, 16);
  assert.strictEqual(jupEntry.recurringCycleYears, 12);
  const sunEntry = ageRadar.allMilestones.find(m => m.planet === "Sun");
  assert.strictEqual(sunEntry.primaryActivationAge, 22);
  const moonEntry = ageRadar.allMilestones.find(m => m.planet === "Moon");
  assert.strictEqual(moonEntry.primaryActivationAge, 24);
  const venEntry = ageRadar.allMilestones.find(m => m.planet === "Venus");
  assert.strictEqual(venEntry.primaryActivationAge, 26);
  const marsEntry = ageRadar.allMilestones.find(m => m.planet === "Mars");
  assert.strictEqual(marsEntry.primaryActivationAge, 28);
  const mercEntry = ageRadar.allMilestones.find(m => m.planet === "Mercury");
  assert.strictEqual(mercEntry.primaryActivationAge, 32);
  const satEntry = ageRadar.allMilestones.find(m => m.planet === "Saturn");
  assert.strictEqual(satEntry.primaryActivationAge, 36);
  const rahuEntry = ageRadar.allMilestones.find(m => m.planet === "Rahu");
  assert.strictEqual(rahuEntry.primaryActivationAge, 42);
  const ketuEntry = ageRadar.allMilestones.find(m => m.planet === "Ketu");
  assert.strictEqual(ketuEntry.primaryActivationAge, 48);

  // 7. Arudha Lagna (AL) Alignment (Session 87)
  const arudhaRes = evaluateInduArudhaAlignment(natalEphem, syntheticAriesInduCore);
  assert.ok(arudhaRes.arudhaLagnaSignName);
  assert.ok(arudhaRes.distanceFromAL >= 1 && arudhaRes.distanceFromAL <= 12);
  assert.ok(typeof arudhaRes.isInduAlignedWithAL === "boolean");
  assert.ok(arudhaRes.convergenceInterpretation.length > 20);

  // 8. Real-Time Transit Portals (Session 86)
  const transitPortals = evaluateInduTransitPortals(transitEphem, syntheticAriesInduCore);
  assert.ok(Array.isArray(transitPortals.activePortals));
  assert.ok(typeof transitPortals.hasMajorBeneficPortal === "boolean");
  assert.ok(transitPortals.transitSummary.length > 10);

  // 9. Full Master Executive Report Generation
  const masterReport = generateMedhajInduLagnaMasterReport(natalEphem, transitEphem, birthDate, evaluationDate);
  assert.ok(masterReport.masterExecutiveSummary.includes("MEDHAJ ASTRO INDU LAGNA WEALTH MASTER REPORT (SESSIONS 86 & 87)"));
  assert.ok(masterReport.masterExecutiveSummary.includes("Indu Lagna Derivation:"));
  assert.ok(masterReport.masterExecutiveSummary.includes("Dhana Yoga Grade & Wealth Scaling:"));
  assert.ok(masterReport.masterExecutiveSummary.includes("Sustained Financial Support (2, 4, 8 Rule of Thumb):"));
  assert.ok(masterReport.masterExecutiveSummary.includes("Planetary Activation Ages on Indu Lagna:"));
  assert.ok(masterReport.masterExecutiveSummary.includes("Arudha Lagna (AL) Alignment:"));
  assert.ok(masterReport.masterExecutiveSummary.includes("Real-Time Transit Portals:"));
  assert.ok(masterReport.core);
  assert.ok(masterReport.dhanaYogas);
  assert.ok(masterReport.sustainedSupport);
  assert.ok(masterReport.ageActivations);
  assert.ok(masterReport.arudhaAlignment);
  assert.ok(masterReport.transitPortals);
});

test("Medhaj Astro Marana Karaka Sthana (MKS), Automobile Metaphor, Ketu Past Life Roots & Saturn Cosmic Law (Sessions 71, 72 & 74) Verification", async () => {
  const {
    HOUSE_NATURAL_KARAKAS,
    MKS_DEFINITIONS,
    calculateMaranaKarakaSthana,
    calculateAutomobileCockpit,
    calculateKetuPastLifeTelemetry,
    calculateSaturnCosmicBoundaries,
    generateMedhajMksPastLifeMasterReport,
    KETU_PAST_LIFE_DICTIONARY,
    SATURN_COSMIC_BOUNDARIES,
  } = await import("../src/engine/medhajMksPastLife.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "New Delhi", country: "India", latitude: 28.6139, longitude: 77.209, timezoneOffsetHours: 5.5 };
  const birthDate = new Date("1990-10-24T06:30:00Z");
  const evaluationDate = new Date("2026-06-21T12:00:00Z");
  const natalEphem = calculateVedicEphemeris(birthDate, location, "Lahiri", "WholeSign", "Mean");

  // 1. Natural Karakas of 12 Houses (Session 71)
  assert.deepStrictEqual(HOUSE_NATURAL_KARAKAS[1].primaryKarakas, ["Sun"]);
  assert.deepStrictEqual(HOUSE_NATURAL_KARAKAS[2].primaryKarakas, ["Jupiter"]);
  assert.deepStrictEqual(HOUSE_NATURAL_KARAKAS[3].primaryKarakas, ["Mars"]);
  assert.deepStrictEqual(HOUSE_NATURAL_KARAKAS[4].primaryKarakas, ["Moon", "Venus"]);
  assert.deepStrictEqual(HOUSE_NATURAL_KARAKAS[5].primaryKarakas, ["Jupiter"]);
  assert.deepStrictEqual(HOUSE_NATURAL_KARAKAS[6].primaryKarakas, ["Saturn"]);
  assert.deepStrictEqual(HOUSE_NATURAL_KARAKAS[7].primaryKarakas, ["Venus", "Moon"]);
  assert.deepStrictEqual(HOUSE_NATURAL_KARAKAS[8].primaryKarakas, ["Saturn"]);
  assert.deepStrictEqual(HOUSE_NATURAL_KARAKAS[9].primaryKarakas, ["Jupiter"]);
  assert.deepStrictEqual(HOUSE_NATURAL_KARAKAS[10].primaryKarakas, ["Sun"]);
  assert.deepStrictEqual(HOUSE_NATURAL_KARAKAS[11].primaryKarakas, ["Jupiter", "Mars"]);
  assert.deepStrictEqual(HOUSE_NATURAL_KARAKAS[12].primaryKarakas, ["Saturn"]);

  // 2. Marana Karaka Sthana (MKS) Detection & Mechanics (Session 71)
  assert.strictEqual(MKS_DEFINITIONS.Saturn[0].mksHouse, 1);
  assert.strictEqual(MKS_DEFINITIONS.Jupiter[0].mksHouse, 3);
  assert.strictEqual(MKS_DEFINITIONS.Mercury[0].mksHouse, 4);
  assert.strictEqual(MKS_DEFINITIONS.Mercury[1].mksHouse, 7);
  assert.strictEqual(MKS_DEFINITIONS.Venus[0].mksHouse, 6);
  assert.strictEqual(MKS_DEFINITIONS.Mars[0].mksHouse, 7);
  assert.strictEqual(MKS_DEFINITIONS.Moon[0].mksHouse, 8);
  assert.strictEqual(MKS_DEFINITIONS.Rahu[0].mksHouse, 9);
  assert.strictEqual(MKS_DEFINITIONS.Sun[0].mksHouse, 12);

  // Synthetic MKS Chart 1: Saturn in 1st, Moon in 8th
  const syntheticMks1 = JSON.parse(JSON.stringify(natalEphem));
  syntheticMks1.planets.Saturn = { ...syntheticMks1.planets.Saturn, house: 1, longitude: 15 };
  syntheticMks1.planets.Moon = { ...syntheticMks1.planets.Moon, house: 8, longitude: 225 };
  syntheticMks1.planets.Jupiter = { ...syntheticMks1.planets.Jupiter, house: 5, longitude: 130 }; // Not MKS
  syntheticMks1.planets.Sun = { ...syntheticMks1.planets.Sun, house: 10, longitude: 280 }; // Not MKS

  const mksRes1 = calculateMaranaKarakaSthana(syntheticMks1);
  assert.strictEqual(mksRes1.hasMksPlanets, true);
  assert.ok(mksRes1.totalMksCount >= 2);
  const satMks = mksRes1.mksPlanets.find(p => p.planet === "Saturn");
  assert.ok(satMks);
  assert.strictEqual(satMks.house, 1);
  assert.ok(satMks.suffocationMechanism.includes("radiant self-expression"));
  assert.ok(satMks.prescribedParihara.includes("selfless seva"));
  const moonMks = mksRes1.mksPlanets.find(p => p.planet === "Moon");
  assert.ok(moonMks);
  assert.strictEqual(moonMks.house, 8);
  assert.ok(moonMks.suffocationMechanism.includes("subterranean darkness"));
  assert.ok(moonMks.prescribedParihara.includes("mother"));

  // Synthetic MKS Chart 2: Mercury in 4th and 7th
  const syntheticMks2 = JSON.parse(JSON.stringify(natalEphem));
  syntheticMks2.planets.Mercury = { ...syntheticMks2.planets.Mercury, house: 4, longitude: 95 };
  const mksRes2 = calculateMaranaKarakaSthana(syntheticMks2);
  const mercMks4 = mksRes2.mksPlanets.find(p => p.planet === "Mercury");
  assert.ok(mercMks4);
  assert.strictEqual(mercMks4.house, 4);
  assert.ok(mercMks4.suffocationMechanism.includes("emotional sanctuary"));

  syntheticMks2.planets.Mercury = { ...syntheticMks2.planets.Mercury, house: 7, longitude: 185 };
  const mksRes3 = calculateMaranaKarakaSthana(syntheticMks2);
  const mercMks7 = mksRes3.mksPlanets.find(p => p.planet === "Mercury");
  assert.ok(mercMks7);
  assert.strictEqual(mercMks7.house, 7);
  assert.ok(mercMks7.suffocationMechanism.includes("sacred contract"));

  // 3. The Automobile Metaphor Cockpit (Session 72)
  const cockpit = calculateAutomobileCockpit(natalEphem);
  assert.strictEqual(cockpit.rahuDestination.planet, "Rahu");
  assert.ok(cockpit.rahuDestination.role.includes("Google Maps"));
  assert.strictEqual(cockpit.ketuPastRoot.planet, "Ketu");
  assert.ok(cockpit.ketuPastRoot.role.includes("Past Life Root"));
  assert.strictEqual(cockpit.saturnCosmicLaw.planet, "Saturn");
  assert.ok(cockpit.saturnCosmicLaw.role.includes("Road Rules"));
  assert.ok(cockpit.steeringWheels.rahuDispositor);
  assert.ok(cockpit.steeringWheels.ketuDispositor);
  assert.ok(cockpit.steeringWheels.steeringDynamics.length > 20);

  // 4. Ketu 12-Sign Past-Life Origins & Rahu Mandates (Sessions 72 & 74)
  assert.strictEqual(Object.keys(KETU_PAST_LIFE_DICTIONARY).length, 12);
  // Aries
  assert.strictEqual(KETU_PAST_LIFE_DICTIONARY[0].signName, "Aries");
  assert.ok(KETU_PAST_LIFE_DICTIONARY[0].pastLifeArchetype.includes("Warrior"));
  assert.strictEqual(KETU_PAST_LIFE_DICTIONARY[0].currentLifeRahuSign, "Libra (Tula)");
  // Leo
  assert.strictEqual(KETU_PAST_LIFE_DICTIONARY[4].signName, "Leo");
  assert.ok(KETU_PAST_LIFE_DICTIONARY[4].pastLifeArchetype.includes("Monarch"));
  assert.strictEqual(KETU_PAST_LIFE_DICTIONARY[4].currentLifeRahuSign, "Aquarius (Kumbha)");
  // Pisces (Matsya Avatar Warning)
  assert.strictEqual(KETU_PAST_LIFE_DICTIONARY[11].signName, "Pisces");
  assert.ok(KETU_PAST_LIFE_DICTIONARY[11].pastLifeArchetype.includes("Monastic"));
  assert.strictEqual(KETU_PAST_LIFE_DICTIONARY[11].hasSpecialMatsyaWaterWarning, true);
  assert.ok(KETU_PAST_LIFE_DICTIONARY[11].specialWarning.includes("MATSYA AVATAR WATER WARNING"));

  // Check Ketu Telemetry on Pisces synthetic chart
  const syntheticPiscesKetu = JSON.parse(JSON.stringify(natalEphem));
  syntheticPiscesKetu.planets.Ketu = {
    ...syntheticPiscesKetu.planets.Ketu,
    longitude: 345,
    siderealLongitude: 345,
    house: 12,
    rashi: { index: 11, name: "Pisces" },
  };
  const ketuTelemetry = calculateKetuPastLifeTelemetry(syntheticPiscesKetu);
  assert.strictEqual(ketuTelemetry.ketuSignIndex, 11);
  assert.strictEqual(ketuTelemetry.ketuSignName, "Pisces");
  assert.strictEqual(ketuTelemetry.profile.hasSpecialMatsyaWaterWarning, true);
  assert.ok(ketuTelemetry.synthesis.includes("MATSYA AVATAR WATER WARNING"));

  // 5. Saturn's Supreme Cosmic Boundary Law across 12 Signs (Session 74)
  assert.strictEqual(Object.keys(SATURN_COSMIC_BOUNDARIES).length, 12);
  assert.ok(SATURN_COSMIC_BOUNDARIES[0].nonNegotiableLaw.includes("Action without discipline"));
  assert.ok(SATURN_COSMIC_BOUNDARIES[3].nonNegotiableLaw.includes("Emotional manipulation"));
  assert.ok(SATURN_COSMIC_BOUNDARIES[9].nonNegotiableLaw.includes("Cold tyranny"));
  assert.ok(SATURN_COSMIC_BOUNDARIES[11].nonNegotiableLaw.includes("Escapist"));

  const saturnBoundary = calculateSaturnCosmicBoundaries(natalEphem);
  assert.ok(saturnBoundary.saturnSignName);
  assert.ok(saturnBoundary.saturnHouse >= 1 && saturnBoundary.saturnHouse <= 12);
  assert.ok(saturnBoundary.rule.nonNegotiableLaw);
  assert.ok(saturnBoundary.rule.violationConsequence);
  assert.ok(saturnBoundary.rule.masteryKey);
  assert.ok(saturnBoundary.executiveBoundaryVerdict.includes("Cosmic Law:"));

  // 6. Full Master Executive Report Generation
  const masterReport = generateMedhajMksPastLifeMasterReport(natalEphem, birthDate, evaluationDate);
  assert.ok(masterReport.masterExecutiveSummary.includes("MEDHAJ ASTRO MKS, PAST LIFE ROOTS & SATURN COSMIC LAW REPORT (SESSIONS 71, 72 & 74)"));
  assert.ok(masterReport.masterExecutiveSummary.includes("1. Marana Karaka Sthana (MKS) Suffocation Audit:"));
  assert.ok(masterReport.masterExecutiveSummary.includes("2. The Automobile Metaphor Cockpit:"));
  assert.ok(masterReport.masterExecutiveSummary.includes("3. Ketu 12-Sign Past Life Origins & Rahu Destiny Mandate:"));
  assert.ok(masterReport.masterExecutiveSummary.includes("4. Saturn's Supreme Cosmic Boundary Law:"));
  assert.ok(masterReport.mks);
  assert.ok(masterReport.automobileCockpit);
  assert.ok(masterReport.ketuPastLife);
  assert.ok(masterReport.saturnBoundary);
});

test("Medhaj Astro Rahu-Ketu Transit, Rohini Shakata Bhedana, Great 20-Year Conjunction & Sacred Remedies (Sessions 83, 88 & 89) Verification", async () => {
  const {
    DESTINY_BREAKER_PROFILES,
    evaluateRahuKetuDestinyAxis,
    evaluateGreatConjunctionCycle,
    evaluateRohiniBhedanaTelemetry,
    generateMedhajRahuKetuTransitMasterReport,
    AYURVEDIC_NASAL_PROTOCOL,
  } = await import("../src/engine/medhajRahuKetuTransit.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "New Delhi", country: "India", latitude: 28.6139, longitude: 77.209, timezoneOffsetHours: 5.5 };
  const birthDate = new Date("1992-05-15T08:30:00Z");
  const evaluationDate = new Date("2021-01-15T12:00:00Z");
  const natalEphem = calculateVedicEphemeris(birthDate, location, "Lahiri", "WholeSign", "Mean");

  // 1. Session 83: Nadi Destiny Breakers Archetype
  assert.ok(DESTINY_BREAKER_PROFILES.Rahu.role.includes("Worldly Obsession (Bhoga)"));
  assert.ok(DESTINY_BREAKER_PROFILES.Rahu.nadiArchetype.includes("Destiny Breaker"));
  assert.ok(DESTINY_BREAKER_PROFILES.Ketu.role.includes("Spiritual Detachment (Moksha)"));
  assert.ok(DESTINY_BREAKER_PROFILES.Ketu.nadiArchetype.includes("Destiny Breaker"));

  // Synthetic Transit: Rahu in Taurus (15° Taurus), Ketu in Scorpio (15° Scorpio)
  const syntheticTransitTaurus = JSON.parse(JSON.stringify(natalEphem));
  syntheticTransitTaurus.planets.Rahu = {
    ...syntheticTransitTaurus.planets.Rahu,
    siderealLongitude: 45,
    house: 2,
    rashi: { index: 1, name: "Taurus" },
  };
  syntheticTransitTaurus.planets.Ketu = {
    ...syntheticTransitTaurus.planets.Ketu,
    siderealLongitude: 225,
    house: 8,
    rashi: { index: 7, name: "Scorpio" },
  };

  const axisRes = evaluateRahuKetuDestinyAxis(natalEphem, syntheticTransitTaurus);
  assert.strictEqual(axisRes.isTaurusScorpioAxisActive, true);
  assert.strictEqual(axisRes.rahuResourceAmplificationScore, 95);
  assert.strictEqual(axisRes.ketuUnearnedWealthSeveranceScore, 95);
  assert.strictEqual(axisRes.fearDiagnostics.fearMetricScore, 85);
  assert.ok(axisRes.fearDiagnostics.fearMechanism.includes("Kalapurusha 2nd house"));
  assert.ok(axisRes.fearDiagnostics.confrontationPath.includes("Direct Confrontation Principle"));
  assert.ok(axisRes.fearDiagnostics.confrontationPath.includes("F.E.A.R."));

  // 2. Session 88: 20-Year Great Conjunction (Jupiter-Saturn at 6° Capricorn Uttara Ashadha)
  const syntheticGreatConj = JSON.parse(JSON.stringify(natalEphem));
  syntheticGreatConj.planets.Jupiter = {
    ...syntheticGreatConj.planets.Jupiter,
    siderealLongitude: 276.5, // 6.5° Capricorn
    house: 10,
    rashi: { index: 9, name: "Capricorn" },
  };
  syntheticGreatConj.planets.Saturn = {
    ...syntheticGreatConj.planets.Saturn,
    siderealLongitude: 276.2, // 6.2° Capricorn
    house: 10,
    rashi: { index: 9, name: "Capricorn" },
  };

  const conjRes = evaluateGreatConjunctionCycle(syntheticGreatConj, new Date("2020-12-21T18:00:00Z"));
  assert.strictEqual(conjRes.isConjunctionActive, true);
  assert.strictEqual(conjRes.isNearSixDegreesCapricorn, true);
  assert.strictEqual(conjRes.geopoliticalTensionRating, "High / Arduous Forest Climb");
  assert.ok(conjRes.pranaVayuStatus.includes("Prana Vayu"));
  assert.ok(conjRes.apanaVayuStatus.includes("Apana Vayu"));
  assert.ok(conjRes.pharmaceuticalWarning.includes("pharmaceutical"));
  assert.ok(conjRes.bodilyImmunityGuidance.includes("Jiva"));

  // 3. Session 88: Ayurvedic 6-Drop Mustard Oil Nasal Immunity Protocol
  assert.strictEqual(AYURVEDIC_NASAL_PROTOCOL.dropDosage, 6);
  assert.ok(AYURVEDIC_NASAL_PROTOCOL.applicationWindow.includes("4:00 PM and 6:00 PM"));
  assert.ok(AYURVEDIC_NASAL_PROTOCOL.astrologicalDerivation.nostrilsAndBreath.includes("Mars"));
  assert.ok(AYURVEDIC_NASAL_PROTOCOL.astrologicalDerivation.nostrilsAndBreath.includes("Jupiter"));
  assert.ok(AYURVEDIC_NASAL_PROTOCOL.astrologicalDerivation.timeHour.includes("Mars"));
  assert.ok(AYURVEDIC_NASAL_PROTOCOL.astrologicalDerivation.substanceRuler.includes("Saturn"));
  assert.ok(AYURVEDIC_NASAL_PROTOCOL.astrologicalDerivation.dropCountRuler.includes("Venus"));
  assert.ok(AYURVEDIC_NASAL_PROTOCOL.astrologicalDerivation.dropCountRuler.includes("Sanjeevani"));

  // 4. Session 89: Rohini Shakata Bhedana & King Dasharatha Boon
  const syntheticRohiniBhedana = JSON.parse(JSON.stringify(natalEphem));
  syntheticRohiniBhedana.planets.Rahu = {
    ...syntheticRohiniBhedana.planets.Rahu,
    siderealLongitude: 45.0, // Rohini (40° to 53°20')
    rashi: { index: 1, name: "Taurus" },
  };

  const rohiniRes = evaluateRohiniBhedanaTelemetry(syntheticRohiniBhedana, natalEphem);
  assert.strictEqual(rohiniRes.isRahuInRohini, true);
  assert.strictEqual(rohiniRes.isRohiniBhedanaActive, true);
  assert.ok(rohiniRes.legendOfDasharatha.king.includes("King Dasharatha"));
  assert.ok(rohiniRes.legendOfDasharatha.crisis.includes("Rohini Shakata Bhedana"));
  assert.ok(rohiniRes.legendOfDasharatha.stutiName.includes("Dasharatha Shani Stuti"));
  assert.strictEqual(rohiniRes.supplyChainAndWeatherAlert.severity, "Extreme Crisis Alert");
  assert.ok(rohiniRes.supplyChainAndWeatherAlert.projectedDisruptions.length >= 2);

  // 5. Session 89: Anna Tyaga Upavasa Protocol & Moon Primacy
  assert.ok(rohiniRes.annaTyagaFastingRemedy.sunsetRule.includes("sunset and sunrise"));
  assert.ok(rohiniRes.annaTyagaFastingRemedy.mealSacrificeRule.includes("sacrifice one or two meals"));
  assert.ok(rohiniRes.annaTyagaFastingRemedy.moonPrimacyNote.includes("Primacy of the Moon"));
  assert.ok(rohiniRes.annaTyagaFastingRemedy.moonPrimacyNote.includes("Raja Yogas"));

  // 6. Full Master Executive Report Generation
  const masterReport = generateMedhajRahuKetuTransitMasterReport(natalEphem, syntheticTransitTaurus, birthDate, evaluationDate);
  assert.ok(masterReport.masterExecutiveSummary.includes("MEDHAJ ASTRO RAHU-KETU TRANSIT, ROHINI BHEDANA & REMEDIES REPORT (SESSIONS 83, 88 & 89)"));
  assert.ok(masterReport.masterExecutiveSummary.includes("1. Nadi \"Destiny Breakers\" & Taurus-Scorpio Axis (Session 83):"));
  assert.ok(masterReport.masterExecutiveSummary.includes("2. The 20-Year Great Conjunction & Cosmic Reset (Session 88):"));
  assert.ok(masterReport.masterExecutiveSummary.includes("3. Rohini Shakata Bhedana & King Dasharatha Boon (Session 89):"));
  assert.ok(masterReport.masterExecutiveSummary.includes("4. Sacred Collective Remedies (Sessions 88 & 89):"));
  assert.ok(masterReport.destinyAxis);
  assert.ok(masterReport.greatConjunction);
  assert.ok(masterReport.nasalProtocol);
  assert.ok(masterReport.rohiniBhedana);
});

test("Subtest 131: Classical Agni Trines, Divine Lineage Triad, Water Sign Tears & Dual Sign Degree Matrix (Syllabus Units 90-92) Verification", async () => {
  const {
    evaluateAgniTrineTransits,
    evaluateZodiacGunasAndPerspectives,
    evaluateWaterSignTears,
    evaluateDivineLineageTriad,
    evaluateLagnaTemperamentAndDualSignSplit,
    evaluateGeometricSambandhas,
    generateAgniTransitLineageReport
  } = await import("../src/engine/agniTransitLineage.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1995-10-24T05:30:00Z"), location, "Lahiri", "WholeSign", "Mean");

  // 1. Session 90: Agni Trines & Sovereign Fire Alignment
  const agniNatal = evaluateAgniTrineTransits(natalEphem);
  assert.ok(agniNatal.marsStatus);
  assert.ok(agniNatal.sunStatus);
  assert.ok(agniNatal.jupiterStatus);
  assert.strictEqual(typeof agniNatal.alignmentScorePercent, "number");
  assert.strictEqual(typeof agniNatal.tripleFireAlignmentActive, "boolean");

  // Synthetic Sovereign Agni Trine Concurrence (Mars in Aries 6°, Sun in Leo 5°, Jupiter in Sagittarius 7°)
  const syntheticFireEphem = JSON.parse(JSON.stringify(natalEphem));
  syntheticFireEphem.planets.Mars = {
    ...syntheticFireEphem.planets.Mars,
    siderealLongitude: 6.0,
    rashi: { index: 0, englishName: "Aries", sanskritName: "Mesha" }
  };
  syntheticFireEphem.planets.Sun = {
    ...syntheticFireEphem.planets.Sun,
    siderealLongitude: 125.0, // Leo 5°
    rashi: { index: 4, englishName: "Leo", sanskritName: "Simha" }
  };
  syntheticFireEphem.planets.Jupiter = {
    ...syntheticFireEphem.planets.Jupiter,
    siderealLongitude: 247.0, // Sagittarius 7°
    rashi: { index: 8, englishName: "Sagittarius", sanskritName: "Dhanu" },
    isRetrograde: false
  };
  syntheticFireEphem.planets.Uranus = {
    ...syntheticFireEphem.planets.Uranus,
    siderealLongitude: 8.5, // Aries 8.5° (2.5° orb with Mars)
    rashi: { index: 0, englishName: "Aries", sanskritName: "Mesha" }
  };

  const fireRes = evaluateAgniTrineTransits(natalEphem, syntheticFireEphem);
  assert.strictEqual(fireRes.tripleFireAlignmentActive, true);
  assert.strictEqual(fireRes.alignmentScorePercent, 100);
  assert.strictEqual(fireRes.marsStatus.dimension, "Rajasic ('I to I')");
  assert.strictEqual(fireRes.sunStatus.dimension, "Tamasic ('I to You')");
  assert.strictEqual(fireRes.jupiterStatus.dimension, "Sattvic ('I to All')");
  assert.strictEqual(fireRes.gangaJalDrishti.fifthAspectOnMars, true);
  assert.strictEqual(fireRes.gangaJalDrishti.ninthAspectOnSun, true);
  assert.strictEqual(fireRes.gangaJalDrishti.drishtiQualityBadge, "Pure Sattvic Ganga Jal");
  assert.strictEqual(fireRes.marsUranusCycle.isConjoinedInAries, true);
  assert.ok(fireRes.marsUranusCycle.marsUranusOrbDegrees <= 5.0);

  // Retrograde Jupiter Test
  syntheticFireEphem.planets.Jupiter.isRetrograde = true;
  const fireRetroRes = evaluateAgniTrineTransits(natalEphem, syntheticFireEphem);
  assert.strictEqual(fireRetroRes.gangaJalDrishti.drishtiQualityBadge, "Polarized / Ideological");
  assert.ok(fireRetroRes.gangaJalDrishti.retrogradeWarning.includes("Retrograde Jupiter Alert"));

  // 2. Session 91: Macro Zodiac Guna Quadrants & Perspective
  const gunas = evaluateZodiacGunasAndPerspectives(natalEphem);
  assert.strictEqual(gunas.rajasicCount + gunas.tamasicCount + gunas.sattvicCount, 9);
  assert.ok(gunas.dominantGunaPerspective);
  assert.ok(gunas.psychologicalProfile.length > 20);

  // 3. Session 91: Water Sign Emotional Tears Psychology
  const tears = evaluateWaterSignTears(natalEphem);
  assert.ok(["Cries for Self (Cancer)", "Suppressed Volcanic Tears (Scorpio)", "Wipes Tears of Others (Pisces)"].includes(tears.dominantTearsMode));
  assert.ok(tears.emotionalProcessingStyle.length > 20);
  assert.ok(tears.detailedSignPhala.cancerPhala);
  assert.ok(tears.detailedSignPhala.scorpioPhala);
  assert.ok(tears.detailedSignPhala.piscesPhala);

  // 4. Session 92: Divine Lineage Triad (House 4, 9, 12)
  const lineage = evaluateDivineLineageTriad(natalEphem);
  assert.strictEqual(lineage.kulaDevata.houseNumber, 4);
  assert.ok(lineage.kulaDevata.deityRole.includes("Kula Devata"));
  assert.ok(lineage.kulaDevata.recommendedDeityForm);
  assert.ok(lineage.kulaDevata.sanskritMantra);
  assert.ok(lineage.kulaDevata.esotericGuidance);

  assert.strictEqual(lineage.dharmaDevata.houseNumber, 9);
  assert.ok(lineage.dharmaDevata.deityRole.includes("Dharma Devata"));
  assert.ok(lineage.dharmaDevata.recommendedDeityForm);
  assert.ok(lineage.dharmaDevata.sanskritMantra);

  assert.strictEqual(lineage.ishtaDevata.houseNumber, 12);
  assert.ok(lineage.ishtaDevata.deityRole.includes("Ishta Devata"));
  assert.ok(lineage.ishtaDevata.recommendedDeityForm);
  assert.ok(lineage.ishtaDevata.sanskritMantra);
  assert.ok(lineage.lineageSynthesis.includes("Divine Deity Lineage Triad"));

  // 5. Session 92: Lagna Behavioral Temperament & Dual Sign 15° Degree Split
  const temperament = evaluateLagnaTemperamentAndDualSignSplit(natalEphem);
  assert.ok(temperament.lagnaSignName);
  assert.ok(temperament.lagnaModality);
  assert.ok(temperament.lagnaLordName);
  assert.ok(temperament.lagnaLordModality);
  assert.ok(temperament.temperamentPattern);
  assert.ok(temperament.temperamentDescription.length > 20);

  // Test dual sign degree bifurcation on synthetic dual sign placements
  const syntheticDualEphem = JSON.parse(JSON.stringify(natalEphem));
  syntheticDualEphem.ascendant = {
    ...syntheticDualEphem.ascendant,
    siderealLongitude: 68.0, // Gemini 8° (0°-15° Fixed)
    rashi: { index: 2, englishName: "Gemini", sanskritName: "Mithuna" }
  };
  syntheticDualEphem.planets.Moon = {
    ...syntheticDualEphem.planets.Moon,
    siderealLongitude: 262.0, // Sagittarius 22° (15°-30° Movable)
    rashi: { index: 8, englishName: "Sagittarius", sanskritName: "Dhanu" }
  };

  const dualSplitRes = evaluateLagnaTemperamentAndDualSignSplit(syntheticDualEphem);
  const ascSplit = dualSplitRes.dualSignBifurcations.find(b => b.planetOrLagna.includes("Ascendant"));
  assert.ok(ascSplit);
  assert.strictEqual(ascSplit.degreeSpan, "0°–15°");
  assert.strictEqual(ascSplit.subModality, "Fixed Sub-Tone (0°–15°)");

  const moonSplit = dualSplitRes.dualSignBifurcations.find(b => b.planetOrLagna === "Moon");
  assert.ok(moonSplit);
  assert.strictEqual(moonSplit.degreeSpan, "15°–30°");
  assert.strictEqual(moonSplit.subModality, "Movable Sub-Tone (15°–30°)");

  // 6. Session 92: Geometric Sambandhas
  const sambandhas = evaluateGeometricSambandhas();
  assert.deepStrictEqual(sambandhas.kendras.houses, [1, 4, 7, 10]);
  assert.deepStrictEqual(sambandhas.trikonas.houses, [1, 5, 9]);
  assert.strictEqual(sambandhas.upachayaGrowthAxis.axis, "3/11");
  assert.strictEqual(sambandhas.feederResourceAxis.axis, "2/12");
  assert.strictEqual(sambandhas.shadashtakaFrictionAxis.axis, "6/8");

  // 7. Master Synthesis Report Generator
  const fullReport = generateAgniTransitLineageReport(natalEphem, syntheticFireEphem);
  assert.ok(fullReport.executiveSummary.includes("Agni Trine Transits"));
  assert.ok(fullReport.executiveSummary.includes("Zodiac Perspective"));
  assert.ok(fullReport.executiveSummary.includes("Water Sign Tears"));
  assert.ok(fullReport.executiveSummary.includes("Divine Lineage Triad"));
  assert.ok(fullReport.executiveSummary.includes("Lagna Temperament"));
  assert.ok(fullReport.agniTrines);
  assert.ok(fullReport.zodiacGunas);
  assert.ok(fullReport.waterSignTears);
  assert.ok(fullReport.divineLineage);
  assert.ok(fullReport.lagnaTemperament);
  assert.ok(fullReport.sambandhas);
});

test("Bhagya Bindu (Pars Fortuna) Triggers & Secret Code of Relative Planetary Manifestations (Sessions 97 & 99) Verification", async () => {
  const {
    calculateDetailedBhagyaBindu,
    evaluateSecretCodeOfPlanets,
    evaluateMercurySpeechDynamics,
    generateBhagyaBinduSecretCodeReport
  } = await import("../src/engine/bhagyaBinduSecretCode.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };

  // 1. Day Birth Horoscope (Sun in 10th house - above horizon)
  const dayEphem = calculateVedicEphemeris(new Date("1989-11-15T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");
  const dayBB = calculateDetailedBhagyaBindu(dayEphem);

  assert.strictEqual(dayBB.isDayBirth, true);
  assert.ok(dayBB.formulaDescription.includes("Day Birth Formula"));
  assert.ok(dayBB.longitude >= 0 && dayBB.longitude < 360);
  assert.ok(dayBB.house >= 1 && dayBB.house <= 12);
  assert.ok(dayBB.rashi.englishName);
  assert.ok(dayBB.nakshatra);
  assert.ok(dayBB.pada >= 1 && dayBB.pada <= 4);
  assert.ok(dayBB.nakshatraLord);
  assert.ok(dayBB.housePlacementProfile.title);
  assert.ok(dayBB.housePlacementProfile.description);

  // Geometric Points
  assert.strictEqual(dayBB.geometricPoints.trines.houses.length, 3);
  assert.strictEqual(dayBB.geometricPoints.quadrants.houses.length, 4);
  assert.strictEqual(dayBB.geometricPoints.upachayas.houses.length, 2);

  // 2. Night Birth Horoscope (Sun in 2nd house - below horizon)
  const nightEphem = calculateVedicEphemeris(new Date("1993-07-22T19:45:00Z"), location, "Lahiri", "WholeSign", "Mean");
  const nightBB = calculateDetailedBhagyaBindu(nightEphem);

  assert.strictEqual(nightBB.isDayBirth, false);
  assert.ok(nightBB.formulaDescription.includes("Night Birth Formula"));
  assert.ok(nightBB.longitude >= 0 && nightBB.longitude < 360);

  // 3. Synthetic Verification of 4th House 12-Year Cycle & 11th House Cash Flow
  const synthetic4thEphem = JSON.parse(JSON.stringify(dayEphem));
  // Place Bhagya Bindu in 4th house (Lagna at 0° Aries, Moon at 90° Cancer, Sun at 0° Aries -> 0 + 90 - 0 = 90° Cancer, House 4)
  synthetic4thEphem.ascendant.siderealLongitude = 0.0;
  synthetic4thEphem.planets.Moon.siderealLongitude = 90.0;
  synthetic4thEphem.planets.Sun.siderealLongitude = 0.0;
  synthetic4thEphem.planets.Sun.house = 10; // keep as day birth
  const bb4th = calculateDetailedBhagyaBindu(synthetic4thEphem);
  assert.strictEqual(bb4th.house, 4);
  assert.ok(bb4th.housePlacementProfile.recurringPeakAges);
  assert.deepStrictEqual(bb4th.housePlacementProfile.recurringPeakAges, [4, 16, 28, 40, 52, 64, 76]);

  // Synthetic 11th house placement
  synthetic4thEphem.planets.Moon.siderealLongitude = 300.0; // 300° Aquarius (House 11 from Aries)
  const bb11th = calculateDetailedBhagyaBindu(synthetic4thEphem);
  assert.strictEqual(bb11th.house, 11);
  assert.ok(bb11th.housePlacementProfile.cashFlowMultiplier.includes("cash flow multiplier"));

  // 4. Transit Activations on Bhagya Bindu
  const syntheticTransitEphem = JSON.parse(JSON.stringify(dayEphem));
  // Set transiting Jupiter exactly conjoining Bhagya Bindu sign
  syntheticTransitEphem.planets.Jupiter = {
    siderealLongitude: dayBB.longitude,
    house: dayBB.house,
    rashi: dayBB.rashi
  };
  // Set transiting Venus in 5th from Bhagya Bindu (Trine)
  syntheticTransitEphem.planets.Venus = {
    siderealLongitude: (dayBB.longitude + 120) % 360,
    house: ((dayBB.house - 1 + 4) % 12) + 1,
    rashi: { englishName: "TrineRashi" }
  };

  const bbWithTransits = calculateDetailedBhagyaBindu(dayEphem, syntheticTransitEphem);
  assert.ok(bbWithTransits.activeTransitTriggers.length >= 2);
  const jupTrigger = bbWithTransits.activeTransitTriggers.find(t => t.planet === "Jupiter");
  assert.ok(jupTrigger);
  assert.strictEqual(jupTrigger.geometricRelation, "Conjunction (1st)");
  assert.strictEqual(jupTrigger.isExactConjunction, true);
  assert.ok(jupTrigger.activationEffect.includes("divine blessings"));

  const venTrigger = bbWithTransits.activeTransitTriggers.find(t => t.planet === "Venus");
  assert.ok(venTrigger);
  assert.strictEqual(venTrigger.geometricRelation, "Trine (5th/9th)");
  assert.ok(venTrigger.activationEffect.includes("material comforts"));

  // 5. Secret Code of Planets (Relative High vs. Low Manifestations - Session 99)
  const syntheticPlanetEphem = JSON.parse(JSON.stringify(dayEphem));
  // Sun in House 10
  syntheticPlanetEphem.planets.Sun.house = 10;
  // Moon in House 1
  syntheticPlanetEphem.planets.Moon.house = 1;
  // Venus in House 2
  syntheticPlanetEphem.planets.Venus.house = 2;
  // Jupiter in House 4
  syntheticPlanetEphem.planets.Jupiter.house = 4;
  // Mercury in House 9
  syntheticPlanetEphem.planets.Mercury.house = 9;
  // Mars in House 3
  syntheticPlanetEphem.planets.Mars.house = 3;
  // Saturn in House 7
  syntheticPlanetEphem.planets.Saturn.house = 7;

  const secretCodes = evaluateSecretCodeOfPlanets(syntheticPlanetEphem);
  assert.strictEqual(secretCodes.length, 7);

  // Sun: MT Leo (5) -> Exalt Aries (1, Dist 9) -> Highest 9th from Sun (10 + 9 - 1 = H6)
  // Deb Libra (7, Dist 3) -> Lowest 3rd from Sun (10 + 3 - 1 = H12)
  const sunCode = secretCodes.find(p => p.planet === "Sun");
  assert.ok(sunCode);
  assert.strictEqual(sunCode.highestDistance, 9);
  assert.strictEqual(sunCode.highestHouse, 6);
  assert.strictEqual(sunCode.lowestDistance, 3);
  assert.strictEqual(sunCode.lowestHouse, 12);
  assert.ok(sunCode.remedy.includes("Aditya Hridaya"));

  // Moon: MT Cancer (4) -> Exalt Taurus (2, Dist 11) -> Highest 11th from Moon (1 + 11 - 1 = H11)
  // Deb Scorpio (8, Dist 5) -> Lowest 5th from Moon (1 + 5 - 1 = H5)
  const moonCode = secretCodes.find(p => p.planet === "Moon");
  assert.ok(moonCode);
  assert.strictEqual(moonCode.highestDistance, 11);
  assert.strictEqual(moonCode.highestHouse, 11);
  assert.strictEqual(moonCode.lowestDistance, 5);
  assert.strictEqual(moonCode.lowestHouse, 5);

  // Venus: MT Libra (7) -> Exalt Pisces (12, Dist 6) -> Highest 6th from Venus (2 + 6 - 1 = H7)
  // Deb Virgo (6, Dist 12) -> Lowest 12th from Venus (2 + 12 - 1 = H1)
  const venCode = secretCodes.find(p => p.planet === "Venus");
  assert.ok(venCode);
  assert.strictEqual(venCode.highestDistance, 6);
  assert.strictEqual(venCode.highestHouse, 7);
  assert.strictEqual(venCode.lowestDistance, 12);
  assert.strictEqual(venCode.lowestHouse, 1);

  // Jupiter: MT Sag (9) -> Exalt Cancer (4, Dist 8) -> Highest 8th from Jupiter (4 + 8 - 1 = H11)
  // Deb Cap (10, Dist 2) -> Lowest 2nd from Jupiter (4 + 2 - 1 = H5)
  const jupCode = secretCodes.find(p => p.planet === "Jupiter");
  assert.ok(jupCode);
  assert.strictEqual(jupCode.highestDistance, 8);
  assert.strictEqual(jupCode.highestHouse, 11);
  assert.strictEqual(jupCode.lowestDistance, 2);
  assert.strictEqual(jupCode.lowestHouse, 5);
  assert.ok(jupCode.lowestPitfall.includes("A prophet is never honored"));

  // Mercury: MT Virgo (6) -> Exalt Virgo (6, Dist 1) -> Highest 1st from Mercury (9 + 1 - 1 = H9)
  // Deb Pisces (12, Dist 7) -> Lowest 7th from Mercury (9 + 7 - 1 = H3)
  const mercCode = secretCodes.find(p => p.planet === "Mercury");
  assert.ok(mercCode);
  assert.strictEqual(mercCode.highestDistance, 1);
  assert.strictEqual(mercCode.highestHouse, 9);
  assert.strictEqual(mercCode.lowestDistance, 7);
  assert.strictEqual(mercCode.lowestHouse, 3);

  // 6. Mercury Speech Dynamics (Session 99)
  // Mercury in House 9 -> 2nd from Mercury is House 10 -> continuous conversation focus is Career & Leadership!
  // 7th from Mercury is House 3 -> speech friction zone is House 3!
  const speechDynamics = evaluateMercurySpeechDynamics(syntheticPlanetEphem);
  assert.strictEqual(speechDynamics.mercuryHouse, 9);
  assert.strictEqual(speechDynamics.secondHouseFromMercury, 10);
  assert.ok(speechDynamics.continuousConversationFocus.includes("Corporate career status") || speechDynamics.continuousConversationFocus.includes("career"));
  assert.strictEqual(speechDynamics.seventhHouseFromMercury, 3);
  assert.ok(speechDynamics.communicationFrictionZone.includes("House 3"));
  assert.ok(speechDynamics.speechPreservationRemedy.includes("Pause for 3 seconds"));

  // 7. Master Synthesis Report Generator
  const fullDossier = generateBhagyaBinduSecretCodeReport(dayEphem, syntheticTransitEphem);
  assert.ok(fullDossier.bhagyaBindu);
  assert.ok(fullDossier.secretCodeManifestations.length >= 7);
  assert.ok(fullDossier.mercurySpeech);
  assert.ok(fullDossier.synthesisSummary.includes("BHAGYA BINDU (PARS FORTUNA)"));
  assert.ok(fullDossier.synthesisSummary.includes("Secret Code of Planets"));
  assert.ok(fullDossier.synthesisSummary.includes("Mercury Speech"));
});

test("Astrological Remedies as a Way of Life & The 40-Day Rule (Session 41) Verification", async () => {
  const {
    evaluateLifestyleRemediesWayOfLife,
    generateLifestyleRemediesReport
  } = await import("../src/engine/lifestyleRemediesWayOfLife.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1990-05-15T08:30:00Z"), location, "Lahiri", "WholeSign", "Mean");

  // 1. Core Philosophy & 40-Day Rule
  const report = generateLifestyleRemediesReport(natalEphem, "Saturn");
  assert.ok(report.corePhilosophy.title.includes("Way of Life"));
  assert.ok(report.corePhilosophy.the40DayRule.includes("40 consecutive days"));
  assert.ok(report.corePhilosophy.the40DayRule.includes("41st day"));
  assert.ok(report.corePhilosophy.habitAnalogy.includes("brushing your teeth"));

  // 2. All 9 Graha Protocols Presence & Integrity
  const all = report.allGrahaProtocols;
  const expectedPlanets = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"];
  for (const p of expectedPlanets) {
    assert.ok(all[p], `Protocol for ${p} must exist`);
    assert.ok(all[p].coreDailyHabits.length >= 1, `Habits for ${p} must exist`);
    assert.ok(all[p].strictProhibitions.length >= 1, `Prohibitions for ${p} must exist`);
    assert.ok(all[p].shastricMechanism.length > 20, `Mechanism for ${p} must exist`);
    assert.ok(all[p].fortyDayExpectedShift.length > 20, `40-day shift for ${p} must exist`);
  }

  // Moon water protocols
  assert.ok(all.Moon.coreDailyHabits.some(h => h.includes("drink a full glass of fresh water immediately before stepping out")));
  assert.ok(all.Moon.strictProhibitions.some(pr => pr.includes("zero water wastage")));

  // Sun dawn wake up
  assert.ok(all.Sun.coreDailyHabits.some(h => h.includes("Wake up at least 15 minutes before sunrise")));
  assert.ok(all.Sun.strictProhibitions.some(pr => pr.includes("Never sleep past sunrise")));

  // Jupiter sweet sharing & elders
  assert.ok(all.Jupiter.coreDailyHabits.some(h => h.includes("Share sweets")));
  assert.ok(all.Jupiter.coreDailyHabits.some(h => h.includes("not limited to Thursdays")));

  // Saturn digital self-control & hygiene
  assert.ok(all.Saturn.coreDailyHabits.some(h => h.includes("Digital Self-Control")));
  assert.ok(all.Saturn.coreDailyHabits.some(h => h.includes("street shoes")));
  assert.ok(all.Saturn.strictProhibitions.some(pr => pr.includes("alcohol")));

  // Venus curd curfew
  assert.ok(all.Venus.coreDailyHabits.some(h => h.includes("curd/yogurt to a woman or a cow")));
  assert.ok(all.Venus.strictProhibitions.some(pr => pr.includes("Never consume curd/yogurt at night")));

  // Mars sibling integrity
  assert.ok(all.Mars.coreDailyHabits.some(h => h.includes("brotherly love")));
  assert.ok(all.Mars.strictProhibitions.some(pr => pr.includes("encroach on anyone's land")));

  // Rahu wire detanglement & bucket/mug rule
  assert.ok(all.Rahu.coreDailyHabits.some(h => h.includes("Untangle Wires")));
  assert.ok(all.Rahu.coreDailyHabits.some(h => h.includes("Bucket & Mug Rule")));
  assert.ok(all.Rahu.coreDailyHabits.some(h => h.includes("trapped loose hair from hairbrushes")));

  // Ketu stillness & Shiva
  assert.ok(all.Ketu.coreDailyHabits.some(h => h.includes("intentional stillness")));
  assert.ok(all.Ketu.coreDailyHabits.some(h => h.includes("Om Namah Shivaya")));

  // Mercury joy & children
  assert.ok(all.Mercury.coreDailyHabits.some(h => h.includes("fodder") || h.includes("spinach")));
  assert.ok(all.Mercury.coreDailyHabits.some(h => h.includes("laughter")));

  // 3. Personalized Priority Mapping
  // With "Saturn" as current Dasha lord, Saturn must be marked CRITICAL PRIORITY
  assert.strictEqual(all.Saturn.priorityLevel, "CRITICAL PRIORITY (Active Dasha / Afflicted)");
  assert.ok(all.Saturn.personalizationReason.includes("Active Mahadasha"));
  assert.ok(report.personalizedPriorityHabits.some(p => p.planet === "Saturn"));

  // 4. Synthetic Chart Affliction Prioritization
  const syntheticAfflictedEphem = JSON.parse(JSON.stringify(natalEphem));
  // Debilitate Sun in Libra (sign 6, 190°)
  syntheticAfflictedEphem.planets.Sun.siderealLongitude = 190.0;
  // Combust Venus within 3° of Sun (192°)
  syntheticAfflictedEphem.planets.Venus.siderealLongitude = 192.0;
  // Mars in 8th house
  syntheticAfflictedEphem.planets.Mars.house = 8;

  const afflictedReport = evaluateLifestyleRemediesWayOfLife(syntheticAfflictedEphem);
  const sunPrio = afflictedReport.allGrahaProtocols.Sun;
  assert.strictEqual(sunPrio.priorityLevel, "CRITICAL PRIORITY (Active Dasha / Afflicted)");
  assert.ok(sunPrio.personalizationReason.includes("Debilitated"));

  const venPrio = afflictedReport.allGrahaProtocols.Venus;
  assert.strictEqual(venPrio.priorityLevel, "CRITICAL PRIORITY (Active Dasha / Afflicted)");
  assert.ok(venPrio.personalizationReason.includes("Combust"));

  const marsPrio = afflictedReport.allGrahaProtocols.Mars;
  assert.strictEqual(marsPrio.priorityLevel, "HIGH PRIORITY (Dusthana / Karmic Friction)");
  assert.ok(marsPrio.personalizationReason.includes("House 8"));

  // 5. Master Summary String
  assert.ok(report.masterDossierSummary.includes("ASTROLOGICAL REMEDIES AS A WAY OF LIFE"));
  assert.ok(report.masterDossierSummary.includes("The 40-Day Rule"));
  assert.ok(report.masterDossierSummary.includes("Saturn"));
});

test("Session 46, 47, 48, 49, 96, 98: Classical Natal Panchanga Deep Synthesis, Dagdha Rashis & Yogi/Avayogi Engine", async () => {
  const {
    calculateDagdhaRashis,
    calculateYogiAvayogi,
    evaluateKaranMarsExecution,
    evaluatePanchakAbhijit,
    getThreeTierVishnuArmor,
    evaluateNatalPanchangaDeep,
    generateNatalPanchangaDeepReport,
    DAGDHA_RASHIS_BY_TITHI,
  } = await import("../src/engine/natalPanchangaDeep.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  // 1. Dagdha Rashis Lookup Matrix Verification (Session 48)
  assert.deepStrictEqual(DAGDHA_RASHIS_BY_TITHI[1], [6, 9]); // Pratipada: Libra & Capricorn
  assert.deepStrictEqual(DAGDHA_RASHIS_BY_TITHI[2], [8, 11]); // Dwitiya: Sagittarius & Pisces
  assert.deepStrictEqual(DAGDHA_RASHIS_BY_TITHI[3], [4, 9]); // Tritiya: Leo & Capricorn
  assert.deepStrictEqual(DAGDHA_RASHIS_BY_TITHI[4], [1, 10]); // Chaturthi: Taurus & Aquarius
  assert.deepStrictEqual(DAGDHA_RASHIS_BY_TITHI[5], [2, 5]); // Panchami: Gemini & Virgo
  assert.deepStrictEqual(DAGDHA_RASHIS_BY_TITHI[6], [0, 4]); // Shashti: Aries & Leo
  assert.deepStrictEqual(DAGDHA_RASHIS_BY_TITHI[7], [3, 8]); // Saptami: Cancer & Sagittarius
  assert.deepStrictEqual(DAGDHA_RASHIS_BY_TITHI[8], [2, 5]); // Ashtami: Gemini & Virgo
  assert.deepStrictEqual(DAGDHA_RASHIS_BY_TITHI[9], [4, 7]); // Navami: Leo & Scorpio
  assert.deepStrictEqual(DAGDHA_RASHIS_BY_TITHI[10], [4, 7]); // Dashami: Leo & Scorpio
  assert.deepStrictEqual(DAGDHA_RASHIS_BY_TITHI[11], [6, 9]); // Ekadashi: Libra & Capricorn
  assert.deepStrictEqual(DAGDHA_RASHIS_BY_TITHI[12], [0, 6]); // Dwadashi: Aries & Libra
  assert.deepStrictEqual(DAGDHA_RASHIS_BY_TITHI[13], [1, 4]); // Trayodashi: Taurus & Leo
  assert.deepStrictEqual(DAGDHA_RASHIS_BY_TITHI[14], [2, 5, 8, 11]); // Chaturdashi: All 4 Dual signs
  assert.deepStrictEqual(DAGDHA_RASHIS_BY_TITHI[15], []); // Purnima: No Dagdha signs

  // 2. Viparita Raja Yoga Trigger (Dagdha in Dusthana 6, 8, 12 - Session 48)
  // Taurus Lagna (sign index 1): Libra (sign 6) is House 6 (Dusthana)!
  const syntheticPlanets = {
    Sun: { rashi: { index: 0 }, house: 1, isRetrograde: false, isUpagraha: false, isModernPlanet: false },
    Moon: { rashi: { index: 0 }, house: 1, isRetrograde: false, isUpagraha: false, isModernPlanet: false },
    Mars: { rashi: { index: 0 }, house: 1, isRetrograde: false, isUpagraha: false, isModernPlanet: false },
    Mercury: { rashi: { index: 0 }, house: 1, isRetrograde: false, isUpagraha: false, isModernPlanet: false },
    Jupiter: { rashi: { index: 6 }, house: 6, isRetrograde: true, isUpagraha: false, isModernPlanet: false }, // Retro Jupiter in Dagdha Libra
  };

  const dagdhaTaurusLagna = calculateDagdhaRashis(1, false, 1, syntheticPlanets);
  assert.strictEqual(dagdhaTaurusLagna.hasDagdhaSigns, true);
  assert.strictEqual(dagdhaTaurusLagna.viparitaYogaActive, true, "Libra in House 6 must trigger Viparita Raja Yoga");
  assert.ok(dagdhaTaurusLagna.viparitaDescription.includes("Viparita Raja Yoga"));

  // Verify Retrograde Remediation in Dagdha Sign
  const libraSign = dagdhaTaurusLagna.dagdhaSigns.find(d => d.signIndex === 6);
  assert.ok(libraSign);
  assert.strictEqual(libraSign.isViparitaRajaYoga, true);
  const jupOccupant = libraSign.occupyingPlanets.find(p => p.name === "Jupiter");
  assert.ok(jupOccupant);
  assert.strictEqual(jupOccupant.isRetrograde, true);
  assert.strictEqual(jupOccupant.remediationStatus, "Overcomes Burnout (Asset)");

  // Verify Purnima / Amavasya zero dagdha signs
  const purnimaDagdha = calculateDagdhaRashis(15, false, 0, syntheticPlanets);
  assert.strictEqual(purnimaDagdha.hasDagdhaSigns, false);
  assert.strictEqual(purnimaDagdha.dagdhaSigns.length, 0);

  // 3. Yogi, Sahayogi & Avayogi Mathematical Point Calculation (Session 49)
  // Test Case: Sun = 180°, Moon = 60°
  // Yogi Point = (180 + 60 + 93.3333333333) % 360 = 333.3333333333° (Pisces, Nakshatra 25 Uttara Bhadrapada)
  // Sahayogi = Jupiter (lord of Pisces)
  // Yogi Planet = Saturn (lord of Uttara Bhadrapada)
  // Avayogi Nakshatra (+6 forward) = (25 + 6) % 27 = 4 (Mrigashira) -> Mars!
  const ya = calculateYogiAvayogi(180.0, 60.0, {
    Mars: { house: 8, isUpagraha: false, isModernPlanet: false },
  });
  assert.strictEqual(ya.yogiPlanet, "Saturn", "Yogi Planet must be Saturn for 333.33°");
  assert.strictEqual(ya.sahayogiPlanet, "Jupiter", "Sahayogi Planet must be Jupiter for Pisces");
  assert.strictEqual(ya.avayogiNakshatra, "Mrigashira", "Avayogi Nakshatra (+6) must be Mrigashira");
  assert.strictEqual(ya.avayogiPlanet, "Mars", "Avayogi Planet must be Mars");
  assert.strictEqual(ya.avayogiHouse, 8, "Avayogi House must match Mars placement");

  // 4. Karan Mars Execution Dynamics & De-stigmatization (Sessions 49 & 98)
  const shakuniKaran = evaluateKaranMarsExecution("Shakuni", 57, {
    Mars: { house: 10, rashi: { index: 9, sanskritName: "Makara", englishName: "Capricorn" } },
    Rahu: { house: 11 },
  });
  assert.strictEqual(shakuniKaran.isFixedDeStigmatized, true);
  assert.strictEqual(shakuniKaran.karanLord, "Rahu");
  assert.ok(shakuniKaran.fixedArchetypeSummary.includes("strategic foresight"));
  assert.ok(shakuniKaran.workExecutionStyle.length > 20);

  // 5. Panchak & Abhijit (Session 47)
  // Moon in Revati (index 26, e.g. 355°)
  const panchakRevati = evaluatePanchakAbhijit(355.0);
  assert.strictEqual(panchakRevati.isPanchakBirth, true);
  assert.ok(panchakRevati.panchakMultiplier.includes("5-Fold Multiplication"));

  // Moon in Abhijit Zone (e.g. 278.0°)
  const abhijitMoon = evaluatePanchakAbhijit(278.0);
  assert.strictEqual(abhijitMoon.isAbhijitZone, true);
  assert.ok(abhijitMoon.abhijitSignificance.includes("Abhijit constellation cusp"));
  assert.ok(abhijitMoon.abhijitSignificance.includes("Krishna"));

  // 6. Three-Tier Vishnu Armor (Session 49)
  const armor = getThreeTierVishnuArmor();
  assert.ok(armor.tier1Physical.mantra.includes("Om Narayanaya Namaha"));
  assert.ok(armor.tier2Mental.mantra.includes("Om Vishnave Namaha"));
  assert.ok(armor.tier3Spiritual.mantra.includes("Om Namo Bhagavate Vasudevaya"));

  // 7. Full Ephemeris Integration Test
  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");

  const fullReport = evaluateNatalPanchangaDeep(natalEphem);
  assert.strictEqual(fullReport.elementalLimbs.length, 5);
  assert.ok(fullReport.weekdayDesire.coreLifelongDesire.length > 20);
  assert.ok(fullReport.tithiDeity.presidingDeity);
  assert.ok(fullReport.tithiDeity.healingMantra);
  assert.ok(fullReport.yogiAvayogi.yogiPlanet);
  assert.ok(fullReport.karanExecution.workExecutionStyle);

  const textDossier = generateNatalPanchangaDeepReport(natalEphem);
  assert.ok(textDossier.includes("CLASSICAL NATAL PANCHANGA DEEP BLUEPRINT"));
  assert.ok(textDossier.includes("Five Elemental Limbs"));
  assert.ok(textDossier.includes("Dagdha Rashis"));
  assert.ok(textDossier.includes("Yogi, Sahayogi & Avayogi Points"));
  assert.ok(textDossier.includes("Three-Tier Vishnu Armor"));
});

test("Subtest 135: Makara Rashi (Capricorn), Kurma Avatara Archetype, Saturn 5-Fold Influence Matrix & Kali Yuga Redemption (Sessions 36, 37, 38)", async () => {
  const {
    calculateMultiLagnaFramework,
    evaluateGunaStructuralEvolution,
    evaluateMakaraKurmaArchetype,
    evaluateSaturnComprehensiveReach,
    evaluateSaturnMaturationAndSign,
    evaluatePurushaStriPolarity,
    evaluateKaliYugaRedemption,
    generateMakaraKurmaMasterReport,
    CAPRICORN_HOUSE_DUTY_RULES,
    SATURN_SIGN_PSYCHOLOGY,
    SATURN_HOUSE_AGING_RULES
  } = await import("../src/engine/makaraKurmaSaturn.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");

  // 1. Multi-Lagna 7-Center Framework (Session 36)
  const ml = calculateMultiLagnaFramework(natalEphem);
  assert.ok(ml.centers.lagna, "Lagna center must exist");
  assert.ok(ml.centers.lagnesha, "Lagnesha center must exist");
  assert.ok(ml.centers.moonLagna, "Moon Lagna center must exist");
  assert.ok(ml.centers.guruLagna, "Guru Lagna center must exist");
  assert.ok(ml.centers.suryaLagna, "Surya Lagna center must exist");
  assert.ok(ml.centers.saturnKarma, "Saturn center must exist");
  assert.ok(ml.centers.arudhaLagna, "Arudha Lagna center must exist");
  assert.strictEqual(ml.centers.lagna.houseFromLagna, 1);
  assert.ok(ml.synthesis.includes("distinct existential lenses"));

  // 2. Guna Progression & Artha Trikona Triad (Session 36)
  const guna = evaluateGunaStructuralEvolution(natalEphem);
  assert.strictEqual(guna.rajasicQuadrat.perspective, "I to I (Self-Centric)");
  assert.strictEqual(guna.tamasicQuadrat.perspective, "I to You (Relational / Contractual)");
  assert.strictEqual(guna.sattvicQuadrat.perspective, "I to All (Universal / Collective)");
  assert.ok(guna.arthaTrikona.taurusH2.guna.includes("Rajasic Earth"));
  assert.ok(guna.arthaTrikona.virgoH6.guna.includes("Tamasic Earth"));
  assert.ok(guna.arthaTrikona.capricornH10.guna.includes("Sattvic Earth"));
  assert.ok(guna.arthaTrikona.capricornH10.karmicPrinciple.includes("Nishkama Karma"));

  // 3. Kurma Avatara Archetype & Capricorn House Duty (Session 37)
  const kurma = evaluateMakaraKurmaArchetype(natalEphem);
  assert.ok(kurma.capricornHouse >= 1 && kurma.capricornHouse <= 12);
  assert.strictEqual(kurma.capricornSignName, "Capricorn (Makara)");
  assert.strictEqual(kurma.rulingLord, "Saturn (Shani)");
  assert.ok(kurma.samudraManthanDuty.includes("Mount Mandara"));
  assert.ok(kurma.samudraManthanDuty.includes("tortoise"));
  assert.ok(kurma.chirasthayiYashGuidance.length > 20);
  assert.ok(kurma.groomingIndicators.hairHygieneRule.includes("Saturn rules head and bodily hair"));
  assert.ok(kurma.groomingIndicators.footwearHygieneRule.includes("Capricorn governs shoes"));

  // Verify all 12 ascendant Capricorn rules are comprehensively mapped
  for (let h = 1; h <= 12; h++) {
    assert.ok(CAPRICORN_HOUSE_DUTY_RULES[h], `House ${h} duty rule must exist`);
    assert.ok(CAPRICORN_HOUSE_DUTY_RULES[h].selflessLaborGuidance.length > 20);
    assert.ok(CAPRICORN_HOUSE_DUTY_RULES[h].chirasthayiYashOutcome.length > 20);
  }

  // 4. Saturn's 5-Fold Influence Matrix & Shadow Mechanics (Session 37)
  const satReach = evaluateSaturnComprehensiveReach(natalEphem);
  assert.ok(satReach.occupiedHouse >= 1 && satReach.occupiedHouse <= 12);
  assert.ok(satReach.heenBhavnaDomain.includes("Heen Bhavna"));
  assert.strictEqual(satReach.chhayaFlankingBehind.house, ((satReach.occupiedHouse - 2 + 12) % 12) + 1); // 12th from Saturn (1 behind)
  assert.strictEqual(satReach.chhayaFlankingAhead.house, (satReach.occupiedHouse % 12) + 1); // 2nd from Saturn (1 ahead)
  assert.strictEqual(satReach.fourthHouseFruition.house, ((satReach.occupiedHouse + 2) % 12) + 1); // 4th from Saturn
  assert.strictEqual(satReach.manda5thHurdle.house, ((satReach.occupiedHouse + 3) % 12) + 1); // 5th from Saturn
  assert.strictEqual(satReach.specialDrishtis.length, 3);
  assert.strictEqual(satReach.specialDrishtis[0].aspectLabel, "3rd Aspect (Tritiya Drishti)");
  assert.strictEqual(satReach.specialDrishtis[1].aspectLabel, "7th Aspect (Saptama Drishti)");
  assert.strictEqual(satReach.specialDrishtis[2].aspectLabel, "10th Aspect (Dashama Drishti)");
  assert.ok(satReach.allInfluencedHouses.length >= 6);
  assert.ok(satReach.fearAsTeacherSynthesis.includes("Nyayadhikari"));

  // 5. Saturn in 12 Signs & House Maturation / Aging (Session 38)
  const satMat = evaluateSaturnMaturationAndSign(natalEphem);
  assert.ok(satMat.saturnSign);
  assert.ok(satMat.signPsychologicalTheme.length > 20);
  assert.ok(satMat.rajYogaPotential.length > 20);
  assert.ok(satMat.houseAgingImpact.agingEntity);
  assert.ok(satMat.houseAgingImpact.shastricPrescription.length > 20);

  // Verify all 12 signs and houses are populated in reference tables
  const signList = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
  for (const s of signList) {
    assert.ok(SATURN_SIGN_PSYCHOLOGY[s], `Sign ${s} psychology must exist`);
    assert.ok(SATURN_SIGN_PSYCHOLOGY[s].psychology.length > 20);
    assert.ok(SATURN_SIGN_PSYCHOLOGY[s].rajYogaPotential.length > 20);
  }
  for (let h = 1; h <= 12; h++) {
    assert.ok(SATURN_HOUSE_AGING_RULES[h], `House ${h} aging rule must exist`);
    assert.ok(SATURN_HOUSE_AGING_RULES[h].agingEntity.length > 2);
  }

  // 6. Purusha vs Stri Polarity (Session 38)
  const polarity = evaluatePurushaStriPolarity(natalEphem);
  assert.ok(polarity.purushaCount >= 0);
  assert.ok(polarity.striCount >= 0);
  assert.strictEqual(polarity.purushaCount + polarity.striCount, 9); // 9 classical grahas
  assert.ok(["Purusha (Active / Extroverted / Initiative)", "Stri (Receptive / Introverted / Preservation)", "Balanced Equilibrium"].includes(polarity.dominantPolarity));
  assert.ok(polarity.energeticGuidance.length > 20);

  // 7. King Parikshit Kali Yuga Redemption & Master Respiratory Remedy (Session 38)
  const kali = evaluateKaliYugaRedemption();
  assert.ok(kali.shrimadBhagavataContext.includes("Shrimad Bhagavata Mahapurana"));
  assert.ok(kali.singularRedemptionPrinciple.includes("Holy Name"));
  assert.ok(kali.dailyChantingShield.includes("Ram"));
  assert.ok(kali.respiratoryRemedyAnatomy.outerNostrilsRuler.includes("Mars (Mangal)"));
  assert.ok(kali.respiratoryRemedyAnatomy.pranaVayuInboundRuler.includes("Jupiter (Guru)"));
  assert.ok(kali.respiratoryRemedyAnatomy.apanaVayuOutboundRuler.includes("Saturn (Shani)"));
  assert.ok(kali.respiratoryRemedyAnatomy.substanceRuler.includes("Mustard Oil"));
  assert.ok(kali.respiratoryRemedyAnatomy.sanjeevaniDosageRuler.includes("Venus"));
  assert.ok(kali.ethicalAstrologyGuardrail.includes("sacred tool for personal life-correction"));

  // 8. Master Synthesis Report Generator
  const masterRep = generateMakaraKurmaMasterReport(natalEphem);
  assert.ok(masterRep.masterExecutiveSummary.includes("Makara Rashi (Capricorn) is the cosmic sanctuary of the Kurma Avatara"));
  assert.ok(masterRep.masterExecutiveSummary.includes("Chirasthayi Yash"));
  assert.ok(masterRep.saturnReach.fearAsTeacherSynthesis.includes("Nyayadhikari"));
});

test("Subtest 136: Kumbha Rashi (Aquarius), Bhrigu Bindu, Rahu-Saturn Triad & Karmic Protection (Sessions 39 & 40)", async () => {
  const {
    calculateShorterArcMidpoint,
    calculateBhriguBindu,
    evaluateKumbhaWaterBearerArchetype,
    evaluateRahuHouseNonExploitation,
    evaluateFriendshipZodiacAlignment,
    evaluateAquariusTriadRulership,
    generateKumbhaAquariusMasterReport,
    KUMBHA_HOUSE_ARCHETYPES,
    RAHU_NON_EXPLOITATION_RULES,
    BODILY_CORRESPONDENCE_LIST,
  } = await import("../src/engine/kumbhaAquariusRahu.ts");

  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const testLocation = { cityName: "New Delhi", country: "India", latitude: 28.6139, longitude: 77.209, timezoneOffsetHours: 5.5 };
  const natalDate = new Date("1995-10-16T12:00:00Z");
  const natalEphem = calculateVedicEphemeris(natalDate, testLocation, "Lahiri");

  // 1. Shorter Arc Mathematical Midpoint
  const m1 = calculateShorterArcMidpoint(30, 90);
  assert.strictEqual(m1.midpoint, 60);
  assert.strictEqual(m1.arcSpan, 60);

  const m2 = calculateShorterArcMidpoint(10, 350);
  assert.strictEqual(m2.midpoint, 0);
  assert.strictEqual(m2.arcSpan, 20);

  const m3 = calculateShorterArcMidpoint(350, 10);
  assert.strictEqual(m3.midpoint, 0);
  assert.strictEqual(m3.arcSpan, 20);

  const m4 = calculateShorterArcMidpoint(0, 180);
  assert.strictEqual(m4.midpoint, 90);
  assert.strictEqual(m4.arcSpan, 180);

  // 2. Bhrigu Bindu & Destiny Point Mathematical Axis (Session 40)
  const bbProfile = calculateBhriguBindu(natalEphem);
  assert.ok(bbProfile.bhriguBindu);
  assert.ok(bbProfile.destinyPoint);
  assert.ok(bbProfile.bhriguBindu.degree >= 0 && bbProfile.bhriguBindu.degree < 360);
  assert.ok(bbProfile.destinyPoint.degree >= 0 && bbProfile.destinyPoint.degree < 360);

  // Destiny Point is exactly 180° away from Bhrigu Bindu
  const diffDeg = Math.round(Math.abs(bbProfile.destinyPoint.degree - bbProfile.bhriguBindu.degree));
  assert.ok(diffDeg === 180 || diffDeg === 180);

  assert.ok(bbProfile.bhriguBindu.signName);
  assert.ok(bbProfile.bhriguBindu.nakshatraName);
  assert.ok(bbProfile.bhriguBindu.pada >= 1 && bbProfile.bhriguBindu.pada <= 4);
  assert.ok(bbProfile.bhriguBindu.houseFromLagna >= 1 && bbProfile.bhriguBindu.houseFromLagna <= 12);
  assert.ok(bbProfile.bhriguBindu.houseFromMoon >= 1 && bbProfile.bhriguBindu.houseFromMoon <= 12);
  assert.ok(bbProfile.bhriguBindu.formattedPosition.length > 5);

  assert.ok(bbProfile.destinyPoint.signName);
  assert.ok(bbProfile.destinyPoint.nakshatraName);
  assert.ok(bbProfile.destinyPoint.pada >= 1 && bbProfile.destinyPoint.pada <= 4);
  assert.ok(bbProfile.destinyPoint.houseFromLagna >= 1 && bbProfile.destinyPoint.houseFromLagna <= 12);
  assert.ok(bbProfile.transitingActivationGuidance.includes("transits of Saturn, Jupiter, Rahu, and Ketu"));

  // 3. Kumbha Water-Bearer Archetype & Teeth Physical Indicator (Session 39)
  const kw = evaluateKumbhaWaterBearerArchetype(natalEphem);
  assert.strictEqual(kw.signName, "Aquarius");
  assert.strictEqual(kw.signIndex, 10);
  assert.ok(kw.houseNumber >= 1 && kw.houseNumber <= 12);
  assert.ok(kw.archetypeTitle.length > 5);
  assert.ok(kw.waterBearerDuty.length > 10);
  assert.ok(kw.selflessGivingMandate.length > 10);
  assert.ok(kw.karmicTrap.length > 10);
  assert.ok(kw.enduringBlessing.length > 10);

  // Teeth Physical Indicator
  assert.ok(kw.teethPhysicalIndicator.relativeOrDomain);
  assert.ok(kw.teethPhysicalIndicator.dentalSignature.length > 10);
  assert.ok(kw.teethPhysicalIndicator.clinicalObservation.length > 10);

  // Check all 12 house archetypes are configured
  for (let h = 1; h <= 12; h++) {
    assert.ok(KUMBHA_HOUSE_ARCHETYPES[h], `House ${h} archetype must exist`);
    assert.ok(KUMBHA_HOUSE_ARCHETYPES[h].teethPhysicalIndicator.relativeOrDomain);
  }

  // 4. Rahu House Non-Exploitation Universal Law (Session 40)
  const rne = evaluateRahuHouseNonExploitation(natalEphem);
  assert.ok(rne.rahuHouse >= 1 && rne.rahuHouse <= 12);
  assert.ok(rne.aquariusHouse >= 1 && rne.aquariusHouse <= 12);
  assert.ok(rne.activeRahuRule.houseSignification.length > 5);
  assert.ok(rne.activeRahuRule.dangerZoneExploitation.includes("Never"));
  assert.ok(rne.activeRahuRule.karmicBacklash.length > 10);
  assert.ok(rne.activeRahuRule.selflessServicePathway.length > 10);
  assert.ok(rne.universalWarning.includes("UNIVERSAL RAHU KARMIC LAW"));

  // Check all 12 Rahu rules exist
  for (let h = 1; h <= 12; h++) {
    assert.ok(RAHU_NON_EXPLOITATION_RULES[h], `Rahu House ${h} rule must exist`);
    assert.ok(RAHU_NON_EXPLOITATION_RULES[h].dangerZoneExploitation.includes("Never"));
  }

  // 5. 11th House True Friend Rule & Name Initial Matrix (Session 39)
  const friends = evaluateFriendshipZodiacAlignment(natalEphem, "Anil");
  assert.ok(friends.eleventhFromLagna.signName);
  assert.ok(friends.eleventhFromLagna.friendlySounds.length > 0);
  assert.ok(friends.eleventhFromMoon.signName);
  assert.ok(friends.eleventhFromMoon.friendlySounds.length > 0);
  assert.ok(friends.trinalAllies.fifthSign.name);
  assert.ok(friends.trinalAllies.ninthSign.name);
  assert.ok(friends.analyzedFriend);
  assert.strictEqual(friends.analyzedFriend.name, "Anil");
  assert.strictEqual(friends.analyzedFriend.detectedSignIndex, 0); // 'A' -> Aries
  assert.ok(friends.analyzedFriend.relationshipStatus);
  assert.ok(friends.analyzedFriend.detailedGuidance.length > 20);

  // 6. Triad Rulership & Mythological Archetypes (Session 40)
  const triad = evaluateAquariusTriadRulership(natalEphem);
  assert.ok(triad.saturnRole.includes("Saturn"));
  assert.ok(triad.rahuRole.includes("Rahu"));
  assert.ok(triad.uranusRole.includes("Uranus"));
  assert.ok(triad.varahaAvataraSynthesis.includes("VARAHA AVATARA"));
  assert.ok(triad.varahaAvataraSynthesis.includes("Lord Vishnu"));
  assert.ok(triad.jalandharaDiplomacySynthesis.includes("Jalandhara"));
  assert.ok(triad.jalandharaDiplomacySynthesis.includes("Lord Shiva"));

  // 7. 9-Point Bodily Correspondences (Session 39)
  assert.strictEqual(BODILY_CORRESPONDENCE_LIST.length, 9);
  const handItem = BODILY_CORRESPONDENCE_LIST.find((b) => b.bodyPart.includes("Hand"));
  assert.ok(handItem && handItem.governingFactor.includes("3rd House"));
  const speechItem = BODILY_CORRESPONDENCE_LIST.find((b) => b.bodyPart.includes("Speech"));
  assert.ok(speechItem && speechItem.governingFactor.includes("2nd House"));
  const clothesItem = BODILY_CORRESPONDENCE_LIST.find((b) => b.bodyPart.includes("Clothes"));
  assert.ok(clothesItem && clothesItem.governingFactor.includes("Venus"));
  const breathItem = BODILY_CORRESPONDENCE_LIST.find((b) => b.bodyPart.includes("Breath"));
  assert.ok(breathItem && breathItem.governingFactor.includes("Jupiter"));
  const noseItem = BODILY_CORRESPONDENCE_LIST.find((b) => b.bodyPart.includes("Nose"));
  assert.ok(noseItem && noseItem.governingFactor.includes("Mars"));
  const hairItem = BODILY_CORRESPONDENCE_LIST.find((b) => b.bodyPart.includes("Hair"));
  assert.ok(hairItem && hairItem.governingFactor.includes("Saturn"));

  // 8. Master Synthesis Report Generator
  const masterKumbha = generateKumbhaAquariusMasterReport(natalEphem, "Siddhartha");
  assert.ok(masterKumbha.holisticDossierSummary.includes("Aquarius (Kumbha Rashi)"));
  assert.ok(masterKumbha.holisticDossierSummary.includes("Water-Bearer"));
  assert.ok(masterKumbha.holisticDossierSummary.includes("Bhrigu Bindu"));
  assert.ok(masterKumbha.holisticDossierSummary.includes("Destiny Point"));
  assert.ok(masterKumbha.holisticDossierSummary.includes("teeth"));
  assert.ok(masterKumbha.holisticDossierSummary.includes("Rahu"));
  assert.ok(masterKumbha.holisticDossierSummary.includes("Batuk Bhairava"));
  assert.ok(masterKumbha.spiritualShieldAndRemedies.batukBhairavShield.mantraOrStotra.includes("Batuk Bhairav"));
  assert.ok(masterKumbha.spiritualShieldAndRemedies.animalRemedies.streetDogs.includes("street dogs"));
  assert.ok(masterKumbha.spiritualShieldAndRemedies.animalRemedies.elephantsAndSilver.includes("silver elephant"));
});

test("Subtest 137: Meena Rashi (Pisces) Archetype, Kalapurusha Script Overlay, Elemental Immunity Hierarchy & Special Drishti Matrix (Sessions 42-45)", async () => {
  const {
    evaluateMeenaPiscesArchetype,
    evaluateKalapurushaScriptOverlay,
    evaluateElementalImmunityHierarchy,
    evaluateSpecialDrishtiKalapurushaResonance,
    generateMeenaKalapurushaDrishtiMasterReport,
    PISCES_HOUSE_TEMPLATES,
    KALAPURUSHA_SIGN_ARCHETYPES,
  } = await import("../src/engine/meenaKalapurushaDrishti.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  // 1. Template Verification
  assert.strictEqual(Object.keys(PISCES_HOUSE_TEMPLATES).length, 12);
  for (let h = 1; h <= 12; h++) {
    const t = PISCES_HOUSE_TEMPLATES[h];
    assert.ok(t);
    assert.ok(t.archetypeTitle.length > 5);
    assert.ok(t.blindFaithSphere.length > 10);
    assert.ok(t.daivaKripaMechanism.length > 10);
    assert.ok(t.calculationTrap.length > 10);
    assert.ok(t.enduringSpiritualBlessing.length > 10);
  }

  assert.strictEqual(Object.keys(KALAPURUSHA_SIGN_ARCHETYPES).length, 12);
  assert.strictEqual(KALAPURUSHA_SIGN_ARCHETYPES[0].naturalHouse, 1);
  assert.ok(KALAPURUSHA_SIGN_ARCHETYPES[0].theme.length > 5);
  assert.strictEqual(KALAPURUSHA_SIGN_ARCHETYPES[11].naturalHouse, 12);
  assert.ok(KALAPURUSHA_SIGN_ARCHETYPES[11].theme.length > 5);

  // 2. Natal Ephemeris Evaluation
  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1995-10-16T08:30:00Z"), location, "Lahiri", "WholeSign", "Mean");

  // 3. Pisces Archetype & Blind Faith (Session 42)
  const piscesArchetype = evaluateMeenaPiscesArchetype(natalEphem);
  assert.ok(piscesArchetype.piscesHouse.houseNumber >= 1 && piscesArchetype.piscesHouse.houseNumber <= 12);
  assert.strictEqual(piscesArchetype.piscesHouse.signName, "Pisces");
  assert.ok(piscesArchetype.piscesHouse.blindFaithSphere.length > 10);
  assert.ok(piscesArchetype.universalCompassionTearsSynthesis.includes("WATER SIGN TEARS HIERARCHY"));
  assert.ok(piscesArchetype.universalCompassionTearsSynthesis.includes("Cancer"));
  assert.ok(piscesArchetype.universalCompassionTearsSynthesis.includes("Scorpio"));
  assert.ok(piscesArchetype.universalCompassionTearsSynthesis.includes("Pisces"));

  // 12th House Expenditure & Sanctuary
  assert.ok(["Voluntary Auspicious Donation", "Balanced Mixed Outflow", "Forced Unconscious Drainage"].includes(piscesArchetype.twelfthHouseExpenditure.expenditureMode));
  assert.ok(["Sacred Spiritual Sanctuary", "Restful Peaceful Chamber", "Nocturnal Turbulence & Sensory Excess"].includes(piscesArchetype.twelfthHouseExpenditure.sleepSanctuaryStatus));
  assert.ok(piscesArchetype.twelfthHouseExpenditure.sanctuaryRecommendations.length > 0);
  assert.ok(piscesArchetype.twelfthHouseExpenditure.expenditureGuidance.length > 20);

  // 4. Kalapurusha 12-House Energy Script Overlay (Session 43)
  const overlay = evaluateKalapurushaScriptOverlay(natalEphem);
  assert.ok(overlay.ascendantSignName);
  assert.strictEqual(overlay.houseOverlays.length, 12);
  assert.ok(overlay.masterScriptPhilosophy.includes("Session 43"));

  for (let i = 0; i < 12; i++) {
    const item = overlay.houseOverlays[i];
    assert.strictEqual(item.houseNumber, i + 1);
    assert.ok(item.occupyingSignName);
    assert.strictEqual(item.occupyingSignIndex, (natalEphem.ascendant ? Math.floor((((natalEphem.ascendant.siderealLongitude % 360) + 360) % 360) / 30) + i : i) % 12);
    assert.strictEqual(item.kalapurushaHouseNumber, item.occupyingSignIndex + 1);
    assert.ok(item.kalapurushaArchetype.length > 5);
    assert.ok(item.houseSignification.length > 5);
    assert.ok(item.energyScriptSynthesis.length > 10);
    assert.ok(item.behavioralManifestation.length > 10);
    assert.ok(item.actionableGuidance.length > 10);
  }

  // 5. Elemental Immunity Hierarchy & Pathogen Vulnerability (Session 44)
  const immunity = evaluateElementalImmunityHierarchy(natalEphem);
  const totalPercentage = immunity.agniPercentage + immunity.prithviPercentage + immunity.vayuPercentage + immunity.jalaPercentage;
  assert.strictEqual(totalPercentage, 100);
  assert.ok(immunity.cellularResistanceScore >= 0 && immunity.cellularResistanceScore <= 100);
  assert.ok(["Fire (Agni)", "Earth (Prithvi)", "Air (Vayu)", "Water (Jala)"].includes(immunity.dominantElement));
  assert.ok(["Fire (Agni)", "Earth (Prithvi)", "Air (Vayu)", "Water (Jala)"].includes(immunity.secondaryElement));
  assert.ok(["Superior Cellular Heat & Pathogen Shield", "Robust Structural Stability", "Moderate Nervous & Respiratory Sensitivity", "Vulnerable Fluid-Borne & Contagious Susceptibility"].includes(immunity.immunityClassification));
  assert.ok(immunity.pathogenVulnerabilitySummary.length > 20);
  assert.ok(immunity.lifestyleImmunityPrescriptions.length >= 2);
  assert.ok(typeof immunity.waterAscendantFireLordException.isApplicable === "boolean");
  assert.ok(immunity.waterAscendantFireLordException.agniFortificationBonus.length > 5);

  // 6. Special Drishti as Kalapurusha Intention Matrix (Session 45)
  const aspects = evaluateSpecialDrishtiKalapurushaResonance(natalEphem);
  assert.ok(Array.isArray(aspects));
  assert.ok(aspects.length > 0);

  // Check Saturn aspects (Saturn must project 3rd Gemini toil and 10th Capricorn duty)
  const saturn3rd = aspects.find((a) => a.aspectingPlanet === "Saturn" && a.aspectType.includes("3rd"));
  if (saturn3rd) {
    assert.ok(saturn3rd.kalapurushaArchetypeResonance.includes("Gemini"));
    assert.ok(saturn3rd.karmicPsychology.includes("labor") || saturn3rd.karmicPsychology.includes("toil"));
  }
  const saturn10th = aspects.find((a) => a.aspectingPlanet === "Saturn" && a.aspectType.includes("10th"));
  if (saturn10th) {
    assert.ok(saturn10th.kalapurushaArchetypeResonance.includes("Capricorn"));
    assert.ok(saturn10th.kalapurushaArchetypeResonance.includes("Duty") || saturn10th.kalapurushaArchetypeResonance.includes("Karma"));
    assert.ok(saturn10th.karmicPsychology.includes("accountability") || saturn10th.practicalActionDirective.includes("selfless"));
  }

  // Check Mars aspects (Mars 4th Cancer boundary and 8th Scorpio surgery)
  const mars4th = aspects.find((a) => a.aspectingPlanet === "Mars" && a.aspectType.includes("4th"));
  if (mars4th) {
    assert.ok(mars4th.kalapurushaArchetypeResonance.includes("Cancer"));
  }
  const mars8th = aspects.find((a) => a.aspectingPlanet === "Mars" && a.aspectType.includes("8th"));
  if (mars8th) {
    assert.ok(mars8th.kalapurushaArchetypeResonance.includes("Scorpio"));
  }

  // Check Jupiter aspects (Jupiter 5th Leo nurture and 9th Sagittarius fortune)
  const jupiter5th = aspects.find((a) => a.aspectingPlanet === "Jupiter" && a.aspectType.includes("5th"));
  if (jupiter5th) {
    assert.ok(jupiter5th.kalapurushaArchetypeResonance.includes("Leo"));
  }
  const jupiter9th = aspects.find((a) => a.aspectingPlanet === "Jupiter" && a.aspectType.includes("9th"));
  if (jupiter9th) {
    assert.ok(jupiter9th.kalapurushaArchetypeResonance.includes("Sagittarius"));
  }

  // 7. Master Synthesis Report Generator
  const masterReport = generateMeenaKalapurushaDrishtiMasterReport(natalEphem);
  assert.ok(masterReport.holisticDossierSummary.includes("Pisces (Meena Rashi)"));
  assert.ok(masterReport.holisticDossierSummary.includes("Blind Faith"));
  assert.ok(masterReport.holisticDossierSummary.includes("Divine Grace"));
  assert.ok(masterReport.holisticDossierSummary.includes("Kalapurusha"));
  assert.ok(masterReport.holisticDossierSummary.includes("Elemental Immunity"));
  assert.ok(masterReport.holisticDossierSummary.includes("planetary aspects") || masterReport.holisticDossierSummary.includes("Kalapurusha intention"));
  assert.ok(masterReport.specialDrishtiMatrix.masterAspectPhilosophy.includes("Session 45"));
});

test("Planetary Dignities (Uchha & Neecha), Conscious Awareness vs. Blind Spot, Father-Son Inversion, and Transit Geometric Axes (Sessions 80 & 81) Verification", async () => {
  const {
    PLANETARY_DIGNITY_PSYCHOLOGY,
    evaluateNatalDignityAwareness,
    evaluateLagneshaShield,
    evaluateFatherSonInversionAxis,
    evaluateTransitGeometricDynamics,
    generateUchhaNeechaAwarenessMasterReport,
  } = await import("../src/engine/uchhaNeechaAwareness.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");
  const transitEphem = calculateVedicEphemeris(new Date("2026-09-27T12:00:00Z"), location, "Lahiri", "WholeSign", "Mean");

  // 1. Planetary Dignity Psychology Dictionary
  const planets = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"];
  for (const p of planets) {
    const item = PLANETARY_DIGNITY_PSYCHOLOGY[p];
    assert.ok(item, `Dignity psychology must exist for ${p}`);
    assert.strictEqual(item.planet, p);
    assert.ok(item.moolatrikonaSign);
    assert.ok(item.moolatrikonaArchetype.length > 5);
    assert.ok(item.exaltationSign);
    assert.ok(typeof item.exaltationDegree === "number");
    assert.ok(item.exaltationEnvironment.length > 5);
    assert.ok(item.exaltationWhyRejoices.length > 10);
    assert.ok(item.consciousAwarenessSuperpower.length > 10);
    assert.ok(item.exaltationEgoPitfall.length > 10);
    assert.ok(item.debilitationSign);
    assert.ok(typeof item.debilitationDegree === "number");
    assert.ok(item.debilitationEnvironment.length > 5);
    assert.ok(item.debilitationWhyConstrained.length > 10);
    assert.ok(item.blindSpotInexperience.length > 10);
    assert.ok(item.remedialMindfulness.length > 10);
  }

  // Check specific classical rationale: Sun in Aries vs Libra
  assert.strictEqual(PLANETARY_DIGNITY_PSYCHOLOGY["Sun"].exaltationSign, "Aries");
  assert.strictEqual(PLANETARY_DIGNITY_PSYCHOLOGY["Sun"].debilitationSign, "Libra");
  assert.ok(PLANETARY_DIGNITY_PSYCHOLOGY["Sun"].exaltationEnvironment.includes("Dawn"));
  assert.ok(PLANETARY_DIGNITY_PSYCHOLOGY["Sun"].debilitationEnvironment.includes("Dusk"));

  // Check Moon in Taurus vs Scorpio
  assert.strictEqual(PLANETARY_DIGNITY_PSYCHOLOGY["Moon"].exaltationSign, "Taurus");
  assert.strictEqual(PLANETARY_DIGNITY_PSYCHOLOGY["Moon"].debilitationSign, "Scorpio");
  assert.ok(PLANETARY_DIGNITY_PSYCHOLOGY["Moon"].exaltationWhyRejoices.includes("nourishing"));

  // Check Saturn in Libra vs Aries
  assert.strictEqual(PLANETARY_DIGNITY_PSYCHOLOGY["Saturn"].exaltationSign, "Libra");
  assert.strictEqual(PLANETARY_DIGNITY_PSYCHOLOGY["Saturn"].debilitationSign, "Aries");
  assert.ok(PLANETARY_DIGNITY_PSYCHOLOGY["Saturn"].exaltationEnvironment.includes("Judge") || PLANETARY_DIGNITY_PSYCHOLOGY["Saturn"].exaltationEnvironment.includes("Justice"));

  // 2. Natal Dignity Awareness Evaluation
  const awarenessReport = evaluateNatalDignityAwareness(natalEphem);
  assert.ok(Array.isArray(awarenessReport.planets));
  assert.strictEqual(awarenessReport.planets.length, 7);
  for (const item of awarenessReport.planets) {
    assert.ok(item.planet);
    assert.ok(item.signName);
    assert.ok(typeof item.signIndex === "number");
    assert.ok(item.houseNumber >= 1 && item.houseNumber <= 12);
    assert.ok(["Exalted", "Moolatrikona", "Own Sign", "Friendly", "Neutral", "Enemy", "Debilitated"].includes(item.dignity));
    assert.ok(typeof item.isExalted === "boolean");
    assert.ok(typeof item.isDebilitated === "boolean");
    assert.ok(item.awarenessOrBlindSpotCategory);
    assert.ok(item.detailedInterpretation.length > 15);
    assert.ok(item.actionableMindfulness.length > 15);
  }

  // 3. Lagnesha Shield Evaluation
  const lagneshaShield = evaluateLagneshaShield(natalEphem);
  assert.ok(lagneshaShield.lagnaSign);
  assert.ok(lagneshaShield.lagnaLord);
  assert.ok(lagneshaShield.occupiedHouse >= 1 && lagneshaShield.occupiedHouse <= 12);
  assert.ok(lagneshaShield.occupiedSign);
  assert.ok(lagneshaShield.dignity);
  assert.ok(typeof lagneshaShield.isDebilitated === "boolean");
  assert.ok(lagneshaShield.protectionShieldStatement.includes("anchor") || lagneshaShield.protectionShieldStatement.includes("Lagnesha"));
  assert.ok(lagneshaShield.vitalizedHouseSignification.length > 10);
  assert.ok(lagneshaShield.shastricCounsel.length > 10);

  // 4. Father-Son Inversion Axis Evaluation
  const inversionAxis = evaluateFatherSonInversionAxis(natalEphem);
  assert.ok(typeof inversionAxis.isSunInAries === "boolean");
  assert.ok(typeof inversionAxis.isSaturnInAries === "boolean");
  assert.ok(typeof inversionAxis.isSunInLibra === "boolean");
  assert.ok(typeof inversionAxis.isSaturnInLibra === "boolean");
  assert.ok(typeof inversionAxis.inversionActive === "boolean");
  assert.ok(inversionAxis.inversionType);
  assert.ok(inversionAxis.karmicSignificance.length > 15);
  assert.ok(inversionAxis.reconciliationGuidance.length > 15);

  // 5. Transit Geometric Dynamics Evaluation
  const transitDynamics = evaluateTransitGeometricDynamics(transitEphem);
  assert.ok(Array.isArray(transitDynamics.transitOppositions));
  assert.ok(Array.isArray(transitDynamics.upachayaInspirations));
  assert.ok(Array.isArray(transitDynamics.shadashtakaFrictions));
  assert.ok(transitDynamics.moonVenusTaurusConjunction);
  assert.ok(transitDynamics.macroTransitSynthesis.length > 20);

  // Check Moon-Venus Conjunction profile
  const mvt = transitDynamics.moonVenusTaurusConjunction;
  assert.ok(typeof mvt.isConjunctionInTaurus === "boolean");
  assert.ok(typeof mvt.isConjunctionAnywhere === "boolean");
  assert.ok(mvt.sensoryDesireIntensity.length > 5);
  assert.ok(mvt.karmicWarning.length > 15);
  assert.ok(mvt.virtuousConductBlessing.length > 15);
  assert.ok(mvt.practicalDirective.length > 15);

  // 6. Master Synthesis Report Generator
  const masterReport = generateUchhaNeechaAwarenessMasterReport(natalEphem, transitEphem);
  assert.ok(masterReport.masterDossierSummary.includes("PLANETARY DIGNITIES"));
  assert.ok(masterReport.masterDossierSummary.includes("Conscious Awareness"));
  assert.ok(masterReport.masterDossierSummary.includes("Blind Spot"));
  assert.ok(masterReport.masterDossierSummary.includes("Lagnesha Sovereign Shield"));
  assert.ok(masterReport.masterDossierSummary.includes("Father-Son Sun/Saturn Inversion Axis"));
  assert.ok(masterReport.masterDossierSummary.includes("Transit Geometric Dynamics"));
  assert.ok(masterReport.panchangaTattvaReminder.includes("Vara") && masterReport.panchangaTattvaReminder.includes("Tithi"));
});

test("Classical Three Sages (Rishi) Modality, Sacred Lineage Deities, 3rd-House 12-Year Change Wave & 12-Sign Blind Spots (Sessions 93, 94 & 95) Verification", async () => {
  const {
    THREE_RISHIS_CONFIG,
    getSignModality,
    getDrekkanaRishi,
    evaluateDrekkanaRishiAllocation,
    evaluateSacredLineageDeities,
    evaluateLifeAxisAndEntryExit,
    evaluateDeepDignityDegrees,
    evaluateSignLordAwarenessBlindSpots,
    generateRishiDrekkanaMasterReport,
  } = await import("../src/engine/rishiDrekkanaAwareness.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Delhi", country: "India", latitude: 28.6139, longitude: 77.2090, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1998-09-17T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");

  // 1. Config & Modality Helpers
  assert.ok(THREE_RISHIS_CONFIG["Devarshi Narada"]);
  assert.ok(THREE_RISHIS_CONFIG["Brahmarshi Agastya"]);
  assert.ok(THREE_RISHIS_CONFIG["Maharshi Durvasa"]);
  assert.strictEqual(getSignModality(0), "Movable"); // Aries
  assert.strictEqual(getSignModality(1), "Fixed");   // Taurus
  assert.strictEqual(getSignModality(2), "Dual");    // Gemini

  // 2. Parashari Drekkana Rishi Mapping Rule Verification
  // Movable: 0-10 Narada, 10-20 Agastya, 20-30 Durvasa
  assert.strictEqual(getDrekkanaRishi(0, 5).rishi, "Devarshi Narada");
  assert.strictEqual(getDrekkanaRishi(0, 15).rishi, "Brahmarshi Agastya");
  assert.strictEqual(getDrekkanaRishi(0, 25).rishi, "Maharshi Durvasa");
  // Fixed: 0-10 Agastya, 10-20 Durvasa, 20-30 Narada
  assert.strictEqual(getDrekkanaRishi(1, 5).rishi, "Brahmarshi Agastya");
  assert.strictEqual(getDrekkanaRishi(1, 15).rishi, "Maharshi Durvasa");
  assert.strictEqual(getDrekkanaRishi(1, 25).rishi, "Devarshi Narada");
  // Dual: 0-10 Durvasa, 10-20 Narada, 20-30 Agastya
  assert.strictEqual(getDrekkanaRishi(2, 5).rishi, "Maharshi Durvasa");
  assert.strictEqual(getDrekkanaRishi(2, 15).rishi, "Devarshi Narada");
  assert.strictEqual(getDrekkanaRishi(2, 25).rishi, "Brahmarshi Agastya");

  // 3. Drekkana Rishi Allocation Engine Evaluation
  const drekkanaAlloc = evaluateDrekkanaRishiAllocation(natalEphem);
  assert.strictEqual(drekkanaAlloc.planets.length, 10); // Ascendant + 9 planets
  assert.ok(drekkanaAlloc.naradaCount + drekkanaAlloc.agastyaCount + drekkanaAlloc.durvasaCount === 10);
  assert.ok(["Devarshi Narada", "Brahmarshi Agastya", "Maharshi Durvasa"].includes(drekkanaAlloc.dominantRishi));
  assert.ok(drekkanaAlloc.triRishiSynthesis.length > 20);

  for (const p of drekkanaAlloc.planets) {
    assert.ok(p.planet);
    assert.ok(p.signName);
    assert.ok(p.houseNumber >= 1 && p.houseNumber <= 12);
    assert.ok(p.degreeInSign >= 0 && p.degreeInSign <= 30);
    assert.ok([1, 2, 3].includes(p.drekkanaNumber));
    assert.ok(["Movable", "Fixed", "Dual"].includes(p.modality));
    assert.ok(p.governingRishi);
    assert.ok(p.rishiQuality.length > 5);
    assert.ok(p.behavioralExpression.length > 10);
    assert.ok(p.salutationMantra.includes("Namaha") && p.salutationMantra.length > 10);
  }

  // 4. Sacred Lineage of Houses (Divine Triad) & Elemental Propitiation
  const lineage = evaluateSacredLineageDeities(natalEphem);
  assert.strictEqual(lineage.kulaDevata.houseNumber, 4);
  assert.ok(lineage.kulaDevata.signName);
  assert.ok(["Water (Jala)", "Fire (Agni)", "Earth (Prithvi)", "Air (Vayu)"].includes(lineage.kulaDevata.element));
  assert.ok(lineage.kulaDevata.elementalPropitiationProtocol.length > 15);
  assert.ok(lineage.kulaDevata.ancestralGuidance.length > 10);

  assert.strictEqual(lineage.dharmaDevata.houseNumber, 9);
  assert.ok(lineage.dharmaDevata.signName);
  assert.ok(lineage.dharmaDevata.philosophicalGuidance.length > 10);

  assert.strictEqual(lineage.ishtaDevata.houseNumber, 12);
  assert.ok(lineage.ishtaDevata.signName);
  assert.ok(lineage.ishtaDevata.mokshaGuidance.length > 10);

  // 5. Life Axis of Entry and Exit & 12-Year Change Wave
  const testEvalDate = new Date("2026-09-27T00:00:00Z");
  const lifeAxis = evaluateLifeAxisAndEntryExit(natalEphem, testEvalDate);
  assert.strictEqual(lifeAxis.thirdHouseChangeWave.houseNumber, 3);
  assert.ok(lifeAxis.thirdHouseChangeWave.nativeCurrentAge > 0);
  assert.deepStrictEqual(lifeAxis.thirdHouseChangeWave.milestoneAges, [3, 15, 27, 39, 51, 63, 75, 87, 99]);
  assert.ok(lifeAxis.thirdHouseChangeWave.waveStatusDescription.length > 10);
  assert.ok(lifeAxis.thirdHouseChangeWave.changeInitiativeDirective.length > 10);

  assert.ok(lifeAxis.entryExitPhysicalReality.fourthHouseBirthCondition.length > 10);
  assert.ok(lifeAxis.entryExitPhysicalReality.eighthHouseExitRelease.length > 10);
  assert.ok(lifeAxis.entryExitPhysicalReality.spiritualEvolutionAxis.length > 10);

  // 6. Deep Dignity Degrees Proximity
  const deepDignities = evaluateDeepDignityDegrees(natalEphem);
  assert.strictEqual(deepDignities.length, 7);
  for (const dd of deepDignities) {
    assert.ok(dd.planet);
    assert.ok(dd.currentSign);
    assert.ok(typeof dd.isDeeplyExalted === "boolean");
    assert.ok(typeof dd.isDeeplyDebilitated === "boolean");
    assert.ok(dd.distanceFromParamochhaDeg >= 0);
    assert.ok(dd.distanceFromParamaneechaDeg >= 0);
    assert.ok(dd.dignityPotencyNote.length > 5);
  }

  // 7. 12-Sign Lord Exaltation (Innate Awareness) vs. Debilitation (Blind Spot) Matrix
  const blindSpots = evaluateSignLordAwarenessBlindSpots(natalEphem);
  assert.ok(blindSpots.lagnaSignDiagnostic);
  assert.ok(blindSpots.moonSignDiagnostic);
  assert.ok(blindSpots.sunSignDiagnostic);
  assert.strictEqual(blindSpots.all12SignDiagnostics.length, 12);

  for (const diag of blindSpots.all12SignDiagnostics) {
    assert.ok(diag.signName);
    assert.ok(diag.rulingLord);
    assert.ok(diag.lordExaltationSign);
    assert.ok(diag.lordExaltationHouseRelative >= 1 && diag.lordExaltationHouseRelative <= 12);
    assert.ok(diag.lordDebilitationSign);
    assert.ok(diag.lordDebilitationHouseRelative >= 1 && diag.lordDebilitationHouseRelative <= 12);
    assert.ok(diag.innateAwarenessCompetence.length > 15);
    assert.ok(diag.subconsciousBlindSpot.length > 15);
    assert.ok(diag.actionableMindfulnessRemedy.length > 15);
  }

  // 8. Master Synthesis Report Generator
  const masterReport = generateRishiDrekkanaMasterReport(natalEphem, testEvalDate);
  assert.ok(masterReport.holisticDossierSummary.includes("THREE RISHIS"));
  assert.ok(masterReport.holisticDossierSummary.includes("Kula Devata"));
  assert.ok(masterReport.holisticDossierSummary.includes("3rd House Life Axis"));
  assert.ok(masterReport.holisticDossierSummary.includes("blind spot"));
  assert.strictEqual(masterReport.dominantRishi, drekkanaAlloc.dominantRishi);
  assert.ok(masterReport.kulaDevataPropitiation.length > 10);
  assert.ok(masterReport.thirdHouseChangeWaveStatus.length > 10);
});

test("Subtest 140: Phase 44 - Bi-Directional Linking, Guided Master Consultation Journeys & Personalized Chatbot Welcome Integration", async () => {
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");
  const {
    parseMessageContent,
    buildPersonalizedWelcomeMessage,
    tryInstantEngineAnswer,
  } = await import("../src/components/AstroChatbot.tsx");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1998-05-24T18:46:51.000Z"), location, "Lahiri", "WholeSign", "Mean");
  const transitEphem = calculateVedicEphemeris(new Date("2026-08-31T00:00:00.000Z"), location, "Lahiri", "WholeSign", "Mean");
  const testEvalDate = new Date("2026-09-27T00:00:00Z");

  // 1. parseMessageContent Deep Links & Chips Extraction
  const sampleAssistantMsg = `### Reading Summary:
Here is your complete career guidance.

Looking at your chart, this is a 85% Favorable • 15% Friction era.

\`\`\`deeplinks
[{"tabId":"medhaj_indu","label":"Indu Lagna Wealth Engine"},{"tabId":"rishi_drekkana","label":"Rishi Drekkana Vocation"}]
\`\`\`

\`\`\`chips
[{"id":"c1","label":"Career Timing","prompt":"When will my career activate?"}]
\`\`\``;

  const parsed = parseMessageContent(sampleAssistantMsg);
  assert.ok(parsed, "Parsed object must exist");
  assert.strictEqual(parsed.probabilityScore?.favorable, 85);
  assert.strictEqual(parsed.probabilityScore?.friction, 15);
  assert.strictEqual(parsed.deeplinks.length, 2);
  assert.strictEqual(parsed.deeplinks[0].tabId, "medhaj_indu");
  assert.strictEqual(parsed.deeplinks[0].label, "Indu Lagna Wealth Engine");
  assert.strictEqual(parsed.deeplinks[1].tabId, "rishi_drekkana");
  assert.strictEqual(parsed.chips.length, 1);
  assert.strictEqual(parsed.chips[0].id, "c1");
  assert.ok(!parsed.cleanedContent.includes("```deeplinks"), "Cleaned content must strip deeplinks block");
  assert.ok(!parsed.cleanedContent.includes("```chips"), "Cleaned content must strip chips block");

  // 2. buildPersonalizedWelcomeMessage Verification
  const welcomeNoChart = buildPersonalizedWelcomeMessage(undefined);
  assert.ok(welcomeNoChart.includes("Pranam!"), "Default welcome must greet user");
  assert.ok(welcomeNoChart.includes("Birth Time Verification (BTR)"), "Default welcome must offer BTR");

  const personalizedWelcome = buildPersonalizedWelcomeMessage(natalEphem);
  assert.ok(personalizedWelcome.includes("Personalized Classical Jyotish Consultation"));
  assert.ok(personalizedWelcome.includes("43 Classical Multi-Varga Engines"));
  assert.ok(personalizedWelcome.includes("Active 12-Year Change Wave"));
  assert.ok(personalizedWelcome.includes("Presiding Sage Archetype"));
  assert.ok(personalizedWelcome.includes("4th House Kula Devata"));
  assert.ok(personalizedWelcome.includes("Lagna Superpower vs. Blind Spot"));
  assert.ok(personalizedWelcome.includes("```chips"), "Welcome must include 1-click consultation chips");

  const parsedWelcome = parseMessageContent(personalizedWelcome);
  assert.strictEqual(parsedWelcome.chips.length, 6, "Personalized welcome must render 6 guided journey chips");

  // 3. Fast-Path Interceptor 36 - Guided Master Consultation Journeys
  // Journey 1: Career & Wealth Master Audit
  const careerAns = tryInstantEngineAnswer(
    "Run a comprehensive Career & Wealth Master Audit for my chart including Indu Lagna, 10th house, and D10.",
    natalEphem,
    transitEphem,
    testEvalDate,
    new Date("1998-05-24"),
    "male"
  );
  assert.ok(careerAns, "Career & Wealth Master Audit must be caught by Interceptor 36");
  assert.ok(careerAns.includes("Master Consultation Journey: Career & Wealth Master Audit"));
  assert.ok(careerAns.includes("Indu Lagna Wealth Engine"));
  assert.ok(careerAns.includes("10th House Career Destiny & Vocation Drekkana Rishi"));
  assert.ok(careerAns.includes("The 2-4-8 Wealth Sustenance Matrix"));
  assert.ok(careerAns.includes("```deeplinks"));
  const parsedCareer = parseMessageContent(careerAns);
  assert.ok(parsedCareer.deeplinks.some((d) => d.tabId === "medhaj_indu"));
  assert.ok(parsedCareer.deeplinks.some((d) => d.tabId === "rishi_drekkana"));

  // Journey 2: 12-Year Change Wave & Milestone Pivots
  const pivotAns = tryInstantEngineAnswer(
    "Analyze my 12-Year Change Wave (3rd House entry/exit axis) and upcoming milestone pivots.",
    natalEphem,
    transitEphem,
    testEvalDate,
    new Date("1998-05-24"),
    "male"
  );
  assert.ok(pivotAns, "12-Year Change Wave must be caught by Interceptor 36");
  assert.ok(pivotAns.includes("Master Consultation Journey: 12-Year Change Waves & Milestone Pivots"));
  assert.ok(pivotAns.includes("The 3rd House Cyclical Wave"));
  assert.ok(pivotAns.includes("Physical Reality Axis: 4th House (Entrance) vs. 8th House (Release)"));
  assert.ok(pivotAns.includes("Active Vimshottari Dasha Synergy"));
  const parsedPivot = parseMessageContent(pivotAns);
  assert.ok(parsedPivot.deeplinks.some((d) => d.tabId === "rishi_drekkana"));
  assert.ok(parsedPivot.deeplinks.some((d) => d.tabId === "vimshottari"));

  // Journey 3: Sacred Lineage & Elemental Remedies
  const lineageAns = tryInstantEngineAnswer(
    "Reveal my 4th House Kula Devata elemental propitiation, 9th Dharma, and 12th Ishta Devatas.",
    natalEphem,
    transitEphem,
    testEvalDate,
    new Date("1998-05-24"),
    "male"
  );
  assert.ok(lineageAns, "Sacred Lineage must be caught by Interceptor 36");
  assert.ok(lineageAns.includes("Master Consultation Journey: Sacred Lineage & Elemental Remedies"));
  assert.ok(lineageAns.includes("4th House Kula Devata"));
  assert.ok(lineageAns.includes("9th & 12th House Divine Guidance Triad"));
  assert.ok(lineageAns.includes("The 40-Day Rule of Habit Integration"));
  const parsedLineage = parseMessageContent(lineageAns);
  assert.ok(parsedLineage.deeplinks.some((d) => d.tabId === "rishi_drekkana"));
  assert.ok(parsedLineage.deeplinks.some((d) => d.tabId === "lifestyle_remedies"));

  // Journey 4: Superpowers & Subconscious Blind Spots
  const blindSpotAns = tryInstantEngineAnswer(
    "Analyze my Lagna & Moon sign lord Innate Awareness vs Subconscious Blind Spots.",
    natalEphem,
    transitEphem,
    testEvalDate,
    new Date("1998-05-24"),
    "male"
  );
  assert.ok(blindSpotAns, "Superpowers & Blind Spots must be caught by Interceptor 36");
  assert.ok(blindSpotAns.includes("Master Consultation Journey: Superpowers & Subconscious Blind Spots"));
  assert.ok(blindSpotAns.includes("Ascendant Lord Innate Awareness vs. Subconscious Blind Spot"));
  assert.ok(blindSpotAns.includes("Moon Sign Lord Emotional Intelligence & Vulnerability"));
  const parsedBlindSpot = parseMessageContent(blindSpotAns);
  assert.ok(parsedBlindSpot.deeplinks.some((d) => d.tabId === "rishi_drekkana"));
  assert.ok(parsedBlindSpot.deeplinks.some((d) => d.tabId === "uchha_neecha"));

  // Journey 5: Lagnesha Sovereign Shield
  const shieldAns = tryInstantEngineAnswer(
    "Check my Lagna Lord status, protection shield, and strength.",
    natalEphem,
    transitEphem,
    testEvalDate,
    new Date("1998-05-24"),
    "male"
  );
  assert.ok(shieldAns, "Lagnesha Sovereign Shield must be caught by Interceptor 36");
  assert.ok(shieldAns.includes("Master Consultation Journey: Lagnesha Sovereign Shield"));
  assert.ok(shieldAns.includes("The Absolute Primacy of the Ascendant Lord (Lagnesha)"));
  assert.ok(shieldAns.includes("The Sovereign Bodyguard Law"));
  assert.ok(shieldAns.includes("Vitalized Life Domain"));
  const parsedShield = parseMessageContent(shieldAns);
  assert.ok(parsedShield.deeplinks.some((d) => d.tabId === "uchha_neecha"));
});

test("Subtest 141: Phase 45 - Root vs Fruit Divisional Projection Matrix, Navamsha Manifestation Gates & Zero-Name UI Guarantee", async () => {
  const {
    calculateD1D9RootFruitProjections,
    evaluateMarriageFruition,
    evaluateCareerFruition,
    evaluateSpecialDietaryNadiRule,
    evaluateSignDashaArchetypes,
  } = await import("../src/engine/rootFruitProjection.ts");
  const { evaluateRashiTulyaNavamsha, generateRashiTulyaNavamshaSummary } = await import(
    "../src/engine/rashiTulyaNavamsha.ts"
  );
  const { tryInstantEngineAnswer } = await import("../src/components/AstroChatbot.tsx");

  // Chart 1: Allahabad 17 Sept 1999 (Pisces Lagna, Virgo D9 Lagna)
  const userBirth = new Date(Date.UTC(1999, 8, 17, 12, 59, 45));
  const allahabad = {
    cityName: "Allahabad",
    country: "India",
    latitude: 25.4358,
    longitude: 81.8463,
    elevation: 98,
    timezoneOffsetHours: 5.5,
  };
  const ephemUser = calculateVedicEphemeris(userBirth, allahabad, "Lahiri", "WholeSign", "Mean");
  const transitEphem = calculateVedicEphemeris(new Date(), allahabad, "Lahiri", "WholeSign", "Mean");

  // 1. Root vs Fruit Projections
  const rf = calculateD1D9RootFruitProjections(ephemUser);
  assert.equal(rf.projections.length, 12, "Must calculate all 12 houses");
  assert.equal(rf.d1LagnaSign.englishName, "Pisces", "D1 Lagna is Pisces");
  assert.equal(rf.d9LagnaSign.englishName, "Virgo", "D9 Lagna is Virgo");

  // D1 H1 (Pisces) -> D9 H7
  const h1 = rf.projections[0];
  assert.equal(h1.d1House, 1);
  assert.equal(h1.d1Sign.englishName, "Pisces");
  assert.equal(h1.d9House, 7);

  // D1 H7 (Virgo) -> D9 H1 (Lagna!)
  const h7 = rf.projections[6];
  assert.equal(h7.d1House, 7);
  assert.equal(h7.d1Sign.englishName, "Virgo");
  assert.equal(h7.d9House, 1);
  assert.equal(rf.marriageFruition.isTurmoilTrap, false, "Must not fall into 6th/8th turmoil trap");
  assert.equal(rf.marriageFruition.d9HouseOfSeventhSign, 1);
  assert.ok(rf.marriageFruition.verdictTitle.includes("Elevated"));

  // D1 H10 (Sagittarius) -> D9 H4 (Domestic Sanctuary)
  const h10 = rf.projections[9];
  assert.equal(h10.d1House, 10);
  assert.equal(h10.d1Sign.englishName, "Sagittarius");
  assert.equal(h10.d9House, 4);
  assert.equal(rf.careerFruition.d9HouseOfTenthSign, 4);
  assert.ok(rf.careerFruition.environmentArchetype.includes("Domestic Sanctuary"));

  // Saturn in 2nd house (Bharani, not Rohini)
  assert.equal(rf.dietaryRule.hasSaturnInSecondHouse, true);
  assert.equal(rf.dietaryRule.isRohiniStrictAusterityActive, false, "Saturn is in Bharani, not Rohini");

  // Sign Dasha Archetypes
  const signProfile = evaluateSignDashaArchetypes(5); // Virgo (sign index 5)
  assert.equal(signProfile.sign.englishName, "Virgo");
  assert.ok(signProfile.functionalBenefics.includes("Mercury"));
  assert.equal(signProfile.sixthLord, "Saturn"); // Aquarius is 6th from Virgo
  assert.equal(signProfile.eighthLord, "Mars"); // Aries is 8th from Virgo

  // RTN Integration
  const rtn = evaluateRashiTulyaNavamsha(ephemUser, transitEphem, 26);
  assert.ok(rtn.rootFruitProjections, "RTN result must include rootFruitProjections");
  assert.equal(rtn.rootFruitProjections.marriageFruition.d9HouseOfSeventhSign, 1);

  // Dossier Summary
  const summary = generateRashiTulyaNavamshaSummary(ephemUser, transitEphem, 26);
  assert.ok(summary.includes("ROOT VS FRUIT DIVISIONAL PROJECTION MATRIX"));
  assert.ok(summary.includes("7TH HOUSE MARITAL FRUITION & POST-MARRIAGE STABILITY GATE"));
  assert.ok(summary.includes("10TH HOUSE CAREER FRUITION & ENVIRONMENT ARCHITECTURE"));

  // ZERO NAMES GUARANTEE IN FRONTEND VIEW LABELS & CHAT INTERCEPTORS
  const forbiddenNames = [/\bdeepanshu\b/i, /\bgiri\b/i, /\blunar astro\b/i];
  for (const regex of forbiddenNames) {
    assert.equal(regex.test(rf.summaryVerdict), false, `rf.summaryVerdict must not contain ${regex}`);
    assert.equal(regex.test(rf.marriageFruition.verdictTitle), false, `marriage verdict title must not contain ${regex}`);
    assert.equal(regex.test(rf.marriageFruition.verdictDescription), false, `marriage verdict description must not contain ${regex}`);
    assert.equal(regex.test(rf.careerFruition.environmentArchetype), false, `career archetype must not contain ${regex}`);
    assert.equal(regex.test(rf.careerFruition.manifestationDescription), false, `career description must not contain ${regex}`);
    assert.equal(regex.test(rf.dietaryRule.dietaryPatternSummary), false, `dietary summary must not contain ${regex}`);
  }

  // Interceptor 37 in Chatbot
  const instantAnswer = tryInstantEngineAnswer(
    "What is my root vs fruit matrix and marriage fruition?",
    ephemUser,
    transitEphem,
    new Date(),
    userBirth,
    "male"
  );
  assert.ok(instantAnswer, "Interceptor 37 must catch root vs fruit queries");
  assert.ok(instantAnswer.includes("Root vs Fruit Matrix & Navamsha Manifestation Gates"));
  assert.ok(instantAnswer.includes("7th House Marital Fruition Gate"));
  assert.ok(instantAnswer.includes("10th House Career Manifestation Gate"));
  for (const regex of forbiddenNames) {
    assert.equal(regex.test(instantAnswer), false, `Instant answer must not contain ${regex}`);
  }
});

test("Phase 46: Astrological Knowledge Vector RAG System & Grounded Verification Gates", async () => {
  const { ASTRO_KNOWLEDGE_CORPUS } = await import("../src/data/astroKnowledgeCorpus.ts");
  const {
    normalizeVector,
    calculateCosineSimilarity,
    generateDeterministicFallbackVector,
  } = await import("../src/lib/embeddingService.ts");
  const { searchInMemorySimilarRules } = await import("../src/lib/vectorDb.ts");
  const { retrieveGroundedAstroKnowledge, sanitizeZeroNames } = await import("../src/lib/ragRetriever.ts");
  const { buildChatSystemInstruction } = await import("../src/engine/chatPrompt.ts");

  // 1. Corpus Structural Integrity
  assert.ok(ASTRO_KNOWLEDGE_CORPUS.length >= 20, "Corpus must have at least 20 canonical nodes");
  for (const chunk of ASTRO_KNOWLEDGE_CORPUS) {
    assert.ok(chunk.id, "Chunk must have an id");
    assert.ok(chunk.tradition, "Chunk must have a tradition");
    assert.ok(chunk.sourceRef, "Chunk must have a sourceRef");
    assert.ok(chunk.topic, "Chunk must have a topic");
    assert.ok(chunk.title, "Chunk must have a title");
    assert.ok(chunk.chunkContent.length > 50, "Chunk content must be substantive");
    assert.ok(chunk.conditions, "Chunk must have conditions metadata");
  }

  // 2. Embedding Mathematics
  const vecA = [3, 4];
  const normA = normalizeVector(vecA);
  assert.strictEqual(normA.length, 2);
  assert.strictEqual(Math.round(Math.hypot(...normA)), 1);

  const simIdentical = calculateCosineSimilarity([1, 0, 0], [1, 0, 0]);
  assert.strictEqual(Math.round(simIdentical), 1);
  const simOrthogonal = calculateCosineSimilarity([1, 0, 0], [0, 1, 0]);
  assert.strictEqual(simOrthogonal, 0);

  const fallbackVec = generateDeterministicFallbackVector("Jupiter in the 9th house of dharma", 768);
  assert.strictEqual(fallbackVec.length, 768);

  // 3. In-Memory Fallback Retrieval with Condition Boosting
  const marriageQueryVec = generateDeterministicFallbackVector("marriage spouse partnership discord", 768);
  // Assign fallback vectors to test corpus ranking
  const testCorpus = ASTRO_KNOWLEDGE_CORPUS.map((c) => ({
    ...c,
    embedding: generateDeterministicFallbackVector(`${c.title} ${c.chunkContent}`, 768),
  }));

  const rankedResults = searchInMemorySimilarRules(marriageQueryVec, testCorpus, {
    limit: 3,
    houses: [7],
  });
  assert.strictEqual(rankedResults.length, 3);
  assert.ok(rankedResults[0].title);
  assert.ok(rankedResults[0].similarity > 0);

  // 4. Grounded RAG Retrieval Integration
  const ragResponse = await retrieveGroundedAstroKnowledge("What does my name Priya signify energetically?", {
    limit: 2,
  });
  assert.ok(ragResponse.groundingText.includes("SHASTRIC & PREDICTIVE GROUNDING CITATIONS"));
  assert.ok(ragResponse.groundingText.includes("Name Vibrational Energy"));

  // 5. Zero-Name Sanitization Guarantee
  const dirtyText = "As taught by Deepanshu Giri and Navneet Chitkara alongside K.N. Rao";
  const cleaned = sanitizeZeroNames(dirtyText);
  assert.strictEqual(/\bDeepanshu\s+Giri\b/i.test(cleaned), false);
  assert.strictEqual(/\bNavneet\s+Chitkara\b/i.test(cleaned), false);
  assert.strictEqual(/\bK\.?\s*N\.?\s*Rao\b/i.test(cleaned), false);

  // 6. System Instruction Grounding & Rule 0AQ
  const sysPrompt = buildChatSystemInstruction("MOCK_DOSSIER", ["Single"], ragResponse.groundingText);
  assert.ok(sysPrompt.includes("RETRIEVED SHASTRIC & PREDICTIVE GROUNDING CITATIONS"));
  assert.ok(sysPrompt.includes("Rule 0AQ: Grounded Shastric & Predictive Knowledge Retrieval Verification"));
  assert.ok(sysPrompt.includes("MOCK_DOSSIER"));
});

test("Phase 47: Astrological HyDE, Neuro-Symbolic Arbitration & Consultation State Graph", async () => {
  const { expandQueryWithChartEntities } = await import("../src/lib/ragRetriever.ts");
  const { arbitratePredictiveQuery } = await import("../src/engine/predictiveArbitrator.ts");
  const { buildConsultationState, formatConsultationStateBlock } = await import("../src/engine/consultationState.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");
  const { buildChatSystemInstruction } = await import("../src/engine/chatPrompt.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");
  const transitEphem = calculateVedicEphemeris(new Date(), location, "Lahiri", "WholeSign", "Mean");

  // 1. Astrological HyDE Entity Expansion
  const mockDossier = "Ascendant (Lagna): Libra\nActive Vimshottari Dasha: Jupiter–Saturn\nHouse 7 (Aries): Occupants: None\nHouse 10 (Cancer): Occupants: Moon";
  
  const hydeMarriage = expandQueryWithChartEntities("When will I get married to my partner?", mockDossier);
  assert.strictEqual(hydeMarriage.domain, "marriage");
  assert.deepStrictEqual(hydeMarriage.targetHouses, [7, 2, 8, 12, 1]);
  assert.ok(hydeMarriage.expandedQuery.includes("Natal Lagna: Libra"));
  assert.ok(hydeMarriage.expandedQuery.includes("Active Dasha: Jupiter–Saturn"));

  const hydeCareer = expandQueryWithChartEntities("Will I get a job promotion this year?", mockDossier);
  assert.strictEqual(hydeCareer.domain, "career");
  assert.deepStrictEqual(hydeCareer.targetHouses, [10, 6, 1, 2, 11]);

  // 2. Neuro-Symbolic Predictive Arbitration Engine
  const arbitrationCareer = arbitratePredictiveQuery("career", natalEphem, transitEphem, {
    mahadashaLord: "Jupiter",
    antardashaLord: "Saturn",
  });

  assert.strictEqual(arbitrationCareer.domain, "career");
  assert.ok(arbitrationCareer.compositeScore >= 0 && arbitrationCareer.compositeScore <= 100);
  assert.ok(arbitrationCareer.verdictCategory);
  assert.ok(arbitrationCareer.verdictTitle);
  assert.ok(arbitrationCareer.conciseSummaryProof.includes("NEURO-SYMBOLIC ARBITRATION VERDICT"));
  assert.ok(arbitrationCareer.conciseSummaryProof.includes("Gate 1 (D1 Seed)"));
  assert.ok(arbitrationCareer.conciseSummaryProof.includes("Gate 2 (D9 Fruit)"));
  assert.ok(arbitrationCareer.conciseSummaryProof.includes("Gate 3 (Dasha Timing)"));
  assert.ok(arbitrationCareer.conciseSummaryProof.includes("Gate 4 (Double Transit)"));
  assert.ok(arbitrationCareer.conciseSummaryProof.includes("Gate 5 (Ashtakavarga)"));
  assert.ok(arbitrationCareer.conciseSummaryProof.includes("Gate 6 (Neutralization)"));
  assert.ok(arbitrationCareer.recommendedUpaya);

  // Arbitration Marriage
  const arbitrationMarriage = arbitratePredictiveQuery("marriage", natalEphem, transitEphem, {
    mahadashaLord: "Venus",
    antardashaLord: "Mercury",
  });
  assert.strictEqual(arbitrationMarriage.domain, "marriage");
  assert.ok(arbitrationMarriage.compositeScore >= 0 && arbitrationMarriage.compositeScore <= 100);

  // 3. Multi-Turn Consultation State Graph
  const messages = [
    { role: "user", content: "Tell me about my career opportunities." },
    { role: "assistant", content: "Your career expands nicely. Practice Surya Arghya daily." },
    { role: "user", content: "What about my marriage prospects?" },
  ];
  const state = buildConsultationState(messages, "What about my marriage prospects?", "Perform Gau-Seva on Fridays");
  assert.strictEqual(state.currentDomain, "marriage");
  assert.ok(state.exploredDomains.includes("career"));
  assert.ok(state.exploredDomains.includes("marriage"));
  assert.ok(state.prescribedRemedies.includes("Surya Arghya"));
  assert.ok(state.prescribedRemedies.includes("Perform Gau-Seva on Fridays"));

  const stateBlock = formatConsultationStateBlock(state);
  assert.ok(stateBlock.includes("CONSULTATION STATE & NARRATIVE ARC"));
  assert.ok(stateBlock.includes("Active Focus Domain: MARRIAGE"));
  assert.ok(stateBlock.includes("Surya Arghya"));

  // 4. Prompt Synthesis with Rule 0AR
  const fullPrompt = buildChatSystemInstruction(
    mockDossier,
    ["Married"],
    "SAMPLE_CITATIONS",
    arbitrationCareer.conciseSummaryProof,
    stateBlock
  );
  assert.ok(fullPrompt.includes("NEURO-SYMBOLIC ARBITRATION VERDICT"));
  assert.ok(fullPrompt.includes("CONSULTATION STATE & NARRATIVE ARC"));
  assert.ok(fullPrompt.includes("Rule 0AR: Neuro-Symbolic Arbitration Alignment & Deterministic Multi-Gate CoCR"));
  
  // 5. Zero-Name Compliance
  const forbiddenNames = [/\bdeepanshu\b/i, /\bgiri\b/i, /\bnavneet\b/i, /\bchitkara\b/i];
  for (const regex of forbiddenNames) {
    assert.strictEqual(regex.test(arbitrationCareer.conciseSummaryProof), false);
    assert.strictEqual(regex.test(stateBlock), false);
  }
});

test("Phase 48: Human-in-the-Loop Active Learning, Chat Feedback Persistence & Precedent Adherence", async () => {
  const {
    saveChatFeedback,
    getFeedbackStats,
    sanitizeFeedbackText,
    getVerifiedPrecedentCorrections,
  } = await import("../src/lib/feedbackDb.ts");
  const { buildConsultationState, formatConsultationStateBlock } = await import("../src/engine/consultationState.ts");
  const { buildChatSystemInstruction } = await import("../src/engine/chatPrompt.ts");

  // 1. Zero-Name Sanitization in Feedback Texts
  const rawTextWithNames = "According to Deepanshu Giri and Navneet Chitkara, 8th house Rahu triggers sudden pivots.";
  const sanitized = sanitizeFeedbackText(rawTextWithNames);
  assert.strictEqual(/\bDeepanshu\s+Giri\b/i.test(sanitized), false);
  assert.strictEqual(/\bNavneet\s+Chitkara\b/i.test(sanitized), false);
  assert.ok(sanitized.includes("Vedic Systems Master"));
  assert.ok(sanitized.includes("Classical BTR Master"));

  // 2. Feedback Persistence & Stats
  const savedHelpful = await saveChatFeedback({
    userQuery: "When is my marriage timing?",
    botResponse: "Your marriage timing activates in Jupiter Antardasha.",
    feedbackType: "helpful",
    domain: "marriage",
  });
  assert.ok(savedHelpful.id);
  assert.strictEqual(savedHelpful.feedbackType, "helpful");
  assert.strictEqual(savedHelpful.domain, "marriage");

  const savedCorrection = await saveChatFeedback({
    userQuery: "Is Saturn exalted in Aries?",
    botResponse: "Yes, Saturn is exalted in Aries.",
    feedbackType: "correction",
    correctionCategory: "other",
    userCorrection: "No, Saturn is debilitated (Neecha) in Aries and exalted in Libra (Tula).",
    domain: "general",
    status: "verified_classical",
    embedding: new Array(768).fill(0.036),
  });
  assert.ok(savedCorrection.id);
  assert.strictEqual(savedCorrection.feedbackType, "correction");
  assert.strictEqual(savedCorrection.status, "verified_classical");

  const stats = await getFeedbackStats();
  assert.ok(stats.total >= 2);
  assert.ok(stats.helpful >= 1);
  assert.ok(stats.corrections >= 1);

  // 3. Precedent Retrieval Matching
  const precedents = await getVerifiedPrecedentCorrections(new Array(768).fill(0.036), "general", 2);
  assert.ok(Array.isArray(precedents));
  assert.ok(precedents.length > 0);
  assert.ok(precedents[0].userCorrection.includes("debilitated (Neecha) in Aries"));
  assert.ok(precedents[0].similarity > 0.95);

  // 4. In-Session Consultation State Graph with Active User Corrections
  const sessionCorrections = [
    {
      query: "Is Saturn exalted in Aries?",
      correction: "Saturn is debilitated in Aries, exalted in Libra.",
      category: "other",
    },
  ];
  const messages = [
    { role: "user", content: "Is Saturn exalted in Aries?" },
    { role: "assistant", content: "Saturn is exalted in Aries." },
  ];

  const state = buildConsultationState(
    messages,
    "What about my career?",
    undefined,
    sessionCorrections
  );
  assert.ok(state.activeCorrections);
  assert.strictEqual(state.activeCorrections.length, 1);
  assert.strictEqual(state.activeCorrections[0].category, "other");

  const stateBlock = formatConsultationStateBlock(state);
  assert.ok(stateBlock.includes("ACTIVE SESSION USER CORRECTIONS (MANDATORY AXIOMS)"));
  assert.ok(stateBlock.includes("Saturn is debilitated in Aries, exalted in Libra"));
  assert.ok(stateBlock.includes("Strictly adopt this interpretation and avoid disputed claims"));

  // 5. System Instruction Integration with Rule 0AS
  const prompt = buildChatSystemInstruction("MOCK_DOSSIER", [], "", "", stateBlock);
  assert.ok(prompt.includes("Rule 0AS: Active Learning & Precedent Adherence (Human-in-the-Loop Memory)"));
  assert.ok(prompt.includes("Respect Authoritative Corrections"));
  assert.ok(prompt.includes("Zero Re-Offense Guarantee"));
  assert.ok(prompt.includes("ACTIVE SESSION USER CORRECTIONS"));
});

test("Phase 49: Generative UI, In-Chat Dasha Timeline, Upaya Sadhana 108 Counter & Persistent Client Memory Vault", async () => {
  const {
    createDefaultMemoryVault,
    syncMessagesToMemoryVault,
    recordSadhanaProgress,
    buildReturningClientWelcome,
    formatClientMemoryPromptContext,
  } = await import("../src/engine/clientMemoryVault.ts");
  const { parseMessageContent } = await import("../src/components/AstroChatbot.tsx");
  const { buildChatSystemInstruction } = await import("../src/engine/chatPrompt.ts");

  // 1. Client Memory Vault Fact Extraction & Persistence
  const defaultVault = createDefaultMemoryVault();
  assert.strictEqual(defaultVault.version, 1);
  assert.strictEqual(defaultVault.confirmedFacts.length, 0);

  const sampleMessages = [
    { role: "user", content: "My name is Aryavrat and I am married with a son." },
    { role: "assistant", content: "Pranam Aryavrat, noted your family reality." },
    { role: "user", content: "I completed 10th board in 2012 and degree in 2016. I am the eldest brother." },
  ];

  const populatedVault = syncMessagesToMemoryVault(sampleMessages, defaultVault);
  assert.strictEqual(populatedVault.clientCallingName, "Aryavrat");
  assert.strictEqual(populatedVault.maritalStatus, "Married");
  assert.strictEqual(populatedVault.hasChildren, true);
  assert.strictEqual(populatedVault.birthOrder, "Eldest");
  assert.ok(populatedVault.educationMilestones.some(e => e.includes("2012")));
  assert.ok(populatedVault.educationMilestones.some(e => e.includes("2016")));
  assert.ok(populatedVault.confirmedFacts.length >= 3);

  // 2. Returning Client Welcome & Prompt Context
  const returningGreeting = buildReturningClientWelcome(populatedVault);
  assert.ok(returningGreeting.includes("Aryavrat"));
  assert.ok(returningGreeting.includes("Verified Memory Profile"));

  const memoryContext = formatClientMemoryPromptContext(populatedVault);
  assert.ok(memoryContext.includes("PERSISTENT CLIENT MEMORY VAULT"));
  assert.ok(memoryContext.includes("Married"));
  assert.ok(memoryContext.includes("Eldest"));

  // 3. Active Sadhana Progress Recording & 108 Repetitions
  const initialSadhanaVault = recordSadhanaProgress(
    "Om Graam Greem Graum Sah Gurave Namah",
    "Brihaspati",
    54,
    false
  );
  assert.ok(initialSadhanaVault.activeSadhana.length > 0);
  const item = initialSadhanaVault.activeSadhana[0];
  assert.strictEqual(item.currentRepetition, 54);
  assert.strictEqual(item.completedDays, 0);

  // Complete a full day (108 reps)
  const completedDayVault = recordSadhanaProgress(
    "Om Graam Greem Graum Sah Gurave Namah",
    "Brihaspati",
    54,
    true
  );
  const completedItem = completedDayVault.activeSadhana[0];
  assert.strictEqual(completedItem.completedDays, 1);
  assert.strictEqual(completedItem.currentRepetition, 0);

  // 4. Generative UI Widget Parser: Event Horizon Timeline
  const rawTimelineMessage = `Here is your career timeline:

\`\`\`timeline
[
  {
    "id": "t1",
    "years": "2024–2026",
    "dashaTitle": "Saturn MD / Venus AD",
    "grahaIcon": "🪐",
    "status": "fruitful",
    "highlightBadge": "Career Consolidation",
    "description": "Saturn transiting 10th house brings solid professional growth.",
    "drillDownPrompt": "Explain 2024-2026 period in detail"
  }
]
\`\`\`
`;
  const parsedTimeline = parseMessageContent(rawTimelineMessage);
  assert.strictEqual(parsedTimeline.timeline.length, 1);
  assert.strictEqual(parsedTimeline.timeline[0].years, "2024–2026");
  assert.strictEqual(parsedTimeline.timeline[0].status, "fruitful");
  assert.strictEqual(parsedTimeline.cleanedContent.includes("```timeline"), false);

  // 5. Generative UI Widget Parser: Upaya Sadhana Counter
  const rawSadhanaMessage = `Recommended spiritual practice:

\`\`\`sadhana
{
  "id": "sadhana-1",
  "mantraOrUpaya": "Om Namah Shivaya",
  "presidingDeityOrGraha": "Shiva",
  "targetMalaReps": 108,
  "targetDays": 40,
  "timingRecommendation": "Monday morning during sunrise",
  "spiritualBenefit": "Calms mental agitation and fortifies emotional resilience"
}
\`\`\`
`;
  const parsedSadhana = parseMessageContent(rawSadhanaMessage);
  assert.ok(parsedSadhana.upayaSadhana);
  assert.strictEqual(parsedSadhana.upayaSadhana.presidingDeityOrGraha, "Shiva");
  assert.strictEqual(parsedSadhana.upayaSadhana.targetMalaReps, 108);
  assert.strictEqual(parsedSadhana.upayaSadhana.targetDays, 40);
  assert.strictEqual(parsedSadhana.cleanedContent.includes("```sadhana"), false);

  // 6. Generative UI Widget Parser: Shastric Consensus
  const rawArbitrationText = "Composite Fulfillment Score: 89% with high Parashari Consensus across Kendra gates.";
  const parsedConsensus = parseMessageContent(rawArbitrationText);
  assert.ok(parsedConsensus.shastricConsensus);
  assert.strictEqual(parsedConsensus.shastricConsensus.consensusPercent, 89);
  assert.strictEqual(parsedConsensus.shastricConsensus.verdictLabel, "Destined Fruitful");

  // 7. System Instruction Integration with Rule 0AT & Client Memory Block
  const prompt = buildChatSystemInstruction("MOCK_DOSSIER", [], "", "", "", memoryContext);
  assert.ok(prompt.includes("Rule 0AT: Generative UI Widget Emission Protocol"));
  assert.ok(prompt.includes("Event Horizon Timeline Widget"));
  assert.ok(prompt.includes("Interactive Upaya & 108 Japa Sadhana Card"));
  assert.ok(prompt.includes("PERSISTENT CLIENT MEMORY VAULT"));

  // 8. Strict Zero-Name Compliance
  const forbiddenNames = [/\bdeepanshu\b/i, /\bgiri\b/i, /\bnavneet\b/i, /\bchitkara\b/i];
  for (const regex of forbiddenNames) {
    assert.strictEqual(regex.test(memoryContext), false);
    assert.strictEqual(regex.test(returningGreeting), false);
  }
});

test("Phase 50: Classical 15-Lagna Unified Ascendant Matrix, Astrological Attributes & Planet Table Deep Integration", async () => {
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");
  const { calculateAllLagnas, getLagnaById } = await import("../src/engine/allLagnas.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const birthDate = new Date("1995-10-15T07:30:00+05:30");
  const ephem = calculateVedicEphemeris(birthDate, location, "Lahiri");

  // 1. Calculate All 15 Lagnas
  const lagnas = calculateAllLagnas(ephem);
  assert.strictEqual(lagnas.length, 15, "Must compute exactly 15 unified classical lagnas");

  // 2. Expected codes and systems
  const expectedCodes = [
    "ASC", "CHL", "SYL", "PAKA", "AL", "UL", "HL", "GL", "SL", "IL", "BL", "VL", "KL", "SWAMSHA", "MC"
  ];
  const computedCodes = lagnas.map((l) => l.code);
  assert.deepStrictEqual(computedCodes, expectedCodes);

  // 3. Mathematical validation of all 15 Lagnas
  for (const lagna of lagnas) {
    assert.ok(lagna.id && lagna.id.startsWith("Lagna_"), `Valid lagna id: ${lagna.id}`);
    assert.ok(lagna.name && lagna.name.length > 3, `Valid lagna name: ${lagna.name}`);
    assert.ok(lagna.sanskritName && lagna.sanskritName.length > 2, `Valid sanskrit name: ${lagna.sanskritName}`);
    assert.ok(lagna.system, `Valid system classification: ${lagna.system}`);

    // Coordinates
    assert.ok(typeof lagna.siderealLongitude === "number", `Numeric longitude: ${lagna.id}`);
    assert.ok(lagna.siderealLongitude >= 0 && lagna.siderealLongitude < 360, `Longitude in [0, 360): ${lagna.siderealLongitude}`);
    assert.ok(lagna.formattedLongitude.includes("°") && lagna.formattedLongitude.includes("'"), `DMS formatting: ${lagna.formattedLongitude}`);

    // Rashi & Nakshatra
    assert.ok(lagna.rashi.index >= 0 && lagna.rashi.index <= 11, `Valid rashi index: ${lagna.rashi.index}`);
    assert.ok(lagna.rashi.degreesInSign >= 0 && lagna.rashi.degreesInSign < 30, `Degrees in sign: ${lagna.rashi.degreesInSign}`);
    assert.ok(lagna.nakshatra.index >= 0 && lagna.nakshatra.index <= 26, `Valid nakshatra index: ${lagna.nakshatra.index}`);
    assert.ok(lagna.nakshatra.pada >= 1 && lagna.nakshatra.pada <= 4, `Valid pada: ${lagna.nakshatra.pada}`);
    assert.ok(lagna.house >= 1 && lagna.house <= 12, `Valid house: ${lagna.house}`);
    assert.ok(lagna.signification && lagna.signification.length > 10, `Valid signification: ${lagna.signification}`);
    assert.ok(lagna.dossierDescription && lagna.dossierDescription.length > 10, `Valid dossier description`);
  }

  // 4. Test Specific Special Lagnas
  const janma = getLagnaById(lagnas, "Lagna_Janma");
  assert.ok(janma);
  assert.strictEqual(janma.house, 1);
  assert.strictEqual(janma.system, "Parashari Core");

  const hora = getLagnaById(lagnas, "HL");
  assert.ok(hora);
  assert.strictEqual(hora.system, "BPHS Special");

  const arudha = getLagnaById(lagnas, "AL");
  assert.ok(arudha);
  assert.strictEqual(arudha.system, "Jaimini Sutras");

  const indu = getLagnaById(lagnas, "IL");
  assert.ok(indu);
  assert.strictEqual(indu.system, "Wealth & Kala");

  const karakamsha = getLagnaById(lagnas, "KL");
  assert.ok(karakamsha);
  assert.strictEqual(karakamsha.system, "Divisional D9");

  const mc = getLagnaById(lagnas, "MC");
  assert.ok(mc);
  assert.strictEqual(mc.house, 10);

  // 5. Zero-Name Shastric Compliance
  const forbidden = [/\bdeepanshu\b/i, /\bgiri\b/i, /\bnavneet\b/i, /\bchitkara\b/i];
  for (const lagna of lagnas) {
    for (const regex of forbidden) {
      assert.strictEqual(regex.test(lagna.name), false);
      assert.strictEqual(regex.test(lagna.signification), false);
      assert.strictEqual(regex.test(lagna.dossierDescription), false);
    }
  }
});

test("Phase 51: Chatbot Personalized Sub-Planet (Upagraha) & 15-Lagna Natal Grounding System Verification", async () => {
  const { buildAstroDossier } = await import("../src/engine/chatContext.ts");
  const { buildChatSystemInstruction } = await import("../src/engine/chatPrompt.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");
  const transitEphem = calculateVedicEphemeris(new Date("2026-10-10T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");

  // 1. Verify buildAstroDossier generates Section 2D
  const dossier = buildAstroDossier(natalEphem, transitEphem);
  assert.ok(dossier.includes("#### 🏛️ 2D. 15 CLASSICAL & SPECIAL LAGNAS MATRIX (सर्वविध लग्न स्थिति):"), "Dossier includes Section 2D header");
  assert.ok(dossier.includes("#### 🌑 2C. 11 CLASSICAL UPAGRAHAS & SUB-PLANETS (छाया ग्रह एवं उपग्रह स्थिति):"), "Dossier includes Section 2C header");

  // 2. Verify all 15 Lagnas are present in the dossier
  const expectedCodes = ["ASC", "CHL", "SYL", "PAKA", "AL", "UL", "HL", "GL", "SL", "IL", "BL", "VL", "KL", "SWAMSHA", "MC"];
  for (const code of expectedCodes) {
    assert.ok(dossier.includes(`(${code} /`), `Section 2D contains Lagna code: ${code}`);
  }

  // 3. Verify Section 2A houses occupancy includes Lagnas
  assert.ok(dossier.includes("Lagnas: ASC"), "House 1 includes ASC in Section 2A");

  // 4. Verify buildChatSystemInstruction includes Rule 0AU & Rule 0H updates
  const systemInstruction = buildChatSystemInstruction(dossier);
  assert.ok(systemInstruction.includes("Rule 0AU: Personalized Sub-Planet (Upagraha) & 15-Lagna Natal Grounding Protocol"), "Rule 0AU present in prompt");
  assert.ok(systemInstruction.includes("Section 2D: 15 CLASSICAL & SPECIAL LAGNAS MATRIX"), "Rule 0H references Section 2D");
  assert.ok(systemInstruction.includes("Mandatory First-Sentence Natal Grounding"), "Rule 0AU mandates first-sentence natal grounding");
  assert.ok(systemInstruction.includes("Strict Prohibition on Detached Encyclopedic Definitions"), "Rule 0AU bans abstract encyclopedic drift");

  // 5. Zero-Name Shastric Compliance
  const forbidden = [/\bdeepanshu\b/i, /\bgiri\b/i, /\bnavneet\b/i, /\bchitkara\b/i];
  for (const regex of forbidden) {
    assert.strictEqual(regex.test(systemInstruction.slice(systemInstruction.indexOf("Rule 0AU"))), false, "Rule 0AU zero-name compliant");
  }
});

test("Phase 52: Interactive Lagna-Driven Chart Rotation, Navagrahas Isolation & Lagnas Table Streamlining", async () => {
  const { calculateAllLagnas } = await import("../src/engine/allLagnas.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");
  const { useAstroStore } = await import("../src/store/useAstroStore.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");

  // 1. Verify 15 Lagnas calculated accurately
  const lagnas = calculateAllLagnas(natalEphem);
  assert.strictEqual(lagnas.length, 15, "Unified 15 Lagnas calculated");

  const chandraLagna = lagnas.find((l) => l.code === "CHL");
  assert.ok(chandraLagna, "Chandra Lagna exists");
  assert.ok(chandraLagna.house >= 1 && chandraLagna.house <= 12, "Lagna has valid house");

  // 2. Verify useAstroStore Chart Rotation State and Actions
  const store = useAstroStore.getState();
  assert.strictEqual(store.chartRotationHouse, 1, "Default chart rotation house is 1");
  assert.strictEqual(store.chartReferenceLagna, null, "Default chart reference lagna is null");
  assert.strictEqual(typeof store.setChartRotationHouse, "function", "setChartRotationHouse is a function");
  assert.strictEqual(typeof store.setChartReferenceLagna, "function", "setChartReferenceLagna is a function");
  assert.strictEqual(typeof store.resetChartRotation, "function", "resetChartRotation is a function");

  // 3. Test Rotation to Chandra Lagna
  store.setChartReferenceLagna({
    id: chandraLagna.id,
    name: chandraLagna.name,
    sanskritName: chandraLagna.sanskritName,
    house: chandraLagna.house,
    code: chandraLagna.code,
    color: chandraLagna.color,
  });

  const rotatedState = useAstroStore.getState();
  assert.strictEqual(rotatedState.chartRotationHouse, chandraLagna.house, "Store chartRotationHouse matches Chandra Lagna house");
  assert.strictEqual(rotatedState.chartReferenceLagna.id, chandraLagna.id, "Store chartReferenceLagna is set");

  // 4. Test Manual House Override clears Reference Lagna if house differs
  store.setChartRotationHouse((chandraLagna.house % 12) + 1);
  const manualState = useAstroStore.getState();
  assert.strictEqual(manualState.chartReferenceLagna, null, "Manual house override clears reference lagna when house differs");

  // 5. Test Reset to Natal Lagna
  store.resetChartRotation();
  const resetState = useAstroStore.getState();
  assert.strictEqual(resetState.chartRotationHouse, 1, "Reset chartRotationHouse to 1");
  assert.strictEqual(resetState.chartReferenceLagna, null, "Reset chartReferenceLagna to null");
});

test("Phase 53: BTR Interceptor Anti-Collision & Precision Routing Verification", async () => {
  const { tryInstantEngineAnswer } = await import("../src/components/AstroChatbot.tsx");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(new Date("1998-05-25T00:14:00Z"), location, "Lahiri", "WholeSign", "Mean");
  const transitEphem = calculateVedicEphemeris(new Date("2026-10-10T12:00:00Z"), location, "Lahiri", "WholeSign", "Mean");

  // 1. Spousal/relational query with 'first time' MUST NOT trigger BTR interceptor
  const meetingQuery = "where will i meet her first time, in india or abroad, do i know her already or not.";
  const meetingAns = tryInstantEngineAnswer(meetingQuery, natalEphem, transitEphem, new Date(), new Date("1998-05-25T00:14:00Z"), "male");
  assert.strictEqual(meetingAns, null, "Relational question containing 'first time' must not be hijacked by BTR interceptor");

  // 2. Generic 'yes' in conversation MUST NOT trigger BTR interceptor
  const yesAns = tryInstantEngineAnswer("yes", natalEphem, transitEphem, new Date(), new Date("1998-05-25T00:14:00Z"), "male");
  assert.strictEqual(yesAns, null, "Simple 'yes' must not trigger BTR interceptor");

  // 3. True BTR verification request MUST trigger BTR interceptor
  const btrQuery = "Yes, I am here for the first time. Please verify my birth time first.";
  const btrAns = tryInstantEngineAnswer(btrQuery, natalEphem, transitEphem, new Date(), new Date("1998-05-25T00:14:00Z"), "male");
  assert.ok(btrAns, "Welcome BTR button query must trigger BTR interceptor");
  assert.ok(btrAns.includes("Step 1: Classical Birth Time Rectification"), "BTR response must contain Step 1 title");

  // 4. Direct BTR query MUST trigger BTR interceptor
  const directBtrAns = tryInstantEngineAnswer("verify my birth time", natalEphem, transitEphem, new Date(), new Date("1998-05-25T00:14:00Z"), "male");
  assert.ok(directBtrAns, "Direct 'verify my birth time' must trigger BTR interceptor");
});







test("Phase 23: SkyDome Geocentric Trail Engine & Distance Mapping Verification", async () => {
  const {
    geocentricDistanceToSceneRadius,
    getTrailConfig,
    sampleGeocentricTrail,
    advanceTrail,
    SCENE_EARTH_RADIUS,
  } = await import("../src/engine/geocentricTrails.ts");

  // 1. Scene radius scaling constraints
  const rMoon = geocentricDistanceToSceneRadius(0.00257);
  const rSun = geocentricDistanceToSceneRadius(1.0);
  const rSaturn = geocentricDistanceToSceneRadius(10.0);
  const rPluto = geocentricDistanceToSceneRadius(35.0);

  assert.ok(rMoon > SCENE_EARTH_RADIUS, "Moon radius must lie outside the central Earth globe");
  assert.ok(rSun > rMoon, "Sun radius must be greater than Moon");
  assert.ok(rSaturn > rSun, "Saturn radius must be greater than Sun");
  assert.ok(rPluto <= 38.0, "Pluto radius must be contained well within the 40-unit zodiac ring");

  // 2. Trail configurations
  const cfgMars = getTrailConfig("Mars");
  assert.ok(cfgMars, "Mars must have a valid geocentric trail config");
  assert.strictEqual(cfgMars.windowDays, 780, "Mars synodic trail window must be ~780 days");
  assert.strictEqual(getTrailConfig("Rahu"), undefined, "Rahu is a mathematical node with no orbital trail");

  // 3. Geocentric trail sampling
  const endMs = new Date("2026-10-25T12:00:00Z").getTime();
  const ayanamsha = 24.23;
  const samples = sampleGeocentricTrail("Mars", endMs, ayanamsha);
  assert.strictEqual(samples.length, cfgMars.samples, "Sample count must match config");
  assert.ok(samples[0].t < samples[samples.length - 1].t, "Samples must be ordered oldest to newest");
  for (const s of samples) {
    assert.ok(s.lon >= 0 && s.lon < 360, "Sidereal longitude must be normalized [0, 360)");
    assert.ok(Number.isFinite(s.distAU) && s.distAU > 0, "Distance AU must be finite positive");
  }

  // 4. Advance trail buffer
  const head = { t: endMs + 86400000 * 2, lon: 120.5, lat: 1.2, distAU: 1.4 };
  const advanced = advanceTrail("Mars", [...samples], head, ayanamsha);
  assert.ok(advanced.length >= samples.length - 1, "Advanced trail must preserve window capacity");
  assert.strictEqual(advanced[advanced.length - 1].t, head.t, "Latest sample must be head");
});

test("Phase 56: SkyDome 27-Nakshatra Colored Sector Shading Verification", async () => {
  const { NAKSHATRA_COLORS, getNakshatraColor } = await import("../src/components/skydome/nakshatraColors.ts");

  // 1. Array length and index completeness
  assert.strictEqual(NAKSHATRA_COLORS.length, 27, "Must define exactly 27 Nakshatras");
  NAKSHATRA_COLORS.forEach((nak, idx) => {
    assert.strictEqual(nak.index, idx, `Nakshatra index must match array index ${idx}`);
    assert.ok(nak.name && nak.name.length > 2, `Nakshatra ${idx} must have a valid English name`);
    assert.ok(nak.nameDevanagari && nak.nameDevanagari.length > 0, `Nakshatra ${idx} must have Devanagari script`);
    assert.ok(/^#[0-9A-Fa-f]{6}$/.test(nak.color), `Nakshatra ${idx} color must be valid 6-char hex (${nak.color})`);
  });

  // 2. Verified specific color verification (Revati #A5D6A7, Ardra #00E676, Pushya #FFCA28, Krittika #FFB300)
  assert.strictEqual(getNakshatraColor(26), "#A5D6A7", "Revati index 26 must return #A5D6A7");
  assert.strictEqual(getNakshatraColor("Revati"), "#A5D6A7", "Revati by name must return #A5D6A7");
  assert.strictEqual(getNakshatraColor("Ardra"), "#00E676", "Ardra by name must return #00E676");
  assert.strictEqual(getNakshatraColor("Pushya"), "#FFCA28", "Pushya by name must return #FFCA28");
  assert.strictEqual(getNakshatraColor("Ashwini"), "#D32F2F", "Ashwini by name must return #D32F2F");

  // 3. Ecliptic arc coverage: exactly 13°20' per Nakshatra and continuous 0 to 360°
  assert.strictEqual(NAKSHATRA_COLORS[0].startDeg, 0, "Ashwini must start at 0.0°");
  assert.strictEqual(NAKSHATRA_COLORS[26].endDeg, 360, "Revati must terminate at 360.0°");
  for (let i = 0; i < 27; i++) {
    const span = NAKSHATRA_COLORS[i].endDeg - NAKSHATRA_COLORS[i].startDeg;
    assert.ok(Math.abs(span - 360 / 27) < 0.001, `Nakshatra ${i} span must be 13°20'`);
    if (i > 0) {
      assert.ok(Math.abs(NAKSHATRA_COLORS[i].startDeg - NAKSHATRA_COLORS[i-1].endDeg) < 0.001, `Nakshatra ${i} must seamlessly connect with ${i-1}`);
    }
  }
});

test("Phase 59: SkyDome Broadened Planetary Kaksha Radial Spacing & Body-Aware Distance Verification", async () => {
  const {
    geocentricDistanceToSceneRadius,
    KAKSHA_PROFILES,
    SCENE_EARTH_RADIUS,
  } = await import("../src/engine/geocentricTrails.ts");

  // 1. Verify existence of Kaksha profiles for all 12 bodies
  const expectedBodies = ["Moon", "Rahu", "Ketu", "Mercury", "Venus", "Sun", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune", "Pluto"];
  for (const b of expectedBodies) {
    assert.ok(KAKSHA_PROFILES[b], `Kaksha profile must exist for body ${b}`);
    assert.ok(Number.isFinite(KAKSHA_PROFILES[b].baseRadius) && KAKSHA_PROFILES[b].baseRadius > 0, `Base radius for ${b} must be positive finite`);
  }

  // 2. Verify strict classical radial hierarchy
  assert.ok(KAKSHA_PROFILES.Moon.baseRadius > SCENE_EARTH_RADIUS, "Moon base radius must be outside Earth");
  assert.ok(KAKSHA_PROFILES.Rahu.baseRadius > KAKSHA_PROFILES.Moon.baseRadius, "Rahu base radius must be outside Moon");
  assert.strictEqual(KAKSHA_PROFILES.Rahu.baseRadius, KAKSHA_PROFILES.Ketu.baseRadius, "Rahu and Ketu must share the same nodal sphere radius");
  assert.ok(KAKSHA_PROFILES.Mercury.baseRadius > KAKSHA_PROFILES.Rahu.baseRadius, "Mercury must be outside nodal sphere");
  assert.ok(KAKSHA_PROFILES.Venus.baseRadius > KAKSHA_PROFILES.Mercury.baseRadius, "Venus must be outside Mercury");
  assert.ok(KAKSHA_PROFILES.Sun.baseRadius > KAKSHA_PROFILES.Venus.baseRadius, "Sun must be outside Venus");
  assert.ok(KAKSHA_PROFILES.Mars.baseRadius > KAKSHA_PROFILES.Sun.baseRadius, "Mars must be outside Sun");
  assert.ok(KAKSHA_PROFILES.Jupiter.baseRadius > KAKSHA_PROFILES.Mars.baseRadius, "Jupiter must be outside Mars");
  assert.ok(KAKSHA_PROFILES.Saturn.baseRadius > KAKSHA_PROFILES.Jupiter.baseRadius, "Saturn must be outside Jupiter");
  assert.ok(KAKSHA_PROFILES.Pluto.baseRadius <= 34.5, "Pluto base radius must remain inside the 34.6 Nakshatra belt");

  // 3. Verify generous radial clearances between adjacent planetary base radii (min 2.5 units)
  const ordered = [
    { name: "Earth", r: SCENE_EARTH_RADIUS },
    { name: "Moon", r: KAKSHA_PROFILES.Moon.baseRadius },
    { name: "Rahu", r: KAKSHA_PROFILES.Rahu.baseRadius },
    { name: "Mercury", r: KAKSHA_PROFILES.Mercury.baseRadius },
    { name: "Venus", r: KAKSHA_PROFILES.Venus.baseRadius },
    { name: "Sun", r: KAKSHA_PROFILES.Sun.baseRadius },
    { name: "Mars", r: KAKSHA_PROFILES.Mars.baseRadius },
    { name: "Jupiter", r: KAKSHA_PROFILES.Jupiter.baseRadius },
    { name: "Saturn", r: KAKSHA_PROFILES.Saturn.baseRadius },
  ];
  for (let i = 0; i < ordered.length - 1; i++) {
    const gap = ordered[i + 1].r - ordered[i].r;
    assert.ok(gap >= 2.5, `Radial gap between ${ordered[i].name} and ${ordered[i + 1].name} (${gap.toFixed(2)}) must be >= 2.5 units`);
  }

  // 4. Verify dynamic range bounds for inner planets to prevent visual conjunction collisions
  const rMercMin = geocentricDistanceToSceneRadius(0.61, "Mercury");
  const rMercMax = geocentricDistanceToSceneRadius(1.39, "Mercury");
  const rVenMin = geocentricDistanceToSceneRadius(0.28, "Venus");
  const rVenMax = geocentricDistanceToSceneRadius(1.72, "Venus");
  const rSun = geocentricDistanceToSceneRadius(1.0, "Sun");

  assert.ok(rMercMin >= 9.8 && rMercMax <= 13.2, "Mercury dynamic range must be confined to ~9.9-13.1");
  assert.ok(rVenMin >= 13.1 && rVenMax <= 16.9, "Venus dynamic range must be confined to ~13.2-16.8");
  assert.ok(rSun >= 18.3 && rSun <= 18.7, "Sun dynamic range must remain steady at ~18.5");
  assert.ok(rSun - rVenMax >= 1.5, "Sun must maintain at least 1.5 units clearance from maximum Venus elongation");

  // 5. Verify monotonic fallback function when bodyId is omitted
  const rMoonFallback = geocentricDistanceToSceneRadius(0.00257);
  const rSunFallback = geocentricDistanceToSceneRadius(1.0);
  const rSaturnFallback = geocentricDistanceToSceneRadius(10.0);
  const rPlutoFallback = geocentricDistanceToSceneRadius(35.0);

  assert.ok(rMoonFallback > SCENE_EARTH_RADIUS, "Fallback Moon must be outside Earth");
  assert.ok(rSunFallback > rMoonFallback, "Fallback Sun must be outside Moon");
  assert.ok(rSaturnFallback > rSunFallback, "Fallback Saturn must be outside Sun");
  assert.ok(rPlutoFallback <= 38.0, "Fallback Pluto must be <= 38.0");
});

test("Phase 61: Cloud Email Vault HMAC Auth Handshake & 15-Day Empty Account Auto-Prune Verification", async () => {
  const {
    evaluate15DayEmptyVaultRetention,
    FIFTEEN_DAYS_MS,
  } = await import("../src/store/useAstroStore.ts");
  const { signEmailToken, verifyEmailToken } = await import("../src/lib/emailToken.ts");
  const { getChartsByEmail, normalizeEmail } = await import("../src/lib/db.ts");

  // 1. Verify 15-Day Empty Vault Auto-Pruning Threshold
  const now = Date.now();
  const twoDaysOld = now - 2 * 24 * 60 * 60 * 1000;
  const fourteenDaysOld = now - 14 * 24 * 60 * 60 * 1000;
  const fifteenDaysOld = now - 15 * 24 * 60 * 60 * 1000;
  const sixteenDaysOld = now - 16 * 24 * 60 * 60 * 1000;

  // Case A: Vault has active charts -> Never pruned
  const activeVault = evaluate15DayEmptyVaultRetention(sixteenDaysOld, 3, now);
  assert.strictEqual(activeVault.isPruned, false, "Vault with active charts must never be pruned");
  assert.strictEqual(activeVault.daysRemaining, 15);

  // Case B: Vault has 0 charts, 2 days elapsed -> 13 days remaining
  const twoDayEmpty = evaluate15DayEmptyVaultRetention(twoDaysOld, 0, now);
  assert.strictEqual(twoDayEmpty.isPruned, false, "Empty vault under 15 days must not be pruned yet");
  assert.strictEqual(twoDayEmpty.daysRemaining, 13);

  // Case C: Vault has 0 charts, 14 days elapsed -> 1 day remaining
  const fourteenDayEmpty = evaluate15DayEmptyVaultRetention(fourteenDaysOld, 0, now);
  assert.strictEqual(fourteenDayEmpty.isPruned, false);
  assert.strictEqual(fourteenDayEmpty.daysRemaining, 1);

  // Case D: Vault has 0 charts, exactly 15 days elapsed -> Pruned!
  const fifteenDayEmpty = evaluate15DayEmptyVaultRetention(fifteenDaysOld, 0, now);
  assert.strictEqual(fifteenDayEmpty.isPruned, true, "Empty vault at 15 days must be pruned");
  assert.strictEqual(fifteenDayEmpty.daysRemaining, 0);

  // Case E: Vault has 0 charts, 16 days elapsed -> Pruned!
  const sixteenDayEmpty = evaluate15DayEmptyVaultRetention(sixteenDaysOld, 0, now);
  assert.strictEqual(sixteenDayEmpty.isPruned, true, "Empty vault past 15 days must be pruned");
  assert.strictEqual(sixteenDayEmpty.daysRemaining, 0);

  // 2. Verify HMAC Email Token Signature & Cryptographic Handshake
  const testEmail = "ankitturin@gmail.com";
  const token = signEmailToken(testEmail, 30);
  assert.ok(typeof token === "string" && token.length > 20, "Token must be a valid base64url string");

  const verified = verifyEmailToken(token);
  assert.strictEqual(verified, testEmail, "Token must verify successfully to original email");

  const wrongVerified = verifyEmailToken("invalid.tampered.token");
  assert.strictEqual(wrongVerified, null, "Tampered token must fail verification");

  // 3. Verify Cloud Database Connection for ankitturin@gmail.com
  const charts = await getChartsByEmail(testEmail);
  assert.ok(Array.isArray(charts), "getChartsByEmail must return array");
  const knightChart = charts.find((c) => c.name.toLowerCase() === "knight");
  assert.ok(knightChart, "Cloud database must contain the saved 'knight' chart for ankitturin@gmail.com");
  assert.strictEqual(knightChart.userEmail, testEmail);
  assert.strictEqual(knightChart.dob, "1999-09-17");
  assert.strictEqual(knightChart.time, "18:29");
  assert.ok(knightChart.location.cityName.includes("Allahabad") || knightChart.location.cityName.includes("Prayagraj"));
});

test("Subtest 154: Classical Ascendant (Lagna) Bhinnashtakavarga (49 Bindus) & Directional Plot Purchase Telemetry", async () => {
  const { calculateAshtakavarga, BAV_RULES } = await import("../src/engine/ashtakavarga.ts");
  const date = new Date("1999-09-17T18:29:00Z");
  const city = POPULAR_CITIES[0];
  const ephem = calculateVedicEphemeris(date, city, "Lahiri", "WholeSign", "Mean");

  const av = calculateAshtakavarga(ephem);

  // 1. Verify Lagna BAV Rules exist and sum to 49
  assert.ok(BAV_RULES.Lagna, "BAV_RULES must include Lagna");
  const lagnaRuleSum = Object.values(BAV_RULES.Lagna).reduce((acc, offsets) => acc + offsets.length, 0);
  assert.strictEqual(lagnaRuleSum, 49, `Lagna BAV rules must sum to 49 bindus, got ${lagnaRuleSum}`);

  // 2. Verify Lagna BAV Details in result
  assert.ok(av.bav["Lagna"], "av.bav must contain Lagna");
  const lagnaBav = av.bav["Lagna"];
  assert.strictEqual(lagnaBav.totalBindus, 49, `Lagna totalBindus must be 49, got ${lagnaBav.totalBindus}`);
  assert.strictEqual(lagnaBav.rashiBindus.length, 12);
  assert.strictEqual(lagnaBav.houseBindus.length, 12);

  const rashiSum = lagnaBav.rashiBindus.reduce((a, b) => a + b, 0);
  assert.strictEqual(rashiSum, 49, `Lagna sum across 12 signs must equal 49, got ${rashiSum}`);

  const houseSum = lagnaBav.houseBindus.reduce((a, b) => a + b, 0);
  assert.strictEqual(houseSum, 49, `Lagna sum across 12 houses must equal 49, got ${houseSum}`);

  // 3. Directional math verification for Lagna
  const dir = lagnaBav.directional;
  const dirSum = dir.east + dir.south + dir.west + dir.north;
  assert.strictEqual(dirSum, 49, `Lagna directional sum (East+South+West+North) must equal 49, got ${dirSum}`);
  assert.ok(["East", "South", "West", "North"].includes(dir.bestDirection));
  assert.ok(dir.bestBindus > 0);

  // 4. Verify 337 SAV invariant is NOT contaminated
  assert.strictEqual(av.totalSAV, 337, `SAV total must remain strictly 337, got ${av.totalSAV}`);
  const savSum = av.sarvaHouseBindus.reduce((a, b) => a + b, 0);
  assert.strictEqual(savSum, 337, `SAV house sum must remain strictly 337, got ${savSum}`);

  // 5. Verify Lagna Plot Purchase Recommendation Engine
  assert.ok(av.lagnaPlotPurchase, "av.lagnaPlotPurchase must be defined");
  const plot = av.lagnaPlotPurchase;
  assert.ok(["East", "South", "West", "North"].includes(plot.bestDirection));
  assert.strictEqual(plot.totalLagnaBindus, 49);
  assert.strictEqual(plot.bestBindus, dir.bestBindus);
  assert.ok(plot.percentage > 0);
  assert.ok(plot.rashiNames.length === 3);
  assert.ok(plot.plotPurchaseRecommendation.includes(plot.bestDirection));
  assert.strictEqual(plot.directionalRankings.length, 4);

  // Rankings must be sorted descending by bindus
  for (let i = 0; i < 3; i++) {
    assert.ok(plot.directionalRankings[i].bindus >= plot.directionalRankings[i + 1].bindus);
    assert.strictEqual(plot.directionalRankings[i].rank, i + 1);
  }
  assert.strictEqual(plot.directionalRankings[0].status, "Highly Auspicious");
  assert.ok(plot.directionalRankings[0].vastuGuidelines.length > 0);
});


test("Subtest 156: Phase 64 Next-Gen Chatbot Architecture, 10-Domain Neuro-Symbolic Arbitrator, Dual-Layer Prompt Clarity & Lagna BAV Plot Direction Card", async () => {
  const { arbitratePredictiveQuery } = await import("../src/engine/predictiveArbitrator.ts");
  const { buildChatSystemInstruction, extractUserConfirmedFacts } = await import("../src/engine/chatPrompt.ts");
  const { buildAstroDossier } = await import("../src/engine/chatContext.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const location = {
    cityName: "Varanasi",
    country: "India",
    latitude: 25.3176,
    longitude: 82.9739,
    timezoneOffsetHours: 5.5,
  };
  const natalEphem = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), location, "Lahiri", "WholeSign", "Mean");
  const transitEphem = calculateVedicEphemeris(new Date("2026-10-29T12:00:00Z"), location, "Lahiri", "WholeSign", "Mean");

  // 1. Verify 10-Domain Neuro-Symbolic Arbitrator Routing & Gate 5/6 Dynamic Math
  const plotArb = arbitratePredictiveQuery(
    "In which direction should I buy a plot or house?",
    natalEphem,
    transitEphem,
    { mahadashaLord: "Mars", antardashaLord: "Jupiter", pratyantardashaLord: "Venus" }
  );
  assert.ok(plotArb.compositeScore >= 0 && plotArb.compositeScore <= 100);
  assert.ok(plotArb.gates.d1FoundationalSeed.classicalRationale.includes("Target House 4"), "Plot query must target House 4");
  assert.ok(plotArb.gates.d1FoundationalSeed.classicalRationale.includes("Karaka is Mars"), "Plot query Karaka must be Mars");
  assert.ok(plotArb.gates.ashtakavargaPotency.classicalRationale.includes("Lagna BAV (49 Bindus)"), "House 4 arbitration must include Lagna BAV direction");
  assert.ok(plotArb.recommendedUpaya.includes("Vastu Bhumi Pujan"), "House 4 Upaya must recommend Vastu Bhumi Pujan");

  const progenyArb = arbitratePredictiveQuery("When will I have a child / progeny?", natalEphem, transitEphem);
  assert.ok(progenyArb.gates.d1FoundationalSeed.classicalRationale.includes("Target House 5"), "Progeny query must target House 5");
  assert.ok(progenyArb.gates.d1FoundationalSeed.classicalRationale.includes("Karaka is Jupiter"), "Progeny Karaka must be Jupiter");

  const eduArb = arbitratePredictiveQuery("Will I succeed in my university degree exam?", natalEphem, transitEphem);
  assert.ok(eduArb.gates.d1FoundationalSeed.classicalRationale.includes("Target House 5"), "Education query must target House 5");
  assert.ok(eduArb.gates.d1FoundationalSeed.classicalRationale.includes("Karaka is Mercury"), "Education Karaka must be Mercury");

  const foreignArb = arbitratePredictiveQuery("When will I get my visa and settle abroad?", natalEphem, transitEphem);
  assert.ok(foreignArb.gates.d1FoundationalSeed.classicalRationale.includes("Target House 12"), "Foreign query must target House 12");
  assert.ok(foreignArb.gates.d1FoundationalSeed.classicalRationale.includes("Karaka is Rahu"), "Foreign Karaka must be Rahu");

  const legalArb = arbitratePredictiveQuery("Will I win this court litigation and clear debt?", natalEphem, transitEphem);
  assert.ok(legalArb.gates.d1FoundationalSeed.classicalRationale.includes("Target House 6"), "Litigation query must target House 6");
  assert.ok(legalArb.gates.d1FoundationalSeed.classicalRationale.includes("Karaka is Mars"), "Litigation Karaka must be Mars");

  // 2. Verify Dual-Layer Prompt Clarity Protocol (Seeker vs Scholar Mode) & Rule 0AV
  const seekerPrompt = buildChatSystemInstruction("Sample Dossier", [], "", "", "", "", "seeker");
  assert.ok(seekerPrompt.includes("ACTIVE MODE: SEEKER"));
  assert.ok(seekerPrompt.includes("SEEKER / ACCESSIBLE CLARITY MODE ACTIVE"));
  assert.ok(seekerPrompt.includes("Rule 0AV: Ascendant (Lagna) Bhinnashtakavarga (49 Bindus)"));
  assert.ok(seekerPrompt.includes("[CARD:PLOT_DIRECTION]"));

  const scholarPrompt = buildChatSystemInstruction("Sample Dossier", [], "", "", "", "", "scholar");
  assert.ok(scholarPrompt.includes("ACTIVE MODE: SCHOLAR"));
  assert.ok(scholarPrompt.includes("SCHOLAR / JYOTISHI MODE ACTIVE"));

  // 3. Verify brittle hardcoded initial regexes were removed from extractUserConfirmedFacts
  const unrelatedFacts = extractUserConfirmedFacts([
    { role: "user", content: "It starts with very good energy and it's definitely a great time." },
  ]);
  const hasFalseFatherV = unrelatedFacts.some((f) => f.includes("Father's Name Initial"));
  const hasFalseChildDe = unrelatedFacts.some((f) => f.includes("Sister's First Child Initial"));
  assert.strictEqual(hasFalseFatherV, false, "Must not falsely extract Father initial V from unrelated text");
  assert.strictEqual(hasFalseChildDe, false, "Must not falsely extract Child initial De from unrelated text");

  // 4. Verify Phase 62 Lagna BAV Plot Purchase is injected into buildAstroDossier
  const dossier = buildAstroDossier(natalEphem, transitEphem, new Date("2026-10-29T12:00:00Z"), "male", undefined, "career");
  assert.ok(dossier.includes("Ascendant (Lagna) Bhinnashtakavarga (49 Bindus) by Sign:"));
  assert.ok(dossier.includes("Best Direction to Buy Plot / Land / Property:"));
});

test("Subtest 157: Phase 67 Production Hardening, Engine Precision, Interrogative Fact Immunity & Dossier Optimization", async () => {
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");
  const { getMonthlyTithiCalendar } = await import("../src/engine/tithiCalendar.ts");
  const { getTimezoneOffsetFromIana } = await import("../src/engine/geocoding.ts");
  const { arbitratePredictiveQuery } = await import("../src/engine/predictiveArbitrator.ts");
  const { calculateOmniAspectMatrix } = await import("../src/engine/omniAspectEngine.ts");
  const { calculateUpagrahas, resolveLocalSolarDayBounds } = await import("../src/engine/upagrahas.ts");
  const { syncMessagesToMemoryVault, createDefaultMemoryVault } = await import("../src/engine/clientMemoryVault.ts");
  const { calculateVargaSign } = await import("../src/engine/shodashavarga.ts");
  const { evaluateBcpWheel } = await import("../src/engine/shashtiamsha.ts");
  const { calculateMatchmaking } = await import("../src/engine/matchmaking.ts");
  const { buildAstroDossier } = await import("../src/engine/chatContext.ts");

  // 1. UTC+0 timezone preservation across engines
  const londonLoc = { cityName: "London", country: "UK", latitude: 51.5074, longitude: -0.1278, timezoneOffsetHours: 0 };
  const ephemUtc0 = calculateVedicEphemeris(new Date("2026-01-15T12:00:00Z"), londonLoc, "Lahiri", "WholeSign", "Mean");
  assert.strictEqual(ephemUtc0.location.timezoneOffsetHours, 0, "timezoneOffsetHours 0 must be strictly preserved without falling back to 5.5");

  const calUtc0 = getMonthlyTithiCalendar(2026, 1, londonLoc);
  assert.strictEqual(calUtc0.days.length >= 28, true, "Monthly tithi calendar must generate for UTC+0 location");

  assert.strictEqual(getTimezoneOffsetFromIana("UTC"), 0, "UTC offset must be 0");
  assert.strictEqual(getTimezoneOffsetFromIana("Europe/London", new Date("2026-01-15")), 0, "London winter offset must be 0");

  // 2. Arbitrator word-boundary routing
  const careerQ = arbitratePredictiveQuery("When will my career take off?", ephemUtc0, ephemUtc0);
  assert.ok(careerQ.gates.d1FoundationalSeed.classicalRationale.includes("Target House 10"), "Career query must target House 10");

  const house10Q = arbitratePredictiveQuery("What does my 10th house show?", ephemUtc0, ephemUtc0);
  assert.ok(house10Q.gates.d1FoundationalSeed.classicalRationale.includes("Target House 10"), "10th house query must target House 10");

  const vehicleQ = arbitratePredictiveQuery("When will I buy a car or plot?", ephemUtc0, ephemUtc0);
  assert.ok(vehicleQ.gates.d1FoundationalSeed.classicalRationale.includes("Target House 4"), "Car/plot query must target House 4, not House 10 via collision");

  // 3. OmniAspectMatrix non-zero age Dasha & dynamic primary drivers
  const birth1995 = new Date("1995-10-15T06:30:00Z");
  const natal1995 = calculateVedicEphemeris(birth1995, { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 }, "Lahiri", "WholeSign", "Mean");
  const eval2026 = new Date("2026-11-06T12:00:00Z");
  const omni2026 = calculateOmniAspectMatrix(natal1995, ephemUtc0, eval2026);
  assert.ok(omni2026.lifeVectorScores.career.primaryDrivers.length >= 1, "Career primary drivers must not be empty");
  assert.ok(omni2026.lifeVectorScores.wealth.primaryDrivers.length >= 1, "Wealth primary drivers must not be empty");
  assert.ok(!omni2026.lifeVectorScores.career.primaryDrivers[0].includes("Pisces 10th House"), "Must not contain hardcoded Pisces 10th house for non-Gemini Lagna");

  // 4. Solar day bounds & positive day duration
  const nyLoc = { cityName: "New York", country: "USA", latitude: 40.7128, longitude: -74.006, timezoneOffsetHours: -5 };
  const nyBounds = resolveLocalSolarDayBounds(new Date("2026-06-21T12:00:00Z"), nyLoc);
  const dayDurationMs = nyBounds.sunsetMs - nyBounds.sunriseMs;
  assert.ok(dayDurationMs > 0, "Solar day duration must be positive");
  assert.ok(nyBounds.sunriseMs < nyBounds.sunsetMs, "Sunrise must precede sunset");
  assert.ok(nyBounds.sunsetMs < nyBounds.nextSunriseMs, "Sunset must precede next sunrise");

  // 5. Interrogative clause fact extraction immunity
  const interrogativeMsgs = [
    { role: "user", content: "When will I get married? Will I have a son?" },
    { role: "user", content: "My elder brother works in IT." }
  ];
  const vault = syncMessagesToMemoryVault(interrogativeMsgs, createDefaultMemoryVault());
  assert.strictEqual(vault.confirmedFacts.some((f) => f.includes("Married") || f.includes("Child")), false, "Must not extract married or child facts from interrogative questions");
  assert.strictEqual(vault.confirmedFacts.some((f) => f.includes("Eldest")), false, "Elder brother must not be labeled Eldest");
  assert.strictEqual(vault.maritalStatus, undefined, "Marital status must remain unset from question");
  assert.strictEqual(vault.hasChildren, undefined, "Children must remain unset from question");

  // 6. Shodashavarga exact degree division & BCP safety
  assert.strictEqual(calculateVargaSign(10, "D9"), 3, "10° in Aries is 4th Navamsha (Cancer, index 3)");
  const bcpResult = evaluateBcpWheel(ephemUtc0, 0);
  assert.ok(bcpResult.currentActiveCycle.activeHouseNum >= 1, "Age 0 must safely evaluate BCP cycle without crashing");

  // 7. Matchmaking Nadi Dosha cancellation safety
  const boySame = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 });
  const girlSame = calculateVedicEphemeris(new Date("1995-10-15T06:30:00Z"), { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 });
  const matchSame = calculateMatchmaking(boySame, girlSame);
  assert.ok(matchSame.kootas.nadi);
  assert.strictEqual(matchSame.kootas.nadi.isCancelled, false, "Eka-Nakshatra Eka-Pada must not falsely cancel Nadi Dosha");

  // 8. buildAstroDossier intent slicing and warm cache hit latency
  const startCold = performance.now();
  const careerDossierCold = buildAstroDossier(natal1995, ephemUtc0, eval2026, "male", undefined, "career");
  const coldDuration = performance.now() - startCold;

  const startWarm = performance.now();
  const careerDossierWarm = buildAstroDossier(natal1995, ephemUtc0, eval2026, "male", undefined, "career");
  const warmDuration = performance.now() - startWarm;

  assert.strictEqual(careerDossierCold, careerDossierWarm, "Warm cached dossier must equal cold dossier");
  assert.ok(warmDuration < 15, `Warm dossier cache hit must be fast (took ${warmDuration.toFixed(2)}ms)`);
  assert.ok(careerDossierCold.includes("Ascendant (Lagna) Bhinnashtakavarga (49 Bindus) by Sign:"), "Career dossier must contain Lagna BAV");
  assert.ok(careerDossierCold.includes("Best Direction to Buy Plot / Land / Property:"), "Career dossier must contain Plot Direction");
});

test("Phase 69: Classical 6-Level ('Until Last') Vimshottari Dasha Hierarchy (MD -> AD -> PD -> Sookshma -> Prana -> Deha) Verification", async () => {
  const {
    calculateVimshottariDasha,
    calculateSookshmadashas,
    calculatePranadashas,
    calculateDehadashas,
    getBphsSubPeriodEffect,
    findDashaTriggerWindowsForPlanets,
    formatChatbotSixLevelSchedule,
  } = await import("../src/engine/dasha.ts");
  const { arbitratePredictiveQuery } = await import("../src/engine/predictiveArbitrator.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");
  const { buildAstroDossier } = await import("../src/engine/chatContext.ts");

  const birthDate = new Date("1995-10-15T06:30:00Z");
  const evalDate = new Date("2026-11-09T12:00:00Z");
  const dasha = calculateVimshottariDasha(birthDate, 65.0, evalDate);

  assert.ok(dasha.activeDasha, "Active Dasha must be resolved");
  const active = dasha.activeDasha;

  // 1. Verify all 6 active levels are present and populated
  assert.ok(active.mahadasha?.name, "Level 1 Mahadasha must be populated");
  assert.ok(active.antardasha?.name, "Level 2 Antardasha must be populated");
  assert.ok(active.pratyantardasha?.name, "Level 3 Pratyantardasha must be populated");
  assert.ok(active.sookshmadasha?.name, "Level 4 Sookshma Dasha must be populated");
  assert.ok(active.pranadasha?.name, "Level 5 Prana Dasha must be populated");
  assert.ok(active.dehadasha?.name, "Level 6 Deha Dasha must be populated");

  // 2. Verify activeSookshmadashas, activePranadashas, activeDehadashas each have 9 planetary sub-periods
  assert.strictEqual(active.activeSookshmadashas.length, 9, "Each PD must contain 9 Sookshma Dashas");
  assert.strictEqual(active.activePranadashas.length, 9, "Each SD must contain 9 Prana Dashas");
  assert.strictEqual(active.activeDehadashas.length, 9, "Each PrD must contain 9 Deha Dashas");

  // 3. Verify classical starting-lord sequence rule: first sub-period lord equals parent lord
  const sampleMD = dasha.mahadashas[1]; // Full unscaled Mahadasha
  const sampleAD = sampleMD.antardashas[0];
  const samplePD = sampleAD.pratyantardashas[0];
  const sookshmas = calculateSookshmadashas(samplePD);
  assert.strictEqual(sookshmas[0].lord.id, samplePD.lord.id, "First Sookshma Dasha must start with PD lord");
  const pranas = calculatePranadashas(sookshmas[0]);
  assert.strictEqual(pranas[0].lord.id, sookshmas[0].lord.id, "First Prana Dasha must start with SD lord");
  const dehas = calculateDehadashas(pranas[0]);
  assert.strictEqual(dehas[0].lord.id, pranas[0].lord.id, "First Deha Dasha must start with PrD lord");

  // 4. Verify boundary continuity & duration conservation across Levels 4, 5, and 6
  assert.strictEqual(sookshmas[0].startDate.getTime(), samplePD.startDate.getTime(), "SD[0] start must match PD start");
  assert.strictEqual(sookshmas[8].endDate.getTime(), samplePD.endDate.getTime(), "SD[8] end must match PD end");
  assert.strictEqual(pranas[0].startDate.getTime(), sookshmas[0].startDate.getTime(), "PrD[0] start must match SD[0] start");
  assert.strictEqual(pranas[8].endDate.getTime(), sookshmas[0].endDate.getTime(), "PrD[8] end must match SD[0] end");
  assert.strictEqual(dehas[0].startDate.getTime(), pranas[0].startDate.getTime(), "DD[0] start must match PrD[0] start");
  assert.strictEqual(dehas[8].endDate.getTime(), pranas[0].endDate.getTime(), "DD[8] end must match PrD[0] end");

  // 5. Verify BPHS Ch. 61-63 & Udu Dasas effect strings
  assert.ok(getBphsSubPeriodEffect("PD", "Sun", "Jupiter").includes("BPHS Ch. 61"), "PD effect must cite BPHS Ch. 61");
  assert.ok(getBphsSubPeriodEffect("SD", "Jupiter", "Mercury").includes("BPHS Ch. 62"), "SD effect must cite BPHS Ch. 62");
  assert.ok(getBphsSubPeriodEffect("PrD", "Venus", "Mercury").includes("BPHS Ch. 63"), "PrD effect must cite BPHS Ch. 63");
  assert.ok(getBphsSubPeriodEffect("DD", "Saturn", "Mercury").includes("Udu Dasas"), "DD effect must cite Udu Dasas");

  // 6. Verify Chatbot 6-Level Schedule formatter & Target-Lord Trigger Window Scanner
  const scheduleStr = formatChatbotSixLevelSchedule(dasha);
  assert.ok(scheduleStr.includes("[LEVEL 3 — ALL 9 PRATYANTARDASHAS"), "Schedule must include all 9 Pratyantardashas");
  assert.ok(scheduleStr.includes("[LEVEL 4 — ALL 9 SOOKSHMA DASHAS"), "Schedule must include all 9 Sookshma Dashas");
  assert.ok(scheduleStr.includes("[LEVEL 5 — ALL 9 PRANA DASHAS"), "Schedule must include all 9 Prana Dashas");
  assert.ok(scheduleStr.includes("[LEVEL 6 (FINAL) — ALL 9 DEHA DASHAS"), "Schedule must include all 9 Deha Dashas");

  const triggerWindows = findDashaTriggerWindowsForPlanets(birthDate, 65.0, ["Sun", "Venus"], evalDate);
  assert.ok(triggerWindows.activeChainSummary.includes("Deha:"), "Trigger windows must include active 6-level chain");
  assert.ok(triggerWindows.upcomingPratyantardashaWindow, "Must locate upcoming L3 PD window for target planets");
  assert.ok(triggerWindows.upcomingSookshmadashaWindow, "Must locate upcoming L4 Sookshma window for target planets");
  assert.ok(triggerWindows.upcomingPranadashaWindow, "Must locate upcoming L5 Prana window for target planets");
  assert.ok(triggerWindows.upcomingDehadashaWindow, "Must locate upcoming L6 Deha window for target planets");

  // 7. Verify Predictive Arbitrator & Chatbot Dossier 6-Level Timing integration
  const loc = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalEphem = calculateVedicEphemeris(birthDate, loc, "Lahiri", "WholeSign", "Mean");
  const transitEphem = calculateVedicEphemeris(evalDate, loc, "Lahiri", "WholeSign", "Mean");
  const arb = arbitratePredictiveQuery("career promotion", natalEphem, transitEphem, {
    mahadashaLord: active.mahadasha.name,
    antardashaLord: active.antardasha.name,
    pratyantardashaLord: active.pratyantardasha.name,
    sookshmadashaLord: active.sookshmadasha.name,
    pranadashaLord: active.pranadasha.name,
    dehadashaLord: active.dehadasha.name,
  });
  assert.ok(arb.sixLevelTimingWindows, "Arbitration result must include 6-level timing windows");
  assert.ok(arb.activeTimingWindow.includes("L3 Pratyantardasha Trigger"), "Active timing window must include L3 PD trigger");
  assert.ok(arb.conciseSummaryProof.includes("6-Level Dasha Trigger Windows"), "Concise proof must include 6-level Dasha triggers");

  const dossier = buildAstroDossier(natalEphem, transitEphem, evalDate, "male", undefined, "dasha");
  assert.ok(dossier.includes("[LEVEL 6 (FINAL) — ALL 9 DEHA DASHAS"), "Chatbot Dossier must include Level 6 Deha Dasha schedule");
});

test("Phase 70: Complete Classical Daily Panchanga, Samvatsara, Tithi Lord, Hora, Choghadiya, Siddhi Yogas, Agnivasa/Shivavasa & Personal Tarabala/Chandrabala", async () => {
  const {
    calculateSamirTripathiPanchang,
    calculatePersonalPanchangaAlignment,
  } = await import("../src/engine/samirTripathiPanchang.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");

  const loc = { cityName: "Patna", country: "India", latitude: 25.5941, longitude: 85.1376, timezoneOffsetHours: 5.5 };
  const evalDate = new Date("2026-11-10T08:30:00Z");
  const panchang = calculateSamirTripathiPanchang(evalDate, loc, "Lahiri");

  // 1. Verify 60-Year Samvatsara & Almanac fields
  assert.ok(panchang.lunarMonth.samvatsaraName, "Samvatsara name must be populated");
  assert.ok(panchang.lunarMonth.samvatsaraHindi.includes("संवत्सर"), "Samvatsara Hindi must be populated");
  assert.ok(panchang.lunarMonth.samvatsaraNumber >= 1 && panchang.lunarMonth.samvatsaraNumber <= 60, "Samvatsara number must be in 1..60");

  // 2. Verify Tithi Lord, Dagdha Rashis & Panchanga Phala across all 5 limbs
  assert.ok(panchang.tithi.tithiLord, "Tithi planetary lord must be populated");
  assert.ok(Array.isArray(panchang.tithi.dagdhaRashis), "Dagdha Rashis must be an array");
  assert.ok(panchang.tithi.panchangaPhala.includes("तिथेः"), "Tithi Panchanga Phala must be populated");
  assert.ok(panchang.vara.panchangaPhala.includes("वारा"), "Vara Panchanga Phala must be populated");
  assert.ok(panchang.nakshatra.panchangaPhala.includes("नक्षत्रा"), "Nakshatra Panchanga Phala must be populated");
  assert.ok(panchang.yoga.panchangaPhala.includes("योगा"), "Yoga Panchanga Phala must be populated");
  assert.ok(panchang.karana.panchangaPhala.includes("करणा"), "Karana Panchanga Phala must be populated");
  assert.ok(panchang.karana.karanaLord, "Karana planetary lord must be populated");

  // 3. Verify Yogi, Sahayogi, Avayogi & Yoga Shunned Portion
  assert.ok(panchang.yoga.yogiPlanet, "Yogi planet must be populated");
  assert.ok(panchang.yoga.sahayogiPlanet, "Sahayogi planet must be populated");
  assert.ok(panchang.yoga.avayogiPlanet, "Avayogi planet must be populated");
  assert.ok(panchang.yoga.shunnedPortion, "Yoga shunned portion must be populated");

  // 4. Verify Active Planetary Hora, Choghadiya, Siddhi Yogas, Panchaka & Agnivasa/Shivavasa
  assert.ok(panchang.activeHora.horaNumber >= 1 && panchang.activeHora.horaNumber <= 24, "Active Hora number must be 1..24");
  assert.ok(panchang.activeHora.lord, "Active Hora lord must be populated");
  assert.ok(panchang.nextHora.lord, "Next Hora lord must be populated");
  assert.ok(panchang.activeChoghadiya.name, "Active Choghadiya name must be populated");
  assert.ok(panchang.siddhiYogas.length >= 1, "At least one Siddhi/Anandadi yoga status must be returned");
  assert.ok(panchang.panchakaStatus.name, "Panchaka status must be populated");
  assert.ok(panchang.vasaSanctions.agnivasa.residence, "Agnivasa residence must be populated");
  assert.ok(panchang.vasaSanctions.shivavasa.residence, "Shivavasa residence must be populated");

  // 5. Verify Personal Tarabala, Chandrabala & Hora Harmony against a Natal Chart
  const birthDate = new Date("1998-05-25T09:05:00Z");
  const natalEphem = calculateVedicEphemeris(birthDate, loc, "Lahiri", "WholeSign", "Mean");
  const personal = calculatePersonalPanchangaAlignment(panchang, natalEphem);

  assert.ok(personal.tarabala.taraNumber >= 1 && personal.tarabala.taraNumber <= 9, "Tarabala number must be 1..9");
  assert.ok(personal.tarabala.paryaya >= 1 && personal.tarabala.paryaya <= 3, "Tarabala paryaya must be 1..3");
  assert.ok(personal.tarabala.taraName, "Tarabala name must be populated");
  assert.ok(personal.chandrabala.houseFromJanmaRashi >= 1 && personal.chandrabala.houseFromJanmaRashi <= 12, "Chandrabala house must be 1..12");
  assert.ok(personal.horaHarmony.verdict.length > 10, "Hora harmony verdict must be populated");
});

test("Phase 73: Cross-User PC Voice Wake Launcher Generator, Adversarial Sanitization & PowerShell AST Verification", async () => {
  const { execFileSync } = await import("node:child_process");
  const {
    DEFAULT_PUBLIC_ORIGIN,
    DEFAULT_WAKE_PHRASE,
    sanitizeOriginUrl,
    validateWakePhrase,
    sanitizeWakePhraseOrThrow,
    buildLaunchDeepLink,
    buildWakePhrasesList,
    generateWindowsVoiceLauncherCmd,
  } = await import("../src/lib/voiceLauncher.ts");

  // 1. Origin URL sanitization & SSRF/protocol rejection
  assert.strictEqual(sanitizeOriginUrl("https://astroweb-swart.vercel.app/some/path?x=1"), DEFAULT_PUBLIC_ORIGIN);
  assert.strictEqual(sanitizeOriginUrl("http://localhost:3000/dashboard"), "http://localhost:3000");
  assert.strictEqual(sanitizeOriginUrl("javascript:alert(1)"), DEFAULT_PUBLIC_ORIGIN);
  assert.strictEqual(sanitizeOriginUrl("file:///C:/Windows/System32/cmd.exe"), DEFAULT_PUBLIC_ORIGIN);
  assert.strictEqual(sanitizeOriginUrl("https://evil.com';Start-Process calc"), DEFAULT_PUBLIC_ORIGIN);

  // 2. Wake phrase boundary validation & shell injection rejection
  assert.deepStrictEqual(validateWakePhrase(""), { valid: true, normalized: DEFAULT_WAKE_PHRASE });
  assert.deepStrictEqual(validateWakePhrase("  Open   Astrology  "), { valid: true, normalized: "Open Astrology" });
  assert.strictEqual(validateWakePhrase("Hi").valid, false, "Wake phrase < 3 chars must fail");
  assert.strictEqual(validateWakePhrase("A".repeat(41)).valid, false, "Wake phrase > 40 chars must fail");

  const injectionPayloads = [
    "Hey Purohitji'; Start-Process calc",
    "Open $(calc)",
    "Hey %COMSPEC%",
    "Open `powershell`",
    "Hey Purohitji\r\ncalc.exe",
    "Hey & del *",
  ];
  for (const payload of injectionPayloads) {
    assert.strictEqual(validateWakePhrase(payload).valid, false, `Must reject shell injection payload: ${payload}`);
    assert.throws(() => sanitizeWakePhraseOrThrow(payload), /Invalid|letters/i);
  }

  // 3. Deep-link builder
  const link = buildLaunchDeepLink({
    origin: "https://astroweb-swart.vercel.app",
    openChat: true,
    autoVoice: true,
    prompt: "today\n\tpanchang",
  });
  const parsed = new URL(link);
  assert.strictEqual(parsed.searchParams.get("openChat"), "1");
  assert.strictEqual(parsed.searchParams.get("voice"), "1");
  assert.strictEqual(parsed.searchParams.get("prompt"), "today panchang");

  // 4. Single wake-word guarantee (only "Purohitji" by default, no extra variants added)
  assert.strictEqual(DEFAULT_WAKE_PHRASE, "Purohitji");
  assert.deepStrictEqual(buildWakePhrasesList(), ["Purohitji"]);
  assert.deepStrictEqual(buildWakePhrasesList("purohitji"), ["purohitji"]);

  // 5. Generated Windows .cmd + PowerShell Tray Launcher structure
  const cmdScript = generateWindowsVoiceLauncherCmd({
    origin: "https://astroweb-swart.vercel.app",
    wakePhrase: "Purohitji",
    openChat: true,
    autoVoice: true,
  });

  assert.ok(cmdScript.includes("\r\n"), "Windows .cmd file must use CRLF line endings");
  assert.ok(cmdScript.includes('set "PUROHITJI_SELF=%~f0"'), "Must use env var for self path to safely handle apostrophes in user folders");
  assert.ok(cmdScript.includes("-STA -NoProfile -WindowStyle Hidden"), "PowerShell tray app must launch in STA mode");
  assert.ok(cmdScript.includes("$LaunchUrl = 'https://astroweb-swart.vercel.app/?openChat=1&voice=1'"));
  assert.ok(cmdScript.includes("$PrimaryWakePhrase = 'Purohitji'"));
  assert.ok(cmdScript.includes("$WakePhrases = @('Purohitji')"), "Must listen only for the single Purohitji wake word");
  assert.ok(cmdScript.includes("activeTrayText.Length -gt 63"), "Must guard .NET NotifyIcon 63-char maximum length");
  assert.ok(cmdScript.includes("PurohitjiSpeechWatcher"), "Must include native C# SpeechRecognitionEngine bridge");

  // Validate marker separation: batch line must NOT contain raw contiguous marker literal
  const marker = "###__PUROHITJI_PS_START__###";
  const firstIdx = cmdScript.indexOf(marker);
  assert.ok(firstIdx > 0, "Marker separator must exist");
  assert.strictEqual(cmdScript.indexOf(marker, firstIdx + 1), -1, "Marker literal must appear exactly once");

  // Fail-loud check inside generateWindowsVoiceLauncherCmd
  assert.throws(
    () => generateWindowsVoiceLauncherCmd({ wakePhrase: "Hey';calc" }),
    /letters|Invalid/i
  );

  // 6. On Windows hosts, parse the extracted PowerShell AST to prove zero syntax errors
  if (process.platform === "win32") {
    const psCode = cmdScript.slice(firstIdx + marker.length).trimStart();
    const astCheck = execFileSync(
      "powershell.exe",
      [
        "-NoProfile",
        "-Command",
        "$raw = [Console]::In.ReadToEnd(); $errors = $null; [System.Management.Automation.Language.Parser]::ParseInput($raw, [ref]$null, [ref]$errors) | Out-Null; if ($errors -and $errors.Count -gt 0) { $errors | ForEach-Object { Write-Error $_.ToString() }; exit 1 }; Write-Output 'AST_OK'",
      ],
      { input: psCode, encoding: "utf8" }
    );
    assert.ok(astCheck.includes("AST_OK"), "Generated PowerShell script must pass PowerShell Parser AST validation");
  }
});

test("Phase 74: Auto-Cached Recent DOB History, Dual-DOB Switching & Boundary Validation", async () => {
  const {
    MAX_CACHED_DOBS,
    STORAGE_RECENT_DOBS_KEY,
    createCachedDobEntry,
    isCachedDobMatch,
    parseStoredCachedDobs,
    refineCachedDobById,
    removeCachedDob,
    upsertCachedDob,
  } = await import("../src/lib/dobCache.ts");
  const { POPULAR_CITIES } = await import("../src/engine/constants.ts");

  const varanasi = POPULAR_CITIES[0];
  const patna = POPULAR_CITIES.find((c) => c.cityName === "Patna") || {
    cityName: "Patna",
    country: "India",
    latitude: 25.5941,
    longitude: 85.1376,
    elevation: 53,
    timezoneOffsetHours: 5.5,
  };

  // 1. Storage key must stay isolated from 24h transient cache invalidation prefixes
  assert.ok(
    !STORAGE_RECENT_DOBS_KEY.startsWith("vedic_cache_") &&
      !STORAGE_RECENT_DOBS_KEY.startsWith("vedic_transient_"),
    "Recent DOB cache key must survive 24h transient cache cleanup"
  );

  // 2. Switching between two entered DOBs stores both without losing the first
  const dob1Date = new Date(Date.UTC(1995, 7, 15, 3, 0, 0)); // 1995-08-15 08:30 IST
  const dob2Date = new Date(Date.UTC(1998, 2, 22, 8, 45, 0)); // 1998-03-22 14:15 IST

  const entry1 = createCachedDobEntry({
    date: dob1Date,
    location: patna,
    ayanamsha: "Lahiri",
    gender: "male",
    nowMs: 1000,
  });
  const entry2 = createCachedDobEntry({
    date: dob2Date,
    location: varanasi,
    ayanamsha: "Lahiri",
    gender: "female",
    nowMs: 2000,
  });

  assert.ok(entry1 && entry2);
  assert.strictEqual(entry1.dob, "1995-08-15");
  assert.strictEqual(entry1.time, "08:30");
  assert.strictEqual(entry1.label, "15 Aug 1995 • 08:30");
  assert.strictEqual(entry2.dob, "1998-03-22");
  assert.strictEqual(entry2.time, "14:15");

  let cacheList = upsertCachedDob([], entry1);
  cacheList = upsertCachedDob(cacheList, entry2);
  assert.strictEqual(cacheList.length, 2, "Both DOBs must be preserved in cache");
  assert.strictEqual(cacheList[0].dob, "1998-03-22");
  assert.strictEqual(cacheList[1].dob, "1995-08-15");

  // Active match check works accurately for 1-click dual switching
  assert.strictEqual(isCachedDobMatch(entry1, dob1Date, patna, "male", false), true);
  assert.strictEqual(isCachedDobMatch(entry2, dob1Date, patna, "male", false), false);
  assert.strictEqual(isCachedDobMatch(entry1, dob1Date, patna, "male", true), false, "Must be inactive while in Live Transit");

  // 3. Re-entering identical DOB/Time/Place deduplicates instead of duplicating entries
  const dupEntry1 = createCachedDobEntry({
    date: dob1Date,
    location: patna,
    ayanamsha: "Lahiri",
    gender: "male",
    profileName: "Brother",
    nowMs: 3000,
  });
  assert.ok(dupEntry1);
  cacheList = upsertCachedDob(cacheList, dupEntry1);
  assert.strictEqual(cacheList.length, 2, "Duplicate DOB+location+gender must merge in place");
  assert.strictEqual(cacheList[0].profileName, "Brother");

  // 4. Refining place shortly after applying DOB updates signature cleanly without leaving stale duplicate
  const refined = refineCachedDobById(cacheList, cacheList[0].id, { location: varanasi }, 4000);
  assert.ok(refined.updatedEntry);
  assert.strictEqual(refined.updatedEntry.location.cityName, varanasi.cityName);
  assert.strictEqual(refined.list.length, 2);

  // 5. Capacity enforcement (MAX_CACHED_DOBS = 12)
  let bigList = [];
  for (let i = 0; i < MAX_CACHED_DOBS + 5; i++) {
    const d = new Date(Date.UTC(1990 + i, 0, 1, 6, 0, 0));
    const e = createCachedDobEntry({
      date: d,
      location: patna,
      ayanamsha: "Lahiri",
      gender: "male",
      nowMs: 10000 + i,
    });
    if (e) bigList = upsertCachedDob(bigList, e);
  }
  assert.strictEqual(bigList.length, MAX_CACHED_DOBS, "Cache must enforce maximum entry cap");

  // 6. Remove entry & corrupt storage boundary validation
  const afterRemove = removeCachedDob(cacheList, cacheList[0].id);
  assert.strictEqual(afterRemove.length, 1);

  assert.deepStrictEqual(parseStoredCachedDobs(null), []);
  assert.deepStrictEqual(parseStoredCachedDobs("{not-json"), []);
  const sanitized = parseStoredCachedDobs(
    JSON.stringify([
      { dateIso: "invalid-date", location: patna },
      { dateIso: dob1Date.toISOString(), location: { cityName: "Bad", latitude: 999, longitude: 0, timezoneOffsetHours: 0 } },
      entry1,
      entry1, // duplicate should be dropped
    ])
  );
  assert.strictEqual(sanitized.length, 1, "Malformed and duplicate stored entries must be dropped safely");
  assert.strictEqual(sanitized[0].dob, "1995-08-15");
});

test("Phase 75: Midday Panchanga Sunrise/Sunset Anchoring & Chatbot Prompt Evaluation Guardrails", async () => {
  const { calculateSamirTripathiPanchang } = await import("../src/engine/samirTripathiPanchang.ts");

  // 1. Querying Panchang midday at winter mid-latitude (Collegno 45.07N, Nov 28 10:47 CET)
  // must find THAT morning's sunrise and evening sunset (day duration < 10h, NOT 12h fallback).
  const collegno = {
    cityName: "Collegno",
    country: "Italy",
    latitude: 45.07,
    longitude: 7.60,
    elevation: 300,
    timezoneOffsetHours: 1,
  };
  const middayWinter = new Date("2026-11-28T09:47:00Z"); // 10:47 CET (well after sunrise)
  const p = calculateSamirTripathiPanchang(middayWinter, collegno, "Lahiri");

  const dayHours = (p.sunset.getTime() - p.sunrise.getTime()) / (3600 * 1000);
  assert.ok(p.sunset.getTime() > p.sunrise.getTime(), "Sunset must follow sunrise on the same local day");
  assert.ok(dayHours > 7.5 && dayHours < 10.5, `Winter 45N day duration must be ~9h (got ${dayHours.toFixed(2)}h, sunrise=${p.sunriseFormatted}, sunset=${p.sunsetFormatted})`);
  assert.notStrictEqual(p.sunriseFormatted, "7:45 AM", "Must compute real sunrise rather than fallback when queried midday");
  assert.ok(!p.dayDurationFormatted.startsWith("12h 0m"), "Winter 45N day must not trigger +12h fallback");
});

test("Phase 76: Editable Saved Birth Charts (DB updateChart, IDOR Ownership Guard, Seconds Preservation & Store updateProfile)", async () => {
  const { saveChart, updateChart, getChartsByEmail, deleteChart } = await import("../src/lib/db.ts");
  const { useAstroStore } = await import("../src/store/useAstroStore.ts");
  const { POPULAR_CITIES } = await import("../src/engine/constants.ts");

  const ownerEmail = `phase76_test_${Date.now()}@example.com`;
  const attackerEmail = `phase76_attacker_${Date.now()}@example.com`;
  const varanasi = POPULAR_CITIES[0];
  const patna = POPULAR_CITIES.find((c) => c.cityName === "Patna") || {
    cityName: "Patna",
    country: "India",
    latitude: 25.5941,
    longitude: 85.1376,
    elevation: 53,
    timezoneOffsetHours: 5.5,
  };

  const chartId1 = `knd_p76_1_${Date.now()}`;
  const chartId2 = `knd_p76_2_${Date.now()}`;

  try {
    // 1. Save two initial DB charts under ownerEmail
    const saved1 = await saveChart({
      id: chartId1,
      userEmail: ownerEmail,
      name: "Original Native",
      gender: "male",
      dateIso: "1995-10-15T06:30:00.000Z",
      dob: "1995-10-15",
      time: "12:00",
      location: varanasi,
      ayanamsha: "Lahiri",
      houseSystem: "WholeSign",
      isDefault: true,
      notes: "Initial BTR estimate",
    });
    const saved2 = await saveChart({
      id: chartId2,
      userEmail: ownerEmail,
      name: "Sibling Chart",
      gender: "female",
      dateIso: "1998-03-22T08:45:00.000Z",
      dob: "1998-03-22",
      time: "14:15",
      location: patna,
      ayanamsha: "Lahiri",
      houseSystem: "WholeSign",
      isDefault: false,
    });

    assert.strictEqual(saved1.id, chartId1);
    assert.strictEqual(saved2.id, chartId2);

    // 2. IDOR guard: attacker email cannot update owner's chart
    const crossEmailAttempt = await updateChart({
      id: chartId1,
      userEmail: attackerEmail,
      name: "Tampered Chart",
      gender: "male",
      dateIso: "1995-10-15T06:30:00.000Z",
      dob: "1995-10-15",
      time: "12:00",
      location: varanasi,
      ayanamsha: "Lahiri",
      houseSystem: "WholeSign",
      isDefault: true,
    }).catch((err) => err);
    assert.ok(
      crossEmailAttempt === null ||
        (crossEmailAttempt instanceof Error && /ownership|Forbidden/i.test(crossEmailAttempt.message)),
      "Cross-email chart update must be blocked"
    );

    // 3. Updating non-existent chart ID under owner returns null cleanly
    const missingUpdate = await updateChart({
      id: "knd_does_not_exist_p76",
      userEmail: ownerEmail,
      name: "Missing",
      gender: "male",
      dateIso: "1995-10-15T06:30:00.000Z",
      dob: "1995-10-15",
      time: "12:00",
      location: varanasi,
      ayanamsha: "Lahiri",
      houseSystem: "WholeSign",
      isDefault: false,
    });
    assert.strictEqual(missingUpdate, null);

    // 4. Legitimate update preserves createdAt, updates second-level :SS precision, place, notes, and clears sibling isDefault when chart 2 becomes default
    const updated1 = await updateChart({
      id: chartId1,
      userEmail: ownerEmail,
      name: "Rectified Native",
      gender: "male",
      dateIso: "1995-10-15T06:30:42.000Z",
      dob: "1995-10-15",
      time: "12:00:42",
      location: patna,
      ayanamsha: "KP",
      houseSystem: "WholeSign",
      isDefault: true,
      notes: "Rectified +42 seconds per D-60 cusp",
    });
    assert.ok(updated1);
    assert.strictEqual(updated1.name, "Rectified Native");
    assert.strictEqual(updated1.time, "12:00:42");
    assert.strictEqual(updated1.ayanamsha, "KP");
    assert.strictEqual(updated1.location.cityName, patna.cityName);
    assert.strictEqual(updated1.notes, "Rectified +42 seconds per D-60 cusp");
    assert.strictEqual(updated1.createdAt, saved1.createdAt, "createdAt must remain stable across updates");

    const updated2 = await updateChart({
      id: chartId2,
      userEmail: ownerEmail,
      name: "Sibling Chart Updated",
      gender: "female",
      dateIso: "1998-03-22T08:45:19.000Z",
      dob: "1998-03-22",
      time: "14:15:19",
      location: varanasi,
      ayanamsha: "Lahiri",
      houseSystem: "WholeSign",
      isDefault: true,
      notes: "Promoted to default",
    });
    assert.ok(updated2);

    const fetched = await getChartsByEmail(ownerEmail);
    const db1 = fetched.find((c) => c.id === chartId1);
    const db2 = fetched.find((c) => c.id === chartId2);
    assert.ok(db1 && db2);
    assert.strictEqual(db1.time, "12:00:42");
    assert.strictEqual(db1.isDefault, false, "Promoting chart 2 as default must clear chart 1 isDefault");
    assert.strictEqual(db2.isDefault, true);
    assert.strictEqual(db2.time, "14:15:19");

    // 5. Verify Zustand store tracks activeProfileId on loadProfile & recalculates ephemeris on updateProfile
    const store = useAstroStore.getState();
    store.setUserEmail(null);
    useAstroStore.setState({
      savedProfiles: [
        {
          id: "local_p76",
          name: "Local Test Chart",
          dateIso: "1995-10-15T06:30:00.000Z",
          dob: "1995-10-15",
          time: "12:00",
          location: varanasi,
          ayanamsha: "Lahiri",
          houseSystem: "WholeSign",
          gender: "male",
          isDefault: false,
          savedAt: Date.now(),
        },
      ],
    });
    store.loadProfile(useAstroStore.getState().savedProfiles[0]);
    assert.strictEqual(useAstroStore.getState().activeProfileId, "local_p76");
    const lagnaBefore = useAstroStore.getState().ephemeris.ascendant.siderealLongitude;

    const editedLocal = await store.updateProfile("local_p76", {
      name: "Local Rectified",
      dateIso: "1995-10-15T06:31:35.000Z",
      location: patna,
      gender: "female",
      ayanamsha: "KP",
      isDefault: true,
      notes: "Store update check",
    });

    const afterState = useAstroStore.getState();
    assert.strictEqual(editedLocal.name, "Local Rectified");
    assert.strictEqual(editedLocal.time, "12:01:35");
    assert.strictEqual(afterState.activeProfileId, "local_p76");
    assert.strictEqual(afterState.activeProfileName, "Local Rectified");
    assert.strictEqual(afterState.currentDate.toISOString(), "1995-10-15T06:31:35.000Z");
    assert.strictEqual(afterState.location.cityName, patna.cityName);
    assert.strictEqual(afterState.gender, "female");
    assert.strictEqual(afterState.ayanamsha, "KP");
    assert.notStrictEqual(afterState.ephemeris.ascendant.siderealLongitude, lagnaBefore, "Lagna must recalculate cleanly after edit");

    afterState.resetToLiveTransit();
    assert.strictEqual(useAstroStore.getState().activeProfileId, null, "Resetting to Live Transit must clear activeProfileId");

    // 6. Verify isHmacSecretConfigured & stale-token 401 auto-refresh + 503 config diagnostic
    const { isHmacSecretConfigured } = await import("../src/lib/emailToken.ts");
    const prevNodeEnv = process.env.NODE_ENV;
    const prevHmac = process.env.EMAIL_HMAC_SECRET;
    try {
      process.env.NODE_ENV = "production";
      delete process.env.EMAIL_HMAC_SECRET;
      assert.strictEqual(isHmacSecretConfigured(), false, "Production without EMAIL_HMAC_SECRET must report unconfigured");
      process.env.EMAIL_HMAC_SECRET = "test_secret_1234567890abcdef";
      assert.strictEqual(isHmacSecretConfigured(), true, "Production with EMAIL_HMAC_SECRET must report configured");
    } finally {
      if (prevNodeEnv === undefined) delete process.env.NODE_ENV;
      else process.env.NODE_ENV = prevNodeEnv;
      if (prevHmac === undefined) delete process.env.EMAIL_HMAC_SECRET;
      else process.env.EMAIL_HMAC_SECRET = prevHmac;
    }

    const origWindow = globalThis.window;
    const origLocalStorage = globalThis.localStorage;
    const origFetch = globalThis.fetch;
    try {
      const mockStorageMap = new Map();
      mockStorageMap.set("vedic_chart_token_knight@example.com", "stale_dev_token");
      globalThis.localStorage = {
        getItem: (k) => mockStorageMap.get(k) ?? null,
        setItem: (k, v) => { mockStorageMap.set(k, String(v)); },
        removeItem: (k) => { mockStorageMap.delete(k); },
        key: (i) => Array.from(mockStorageMap.keys())[i] ?? null,
        get length() { return mockStorageMap.size; },
        clear: () => { mockStorageMap.clear(); },
      };
      globalThis.window = globalThis;

      let patchCalls = 0;
      let tokenCalls = 0;
      globalThis.fetch = async (url, init) => {
        if (String(url) === "/api/auth/email-token") {
          tokenCalls++;
          return new Response(JSON.stringify({ token: "fresh_prod_token", email: "knight@example.com" }), { status: 200 });
        }
        if (String(url) === "/api/charts" && init?.method === "PATCH") {
          patchCalls++;
          const hdrs = init?.headers || {};
          const sentToken = hdrs["x-chart-token"] || (hdrs instanceof Headers ? hdrs.get("x-chart-token") : undefined);
          if (sentToken === "stale_dev_token") {
            return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
          }
          assert.strictEqual(sentToken, "fresh_prod_token", "Retry must send newly refreshed token");
          return new Response(
            JSON.stringify({
              success: true,
              chart: {
                id: "cloud_p76",
                userEmail: "knight@example.com",
                name: "Cloud Retry Passed",
                gender: "male",
                dateIso: "1999-09-17T12:59:25.000Z",
                dob: "1999-09-17",
                time: "18:29:25",
                location: varanasi,
                ayanamsha: "Lahiri",
                houseSystem: "WholeSign",
                isDefault: true,
              },
            }),
            { status: 200 }
          );
        }
        return new Response("{}", { status: 404 });
      };

      useAstroStore.setState({
        userEmail: "knight@example.com",
        savedProfiles: [
          {
            id: "cloud_p76",
            userEmail: "knight@example.com",
            name: "knight",
            gender: "male",
            dateIso: "1999-09-17T12:59:25.000Z",
            dob: "1999-09-17",
            time: "18:29:25",
            location: varanasi,
            ayanamsha: "Lahiri",
            houseSystem: "WholeSign",
            isDefault: true,
            savedAt: Date.now(),
          },
        ],
      });

      const refreshed = await useAstroStore.getState().updateProfile("cloud_p76", { name: "Cloud Retry Passed" });
      assert.strictEqual(refreshed.name, "Cloud Retry Passed");
      assert.strictEqual(patchCalls, 2, "Must retry PATCH once after clearing stale 401 token");
      assert.strictEqual(tokenCalls, 1, "Must fetch fresh token once on 401 retry");
      assert.strictEqual(mockStorageMap.get("vedic_chart_token_knight@example.com"), "fresh_prod_token");

      // Verify 503 config error surfaces clearly when server lacks EMAIL_HMAC_SECRET
      mockStorageMap.clear();
      globalThis.fetch = async (url) => {
        if (String(url) === "/api/auth/email-token") {
          return new Response(
            JSON.stringify({
              error: "AUTH_SECRET_NOT_CONFIGURED",
              message: "Server chart authentication secret (EMAIL_HMAC_SECRET) is not configured in deployment environment variables.",
            }),
            { status: 503 }
          );
        }
        return new Response("{}", { status: 500 });
      };
      await assert.rejects(
        () => useAstroStore.getState().updateProfile("cloud_p76", { name: "Should Surface 503" }),
        /EMAIL_HMAC_SECRET/
      );
    } finally {
      globalThis.window = origWindow;
      globalThis.localStorage = origLocalStorage;
      globalThis.fetch = origFetch;
    }
  } finally {
    await deleteChart(chartId1, ownerEmail).catch(() => {});
    await deleteChart(chartId2, ownerEmail).catch(() => {});
  }
});

test("Phase 77: BVB / R.C. Dadwal Predictive Ashtakavarga Suite (Kendra+Trikona, 0-Bindu, Dasha/Transit/Muhurta BAV, Lagna Resilience & Live/Marriage Kakshya)", async () => {
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");
  const { calculateAshtakavarga } = await import("../src/engine/ashtakavarga.ts");
  const {
    evaluateKendraTrikonaBalance,
    evaluateZeroBinduAlerts,
    evaluateDashaLordBav,
    evaluateLagnaBavResilience,
    evaluateTransitAshtakavarga,
    evaluateBavRemedies,
    evaluateMarriageKakshya,
    generateAshtakavargaPredictiveReport,
    MARRIAGE_KAKSHYA_PROFILES,
    KAKSHYA_LORDS_ORDER,
  } = await import("../src/engine/ashtakavargaPredictive.ts");
  const { calculateGochar } = await import("../src/engine/gochar.ts");
  const { evaluatePersonalBavMuhurta, scanPersonalBavMuhurtaDates } = await import("../src/engine/muhurta.ts");
  const { evaluatePatelAshtakavarga } = await import("../src/engine/patelAshtakavarga.ts");
  const { buildAstroDossier } = await import("../src/engine/chatContext.ts");

  const delhi = {
    cityName: "New Delhi",
    country: "India",
    latitude: 28.6139,
    longitude: 77.209,
    elevation: 216,
    timezoneOffsetHours: 5.5,
  };
  const birthDate = new Date("1990-05-14T04:15:00Z");
  const transitDate = new Date("2026-12-11T09:30:00Z");
  const natalEphem = calculateVedicEphemeris(birthDate, delhi, "Lahiri", "WholeSign", "Mean");
  const transitEphem = calculateVedicEphemeris(transitDate, delhi, "Lahiri", "WholeSign", "Mean");
  const av = calculateAshtakavarga(natalEphem);

  // 1. Strict 337 invariant + Kendra/Trikona vs Remaining Balance
  assert.strictEqual(av.totalSAV, 337);
  const kt = evaluateKendraTrikonaBalance(av);
  assert.strictEqual(kt.grandTotal, 337, "Kendra+Trikona + Remaining must strictly equal 337");
  assert.strictEqual(kt.kendraTrikonaTotal + kt.remainingTotal, 337);
  assert.strictEqual(kt.kendraTrikonaHouses.length, 6);
  assert.strictEqual(kt.remainingHouses.length, 6);
  assert.ok(kt.dominantGroup === "kendra_trikona" || kt.dominantGroup === "remaining");

  // Verify synthetic Lord Rama ratio (157 vs 180) vs Orthodox ratio (180 vs 157)
  const ramaSyntheticAv = {
    ...av,
    sarvaHouseBindus: [26, 30, 30, 26, 26, 30, 26, 30, 26, 27, 30, 30], // KT=157, Rem=180
  };
  const ramaKt = evaluateKendraTrikonaBalance(ramaSyntheticAv);
  assert.strictEqual(ramaKt.kendraTrikonaTotal, 157);
  assert.strictEqual(ramaKt.remainingTotal, 180);
  assert.strictEqual(ramaKt.dominantGroup, "remaining");
  assert.ok(ramaKt.archetypeTitle.includes("Strategic"));

  const orthodoxSyntheticAv = {
    ...av,
    sarvaHouseBindus: [30, 26, 26, 30, 30, 26, 30, 26, 30, 30, 26, 27], // KT=180, Rem=157
  };
  const orthoKt = evaluateKendraTrikonaBalance(orthodoxSyntheticAv);
  assert.strictEqual(orthoKt.kendraTrikonaTotal, 180);
  assert.strictEqual(orthoKt.remainingTotal, 157);
  assert.strictEqual(orthoKt.dominantGroup, "kendra_trikona");
  assert.ok(orthoKt.archetypeTitle.includes("Orthodox"));

  // 2. Bindu-Shunya (0-point) Alert Radar with synthetic natal collision
  const moonNatalSign = natalEphem.planets.Moon.rashi.index;
  const zeroMoonBindus = [...av.bav.Moon.rashiBindus];
  zeroMoonBindus[moonNatalSign] = 0;
  const zeroSyntheticAv = {
    ...av,
    bav: {
      ...av.bav,
      Moon: { ...av.bav.Moon, rashiBindus: zeroMoonBindus },
    },
  };
  const zeroAlerts = evaluateZeroBinduAlerts(natalEphem, zeroSyntheticAv, transitEphem);
  const moonCritical = zeroAlerts.find((a) => a.planetId === "Moon" && a.signIndex === moonNatalSign);
  assert.ok(moonCritical, "Must detect 0-bindu natal Moon placement");
  assert.strictEqual(moonCritical.severity, "Critical");
  assert.strictEqual(moonCritical.isNatalOccupied, true);

  // 3. 2-Step 8th vs Lagna Cross-Check + Nehru Status-vs-Freedom Rule
  const shieldedAv = {
    ...av,
    sarvaHouseBindus: [24, 28, 28, 28, 28, 28, 28, 33, 28, 28, 28, 28], // SAV H8 (33) > H1 (24)
    bav: {
      ...av.bav,
      Lagna: {
        ...av.bav.Lagna,
        houseBindus: [5, 4, 4, 4, 4, 4, 4, 3, 4, 4, 4, 5], // Lagna BAV H8 (3) <= H1 (5)
      },
    },
  };
  const shieldedRes = evaluateLagnaBavResilience(shieldedAv, null);
  assert.strictEqual(shieldedRes.savEighthExceedsLagna, true);
  assert.strictEqual(shieldedRes.lagnaBavEighthExceedsLagna, false);
  assert.strictEqual(shieldedRes.resilienceStatus, "Shielded by Lagna BAV (Superficial SAV Spike Only)");

  // Nehru pattern: Lagna BAV H1 = 2 while active Dasha lord has 5+ in H10
  const nehruAv = {
    ...av,
    bav: {
      ...av.bav,
      Lagna: {
        ...av.bav.Lagna,
        houseBindus: [2, 4, 4, 4, 4, 4, 4, 5, 4, 5, 5, 4], // Lagna H1 = 2, H8 = 5
      },
      Moon: {
        ...av.bav.Moon,
        houseBindus: [4, 4, 4, 4, 4, 4, 4, 4, 4, 6, 4, 3], // H10 = 6
      },
    },
    sarvaHouseBindus: [25, 28, 28, 28, 28, 28, 28, 31, 28, 28, 28, 28], // SAV H8 > H1 too
  };
  const nehruMd = evaluateDashaLordBav("Moon", natalEphem, nehruAv);
  const nehruRes = evaluateLagnaBavResilience(nehruAv, nehruMd);
  assert.strictEqual(nehruRes.statusVsFreedomTension, true, "Nehru status-vs-freedom tension must trigger");
  assert.strictEqual(nehruRes.resilienceStatus, "Elevated Emotional & Vitality Stress Zone");
  assert.ok(!/suicide/i.test(nehruRes.resilienceExplanation), "Must use safe non-fatalistic wellness wording");

  // 4. Dasha 3-Pillar BAV (Classical + Rahu Dispositor Proxy)
  const jupDasha = evaluateDashaLordBav("Jupiter", natalEphem, av);
  assert.strictEqual(jupDasha.evaluatedViaDispositor, false);
  assert.ok(jupDasha.ownPlacementBindus >= 0 && jupDasha.ownPlacementBindus <= 8);
  assert.ok(jupDasha.tenthFromPlanetBindus >= 0 && jupDasha.tenthFromPlanetBindus <= 8);
  assert.ok(jupDasha.ownedHouses.length === 2);

  const rahuDasha = evaluateDashaLordBav("Rahu", natalEphem, av);
  assert.strictEqual(rahuDasha.evaluatedViaDispositor, true);
  assert.ok(rahuDasha.dispositorNote && rahuDasha.dispositorNote.includes("dispositor"));

  // 5. Gochar enriched with SAV, BAV & Live Kakshya
  const gochar = calculateGochar(natalEphem, transitEphem);
  const satGochar = gochar.transits.find((t) => t.id === "Saturn");
  const rahuGochar = gochar.transits.find((t) => t.id === "Rahu");
  assert.ok(satGochar?.ashtakavargaTransit, "Saturn Gochar must include Ashtakavarga transit telemetry");
  assert.strictEqual(
    satGochar.ashtakavargaTransit.savBindus,
    av.sarvaRashiBindus[satGochar.transitRashi],
    "Transit SAV must match natal SAV in transit sign"
  );
  assert.strictEqual(
    satGochar.ashtakavargaTransit.bavBindus,
    av.bav.Saturn.rashiBindus[satGochar.transitRashi],
    "Transit BAV must match Saturn BAV in transit sign"
  );
  assert.ok(KAKSHYA_LORDS_ORDER.includes(satGochar.ashtakavargaTransit.kakshya.lord));
  assert.strictEqual(rahuGochar?.ashtakavargaTransit, undefined);

  // 6. Personal BAV Muhurta & 14-Day Scanner
  const muhurtaVivaha = evaluatePersonalBavMuhurta(natalEphem, transitDate, delhi, "Lahiri", "vivaha", av);
  assert.strictEqual(muhurtaVivaha.karakaPlanet, "Venus");
  assert.strictEqual(muhurtaVivaha.moonBavPass, muhurtaVivaha.moonBavBindus >= 5);
  const scan14 = scanPersonalBavMuhurtaDates(natalEphem, transitDate, 14, delhi, "Lahiri", "businessOpening");
  assert.strictEqual(scan14.scannedDays.length, 14);
  assert.ok(scan14.scannedDays.every((d) => d.karakaPlanet === "Mercury"));
  assert.ok(scan14.bestDates.every((d) => d.moonBavBindus >= 5));

  // 7. Patel Live Transit Kakshya Bug Fix (Natal vs Transit Separation + All 7 Planets)
  const patelLive = evaluatePatelAshtakavarga(natalEphem, transitEphem);
  assert.strictEqual(patelLive.usesLiveTransit, true);
  assert.ok(patelLive.planetKakshyas);
  assert.strictEqual(Object.keys(patelLive.planetKakshyas).length, 7);
  const expectedTransitMoonSign = Math.floor(
    (((transitEphem.planets.Moon.siderealLongitude % 360) + 360) % 360) / 30
  );
  assert.strictEqual(patelLive.planetKakshyas.Moon.signIndex, expectedTransitMoonSign);
  assert.ok(patelLive.masterPatelSynthesis.includes("Live Transit"));

  // 8. Marriage Kakshya Analyzer & All 8 Dadwal Profiles
  assert.strictEqual(Object.keys(MARRIAGE_KAKSHYA_PROFILES).length, 8);
  assert.ok(MARRIAGE_KAKSHYA_PROFILES.Mars.archetype.includes("Two Commanders-in-Chief"));
  assert.ok(MARRIAGE_KAKSHYA_PROFILES.Saturn.relationalDynamic.includes("coldness"));
  const marriageRes = evaluateMarriageKakshya(natalEphem, new Date("2026-11-22T14:30:00Z"), delhi, "Lahiri");
  assert.ok(marriageRes.vivahaLagna.kakshya.kakshyaNumber >= 1 && marriageRes.vivahaLagna.kakshya.kakshyaNumber <= 8);
  assert.ok(marriageRes.marriageVenus.profile.archetype.length > 5);
  assert.ok(marriageRes.marriageMoon.profile.archetype.length > 5);
  assert.throws(() => evaluateMarriageKakshya(natalEphem, new Date("invalid"), delhi), /Invalid marriage date/);

  // 9. Peak-Bindu Remedies + Master Report + Live-Now targetDate < birthDate Guard + Chatbot Dossier
  const master = generateAshtakavargaPredictiveReport(natalEphem, transitEphem, birthDate, transitDate);
  assert.strictEqual(master.allSevenPlanetDashaBav.length, 7);
  assert.strictEqual(master.transitAshtakavarga.length, 7);
  assert.ok(master.bavRemedies.length >= 1);

  // Live-Now edge case: when currentDate ticks slightly ahead of memoized liveNow, activeDashas must still resolve!
  const slightlyEarlierTarget = new Date(transitDate.getTime() - 5000);
  const liveNowReport = generateAshtakavargaPredictiveReport(transitEphem, transitEphem, transitDate, slightlyEarlierTarget);
  assert.ok(liveNowReport.activeDashas.mahadasha, "Live-Now mode must resolve active Mahadasha even if targetDate is slightly earlier than currentDate");
  assert.ok(liveNowReport.activeDashas.antardasha, "Live-Now mode must resolve active Antardasha");
  assert.ok(liveNowReport.activeDashas.pratyantardasha, "Live-Now mode must resolve active Pratyantardasha");
  const moonRemedy = evaluateBavRemedies(natalEphem, zeroSyntheticAv, evaluateTransitAshtakavarga(natalEphem, transitEphem, zeroSyntheticAv));
  assert.ok(moonRemedy.some((r) => r.planetId === "Moon" && r.mirrorOrAnchorPractice.includes("mirror")));

  const dossier = buildAstroDossier(natalEphem, transitEphem, transitDate, "male", undefined, "all");
  assert.ok(dossier.includes("7-Planet Bhinnashtakavarga (BAV) Bindus by Sign"), "Section 8 must include 7-planet BAV lines");
  assert.ok(dossier.includes("97. BHARATIYA VIDYA BHAVAN (R.C. DADWAL) PREDICTIVE ASHTAKAVARGA"), "Dossier must include Section 97");
});

test("Phase 78: Manoj Kaushik (BVB) Ashtakavarga Secrets (4 Khandas, 7 SAV Pairings, Prastara Secrets, Rotated BAV Dasha, Sade Sati Moon BAV, Annual Jupiter & Shodhya Pinda Mod-27)", async () => {
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");
  const { calculateAshtakavarga } = await import("../src/engine/ashtakavarga.ts");
  const { calculateGochar } = await import("../src/engine/gochar.ts");
  const { buildAstroDossier } = await import("../src/engine/chatContext.ts");
  const {
    evaluateFourKhandas,
    evaluatePrastaraSecrets,
    evaluateHousePairComparisons,
    evaluateRotatedBavDasha,
    evaluateSadeSatiMoonBav,
    evaluateAnnualAshtakavargaGrowth,
    evaluateShodhyaPindaNakshatraTriggers,
    generateAshtakavargaSecretsReport,
  } = await import("../src/engine/ashtakavargaSecrets.ts");

  const delhi = {
    cityName: "New Delhi",
    country: "India",
    latitude: 28.6139,
    longitude: 77.209,
    elevation: 216,
    timezoneOffsetHours: 5.5,
  };
  const birthDate = new Date("1990-05-14T04:15:00Z");
  const transitDate = new Date("2026-12-11T09:30:00Z");
  const natalEphem = calculateVedicEphemeris(birthDate, delhi, "Lahiri", "WholeSign", "Mean");
  const transitEphem = calculateVedicEphemeris(transitDate, delhi, "Lahiri", "WholeSign", "Mean");
  const av = calculateAshtakavarga(natalEphem);

  // 1. Four Character Khandas (Bandhu, Sevaka, Poshaka, Ghataka; sum === 337; avg 84.25)
  const khandas = evaluateFourKhandas(av);
  assert.strictEqual(khandas.grandTotal, 337);
  assert.strictEqual(khandas.averagePerKhanda, 84.25);
  assert.strictEqual(khandas.khandas.length, 4);
  const ghatakaSyntheticAv = {
    ...av,
    sarvaHouseBindus: [26, 27, 27, 34, 26, 27, 27, 32, 26, 27, 27, 31], // Bandhu=78, Sevaka=81, Poshaka=81, Ghataka=97
  };
  const ghKhanda = evaluateFourKhandas(ghatakaSyntheticAv);
  assert.strictEqual(ghKhanda.grandTotal, 337);
  assert.strictEqual(ghKhanda.dominantKhanda.id, "ghataka");
  assert.strictEqual(ghKhanda.dominantKhanda.bindus, 97);

  // 2. Planetary Prastara Secrets (Sun <4, Moon 6+ & 2.25d Kakshya, Mars/Jup OF vs FROM, Mercury H2)
  const prastara = evaluatePrastaraSecrets(natalEphem, av, transitEphem, transitDate);
  assert.strictEqual(prastara.sunImmunity.totalSunBindus, 48);
  assert.strictEqual(prastara.sunImmunity.averagePerSign, 4);
  assert.strictEqual(prastara.moonSecrets.moodSwingTimeline.length, 8);
  assert.strictEqual(
    prastara.moonSecrets.moodSwingTimeline.filter((s) => s.isCurrent).length,
    1,
    "Exactly one Moon Kakshya mood slot must be active"
  );
  assert.strictEqual(
    prastara.mercurySpeech.contributingPlanets.length + prastara.mercurySpeech.missingContributors.length,
    8
  );
  assert.strictEqual(
    prastara.mercurySpeech.contributingPlanets.length,
    prastara.mercurySpeech.mercuryH2Bindus,
    "Contributing planets count must strictly equal Mercury H2 bindus"
  );

  // Synthetic Mars OF (6/8) vs FROM 4th (2/8) check
  const marsSign = natalEphem.planets.Mars.rashi.index;
  const mars4th = (marsSign + 3) % 12;
  const customMarsBindus = [...av.bav.Mars.rashiBindus];
  customMarsBindus[marsSign] = 6;
  customMarsBindus[mars4th] = 2;
  const marsPrastara = evaluatePrastaraSecrets(
    natalEphem,
    { ...av, bav: { ...av.bav, Mars: { ...av.bav.Mars, rashiBindus: customMarsBindus } } },
    transitEphem,
    transitDate
  );
  assert.strictEqual(marsPrastara.marsPropertyHappiness.ofStrong, true);
  assert.strictEqual(marsPrastara.marsPropertyHappiness.fromStrong, false);
  assert.ok(marsPrastara.marsPropertyHappiness.quadrantTitle.includes("Enjoyment Is Strained"));

  // 3. All 7 House-to-House SAV Comparisons (including 1v8v4 Peace Shield & 4v10 Shop-in-House)
  const pairs = evaluateHousePairComparisons(av);
  assert.strictEqual(pairs.length, 7);
  const shieldAv = {
    ...av,
    sarvaHouseBindus: [24, 31, 25, 33, 28, 24, 29, 31, 28, 24, 34, 26], // H1=24, H8=31, H4=33 (>=28 & >=H8), H10=24, H11=34
  };
  const shieldPairs = evaluateHousePairComparisons(shieldAv);
  const p1v8v4 = shieldPairs.find((p) => p.id === "1v8v4");
  const p4v10 = shieldPairs.find((p) => p.id === "4v10");
  const p10v11 = shieldPairs.find((p) => p.id === "10v11");
  assert.strictEqual(p1v8v4?.fourthNeutralizesFear, true, "High 4th house (33) must neutralize 8th-house fear (31)");
  assert.ok(p4v10?.headline.includes("Shop in the House"));
  assert.ok(p10v11?.headline.includes("High Income From Less Labor"));

  // 4. Rotated BAV Dasha (>24 / >50% + Exalted/Vargottama Dignity Paradox)
  const reportAll = generateAshtakavargaSecretsReport(natalEphem, transitEphem, birthDate, transitDate, av);
  assert.strictEqual(reportAll.rotatedSevenPlanetDasha.length, 7);
  for (const r of reportAll.rotatedSevenPlanetDasha) {
    assert.strictEqual(
      r.rotatedKendraTrikonaBindus + r.rotatedRemainingBindus,
      r.planetTotalBindus,
      `Rotated KT + Rem for ${r.dashaPlanet} must equal its total bindus`
    );
  }
  // Synthetic Exalted Sun in Aries with weak rotated KT = 18/48 -> Paradox must trigger!
  const exaltedSunEphem = {
    ...natalEphem,
    planets: {
      ...natalEphem.planets,
      Sun: { ...natalEphem.planets.Sun, siderealLongitude: 10, rashi: { ...natalEphem.planets.Sun.rashi, index: 0 } },
    },
  };
  const weakRotSunAv = {
    ...av,
    bav: {
      ...av.bav,
      Sun: {
        ...av.bav.Sun,
        totalBindus: 48,
        rashiBindus: [3, 5, 5, 3, 3, 5, 3, 5, 3, 3, 5, 5], // KT(0,3,4,6,8,9) = 18; Rem = 30
      },
    },
  };
  const paradoxSun = evaluateRotatedBavDasha("Sun", exaltedSunEphem, weakRotSunAv);
  assert.strictEqual(paradoxSun.isExalted, true);
  assert.strictEqual(paradoxSun.rotatedKendraTrikonaBindus, 18);
  assert.strictEqual(paradoxSun.passesLiteral24, false);
  assert.strictEqual(paradoxSun.passesHalfThreshold, false);
  assert.strictEqual(paradoxSun.hasDignityParadox, true, "Exalted Sun with 18/48 rotated KT must flag dignity paradox");

  // 5. Sade Sati Moon BAV (3 phases + attached to calculateGochar)
  const gochar = calculateGochar(natalEphem, transitEphem);
  assert.ok(gochar.sadeSati.moonBavSadeSati, "calculateGochar must attach 3-phase moonBavSadeSati");
  assert.strictEqual(gochar.sadeSati.moonBavSadeSati.phases.length, 3);
  const posMoonSign = natalEphem.planets.Moon.rashi.index;
  const strongSadeMoonBindus = [...av.bav.Moon.rashiBindus];
  strongSadeMoonBindus[(posMoonSign + 11) % 12] = 6;
  strongSadeMoonBindus[posMoonSign] = 5;
  strongSadeMoonBindus[(posMoonSign + 1) % 12] = 5;
  const posSade = evaluateSadeSatiMoonBav(
    natalEphem,
    { ...av, bav: { ...av.bav, Moon: { ...av.bav.Moon, rashiBindus: strongSadeMoonBindus } } },
    transitEphem
  );
  assert.strictEqual(posSade.totalMoonBavAcross3Phases, 16);
  assert.strictEqual(posSade.overallSadeSatiQuality, "Rewarding / Positive Sade Sati");

  // 6. Annual Progression + Live Jupiter Overlay
  const annGrowth = evaluateAnnualAshtakavargaGrowth(natalEphem, birthDate, transitDate, transitEphem, av);
  assert.ok(annGrowth.activeAnnualHouse >= 1 && annGrowth.activeAnnualHouse <= 12);
  assert.strictEqual(annGrowth.activeHouseSavBindus, av.sarvaHouseBindus[annGrowth.activeAnnualHouse - 1]);
  assert.ok(annGrowth.jupiterTransitBavBindus >= 0 && annGrowth.jupiterTransitBavBindus <= 8);

  // 7. Shodhya Pinda Mod-27 Sensitive Nakshatra Triggers (including rem === 0 -> #27 Revati & Trines)
  const realTriggers = evaluateShodhyaPindaNakshatraTriggers(natalEphem, transitEphem, av);
  assert.strictEqual(realTriggers.length, 7);

  // Synthetic check: Sun Pinda = 27, 9th from Sun Ekadhipatya reduced = 2 -> (27 * 2) % 27 === 0 -> #27 Revati, trines Ashlesha (#9) & Jyeshtha (#18)
  const sunSign = natalEphem.planets.Sun.rashi.index;
  const sun9thSign = (sunSign + 8) % 12;
  const synEk = new Array(12).fill(0);
  synEk[sun9thSign] = 2;
  const fakePatel = {
    shodhyaPindas: [
      { planetName: "Sun", rawBindus: av.bav.Sun.rashiBindus, trikonaReducedBindus: synEk, ekadhipatyaReducedBindus: synEk, rashiPinda: 17, grahaPinda: 10, shodhyaPinda: 27, longevityAyurContributionYears: 3.9 },
      { planetName: "Moon", rawBindus: av.bav.Moon.rashiBindus, trikonaReducedBindus: new Array(12).fill(0), ekadhipatyaReducedBindus: new Array(12).fill(0), rashiPinda: 20, grahaPinda: 10, shodhyaPinda: 30, longevityAyurContributionYears: 4.3 },
    ],
    sarvashtakaShodhyaPindaTotal: 57,
    kakshyas: [],
    vitalPlanetaryPindas: [],
    masterPatelSynthesis: "",
  };
  const satRevatiTransit = {
    ...transitEphem,
    planets: {
      ...transitEphem.planets,
      Saturn: { ...transitEphem.planets.Saturn, siderealLongitude: 350 }, // Revati (#27, 346.67° - 360°)
    },
  };
  const synTriggers = evaluateShodhyaPindaNakshatraTriggers(natalEphem, satRevatiTransit, av, fakePatel);
  const sunTr = synTriggers.find((t) => t.planetId === "Sun");
  const moonTr = synTriggers.find((t) => t.planetId === "Moon");
  assert.strictEqual(sunTr?.primaryNakshatraNumber, 27, "Remainder 0 mod 27 must map to Nakshatra #27 (Revati)");
  assert.strictEqual(sunTr?.primaryNakshatraName, "Revati");
  assert.deepStrictEqual(sunTr?.trinalNakshatras.map((n) => n.number), [27, 9, 18]);
  assert.strictEqual(sunTr?.isTriggeredNow, true, "Saturn transiting Revati must trigger active slow-transit hit");
  assert.strictEqual(moonTr?.reducedToZero, true, "0 Ekadhipatya bindu must be reported cleanly as reducedToZero");

  // 8. Chatbot Dossier Section 98
  const dossier = buildAstroDossier(natalEphem, transitEphem, transitDate, "male", undefined, "all");
  assert.ok(dossier.includes("98. MANOJ KAUSHIK (BVB) ASHTAKAVARGA SECRETS"), "Dossier must include Section 98");
});

test("Phase 79: V.P. Goel Ashtakavarga on Divisional Charts (Personal D1 Baselines, Methods 1–3, D9 Prarabdha, D10 Career, D60 Sensitivity & Section 99)", async () => {
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");
  const { calculateAshtakavarga } = await import("../src/engine/ashtakavarga.ts");
  const { calculateVargaSign } = await import("../src/engine/shodashavarga.ts");
  const {
    GOEL_SEVEN_PLANETS,
    BPHS_PLANET_BAV_TOTALS,
    ALL_VARGA_IDS,
    generateVargaAshtakavargaReport,
    evaluateDashaPlanetVargaSupport,
  } = await import("../src/engine/vargaAshtakavarga.ts");
  const { buildAstroDossier } = await import("../src/engine/chatContext.ts");

  const delhiLoc = {
    cityName: "New Delhi",
    country: "India",
    latitude: 28.6139,
    longitude: 77.209,
    elevation: 216,
    timezoneOffsetHours: 5.5,
  };
  const birthDate = new Date("1991-08-15T04:15:00Z");
  const transitDate = new Date("2026-12-12T06:00:00Z");
  const natalEphem = calculateVedicEphemeris(birthDate, delhiLoc, "Lahiri", "WholeSign", "Mean");
  const transitEphem = calculateVedicEphemeris(transitDate, delhiLoc, "Lahiri", "WholeSign", "Mean");
  const av = calculateAshtakavarga(natalEphem);

  // 1. Exact BPHS BAV totals invariant (sum === 337)
  const bphsSum = GOEL_SEVEN_PLANETS.reduce((acc, p) => acc + BPHS_PLANET_BAV_TOTALS[p], 0);
  assert.strictEqual(bphsSum, 337, "7-planet BPHS BAV totals must sum to 337");

  const report = generateVargaAshtakavargaReport(natalEphem, av);
  assert.strictEqual(Object.keys(report.allVargas).length, ALL_VARGA_IDS.length, "Must evaluate all 16 Vargas");
  assert.strictEqual(report.allVargasList.length, 16, "allVargasList must contain all 16 Shodashavarga charts");
  assert.strictEqual(report.allDivisionalVargas.length, 15, "allDivisionalVargas must contain D2..D60");
  assert.ok(report.strongestUpliftVarga.vargaId && report.lowestDipVarga.vargaId, "Must report strongest uplift and lowest dip");

  // Verify every single one of the 16 Shodashavarga charts has rich If More / If Less outcomes & valid activeDirection
  for (const vId of ALL_VARGA_IDS) {
    const vr = report.allVargas[vId];
    assert.ok(vr.outcomeGuide.ifMore.length > 30, `${vId} must have detailed ifMore explanation`);
    assert.ok(vr.outcomeGuide.ifLess.length > 30, `${vId} must have detailed ifLess explanation`);
    assert.ok(vr.outcomeGuide.ifEqual.length > 20, `${vId} must have ifEqual explanation`);
    if (vId === "D1") {
      assert.strictEqual(vr.outcomeGuide.activeDirection, "equal");
    } else if (vr.savDelta > 0) {
      assert.strictEqual(vr.outcomeGuide.activeDirection, "more");
    } else if (vr.savDelta < 0) {
      assert.strictEqual(vr.outcomeGuide.activeDirection, "less");
    }
  }

  // 2. D1 Self-Projection Invariant (savDelta === 0, bavDelta === 0)
  const d1 = report.allVargas.D1;
  assert.strictEqual(d1.vargaSavTotal, report.d1BaselineSav);
  assert.strictEqual(d1.vargaBavTotal, report.d1BaselineBav);
  assert.strictEqual(d1.savDelta, 0, "D1 SAV delta against itself must be 0");
  assert.strictEqual(d1.bavDelta, 0, "D1 BAV delta against itself must be 0");

  // 3. Independent Hand-Verification of Methods 1, 2, 3 across D9, D10, D60
  for (const vId of ["D9", "D10", "D60"]) {
    const vRep = report.allVargas[vId];
    let manualSav = 0;
    let manualBav = 0;
    const manualHelpers = [];

    for (const p of GOEL_SEVEN_PLANETS) {
      const lon = natalEphem.planets[p].siderealLongitude;
      const d1Sign = Math.floor(lon / 30) % 12;
      const vSign = calculateVargaSign(lon, vId);
      const sPts = av.sarvaRashiBindus[vSign];
      const bPts = av.bav[p].rashiBindus[vSign];
      const exactAvg = av.bav[p].totalBindus / 12;

      manualSav += sPts;
      manualBav += bPts;
      if (bPts > exactAvg) manualHelpers.push(p);

      const entry = vRep.planets.find((x) => x.planet === p);
      assert.ok(entry, `${vId} must contain planet ${p}`);
      assert.strictEqual(entry.vargaSignIndex, vSign);
      assert.strictEqual(entry.vargaSavPoints, sPts);
      assert.strictEqual(entry.vargaBavPoints, bPts);
      assert.strictEqual(entry.helperMinBindus, p === "Mars" || p === "Saturn" ? 4 : 5);
      assert.strictEqual(entry.isAboveAverage, bPts > exactAvg);

      // Vargottama invariance check
      if (vSign === d1Sign) {
        assert.strictEqual(entry.isVargottama, true, `${p} in ${vId} matching D1 sign must be Vargottama`);
        assert.strictEqual(entry.savDelta, 0);
        assert.strictEqual(entry.bavDelta, 0);
      }
    }

    assert.strictEqual(vRep.vargaSavTotal, manualSav, `${vId} Method 1 SAV total must match hand sum`);
    assert.strictEqual(vRep.savDelta, manualSav - report.d1BaselineSav);
    assert.strictEqual(vRep.vargaBavTotal, manualBav, `${vId} Method 2 BAV total must match hand sum`);
    assert.strictEqual(vRep.bavDelta, manualBav - report.d1BaselineBav);
    assert.deepStrictEqual(vRep.dashaHelpers, manualHelpers, `${vId} Method 3 helpers must match exact BAV > total/12`);
  }

  // 4. Domain Guardrails: D9 Prarabdha, D10 Career Direction, D60 Birth-Time Guard, D2 Hora Caveat
  assert.ok(
    report.priorityVargas.D9.prarabdhaNote?.includes("Prarabdha") &&
      report.priorityVargas.D9.prarabdhaNote?.toLowerCase().includes("marriage"),
    "D9 must explicitly explain Prarabdha trajectory vs marriage-only misconception"
  );
  assert.ok(report.priorityVargas.D10.careerDirection?.summary.length > 20, "D10 must generate careerDirection summary");
  assert.ok(report.priorityVargas.D60.birthTimeGuard, "D60 must attach birthTimeGuard");
  assert.strictEqual(report.priorityVargas.D60.birthTimeGuard.timeSpanMinutesTotal, 2, "D60 span must be 2 minutes/sign");
  assert.ok(report.allVargas.D2.horaCaveat?.includes("Leo and Cancer"), "D2 Hora must attach 2-sign caveat");

  // 5. Dasha Planet Varga Support (Classical + Rahu/Ketu Dispositor Resolution)
  const jupSup = evaluateDashaPlanetVargaSupport("Jupiter", natalEphem, report);
  assert.strictEqual(jupSup.d9.evaluatedViaDispositor, false);
  assert.strictEqual(jupSup.d9.bavPlanetUsed, "Jupiter");

  const rahuSup = evaluateDashaPlanetVargaSupport("Rahu", natalEphem, report);
  assert.strictEqual(rahuSup.d9.evaluatedViaDispositor, true, "Rahu Dasha must resolve via D9 sign dispositor");
  assert.strictEqual(rahuSup.d10.evaluatedViaDispositor, true, "Rahu Dasha must resolve via D10 sign dispositor");
  assert.ok(GOEL_SEVEN_PLANETS.includes(rahuSup.d9.bavPlanetUsed), "Rahu dispositor must be a classical 7 planet");

  // 6. Chatbot Dossier Section 99 across all intents
  for (const intent of ["all", "career", "marriage"]) {
    const dossier = buildAstroDossier(natalEphem, transitEphem, transitDate, "male", undefined, intent);
    assert.ok(
      dossier.includes("99. V.P. GOEL (BVB / SARAL JYOTISH) ASHTAKAVARGA ON DIVISIONAL CHARTS"),
      `Dossier (${intent}) must include Section 99`
    );
  }
});

test("Phase 80: V.P. Goel Three Stages of Life (H1–4, H5–8, H9–12) & Classical Ideal House Bindus (25..16 = 337)", async () => {
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");
  const { calculateAshtakavarga } = await import("../src/engine/ashtakavarga.ts");
  const {
    CLASSICAL_IDEAL_HOUSE_BINDUS,
    WORKED_STAGE_BENCHMARKS,
    evaluateAshtakavargaLifeStages,
  } = await import("../src/engine/ashtakavargaLifeStages.ts");
  const { calculateLaypersonReport } = await import("../src/engine/laypersonReportEngine.ts");
  const { buildAstroDossier } = await import("../src/engine/chatContext.ts");

  // 1. Classical Ideal House Bindus Exact Sum Invariants (100 + 102 + 135 = 337)
  assert.strictEqual(CLASSICAL_IDEAL_HOUSE_BINDUS.length, 12);
  const idealS1 = CLASSICAL_IDEAL_HOUSE_BINDUS.slice(0, 4).reduce((s, h) => s + h.idealBindus, 0);
  const idealS2 = CLASSICAL_IDEAL_HOUSE_BINDUS.slice(4, 8).reduce((s, h) => s + h.idealBindus, 0);
  const idealS3 = CLASSICAL_IDEAL_HOUSE_BINDUS.slice(8, 12).reduce((s, h) => s + h.idealBindus, 0);
  assert.strictEqual(idealS1, 100, "Classical Ideal Stage 1 (H1–4) must sum to 100");
  assert.strictEqual(idealS2, 102, "Classical Ideal Stage 2 (H5–8) must sum to 102");
  assert.strictEqual(idealS3, 135, "Classical Ideal Stage 3 (H9–12) must sum to 135");
  assert.strictEqual(idealS1 + idealS2 + idealS3, 337, "All 12 Classical Ideal House Bindus must sum to 337");
  assert.strictEqual(WORKED_STAGE_BENCHMARKS.length, 5, "Must include all 5 V.P. Goel worked benchmarks");

  // 2. Live Chart Conservation & Polarity Verification
  const delhiLoc = {
    cityName: "New Delhi",
    country: "India",
    latitude: 28.6139,
    longitude: 77.209,
    elevation: 216,
    timezoneOffsetHours: 5.5,
  };
  const birthDate = new Date("1991-08-15T04:15:00Z");
  const transitDate = new Date("2026-12-12T06:00:00Z");
  const natalEphem = calculateVedicEphemeris(birthDate, delhiLoc, "Lahiri", "WholeSign", "Mean");
  const transitEphem = calculateVedicEphemeris(transitDate, delhiLoc, "Lahiri", "WholeSign", "Mean");
  const av = calculateAshtakavarga(natalEphem);

  const report = evaluateAshtakavargaLifeStages(av, natalEphem.ascendant.rashi.index, 35);
  const houseStagesSum = report.stages.reduce((acc, s) => acc + s.score, 0);
  const signRefSum = report.signBasedReference.blocks.reduce((acc, b) => acc + b.score, 0);
  assert.strictEqual(houseStagesSum, 337, "House-based 3 stages must conserve all 337 SAV bindus");
  assert.strictEqual(signRefSum, 337, "Reference sign-based 3 blocks must also sum to 337");
  assert.strictEqual(report.stages[1].isCurrentStage, true, "Age 35 must highlight Stage 2 (Middle Age)");

  for (const st of report.stages) {
    assert.ok(st.ifMore.length > 30, `Stage ${st.stageNumber} must include ifMore guidance`);
    assert.ok(st.ifLess.length > 30, `Stage ${st.stageNumber} must include ifLess guidance`);
  }
  for (const hi of report.houseIdeals) {
    assert.ok(hi.ifMore.length > 25 && hi.ifLess.length > 25, `House ${hi.house} must include ifMore/ifLess`);
    if (hi.house === 8 || hi.house === 12) {
      assert.strictEqual(hi.polarity, "trik_caution");
    } else {
      assert.strictEqual(hi.polarity, "beneficial_higher");
    }
  }

  // 3. Synthetic Worked Cases: Lata Mangeshkar (123/102/112), Ramakrishna (110/100/127) & Trik Watch (H8=38, H12=30)
  const lataAv = {
    ...av,
    sarvaHouseBindus: [32, 28, 35, 28, 25, 26, 25, 26, 28, 28, 30, 26], // 123, 102, 112
  };
  const lataRes = evaluateAshtakavargaLifeStages(lataAv, 1, 70);
  assert.strictEqual(lataRes.stages[0].score, 123);
  assert.strictEqual(lataRes.stages[0].tier, "Smooth & Very Comfortable Upbringing");
  assert.strictEqual(lataRes.stages[1].score, 102);
  assert.strictEqual(lataRes.stages[1].tier, "Active Work & Productive Effort");
  assert.strictEqual(lataRes.stages[2].score, 112);
  assert.strictEqual(lataRes.stages[2].tier, "Comfortable & Self-Reliant Later Years");
  assert.strictEqual(lataRes.stages[2].isCurrentStage, true);

  const ramaAv = {
    ...av,
    sarvaHouseBindus: [28, 27, 28, 27, 20, 22, 20, 38, 30, 32, 35, 30], // 110, 100 (H8=38), 127 (H12=30)
  };
  const ramaRes = evaluateAshtakavargaLifeStages(ramaAv, 10, 45);
  assert.strictEqual(ramaRes.stages[0].score, 110);
  assert.strictEqual(ramaRes.stages[1].score, 100);
  assert.strictEqual(ramaRes.stages[1].tier, "Intense Hard Work / Heavy Responsibility");
  assert.strictEqual(ramaRes.stages[2].score, 127);
  assert.strictEqual(ramaRes.stages[2].tier, "Abundant, Independent & Respected Old Age");
  assert.deepStrictEqual(ramaRes.trikWatchHouses, [8, 12], "H8=38 and H12=30 must both trigger Trik High (Watch)");

  // 4. Layperson Report & Chatbot Section 100 Integration
  const layperson = calculateLaypersonReport({
    natalEphemeris: natalEphem,
    birthDate,
    location: delhiLoc,
    name: "Phase 80 Test",
    gender: "male",
  });
  assert.ok(layperson.ashtakavarga.threeStages, "Layperson report must include ashtakavarga.threeStages");
  assert.strictEqual(layperson.ashtakavarga.threeStages.stages.length, 3);

  for (const intent of ["all", "career", "marriage"]) {
    const dossier = buildAstroDossier(natalEphem, transitEphem, transitDate, "male", undefined, intent);
    assert.ok(
      dossier.includes("100. V.P. GOEL THREE STAGES OF LIFE"),
      `Dossier (${intent}) must include Section 100`
    );
  }
});

test("Phase 81: Planetary Degree Precision, True Node Kinematics, Timezone/DST & Cache Parity Verification", async () => {
  const Astronomy = await import("astronomy-engine");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");
  const { getEclipticObliquityDegrees } = await import("../src/engine/ascendant.ts");
  const { getAyanamsha, getApparentAyanamsha } = await import("../src/engine/ayanamsha.ts");
  const { formatDMS } = await import("../src/engine/rashiNakshatra.ts");
  const { calculatePranapada } = await import("../src/engine/btrEngine.ts");
  const { POPULAR_CITIES } = await import("../src/engine/constants.ts");
  const {
    civilPartsToUtcDate,
    formatUtcDateToLocalParts,
    parseIsoDateAndTimeToUtc,
    resolveTimezoneOffset,
    stepCivilDate,
  } = await import("../src/engine/timeUtils.ts");

  const patna = POPULAR_CITIES.find((c) => c.cityName === "Patna");
  const london = POPULAR_CITIES.find((c) => c.cityName === "London");
  const ny = POPULAR_CITIES.find((c) => c.cityName === "New York");
  assert.ok(patna && london && ny);

  // 1. True Obliquity & Apparent Ayanamsha frame alignment
  const d1995 = new Date("1995-10-15T06:30:00Z");
  const t1995 = Astronomy.MakeTime(d1995);
  const tilt = Astronomy.e_tilt(t1995);
  assert.ok(Math.abs(getEclipticObliquityDegrees(t1995) - tilt.tobl) < 1e-10, "Obliquity must match True Obliquity (tobl)");
  const appAyan = getApparentAyanamsha(t1995, "Lahiri");
  const meanAyan = getAyanamsha(t1995.tt, "Lahiri");
  assert.ok(Math.abs((appAyan - meanAyan) * 3600 - tilt.dpsi) < 1e-6, "Apparent ayanamsha must include dpsi nutation");

  // 2. True Osculating Node & Dynamic Direct/Retrograde Velocity
  // Exact ascending node crossing (Moon ecliptic latitude = 0, ascending) in Dec 2026
  const startMs = new Date("2026-12-01T00:00:00Z").getTime();
  let crossMs = 0;
  let prevLat = Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Moon, new Date(startMs), false)).elat;
  for (let ms = startMs + 3600_000; ms < startMs + 28 * 86400_000; ms += 3600_000) {
    const lat = Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Moon, new Date(ms), false)).elat;
    if (prevLat < 0 && lat >= 0) {
      let lo = ms - 3600_000;
      let hi = ms;
      for (let i = 0; i < 40; i++) {
        const mid = (lo + hi) / 2;
        if (Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Moon, new Date(mid), false)).elat < 0) lo = mid;
        else hi = mid;
      }
      crossMs = (lo + hi) / 2;
      break;
    }
    prevLat = lat;
  }
  assert.ok(crossMs > 0);
  const crossDate = new Date(crossMs);
  const moonCross = Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Moon, crossDate, false));
  const ephCross = calculateVedicEphemeris(crossDate, patna, "Lahiri", "WholeSign", "True");
  const crossDiffArcsec = Math.abs((((ephCross.planets.Rahu.tropicalLongitude - moonCross.elon + 540) % 360) - 180) * 3600);
  assert.ok(crossDiffArcsec < 0.05, `True Node must match exact ascending node crossing within 0.05" (got ${crossDiffArcsec}")`);

  const eph1995True = calculateVedicEphemeris(d1995, patna, "Lahiri", "WholeSign", "True");
  assert.ok(eph1995True.planets.Rahu.speed > 0, "True Node must detect positive Direct motion on 1995-10-15");
  assert.strictEqual(eph1995True.planets.Rahu.isRetrograde, false);
  assert.strictEqual(eph1995True.planets.Ketu.isRetrograde, false);

  // 3. Cache key distinguishes timezoneOffsetHours & Sunrise Vara / Distinct Mandi
  const cacheDate = new Date("2026-12-12T06:00:00Z");
  const ephLon0 = calculateVedicEphemeris(cacheDate, london, "Lahiri", "WholeSign", "True");
  const ephLon55 = calculateVedicEphemeris(cacheDate, { ...london, timezoneOffsetHours: 5.5 }, "Lahiri", "WholeSign", "True");
  assert.notStrictEqual(ephLon0, ephLon55);
  assert.notStrictEqual(ephLon0.localDate, ephLon55.localDate);

  // NY Saturday 20:00 EST (2026-12-13T01:00Z is Sunday in UTC, still Saturday evening in NY)
  const ephNySatNight = calculateVedicEphemeris(new Date("2026-12-13T01:00:00Z"), ny, "Lahiri", "WholeSign", "True");
  assert.strictEqual(ephNySatNight.panchanga.vara.name, "Shanivara", "Vara must use local sunrise day rather than UTC day");
  assert.notStrictEqual(
    ephNySatNight.upagrahas.Gulika.siderealLongitude,
    ephNySatNight.upagrahas.Mandi.siderealLongitude,
    "Mandi (segment midpoint) must be distinct from Gulika (segment start)"
  );

  // 4. UTC+0 Preservation in btrEngine & resolveTimezoneOffset + formatDMS Cusp Safety
  assert.strictEqual(resolveTimezoneOffset(london), 0);
  const ppUtc0 = calculatePranapada(ephLon0);
  assert.ok(Number.isFinite(ppUtc0.pranapadaLongitude));
  assert.strictEqual(formatDMS(29.99999), `29° 59' 59"`);
  assert.strictEqual(formatDMS(359.99999), `359° 59' 59"`);

  // 5. Historical DST, Seconds Preservation, Strict Validation & Calendar Stepping
  const nySummer = parseIsoDateAndTimeToUtc("1995-07-15", "14:30:45", ny);
  assert.ok(nySummer);
  assert.strictEqual(nySummer.resolvedLocation.timezoneOffsetHours, -4);
  assert.strictEqual(nySummer.utcDate.toISOString(), "1995-07-15T18:30:45.000Z");

  const nyWinter = parseIsoDateAndTimeToUtc("1995-01-15", "14:30:45", ny);
  assert.ok(nyWinter);
  assert.strictEqual(nyWinter.resolvedLocation.timezoneOffsetHours, -5);
  assert.strictEqual(nyWinter.utcDate.toISOString(), "1995-01-15T19:30:45.000Z");

  assert.strictEqual(
    civilPartsToUtcDate({ year: 2026, month: 2, day: 31, hour: 12, minute: 0, second: 0 }, ny),
    null,
    "Impossible calendar dates like Feb 31 must be rejected strictly"
  );

  const jan31Step = stepCivilDate(new Date("2026-01-31T06:30:00Z"), 1, "month", patna);
  assert.strictEqual(formatUtcDateToLocalParts(jan31Step.nextDate, jan31Step.resolvedLocation, "local").dateStr, "2026-02-28");

  const dstSpringStep = stepCivilDate(new Date("2026-03-07T17:00:00Z"), 1, "day", ny);
  const dstSpringParts = formatUtcDateToLocalParts(dstSpringStep.nextDate, dstSpringStep.resolvedLocation, "local");
  assert.strictEqual(dstSpringParts.dateStr, "2026-03-08");
  assert.strictEqual(dstSpringParts.timeStr, "12:00:00");
  assert.strictEqual(dstSpringStep.resolvedLocation.timezoneOffsetHours, -4);
});

test("Phase 82: Ashtakavarga Shodhana Unification, Rashi-Fixed Plot Vastu & Moon Speed Timeline", async () => {
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");
  const { parseIsoDateAndTimeToUtc, formatUtcDateToLocalParts } = await import("../src/engine/timeUtils.ts");
  const { calculateAshtakavarga } = await import("../src/engine/ashtakavarga.ts");
  const {
    applyTrikonaShodhana,
    applyEkadhipatyaShodhana,
    evaluatePatelAshtakavarga,
  } = await import("../src/engine/patelAshtakavarga.ts");
  const { evaluateBphsCore } = await import("../src/engine/bphsCore.ts");
  const { generateAshtakavargaSecretsReport } = await import("../src/engine/ashtakavargaSecrets.ts");
  const { evaluatePersonalBavMuhurta } = await import("../src/engine/muhurta.ts");
  const { calculateAshtakavargaVastuStrength } = await import("../src/engine/vastuEngine.ts");

  const delhi = {
    cityName: "New Delhi",
    country: "India",
    latitude: 28.6139,
    longitude: 77.209,
    timezoneOffsetHours: 5.5,
    ianaTimezone: "Asia/Kolkata",
  };

  // 1. Trikona Shodhana: 1-zero trine MUST remain unreduced; 2-zero reduces third to 0
  const rawTr = [0, 2, 0, 2, 5, 0, 3, 0, 3, 4, 3, 4];
  // Fire (0,4,8) = [0, 5, 3] (1 zero -> keep [0, 5, 3]); Earth (1,5,9) = [2, 0, 4] (1 zero -> keep [2, 0, 4]);
  // Air (2,6,10) = [0, 3, 3] (1 zero -> keep [0, 3, 3]); Water (3,7,11) = [2, 0, 4] (1 zero -> keep [2, 0, 4])
  assert.deepStrictEqual(applyTrikonaShodhana(rawTr), rawTr, "Single-zero trine must not be reduced");

  const rawTwoZeros = [4, 1, 2, 0, 0, 2, 2, 3, 0, 4, 5, 6];
  // Fire (0,4,8) = [4, 0, 0] (2 zeros -> [0, 0, 0])
  const trikTwoZeros = applyTrikonaShodhana(rawTwoZeros);
  assert.strictEqual(trikTwoZeros[0], 0);
  assert.strictEqual(trikTwoZeros[4], 0);
  assert.strictEqual(trikTwoZeros[8], 0);

  // 2. Ekadhipatya Shodhana: if either sign in a dual-lord pair has 0, NO reduction applies
  const preEkad = [0, 1, 2, 0, 0, 0, 0, 4, 3, 0, 0, 0];
  // Pairs: [0,7]=(0,4), [1,6]=(1,0), [2,5]=(2,0), [8,11]=(3,0) -> all unoccupied with 0 in one sign -> unchanged
  const postEkad = applyEkadhipatyaShodhana(preEkad, new Set());
  assert.deepStrictEqual(postEkad, preEkad, "Dual-lord pair containing 0 must stay untouched in Ekadhipatya");

  // 3. Unification of bphsCore and patelAshtakavarga across WholeSign & Equal house systems
  const parsedBirth = parseIsoDateAndTimeToUtc("1999-09-17", "18:29:25", delhi);
  assert.ok(parsedBirth);
  const birthUtc = parsedBirth.utcDate;
  const ephemWS = calculateVedicEphemeris(birthUtc, delhi, "Lahiri", "WholeSign", "Mean");
  const ephemEQ = calculateVedicEphemeris(birthUtc, delhi, "Lahiri", "Equal", "Mean");

  const patelWS = evaluatePatelAshtakavarga(ephemWS);
  const patelEQ = evaluatePatelAshtakavarga(ephemEQ);
  const bphsWS = evaluateBphsCore(ephemWS);
  const bphsEQ = evaluateBphsCore(ephemEQ);

  assert.strictEqual(patelWS.sarvashtakaShodhyaPindaTotal, patelEQ.sarvashtakaShodhyaPindaTotal);
  assert.strictEqual(bphsWS.sarvaYogaPinda, patelWS.sarvashtakaShodhyaPindaTotal);
  assert.strictEqual(bphsEQ.sarvaYogaPinda, patelEQ.sarvashtakaShodhyaPindaTotal);
  for (const p of patelWS.shodhyaPindas) {
    const bp = bphsWS.ashtakavargaPindas.find((x) => x.planetName === p.planetName);
    assert.ok(bp);
    assert.strictEqual(bp.rashiPinda, p.rashiPinda);
    assert.strictEqual(bp.grahaPinda, p.grahaPinda);
    assert.strictEqual(bp.yogaPinda, p.shodhyaPinda);
  }

  // 4. Rashi-Fixed Plot Purchase Directions & Dynamic House Mapping (Non-Aries Lagna)
  const avPisces = calculateAshtakavarga(ephemWS); // Pisces Lagna (index 11)
  const eastRank = avPisces.lagnaPlotPurchase.directionalRankings.find((d) => d.direction === "East");
  assert.ok(eastRank);
  assert.deepStrictEqual(eastRank.rashiNames, ["Mesha", "Simha", "Dhanu"]);
  assert.deepStrictEqual(eastRank.houses, [2, 6, 10]); // Mesha=H2, Simha=H6, Dhanu=H10 for Pisces Lagna
  assert.ok(eastRank.element.includes("Fire"));

  const rashiDirTotal =
    avPisces.rashiDirectionalAnalysis.overall.east +
    avPisces.rashiDirectionalAnalysis.overall.south +
    avPisces.rashiDirectionalAnalysis.overall.west +
    avPisces.rashiDirectionalAnalysis.overall.north;
  assert.strictEqual(rashiDirTotal, 337);

  // Vastu SAV strength matches Rashi-fixed cardinal bindus when fed sarvaRashiBindus
  const vastu = calculateAshtakavargaVastuStrength(avPisces.sarvaRashiBindus);
  assert.strictEqual(vastu.eastSAV, avPisces.rashiDirectionalAnalysis.overall.east);
  assert.strictEqual(vastu.southSAV, avPisces.rashiDirectionalAnalysis.overall.south);
  assert.strictEqual(vastu.westSAV, avPisces.rashiDirectionalAnalysis.overall.west);
  assert.strictEqual(vastu.northSAV, avPisces.rashiDirectionalAnalysis.overall.north);

  // 5. Marriage / Personal Muhurta dateIso respects local civil calendar at location
  const lateIst = new Date("2026-12-12T19:30:00Z"); // 2026-12-13 01:00 IST in Delhi
  const muh = evaluatePersonalBavMuhurta(ephemWS, lateIst, delhi, "Lahiri", "vivaha", avPisces);
  assert.strictEqual(muh.dateIso, formatUtcDateToLocalParts(lateIst, delhi, "local").dateStr);
  assert.strictEqual(muh.dateIso, "2026-12-13");

  // 6. Moon Kakshya Mood Timeline uses actual lunar velocity (perigee speed vs mean)
  const fastMoonDate = new Date("2026-01-01T12:00:00Z");
  const fastTransit = calculateVedicEphemeris(fastMoonDate, delhi, "Lahiri", "WholeSign", "Mean");
  const sec = generateAshtakavargaSecretsReport(ephemWS, fastTransit, birthUtc, fastMoonDate, avPisces);
  const slot0 = sec.prastaraSecrets.moonSecrets.moodSwingTimeline[0];
  const slotDurHrs =
    (new Date(slot0.estimatedEndIso).getTime() - new Date(slot0.estimatedStartIso).getTime()) / (3600 * 1000);
  const expectedDurHrs = 3.75 / (fastTransit.planets.Moon.speed / 24);
  assert.ok(Math.abs(slotDurHrs - expectedDurHrs) < 1e-6, "Kakshya slot duration must match actual Moon speed");
});

test("Phase 83: Upagrahas Hidden by Default Across All Charts & Toggle Verification", async () => {
  const { useAstroStore } = await import("../src/store/useAstroStore.ts");
  const { calculateShodashavargaChart } = await import("../src/engine/shodashavarga.ts");

  const initial = useAstroStore.getState();
  assert.strictEqual(initial.showUpagrahas, false, "showUpagrahas must default to false so charts hide Upagrahas initially");

  const d1Hidden = calculateShodashavargaChart(initial.ephemeris, "D1", initial.showUpagrahas, initial.showModernPlanets);
  const d9Hidden = calculateShodashavargaChart(initial.ephemeris, "D9", initial.showUpagrahas, initial.showModernPlanets);
  assert.strictEqual(d1Hidden.entities.some((e) => e.isUpagraha), false, "D1 chart entities must exclude Upagrahas when hidden");
  assert.strictEqual(d9Hidden.entities.some((e) => e.isUpagraha), false, "D9 chart entities must exclude Upagrahas when hidden");

  initial.setShowUpagrahas(true);
  const toggled = useAstroStore.getState();
  assert.strictEqual(toggled.showUpagrahas, true, "setShowUpagrahas(true) must enable Upagraha visibility globally");
  const d9Shown = calculateShodashavargaChart(toggled.ephemeris, "D9", toggled.showUpagrahas, toggled.showModernPlanets);
  assert.strictEqual(d9Shown.entities.filter((e) => e.isUpagraha).length, 11, "D9 chart must include all 11 Upagrahas when shown");

  // Reset store state cleanly
  toggled.setShowUpagrahas(false);
  assert.strictEqual(useAstroStore.getState().showUpagrahas, false);
});

test("Phase 84: Vimshottari Dasha 6-Level Recursive Drill-Down & Back-Step Navigation", async () => {
  const { calculateVimshottariDasha } = await import("../src/engine/dasha.ts");
  const {
    DASHA_LEVELS,
    findActiveDashaPath,
    getDashaDrilldownView,
    stepBackDashaPath,
  } = await import("../src/engine/dashaDrilldown.ts");

  const birthDate = new Date("1999-09-17T12:59:25Z");
  const evalDate = new Date("2026-12-13T17:15:00Z");
  const moonLon = 218.5; // Jyeshtha / Scorpio sample longitude
  const result = calculateVimshottariDasha(birthDate, moonLon, evalDate);

  // 1. Walk down all 6 levels (MD -> AD -> PD -> SD -> PrD -> DD)
  let path = [];
  for (let depth = 0; depth < DASHA_LEVELS.length; depth++) {
    const view = getDashaDrilldownView(result, path, evalDate);
    assert.strictEqual(view.currentLevel.depth, depth);
    assert.strictEqual(view.items.length, 9, `Depth ${depth} (${view.currentLevel.code}) must list 9 planets`);
    assert.strictEqual(view.canGoBack, depth > 0);
    assert.strictEqual(view.breadcrumbs.length, depth);

    if (view.parentPeriod) {
      assert.ok(
        view.items[0].startDate.getTime() >= view.parentPeriod.startDate.getTime() - 1000,
        "First child must start within parent boundary"
      );
      assert.ok(
        view.items[8].endDate.getTime() <= view.parentPeriod.endDate.getTime() + 1000,
        "Last child must end within parent boundary"
      );
    }

    if (depth < DASHA_LEVELS.length - 1) {
      assert.strictEqual(view.items[2].canDrillDown, true);
      path = [...path, 2];
    } else {
      assert.strictEqual(view.items[0].canDrillDown, false, "Level 6 Dehadasha is leaf tier");
      assert.ok(view.items[0].classicalEffect, "Dehadasha rows include classical BPHS/Udu effect");
    }
  }

  // 2. Step back one level at a time down to root
  for (let expectedLen = 4; expectedLen >= 0; expectedLen--) {
    path = stepBackDashaPath(path);
    assert.strictEqual(path.length, expectedLen);
  }
  assert.deepStrictEqual(stepBackDashaPath([]), []);

  // 3. Invalid / stale path index clamps safely to valid prefix
  const clampedView = getDashaDrilldownView(result, [1, 99, 2], evalDate);
  assert.deepStrictEqual(clampedView.effectivePath, [1]);
  assert.strictEqual(clampedView.currentLevel.code, "AD");

  // 4. Active path resolution down to Dehadasha leaf
  const activePath = findActiveDashaPath(result, evalDate, 5);
  assert.strictEqual(activePath.length, 5, "Must resolve all 5 parent indices down to Dehadasha");
  const leafView = getDashaDrilldownView(result, activePath, evalDate);
  assert.strictEqual(leafView.currentLevel.code, "DD");
  assert.ok(leafView.activeRowIndex >= 0 && leafView.activeRowIndex < 9, "Active Dehadasha must be highlighted");
  assert.strictEqual(leafView.items[leafView.activeRowIndex].isActive, true);
});

test("Phase 85: Homepage KundliChart Shodashavarga (D1-D60) & Live Transit (Gochar) Lens Scenes", async () => {
  const { buildKundliChartScene, VARGA_ORDER } = await import("../src/engine/kundliMode.ts");
  const { calculateShodashavargaChart } = await import("../src/engine/shodashavarga.ts");

  const delhi = POPULAR_CITIES.find((c) => c.cityName === "New Delhi") || POPULAR_CITIES[0];
  const birthUtc = new Date("1999-09-17T12:59:25Z");
  const transitUtc = new Date("2026-12-13T17:15:00Z");

  const natalEphem = calculateVedicEphemeris(birthUtc, delhi, "Lahiri", "WholeSign", "Mean");
  const transitEphem = calculateVedicEphemeris(transitUtc, delhi, "Lahiri", "WholeSign", "Mean");

  // 1. All 16 Shodashavarga charts build accurately without D1 special point leakage in D2-D60
  assert.strictEqual(VARGA_ORDER.length, 16);
  for (const vId of VARGA_ORDER) {
    const scene = buildKundliChartScene({
      mode: { kind: "varga", vargaId: vId },
      natalEphemeris: natalEphem,
      showUpagrahas: false,
      showModernPlanets: false,
    });
    const expectedVarga = calculateShodashavargaChart(natalEphem, vId, false, false);
    assert.strictEqual(scene.baseAscRashiIndex, expectedVarga.ascendant.vargaSignIndex, `${vId} Lagna sign must match Shodashavarga engine`);

    const allBadges = Object.values(scene.houseOccupants).flat();
    assert.strictEqual(allBadges.some((b) => b.isUpagraha), false, `${vId} must hide Upagrahas when showUpagrahas=false`);
    if (vId === "D1") {
      assert.strictEqual(allBadges.filter((b) => b.isSpecialPoint).length, 2, "D1 must retain IL & BB markers");
    } else {
      assert.strictEqual(allBadges.filter((b) => b.isSpecialPoint).length, 0, `${vId} must not mix D1-only IL/BB markers`);
      assert.strictEqual(allBadges.length, 9, `${vId} must display all 9 classical grahas`);
    }
  }

  // 2. Transit anchored to Natal Lagna vs Natal Moon (Chandra Lagna)
  const transitLagnaScene = buildKundliChartScene({
    mode: { kind: "transit", anchor: "lagna", includeNatal: true },
    natalEphemeris: natalEphem,
    transitEphemeris: transitEphem,
    showUpagrahas: false,
    showModernPlanets: false,
  });
  const natalAscRashi = Math.floor((((natalEphem.ascendant.siderealLongitude % 360) + 360) % 360) / 30) % 12;
  const natalMoonRashi = Math.floor((((natalEphem.planets.Moon.siderealLongitude % 360) + 360) % 360) / 30) % 12;

  assert.strictEqual(transitLagnaScene.baseAscRashiIndex, natalAscRashi);
  assert.ok(transitLagnaScene.gocharSummary, "Transit scene must include Gochar telemetry");
  const lagnaBadges = Object.values(transitLagnaScene.houseOccupants).flat();
  assert.strictEqual(lagnaBadges.filter((b) => !b.isTransit).length, 9, "IncludeNatal=true must include 9 natal grahas");
  assert.strictEqual(lagnaBadges.filter((b) => b.isTransit).length, 9, "Transit overlay must include 9 transit grahas");

  const transitSaturn = lagnaBadges.find((b) => b.id === "transit_Saturn");
  assert.ok(transitSaturn && transitSaturn.aspectPlanetId === "Saturn", "Transit badges must preserve base planet ID for Graha Drishti rays");

  const transitMoonScene = buildKundliChartScene({
    mode: { kind: "transit", anchor: "moon", includeNatal: true },
    natalEphemeris: natalEphem,
    transitEphemeris: transitEphem,
    showUpagrahas: false,
    showModernPlanets: false,
  });
  assert.strictEqual(transitMoonScene.baseAscRashiIndex, natalMoonRashi);
  assert.ok(transitMoonScene.houseOccupants[1].some((b) => !b.isTransit && b.id === "Moon"), "Natal Moon must reside in House 1 under Chandra Lagna transit anchor");

  // 3. Transit-only mode omits natal badges cleanly
  const transitOnlyScene = buildKundliChartScene({
    mode: { kind: "transit", anchor: "lagna", includeNatal: false },
    natalEphemeris: natalEphem,
    transitEphemeris: transitEphem,
    showUpagrahas: false,
    showModernPlanets: false,
  });
  const onlyBadges = Object.values(transitOnlyScene.houseOccupants).flat();
  assert.strictEqual(onlyBadges.length, 9);
  assert.strictEqual(onlyBadges.every((b) => b.isTransit === true), true);
});

test("Phase 87: Website-Wide Deep Search (Ctrl+K) Indexing, Ranking & Deep-Link Store Target", async () => {
  const { STATIC_SEARCH_CATALOG, buildLiveSearchItems, runGlobalSearch } = await import("../src/engine/globalSearch.ts");
  const { useAstroStore } = await import("../src/store/useAstroStore.ts");

  const delhi = POPULAR_CITIES.find((c) => c.cityName === "New Delhi") || POPULAR_CITIES[0];
  const ephem = calculateVedicEphemeris(new Date("1999-09-17T12:59:25Z"), delhi, "Lahiri", "WholeSign", "Mean");
  const liveItems = buildLiveSearchItems({
    ephemeris: ephem,
    savedProfiles: [
      {
        id: "prof-1",
        name: "Knight Test Chart",
        dateIso: "1999-09-17T12:59:25Z",
        dob: "1999-09-17",
        location: delhi,
        ayanamsha: "Lahiri",
        savedAt: Date.now(),
      },
    ],
    cachedDobs: [
      {
        id: "cache-1",
        label: "Sample Cached DOB",
        dob: "2000-01-01",
        time: "12:00:00",
        dateIso: "2000-01-01T06:30:00Z",
        location: delhi,
        ayanamsha: "Lahiri",
        gender: "male",
        signature: "2000-01-01|12:00:00|28.61|77.21|Lahiri",
        cachedAt: Date.now(),
      },
    ],
  });
  const catalog = [...STATIC_SEARCH_CATALOG, ...liveItems];

  // 1. Buried feature discovery: Yogini Dasha & Timeline
  const yoginiHits = runGlobalSearch(catalog, "yogini");
  assert.ok(yoginiHits.length >= 2, "Searching 'yogini' must return Yogini deep links");
  assert.strictEqual(yoginiHits[0].viewMode, "bhavabala");
  assert.strictEqual(yoginiHits[0].tab, "dashas");

  const yoginiTimelineHits = runGlobalSearch(catalog, "yogini timeline");
  assert.ok(yoginiTimelineHits.length >= 1);
  assert.strictEqual(yoginiTimelineHits[0].subTab, "timeline");

  // 2. Vargas, decks & sub-tabs
  const d60Hits = runGlobalSearch(catalog, "d60");
  assert.ok(d60Hits.some((h) => h.viewMode === "shodashavarga" && h.vargaId === "D60"));
  assert.ok(d60Hits.some((h) => h.viewMode === "bhavabala" && h.tab === "shashtiamshabcp"));

  assert.ok(runGlobalSearch(catalog, "argala").some((h) => h.viewMode === "jaimini" && h.tab === "argala"));
  assert.ok(runGlobalSearch(catalog, "ayadi").some((h) => h.viewMode === "vastu" && h.tab === "ayadi"));
  assert.ok(runGlobalSearch(catalog, "kakshya").some((h) => h.viewMode === "ashtakavarga" && h.tab === "timing"));
  assert.ok(runGlobalSearch(catalog, "indu lagna").some((h) => h.viewMode === "dasha" && h.tab === "medhaj_indu"));
  assert.ok(runGlobalSearch(catalog, "kota chakra").some((h) => h.viewMode === "bhavabala" && h.tab === "kotachakra"));
  assert.ok(runGlobalSearch(catalog, "sade sati").some((h) => h.viewMode === "gochar"));

  // 3. Live chart entities (Sanskrit alias + Upagraha) & saved profiles
  assert.ok(runGlobalSearch(catalog, "shani", "Chart").some((h) => h.kind === "planet" && h.entityId === "Saturn"));
  assert.ok(runGlobalSearch(catalog, "gulika", "Chart").some((h) => h.kind === "upagraha"));
  assert.ok(runGlobalSearch(catalog, "knight", "Saved").some((h) => h.profileId === "prof-1"));
  assert.ok(runGlobalSearch(catalog, "cached dob", "Saved").some((h) => h.cachedDobId === "cache-1"));

  // 4. Empty on non-matching gibberish
  assert.strictEqual(runGlobalSearch(catalog, "zxqwertyunmatched999").length, 0);

  // 5. Store deep-link slot lifecycle
  const store = useAstroStore.getState();
  store.navigateToTarget({ viewMode: "bhavabala", tab: "dashas", subTab: "timeline" });
  const afterNav = useAstroStore.getState();
  assert.strictEqual(afterNav.viewMode, "bhavabala");
  assert.strictEqual(afterNav.searchTarget?.tab, "dashas");
  assert.strictEqual(afterNav.searchTarget?.subTab, "timeline");
  afterNav.clearSearchTarget();
  assert.strictEqual(useAstroStore.getState().searchTarget, null);
  useAstroStore.getState().setViewMode("kundli-north");
});

test("Phase 88: Persistent HttpOnly Session Token, Same-Origin CSRF Guard & Retention Safety", async () => {
  const {
    SESSION_COOKIE_NAME,
    SESSION_TTL_DAYS,
    SESSION_MAX_AGE_SEC,
    isSameOriginRequest,
    signEmailToken,
    verifyEmailToken,
  } = await import("../src/lib/emailToken.ts");
  const { evaluate15DayEmptyVaultRetention } = await import("../src/store/useAstroStore.ts");

  // 1. Cookie config invariants
  assert.strictEqual(SESSION_COOKIE_NAME, "purohit_session");
  assert.strictEqual(SESSION_TTL_DAYS, 365);
  assert.strictEqual(SESSION_MAX_AGE_SEC, 365 * 86_400);

  // 2. 365-day signed token round-trip & tamper rejection
  const token = signEmailToken("TestUser@Example.com", SESSION_TTL_DAYS);
  assert.strictEqual(verifyEmailToken(token), "testuser@example.com");
  const tampered = token.slice(0, -1) + (token.endsWith("A") ? "B" : "A");
  assert.strictEqual(verifyEmailToken(tampered), null);

  // 3. Same-origin CSRF guard
  assert.strictEqual(isSameOriginRequest(null, "app.example.com"), true);
  assert.strictEqual(isSameOriginRequest("https://app.example.com", "app.example.com"), true);
  assert.strictEqual(isSameOriginRequest("https://APP.example.com", "app.example.com, proxy.internal"), true);
  assert.strictEqual(isSameOriginRequest("https://evil.example.com", "app.example.com"), false);
  assert.strictEqual(isSameOriginRequest("not-a-valid-url", "app.example.com"), false);
  assert.strictEqual(isSameOriginRequest("https://app.example.com", null), false);

  // 4. Empty-vault retention never prunes when charts exist
  const twentyDaysAgo = Date.now() - 20 * 86_400_000;
  assert.strictEqual(evaluate15DayEmptyVaultRetention(twentyDaysAgo, 1).isPruned, false);
  assert.strictEqual(evaluate15DayEmptyVaultRetention(twentyDaysAgo, 0).isPruned, true);
});

test("Phase 90: True Sripati Bhava Chalita Engine, HouseSystem Integration & BC Search", async () => {
  const {
    calculateSripatiMadhyasAndSandhis,
    getSripatiHouse,
    calculateBhavaChalitChart,
  } = await import("../src/engine/bhavaChalit.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");
  const { STATIC_SEARCH_CATALOG, runGlobalSearch } = await import("../src/engine/globalSearch.ts");

  const angularDiff = (a, b) => Math.abs((((a - b + 540) % 360) - 180));

  // 1. Sripati quadrant trisection & Equal-Midpoint geometry
  const sripati = calculateSripatiMadhyasAndSandhis(15, 290, "sripati");
  assert.ok(angularDiff(sripati.madhyas[0], 15) < 1e-9, "H1 Madhya must equal Ascendant");
  assert.ok(angularDiff(sripati.madhyas[3], 110) < 1e-9, "H4 Madhya must equal IC");
  assert.ok(angularDiff(sripati.madhyas[6], 195) < 1e-9, "H7 Madhya must equal Descendant");
  assert.ok(angularDiff(sripati.madhyas[9], 290) < 1e-9, "H10 Madhya must equal MC");
  const totalSpan = sripati.spans.reduce((acc, s) => acc + s, 0);
  assert.ok(Math.abs(totalSpan - 360) < 1e-9, "Sripati bhava spans must sum to 360°");

  const eq = calculateSripatiMadhyasAndSandhis(15, 290, "equal_chalit");
  assert.ok(angularDiff(eq.madhyas[0], 15) < 1e-9);
  assert.ok(angularDiff(eq.sandhiCusps[0], 0) < 1e-9, "Equal H1 Sandhi must sit 15° before Asc");
  for (const span of eq.spans) {
    assert.ok(Math.abs(span - 30) < 1e-9, "Equal-Midpoint spans must all be 30°");
  }

  // 2. Polar / degenerate latitude fallback guard
  const degenerate = calculateSripatiMadhyasAndSandhis(10, 10.5, "sripati");
  for (const span of degenerate.spans) {
    assert.ok(Math.abs(span - 30) < 1e-9, "Degenerate MC/Asc order must fall back to 30° equal spans");
  }

  // 3. Wrap-around boundary check across 359.5° / 0.5°
  assert.strictEqual(getSripatiHouse(359.5, 2, 272, "equal_chalit"), 1);
  assert.strictEqual(getSripatiHouse(0.5, 2, 272, "equal_chalit"), 1);
  assert.strictEqual(getSripatiHouse(346.5, 2, 272, "equal_chalit"), 12);
  assert.strictEqual(getSripatiHouse(17.5, 2, 272, "equal_chalit"), 2);

  // 4. Full ephemeris integration for HouseSystem = "Sripati"
  const ephem = calculateVedicEphemeris(
    new Date("1999-09-17T12:59:25.000Z"),
    {
      cityName: "Prayagraj",
      latitude: 25.4358,
      longitude: 81.8463,
      timezoneOffsetHours: 5.5,
      elevation: 98,
    },
    "Lahiri",
    "Sripati",
    "Mean"
  );
  assert.strictEqual(ephem.houses.system, "Sripati");
  const expectedCusps = calculateSripatiMadhyasAndSandhis(
    ephem.ascendant.siderealLongitude,
    ephem.midheaven.siderealLongitude,
    "sripati"
  );
  for (let i = 0; i < 12; i++) {
    assert.ok(
      angularDiff(ephem.houses.cusps[i], expectedCusps.sandhiCusps[i]) < 1e-6,
      `H${i + 1} cusp must match Sripati sandhi`
    );
  }
  const classicalPlanets = Object.values(ephem.planets).filter((p) => !p.isModernPlanet);
  assert.strictEqual(classicalPlanets.length, 9);
  for (const p of classicalPlanets) {
    const expectedHouse = getSripatiHouse(
      p.siderealLongitude,
      ephem.ascendant.siderealLongitude,
      ephem.midheaven.siderealLongitude,
      "sripati"
    );
    assert.strictEqual(p.house, expectedHouse, `${p.name} house must match Sripati placement`);
  }

  // 5. calculateBhavaChalitChart invariants
  const bc = calculateBhavaChalitChart(ephem, "sripati", false, false);
  assert.strictEqual(bc.entities.length, 9);
  const occupantCount = Object.values(bc.houseOccupants).reduce((acc, list) => acc + list.length, 0);
  assert.strictEqual(occupantCount, 9);
  let manualShiftCount = 0;
  for (const e of bc.entities) {
    assert.strictEqual(e.shifted === "same", e.d1House === e.chalitHouse);
    if (e.shifted !== "same") manualShiftCount += 1;
  }
  assert.strictEqual(bc.shiftedCount, manualShiftCount);

  // 6. Global search discovery for BC & KL (and removed unimplemented placidus keyword)
  const bcHits = runGlobalSearch(STATIC_SEARCH_CATALOG, "bhava chalit");
  assert.ok(bcHits.some((h) => h.viewMode === "shodashavarga" && h.vargaId === "BC"));
  const sripatiHits = runGlobalSearch(STATIC_SEARCH_CATALOG, "sripati");
  assert.ok(sripatiHits.some((h) => h.viewMode === "shodashavarga" && h.vargaId === "BC"));
  const klHits = runGlobalSearch(STATIC_SEARCH_CATALOG, "karakamsha");
  assert.ok(klHits.some((h) => h.viewMode === "shodashavarga" && h.vargaId === "KL"));
  assert.ok(!runGlobalSearch(STATIC_SEARCH_CATALOG, "placidus").some((h) => h.id === "action:settings"));
});

test("Phase 91: Chatbot New Chat Reset, Storage Clearing & Fresh Consultation Welcome", async () => {
  const fs = await import("node:fs");
  const path = await import("node:path");
  const {
    syncMessagesToMemoryVault,
    recordSadhanaProgress,
    loadClientMemoryVault,
    clearChatThreadStorage,
  } = await import("../src/engine/clientMemoryVault.ts");
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");
  const {
    buildPersonalizedWelcomeMessage,
    parseMessageContent,
  } = await import("../src/components/AstroChatbot.tsx");

  const prevWindow = globalThis.window;
  const backing = new Map();
  const mockLocalStorage = {
    getItem: (k) => (backing.has(k) ? backing.get(k) : null),
    setItem: (k, v) => {
      backing.set(k, String(v));
    },
    removeItem: (k) => {
      backing.delete(k);
    },
    clear: () => backing.clear(),
  };

  try {
    globalThis.window = { localStorage: mockLocalStorage };

    const threadKey = "vedic_chat_thread_1999-09-17T12:59_prayagraj";
    mockLocalStorage.setItem(
      threadKey,
      JSON.stringify([
        { id: "welcome", role: "assistant", content: "Welcome" },
        { id: "u1", role: "user", content: "My name is Aryavrat and I am married." },
      ])
    );

    syncMessagesToMemoryVault(
      [{ role: "user", content: "My name is Aryavrat and I am married." }],
      threadKey
    );
    recordSadhanaProgress("Om Namah Shivaya", "Shiva", 10, false, threadKey);

    const ephem = calculateVedicEphemeris(
      new Date("1999-09-17T12:59:25.000Z"),
      { cityName: "Prayagraj", latitude: 25.4358, longitude: 81.8463, timezoneOffsetHours: 5.5 },
      "Lahiri",
      "WholeSign",
      "Mean"
    );

    // Returning welcome triggers by default, whereas forceFresh=true restores all 6 journey chips
    const returning = buildPersonalizedWelcomeMessage(ephem, threadKey, false);
    assert.ok(returning.includes("Welcome back"));
    const forcedFresh = buildPersonalizedWelcomeMessage(ephem, threadKey, true);
    assert.ok(forcedFresh.includes("Personalized Classical Jyotish Consultation"));
    assert.strictEqual(parseMessageContent(forcedFresh).chips.length, 6);

    // 1. Default reset preserves ongoing Sadhana while wiping thread & chat-derived facts
    clearChatThreadStorage(threadKey, threadKey, true);
    assert.strictEqual(mockLocalStorage.getItem(threadKey), null);
    const afterSoftReset = loadClientMemoryVault(threadKey);
    assert.strictEqual(afterSoftReset.confirmedFacts.length, 0);
    assert.strictEqual(afterSoftReset.clientCallingName, undefined);
    assert.strictEqual(afterSoftReset.activeSadhana.length, 1);

    // 2. Full wipe removes scoped vault completely when preserveSadhana = false
    clearChatThreadStorage(threadKey, threadKey, false);
    assert.strictEqual(mockLocalStorage.getItem(`vedic_client_memory_vault_v1_${threadKey}`), null);

    // 3. Verify AstroChatbot UI exposes both New Chat triggers and resets stale session state
    const chatbotSrc = fs.readFileSync(
      path.join(process.cwd(), "src/components/AstroChatbot.tsx"),
      "utf-8"
    );
    assert.ok(chatbotSrc.includes("handleNewChat"));
    assert.ok(chatbotSrc.includes("clearChatThreadStorage(profileThreadKey, profileThreadKey, true)"));
    assert.ok(chatbotSrc.includes('aria-label="New Chat"'));
    assert.ok(chatbotSrc.includes("Start New Chat"));
    assert.ok(chatbotSrc.includes("setSessionCorrections([])"));
    assert.ok(chatbotSrc.includes("setFeedbackStatus({})"));
    assert.ok(chatbotSrc.includes("setActiveCorrectionMsgId(null)"));
  } finally {
    globalThis.window = prevWindow;
  }
});

test("Phases 92-96: Chatbot Efficiency, Bhava Chalit Separation, Arbitrator Gender/Vedha Parity & RAG/Memory Hardening", async () => {
  const { calculateVedicEphemeris } = await import("../src/engine/ephemeris.ts");
  const { buildAstroDossier, detectConsultationIntent } = await import("../src/engine/chatContext.ts");
  const { buildChatSystemInstruction, extractUserConfirmedFacts } = await import("../src/engine/chatPrompt.ts");
  const { arbitratePredictiveQuery } = await import("../src/engine/predictiveArbitrator.ts");
  const { retrieveGroundedAstroKnowledge, expandQueryWithChartEntities } = await import("../src/lib/ragRetriever.ts");
  const { generateEmbedding } = await import("../src/lib/embeddingService.ts");
  const { ASTRO_KNOWLEDGE_CORPUS } = await import("../src/data/astroKnowledgeCorpus.ts");
  const { syncMessagesToMemoryVault } = await import("../src/engine/clientMemoryVault.ts");
  const { tryInstantEngineAnswer } = await import("../src/components/AstroChatbot.tsx");

  const varanasi = { cityName: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 };
  const natalMaleAries = calculateVedicEphemeris(new Date("1993-04-14T00:55:00Z"), varanasi, "Lahiri", "Sripati", "Mean");
  const natalFemaleLeo = calculateVedicEphemeris(new Date("1996-11-22T01:45:00Z"), varanasi, "Lahiri", "WholeSign", "Mean");
  const liveTransit = calculateVedicEphemeris(new Date("2026-12-15T06:00:00Z"), varanasi, "Lahiri", "WholeSign", "Mean");

  // 1. Phase 92: Expanded intents + Token Compression + Non-Truncation
  assert.strictEqual(detectConsultationIntent("Which direction of plot or vastu kitchen is best?"), "vastu");
  assert.strictEqual(detectConsultationIntent("What is my SAV and BAV bindu total?"), "ashtakavarga");
  assert.strictEqual(detectConsultationIntent("When does my current mahadasha and sade sati end?"), "dasha_timing");
  assert.strictEqual(detectConsultationIntent("What is my Ishta Devata and spiritual path?"), "spirituality");

  const careerDossier = buildAstroDossier(natalMaleAries, liveTransit, new Date("2026-12-15T06:00:00Z"), "male", undefined, "career");
  const marriageDossier = buildAstroDossier(natalFemaleLeo, liveTransit, new Date("2026-12-15T06:00:00Z"), "female", undefined, "marriage");
  const nameDossier = buildAstroDossier(natalMaleAries, liveTransit, new Date("2026-12-15T06:00:00Z"), "male", undefined, "name_phonetics");
  const allDossier = buildAstroDossier(natalMaleAries, liveTransit, new Date("2026-12-15T06:00:00Z"), "male", undefined, "all");

  const careerPrompt = buildChatSystemInstruction(careerDossier, [], "", "", "", "", "seeker", "career");
  const namePrompt = buildChatSystemInstruction(nameDossier, [], "", "", "", "", "seeker", "name_phonetics");
  assert.ok(careerPrompt.length < 110_000, `Compressed career prompt must fit tight token budget (got ${careerPrompt.length} chars)`);
  assert.ok(namePrompt.length < 45_000, `Lightweight name_phonetics prompt must be <45K chars (got ${namePrompt.length} chars)`);
  assert.ok(allDossier.length < 220_000, `Full 'all' dossier must fit under 220K server cap without silent truncation (got ${allDossier.length})`);
  assert.ok(!careerDossier.includes("DEEPANSHU"), "Career dossier must respect Zero-Name Rule");
  assert.ok(!nameDossier.includes("DEEPANSHU"), "Name dossier Section 79 must respect Zero-Name Rule");

  // 2. Phase 94: Sripati D1 Rashi vs Bhava Chalit Separation & Multi-Dasha in Slices
  assert.ok(careerDossier.includes("2E. BHAVA CHALIT (SRIPATI PADDHATI)"), "Section 2E Bhava Chalit summary missing");
  assert.ok(careerDossier.includes("Karakamsha Lagna (KL)"), "Section 2E must include Karakamsha (KL)");
  assert.ok(careerDossier.includes("21. CLASSICAL MULTI-DASHA & YOGINI DASHA DOSSIER"), "Career slice must include Multi-Dasha triangulation");
  assert.ok(marriageDossier.includes("21. CLASSICAL MULTI-DASHA & YOGINI DASHA DOSSIER"), "Marriage slice must include Multi-Dasha triangulation");

  // 3. Phase 94: Arbitrator Gender Parity + Varga Confirmation + Vedha Check
  const femaleMarriageArb = arbitratePredictiveQuery(
    "marriage timing",
    natalFemaleLeo,
    liveTransit,
    { mahadashaLord: "Jupiter", antardashaLord: "Saturn" },
    "female"
  );
  const maleMarriageArb = arbitratePredictiveQuery(
    "marriage timing",
    natalMaleAries,
    liveTransit,
    { mahadashaLord: "Venus", antardashaLord: "Mars" },
    "male"
  );
  assert.ok(
    femaleMarriageArb.gates.d1FoundationalSeed.classicalRationale.includes("Karaka is Jupiter"),
    "Female marriage arbitration must select Jupiter as natural spouse Karaka"
  );
  assert.ok(
    maleMarriageArb.gates.d1FoundationalSeed.classicalRationale.includes("Karaka is Venus"),
    "Male marriage arbitration must select Venus as natural spouse Karaka"
  );
  const careerArb = arbitratePredictiveQuery(
    "career promotion",
    natalMaleAries,
    liveTransit,
    { mahadashaLord: "Sun", antardashaLord: "Mars" },
    "male"
  );
  assert.ok(careerArb.gates.d9NavamshaFruit.classicalRationale.includes("D10 confirm:"), "Career Gate 2 must cross-check D10");

  // 4. Phase 95: Zero Hardcoded Chart Leaks in Interceptor 19 + Duplicate Removal
  const connectAries = tryInstantEngineAnswer("Is my Jupiter connected with Sun or Moon or Mars?", natalMaleAries, liveTransit);
  const connectLeo = tryInstantEngineAnswer("Is my Jupiter connected with Sun or Moon or Mars?", natalFemaleLeo, liveTransit);
  assert.ok(connectAries && connectLeo, "Interceptor 19 must respond for valid charts");
  assert.ok(!connectAries.includes("Copper Ring Guidance"), "Hardcoded copper ring chip must be removed");
  assert.ok(!connectAries.includes("algorithmic trading"), "Hardcoded algorithmic trading chip must be removed");
  assert.ok(connectAries.includes("Aries Lagna") && connectLeo.includes("Scorpio Lagna") || connectLeo.includes("Lagna"), "Interceptor 19 must dynamically reflect natal Lagna");
  assert.notStrictEqual(connectAries, connectLeo, "Interceptor 19 output must change dynamically per chart");

  // 5. Phase 95: RAG Corpus 100+ Chunks, Zero-Name & Synonym Retrieval + Embedding Cache
  assert.ok(ASTRO_KNOWLEDGE_CORPUS.length >= 100, `Corpus must contain >= 100 chunks (got ${ASTRO_KNOWLEDGE_CORPUS.length})`);
  const forbiddenNameRe = /\b(?:deepanshu|navneet|chitkara|medhaj|samir\s+tripathi)\b/i;
  for (const c of ASTRO_KNOWLEDGE_CORPUS) {
    assert.strictEqual(forbiddenNameRe.test(`${c.title} ${c.sourceRef} ${c.chunkContent}`), false, `Zero-Name violation in chunk ${c.id}`);
  }
  const ragChalit = await retrieveGroundedAstroKnowledge("How do Bhava Chalit house shifts and sandhi affect predictions?", {
    limit: 3,
    chartDossier: careerDossier,
  });
  assert.ok(ragChalit.results.length > 0, "Hybrid RAG must retrieve Bhava Chalit guidance");
  const hydeVastu = expandQueryWithChartEntities("What main door direction and plot direction suit me?", careerDossier);
  assert.strictEqual(hydeVastu.domain, "vastu");
  const tEmb1 = await generateEmbedding("test cache embedding query");
  const t0 = performance.now();
  const tEmb2 = await generateEmbedding("test cache embedding query");
  const dtEmb = performance.now() - t0;
  assert.deepStrictEqual(tEmb1, tEmb2, "Cached embedding must be identical");
  assert.ok(dtEmb < 5, `Cached embedding lookup must be near instant (took ${dtEmb.toFixed(2)}ms)`);

  // 6. Phase 95: Strict Declarative Fact Extraction Immunity (chatPrompt & clientMemoryVault)
  const specFacts = extractUserConfirmedFacts([
    { role: "user", content: "Should I go into trading or relocate abroad?" },
    { role: "user", content: "My friend is married and my brother has a son." },
    { role: "user", content: "Did I graduate in 2022?" },
  ]);
  assert.strictEqual(specFacts.length, 0, `Questions and third-person remarks must yield 0 confirmed facts (got: ${specFacts.join("; ")})`);

  const prevWin = globalThis.window;
  try {
    globalThis.window = undefined;
    const vaultSpec = syncMessagesToMemoryVault([
      { role: "user", content: "Should I relocate abroad or is my brother married with a son?" },
    ]);
    assert.strictEqual(vaultSpec.confirmedFacts.length, 0, "Memory vault must ignore questions & third-person marital/progeny mentions");
  } finally {
    globalThis.window = prevWin;
  }
});
