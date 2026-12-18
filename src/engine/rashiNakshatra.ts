import { RASHIS, NAKSHATRAS } from "./constants";
import type { RashiInfo, NakshatraInfo, HouseSystem } from "./types";
import { getSripatiHouse } from "./bhavaChalit";

export function getRashi(longitude: number): RashiInfo {
  const normLon = ((longitude % 360) + 360) % 360;
  const index = Math.min(11, Math.floor(normLon / 30));
  const degreesInSign = normLon % 30;
  const rashi = RASHIS[index] || RASHIS[0];
  return { ...rashi, degreesInSign };
}

export function getNakshatra(longitude: number): NakshatraInfo {
  const normLon = ((longitude % 360) + 360) % 360;
  const nakStep = 360 / 27;
  const padaStep = nakStep / 4;
  const index = Math.min(26, Math.floor(normLon / nakStep));
  const degreesInNakshatra = Math.max(0, normLon - index * nakStep);
  const pada = Math.min(4, Math.floor((degreesInNakshatra * 4) / nakStep) + 1);
  const padaDegrees = degreesInNakshatra % padaStep;
  const nakshatra = NAKSHATRAS[index] || NAKSHATRAS[0];
  return { ...nakshatra, pada, degreesInNakshatra, padaDegrees };
}

export function getHouse(
  longitude: number,
  ascendantLongitude: number,
  system: HouseSystem = "WholeSign",
  mcLongitude?: number
): number {
  const normLon = ((longitude % 360) + 360) % 360;
  const normAsc = ((ascendantLongitude % 360) + 360) % 360;
  if (system === "WholeSign") {
    const planetRashi = Math.min(11, Math.floor(normLon / 30));
    const ascRashi = Math.min(11, Math.floor(normAsc / 30));
    return ((planetRashi - ascRashi + 12) % 12) + 1;
  } else if (system === "Sripati" && typeof mcLongitude === "number" && Number.isFinite(mcLongitude)) {
    return getSripatiHouse(normLon, normAsc, mcLongitude, "sripati");
  } else {
    const diff = (normLon - normAsc + 360) % 360;
    return Math.min(12, Math.floor(diff / 30) + 1);
  }
}

export function formatDMS(deg: number): string {
  if (!Number.isFinite(deg)) return `0° 00' 00"`;
  const signPrefix = deg < 0 ? "-" : "";
  const absDeg = Math.abs(deg);
  // Floor after a 1e-7" IEEE-754 float guard so near-cusp angles (< 30° or < 360°)
  // render as 29° 59' 59" / 359° 59' 59" instead of overflowing to 30° 00' 00" / 360° 00' 00".
  const totalSeconds = Math.floor(absDeg * 3600 + 1e-7);
  const degrees = Math.floor(totalSeconds / 3600);
  const remSeconds = totalSeconds % 3600;
  const minutes = Math.floor(remSeconds / 60);
  const seconds = remSeconds % 60;
  return `${signPrefix}${degrees}° ${minutes.toString().padStart(2, "0")}' ${seconds.toString().padStart(2, "0")}"`;
}
