"use client";

import React, { useEffect, useRef, useState, useMemo } from "react";
import { createPortal } from "react-dom";
import { BirthProfile, useAstroStore } from "../store/useAstroStore";
import { GeoLocation } from "../engine/types";
import { POPULAR_CITIES } from "../engine/constants";
import { PlaceAutocompleteInput } from "./PlaceAutocompleteInput";

import { isCachedDobMatch } from "../lib/dobCache";
import { CachedDobChips } from "./CachedDobChips";
import EditChartModal from "./EditChartModal";
import {
  civilPartsToUtcDate,
  formatUtcDateToLocalParts,
  resolveLocationForInstant,
  resolveTimezoneOffset,
} from "../engine/timeUtils";

export default function TimeTravelSlider() {
  const {
    currentDate,
    isPlaying,
    playSpeed,
    location,
    setLocation,
    setDate,
    applyDobDateTime,
    cachedDobs,
    stepTime,
    togglePlay,
    setPlaySpeed,
    savedProfiles,
    activeProfileId,
    activeProfileName,
    saveProfile,
    loadProfile,
    deleteProfile,
    resetToLiveTransit,
    isLive,
    gender,
    setGender,
    userEmail,
    setUserEmail,
    syncChartsWithDb,
    isSyncingDb,
    run24HourCacheCleanup,
    check15DayEmptyVaultPruning,
  } = useAstroStore();

  const [mounted, setMounted] = useState(false);
  const animRef = useRef<number | null>(null);
  const [timeMode, setTimeMode] = useState<"local" | "utc">("local");
  const [isEditing, setIsEditing] = useState(false);
  const [showPickerModal, setShowPickerModal] = useState(false);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [showCoordinatesDropdown, setShowCoordinatesDropdown] = useState(false);
  const [showProfilesDropdown, setShowProfilesDropdown] = useState(false);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [editingProfile, setEditingProfile] = useState<BirthProfile | null>(null);
  const [newProfileName, setNewProfileName] = useState("");
  const [saveEmail, setSaveEmail] = useState("");
  const [saveGender, setSaveGender] = useState<"male" | "female">("male");
  const [syncEmailInput, setSyncEmailInput] = useState("");
  const [isSavingChart, setIsSavingChart] = useState(false);
  const [syncConflictMsg, setSyncConflictMsg] = useState<string | null>(null);
  const [saveErrorMsg, setSaveErrorMsg] = useState<string | null>(null);
  const [, setSaveSuccessMsg] = useState<string | null>(null);
  const [syncStatusMsg, setSyncStatusMsg] = useState<string | null>(null);
  const [saveToast, setSaveToast] = useState("");

  // Location Modal form state
  const [cityName, setCityName] = useState(location.cityName || "");
  const [countryName, setCountryName] = useState(location.country || "");
  const [latitude, setLatitude] = useState(location.latitude.toString());
  const [longitude, setLongitude] = useState(location.longitude.toString());
  const [elevation, setElevation] = useState((location.elevation || 0).toString());
  const [timezoneOffset, setTimezoneOffset] = useState(resolveTimezoneOffset(location).toString());
  const [ianaTimezone, setIanaTimezone] = useState<string | undefined>(location.ianaTimezone);
  const [citySearch, setCitySearch] = useState("");
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState("");
  const [dateTimeError, setDateTimeError] = useState("");

  useEffect(() => {
    setMounted(true);
  }, []);

  // Local place date vs UTC date
  const tzOffsetMs = location.timezoneOffsetHours * 3600 * 1000;
  const displayDate = timeMode === "local" ? new Date(currentDate.getTime() + tzOffsetMs) : currentDate;

  // Form input states
  // Form input states
  const [year, setYear] = useState(displayDate.getUTCFullYear().toString());
  const [month, setMonth] = useState((displayDate.getUTCMonth() + 1).toString());
  const [day, setDay] = useState(displayDate.getUTCDate().toString());
  const [hour, setHour] = useState(displayDate.getUTCHours().toString().padStart(2, "0"));
  const [minute, setMinute] = useState(displayDate.getUTCMinutes().toString().padStart(2, "0"));
  const [second, setSecond] = useState(displayDate.getUTCSeconds().toString().padStart(2, "0"));

  // Sync inputs when currentDate or timeMode changes (only if not actively typing)
  useEffect(() => {
    if (!isEditing) {
      const d = timeMode === "local" ? new Date(currentDate.getTime() + tzOffsetMs) : currentDate;
      setYear(d.getUTCFullYear().toString());
      setMonth((d.getUTCMonth() + 1).toString());
      setDay(d.getUTCDate().toString());
      setHour(d.getUTCHours().toString().padStart(2, "0"));
      setMinute(d.getUTCMinutes().toString().padStart(2, "0"));
      setSecond(d.getUTCSeconds().toString().padStart(2, "0"));
    }
  }, [currentDate, timeMode, tzOffsetMs, isEditing]);

  // Sync location form state when location modal opens
  useEffect(() => {
    if (showLocationModal) {
      setCityName(location.cityName || "");
      setCountryName(location.country || "");
      setLatitude(location.latitude.toString());
      setLongitude(location.longitude.toString());
      setElevation((location.elevation || 0).toString());
      setTimezoneOffset(resolveTimezoneOffset(location).toString());
      setIanaTimezone(location.ianaTimezone);
      setCitySearch("");
      setGeoError("");
    }
  }, [showLocationModal, location]);

  const filteredCities = useMemo(() => {
    if (!citySearch.trim()) return POPULAR_CITIES;
    const query = citySearch.toLowerCase();
    return POPULAR_CITIES.filter(
      (c) =>
        c.cityName.toLowerCase().includes(query) ||
        (c.country && c.country.toLowerCase().includes(query))
    );
  }, [citySearch]);

  const handleSelectCity = (c: GeoLocation) => {
    const resolved = resolveLocationForInstant(c, currentDate);
    setCityName(resolved.cityName);
    setCountryName(resolved.country || "");
    setLatitude(resolved.latitude.toString());
    setLongitude(resolved.longitude.toString());
    setElevation((resolved.elevation || 0).toString());
    setTimezoneOffset(resolveTimezoneOffset(resolved).toString());
    setIanaTimezone(resolved.ianaTimezone);
    setGeoError("");
  };

  const handleSaveLocation = (e: React.FormEvent) => {
    e.preventDefault();
    const lat = parseFloat(latitude);
    const lon = parseFloat(longitude);
    const elev = parseFloat(elevation) || 0;
    const tz = parseFloat(timezoneOffset);

    if (isNaN(lat) || lat < -90 || lat > 90) {
      setGeoError("Latitude must be between -90° and +90°");
      return;
    }
    if (isNaN(lon) || lon < -180 || lon > 180) {
      setGeoError("Longitude must be between -180° and +180°");
      return;
    }

    setLocation({
      cityName: cityName.trim() || "Custom Place",
      country: countryName.trim() || undefined,
      latitude: lat,
      longitude: lon,
      elevation: elev,
      timezoneOffsetHours: isNaN(tz) ? lon / 15 : tz,
      ianaTimezone: isNaN(tz) ? undefined : ianaTimezone,
    });

    setShowLocationModal(false);
  };

  // Browser Geolocation GPS
  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      setGeoError("Geolocation is not supported by your browser");
      return;
    }

    setGeoLoading(true);
    setGeoError("");

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        const elev = pos.coords.altitude || 0;
        const tz = -new Date().getTimezoneOffset() / 60;
        const iana = Intl.DateTimeFormat().resolvedOptions().timeZone || undefined;

        setLatitude(lat.toFixed(4));
        setLongitude(lon.toFixed(4));
        setElevation(elev.toFixed(0));
        setTimezoneOffset(tz.toString());
        setIanaTimezone(iana);
        setCityName("My Current GPS Location");
        setCountryName("Local Device");
        setGeoLoading(false);
      },
      (err) => {
        setGeoError(`GPS error: ${err.message}`);
        setGeoLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // Master LIVE NOW handler: snaps to current Date, Time, and Local Place
  const handleLiveNow = () => {
    setIsEditing(false);
    const now = new Date();

    // 1. Immediately reset date and active profile
    resetToLiveTransit();

    // 2. Resolve user's live location via browser GPS / timezone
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
              resolvedCity = data.city || data.locality || data.principalSubdivision || "Current Location";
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
          // If GPS is denied or unavailable, resolve based on browser timezone
          const tz = -now.getTimezoneOffset() / 60;
          const tzName = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
          const tzCity = tzName ? tzName.split("/").pop()?.replace(/_/g, " ") || "Current City" : "Local";

          const matched = POPULAR_CITIES.find(
            (c) => Math.abs(resolveTimezoneOffset(c) - tz) < 0.1
          ) || POPULAR_CITIES[0];

          const fallbackLoc: GeoLocation = {
            cityName: tzCity,
            country: matched.country || "Local Timezone",
            latitude: matched.latitude,
            longitude: matched.longitude,
            elevation: matched.elevation || 0,
            timezoneOffsetHours: tz,
            ianaTimezone: tzName || matched.ianaTimezone,
          };

          setLocation(fallbackLoc);
          resetToLiveTransit(fallbackLoc);
        },
        { enableHighAccuracy: true, timeout: 6000 }
      );
    } else {
      const tz = -now.getTimezoneOffset() / 60;
      const tzName = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
      const tzCity = tzName ? tzName.split("/").pop()?.replace(/_/g, " ") || "Current City" : "Local";

      const matched = POPULAR_CITIES.find(
        (c) => Math.abs(resolveTimezoneOffset(c) - tz) < 0.1
      ) || POPULAR_CITIES[0];

      const fallbackLoc: GeoLocation = {
        cityName: tzCity,
        country: matched.country || "Local Timezone",
        latitude: matched.latitude,
        longitude: matched.longitude,
        elevation: matched.elevation || 0,
        timezoneOffsetHours: tz,
        ianaTimezone: tzName || matched.ianaTimezone,
      };

      setLocation(fallbackLoc);
      resetToLiveTransit(fallbackLoc);
    }
  };

  // Clear inline validation warning whenever user modifies any date/time field
  useEffect(() => {
    if (dateTimeError) setDateTimeError("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [year, month, day, hour, minute, second, showPickerModal]);

  // Apply user edited inputs strictly (no silent Date.UTC overflow; resolves DST)
  const handleApplyDateTime = (): boolean => {
    const y = parseInt(year, 10);
    const m = parseInt(month, 10);
    const d = parseInt(day, 10);
    const h = parseInt(hour, 10);
    const min = parseInt(minute, 10);
    const s = parseInt(second, 10);

    const converted = civilPartsToUtcDate(
      {
        year: y,
        month: m,
        day: d,
        hour: Number.isNaN(h) ? 0 : h,
        minute: Number.isNaN(min) ? 0 : min,
        second: Number.isNaN(s) ? 0 : s,
      },
      location,
      timeMode
    );

    if (!converted) {
      setDateTimeError("Enter a valid calendar date & time (HH:MM:SS).");
      return false;
    }

    setDateTimeError("");
    applyDobDateTime(converted.utcDate, { location: converted.resolvedLocation });
    setIsEditing(false);
    setShowPickerModal(false);
    return true;
  };

  const activeCachedEntry = useMemo(
    () => cachedDobs.find((e) => isCachedDobMatch(e, currentDate, location, gender, isLive)) || null,
    [cachedDobs, currentDate, location, gender, isLive]
  );

  const activeSavedProfile = useMemo(
    () =>
      !isLive && activeProfileId
        ? savedProfiles.find((p) => p.id === activeProfileId) || null
        : null,
    [isLive, activeProfileId, savedProfiles]
  );

  // Continuous animation loop when playing
  useEffect(() => {
    if (!isPlaying) {
      if (animRef.current) cancelAnimationFrame(animRef.current);
      return;
    }

    let lastTime = performance.now();

    const loop = (now: number) => {
      const deltaSec = (now - lastTime) / 1000;
      if (deltaSec >= 0.08) {
        const advanceHours = deltaSec * playSpeed * 24;
        const nextDate = new Date(useAstroStore.getState().currentDate.getTime() + advanceHours * 3600 * 1000);
        setDate(nextDate);
        lastTime = now;
      }
      animRef.current = requestAnimationFrame(loop);
    };

    animRef.current = requestAnimationFrame(loop);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [isPlaying, playSpeed, setDate]);

  const MONTH_NAMES = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
  ];

  const formatLat = (lat: number) => `${Math.abs(lat).toFixed(2)}° ${lat >= 0 ? "N" : "S"}`;
  const formatLon = (lon: number) => `${Math.abs(lon).toFixed(2)}° ${lon >= 0 ? "E" : "W"}`;

  return (
    <div className="glass-panel p-2.5 sm:p-3 md:p-4 rounded-2xl border border-slate-800 shadow-2xl flex flex-col gap-2.5 md:gap-3 bg-slate-950/85 w-full max-w-full min-w-0">
      {/* Top Bar: Responsive Layout - Date/Time/Place Inputs on LEFT, Live Display on RIGHT */}
      <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 w-full max-w-full min-w-0">
        {/* LEFT SECTION: Place Selector + Date & Time Inputs */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 min-w-0">
          {/* 1. Location / Place Enter Button */}
          <button
            onClick={() => setShowLocationModal(true)}
            className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-700/80 hover:border-amber-400 text-slate-200 font-semibold transition-all shadow-sm cursor-pointer group flex-shrink-0"
            title="Edit Place & Observer Location (GPS)"
          >
            <svg className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            <div className="text-left">
              <span className="font-bold text-[10px] sm:text-[11px] md:text-xs block max-w-[80px] xs:max-w-[110px] sm:max-w-[140px] truncate text-slate-100 group-hover:text-amber-300 transition-colors">
                {location.cityName}
              </span>
              <span className="text-[8.5px] text-slate-400 font-mono hidden sm:block">
                {formatLat(location.latitude)}, {formatLon(location.longitude)}
              </span>
            </div>
            <span className="text-[9px] text-slate-500 font-bold ml-0.5">▼</span>
          </button>

          {/* 2. Saved Charts & Profiles Switcher Button */}
          <button
            onClick={() => setShowProfilesDropdown(true)}
            className="flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 hover:border-amber-400 text-slate-200 font-semibold transition-all shadow-sm cursor-pointer group flex-shrink-0"
            title="Saved Birth Charts & Profiles"
          >
            <svg className="w-3.5 h-3.5 text-amber-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
            <div className="text-left hidden sm:block">
              <span className="font-bold text-[11px] block max-w-[125px] truncate text-slate-100 group-hover:text-amber-300">
                {activeProfileName ||
                  activeCachedEntry?.label ||
                  (savedProfiles.length > 0
                    ? `Saved (${savedProfiles.length})`
                    : cachedDobs.length > 0
                    ? `DOBs (${cachedDobs.length})`
                    : "Saved Charts")}
              </span>
            </div>
            <span className="text-[9px] text-slate-500 font-bold ml-0.5">▼</span>
          </button>

          {/* 3. Direct 1-Click "Save Chart" Button (Visible on Mobile & Desktop) */}
          <button
            onClick={() => setShowSaveModal(true)}
            className="flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-400/40 text-amber-300 font-bold text-xs shadow-sm transition-all cursor-pointer flex-shrink-0"
            title="Save Current Birth Details as a Profile"
          >
            <svg className="w-3.5 h-3.5 text-amber-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
              <polyline points="17 21 17 13 7 13 7 21" />
              <polyline points="7 3 7 8 15 8" />
            </svg>
            <span className="font-bold hidden xs:inline sm:inline">Save Chart</span>
          </button>

          {/* 3.2 Direct "Edit Chart" Button when a Saved Chart is Opened */}
          {activeSavedProfile && (
            <button
              onClick={() => setEditingProfile(activeSavedProfile)}
              className="flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/50 text-emerald-300 font-bold text-xs shadow-sm transition-all cursor-pointer flex-shrink-0"
              title={`Edit Saved Chart "${activeSavedProfile.name}"`}
            >
              <span>✏️</span>
              <span className="font-bold hidden xs:inline sm:inline">Edit Chart</span>
            </button>
          )}

          {/* 3.5 Gender Selector Button (Male ♂ / Female ♀) */}
          <button
            onClick={() => setGender(gender === "male" ? "female" : "male")}
            className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-xl border text-xs font-bold transition-all shadow-sm cursor-pointer flex-shrink-0 ${
              gender === "female"
                ? "bg-pink-950/70 hover:bg-pink-900/80 border-pink-500/50 text-pink-300 shadow-pink-950/30"
                : "bg-sky-950/70 hover:bg-sky-900/80 border-sky-500/50 text-sky-300 shadow-sky-950/30"
            }`}
            title={`Active Native Gender: ${gender === "female" ? "Female (स्त्री)" : "Male (पुरुष)"} — Click to switch`}
          >
            <span className="text-sm font-black">{gender === "female" ? "♀" : "♂"}</span>
            <span className="hidden sm:inline font-bold">
              {gender === "female" ? "Female (स्त्री)" : "Male (पुरुष)"}
            </span>
          </button>

          {/* 4. Mobile Direct Date & Place Picker Trigger */}
          <button
            onClick={() => setShowPickerModal(true)}
            className="md:hidden px-2.5 sm:px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md flex items-center gap-1.5 cursor-pointer flex-shrink-0"
          >
            <svg className="w-3.5 h-3.5 text-slate-950" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            <span className="hidden xs:inline">Set Date & Time</span>
            <span className="xs:hidden">Set Time</span>
          </button>

          {/* 5. Desktop Inline Date & Time Inputs (Hidden on Mobile) */}
          <div className="hidden md:flex flex-wrap items-center gap-1.5 bg-slate-950/90 p-1.5 rounded-xl border border-slate-700/80 shadow-inner">
            {/* Day */}
            <div className="flex flex-col items-center">
              <span className="text-[8.5px] text-slate-500 font-bold">DAY</span>
              <input
                type="number"
                min="1"
                max="31"
                value={day}
                onFocus={() => setIsEditing(true)}
                onWheel={(e) => e.currentTarget.blur()}
                onChange={(e) => {
                  setIsEditing(true);
                  setDay(e.target.value);
                }}
                onKeyDown={(e) => e.key === "Enter" && handleApplyDateTime()}
                className="w-11 bg-slate-900 border border-slate-700 focus:border-amber-500 rounded p-1 text-xs text-center text-slate-100 font-mono font-bold"
              />
            </div>

            {/* Month */}
            <div className="flex flex-col items-center">
              <span className="text-[8.5px] text-slate-500 font-bold">MONTH</span>
              <select
                value={month}
                onFocus={() => setIsEditing(true)}
                onChange={(e) => {
                  setIsEditing(true);
                  setMonth(e.target.value);
                }}
                className="bg-slate-900 border border-slate-700 focus:border-amber-500 rounded p-1 text-xs text-slate-100 font-mono font-bold"
              >
                {MONTH_NAMES.map((name, i) => (
                  <option key={name} value={(i + 1).toString()}>
                    {name} ({i + 1})
                  </option>
                ))}
              </select>
            </div>

            {/* Year */}
            <div className="flex flex-col items-center">
              <span className="text-[8.5px] text-slate-500 font-bold">YEAR</span>
              <input
                type="number"
                value={year}
                onFocus={() => setIsEditing(true)}
                onWheel={(e) => e.currentTarget.blur()}
                onChange={(e) => {
                  setIsEditing(true);
                  setYear(e.target.value);
                }}
                onKeyDown={(e) => e.key === "Enter" && handleApplyDateTime()}
                placeholder="Year"
                className="w-16 bg-slate-900 border border-slate-700 focus:border-amber-500 rounded p-1 text-xs text-center text-amber-300 font-mono font-bold"
              />
            </div>

            <span className="text-slate-600 font-mono pt-2.5">@</span>

            {/* Hour */}
            <div className="flex flex-col items-center">
              <span className="text-[8.5px] text-slate-500 font-bold">HH</span>
              <input
                type="number"
                min="0"
                max="23"
                value={hour}
                onFocus={() => setIsEditing(true)}
                onWheel={(e) => e.currentTarget.blur()}
                onChange={(e) => {
                  setIsEditing(true);
                  setHour(e.target.value);
                }}
                onKeyDown={(e) => e.key === "Enter" && handleApplyDateTime()}
                className="w-11 bg-slate-900 border border-slate-700 focus:border-amber-500 rounded p-1 text-xs text-center text-slate-100 font-mono font-bold"
              />
            </div>

            <span className="text-slate-600 font-mono pt-2.5">:</span>

            {/* Minute */}
            <div className="flex flex-col items-center">
              <span className="text-[8.5px] text-slate-500 font-bold">MIN</span>
              <input
                type="number"
                min="0"
                max="59"
                value={minute}
                onFocus={() => setIsEditing(true)}
                onWheel={(e) => e.currentTarget.blur()}
                onChange={(e) => {
                  setIsEditing(true);
                  setMinute(e.target.value);
                }}
                onKeyDown={(e) => e.key === "Enter" && handleApplyDateTime()}
                className="w-11 bg-slate-900 border border-slate-700 focus:border-amber-500 rounded p-1 text-xs text-center text-slate-100 font-mono font-bold"
              />
            </div>

            <span className="text-slate-600 font-mono pt-2.5">:</span>

            {/* Second */}
            <div className="flex flex-col items-center">
              <span className="text-[8.5px] text-slate-500 font-bold">SEC</span>
              <input
                type="number"
                min="0"
                max="59"
                value={second}
                onFocus={() => setIsEditing(true)}
                onWheel={(e) => e.currentTarget.blur()}
                onChange={(e) => {
                  setIsEditing(true);
                  setSecond(e.target.value);
                }}
                onKeyDown={(e) => e.key === "Enter" && handleApplyDateTime()}
                className="w-11 bg-slate-900 border border-slate-700 focus:border-amber-500 rounded p-1 text-xs text-center text-slate-100 font-mono font-bold"
              />
            </div>

            {/* Apply Button */}
            <button
              onClick={handleApplyDateTime}
              className="mt-2.5 px-3 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs rounded-lg shadow transition-transform active:scale-95 cursor-pointer"
              title={dateTimeError || "Apply Date & Time"}
            >
              Apply
            </button>
            {dateTimeError && !showPickerModal && (
              <span className="text-[10px] font-bold text-rose-300 bg-rose-950/70 border border-rose-700/60 px-2 py-0.5 rounded-lg">
                {dateTimeError}
              </span>
            )}
          </div>
        </div>

        {/* RIGHT SECTION: Live Display + Live Now + Time Format Toggles */}
        <div className="ml-auto flex items-center gap-1.5 sm:gap-2.5 flex-wrap sm:flex-nowrap flex-shrink-0">
          {/* Quick "LIVE NOW" button (Snaps to current date, time, and location) */}
          <button
            onClick={handleLiveNow}
            className={`px-2 sm:px-2.5 md:px-3 py-1 sm:py-1.5 font-bold text-[11px] sm:text-xs rounded-xl shadow transition-all active:scale-95 cursor-pointer flex items-center gap-1 sm:gap-1.5 ${
              isLive
                ? "bg-emerald-500 text-slate-950 ring-2 ring-emerald-400 ring-offset-2 ring-offset-slate-950 shadow-emerald-500/30"
                : "bg-emerald-600 hover:bg-emerald-500 text-slate-950"
            }`}
            title={isLive ? "Tracking Live Real-Time Ephemeris" : "Snap to current live moment and your current location"}
          >
            <span className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full inline-block ${isLive ? "bg-slate-950 animate-ping" : "bg-slate-950 animate-pulse"}`} />
            <span className="hidden sm:inline">{isLive ? "LIVE" : "LIVE NOW"}</span>
            <span className="sm:hidden">{isLive ? "LIVE" : "NOW"}</span>
          </button>

          {/* Formatted Date/Time Banner with Hourglass */}
          <div className="flex items-center gap-1.5 sm:gap-2 bg-slate-900/80 border border-slate-800 p-1.5 sm:p-2 rounded-xl">
            <div className="p-1 rounded-lg bg-amber-500/10 text-amber-400 text-xs sm:text-sm hidden xs:block">
              <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-1 sm:gap-1.5">
                <span className="text-[8.5px] sm:text-[9px] md:text-[10px] font-bold text-slate-400 tracking-wider uppercase">
                  {timeMode === "local" ? `LOCAL` : "UTC"}
                </span>
                <div className="flex gap-0.5 bg-slate-950 p-0.5 rounded border border-slate-800 text-[8px] sm:text-[8.5px]">
                  <button
                    onClick={() => setTimeMode("local")}
                    className={`px-1 py-0.2 rounded font-bold transition-all cursor-pointer ${
                      timeMode === "local" ? "bg-amber-500 text-slate-950" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    Local
                  </button>
                  <button
                    onClick={() => setTimeMode("utc")}
                    className={`px-1 py-0.2 rounded font-bold transition-all cursor-pointer ${
                      timeMode === "utc" ? "bg-amber-500 text-slate-950" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    UTC
                  </button>
                </div>
              </div>

              <div className="text-[11px] sm:text-xs md:text-sm font-bold text-slate-100 font-mono flex items-center gap-1 sm:gap-1.5 mt-0.5 min-w-[175px]">
                {mounted ? (
                  <>
                    <span>
                      {displayDate.toLocaleDateString("en-US", {
                        weekday: "short",
                        year: "numeric",
                        month: "short",
                        day: "2-digit",
                        timeZone: "UTC",
                      })}
                    </span>
                    <span className="text-amber-400">
                      {displayDate.toLocaleTimeString("en-US", {
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                        hour12: true,
                        timeZone: "UTC",
                      })}
                    </span>
                  </>
                ) : (
                  <span className="text-slate-400">Loading ephemeris clock...</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Auto-Cached Recent DOBs Quick-Switch Strip */}
      {mounted && cachedDobs.length > 0 && (
        <div className="flex items-center gap-2 pt-2 border-t border-slate-800/80 w-full max-w-full min-w-0">
          <span
            className="text-[10px] font-extrabold text-amber-400 uppercase tracking-wider flex items-center gap-1 flex-shrink-0"
            title="Every DOB you apply is automatically cached locally for 1-click switching"
          >
            <span>🕒</span>
            <span className="hidden sm:inline">Recent DOBs ({cachedDobs.length}):</span>
            <span className="sm:hidden">DOBs ({cachedDobs.length}):</span>
          </span>
          <div className="flex-1 min-w-0">
            <CachedDobChips showClear />
          </div>
        </div>
      )}

      {/* Play Controls & Multi-Speed Scrubbing Deck */}
      <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800/80 overflow-x-auto no-scrollbar w-full max-w-full min-w-0">
        {/* Play / Pause button */}
        <div className="flex items-center gap-1.5 md:gap-2 flex-shrink-0">
          <button
            onClick={togglePlay}
            className={`px-3 md:px-4 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all shadow-md active:scale-95 cursor-pointer flex-shrink-0 ${
              isPlaying
                ? "bg-rose-600 hover:bg-rose-500 text-white"
                : "bg-amber-500 hover:bg-amber-400 text-slate-950"
            }`}
          >
            <span>{isPlaying ? "PAUSE" : "PLAY"}</span>
          </button>

          {/* Speed selector */}
          <div className="flex items-center gap-0.5 md:gap-1 bg-slate-900/80 p-0.5 md:p-1 rounded-lg border border-slate-800 text-[10px] md:text-[11px] flex-shrink-0">
            {[
              { label: "1h/s", val: 1 / 24 },
              { label: "1d/s", val: 1 },
              { label: "1w/s", val: 7 },
              { label: "1m/s", val: 30 },
              { label: "1y/s", val: 365 },
            ].map((sp) => (
              <button
                key={sp.label}
                onClick={() => setPlaySpeed(sp.val)}
                className={`px-1.5 md:px-2 py-0.5 rounded transition-colors cursor-pointer ${
                  playSpeed === sp.val
                    ? "bg-amber-500 text-slate-950 font-bold"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {sp.label}
              </button>
            ))}
          </div>
        </div>

        {/* Step Buttons */}
        <div className="flex items-center gap-1 text-[10px] md:text-[11px] font-mono flex-shrink-0">
          <button
            onClick={() => stepTime(-1, "year")}
            className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 transition-colors cursor-pointer"
            title="Step Back 1 Year"
          >
            -1y
          </button>
          <button
            onClick={() => stepTime(-1, "month")}
            className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 transition-colors cursor-pointer"
            title="Step Back 1 Month"
          >
            -1m
          </button>
          <button
            onClick={() => stepTime(-1, "day")}
            className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 transition-colors cursor-pointer"
            title="Step Back 1 Day"
          >
            -1d
          </button>
          <button
            onClick={() => stepTime(-1, "hour")}
            className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 transition-colors cursor-pointer"
            title="Step Back 1 Hour"
          >
            -1h
          </button>
          <button
            onClick={() => stepTime(1, "hour")}
            className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 transition-colors cursor-pointer"
            title="Step Forward 1 Hour"
          >
            +1h
          </button>
          <button
            onClick={() => stepTime(1, "day")}
            className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 transition-colors cursor-pointer"
            title="Step Forward 1 Day"
          >
            +1d
          </button>
          <button
            onClick={() => stepTime(1, "month")}
            className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 transition-colors cursor-pointer"
            title="Step Forward 1 Month"
          >
            +1m
          </button>
          <button
            onClick={() => stepTime(1, "year")}
            className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 transition-colors cursor-pointer"
            title="Step Forward 1 Year"
          >
            +1y
          </button>
        </div>
      </div>

      {/* Mobile Date & Time Picker Modal via Portal */}
      {mounted && showPickerModal && createPortal(
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200">
          <div
            className="fixed inset-0"
            onClick={() => setShowPickerModal(false)}
          ></div>

          <div className="relative z-10 glass-panel bg-slate-950 border border-slate-800 w-full max-w-sm rounded-2xl p-5 shadow-2xl space-y-4 max-h-[90vh] my-auto overflow-y-auto animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-amber-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                <h3 className="font-bold text-sm text-slate-100 uppercase tracking-wider">
                  Set Date, Time & Place
                </h3>
              </div>
              <button
                onClick={() => setShowPickerModal(false)}
                className="w-7 h-7 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Quick Location Trigger in Modal */}
            <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-400 block font-bold">Observer Location:</span>
                <span className="font-extrabold text-xs text-amber-300">{location.cityName}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowPickerModal(false);
                  setShowLocationModal(true);
                }}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold"
              >
                Change Place
              </button>
            </div>

            {/* Date Grid */}
            {dateTimeError && (
              <div className="p-2 rounded-xl bg-rose-950/70 border border-rose-700/60 text-rose-200 text-[11px] font-medium">
                {dateTimeError}
              </div>
            )}
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-1">DAY</label>
                <input
                  type="number"
                  min="1"
                  max="31"
                  value={day}
                  onChange={(e) => {
                    setIsEditing(true);
                    setDay(e.target.value);
                  }}
                  className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-sm rounded-xl p-2.5 text-center font-mono font-bold"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-1">MONTH</label>
                <select
                  value={month}
                  onChange={(e) => {
                    setIsEditing(true);
                    setMonth(e.target.value);
                  }}
                  className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-sm rounded-xl p-2.5 font-bold"
                >
                  {MONTH_NAMES.map((name, i) => (
                    <option key={name} value={(i + 1).toString()}>
                      {name} ({i + 1})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-1">YEAR</label>
                <input
                  type="number"
                  value={year}
                  onChange={(e) => {
                    setIsEditing(true);
                    setYear(e.target.value);
                  }}
                  className="w-full bg-slate-900 border border-slate-700 text-amber-300 text-sm rounded-xl p-2.5 text-center font-mono font-bold"
                />
              </div>
            </div>

            {/* Time Grid */}
            <div className="grid grid-cols-3 gap-2 pt-1">
              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-1">HOUR (24h)</label>
                <input
                  type="number"
                  min="0"
                  max="23"
                  value={hour}
                  onChange={(e) => {
                    setIsEditing(true);
                    setHour(e.target.value);
                  }}
                  className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-sm rounded-xl p-2.5 text-center font-mono font-bold"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-1">MINUTE</label>
                <input
                  type="number"
                  min="0"
                  max="59"
                  value={minute}
                  onChange={(e) => {
                    setIsEditing(true);
                    setMinute(e.target.value);
                  }}
                  className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-sm rounded-xl p-2.5 text-center font-mono font-bold"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-1">SECOND</label>
                <input
                  type="number"
                  min="0"
                  max="59"
                  value={second}
                  onChange={(e) => {
                    setIsEditing(true);
                    setSecond(e.target.value);
                  }}
                  className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-sm rounded-xl p-2.5 text-center font-mono font-bold"
                />
              </div>
            </div>

            {/* Quick Save as Default Profile */}
            <div className="pt-2 border-t border-slate-800 space-y-2">
              {cachedDobs.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-[10px] font-extrabold text-amber-400 uppercase tracking-wider block">
                    🕒 Quick Switch Cached DOBs ({cachedDobs.length}):
                  </span>
                  <CachedDobChips
                    compact
                    onSelectEntry={() => {
                      setIsEditing(false);
                      setShowPickerModal(false);
                    }}
                  />
                </div>
              )}

              <button
                type="button"
                onClick={async () => {
                  const applied = handleApplyDateTime();
                  if (!applied) return;
                  const prof = await saveProfile("My Birth Chart", true);
                  setSaveToast(`✅ Saved "${prof.name}" as Default on this device!`);
                  setTimeout(() => setSaveToast(""), 3500);
                }}
                className="w-full py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-300 font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all shadow"
              >
                <span>💾</span>
                <span>Save as Default Birth Chart</span>
              </button>
              {saveToast && (
                <div className="text-center text-[11px] font-bold text-emerald-400 animate-in fade-in">
                  {saveToast}
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowPickerModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleApplyDateTime}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 text-slate-950 font-extrabold text-xs shadow-md shadow-amber-500/20 cursor-pointer"
              >
                Apply Date
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Place / Location Selector Modal via Portal */}
      {mounted && showLocationModal && createPortal(
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200">
          <div
            className="fixed inset-0"
            onClick={() => setShowLocationModal(false)}
          ></div>

          <div className="relative z-10 glass-panel bg-slate-950 border border-slate-800 w-full max-w-lg rounded-3xl p-6 shadow-2xl space-y-5 max-h-[90vh] my-auto overflow-y-auto custom-scrollbar">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3.5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 text-base">
                  📍
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-100">
                    Observer & Birth Place
                  </h3>
                  <p className="text-xs text-slate-400">
                    Search city name, choose from popular cities, or use GPS
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowLocationModal(false)}
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center text-xs transition-all cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Quick Autocomplete Search */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-amber-400 uppercase tracking-wider block">
                Type City, Town or District:
              </label>
              <PlaceAutocompleteInput
                value={cityName}
                onChange={(val) => setCityName(val)}
                referenceDate={currentDate}
                onSelectLocation={(loc) => {
                  handleSelectCity(loc);
                }}
                placeholder="Type place name (e.g. Mau, Ballia, Varanasi, Delhi)..."
              />
            </div>

            {/* GPS Detect Button */}
            <button
              type="button"
              onClick={handleDetectLocation}
              disabled={geoLoading}
              className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-700 text-slate-200 font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <span>🧭</span>
              <span>{geoLoading ? "Detecting GPS..." : "Detect Current Device GPS Coordinates"}</span>
            </button>

            {geoError && (
              <div className="p-2.5 rounded-xl bg-rose-950/40 border border-rose-600/40 text-rose-300 text-xs">
                {geoError}
              </div>
            )}

            {/* Form Coordinates */}
            <form onSubmit={handleSaveLocation} className="space-y-3">
              {/* Collapsible Dropdown Header */}
              <button
                type="button"
                onClick={() => setShowCoordinatesDropdown(!showCoordinatesDropdown)}
                className="w-full text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between p-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-850 border border-slate-800 transition-all cursor-pointer group shadow-sm"
              >
                <div className="flex items-center gap-2">
                  <span className="text-sm">📍</span>
                  <span className="group-hover:text-amber-300 transition-colors">
                    Selected Coordinates {cityName ? `(${cityName}${countryName ? `, ${countryName}` : ""})` : ""}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-emerald-400 font-mono font-normal">
                    {latitude && longitude ? `${parseFloat(latitude).toFixed(2)}°, ${parseFloat(longitude).toFixed(2)}°` : "● Auto-Calculated"}
                  </span>
                  <span className="text-xs text-amber-400 font-bold px-1.5 py-0.5 rounded bg-slate-800">
                    {showCoordinatesDropdown ? "▲ Hide" : "▼ Expand / Edit"}
                  </span>
                </div>
              </button>

              {/* Collapsible Inputs Body */}
              {showCoordinatesDropdown && (
                <div className="space-y-3 p-3 bg-slate-900/60 rounded-xl border border-slate-800/80 animate-in fade-in duration-150">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-bold text-slate-400 block mb-1">Latitude (° N/S)</label>
                      <input
                        type="text"
                        value={latitude}
                        onChange={(e) => setLatitude(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-xl p-2.5 font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-400 block mb-1">Longitude (° E/W)</label>
                      <input
                        type="text"
                        value={longitude}
                        onChange={(e) => setLongitude(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-xl p-2.5 font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-bold text-slate-400 block mb-1">Elevation (meters)</label>
                      <input
                        type="text"
                        value={elevation}
                        onChange={(e) => setElevation(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-xl p-2.5 font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-400 block mb-1">Timezone Offset (Hours)</label>
                      <input
                        type="text"
                        value={timezoneOffset}
                        onChange={(e) => {
                          setTimezoneOffset(e.target.value);
                          setIanaTimezone(undefined);
                        }}
                        className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-xl p-2.5 font-mono"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Popular Cities Pills */}
              <div className="space-y-1.5 pt-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Quick Select Major Cities:
                </span>
                <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto p-1 bg-slate-900/60 rounded-xl border border-slate-800">
                  {filteredCities.slice(0, 12).map((c) => (
                    <button
                      key={c.cityName}
                      type="button"
                      onClick={() => handleSelectCity(c)}
                      className={`text-[10px] font-bold px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                        cityName === c.cityName
                          ? "bg-amber-500 text-slate-950 border-amber-400"
                          : "bg-slate-800 text-slate-300 border-slate-700 hover:border-slate-600"
                      }`}
                    >
                      {c.cityName}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowLocationModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs shadow-md shadow-amber-500/20 cursor-pointer"
                >
                  Set Location
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* Save Profile Name Dialog Modal via Portal */}
      {mounted && showSaveModal && createPortal(
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200">
          <div className="fixed inset-0" onClick={() => !isSavingChart && setShowSaveModal(false)}></div>
          <div className="relative z-10 glass-panel bg-slate-950 border border-slate-700 w-full max-w-md rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4 my-auto animate-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-amber-400 text-base">
                  💾
                </div>
                <div>
                  <h3 className="font-extrabold text-sm sm:text-base text-slate-100 uppercase tracking-wider">
                    Save Birth Chart (सुरक्षित कुण्डली)
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Stores birth details permanently in the cloud database
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowSaveModal(false)}
                disabled={isSavingChart}
                className="w-7 h-7 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Save Form */}
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setIsSavingChart(true);
                setSaveSuccessMsg(null);
                setSyncConflictMsg(null);
                setSaveErrorMsg(null);
                try {
                  const saved = await saveProfile(
                    newProfileName || "My Birth Chart",
                    true,
                    saveGender,
                    saveEmail.trim() || undefined
                  );
                  if (saveEmail.trim()) {
                    setUserEmail(saveEmail.trim());
                  }
                  setSaveToast(`Birth chart '${saved.name}' successfully saved to database!`);
                  setTimeout(() => setSaveToast(""), 4000);
                  setShowSaveModal(false);
                  setNewProfileName("");
                } catch (err: any) {
                  console.warn("Save error:", err);
                  if (err?.alreadyExists) {
                    setSyncConflictMsg(err.message || "This chart data is already available under this email. Please sync to restore it.");
                  } else {
                    setSaveErrorMsg(err?.message || "Could not save chart to database.");
                  }
                } finally {
                  setIsSavingChart(false);
                }
              }}
              className="space-y-3.5"
            >
              {/* 1. Full Name */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-200 block">
                  👤 Full Name / Profile Label:
                </label>
                <input
                  type="text"
                  required
                  value={newProfileName}
                  onChange={(e) => setNewProfileName(e.target.value)}
                  placeholder="Your Name (e.g. Self, Spouse, Child...)"
                  className="w-full bg-slate-900 border border-slate-700 focus:border-amber-400 rounded-xl p-2.5 text-xs text-slate-100 font-bold focus:outline-none"
                />
              </div>

              {/* 2. Email Address (Passwordless Cloud Sync) */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-200 block">
                    📧 Email Address (Cloud Vault):
                  </label>
                  <span className="text-[10px] text-amber-400 font-bold">🔒 No Password Needed</span>
                </div>
                <input
                  type="email"
                  value={saveEmail}
                  onChange={(e) => setSaveEmail(e.target.value)}
                  placeholder="your.email@gmail.com"
                  className="w-full bg-slate-900 border border-slate-700 focus:border-amber-400 rounded-xl p-2.5 text-xs text-slate-100 font-bold focus:outline-none font-mono"
                />
                <p className="text-[10.5px] text-slate-400">
                  Enter your email to restore your charts automatically on any browser, phone, or laptop!
                </p>
              </div>

              {/* 3. Gender Selector */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-200 block">
                  ⚧️ Gender (लिंग):
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSaveGender("male")}
                    className={`py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 border transition-all cursor-pointer ${
                      saveGender === "male"
                        ? "bg-sky-950 border-sky-400 text-sky-200 shadow-md"
                        : "bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <span className="text-sm">♂</span>
                    <span>Male (पुरुष)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSaveGender("female")}
                    className={`py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 border transition-all cursor-pointer ${
                      saveGender === "female"
                        ? "bg-pink-950 border-pink-400 text-pink-200 shadow-md"
                        : "bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <span className="text-sm">♀</span>
                    <span>Female (स्त्री)</span>
                  </button>
                </div>
              </div>

              {/* 4. Current Birth Details Preview Card */}
              <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800 text-xs space-y-1 font-mono">
                <span className="text-[10px] font-extrabold text-amber-400 uppercase tracking-wider block font-sans">
                  Active Birth Details Confirmation:
                </span>
                <div className="flex items-center justify-between text-slate-300">
                  <span>📅 Date of Birth:</span>
                  <span className="text-amber-300 font-bold">
                    {formatUtcDateToLocalParts(currentDate, location, timeMode).formattedDate}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-300">
                  <span>⏰ Time of Birth:</span>
                  <span className="text-amber-300 font-bold">
                    {formatUtcDateToLocalParts(currentDate, location, timeMode).timeStr} ({timeMode === "utc" ? "UTC" : "Local"})
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-300">
                  <span>📍 Place of Birth:</span>
                  <span className="text-amber-300 font-bold">{location.cityName}, {location.country || "India"}</span>
                </div>
              </div>

              {/* Inline Save Error Alert */}
              {saveErrorMsg && (
                <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-700 text-rose-200 text-xs font-medium">
                  ⚠️ {saveErrorMsg}
                </div>
              )}

              {/* Duplicate Detection Sync Banner */}
              {syncConflictMsg && (
                <div className="p-3.5 rounded-2xl bg-amber-950/80 border border-amber-500/70 text-xs text-amber-200 space-y-2 shadow-lg animate-in fade-in">
                  <div className="flex items-start gap-2">
                    <span className="text-base">⚠️</span>
                    <div className="flex-1">
                      <strong className="text-amber-300 block font-bold">Chart Already Available:</strong>
                      <p className="text-[11.5px] leading-relaxed text-amber-100">{syncConflictMsg}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-2 pt-1 border-t border-amber-800/60">
                    <button
                      type="button"
                      onClick={async () => {
                        setIsSavingChart(true);
                        try {
                          const profiles = await syncChartsWithDb(saveEmail.trim() || userEmail || undefined, true);
                          const loaded = profiles?.find((p) => p.isDefault) || profiles?.[0];
                          setSaveToast(loaded ? `✓ Restored and loaded "${loaded.name}" (${loaded.dob} ${loaded.time})!` : "✓ Charts synchronized!");
                          setTimeout(() => setSaveToast(""), 4000);
                          setShowSaveModal(false);
                          setSyncConflictMsg(null);
                        } catch (_) {}
                        setIsSavingChart(false);
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black text-xs shadow cursor-pointer flex items-center gap-1.5"
                    >
                      <span>🔄</span>
                      <span>Sync & Restore Now</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  disabled={isSavingChart}
                  onClick={() => setShowSaveModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingChart}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/20 flex items-center gap-1.5 cursor-pointer"
                >
                  {isSavingChart ? (
                    <>
                      <span className="animate-spin">⏳</span>
                      <span>Saving to DB...</span>
                    </>
                  ) : (
                    <>
                      <span>💾</span>
                      <span>Save & Sync Chart</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* Saved Profiles Manager Modal via Portal (Zero Clipping on Mobile & Desktop) */}
      {mounted && showProfilesDropdown && createPortal(
        <div className="fixed inset-0 z-[999999] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200">
          <div className="fixed inset-0" onClick={() => setShowProfilesDropdown(false)}></div>
          <div className="relative z-10 glass-panel bg-slate-950 border border-slate-700 w-full max-w-md rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4 my-auto animate-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-amber-400 text-base">
                  👤
                </div>
                <div>
                  <h3 className="font-extrabold text-sm sm:text-base text-slate-100 uppercase tracking-wider">
                    Saved Birth Charts (सुरक्षित कुण्डली)
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Switch or sync profiles across all your devices
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowProfilesDropdown(false)}
                className="w-7 h-7 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* 24-Hour Cache Lifecycle & Cloud Status */}
            <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between text-[10.5px]">
              <div className="flex items-center gap-1.5 text-slate-400">
                <span className="text-emerald-400">🛡️</span>
                <span>Auto-clears & syncs cache every 24 hrs</span>
              </div>
              <button
                type="button"
                onClick={async () => {
                  const res = await run24HourCacheCleanup(true);
                  setSyncStatusMsg(res.message);
                  setTimeout(() => setSyncStatusMsg(null), 3500);
                }}
                className="text-amber-400 hover:text-amber-300 font-bold underline cursor-pointer"
              >
                Flush Cache & Sync
              </button>
            </div>

            {/* Email Cloud Vault Sync Section */}
            {userEmail ? (
              <div className="p-3 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs overflow-hidden">
                  <span className="text-emerald-400 font-black">📧 Vault:</span>
                  <span className="font-extrabold text-slate-100 font-mono truncate">{userEmail}</span>
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <button
                    onClick={async () => {
                      if (!userEmail) return;
                      try {
                        const profiles = await syncChartsWithDb(userEmail, true);
                        if (profiles && profiles.length > 0) {
                          const loaded = profiles.find((p) => p.isDefault) || profiles[0];
                          setSyncStatusMsg(`✅ Connected & Synced! Loaded "${loaded.name}" (${loaded.dob || ""} ${loaded.time || ""}, ${loaded.location?.cityName || ""}).`);
                        } else {
                          check15DayEmptyVaultPruning();
                          setSyncStatusMsg(`⚠️ Connected to Vault, but 0 charts found under "${userEmail}". Empty email vaults are automatically deleted after 15 days.`);
                        }
                      } catch (err: any) {
                        setSyncStatusMsg(`❌ Sync error: ${err.message}`);
                      }
                      setTimeout(() => setSyncStatusMsg(null), 6000);
                    }}
                    disabled={isSyncingDb}
                    className="px-2.5 py-1 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-[11px] flex items-center gap-1 cursor-pointer transition-all"
                  >
                    <span>{isSyncingDb ? "⏳" : "🔄"}</span>
                    <span>{isSyncingDb ? "Syncing..." : "Sync"}</span>
                  </button>
                  <button
                    onClick={() => setUserEmail(null)}
                    className="text-[10px] text-slate-400 hover:text-rose-400 px-1.5 py-1 rounded cursor-pointer"
                    title="Disconnect Email"
                  >
                    Disconnect
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-200 flex items-center gap-1">
                    <span>🌐</span>
                    <span>Restore Charts on this Device:</span>
                  </span>
                  <span className="text-[10px] text-amber-400 font-bold">Passwordless</span>
                </div>
                <div className="flex gap-2">
                  <input
                    type="email"
                    value={syncEmailInput}
                    onChange={(e) => setSyncEmailInput(e.target.value)}
                    onKeyDown={async (e) => {
                      if (e.key === "Enter" && syncEmailInput.trim()) {
                        const email = syncEmailInput.trim().toLowerCase();
                        setUserEmail(email);
                        setSyncEmailInput("");
                        try {
                          const profiles = await syncChartsWithDb(email, true);
                          if (profiles && profiles.length > 0) {
                            const loaded = profiles.find((p) => p.isDefault) || profiles[0];
                            setSyncStatusMsg(`✅ Connected & Synced! Loaded "${loaded.name}" (${loaded.dob || ""} ${loaded.time || ""}, ${loaded.location?.cityName || ""}).`);
                          } else {
                            setSyncStatusMsg(`⚠️ Connected to vault, but 0 charts found under "${email}". Empty email vaults are automatically deleted after 15 days.`);
                          }
                        } catch (err: any) {
                          setSyncStatusMsg(`❌ Sync error: ${err.message}`);
                        }
                        setTimeout(() => setSyncStatusMsg(null), 6000);
                      }
                    }}
                    placeholder="Enter email to restore charts..."
                    className="flex-1 bg-slate-950 border border-slate-700 focus:border-amber-400 rounded-xl px-3 py-1.5 text-xs text-slate-100 font-bold focus:outline-none font-mono"
                  />
                  <button
                    onClick={async () => {
                      if (syncEmailInput.trim()) {
                        const email = syncEmailInput.trim().toLowerCase();
                        setUserEmail(email);
                        setSyncEmailInput("");
                        try {
                          const profiles = await syncChartsWithDb(email, true);
                          if (profiles && profiles.length > 0) {
                            const loaded = profiles.find((p) => p.isDefault) || profiles[0];
                            setSyncStatusMsg(`✅ Connected & Synced! Loaded "${loaded.name}" (${loaded.dob || ""} ${loaded.time || ""}, ${loaded.location?.cityName || ""}).`);
                          } else {
                            setSyncStatusMsg(`⚠️ Connected to vault, but 0 charts found under "${email}". Empty email vaults are automatically deleted after 15 days.`);
                          }
                        } catch (err: any) {
                          setSyncStatusMsg(`❌ Sync error: ${err.message}`);
                        }
                        setTimeout(() => setSyncStatusMsg(null), 6000);
                      }
                    }}
                    disabled={isSyncingDb}
                    className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs cursor-pointer flex-shrink-0"
                  >
                    {isSyncingDb ? "Syncing..." : "Sync"}
                  </button>
                </div>
              </div>
            )}

            {syncStatusMsg && (
              <p className="text-[11px] text-emerald-400 font-bold text-center animate-in fade-in">
                {syncStatusMsg}
              </p>
            )}

            {/* Primary Action: Save Current Details as Chart */}
            <button
              onClick={() => {
                setShowSaveModal(true);
                setShowProfilesDropdown(false);
              }}
              className="w-full p-3 rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition-all cursor-pointer"
            >
              <span className="text-base">💾</span>
              <span>Save Current Chart as New Profile</span>
            </button>

            {/* Auto-Cached Recent DOBs inside Saved Charts modal */}
            {cachedDobs.length > 0 && (
              <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold text-amber-400 uppercase tracking-wider">
                    🕒 Cached Recent DOBs ({cachedDobs.length}):
                  </span>
                  <span className="text-[10px] text-slate-400">1-Click Switch</span>
                </div>
                <CachedDobChips
                  compact
                  showClear
                  onSelectEntry={() => setShowProfilesDropdown(false)}
                />
              </div>
            )}

            {/* Saved Profiles List */}
            <div className="space-y-2">
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
                Your Saved Charts ({savedProfiles.length}):
              </span>

              <div className="max-h-60 overflow-y-auto space-y-2 custom-scrollbar">
                {savedProfiles.length === 0 ? (
                  <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 text-center text-slate-400 text-xs space-y-1">
                    <p className="font-bold text-slate-300">No saved charts yet.</p>
                    <p className="text-[11px]">Click the gold button above to save your birth chart for instant 1-click loading!</p>
                  </div>
                ) : (
                  savedProfiles.map((p) => {
                    const pDate = new Date(p.dateIso);
                    const isCurrent =
                      !isLive &&
                      (activeProfileId ? activeProfileId === p.id : activeProfileName === p.name);
                    return (
                      <div
                        key={p.id}
                        className={`p-3 rounded-2xl border flex items-center justify-between gap-3 transition-all ${
                          isCurrent
                            ? "bg-amber-500/15 border-amber-400/60 shadow-md"
                            : "bg-slate-900/80 border-slate-800 hover:border-slate-700"
                        }`}
                      >
                        <div
                          onClick={() => {
                            loadProfile(p);
                            setShowProfilesDropdown(false);
                          }}
                          className="flex-1 cursor-pointer min-w-0"
                        >
                          <div className="font-black text-sm text-slate-100 flex items-center gap-2 flex-wrap">
                            <span className="truncate">{p.name}</span>
                            <span className="text-xs text-slate-400">
                              {p.gender === "female" ? "♀" : "♂"}
                            </span>
                            {p.isDefault && (
                              <span className="text-[9px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-extrabold border border-amber-500/40">
                                Default
                              </span>
                            )}
                            {isCurrent && (
                              <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-extrabold border border-emerald-500/40">
                                Active Now
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-400 mt-1 flex flex-wrap items-center gap-1.5 font-medium">
                            <span className="text-slate-200">
                              🗓️ {p.dob ? new Date(`${p.dob}T00:00:00Z`).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : pDate.toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" })}
                            </span>
                            <span>•</span>
                            <span className="text-amber-300 font-bold">
                              ⏰ {p.time || pDate.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                            </span>
                            <span>•</span>
                            <span className="text-slate-300">
                              📍 {p.location.cityName} ({p.location.country || "India"})
                            </span>
                          </div>
                          {p.notes && (
                            <p className="text-[10.5px] text-slate-400 mt-1 truncate italic">
                              📝 {p.notes}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          <button
                            onClick={() => {
                              loadProfile(p);
                              setShowProfilesDropdown(false);
                            }}
                            className="px-2.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs transition-all shadow cursor-pointer"
                          >
                            Load
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingProfile(p);
                              setShowProfilesDropdown(false);
                            }}
                            className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-emerald-500/20 border border-slate-700 hover:border-emerald-400/50 text-emerald-300 font-bold text-xs transition-all cursor-pointer"
                            title={`Edit ${p.name}`}
                          >
                            ✏️ Edit
                          </button>
                          <button
                            onClick={async (e) => {
                              e.stopPropagation();
                              await deleteProfile(p.id);
                            }}
                            className="p-1.5 rounded-xl text-slate-500 hover:text-rose-400 hover:bg-rose-950/40 text-xs transition-colors cursor-pointer"
                            title="Delete Profile"
                          >
                            🗑️
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Bottom Reset to Live Transit */}
            <div className="pt-2 border-t border-slate-800">
              <button
                onClick={() => {
                  handleLiveNow();
                  setShowProfilesDropdown(false);
                }}
                className="w-full py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-300 hover:text-emerald-400 font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <span>🔴</span>
                <span>Reset to Live Transit (Current Sky & Location)</span>
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Edit Saved Chart Modal */}
      <EditChartModal
        profile={editingProfile}
        onClose={() => setEditingProfile(null)}
        onSuccess={(updated) => {
          setSaveToast(`✓ Updated '${updated.name}' (${updated.dob} ${updated.time}) cleanly!`);
          setTimeout(() => setSaveToast(""), 4500);
        }}
      />

      {/* Global Toast Notification Banner for Save/Edit actions */}
      {mounted && saveToast && createPortal(
        <div className="fixed bottom-20 md:bottom-6 left-4 z-[9999999] max-w-sm px-4 py-2.5 rounded-2xl bg-emerald-950/95 border border-emerald-500/60 text-emerald-200 text-xs font-bold shadow-2xl animate-in fade-in slide-in-from-bottom-2">
          {saveToast}
        </div>,
        document.body
      )}
    </div>
  );
}