import type { GeoLocation } from "./types";

export interface CivilDateTimeParts {
  year: number;
  month: number; // 1..12
  day: number; // 1..31
  hour: number; // 0..23
  minute: number; // 0..59
  second: number; // 0..59
}

/**
 * Resolves a numeric timezone offset safely without treating UTC+0 (`0`) as falsy.
 */
export function resolveTimezoneOffset(
  location?: Partial<GeoLocation> | null,
  fallbackHours: number = 5.5
): number {
  const raw = location?.timezoneOffsetHours;
  return typeof raw === "number" && Number.isFinite(raw) ? raw : fallbackHours;
}

/**
 * Derives exact timezone offset in hours for any IANA timezone identifier at the given instant
 * (respecting historical DST/Standard rules on `date`).
 */
export function getTimezoneOffsetFromIana(
  ianaTimezone?: string,
  date: Date = new Date()
): number {
  if (!ianaTimezone) return 5.5;
  const safeDate = Number.isFinite(date.getTime()) ? date : new Date();
  try {
    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: ianaTimezone,
      timeZoneName: "longOffset",
    });
    const parts = formatter.formatToParts(safeDate);
    const tzPart = parts.find((p) => p.type === "timeZoneName")?.value;
    if (tzPart) {
      if (tzPart === "GMT" || tzPart === "UTC") return 0;
      const match = tzPart.match(/(?:GMT|UTC)([+-])(\d{1,2})(?::(\d{2}))?/);
      if (match) {
        const sign = match[1] === "-" ? -1 : 1;
        const hours = parseInt(match[2], 10);
        const minutes = match[3] ? parseInt(match[3], 10) : 0;
        return sign * (hours + minutes / 60);
      }
    }
    const utcDate = new Date(safeDate.toLocaleString("en-US", { timeZone: "UTC" }));
    const tzDate = new Date(safeDate.toLocaleString("en-US", { timeZone: ianaTimezone }));
    const diffHours = (tzDate.getTime() - utcDate.getTime()) / (3600 * 1000);
    return Math.round(diffHours * 4) / 4;
  } catch {
    if (ianaTimezone.includes("Kolkata") || ianaTimezone.includes("India")) return 5.5;
    if (ianaTimezone.includes("Kathmandu")) return 5.75;
    return 0;
  }
}

/**
 * Updates `location.timezoneOffsetHours` for the given UTC instant when `ianaTimezone` is attached.
 */
export function resolveLocationForInstant(
  location: GeoLocation,
  utcDate: Date
): GeoLocation {
  if (!location.ianaTimezone || !Number.isFinite(utcDate.getTime())) {
    return location;
  }
  const offsetAtDate = getTimezoneOffsetFromIana(location.ianaTimezone, utcDate);
  if (Math.abs((location.timezoneOffsetHours ?? NaN) - offsetAtDate) < 1e-6) {
    return location;
  }
  return {
    ...location,
    timezoneOffsetHours: offsetAtDate,
  };
}

export function isProlepticLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function daysInCivilMonth(year: number, month1to12: number): number {
  if (month1to12 === 2) return isProlepticLeapYear(year) ? 29 : 28;
  if ([4, 6, 9, 11].includes(month1to12)) return 30;
  return 31;
}

/**
 * Constructs UTC milliseconds without JS two-digit-year `1900 + year` mapping.
 */
export function makeSafeUtcMs(
  year: number,
  month1to12: number,
  day: number,
  hour: number = 0,
  minute: number = 0,
  second: number = 0
): number {
  const d = new Date(Date.UTC(year, month1to12 - 1, day, hour, minute, second));
  if (year >= 0 && year < 100) {
    d.setUTCFullYear(year);
  }
  return d.getTime();
}

/**
 * Validates civil date/time components strictly against real calendar days and H:M:S bounds
 * so impossible inputs (e.g., Feb 31, hour 25) never silently roll over.
 */
export function parseCivilDateTimeStrict(parts: {
  year: number;
  month: number;
  day: number;
  hour?: number;
  minute?: number;
  second?: number;
}): CivilDateTimeParts | null {
  const { year, month, day, hour = 0, minute = 0, second = 0 } = parts;
  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    !Number.isInteger(hour) ||
    !Number.isInteger(minute) ||
    !Number.isInteger(second)
  ) {
    return null;
  }
  if (year < -9999 || year > 9999) return null;
  if (month < 1 || month > 12) return null;
  const maxDay = daysInCivilMonth(year, month);
  if (day < 1 || day > maxDay) return null;
  if (hour < 0 || hour > 23) return null;
  if (minute < 0 || minute > 59) return null;
  if (second < 0 || second > 59) return null;

  return { year, month, day, hour, minute, second };
}

/**
 * Converts validated civil date/time fields into a UTC `Date`, converging historical IANA DST offset
 * cleanly when `location.ianaTimezone` is set and `mode === "local"`.
 */
export function civilPartsToUtcDate(
  parts: {
    year: number;
    month: number;
    day: number;
    hour?: number;
    minute?: number;
    second?: number;
  },
  location: GeoLocation,
  mode: "local" | "utc" = "local"
): { utcDate: Date; resolvedLocation: GeoLocation } | null {
  const valid = parseCivilDateTimeStrict(parts);
  if (!valid) return null;

  const civilUtcMs = makeSafeUtcMs(
    valid.year,
    valid.month,
    valid.day,
    valid.hour,
    valid.minute,
    valid.second
  );
  if (!Number.isFinite(civilUtcMs)) return null;

  if (mode === "utc") {
    const utcDate = new Date(civilUtcMs);
    return {
      utcDate,
      resolvedLocation: resolveLocationForInstant(location, utcDate),
    };
  }

  let tzOffset = resolveTimezoneOffset(location);
  let utcMs = civilUtcMs - tzOffset * 3600 * 1000;

  if (location.ianaTimezone) {
    for (let i = 0; i < 2; i++) {
      const refinedTz = getTimezoneOffsetFromIana(location.ianaTimezone, new Date(utcMs));
      tzOffset = refinedTz;
      utcMs = civilUtcMs - refinedTz * 3600 * 1000;
    }
  }

  const utcDate = new Date(utcMs);
  const resolvedLocation =
    location.ianaTimezone && Math.abs((location.timezoneOffsetHours ?? NaN) - tzOffset) >= 1e-6
      ? { ...location, timezoneOffsetHours: tzOffset }
      : location;

  return { utcDate, resolvedLocation };
}

/**
 * Parses `YYYY-MM-DD` and `HH:MM[:SS]` strings strictly, preserving seconds and DST offset.
 */
export function parseIsoDateAndTimeToUtc(
  dateStr: string,
  timeStr: string,
  location: GeoLocation
): { utcDate: Date; resolvedLocation: GeoLocation } | null {
  const cleanDate = dateStr.trim();
  const cleanTime = timeStr.trim();
  const dTokens = cleanDate.split("-");
  const tTokens = cleanTime.split(":");

  if (dTokens.length !== 3 || (tTokens.length !== 2 && tTokens.length !== 3)) {
    return null;
  }

  const [y, m, d] = dTokens.map((tok) => (/^-?\d+$/.test(tok) ? Number(tok) : NaN));
  const [h, min, secStr] = tTokens;
  const hour = /^\d+$/.test(h) ? Number(h) : NaN;
  const minute = /^\d+$/.test(min) ? Number(min) : NaN;
  const second = secStr === undefined ? 0 : /^\d+$/.test(secStr) ? Number(secStr) : NaN;

  return civilPartsToUtcDate({ year: y, month: m, day: d, hour, minute, second }, location, "local");
}

/**
 * Formats a UTC instant into local `YYYY-MM-DDTHH:MM:SS` (preserving non-zero seconds safely)
 * using UTC getters on the offset-shifted timestamp to prevent browser OS timezone leakage.
 */
export function formatUtcDateToLocalParts(
  utcDate: Date,
  locationOrTz: GeoLocation | number,
  mode: "local" | "utc" = "local"
): {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  dateStr: string;
  timeStr: string;
  isoDateTime: string;
  formattedDate: string;
} {
  const safeUtc =
    utcDate instanceof Date && Number.isFinite(utcDate.getTime()) ? utcDate : new Date();
  const tzOffset =
    mode === "utc"
      ? 0
      : typeof locationOrTz === "number"
      ? Number.isFinite(locationOrTz)
        ? locationOrTz
        : 5.5
      : resolveTimezoneOffset(locationOrTz);

  const d = new Date(safeUtc.getTime() + tzOffset * 3600 * 1000);
  const year = d.getUTCFullYear();
  const month = d.getUTCMonth() + 1;
  const day = d.getUTCDate();
  const hour = d.getUTCHours();
  const minute = d.getUTCMinutes();
  const second = d.getUTCSeconds();

  const yStr = String(year).padStart(4, "0");
  const mStr = String(month).padStart(2, "0");
  const dStr = String(day).padStart(2, "0");
  const hStr = String(hour).padStart(2, "0");
  const minStr = String(minute).padStart(2, "0");
  const sStr = String(second).padStart(2, "0");

  return {
    year,
    month,
    day,
    hour,
    minute,
    second,
    dateStr: `${yStr}-${mStr}-${dStr}`,
    timeStr: `${hStr}:${minStr}:${sStr}`,
    isoDateTime: `${yStr}-${mStr}-${dStr}T${hStr}:${minStr}:${sStr}`,
    formattedDate: d.toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }),
  };
}

/**
 * Steps a `Date` by civil calendar/time units anchored to the observer place (never OS local DST),
 * clamping month-end days cleanly (e.g., Jan 31 + 1 month = Feb 28/29).
 */
export function stepCivilDate(
  currentDate: Date,
  amount: number,
  unit: "minute" | "hour" | "day" | "month" | "year" | "century",
  location: GeoLocation
): { nextDate: Date; resolvedLocation: GeoLocation } {
  const safeMs = Number.isFinite(currentDate.getTime()) ? currentDate.getTime() : Date.now();

  if (unit === "minute" || unit === "hour") {
    const deltaMs = unit === "minute" ? amount * 60_000 : amount * 3_600_000;
    const nextDate = new Date(safeMs + deltaMs);
    return {
      nextDate,
      resolvedLocation: resolveLocationForInstant(location, nextDate),
    };
  }

  const localParts = formatUtcDateToLocalParts(new Date(safeMs), location, "local");

  if (unit === "day") {
    const stepped = new Date(
      makeSafeUtcMs(
        localParts.year,
        localParts.month,
        localParts.day,
        localParts.hour,
        localParts.minute,
        localParts.second
      ) +
        amount * 86_400_000
    );
    const converted = civilPartsToUtcDate(
      {
        year: stepped.getUTCFullYear(),
        month: stepped.getUTCMonth() + 1,
        day: stepped.getUTCDate(),
        hour: stepped.getUTCHours(),
        minute: stepped.getUTCMinutes(),
        second: stepped.getUTCSeconds(),
      },
      location,
      "local"
    );
    if (converted) {
      return { nextDate: converted.utcDate, resolvedLocation: converted.resolvedLocation };
    }
  }

  const monthDelta =
    unit === "month"
      ? amount
      : unit === "year"
      ? amount * 12
      : amount * 1200;

  const totalMonths = localParts.year * 12 + (localParts.month - 1) + monthDelta;
  const targetYear = Math.floor(totalMonths / 12);
  const targetMonth = (((totalMonths % 12) + 12) % 12) + 1;
  const targetDay = Math.min(localParts.day, daysInCivilMonth(targetYear, targetMonth));

  const converted = civilPartsToUtcDate(
    {
      year: targetYear,
      month: targetMonth,
      day: targetDay,
      hour: localParts.hour,
      minute: localParts.minute,
      second: localParts.second,
    },
    location,
    "local"
  );

  if (converted) {
    return { nextDate: converted.utcDate, resolvedLocation: converted.resolvedLocation };
  }

  const fallbackDate = new Date(safeMs);
  return { nextDate: fallbackDate, resolvedLocation: location };
}
