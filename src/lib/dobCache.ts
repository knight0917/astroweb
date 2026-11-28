import { AyanamshaType, GeoLocation } from "../engine/types";

/**
 * Persistent storage key for recently entered DOBs.
 * Deliberately does NOT start with `vedic_cache_` or `vedic_transient_`
 * so the 24-hour transient cache cleanup does not wipe user DOB history.
 */
export const STORAGE_RECENT_DOBS_KEY = "vedic_recent_dob_history";
export const MAX_CACHED_DOBS = 12;

export interface CachedDobEntry {
  id: string;
  label: string;
  dateIso: string;
  dob: string;
  time: string;
  location: GeoLocation;
  ayanamsha: AyanamshaType;
  gender: "male" | "female";
  profileName?: string | null;
  signature: string;
  cachedAt: number;
}

const MONTH_SHORT_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

function isValidLocation(loc: unknown): loc is GeoLocation {
  if (!loc || typeof loc !== "object") return false;
  const candidate = loc as Partial<GeoLocation>;
  return (
    typeof candidate.cityName === "string" &&
    candidate.cityName.trim().length > 0 &&
    typeof candidate.latitude === "number" &&
    Number.isFinite(candidate.latitude) &&
    candidate.latitude >= -90 &&
    candidate.latitude <= 90 &&
    typeof candidate.longitude === "number" &&
    Number.isFinite(candidate.longitude) &&
    candidate.longitude >= -180 &&
    candidate.longitude <= 180 &&
    typeof candidate.timezoneOffsetHours === "number" &&
    Number.isFinite(candidate.timezoneOffsetHours)
  );
}

/**
 * Builds a deterministic deduplication key for a birth date/time, place, and gender.
 */
export function buildDobSignature(params: {
  dateIso: string;
  location: GeoLocation;
  gender?: "male" | "female";
}): string {
  const parsed = new Date(params.dateIso);
  const epochSeconds = Number.isFinite(parsed.getTime())
    ? Math.floor(parsed.getTime() / 1000)
    : 0;
  const latKey = Number(params.location.latitude || 0).toFixed(3);
  const lonKey = Number(params.location.longitude || 0).toFixed(3);
  const genderKey = params.gender === "female" ? "female" : "male";
  return `${epochSeconds}|${latKey}|${lonKey}|${genderKey}`;
}

/**
 * Formats a UTC Date in the target birth place's timezone offset into UI-ready strings.
 */
export function formatLocalDobParts(
  date: Date,
  location: Pick<GeoLocation, "timezoneOffsetHours">
): { dob: string; time: string; label: string } {
  const tzOffsetHours = Number.isFinite(location.timezoneOffsetHours)
    ? location.timezoneOffsetHours
    : 5.5;
  const localMs = date.getTime() + tzOffsetHours * 3600 * 1000;
  const local = new Date(localMs);

  const year = local.getUTCFullYear();
  const monthIdx = local.getUTCMonth();
  const month = String(monthIdx + 1).padStart(2, "0");
  const dayNum = local.getUTCDate();
  const day = String(dayNum).padStart(2, "0");

  const hh = String(local.getUTCHours()).padStart(2, "0");
  const mm = String(local.getUTCMinutes()).padStart(2, "0");
  const ssNum = local.getUTCSeconds();
  const ss = String(ssNum).padStart(2, "0");

  const dob = `${year}-${month}-${day}`;
  const time = ssNum > 0 ? `${hh}:${mm}:${ss}` : `${hh}:${mm}`;
  const monthShort = MONTH_SHORT_NAMES[monthIdx] || month;
  const label = `${dayNum} ${monthShort} ${year} • ${time}`;

  return { dob, time, label };
}

/**
 * Creates a validated CachedDobEntry or returns null if inputs are invalid.
 */
export function createCachedDobEntry(params: {
  date: Date;
  location: GeoLocation;
  ayanamsha: AyanamshaType;
  gender?: "male" | "female";
  profileName?: string | null;
  nowMs?: number;
}): CachedDobEntry | null {
  if (!(params.date instanceof Date) || !Number.isFinite(params.date.getTime())) {
    return null;
  }
  if (!isValidLocation(params.location)) {
    return null;
  }

  const nowMs = typeof params.nowMs === "number" && Number.isFinite(params.nowMs)
    ? params.nowMs
    : Date.now();
  const cleanGender: "male" | "female" = params.gender === "female" ? "female" : "male";
  const clonedLocation: GeoLocation = { ...params.location };
  const dateIso = params.date.toISOString();
  const { dob, time, label } = formatLocalDobParts(params.date, clonedLocation);
  const signature = buildDobSignature({ dateIso, location: clonedLocation, gender: cleanGender });
  const cleanedProfileName =
    params.profileName &&
    !params.profileName.includes("Live Transit") &&
    params.profileName.trim().length > 0
      ? params.profileName.trim()
      : null;

  return {
    id: `dob_${nowMs}_${Math.random().toString(36).slice(2, 6)}`,
    label,
    dateIso,
    dob,
    time,
    location: clonedLocation,
    ayanamsha: params.ayanamsha || "Lahiri",
    gender: cleanGender,
    profileName: cleanedProfileName,
    signature,
    cachedAt: nowMs,
  };
}

/**
 * Inserts or updates a cached DOB entry by signature and places the newest entry first.
 */
export function upsertCachedDob(
  existing: CachedDobEntry[],
  entry: CachedDobEntry,
  maxItems: number = MAX_CACHED_DOBS
): CachedDobEntry[] {
  const match = existing.find((item) => item.signature === entry.signature);
  const mergedEntry: CachedDobEntry = match
    ? {
        ...entry,
        id: match.id,
        profileName: entry.profileName || match.profileName || null,
      }
    : entry;

  const filtered = existing.filter((item) => item.signature !== entry.signature);
  return [mergedEntry, ...filtered].slice(0, Math.max(1, maxItems));
}

/**
 * Updates an active auto-cached entry in place when the user refines its place or gender
 * shortly after applying the DOB, while keeping the list deduplicated.
 */
export function refineCachedDobById(
  existing: CachedDobEntry[],
  targetId: string,
  updates: { location?: GeoLocation; gender?: "male" | "female"; ayanamsha?: AyanamshaType },
  nowMs: number = Date.now()
): { list: CachedDobEntry[]; updatedEntry: CachedDobEntry | null } {
  const current = existing.find((item) => item.id === targetId);
  if (!current) return { list: existing, updatedEntry: null };

  const nextLoc = updates.location && isValidLocation(updates.location)
    ? { ...updates.location }
    : current.location;
  const nextGender = updates.gender ?? current.gender;
  const nextAya = updates.ayanamsha ?? current.ayanamsha;
  const dateObj = new Date(current.dateIso);
  if (!Number.isFinite(dateObj.getTime())) {
    return { list: existing, updatedEntry: null };
  }

  const { dob, time, label } = formatLocalDobParts(dateObj, nextLoc);
  const nextSignature = buildDobSignature({
    dateIso: current.dateIso,
    location: nextLoc,
    gender: nextGender,
  });

  const rebuilt: CachedDobEntry = {
    ...current,
    location: nextLoc,
    gender: nextGender,
    ayanamsha: nextAya,
    dob,
    time,
    label,
    signature: nextSignature,
    cachedAt: nowMs,
  };

  // Preserve list stability if another entry doesn't share the new signature; otherwise merge cleanly.
  const collision = existing.find(
    (item) => item.id !== targetId && item.signature === nextSignature
  );
  if (collision) {
    const mergedList = upsertCachedDob(
      existing.filter((item) => item.id !== targetId),
      { ...rebuilt, id: collision.id, profileName: rebuilt.profileName || collision.profileName }
    );
    return { list: mergedList, updatedEntry: mergedList[0] || null };
  }

  const nextList = existing.map((item) => (item.id === targetId ? rebuilt : item));
  return { list: nextList, updatedEntry: rebuilt };
}

/**
 * Removes a single cached DOB entry by ID.
 */
export function removeCachedDob(existing: CachedDobEntry[], id: string): CachedDobEntry[] {
  return existing.filter((item) => item.id !== id);
}

/**
 * Checks whether a cached DOB entry matches the active store state.
 */
export function isCachedDobMatch(
  entry: CachedDobEntry,
  currentDate: Date,
  location: GeoLocation,
  gender: "male" | "female",
  isLive: boolean
): boolean {
  if (isLive) return false;
  if (!Number.isFinite(currentDate.getTime())) return false;
  const currentSig = buildDobSignature({
    dateIso: currentDate.toISOString(),
    location,
    gender,
  });
  return entry.signature === currentSig;
}

/**
 * Safely parses cached DOB entries from localStorage, dropping malformed items.
 */
export function parseStoredCachedDobs(raw: string | null): CachedDobEntry[] {
  if (!raw || typeof raw !== "string") return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const valid: CachedDobEntry[] = [];
    const seenSigs = new Set<string>();

    for (const item of parsed) {
      if (!item || typeof item !== "object") continue;
      const obj = item as Partial<CachedDobEntry>;
      if (typeof obj.dateIso !== "string") continue;
      const parsedDate = new Date(obj.dateIso);
      if (!Number.isFinite(parsedDate.getTime())) continue;
      if (!isValidLocation(obj.location)) continue;

      const cleanGender: "male" | "female" = obj.gender === "female" ? "female" : "male";
      const { dob, time, label } = formatLocalDobParts(parsedDate, obj.location);
      const signature = buildDobSignature({
        dateIso: parsedDate.toISOString(),
        location: obj.location,
        gender: cleanGender,
      });

      if (seenSigs.has(signature)) continue;
      seenSigs.add(signature);

      valid.push({
        id:
          typeof obj.id === "string" && obj.id.trim().length > 0
            ? obj.id
            : `dob_${valid.length}_${signature}`,
        label: typeof obj.label === "string" && obj.label.trim().length > 0 ? obj.label : label,
        dateIso: parsedDate.toISOString(),
        dob: typeof obj.dob === "string" && obj.dob.trim().length > 0 ? obj.dob : dob,
        time: typeof obj.time === "string" && obj.time.trim().length > 0 ? obj.time : time,
        location: { ...obj.location },
        ayanamsha: (obj.ayanamsha as AyanamshaType) || "Lahiri",
        gender: cleanGender,
        profileName: typeof obj.profileName === "string" ? obj.profileName : null,
        signature,
        cachedAt:
          typeof obj.cachedAt === "number" && Number.isFinite(obj.cachedAt)
            ? obj.cachedAt
            : Date.now(),
      });

      if (valid.length >= MAX_CACHED_DOBS) break;
    }

    return valid;
  } catch {
    return [];
  }
}
