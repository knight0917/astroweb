import { POPULAR_CITIES } from "../engine/constants";
import { resolveTimezoneOffset } from "../engine/timeUtils";
import type { GeoLocation } from "../engine/types";

function buildTimezoneFallbackLocation(now: Date): GeoLocation {
  const tz = -now.getTimezoneOffset() / 60;
  const tzName = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  const tzCity = tzName ? tzName.split("/").pop()?.replace(/_/g, " ") || "Current City" : "Local";

  const matched =
    POPULAR_CITIES.find((c) => Math.abs(resolveTimezoneOffset(c) - tz) < 0.1) || POPULAR_CITIES[0];

  return {
    cityName: tzCity,
    country: matched.country || "Local Timezone",
    latitude: matched.latitude,
    longitude: matched.longitude,
    elevation: matched.elevation || 0,
    timezoneOffsetHours: tz,
    ianaTimezone: tzName || matched.ianaTimezone,
  };
}

/**
 * Snaps ephemeris state to the live current instant and resolves the user's current
 * device GPS location (falling back gracefully to browser timezone city).
 */
export function snapToLiveNow(
  setLocation: (loc: GeoLocation) => void,
  resetToLiveTransit: (customLocation?: GeoLocation) => void
): void {
  const now = new Date();
  resetToLiveTransit();

  if (typeof navigator !== "undefined" && navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        const elev = pos.coords.altitude || 0;
        const tz = -now.getTimezoneOffset() / 60;

        let resolvedCity = "Current Location";
        let resolvedCountry = "Device GPS";

        try {
          const res = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`
          );
          if (res.ok) {
            const data = await res.json();
            resolvedCity =
              data.city || data.locality || data.principalSubdivision || "Current Location";
            resolvedCountry = data.countryName || "Local";
          }
        } catch (_) {}

        const liveLoc: GeoLocation = {
          cityName: resolvedCity,
          country: resolvedCountry,
          latitude: lat,
          longitude: lon,
          elevation: elev,
          timezoneOffsetHours: tz,
        };

        setLocation(liveLoc);
        resetToLiveTransit(liveLoc);
      },
      () => {
        const fallbackLoc = buildTimezoneFallbackLocation(now);
        setLocation(fallbackLoc);
        resetToLiveTransit(fallbackLoc);
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  } else {
    const fallbackLoc = buildTimezoneFallbackLocation(now);
    setLocation(fallbackLoc);
    resetToLiveTransit(fallbackLoc);
  }
}
