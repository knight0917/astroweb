import * as Astronomy from "astronomy-engine";
import type {
  AyanamshaType,
  CelestialBodyPosition,
  EphemerisResult,
  GeoLocation,
  HouseSystem,
  NodeType,
} from "./types";
import { getApparentAyanamsha, toSiderealLongitude } from "./ayanamsha";
import { getRashi, getNakshatra, getHouse } from "./rashiNakshatra";
import { calculateAscendantAndAngles, getEclipticObliquityDegrees } from "./ascendant";
import { calculateSripatiMadhyasAndSandhis } from "./bhavaChalit";
import { PLANET_METADATA, TITHI_NAMES, YOGA_NAMES, KARANA_NAMES } from "./constants";
import { calculateUpagrahas, resolveLocalSolarDayBounds } from "./upagrahas";
import { resolveTimezoneOffset } from "./timeUtils";
import { calculateTithiEndTime, calculateNakshatraEndTime } from "./tithiCalendar";

const ASTRONOMY_BODIES: Record<string, Astronomy.Body> = {
  Sun: Astronomy.Body.Sun,
  Moon: Astronomy.Body.Moon,
  Mercury: Astronomy.Body.Mercury,
  Venus: Astronomy.Body.Venus,
  Mars: Astronomy.Body.Mars,
  Jupiter: Astronomy.Body.Jupiter,
  Saturn: Astronomy.Body.Saturn,
  Uranus: Astronomy.Body.Uranus,
  Neptune: Astronomy.Body.Neptune,
  Pluto: Astronomy.Body.Pluto,
};

const MEAN_NODE_SPEED_DEG_PER_DAY = -1934.1361849 / 36525.0;

function getMeanLunarNodeTropical(daysSinceJ2000: number): number {
  const days = daysSinceJ2000 > 1000000 ? daysSinceJ2000 - 2451545.0 : daysSinceJ2000;
  const T = days / 36525.0;
  const node = 125.044555 - 1934.1361849 * T + 0.0020762 * T * T + (T * T * T) / 467410.0;
  return ((node % 360) + 360) % 360;
}

/**
 * Computes the exact osculating True Lunar North Node (Rahu) in True Ecliptic of Date
 * from the Moon's geocentric state vector h = r x v.
 */
function getTrueLunarNodeTropical(astroTime: Astronomy.AstroTime): number {
  const state = Astronomy.GeoMoonState(astroTime);
  const hx = state.y * state.vz - state.z * state.vy;
  const hy = state.z * state.vx - state.x * state.vz;
  const hz = state.x * state.vy - state.y * state.vx;
  const hVec = new Astronomy.Vector(hx, hy, hz, astroTime);
  const ecl = Astronomy.Ecliptic(hVec);
  return ((ecl.elon + 90) % 360 + 360) % 360;
}

function eclipticLonToHorizon(
  tropicalLonDeg: number,
  astroTime: Astronomy.AstroTime,
  observer: Astronomy.Observer
): { altitude: number; azimuth: number } {
  const lonRad = (tropicalLonDeg * Math.PI) / 180;
  const epsRad = (getEclipticObliquityDegrees(astroTime) * Math.PI) / 180;
  const decRad = Math.asin(Math.sin(lonRad) * Math.sin(epsRad));
  const raRad = Math.atan2(Math.sin(lonRad) * Math.cos(epsRad), Math.cos(lonRad));
  const raHours = ((((raRad * 180) / Math.PI) % 360 + 360) % 360) / 15;
  const decDeg = (decRad * 180) / Math.PI;
  const hor = Astronomy.Horizon(astroTime, observer, raHours, decDeg, "normal");
  return { altitude: hor.altitude, azimuth: hor.azimuth };
}

const EPHEMERIS_CACHE_MAX = 500;
const ephemerisCache = new Map<string, EphemerisResult>();

export function calculateVedicEphemeris(
  date: Date,
  location: GeoLocation,
  ayanamshaType: AyanamshaType = "Lahiri",
  houseSystem: HouseSystem = "WholeSign",
  nodeType: NodeType = "Mean"
): EphemerisResult {
  const safeTzOffset = resolveTimezoneOffset(location);
  const cacheKey = `${date.getTime()}_${(location.latitude || 0).toFixed(4)}_${(location.longitude || 0).toFixed(4)}_${location.elevation || 0}_${safeTzOffset}_${ayanamshaType}_${houseSystem}_${nodeType}`;
  if (ephemerisCache.has(cacheKey)) {
    return ephemerisCache.get(cacheKey)!;
  }

  const astroTime = Astronomy.MakeTime(date);
  const jd = astroTime.ut;
  const ayanamsha = getApparentAyanamsha(astroTime, ayanamshaType);

  const observer = new Astronomy.Observer(
    location.latitude,
    location.longitude,
    location.elevation || 0
  );

  const angles = calculateAscendantAndAngles(astroTime, location.latitude, location.longitude, ayanamsha);
  const ascLon = angles.ascendant.siderealLongitude;
  const mcLon = angles.midheaven.siderealLongitude;
  const planets: Record<string, CelestialBodyPosition> = {};
  const halfStepMs = 1800 * 1000;
  const prevHalfHourTime = Astronomy.MakeTime(new Date(date.getTime() - halfStepMs));
  const nextHalfHourTime = Astronomy.MakeTime(new Date(date.getTime() + halfStepMs));

  for (const [name, body] of Object.entries(ASTRONOMY_BODIES)) {
    const geoVec = Astronomy.GeoVector(body, astroTime, true);
    const ecliptic = Astronomy.Ecliptic(geoVec);
    const tropicalLon = ecliptic.elon;
    const siderealLon = toSiderealLongitude(tropicalLon, ayanamsha);

    const prevEcliptic = Astronomy.Ecliptic(Astronomy.GeoVector(body, prevHalfHourTime, true));
    const nextEcliptic = Astronomy.Ecliptic(Astronomy.GeoVector(body, nextHalfHourTime, true));
    const speedDegPerDay = (((nextEcliptic.elon - prevEcliptic.elon + 540) % 360) - 180) * 24;
    const isRetrograde = speedDegPerDay < 0;

    const eq = Astronomy.Equator(body, astroTime, observer, true, true);
    const hor = Astronomy.Horizon(astroTime, observer, eq.ra, eq.dec, "normal");

    const meta = PLANET_METADATA[name] || {
      sanskritName: name,
      symbol: "✦",
      color: "#FFFFFF",
      isModern: false,
    };

    planets[name] = {
      id: name,
      name,
      sanskritName: meta.sanskritName,
      symbol: meta.symbol,
      color: meta.color,
      tropicalLongitude: tropicalLon,
      siderealLongitude: siderealLon,
      speed: speedDegPerDay,
      isRetrograde,
      latitude: ecliptic.elat,
      distanceAU: Math.sqrt(geoVec.x * geoVec.x + geoVec.y * geoVec.y + geoVec.z * geoVec.z),
      altitude: hor.altitude,
      azimuth: hor.azimuth,
      rashi: getRashi(siderealLon),
      nakshatra: getNakshatra(siderealLon),
      house: getHouse(siderealLon, ascLon, houseSystem, mcLon),
      isModernPlanet: meta.isModern,
    };
  }

  const rahuTropical = nodeType === "True" ? getTrueLunarNodeTropical(astroTime) : getMeanLunarNodeTropical(jd);
  const ketuTropical = (rahuTropical + 180) % 360;
  const rahuSidereal = toSiderealLongitude(rahuTropical, ayanamsha);
  const ketuSidereal = (rahuSidereal + 180) % 360;
  const rahuHor = eclipticLonToHorizon(rahuTropical, astroTime, observer);
  const ketuHor = eclipticLonToHorizon(ketuTropical, astroTime, observer);

  let nodeSpeedDegPerDay = MEAN_NODE_SPEED_DEG_PER_DAY;
  if (nodeType === "True") {
    const prevNodeLon = getTrueLunarNodeTropical(prevHalfHourTime);
    const nextNodeLon = getTrueLunarNodeTropical(nextHalfHourTime);
    nodeSpeedDegPerDay = (((nextNodeLon - prevNodeLon + 540) % 360) - 180) * 24;
  }
  const nodeIsRetrograde = nodeSpeedDegPerDay < 0;

  planets["Rahu"] = {
    id: "Rahu",
    name: "Rahu",
    sanskritName: "Rahu (North Node)",
    symbol: "☊",
    color: "#78909C",
    tropicalLongitude: rahuTropical,
    siderealLongitude: rahuSidereal,
    speed: nodeSpeedDegPerDay,
    isRetrograde: nodeIsRetrograde,
    latitude: 0,
    distanceAU: 0.00257,
    altitude: rahuHor.altitude,
    azimuth: rahuHor.azimuth,
    rashi: getRashi(rahuSidereal),
    nakshatra: getNakshatra(rahuSidereal),
    house: getHouse(rahuSidereal, ascLon, houseSystem, mcLon),
  };

  planets["Ketu"] = {
    id: "Ketu",
    name: "Ketu",
    sanskritName: "Ketu (South Node)",
    symbol: "☋",
    color: "#8D6E63",
    tropicalLongitude: ketuTropical,
    siderealLongitude: ketuSidereal,
    speed: nodeSpeedDegPerDay,
    isRetrograde: nodeIsRetrograde,
    latitude: 0,
    distanceAU: 0.00257,
    altitude: ketuHor.altitude,
    azimuth: ketuHor.azimuth,
    rashi: getRashi(ketuSidereal),
    nakshatra: getNakshatra(ketuSidereal),
    house: getHouse(ketuSidereal, ascLon, houseSystem, mcLon),
  };

  const sunSidereal = planets["Sun"].siderealLongitude;
  const upagrahas = calculateUpagrahas(date, location, jd, sunSidereal, ascLon, ayanamsha, ayanamshaType);

  const cusps: number[] =
    houseSystem === "Sripati"
      ? calculateSripatiMadhyasAndSandhis(ascLon, mcLon, "sripati").sandhiCusps
      : [];
  if (cusps.length === 0) {
    for (let h = 0; h < 12; h++) {
      if (houseSystem === "WholeSign") {
        const ascSignStart = Math.floor(ascLon / 30) * 30;
        cusps.push((ascSignStart + h * 30) % 360);
      } else {
        cusps.push((ascLon + h * 30) % 360);
      }
    }
  }

  const sunLon = planets["Sun"].siderealLongitude;
  const moonLon = planets["Moon"].siderealLongitude;
  const moonSunDiff = ((moonLon - sunLon + 360) % 360);
  const tithiIndex = Math.floor(moonSunDiff / 12);
  const paksha = tithiIndex < 15 ? "Shukla" : "Krishna";
  const tithiProgress = (moonSunDiff % 12) / 12 * 100;
  const tithiName = TITHI_NAMES[tithiIndex % 15] || "Pratipada";

  const { sunriseDayOfWeek } = resolveLocalSolarDayBounds(date, location, true);
  const dayIndex = sunriseDayOfWeek;
  const VARA_DATA = [
    { name: "Ravivara", sanskritName: "Ravivara", lord: "Sun" },
    { name: "Somavara", sanskritName: "Somavara", lord: "Moon" },
    { name: "Mangalavara", sanskritName: "Mangalavara", lord: "Mars" },
    { name: "Budhavara", sanskritName: "Budhavara", lord: "Mercury" },
    { name: "Guruvara", sanskritName: "Guruvara", lord: "Jupiter" },
    { name: "Shukravara", sanskritName: "Shukravara", lord: "Venus" },
    { name: "Shanivara", sanskritName: "Shanivara", lord: "Saturn" },
  ];
  const vara = VARA_DATA[dayIndex];

  const yogaSum = (sunLon + moonLon) % 360;
  const yogaIndex = Math.floor(yogaSum / (360 / 27));
  const yogaName = YOGA_NAMES[yogaIndex] || YOGA_NAMES[0];

  const karanaRaw = Math.floor(moonSunDiff / 6);
  let karanaName = "";
  if (karanaRaw === 0) karanaName = "Kintughna";
  else if (karanaRaw >= 57) {
    const fixedKaranas = ["Shakuni", "Chatushpada", "Naga", "Kintughna"];
    karanaName = fixedKaranas[karanaRaw - 57] || "Vishti";
  } else {
    karanaName = KARANA_NAMES[(karanaRaw - 1) % 7];
  }

  // 12 Vedic Lunar Months (Masa)
  const VEDIC_MASAS = [
    { name: "Chaitra", sanskritName: "चैत्र मास", solarMasa: "Meena-Mesha Sankranti" },
    { name: "Vaishakha", sanskritName: "वैशाख मास", solarMasa: "Mesha Sankranti" },
    { name: "Jyeshtha", sanskritName: "ज्येष्ठ मास", solarMasa: "Vrishabha Sankranti" },
    { name: "Ashadha", sanskritName: "आषाढ़ मास", solarMasa: "Mithuna Sankranti" },
    { name: "Shravana", sanskritName: "श्रावण मास", solarMasa: "Karka Sankranti" },
    { name: "Bhadrapada", sanskritName: "भाद्रपद मास", solarMasa: "Simha Sankranti" },
    { name: "Ashwina", sanskritName: "आश्विन मास", solarMasa: "Kanya Sankranti" },
    { name: "Kartika", sanskritName: "कार्तिक मास", solarMasa: "Tula Sankranti" },
    { name: "Margashirsha", sanskritName: "मार्गशीर्ष मास", solarMasa: "Vrishchika Sankranti" },
    { name: "Pausha", sanskritName: "पौष मास", solarMasa: "Dhanu Sankranti" },
    { name: "Magha", sanskritName: "माघ मास", solarMasa: "Makara Sankranti" },
    { name: "Phalguna", sanskritName: "फाल्गुन मास", solarMasa: "Kumbha Sankranti" },
  ];

  // Classical Amanta Lunar Month: Determined by the Sun's sidereal sign at the preceding Amavasya (New Moon)
  const sunAtAmavasya = (sunLon - (moonSunDiff / 12.368) + 360) % 360;
  const amavasyaSunSign = Math.floor(sunAtAmavasya / 30);
  const masaIndex = (amavasyaSunSign + 1) % 12;
  const masa = VEDIC_MASAS[masaIndex];
  const gregorianMonth = date.toLocaleString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
  const tithiEnd = calculateTithiEndTime(date, location, ayanamshaType, date);
  const nakEnd = calculateNakshatraEndTime(date, location, ayanamshaType, date);

  const result: EphemerisResult = {
    utcDate: date.toISOString(),
    localDate: new Date(date.getTime() + safeTzOffset * 3600 * 1000).toISOString(),
    julianDay: jd + 2451545.0,
    ayanamshaValue: ayanamsha,
    ayanamshaType,
    location,
    ascendant: angles.ascendant,
    midheaven: angles.midheaven,
    descendant: angles.descendant,
    imumCoeli: angles.imumCoeli,
    planets,
    upagrahas,
    houses: {
      system: houseSystem,
      cusps,
    },
    panchanga: {
      tithi: {
        name: tithiName,
        paksha,
        index: tithiIndex + 1,
        progressPercent: tithiProgress,
        endTime: tithiEnd.endTimeFormatted,
        remainingFormatted: tithiEnd.remainingHoursFormatted,
      },
      masa,
      gregorianMonth,
      vara,
      nakshatra: {
        ...planets["Moon"].nakshatra,
        endTime: nakEnd.endTimeFormatted,
        remainingFormatted: nakEnd.remainingHoursFormatted,
      },
      yoga: { name: yogaName, index: yogaIndex + 1 },
      karana: { name: karanaName, index: karanaRaw + 1 },
    },
  };

  if (ephemerisCache.size >= EPHEMERIS_CACHE_MAX) {
    const oldestKey = ephemerisCache.keys().next().value;
    if (typeof oldestKey === "string") {
      ephemerisCache.delete(oldestKey);
    }
  }
  ephemerisCache.set(cacheKey, result);

  return result;
}
