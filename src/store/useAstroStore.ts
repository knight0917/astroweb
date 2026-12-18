import { create } from "zustand";
import {
  AyanamshaType,
  EphemerisResult,
  GeoLocation,
  HouseSystem,
  NodeType,
} from "../engine/types";
import { POPULAR_CITIES } from "../engine/constants";
import { calculateVedicEphemeris } from "../engine/ephemeris";
import { resolveInitialLiveLocation, detectLiveBrowserLocation } from "../engine/geocoding";
import { resolveLocationForInstant, stepCivilDate } from "../engine/timeUtils";
import {
  CachedDobEntry,
  STORAGE_RECENT_DOBS_KEY,
  createCachedDobEntry,
  isCachedDobMatch,
  parseStoredCachedDobs,
  refineCachedDobById,
  removeCachedDob,
  upsertCachedDob,
} from "../lib/dobCache";

export type { CachedDobEntry };

export type ViewMode =
  | "3d"
  | "kundli-north"
  | "dasha"
  | "gochar"
  | "choghadiya"
  | "ashtakavarga"
  | "numerology"
  | "tithi-birthday"
  | "tithi-calendar"
  | "shodashavarga"
  | "shadbala"
  | "bhavabala"
  | "jaimini"
  | "matchmaking"
  | "muhurta"
  | "prashna"
  | "adhana"
  | "reviews"
  | "table"
  | "dual"
  | "vastu";

export interface BirthProfile {
  id: string;
  userEmail?: string;
  name: string;
  gender?: "male" | "female";
  dateIso: string;
  dob?: string;
  time?: string;
  location: GeoLocation;
  ayanamsha: AyanamshaType;
  houseSystem?: HouseSystem;
  isDefault?: boolean;
  notes?: string;
  savedAt: number;
}

export interface MatchmakingProfileData {
  name: string;
  dateIso: string;
  location: GeoLocation;
}

export interface MatchmakingStoreState {
  boy: MatchmakingProfileData;
  girl: MatchmakingProfileData;
}

export interface ReferenceLagnaInfo {
  id: string;
  name: string;
  sanskritName?: string;
  house: number;
  code?: string;
  color?: string;
}

export interface SearchNavigationTarget {
  viewMode: ViewMode;
  tab?: string;
  subTab?: string;
  nonce: number;
}

const STORAGE_ACTIVE_KEY = "vedic_active_chart_data";
const STORAGE_PROFILES_KEY = "vedic_saved_birth_profiles";
export const STORAGE_USER_EMAIL_KEY = "vedic_user_email";
export const STORAGE_USER_EMAIL_LINKED_AT_KEY = "vedic_user_email_linked_at";
export const STORAGE_USER_EMAIL_EMPTY_SINCE_KEY = "vedic_user_email_empty_since";
export const FIFTEEN_DAYS_MS = 15 * 24 * 60 * 60 * 1000;
const STORAGE_MATCHMAKING_KEY = "vedic_matchmaking_active_state";
const STORAGE_LAST_CACHE_CLEANUP_KEY = "vedic_last_cache_cleanup_timestamp";

/**
 * Pure evaluation function for 15-day empty vault auto-pruning.
 * If an email vault has 0 saved charts for >= 15 days, it must be pruned.
 */
export function evaluate15DayEmptyVaultRetention(
  emptySinceMs: number | null,
  chartsCount: number,
  nowMs: number = Date.now()
): { isPruned: boolean; daysRemaining: number } {
  if (chartsCount > 0 || !emptySinceMs) {
    return { isPruned: false, daysRemaining: 15 };
  }
  const elapsed = nowMs - emptySinceMs;
  if (elapsed >= FIFTEEN_DAYS_MS) {
    return { isPruned: true, daysRemaining: 0 };
  }
  const daysRemaining = Math.max(0, Math.ceil((FIFTEEN_DAYS_MS - elapsed) / (24 * 60 * 60 * 1000)));
  return { isPruned: false, daysRemaining };
}

/**
 * Asynchronously acquires or retrieves a cached HMAC-signed identity token
 * for client-server chart API operations.
 */
export async function getOrFetchEmailToken(
  email: string,
  options: { forceRefresh?: boolean; throwOnServerError?: boolean } = {}
): Promise<string | null> {
  if (!email || typeof window === "undefined") return null;
  const cleanEmail = email.trim().toLowerCase();
  const tokenKey = `vedic_chart_token_${cleanEmail}`;

  if (options.forceRefresh) {
    try {
      localStorage.removeItem(tokenKey);
    } catch (_) {}
  } else {
    const cached = localStorage.getItem(tokenKey);
    if (cached) return cached;
  }

  try {
    const res = await fetch("/api/auth/email-token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: cleanEmail }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.token) {
        localStorage.setItem(tokenKey, data.token);
        return data.token;
      }
    } else if (options.throwOnServerError) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(
        errData?.message || errData?.error || `Failed to obtain chart identity token (${res.status}).`
      );
    }
  } catch (err) {
    if (options.throwOnServerError) throw err;
    console.warn("Could not acquire email token:", err);
  }
  return null;
}

/**
 * Executes a chart API request with HMAC token header, automatically purging
 * stale/expired cached browser tokens and retrying once on HTTP 401.
 */
async function fetchWithChartAuth(
  email: string,
  url: string,
  init: RequestInit = {}
): Promise<Response> {
  const buildHeaders = (token: string | null): Record<string, string> => {
    const merged: Record<string, string> = {};
    if (init.headers) {
      const h = new Headers(init.headers);
      h.forEach((v, k) => {
        merged[k] = v;
      });
    }
    if (token) merged["x-chart-token"] = token;
    return merged;
  };

  const initialToken = await getOrFetchEmailToken(email, { throwOnServerError: true });
  const res = await fetch(url, { ...init, headers: buildHeaders(initialToken) });
  if (res.status !== 401) {
    return res;
  }

  // Clear cached/stale token (e.g. from local dev or rotated secret), fetch fresh token, retry once
  const refreshedToken = await getOrFetchEmailToken(email, {
    forceRefresh: true,
    throwOnServerError: true,
  });
  return fetch(url, { ...init, headers: buildHeaders(refreshedToken) });
}

const defaultMatchmakingState: MatchmakingStoreState = {
  boy: {
    name: "Groom (वर ♂)",
    dateIso: "1998-09-05T21:29",
    location: {
      cityName: "Bhuj",
      country: "India",
      latitude: 23.254,
      longitude: 69.6693,
      elevation: 106,
      timezoneOffsetHours: 5.5,
    },
  },
  girl: {
    name: "Bride (कन्या ♀)",
    dateIso: "2000-07-04T19:07",
    location: {
      cityName: "Vasai (Mumbai)",
      country: "India",
      latitude: 19.3919,
      longitude: 72.8397,
      elevation: 11,
      timezoneOffsetHours: 5.5,
    },
  },
};

function getStoredProfiles(): BirthProfile[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_PROFILES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (_) {
    return [];
  }
}

function saveProfilesToStorage(profiles: BirthProfile[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_PROFILES_KEY, JSON.stringify(profiles));
  } catch (_) {}
}

function saveCachedDobsToStorage(entries: CachedDobEntry[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_RECENT_DOBS_KEY, JSON.stringify(entries));
  } catch (_) {}
}

function maybeRefineRecentCachedDob(
  state: Pick<
    AstroState,
    "isLive" | "isPlaying" | "activeCachedDobId" | "cachedDobs" | "currentDate"
  >,
  updates: { location?: GeoLocation; gender?: "male" | "female" }
): { cachedDobs: CachedDobEntry[]; activeCachedDobId: string | null } {
  if (state.isLive || state.isPlaying || !state.activeCachedDobId) {
    return {
      cachedDobs: state.cachedDobs,
      activeCachedDobId: state.activeCachedDobId,
    };
  }
  const currentEntry = state.cachedDobs.find((e) => e.id === state.activeCachedDobId);
  const isRecentUnnamedDob =
    currentEntry &&
    !currentEntry.profileName &&
    Date.now() - currentEntry.cachedAt < 180_000 &&
    Math.floor(new Date(currentEntry.dateIso).getTime() / 1000) ===
      Math.floor(state.currentDate.getTime() / 1000);

  if (!isRecentUnnamedDob) {
    return {
      cachedDobs: state.cachedDobs,
      activeCachedDobId: state.activeCachedDobId,
    };
  }

  const refined = refineCachedDobById(state.cachedDobs, state.activeCachedDobId, updates);
  saveCachedDobsToStorage(refined.list);
  return {
    cachedDobs: refined.list,
    activeCachedDobId: refined.updatedEntry?.id ?? state.activeCachedDobId,
  };
}

function saveMatchmakingToStorage(state: MatchmakingStoreState) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_MATCHMAKING_KEY, JSON.stringify(state));
  } catch (_) {}
}

function getStoredMatchmaking(): MatchmakingStoreState {
  if (typeof window === "undefined") return defaultMatchmakingState;
  try {
    const raw = localStorage.getItem(STORAGE_MATCHMAKING_KEY);
    return raw ? { ...defaultMatchmakingState, ...JSON.parse(raw) } : defaultMatchmakingState;
  } catch (_) {
    return defaultMatchmakingState;
  }
}

function formatProfileDobAndTime(
  date: Date,
  location: GeoLocation
): { dob: string; time: string } {
  const tzOffset = Number.isFinite(location.timezoneOffsetHours)
    ? location.timezoneOffsetHours
    : 0;
  const localMs = date.getTime() + tzOffset * 3600 * 1000;
  const localDate = new Date(localMs);
  const dob = `${localDate.getUTCFullYear()}-${String(localDate.getUTCMonth() + 1).padStart(2, "0")}-${String(localDate.getUTCDate()).padStart(2, "0")}`;
  const secNum = localDate.getUTCSeconds();
  const time = secNum > 0
    ? `${String(localDate.getUTCHours()).padStart(2, "0")}:${String(localDate.getUTCMinutes()).padStart(2, "0")}:${String(secNum).padStart(2, "0")}`
    : `${String(localDate.getUTCHours()).padStart(2, "0")}:${String(localDate.getUTCMinutes()).padStart(2, "0")}`;
  return { dob, time };
}

let saveActiveChartTimer: any = null;
function saveActiveChartToStorage(
  date: Date,
  location: GeoLocation,
  ayanamsha: AyanamshaType,
  profileName?: string | null,
  gender: "male" | "female" = "male",
  activeProfileId?: string | null
) {
  if (typeof window === "undefined") return;
  if (saveActiveChartTimer) clearTimeout(saveActiveChartTimer);
  saveActiveChartTimer = setTimeout(() => {
    try {
      localStorage.setItem(
        STORAGE_ACTIVE_KEY,
        JSON.stringify({
          dateIso: date.toISOString(),
          location,
          ayanamsha,
          profileName: profileName || null,
          activeProfileId: activeProfileId || null,
          gender,
        })
      );
    } catch (_) {}
  }, 250);
}

interface AstroState {
  currentDate: Date;
  isLive: boolean;
  isPlaying: boolean;
  playSpeed: number; // multiplier
  location: GeoLocation;
  ayanamsha: AyanamshaType;
  houseSystem: HouseSystem;
  nodeType: NodeType;
  gender: "male" | "female";
  showModernPlanets: boolean;
  showUpagrahas: boolean;
  viewMode: ViewMode;
  selectedEntityId: string | null;
  inspectorEntityId: string | null;
  ephemeris: EphemerisResult;

  // Profile Management & Persistence
  savedProfiles: BirthProfile[];
  cachedDobs: CachedDobEntry[];
  activeCachedDobId: string | null;
  activeProfileId: string | null;
  activeProfileName: string | null;
  userEmail: string | null;
  isSyncingDb: boolean;
  run24HourCacheCleanup: (force?: boolean) => Promise<{ cleaned: boolean; message: string }>;
  check15DayEmptyVaultPruning: () => { pruned: boolean; message: string };

  // Matchmaking State (Groom & Bride)
  matchmaking: MatchmakingStoreState;

  // Actions
  setDate: (date: Date) => void;
  applyDobDateTime: (
    date: Date,
    options?: {
      location?: GeoLocation;
      gender?: "male" | "female";
      profileName?: string | null;
    }
  ) => CachedDobEntry | null;
  recordCachedDob: (options?: {
    date?: Date;
    location?: GeoLocation;
    gender?: "male" | "female";
    ayanamsha?: AyanamshaType;
    profileName?: string | null;
  }) => CachedDobEntry | null;
  loadCachedDob: (entry: CachedDobEntry) => void;
  removeCachedDobById: (id: string) => void;
  clearCachedDobs: () => void;
  stepTime: (amount: number, unit: "minute" | "hour" | "day" | "month" | "year" | "century") => void;
  setLocation: (loc: GeoLocation) => void;
  setAyanamsha: (type: AyanamshaType) => void;
  setHouseSystem: (sys: HouseSystem) => void;
  setNodeType: (node: NodeType) => void;
  setGender: (gender: "male" | "female") => void;
  setUserEmail: (email: string | null, autoSync?: boolean) => void;
  syncChartsWithDb: (customEmail?: string, autoLoad?: boolean) => Promise<BirthProfile[]>;
  setMatchmakingBoy: (data: Partial<MatchmakingProfileData>) => void;
  setMatchmakingGirl: (data: Partial<MatchmakingProfileData>) => void;
  togglePlay: () => void;
  setPlaySpeed: (speed: number) => void;
  setShowModernPlanets: (show: boolean) => void;
  setShowUpagrahas: (show: boolean) => void;
  setViewMode: (mode: ViewMode) => void;
  activeVargaId: string;
  setActiveVargaId: (vargaId: string) => void;
  searchTarget: SearchNavigationTarget | null;
  navigateToTarget: (target: {
    viewMode: ViewMode;
    tab?: string;
    subTab?: string;
    vargaId?: string;
    entityId?: string;
  }) => void;
  clearSearchTarget: () => void;
  setSelectedEntityId: (id: string | null) => void;
  setInspectorEntityId: (id: string | null) => void;
  chartRotationHouse: number;
  chartReferenceLagna: ReferenceLagnaInfo | null;
  setChartRotationHouse: (house: number) => void;
  setChartReferenceLagna: (lagna: ReferenceLagnaInfo | null) => void;
  resetChartRotation: () => void;
  recompute: () => void;

  // Saved Profile Methods
  saveProfile: (
    name: string,
    isDefault?: boolean,
    gender?: "male" | "female",
    email?: string,
    notes?: string
  ) => Promise<BirthProfile>;
  updateProfile: (
    profileId: string,
    updates: {
      name?: string;
      dateIso?: string;
      location?: GeoLocation;
      gender?: "male" | "female";
      ayanamsha?: AyanamshaType;
      houseSystem?: HouseSystem;
      isDefault?: boolean;
      notes?: string;
    }
  ) => Promise<BirthProfile>;
  loadProfile: (profile: BirthProfile) => void;
  deleteProfile: (profileId: string) => Promise<void>;
  setIsLive: (isLive: boolean) => void;
  tickLive: () => void;
  resetToLiveTransit: (customLocation?: GeoLocation) => void;
  initFromStorage: () => void;
}

const defaultDate = new Date("2026-01-01T06:30:00.000Z"); // Fixed SSR baseline; initFromStorage sets live Date or saved chart on mount
const defaultLocation = POPULAR_CITIES[0]; // Varanasi
const defaultAyanamsha: AyanamshaType = "Lahiri";
const defaultHouseSystem: HouseSystem = "WholeSign";
const defaultNodeType: NodeType = "Mean";

let globalLiveInterval: any = null;

function syncGlobalLiveInterval(get: () => AstroState, set: (partial: any) => void) {
  if (typeof window === "undefined") return;
  const state = get();
  if (state.isLive && !state.isPlaying) {
    if (!globalLiveInterval) {
      globalLiveInterval = setInterval(() => {
        if (typeof document !== "undefined" && document.hidden) return;
        const current = get();
        if (!current.isLive || current.isPlaying) {
          if (globalLiveInterval) {
            clearInterval(globalLiveInterval);
            globalLiveInterval = null;
          }
          return;
        }
        const liveNow = new Date();
        set({
          currentDate: liveNow,
          ephemeris: calculateVedicEphemeris(
            liveNow,
            current.location,
            current.ayanamsha,
            current.houseSystem,
            current.nodeType
          ),
        });
      }, 1000);
    }
  } else {
    if (globalLiveInterval) {
      clearInterval(globalLiveInterval);
      globalLiveInterval = null;
    }
  }
}

export const useAstroStore = create<AstroState>((set, get) => ({
  currentDate: defaultDate,
  isLive: false,
  isPlaying: false,
  playSpeed: 1, // 1 hour per tick
  location: defaultLocation,
  ayanamsha: defaultAyanamsha,
  houseSystem: defaultHouseSystem,
  nodeType: defaultNodeType,
  gender: "male",
  showModernPlanets: false,
  showUpagrahas: false,
  viewMode: "kundli-north",
  activeVargaId: "D9",
  setActiveVargaId: (vargaId: string) => set({ activeVargaId: vargaId }),
  searchTarget: null,
  navigateToTarget: (target) =>
    set((state) => ({
      viewMode: target.viewMode,
      activeVargaId: target.vargaId ?? state.activeVargaId,
      selectedEntityId: target.entityId !== undefined ? target.entityId : state.selectedEntityId,
      searchTarget: target.tab
        ? {
            viewMode: target.viewMode,
            tab: target.tab,
            subTab: target.subTab,
            nonce: Date.now() + Math.random(),
          }
        : null,
    })),
  clearSearchTarget: () => set({ searchTarget: null }),
  selectedEntityId: null,
  inspectorEntityId: null,
  chartRotationHouse: 1,
  chartReferenceLagna: null,
  savedProfiles: [],
  cachedDobs: [],
  activeCachedDobId: null,
  activeProfileId: null,
  activeProfileName: null,
  userEmail: null,
  isSyncingDb: false,
  matchmaking: defaultMatchmakingState,
  ephemeris: calculateVedicEphemeris(
    defaultDate,
    defaultLocation,
    defaultAyanamsha,
    defaultHouseSystem,
    defaultNodeType
  ),

  setUserEmail: (email, autoSync = true) => {
    const clean = email?.trim().toLowerCase() || null;
    if (typeof window !== "undefined") {
      const oldEmail = localStorage.getItem(STORAGE_USER_EMAIL_KEY)?.trim().toLowerCase() || null;
      if (clean) {
        localStorage.setItem(STORAGE_USER_EMAIL_KEY, clean);
        if (oldEmail !== clean) {
          localStorage.setItem(STORAGE_USER_EMAIL_LINKED_AT_KEY, String(Date.now()));
          localStorage.removeItem(STORAGE_USER_EMAIL_EMPTY_SINCE_KEY);
        } else if (!localStorage.getItem(STORAGE_USER_EMAIL_LINKED_AT_KEY)) {
          localStorage.setItem(STORAGE_USER_EMAIL_LINKED_AT_KEY, String(Date.now()));
        }
      } else {
        localStorage.removeItem(STORAGE_USER_EMAIL_KEY);
        localStorage.removeItem(STORAGE_USER_EMAIL_LINKED_AT_KEY);
        localStorage.removeItem(STORAGE_USER_EMAIL_EMPTY_SINCE_KEY);
        if (oldEmail) {
          localStorage.removeItem(`vedic_chart_token_${oldEmail}`);
        }
        // Clear hardened HttpOnly session cookie on explicit disconnect
        fetch("/api/auth/session", { method: "DELETE" }).catch(() => {});
      }
    }
    set({ userEmail: clean });
    if (clean && autoSync) {
      get().syncChartsWithDb(clean, true);
    }
  },

  check15DayEmptyVaultPruning: () => {
    if (typeof window === "undefined") return { pruned: false, message: "" };
    const currentEmail = get().userEmail;
    if (!currentEmail) return { pruned: false, message: "No email linked" };

    const chartsCount = get().savedProfiles.length;
    if (chartsCount > 0) {
      localStorage.removeItem(STORAGE_USER_EMAIL_EMPTY_SINCE_KEY);
      return { pruned: false, message: "Vault active with charts" };
    }

    const rawEmpty = localStorage.getItem(STORAGE_USER_EMAIL_EMPTY_SINCE_KEY);
    const emptySince = rawEmpty ? Number(rawEmpty) : Date.now();
    if (!rawEmpty) {
      localStorage.setItem(STORAGE_USER_EMAIL_EMPTY_SINCE_KEY, String(emptySince));
    }

    const { isPruned, daysRemaining } = evaluate15DayEmptyVaultRetention(emptySince, chartsCount);
    if (isPruned) {
      localStorage.removeItem(STORAGE_USER_EMAIL_KEY);
      localStorage.removeItem(STORAGE_USER_EMAIL_LINKED_AT_KEY);
      localStorage.removeItem(STORAGE_USER_EMAIL_EMPTY_SINCE_KEY);
      localStorage.removeItem(`vedic_chart_token_${currentEmail.toLowerCase().trim()}`);
      set({ userEmail: null });
      console.log(`[Vault 15-Day Retention] Pruned empty email '${currentEmail}' after 15 days of zero saved charts.`);
      return {
        pruned: true,
        message: `Empty vault email '${currentEmail}' was automatically deleted after 15 days of zero saved charts.`,
      };
    }

    return {
      pruned: false,
      message: `Vault has 0 saved charts. Empty email connections are automatically deleted after 15 days (${daysRemaining} day${daysRemaining === 1 ? "" : "s"} remaining).`,
    };
  },

  run24HourCacheCleanup: async (force = false) => {
    if (typeof window === "undefined") {
      return { cleaned: false, message: "Window undefined" };
    }

    // 15-Day Empty Vault Auto-Pruning Check
    const pruneResult = get().check15DayEmptyVaultPruning();
    if (pruneResult.pruned) {
      console.log("[run24HourCacheCleanup]", pruneResult.message);
    }

    const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;
    const now = Date.now();
    const rawLast = localStorage.getItem(STORAGE_LAST_CACHE_CLEANUP_KEY);
    const lastTime = rawLast ? Number(rawLast) : 0;
    const isDue = force || !lastTime || (now - lastTime >= TWENTY_FOUR_HOURS_MS);

    if (!isDue) {
      return {
        cleaned: false,
        message: `Cache is fresh. Next 24h cleanup in ${Math.round((TWENTY_FOUR_HOURS_MS - (now - lastTime)) / (60 * 1000))} minutes.`,
      };
    }

    try {
      // 1. Purge Browser CacheStorage (PWA / Assets cache)
      if ("caches" in window) {
        const cacheKeys = await window.caches.keys();
        await Promise.all(cacheKeys.map((k) => window.caches.delete(k)));
      }

      // 2. Notify Service Worker if available
      if ("serviceWorker" in navigator && navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage({ type: "CLEAR_CACHE_24H" });
      }

      // 3. Invalidate temporary transient keys
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && (key.startsWith("vedic_transient_") || key.startsWith("vedic_cache_"))) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k));

      // 4. Auto-sync profiles with Cloud DB if email is linked
      const currentEmail = get().userEmail;
      if (currentEmail) {
        await get().syncChartsWithDb(currentEmail, false);
      }

      // 5. Update timestamp
      localStorage.setItem(STORAGE_LAST_CACHE_CLEANUP_KEY, String(now));

      console.log("[PurohitJI AI] 24-Hour Cache Invalidation successfully executed across all connected device storage.");
      return {
        cleaned: true,
        message: "24-Hour cache invalidation completed. Device storage synchronized with cloud vault.",
      };
    } catch (err: any) {
      console.warn("24h cache cleanup warning:", err);
      return { cleaned: false, message: err?.message || "Cleanup failed" };
    }
  },

  syncChartsWithDb: async (customEmail?: string, autoLoad: boolean = true) => {
    const targetEmail = customEmail || get().userEmail;
    if (!targetEmail || typeof window === "undefined") return [];

    set({ isSyncingDb: true });
    try {
      // Acquire HMAC-signed identity token for stateless authorization
      let token = await getOrFetchEmailToken(targetEmail);
      const url = `/api/charts?email=${encodeURIComponent(targetEmail)}&_t=${Date.now()}`;
      let res = await fetch(url, {
        headers: token ? { "x-chart-token": token } : {},
        cache: "no-store",
      });
      if (res.status === 401) {
        token = await getOrFetchEmailToken(targetEmail, { forceRefresh: true });
        res = await fetch(url, {
          headers: token ? { "x-chart-token": token } : {},
          cache: "no-store",
        });
      }
      if (res.ok) {
        const data = await res.json();
        if (data.charts && Array.isArray(data.charts)) {
          const dbProfiles: BirthProfile[] = data.charts.map((c: any) => ({
            id: c.id,
            userEmail: c.userEmail,
            name: c.name,
            gender: c.gender || "male",
            dateIso: c.dateIso,
            dob: c.dob,
            time: c.time,
            location: c.location,
            ayanamsha: (c.ayanamsha as AyanamshaType) || "Lahiri",
            houseSystem: (c.houseSystem as HouseSystem) || "WholeSign",
            isDefault: Boolean(c.isDefault),
            notes: c.notes,
            savedAt: new Date(c.updatedAt || c.createdAt).getTime(),
          }));

          // Merge DB profiles with local profiles
          const localProfiles = getStoredProfiles();
          const mergedMap = new Map<string, BirthProfile>();

          // DB profiles take highest precedence
          dbProfiles.forEach((p) => mergedMap.set(p.id, p));
          localProfiles.forEach((p) => {
            if (!mergedMap.has(p.id)) mergedMap.set(p.id, p);
          });

          const mergedList = Array.from(mergedMap.values()).sort((a, b) => b.savedAt - a.savedAt);
          saveProfilesToStorage(mergedList);
          set({ savedProfiles: mergedList, isSyncingDb: false });

          // Keep activeProfileId synced if the currently loaded chart matches a synced DB profile
          const curActiveId = get().activeProfileId;
          const curActiveName = get().activeProfileName;
          if (!curActiveId && curActiveName && !get().isLive) {
            const matchedSynced = mergedList.find(
              (p) =>
                p.name === curActiveName &&
                Math.floor(new Date(p.dateIso).getTime() / 1000) ===
                  Math.floor(get().currentDate.getTime() / 1000)
            );
            if (matchedSynced) {
              set({ activeProfileId: matchedSynced.id });
            }
          }

          // 15-Day Retention Tracking: Only evaluate AFTER cloud DB confirms chart count
          if (mergedList.length > 0) {
            localStorage.removeItem(STORAGE_USER_EMAIL_EMPTY_SINCE_KEY);
          } else {
            const rawEmpty = localStorage.getItem(STORAGE_USER_EMAIL_EMPTY_SINCE_KEY);
            if (!rawEmpty) {
              localStorage.setItem(STORAGE_USER_EMAIL_EMPTY_SINCE_KEY, String(Date.now()));
            }
            get().check15DayEmptyVaultPruning();
          }

          // Auto-load profile into active view if autoLoad is requested and profiles exist
          if (autoLoad && dbProfiles.length > 0) {
            const profileToLoad = dbProfiles.find((p) => p.isDefault) || dbProfiles[0];
            if (profileToLoad) {
              get().loadProfile(profileToLoad);
            }
          } else if (autoLoad && mergedList.length > 0) {
            const profileToLoad = mergedList.find((p) => p.isDefault) || mergedList[0];
            if (profileToLoad) {
              get().loadProfile(profileToLoad);
            }
          }

          return mergedList;
        }
      } else {
        if (res.status === 401 && token) {
          localStorage.removeItem(`vedic_chart_token_${targetEmail.toLowerCase().trim()}`);
        }
        console.warn(`[syncChartsWithDb] Server returned status ${res.status}`);
      }
    } catch (err) {
      console.warn("Could not sync with DB:", err);
    } finally {
      set({ isSyncingDb: false });
    }
    return get().savedProfiles;
  },

  setDate: (date) => {
    const { location, ayanamsha, houseSystem, nodeType, activeProfileId, activeProfileName, gender, isPlaying, cachedDobs } = get();
    const resolvedLocation = resolveLocationForInstant(location, date);
    if (!isPlaying) {
      saveActiveChartToStorage(date, resolvedLocation, ayanamsha, activeProfileName, gender, activeProfileId);
    }
    const matched = !isPlaying
      ? cachedDobs.find((e) => isCachedDobMatch(e, date, resolvedLocation, gender, false))
      : null;
    set({
      isLive: false,
      currentDate: date,
      location: resolvedLocation,
      activeCachedDobId: matched?.id ?? null,
      ephemeris: calculateVedicEphemeris(date, resolvedLocation, ayanamsha, houseSystem, nodeType),
    });
    syncGlobalLiveInterval(get, set);
  },

  recordCachedDob: (options = {}) => {
    const state = get();
    const targetDate = options.date ?? state.currentDate;
    const targetLoc = options.location ?? state.location;
    const targetGender = options.gender ?? state.gender;
    const targetAya = options.ayanamsha ?? state.ayanamsha;
    const targetName =
      options.profileName !== undefined
        ? options.profileName
        : state.activeProfileName;

    const entry = createCachedDobEntry({
      date: targetDate,
      location: targetLoc,
      ayanamsha: targetAya,
      gender: targetGender,
      profileName: targetName,
    });
    if (!entry) return null;

    const nextList = upsertCachedDob(state.cachedDobs, entry);
    const savedEntry = nextList[0] || entry;
    saveCachedDobsToStorage(nextList);
    set({
      cachedDobs: nextList,
      activeCachedDobId: savedEntry.id,
    });
    return savedEntry;
  },

  applyDobDateTime: (date, options = {}) => {
    if (!(date instanceof Date) || !Number.isFinite(date.getTime())) {
      return null;
    }
    const state = get();
    const nextLoc = resolveLocationForInstant(options.location ?? state.location, date);
    const nextGender = options.gender ?? state.gender;
    const nextProfileName =
      options.profileName !== undefined ? options.profileName : null;

    const entry = createCachedDobEntry({
      date,
      location: nextLoc,
      ayanamsha: state.ayanamsha,
      gender: nextGender,
      profileName: nextProfileName,
    });

    let nextList = state.cachedDobs;
    let nextActiveCachedId: string | null = null;
    if (entry) {
      nextList = upsertCachedDob(state.cachedDobs, entry);
      nextActiveCachedId = (nextList[0] || entry).id;
      saveCachedDobsToStorage(nextList);
    }

    const effectiveProfileName =
      nextProfileName || (nextList[0]?.signature === entry?.signature ? nextList[0]?.profileName || null : null);

    saveActiveChartToStorage(date, nextLoc, state.ayanamsha, effectiveProfileName, nextGender, null);
    set({
      isLive: false,
      isPlaying: false,
      currentDate: date,
      location: nextLoc,
      gender: nextGender,
      activeProfileId: null,
      activeProfileName: effectiveProfileName,
      cachedDobs: nextList,
      activeCachedDobId: nextActiveCachedId,
      chartRotationHouse: 1,
      chartReferenceLagna: null,
      ephemeris: calculateVedicEphemeris(date, nextLoc, state.ayanamsha, state.houseSystem, state.nodeType),
    });
    syncGlobalLiveInterval(get, set);
    return nextList[0] || entry;
  },

  loadCachedDob: (entry) => {
    const date = new Date(entry.dateIso);
    if (!Number.isFinite(date.getTime())) return;
    const { houseSystem, nodeType, savedProfiles } = get();
    const loc = entry.location;
    const aya = entry.ayanamsha || "Lahiri";
    const profGender = entry.gender || "male";
    const cleanProfileName = entry.profileName || null;
    const matchedSavedProfile = cleanProfileName
      ? savedProfiles.find(
          (p) =>
            p.name === cleanProfileName &&
            Math.floor(new Date(p.dateIso).getTime() / 1000) === Math.floor(date.getTime() / 1000)
        ) || null
      : null;

    saveActiveChartToStorage(date, loc, aya, cleanProfileName, profGender, matchedSavedProfile?.id ?? null);

    set({
      isLive: false,
      isPlaying: false,
      currentDate: date,
      location: loc,
      ayanamsha: aya,
      gender: profGender,
      activeProfileId: matchedSavedProfile?.id ?? null,
      activeProfileName: cleanProfileName,
      activeCachedDobId: entry.id,
      chartRotationHouse: 1,
      chartReferenceLagna: null,
      ephemeris: calculateVedicEphemeris(date, loc, aya, houseSystem, nodeType),
    });
    syncGlobalLiveInterval(get, set);
  },

  removeCachedDobById: (id) => {
    const { cachedDobs, activeCachedDobId } = get();
    const nextList = removeCachedDob(cachedDobs, id);
    saveCachedDobsToStorage(nextList);
    set({
      cachedDobs: nextList,
      activeCachedDobId: activeCachedDobId === id ? null : activeCachedDobId,
    });
  },

  clearCachedDobs: () => {
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(STORAGE_RECENT_DOBS_KEY, JSON.stringify([]));
      } catch (_) {}
    }
    set({ cachedDobs: [], activeCachedDobId: null });
  },

  setIsLive: (isLive: boolean) => {
    if (isLive) {
      const liveNow = new Date();
      const { location, ayanamsha, houseSystem, nodeType } = get();
      set({
        isLive: true,
        isPlaying: false,
        currentDate: liveNow,
        activeProfileId: null,
        activeProfileName: "🔴 Live Transit (Now)",
        activeCachedDobId: null,
        ephemeris: calculateVedicEphemeris(liveNow, location, ayanamsha, houseSystem, nodeType),
      });
    } else {
      set({ isLive: false });
    }
    syncGlobalLiveInterval(get, set);
  },

  tickLive: () => {
    const { isLive, isPlaying, location, ayanamsha, houseSystem, nodeType } = get();
    if (!isLive || isPlaying) return;
    const liveNow = new Date();
    set({
      currentDate: liveNow,
      ephemeris: calculateVedicEphemeris(liveNow, location, ayanamsha, houseSystem, nodeType),
    });
  },

  stepTime: (amount, unit) => {
    const { currentDate, location, setDate } = get();
    const { nextDate, resolvedLocation } = stepCivilDate(currentDate, amount, unit, location);
    if (resolvedLocation !== location) {
      set({ location: resolvedLocation });
    }
    setDate(nextDate);
  },

  setLocation: (loc) => {
    const state = get();
    const resolvedLoc = state.isLive ? loc : resolveLocationForInstant(loc, state.currentDate);
    const refined = maybeRefineRecentCachedDob(state, { location: resolvedLoc });
    saveActiveChartToStorage(state.currentDate, resolvedLoc, state.ayanamsha, state.activeProfileName, state.gender, state.activeProfileId);
    set({
      location: resolvedLoc,
      cachedDobs: refined.cachedDobs,
      activeCachedDobId: refined.activeCachedDobId,
      ephemeris: calculateVedicEphemeris(state.currentDate, resolvedLoc, state.ayanamsha, state.houseSystem, state.nodeType),
    });
  },

  setAyanamsha: (ayanamsha) => {
    const { currentDate, location, houseSystem, nodeType, activeProfileId, activeProfileName, gender } = get();
    saveActiveChartToStorage(currentDate, location, ayanamsha, activeProfileName, gender, activeProfileId);
    set({
      ayanamsha,
      ephemeris: calculateVedicEphemeris(currentDate, location, ayanamsha, houseSystem, nodeType),
    });
  },

  setHouseSystem: (houseSystem) => {
    const { currentDate, location, ayanamsha, nodeType } = get();
    set({
      houseSystem,
      ephemeris: calculateVedicEphemeris(currentDate, location, ayanamsha, houseSystem, nodeType),
    });
  },

  setNodeType: (nodeType) => {
    const { currentDate, location, ayanamsha, houseSystem } = get();
    set({
      nodeType,
      ephemeris: calculateVedicEphemeris(currentDate, location, ayanamsha, houseSystem, nodeType),
    });
  },

  setGender: (gender) => {
    const state = get();
    const refined = maybeRefineRecentCachedDob(state, { gender });
    saveActiveChartToStorage(state.currentDate, state.location, state.ayanamsha, state.activeProfileName, gender, state.activeProfileId);
    set({
      gender,
      cachedDobs: refined.cachedDobs,
      activeCachedDobId: refined.activeCachedDobId,
    });
  },

  setMatchmakingBoy: (data) => {
    const { matchmaking } = get();
    const updated: MatchmakingStoreState = {
      ...matchmaking,
      boy: { ...matchmaking.boy, ...data },
    };
    saveMatchmakingToStorage(updated);
    set({ matchmaking: updated });
  },

  setMatchmakingGirl: (data) => {
    const { matchmaking } = get();
    const updated: MatchmakingStoreState = {
      ...matchmaking,
      girl: { ...matchmaking.girl, ...data },
    };
    saveMatchmakingToStorage(updated);
    set({ matchmaking: updated });
  },

  togglePlay: () => {
    const nextPlaying = !get().isPlaying;
    set({
      isPlaying: nextPlaying,
      isLive: nextPlaying ? false : get().isLive,
    });
    syncGlobalLiveInterval(get, set);
  },
  setPlaySpeed: (playSpeed) => set({ playSpeed }),
  setShowModernPlanets: (showModernPlanets) => set({ showModernPlanets }),
  setShowUpagrahas: (showUpagrahas) => set({ showUpagrahas }),
  setViewMode: (viewMode) => set({ viewMode }),
  setSelectedEntityId: (selectedEntityId) => set({ selectedEntityId }),
  setInspectorEntityId: (inspectorEntityId) => set({ inspectorEntityId }),
  setChartRotationHouse: (chartRotationHouse) => {
    const currentRef = get().chartReferenceLagna;
    if (currentRef && currentRef.house !== chartRotationHouse) {
      set({ chartRotationHouse, chartReferenceLagna: null });
    } else {
      set({ chartRotationHouse });
    }
  },
  setChartReferenceLagna: (lagna) => {
    if (!lagna) {
      set({ chartRotationHouse: 1, chartReferenceLagna: null });
    } else {
      set({
        chartRotationHouse: lagna.house || 1,
        chartReferenceLagna: lagna,
      });
    }
  },
  resetChartRotation: () => set({ chartRotationHouse: 1, chartReferenceLagna: null }),

  recompute: () => {
    const { currentDate, location, ayanamsha, houseSystem, nodeType } = get();
    set({
      ephemeris: calculateVedicEphemeris(currentDate, location, ayanamsha, houseSystem, nodeType),
    });
  },

  saveProfile: async (name, isDefault = false, profGender, email, notes) => {
    const { currentDate, location, ayanamsha, houseSystem, savedProfiles, gender, userEmail } = get();
    const cleanName = name.trim() || "Saved Birth Chart";
    const chosenGender = profGender || gender;
    const effectiveEmail = email?.trim().toLowerCase() || userEmail;

    const id = "knd_" + Date.now() + "_" + Math.random().toString(36).substring(2, 6);
    const { dob, time } = formatProfileDobAndTime(currentDate, location);

    const newProfile: BirthProfile = {
      id,
      userEmail: effectiveEmail || undefined,
      name: cleanName,
      dateIso: currentDate.toISOString(),
      dob,
      time,
      location: { ...location },
      ayanamsha,
      houseSystem,
      gender: chosenGender,
      isDefault,
      notes,
      savedAt: Date.now(),
    };

    let updatedList = isDefault
      ? savedProfiles.map((p) => ({ ...p, isDefault: false }))
      : [...savedProfiles];

    updatedList = [newProfile, ...updatedList];
    saveProfilesToStorage(updatedList);
    saveActiveChartToStorage(currentDate, location, ayanamsha, cleanName, chosenGender, id);

    set({
      savedProfiles: updatedList,
      activeProfileId: id,
      activeProfileName: cleanName,
      gender: chosenGender,
      userEmail: effectiveEmail || userEmail,
    });
    get().recordCachedDob({
      date: currentDate,
      location,
      ayanamsha,
      gender: chosenGender,
      profileName: cleanName,
    });

    if (effectiveEmail && typeof window !== "undefined") {
      localStorage.setItem(STORAGE_USER_EMAIL_KEY, effectiveEmail);
      localStorage.removeItem(STORAGE_USER_EMAIL_EMPTY_SINCE_KEY);

      const res = await fetchWithChartAuth(effectiveEmail, "/api/charts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          userEmail: effectiveEmail,
          name: cleanName,
          gender: chosenGender,
          dateIso: currentDate.toISOString(),
          location,
          ayanamsha,
          houseSystem,
          isDefault,
          notes,
        }),
      });

      const resData = await res.json().catch(() => ({}));
      if (!res.ok) {
        // Roll back local optimistic entry on server rejection (e.g. 409 duplicate or 401/500)
        const rollbackList = get().savedProfiles.filter((p) => p.id !== id);
        saveProfilesToStorage(rollbackList);
        set({
          savedProfiles: rollbackList,
          activeProfileId: get().activeProfileId === id ? null : get().activeProfileId,
        });
        const err: any = new Error(
          resData?.message || resData?.error || "Failed to save birth chart to cloud database."
        );
        if (resData?.alreadyExists) err.alreadyExists = true;
        throw err;
      }

      if (resData?.chart) {
        const syncedProfile: BirthProfile = {
          ...newProfile,
          id: resData.chart.id || id,
          dob: resData.chart.dob || dob,
          time: resData.chart.time || time,
          dateIso: resData.chart.dateIso || newProfile.dateIso,
          userEmail: resData.chart.userEmail || effectiveEmail,
          isDefault: resData.chart.isDefault !== undefined ? Boolean(resData.chart.isDefault) : isDefault,
          savedAt: Date.now(),
        };
        const syncedList = get().savedProfiles.map((p) => (p.id === id ? syncedProfile : p));
        saveProfilesToStorage(syncedList);
        set({ savedProfiles: syncedList });
        return syncedProfile;
      }
    }

    return newProfile;
  },

  updateProfile: async (profileId, updates) => {
    const state = get();
    const existing = state.savedProfiles.find((p) => p.id === profileId);
    if (!existing) {
      throw new Error("Saved chart not found.");
    }

    const nextName =
      updates.name !== undefined
        ? updates.name.trim() || existing.name
        : existing.name;
    const nextDateIso = updates.dateIso ?? existing.dateIso;
    const nextDate = new Date(nextDateIso);
    if (!Number.isFinite(nextDate.getTime())) {
      throw new Error("Invalid birth date/time.");
    }
    const nextLocation: GeoLocation = updates.location
      ? { ...updates.location }
      : { ...existing.location };
    const nextGender: "male" | "female" =
      updates.gender === "female"
        ? "female"
        : updates.gender === "male"
        ? "male"
        : existing.gender || "male";
    const nextAyanamsha: AyanamshaType = updates.ayanamsha || existing.ayanamsha || "Lahiri";
    const nextHouseSystem: HouseSystem =
      updates.houseSystem || existing.houseSystem || state.houseSystem || "WholeSign";
    const nextIsDefault =
      updates.isDefault !== undefined ? updates.isDefault : Boolean(existing.isDefault);
    const nextNotes =
      updates.notes !== undefined
        ? updates.notes.trim() || undefined
        : existing.notes;

    const { dob, time } = formatProfileDobAndTime(nextDate, nextLocation);
    const canonicalDateIso = nextDate.toISOString();
    const effectiveEmail = existing.userEmail?.trim().toLowerCase() || state.userEmail?.trim().toLowerCase();

    let serverChart: any = null;
    if (effectiveEmail && typeof window !== "undefined") {
      const payload = {
        id: profileId,
        userEmail: effectiveEmail,
        name: nextName,
        gender: nextGender,
        dateIso: canonicalDateIso,
        location: nextLocation,
        ayanamsha: nextAyanamsha,
        houseSystem: nextHouseSystem,
        isDefault: nextIsDefault,
        notes: nextNotes,
      };

      let res = await fetchWithChartAuth(effectiveEmail, "/api/charts", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      // If an older local-only chart was edited after linking an email vault, persist it to DB seamlessly
      if (res.status === 404 && !existing.userEmail) {
        res = await fetchWithChartAuth(effectiveEmail, "/api/charts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...payload, forceOverwrite: true }),
        });
      }

      const resData = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(resData?.error || resData?.message || "Failed to update saved chart in database.");
      }
      serverChart = resData?.chart || null;
    }

    const updatedProfile: BirthProfile = {
      ...existing,
      id: profileId,
      userEmail: serverChart?.userEmail || effectiveEmail || existing.userEmail,
      name: serverChart?.name || nextName,
      gender: serverChart?.gender || nextGender,
      dateIso: serverChart?.dateIso || canonicalDateIso,
      dob: serverChart?.dob || dob,
      time: serverChart?.time || time,
      location: serverChart?.location || nextLocation,
      ayanamsha: (serverChart?.ayanamsha as AyanamshaType) || nextAyanamsha,
      houseSystem: (serverChart?.houseSystem as HouseSystem) || nextHouseSystem,
      isDefault:
        serverChart?.isDefault !== undefined ? Boolean(serverChart.isDefault) : nextIsDefault,
      notes: serverChart?.notes !== undefined ? serverChart.notes : nextNotes,
      savedAt: Date.now(),
    };

    const nextProfiles = state.savedProfiles.map((p) => {
      if (p.id === profileId) return updatedProfile;
      return updatedProfile.isDefault ? { ...p, isDefault: false } : p;
    });
    saveProfilesToStorage(nextProfiles);

    const isEditingCurrentlyOpen =
      state.activeProfileId === profileId ||
      (!state.activeProfileId && state.activeProfileName === existing.name && !state.isLive);

    if (isEditingCurrentlyOpen) {
      const updatedDateObj = new Date(updatedProfile.dateIso);
      saveActiveChartToStorage(
        updatedDateObj,
        updatedProfile.location,
        updatedProfile.ayanamsha,
        updatedProfile.name,
        updatedProfile.gender || "male",
        updatedProfile.id
      );

      set({
        savedProfiles: nextProfiles,
        isLive: false,
        isPlaying: false,
        currentDate: updatedDateObj,
        location: updatedProfile.location,
        ayanamsha: updatedProfile.ayanamsha,
        houseSystem: updatedProfile.houseSystem || state.houseSystem,
        gender: updatedProfile.gender || "male",
        activeProfileId: updatedProfile.id,
        activeProfileName: updatedProfile.name,
        chartRotationHouse: 1,
        chartReferenceLagna: null,
        ephemeris: calculateVedicEphemeris(
          updatedDateObj,
          updatedProfile.location,
          updatedProfile.ayanamsha,
          updatedProfile.houseSystem || state.houseSystem,
          state.nodeType
        ),
      });
      get().recordCachedDob({
        date: updatedDateObj,
        location: updatedProfile.location,
        ayanamsha: updatedProfile.ayanamsha,
        gender: updatedProfile.gender || "male",
        profileName: updatedProfile.name,
      });
      syncGlobalLiveInterval(get, set);
    } else {
      set({ savedProfiles: nextProfiles });
    }

    return updatedProfile;
  },

  loadProfile: (profile) => {
    const { houseSystem, nodeType, cachedDobs } = get();
    const date = new Date(profile.dateIso);
    const loc = profile.location;
    const aya = profile.ayanamsha || "Lahiri";
    const nextHouseSys = profile.houseSystem || houseSystem;
    const profGender = profile.gender || "male";

    saveActiveChartToStorage(date, loc, aya, profile.name, profGender, profile.id);
    const matchedCached = cachedDobs.find((e) => isCachedDobMatch(e, date, loc, profGender, false));

    set({
      isLive: false,
      currentDate: date,
      location: loc,
      ayanamsha: aya,
      houseSystem: nextHouseSys,
      activeProfileId: profile.id,
      activeProfileName: profile.name,
      activeCachedDobId: matchedCached?.id ?? null,
      gender: profGender,
      chartRotationHouse: 1,
      chartReferenceLagna: null,
      ephemeris: calculateVedicEphemeris(date, loc, aya, nextHouseSys, nodeType),
    });
    syncGlobalLiveInterval(get, set);
  },

  deleteProfile: async (profileId) => {
    const { savedProfiles, userEmail, activeProfileId } = get();
    const target = savedProfiles.find((p) => p.id === profileId);
    const updatedList = savedProfiles.filter((p) => p.id !== profileId);
    saveProfilesToStorage(updatedList);
    set({
      savedProfiles: updatedList,
      activeProfileId: activeProfileId === profileId ? null : activeProfileId,
    });

    const effectiveEmail = target?.userEmail || userEmail;
    if (effectiveEmail && typeof window !== "undefined") {
      try {
        await fetchWithChartAuth(
          effectiveEmail,
          `/api/charts?id=${encodeURIComponent(profileId)}&email=${encodeURIComponent(effectiveEmail)}`,
          { method: "DELETE" }
        );
      } catch (e) {
        console.warn("Failed to delete from DB:", e);
      }
    }
  },

  resetToLiveTransit: (customLocation?: GeoLocation) => {
    const { location, ayanamsha, houseSystem, nodeType } = get();
    const liveNow = new Date();
    const targetLoc = customLocation || location;
    set({
      isLive: true,
      isPlaying: false,
      currentDate: liveNow,
      location: targetLoc,
      activeProfileId: null,
      activeProfileName: "🔴 Live Transit (Now)",
      activeCachedDobId: null,
      chartRotationHouse: 1,
      chartReferenceLagna: null,
      ephemeris: calculateVedicEphemeris(liveNow, targetLoc, ayanamsha, houseSystem, nodeType),
    });
    syncGlobalLiveInterval(get, set);
  },

  initFromStorage: () => {
    if (typeof window === "undefined") return;
    try {
      const profiles = getStoredProfiles();
      const rawRecentDobs = localStorage.getItem(STORAGE_RECENT_DOBS_KEY);
      let recentDobs = parseStoredCachedDobs(rawRecentDobs);
      const storedMatchmaking = getStoredMatchmaking();
      const storedEmail = localStorage.getItem(STORAGE_USER_EMAIL_KEY);
      const rawActive = localStorage.getItem(STORAGE_ACTIVE_KEY);

      let targetDate: Date = defaultDate;
      let targetLoc: GeoLocation = defaultLocation;
      let targetAya: AyanamshaType = defaultAyanamsha;
      let targetProfileId: string | null = null;
      let targetProfileName: string | null = null;
      let targetGender: "male" | "female" = "male";

      if (rawActive) {
        const parsed = JSON.parse(rawActive);
        if (parsed.dateIso) targetDate = new Date(parsed.dateIso);
        if (parsed.location) targetLoc = parsed.location;
        if (parsed.ayanamsha) targetAya = parsed.ayanamsha;
        if (parsed.profileName) targetProfileName = parsed.profileName;
        if (parsed.activeProfileId) targetProfileId = parsed.activeProfileId;
        if (parsed.gender) targetGender = parsed.gender;
      } else {
        const defaultProf = profiles.find((p) => p.isDefault) || profiles[0];
        if (defaultProf) {
          targetDate = new Date(defaultProf.dateIso);
          targetLoc = defaultProf.location;
          targetAya = defaultProf.ayanamsha || "Lahiri";
          targetProfileId = defaultProf.id;
          targetProfileName = defaultProf.name;
          if (defaultProf.gender) targetGender = defaultProf.gender;
        } else {
          // First-time visitor: Real-time current live date & localized observer location
          targetDate = new Date();
          targetLoc = resolveInitialLiveLocation();
          targetProfileName = "🔴 Live Transit (Now)";
        }
      }

      const isTargetLive = targetProfileName === "🔴 Live Transit (Now)";
      if (!isTargetLive && !targetProfileId && targetProfileName) {
        const matchedSaved = profiles.find(
          (p) =>
            p.name === targetProfileName &&
            Math.floor(new Date(p.dateIso).getTime() / 1000) ===
              Math.floor(targetDate.getTime() / 1000)
        );
        if (matchedSaved) targetProfileId = matchedSaved.id;
      }
      if (isTargetLive) targetProfileId = null;

      // On first upgrade for a user who already had an active non-live DOB, seed recent DOB history
      if (rawRecentDobs === null && rawActive && !isTargetLive) {
        const seeded = createCachedDobEntry({
          date: targetDate,
          location: targetLoc,
          ayanamsha: targetAya,
          gender: targetGender,
          profileName: targetProfileName,
        });
        if (seeded) {
          recentDobs = [seeded];
          saveCachedDobsToStorage(recentDobs);
        }
      }

      const matchedCached = !isTargetLive
        ? recentDobs.find((e) => isCachedDobMatch(e, targetDate, targetLoc, targetGender, false)) || null
        : null;

      const { houseSystem, nodeType } = get();
      set({
        savedProfiles: profiles,
        cachedDobs: recentDobs,
        activeCachedDobId: matchedCached?.id ?? null,
        isLive: isTargetLive,
        currentDate: targetDate,
        location: targetLoc,
        ayanamsha: targetAya,
        activeProfileId: targetProfileId,
        activeProfileName: targetProfileName,
        gender: targetGender,
        userEmail: storedEmail || null,
        matchmaking: storedMatchmaking,
        ephemeris: calculateVedicEphemeris(targetDate, targetLoc, targetAya, houseSystem, nodeType),
      });
      syncGlobalLiveInterval(get, set);

      // For first-time users, asynchronously refine to high-precision device GPS if permitted
      if (!rawActive && profiles.length === 0) {
        detectLiveBrowserLocation()
          .then((geo) => {
            if (geo) {
              const current = get();
              if (current.activeProfileName === "🔴 Live Transit (Now)" || !current.activeProfileName) {
                const liveNow = new Date();
                set({
                  currentDate: liveNow,
                  location: geo,
                  activeProfileName: "🔴 Live Transit (Now)",
                  ephemeris: calculateVedicEphemeris(
                    liveNow,
                    geo,
                    current.ayanamsha,
                    current.houseSystem,
                    current.nodeType
                  ),
                });
              }
            }
          })
          .catch(() => {});
      }

      // Background sync from DB if email is available; otherwise try restoring from HttpOnly session cookie
      if (storedEmail) {
        get().syncChartsWithDb(storedEmail);
      } else {
        fetch("/api/auth/session", { cache: "no-store" })
          .then((res) => (res.ok ? res.json() : null))
          .then((data) => {
            if (data?.authenticated && typeof data.email === "string" && data.email.trim()) {
              const restored = data.email.trim().toLowerCase();
              if (!get().userEmail) {
                localStorage.setItem(STORAGE_USER_EMAIL_KEY, restored);
                set({ userEmail: restored });
                get().syncChartsWithDb(restored, !rawActive || isTargetLive);
              }
            }
          })
          .catch(() => {});
      }
    } catch (_) {}
  },

}));
