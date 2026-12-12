import * as Astronomy from "astronomy-engine";
import type { AyanamshaType, GeoLocation, SpecialPoint } from "./types";
import { getRashi, getNakshatra, getHouse } from "./rashiNakshatra";
import { calculateTropicalAngles } from "./ascendant";
import { getApparentAyanamsha, toSiderealLongitude } from "./ayanamsha";
import { resolveTimezoneOffset } from "./timeUtils";

const RISE_SET_CACHE_MAX = 512;
const riseSetCache = new Map<
  string,
  { sunriseMs: number; sunsetMs: number; nextSunriseMs: number }
>();

export function resolveLocalSolarDayBounds(
  date: Date,
  location: GeoLocation,
  stepBackBeforeSunrise: boolean = true
): { sunriseMs: number; sunsetMs: number; nextSunriseMs: number; sunriseDayOfWeek: number } {
  const tzOffset = resolveTimezoneOffset(location);
  const lat = Number.isFinite(location.latitude) ? location.latitude : 0;
  const lon = Number.isFinite(location.longitude) ? location.longitude : 0;
  const elev = Number.isFinite(location.elevation) ? (location.elevation as number) : 0;

  const computeForMidnight = (midnightUtcMs: number) => {
    const key = `${lat.toFixed(4)}_${lon.toFixed(4)}_${elev}_${midnightUtcMs}`;
    const cached = riseSetCache.get(key);
    if (cached) return cached;

    const observer = new Astronomy.Observer(lat, lon, elev);
    const startSearch = new Date(midnightUtcMs);
    const sunriseEvt = Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, +1, startSearch, 1);
    const sunriseMs = sunriseEvt
      ? sunriseEvt.date.getTime()
      : midnightUtcMs + 6 * 3600 * 1000;

    const sunsetEvt = Astronomy.SearchRiseSet(
      Astronomy.Body.Sun,
      observer,
      -1,
      new Date(sunriseMs + 60_000),
      1
    );
    const rawSunsetMs = sunsetEvt
      ? sunsetEvt.date.getTime()
      : sunriseMs + 12 * 3600 * 1000;
    const sunsetMs =
      rawSunsetMs > sunriseMs ? rawSunsetMs : sunriseMs + 12 * 3600 * 1000;

    const nextSunriseEvt = Astronomy.SearchRiseSet(
      Astronomy.Body.Sun,
      observer,
      +1,
      new Date(sunsetMs + 60_000),
      1
    );
    const rawNextSunriseMs = nextSunriseEvt
      ? nextSunriseEvt.date.getTime()
      : sunriseMs + 24 * 3600 * 1000;
    const nextSunriseMs =
      rawNextSunriseMs > sunsetMs ? rawNextSunriseMs : sunsetMs + 12 * 3600 * 1000;

    const bounds = { sunriseMs, sunsetMs, nextSunriseMs };
    if (riseSetCache.size >= RISE_SET_CACHE_MAX) {
      const oldest = riseSetCache.keys().next().value;
      if (typeof oldest === "string") riseSetCache.delete(oldest);
    }
    riseSetCache.set(key, bounds);
    return bounds;
  };

  const localShifted = new Date(date.getTime() + tzOffset * 3600 * 1000);
  const localMidnightUtcMs =
    Date.UTC(
      localShifted.getUTCFullYear(),
      localShifted.getUTCMonth(),
      localShifted.getUTCDate(),
      0,
      0,
      0,
      0
    ) -
    tzOffset * 3600 * 1000;

  let bounds = computeForMidnight(localMidnightUtcMs);
  if (stepBackBeforeSunrise && date.getTime() < bounds.sunriseMs) {
    bounds = computeForMidnight(localMidnightUtcMs - 24 * 3600 * 1000);
  }

  const sunriseDayOfWeek = new Date(bounds.sunriseMs + tzOffset * 3600 * 1000).getUTCDay();
  return { ...bounds, sunriseDayOfWeek };
}

export function calculateUpagrahas(
  date: Date,
  location: GeoLocation,
  julianDay: number,
  sunSiderealLon: number,
  ascendantSiderealLon: number,
  ayanamsha: number,
  ayanamshaType?: AyanamshaType
): Record<string, SpecialPoint> {
  const upagrahas: Record<string, SpecialPoint> = {};

  const dhumaLon = (sunSiderealLon + 133 + 20 / 60) % 360;
  const vyatipataLon = (360 - dhumaLon + 360) % 360;
  const pariveshaLon = (vyatipataLon + 180) % 360;
  const indrachapaLon = (360 - pariveshaLon + 360) % 360;
  const upaketuLon = (indrachapaLon + 16 + 40 / 60) % 360;

  const solarDefs = [
    { id: "Dhuma", name: "Dhuma", sanskritName: "Dhuma (धूम)", lon: dhumaLon, desc: "Solar Upagraha of smoke and transformation (Sun + 133°20')" },
    { id: "Vyatipata", name: "Vyatipata", sanskritName: "Vyatipata (व्यतीपात)", lon: vyatipataLon, desc: "Solar Upagraha of fierce energy (360° - Dhuma)" },
    { id: "Parivesha", name: "Parivesha", sanskritName: "Parivesha (परिवेश)", lon: pariveshaLon, desc: "Solar Upagraha of halo / encirclement (Vyatipata + 180°)" },
    { id: "Indrachapa", name: "Indrachapa", sanskritName: "Indrachapa / Kodanda (इन्द्रचाप)", lon: indrachapaLon, desc: "Rainbow / Bow Upagraha of focus (360° - Parivesha)" },
    { id: "Upaketu", name: "Upaketu", sanskritName: "Upaketu / Sikhi (उपकेतु)", lon: upaketuLon, desc: "Sub-cometary node of spiritual dissolution (Indrachapa + 16°40')" },
  ];

  for (const def of solarDefs) {
    upagrahas[def.id] = {
      id: def.id,
      name: def.name,
      sanskritName: def.sanskritName,
      siderealLongitude: def.lon,
      rashi: getRashi(def.lon),
      nakshatra: getNakshatra(def.lon),
      house: getHouse(def.lon, ascendantSiderealLon),
      description: def.desc,
      category: "SolarUpagraha",
    };
  }

  const { sunriseMs, sunsetMs, nextSunriseMs, sunriseDayOfWeek } = resolveLocalSolarDayBounds(
    date,
    location,
    true
  );

  const currentMs = date.getTime();
  const isDaytime = currentMs >= sunriseMs && currentMs < sunsetMs;
  const segmentStartMs = isDaytime ? sunriseMs : sunsetMs;
  const segmentDurationMs = isDaytime
    ? (sunsetMs - sunriseMs) / 8
    : (nextSunriseMs - sunsetMs) / 8;

  const weekday = sunriseDayOfWeek;
  const PLANET_ORDER = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"];

  function getSegmentIndex(targetPlanet: string, isDay: boolean, dayOfWeek: number): number {
    let order: string[];
    if (isDay) {
      order = Array.from({ length: 7 }, (_, i) => PLANET_ORDER[(dayOfWeek + i) % 7]);
    } else {
      order = Array.from({ length: 7 }, (_, i) => PLANET_ORDER[(dayOfWeek + 4 + i) % 7]);
    }
    const idx = order.indexOf(targetPlanet);
    return idx >= 0 ? idx : 0;
  }

  function getUpagrahaLongitude(
    targetPlanet: string,
    isDay: boolean,
    dayOfWeek: number,
    segmentFraction: number = 0
  ): number {
    const segIdx = getSegmentIndex(targetPlanet, isDay, dayOfWeek);
    const targetMs = segmentStartMs + (segIdx + segmentFraction) * segmentDurationMs;
    const targetAstroTime = Astronomy.MakeTime(new Date(targetMs));
    const targetAngles = calculateTropicalAngles(targetAstroTime, location.latitude, location.longitude);
    const targetAyanamsha = ayanamshaType
      ? getApparentAyanamsha(targetAstroTime, ayanamshaType)
      : ayanamsha;
    return toSiderealLongitude(targetAngles.ascendant, targetAyanamsha);
  }

  // Classical distinction: Gulika marks the rising degree at start of Saturn's 1/8th part;
  // Mandi marks the midpoint rising degree of Saturn's 1/8th part.
  const gulikaLon = getUpagrahaLongitude("Saturn", isDaytime, weekday, 0);
  const mandiLon = getUpagrahaLongitude("Saturn", isDaytime, weekday, 0.5);
  const kalaLon = getUpagrahaLongitude("Sun", isDaytime, weekday);
  const mrityuLon = getUpagrahaLongitude("Mars", isDaytime, weekday);
  const ardhaPraharaLon = getUpagrahaLongitude("Mercury", isDaytime, weekday);
  const yamaghantakaLon = getUpagrahaLongitude("Jupiter", isDaytime, weekday);

  const diurnalDefs = [
    { id: "Gulika", name: "Gulika", sanskritName: "Gulika (गुलिक)", lon: gulikaLon, desc: "Son of Saturn; highly influential Upagraha of destiny and debts" },
    { id: "Mandi", name: "Mandi", sanskritName: "Mandi (मांदि)", lon: mandiLon, desc: "Crucial shadow point associated with Saturn's deepest karmic tests" },
    { id: "Kala", name: "Kala", sanskritName: "Kala (काल)", lon: kalaLon, desc: "Sub-planet ruled by the Sun representing vitality and temporal power" },
    { id: "Mrityu", name: "Mrityu", sanskritName: "Mrityu (मृत्यु)", lon: mrityuLon, desc: "Sub-planet ruled by Mars representing obstacles, courage, and vitality" },
    { id: "ArdhaPrahara", name: "Ardha-Prahara", sanskritName: "Ardha-Prahara (अर्धप्रहर)", lon: ardhaPraharaLon, desc: "Sub-planet ruled by Mercury representing intelligence and intellect" },
    { id: "Yamaghantaka", name: "Yamaghantaka", sanskritName: "Yamaghantaka (यमघण्टक)", lon: yamaghantakaLon, desc: "Sub-planet ruled by Jupiter, conferring auspicious grace and protection" },
  ];

  for (const def of diurnalDefs) {
    upagrahas[def.id] = {
      id: def.id,
      name: def.name,
      sanskritName: def.sanskritName,
      siderealLongitude: def.lon,
      rashi: getRashi(def.lon),
      nakshatra: getNakshatra(def.lon),
      house: getHouse(def.lon, ascendantSiderealLon),
      description: def.desc,
      category: "DiurnalUpagraha",
    };
  }

  return upagrahas;
}
