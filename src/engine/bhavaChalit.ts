import { RASHIS } from "./constants";
import type { EphemerisResult, RashiInfo } from "./types";

export type BhavaChalitMethod = "sripati" | "equal_chalit";

export interface BhavaCuspEntry {
  house: number; // 1..12
  sandhiStart: number; // [0, 360) sidereal
  madhya: number; // [0, 360) sidereal
  sandhiEnd: number; // [0, 360) sidereal
  spanDegrees: number;
  madhyaRashi: RashiInfo;
  madhyaDegInSign: number;
}

export interface BhavaChalitEntity {
  id: string;
  name: string;
  symbol: string;
  isUpagraha?: boolean;
  isRetro?: boolean;
  siderealLongitude: number;
  degInSign: number;
  rashiIndex: number;
  rashi: RashiInfo;
  d1House: number; // WholeSign house (1..12)
  chalitHouse: number; // Bhava Chalita house (1..12)
  shifted: "back" | "forward" | "same";
  distanceFromMadhyaDeg: number; // signed [-180, 180)
}

export interface BhavaChalitResult {
  method: BhavaChalitMethod;
  ascendantLongitude: number;
  midheavenLongitude: number;
  houses: BhavaCuspEntry[];
  sandhiCusps: number[]; // length 12, start cusp of H1..H12
  madhyas: number[]; // length 12, peak midpoint of H1..H12
  entities: BhavaChalitEntity[];
  houseOccupants: Record<number, BhavaChalitEntity[]>;
  shiftedCount: number; // classical non-upagraha planets that shifted house vs D1 WholeSign
}

function norm360(deg: number): number {
  const m = deg % 360;
  return m < 0 ? m + 360 : m;
}

function forwardArc(startDeg: number, endDeg: number): number {
  return norm360(endDeg - startDeg);
}

function signedDelta(fromDeg: number, toDeg: number): number {
  return ((toDeg - fromDeg + 540) % 360) - 180;
}

function getRashiSafe(lon: number): RashiInfo {
  const n = norm360(lon);
  const idx = Math.floor(n / 30) % 12;
  return { ...RASHIS[idx], degreesInSign: n % 30 };
}

/**
 * Pure Sripati Paddhati (Porphyry) / Equal-Midpoint house cusp calculator.
 * Zero circular imports so both `rashiNakshatra.ts` and `ephemeris.ts` can call it directly.
 */
export function calculateSripatiMadhyasAndSandhis(
  ascLon: number,
  mcLon: number,
  method: BhavaChalitMethod = "sripati"
): { madhyas: number[]; sandhiCusps: number[]; spans: number[] } {
  const L1 = norm360(ascLon);
  const L7 = norm360(L1 + 180);

  let madhyas: number[];

  if (method === "equal_chalit") {
    madhyas = Array.from({ length: 12 }, (_, i) => norm360(L1 + i * 30));
  } else {
    const L10 = norm360(mcLon);
    const L4 = norm360(L10 + 180);

    const q1 = forwardArc(L1, L4);
    const q2 = forwardArc(L4, L7);
    const q3 = forwardArc(L7, L10);
    const q4 = forwardArc(L10, L1);

    // Guard polar/degenerate latitudes where MC/IC quadrant order collapses
    const isValid =
      Number.isFinite(q1) &&
      Number.isFinite(q2) &&
      Number.isFinite(q3) &&
      Number.isFinite(q4) &&
      q1 > 1 &&
      q1 < 179 &&
      q2 > 1 &&
      q2 < 179 &&
      q3 > 1 &&
      q3 < 179 &&
      q4 > 1 &&
      q4 < 179;

    if (!isValid) {
      madhyas = Array.from({ length: 12 }, (_, i) => norm360(L1 + i * 30));
    } else {
      madhyas = [
        L1,
        norm360(L1 + q1 / 3),
        norm360(L1 + (2 * q1) / 3),
        L4,
        norm360(L4 + q2 / 3),
        norm360(L4 + (2 * q2) / 3),
        L7,
        norm360(L7 + q3 / 3),
        norm360(L7 + (2 * q3) / 3),
        L10,
        norm360(L10 + q4 / 3),
        norm360(L10 + (2 * q4) / 3),
      ];
    }
  }

  // Bhava Sandhi S_i sits strictly halfway between Madhya_{i-1} and Madhya_i
  const sandhiCusps: number[] = Array.from({ length: 12 }, (_, i) => {
    const prev = madhyas[(i + 11) % 12];
    const curr = madhyas[i];
    return norm360(prev + forwardArc(prev, curr) / 2);
  });

  const spans: number[] = Array.from({ length: 12 }, (_, i) => {
    const start = sandhiCusps[i];
    const end = sandhiCusps[(i + 1) % 12];
    return forwardArc(start, end);
  });

  return { madhyas, sandhiCusps, spans };
}

/**
 * Returns the 1-indexed Sripati (Bhava Chalita) house containing `longitude`.
 */
export function getSripatiHouse(
  longitude: number,
  ascLon: number,
  mcLon: number,
  method: BhavaChalitMethod = "sripati"
): number {
  const { sandhiCusps, spans } = calculateSripatiMadhyasAndSandhis(ascLon, mcLon, method);
  const lon = norm360(longitude);
  for (let i = 0; i < 12; i++) {
    if (forwardArc(sandhiCusps[i], lon) < spans[i]) {
      return i + 1;
    }
  }
  return 1;
}

function classifyHouseShift(d1House: number, chalitHouse: number): "back" | "forward" | "same" {
  if (d1House === chalitHouse) return "same";
  const forwardSteps = (chalitHouse - d1House + 12) % 12;
  return forwardSteps <= 6 ? "forward" : "back";
}

/**
 * Computes full Bhava Chalita chart telemetry from an active EphemerisResult.
 */
export function calculateBhavaChalitChart(
  ephemeris: EphemerisResult,
  method: BhavaChalitMethod = "sripati",
  showUpagrahas: boolean = false,
  showModernPlanets: boolean = false
): BhavaChalitResult {
  const ascLon = norm360(ephemeris.ascendant.siderealLongitude);
  const mcLon = norm360(ephemeris.midheaven?.siderealLongitude ?? ascLon - 90);
  const ascSignIdx = Math.floor(ascLon / 30) % 12;

  const { madhyas, sandhiCusps, spans } = calculateSripatiMadhyasAndSandhis(ascLon, mcLon, method);

  const houses: BhavaCuspEntry[] = Array.from({ length: 12 }, (_, i) => ({
    house: i + 1,
    sandhiStart: sandhiCusps[i],
    madhya: madhyas[i],
    sandhiEnd: sandhiCusps[(i + 1) % 12],
    spanDegrees: spans[i],
    madhyaRashi: getRashiSafe(madhyas[i]),
    madhyaDegInSign: norm360(madhyas[i]) % 30,
  }));

  const findHouse = (lon: number): number => {
    const n = norm360(lon);
    for (let i = 0; i < 12; i++) {
      if (forwardArc(sandhiCusps[i], n) < spans[i]) return i + 1;
    }
    return 1;
  };

  const entities: BhavaChalitEntity[] = [];
  const houseOccupants: Record<number, BhavaChalitEntity[]> = {};
  for (let h = 1; h <= 12; h++) houseOccupants[h] = [];

  let shiftedCount = 0;

  Object.values(ephemeris.planets).forEach((p) => {
    if (!showModernPlanets && p.isModernPlanet) return;
    const lon = norm360(p.siderealLongitude);
    const rIdx = Math.floor(lon / 30) % 12;
    const d1House = ((rIdx - ascSignIdx + 12) % 12) + 1;
    const chalitHouse = findHouse(lon);
    const shifted = classifyHouseShift(d1House, chalitHouse);
    if (shifted !== "same" && !p.isModernPlanet) shiftedCount += 1;

    const entry: BhavaChalitEntity = {
      id: p.id,
      name: p.name,
      symbol: p.symbol,
      isRetro: p.isRetrograde,
      siderealLongitude: lon,
      degInSign: lon % 30,
      rashiIndex: rIdx,
      rashi: getRashiSafe(lon),
      d1House,
      chalitHouse,
      shifted,
      distanceFromMadhyaDeg: signedDelta(madhyas[chalitHouse - 1], lon),
    };
    entities.push(entry);
    houseOccupants[chalitHouse].push(entry);
  });

  if (showUpagrahas) {
    Object.values(ephemeris.upagrahas).forEach((u) => {
      const lon = norm360(u.siderealLongitude);
      const rIdx = Math.floor(lon / 30) % 12;
      const d1House = ((rIdx - ascSignIdx + 12) % 12) + 1;
      const chalitHouse = findHouse(lon);
      const shifted = classifyHouseShift(d1House, chalitHouse);

      const entry: BhavaChalitEntity = {
        id: u.id,
        name: u.name,
        symbol: "✦",
        isUpagraha: true,
        siderealLongitude: lon,
        degInSign: lon % 30,
        rashiIndex: rIdx,
        rashi: getRashiSafe(lon),
        d1House,
        chalitHouse,
        shifted,
        distanceFromMadhyaDeg: signedDelta(madhyas[chalitHouse - 1], lon),
      };
      entities.push(entry);
      houseOccupants[chalitHouse].push(entry);
    });
  }

  return {
    method,
    ascendantLongitude: ascLon,
    midheavenLongitude: mcLon,
    houses,
    sandhiCusps,
    madhyas,
    entities,
    houseOccupants,
    shiftedCount,
  };
}
