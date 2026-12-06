"use client";

import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { BirthProfile, useAstroStore } from "../store/useAstroStore";
import { AyanamshaType, GeoLocation } from "../engine/types";
import { POPULAR_CITIES } from "../engine/constants";
import { PlaceAutocompleteInput } from "./PlaceAutocompleteInput";

interface EditChartModalProps {
  profile: BirthProfile | null;
  onClose: () => void;
  onSuccess?: (updated: BirthProfile) => void;
}

const AYANAMSHA_OPTIONS: { value: AyanamshaType; label: string }[] = [
  { value: "Lahiri", label: "Lahiri (Chitrapaksha)" },
  { value: "KP", label: "KP (Krishnamurti)" },
  { value: "Raman", label: "B.V. Raman" },
  { value: "Tropical", label: "Sayana (Tropical)" },
];

/**
 * Formats a UTC instant + observer timezone offset into civil `YYYY-MM-DD` and `HH:MM:SS` strings
 * using UTC getters to avoid browser timezone drift.
 */
function formatIsoForEditInputs(dateIso: string, tzOffsetHours: number): { dateStr: string; timeStr: string } {
  const parsed = new Date(dateIso);
  const safeDate = Number.isFinite(parsed.getTime()) ? parsed : new Date();
  const safeTz = Number.isFinite(tzOffsetHours) ? tzOffsetHours : 5.5;
  const local = new Date(safeDate.getTime() + safeTz * 3600 * 1000);

  const y = local.getUTCFullYear();
  const m = String(local.getUTCMonth() + 1).padStart(2, "0");
  const d = String(local.getUTCDate()).padStart(2, "0");
  const h = String(local.getUTCHours()).padStart(2, "0");
  const min = String(local.getUTCMinutes()).padStart(2, "0");
  const sec = String(local.getUTCSeconds()).padStart(2, "0");

  return {
    dateStr: `${y}-${m}-${d}`,
    timeStr: `${h}:${min}:${sec}`,
  };
}

/**
 * Modal dialog for editing an existing saved birth chart (local + Neon DB),
 * preserving second-level (`:SS`) birth time precision and recalculating active ephemeris when loaded.
 */
export default function EditChartModal({ profile, onClose, onSuccess }: EditChartModalProps) {
  const {
    updateProfile,
    currentDate,
    location: toolbarLocation,
    gender: toolbarGender,
    ayanamsha: toolbarAyanamsha,
    activeProfileId,
    isLive,
  } = useAstroStore();

  const [mounted, setMounted] = useState(false);
  const [name, setName] = useState("");
  const [gender, setGender] = useState<"male" | "female">("male");
  const [dateStr, setDateStr] = useState("");
  const [timeStr, setTimeStr] = useState("12:00:00");
  const [selectedLoc, setSelectedLoc] = useState<GeoLocation>(POPULAR_CITIES[0]);
  const [citySearch, setCitySearch] = useState("");
  const [showManualCoords, setShowManualCoords] = useState(false);
  const [manualCity, setManualCity] = useState("");
  const [manualLat, setManualLat] = useState("");
  const [manualLon, setManualLon] = useState("");
  const [manualTz, setManualTz] = useState("");
  const [ayanamsha, setAyanamsha] = useState<AyanamshaType>("Lahiri");
  const [isDefault, setIsDefault] = useState(false);
  const [notes, setNotes] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!profile) return;
    const loc = profile.location || POPULAR_CITIES[0];
    const tz = Number.isFinite(loc.timezoneOffsetHours) ? loc.timezoneOffsetHours : 5.5;
    const { dateStr: initDate, timeStr: initTime } = formatIsoForEditInputs(profile.dateIso, tz);

    setName(profile.name || "");
    setGender(profile.gender === "female" ? "female" : "male");
    setDateStr(initDate);
    setTimeStr(initTime);
    setSelectedLoc({ ...loc });
    setCitySearch("");
    setShowManualCoords(false);
    setManualCity(loc.cityName || "");
    setManualLat(String(loc.latitude));
    setManualLon(String(loc.longitude));
    setManualTz(String(tz));
    setAyanamsha(profile.ayanamsha || "Lahiri");
    setIsDefault(Boolean(profile.isDefault));
    setNotes(profile.notes || "");
    setErrorMessage("");
  }, [profile]);

  useEffect(() => {
    if (!profile) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSaving) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [profile, isSaving, onClose]);

  const hasToolbarAdjustments = useMemo(() => {
    if (!profile || activeProfileId !== profile.id || isLive) return false;
    const savedSec = Math.floor(new Date(profile.dateIso).getTime() / 1000);
    const barSec = Math.floor(currentDate.getTime() / 1000);
    return (
      savedSec !== barSec ||
      toolbarLocation.cityName !== profile.location.cityName ||
      Math.abs(toolbarLocation.latitude - profile.location.latitude) > 0.001 ||
      Math.abs(toolbarLocation.longitude - profile.location.longitude) > 0.001 ||
      toolbarGender !== (profile.gender || "male") ||
      toolbarAyanamsha !== (profile.ayanamsha || "Lahiri")
    );
  }, [profile, activeProfileId, isLive, currentDate, toolbarLocation, toolbarGender, toolbarAyanamsha]);

  if (!mounted || !profile) return null;

  const applyLocationSelection = (loc: GeoLocation) => {
    setSelectedLoc(loc);
    setManualCity(loc.cityName || "");
    setManualLat(String(loc.latitude));
    setManualLon(String(loc.longitude));
    setManualTz(String(loc.timezoneOffsetHours));
  };

  const handleLoadToolbarValues = () => {
    const tz = Number.isFinite(toolbarLocation.timezoneOffsetHours)
      ? toolbarLocation.timezoneOffsetHours
      : 5.5;
    const { dateStr: barDate, timeStr: barTime } = formatIsoForEditInputs(currentDate.toISOString(), tz);
    setDateStr(barDate);
    setTimeStr(barTime);
    applyLocationSelection({ ...toolbarLocation });
    setGender(toolbarGender);
    setAyanamsha(toolbarAyanamsha);
    setErrorMessage("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    const trimmedName = name.trim();
    if (!trimmedName || trimmedName.length > 120) {
      setErrorMessage("Please enter a valid profile name (1–120 characters).");
      return;
    }

    const dateParts = dateStr.split("-").map(Number);
    const timeParts = timeStr.split(":").map(Number);
    const [y, m, d] = dateParts;
    const [h, min, sec = 0] = timeParts;

    if (
      dateParts.length !== 3 ||
      !Number.isFinite(y) ||
      !Number.isFinite(m) ||
      !Number.isFinite(d) ||
      m < 1 ||
      m > 12 ||
      d < 1 ||
      d > 31
    ) {
      setErrorMessage("Please enter a valid Date of Birth.");
      return;
    }
    if (!Number.isFinite(h) || !Number.isFinite(min) || h < 0 || h > 23 || min < 0 || min > 59 || sec < 0 || sec > 59) {
      setErrorMessage("Please enter a valid Time of Birth (HH:MM:SS).");
      return;
    }

    const cityNameClean = (showManualCoords ? manualCity : selectedLoc.cityName).trim() || selectedLoc.cityName;
    const lat = showManualCoords ? parseFloat(manualLat) : selectedLoc.latitude;
    const lon = showManualCoords ? parseFloat(manualLon) : selectedLoc.longitude;
    const tz = showManualCoords ? parseFloat(manualTz) : selectedLoc.timezoneOffsetHours;

    if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
      setErrorMessage("Latitude must be between -90° and +90°.");
      return;
    }
    if (!Number.isFinite(lon) || lon < -180 || lon > 180) {
      setErrorMessage("Longitude must be between -180° and +180°.");
      return;
    }
    if (!Number.isFinite(tz) || Math.abs(tz) > 14) {
      setErrorMessage("Timezone offset must be between -14 and +14 hours.");
      return;
    }

    const finalLocation: GeoLocation = {
      ...selectedLoc,
      cityName: cityNameClean,
      latitude: lat,
      longitude: lon,
      timezoneOffsetHours: tz,
    };

    const localUtcMs = Date.UTC(y, m - 1, d, h, min, sec || 0);
    const targetUtcDate = new Date(localUtcMs - tz * 3600 * 1000);
    if (!Number.isFinite(targetUtcDate.getTime())) {
      setErrorMessage("Could not compute a valid birth timestamp.");
      return;
    }

    try {
      setIsSaving(true);
      const updated = await updateProfile(profile.id, {
        name: trimmedName,
        dateIso: targetUtcDate.toISOString(),
        location: finalLocation,
        gender,
        ayanamsha,
        isDefault,
        notes: notes.trim() || undefined,
      });
      onSuccess?.(updated);
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to update saved chart.";
      setErrorMessage(msg);
    } finally {
      setIsSaving(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[9999999] flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-chart-modal-title"
    >
      <div className="fixed inset-0" onClick={() => !isSaving && onClose()} />

      <div className="relative z-10 glass-panel bg-slate-950/98 border border-slate-700/80 w-full max-w-lg rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4 my-auto overflow-y-auto max-h-[92vh] custom-scrollbar text-slate-100 animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-800 pb-3.5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-400/35 flex items-center justify-center text-lg text-amber-400 flex-shrink-0">
              ✏️
            </div>
            <div>
              <h2
                id="edit-chart-modal-title"
                className="font-extrabold text-sm sm:text-base text-slate-100 uppercase tracking-wider"
              >
                Edit Saved Birth Chart
              </h2>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {profile.userEmail
                  ? `Synced to DB vault (${profile.userEmail})`
                  : "Saved on this device"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            aria-label="Close Edit Chart Modal"
            className="w-8 h-8 rounded-full bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white flex items-center justify-center text-xs transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Optional Toolbar Adjustments Banner */}
        {hasToolbarAdjustments && (
          <div className="p-3 rounded-2xl bg-amber-950/50 border border-amber-500/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <span className="text-amber-200 font-medium">
              Top toolbar has unsaved Date/Time or Place changes.
            </span>
            <button
              type="button"
              onClick={handleLoadToolbarValues}
              className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-[11px] whitespace-nowrap cursor-pointer shadow"
            >
              Use Toolbar Values
            </button>
          </div>
        )}

        {/* Validation / Server Error */}
        {errorMessage && (
          <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-700 text-rose-200 text-xs font-medium">
            ⚠️ {errorMessage}
          </div>
        )}

        {/* Edit Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          {/* 1. Profile Name */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-300 block" htmlFor="edit-chart-name">
              Profile Name
            </label>
            <input
              id="edit-chart-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={120}
              required
              placeholder="e.g. Self, Spouse, Client..."
              className="w-full bg-slate-900/90 border border-slate-700/80 focus:border-amber-500 rounded-xl p-2.5 text-xs text-slate-100 font-bold focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
          </div>

          {/* 2. Date & Time (with Seconds) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-300 block" htmlFor="edit-chart-dob">
                Date of Birth
              </label>
              <input
                id="edit-chart-dob"
                type="date"
                value={dateStr}
                onChange={(e) => setDateStr(e.target.value)}
                required
                className="w-full bg-slate-900/90 border border-slate-700/80 focus:border-amber-500 rounded-xl p-2.5 text-xs text-slate-100 font-mono focus:outline-none focus:ring-1 focus:ring-amber-500"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-300 flex items-center justify-between" htmlFor="edit-chart-time">
                <span>Time of Birth</span>
                <span className="text-[10px] text-amber-400 font-normal">HH:MM:SS</span>
              </label>
              <input
                id="edit-chart-time"
                type="time"
                step="1"
                value={timeStr}
                onChange={(e) => setTimeStr(e.target.value)}
                required
                className="w-full bg-slate-900/90 border border-slate-700/80 focus:border-amber-500 rounded-xl p-2.5 text-xs text-slate-100 font-mono focus:outline-none focus:ring-1 focus:ring-amber-500"
              />
            </div>
          </div>

          {/* 3. Gender & Ayanamsha */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-300 block">Gender</span>
              <div className="grid grid-cols-2 gap-2">
                {(["male", "female"] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGender(g)}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                      gender === g
                        ? g === "female"
                          ? "bg-pink-950 border-pink-400 text-pink-200 shadow-md"
                          : "bg-sky-950 border-sky-400 text-sky-200 shadow-md"
                        : "bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <span>{g === "female" ? "♀ Female" : "♂ Male"}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-300 block" htmlFor="edit-chart-ayanamsha">
                Ayanamsha
              </label>
              <select
                id="edit-chart-ayanamsha"
                value={ayanamsha}
                onChange={(e) => setAyanamsha(e.target.value as AyanamshaType)}
                className="w-full bg-slate-900/90 border border-slate-700/80 focus:border-amber-500 rounded-xl p-2.5 text-xs text-slate-100 font-semibold focus:outline-none focus:ring-1 focus:ring-amber-500"
              >
                {AYANAMSHA_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 4. Place of Birth & Coordinates */}
          <div className="space-y-2 pt-2 border-t border-slate-800/80">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                Place of Birth
              </span>
              <button
                type="button"
                onClick={() => setShowManualCoords((prev) => !prev)}
                className="text-[10.5px] text-slate-400 hover:text-amber-300 font-bold underline cursor-pointer"
              >
                {showManualCoords ? "Hide Coordinates" : "Fine-tune Coordinates"}
              </button>
            </div>

            <PlaceAutocompleteInput
              value={citySearch}
              onChange={setCitySearch}
              onSelectLocation={(loc) => {
                applyLocationSelection(loc);
                setCitySearch("");
              }}
              placeholder="Search new city/town to replace place..."
            />

            <div className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between text-xs gap-2">
              <div className="flex items-center gap-2 truncate">
                <span className="text-amber-400">📍</span>
                <span className="font-bold text-slate-200 truncate">
                  {selectedLoc.cityName}
                  {selectedLoc.country ? `, ${selectedLoc.country}` : ""}
                </span>
              </div>
              <span className="text-[10px] text-emerald-400 font-mono flex-shrink-0">
                {selectedLoc.latitude.toFixed(2)}°, {selectedLoc.longitude.toFixed(2)}° (UTC
                {selectedLoc.timezoneOffsetHours >= 0 ? "+" : ""}
                {selectedLoc.timezoneOffsetHours})
              </span>
            </div>

            {showManualCoords && (
              <div className="space-y-2 p-2.5 rounded-xl bg-slate-900/60 border border-slate-800">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 block mb-1" htmlFor="edit-chart-city">
                    Place Label
                  </label>
                  <input
                    id="edit-chart-city"
                    type="text"
                    maxLength={120}
                    value={manualCity}
                    onChange={(e) => setManualCity(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-1.5 text-xs text-slate-100 font-semibold"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 block mb-1" htmlFor="edit-chart-lat">
                      Latitude
                    </label>
                    <input
                      id="edit-chart-lat"
                      type="number"
                      step="0.0001"
                      onWheel={(e) => e.currentTarget.blur()}
                      value={manualLat}
                      onChange={(e) => setManualLat(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg p-1.5 text-xs text-slate-100 font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 block mb-1" htmlFor="edit-chart-lon">
                      Longitude
                    </label>
                    <input
                      id="edit-chart-lon"
                      type="number"
                      step="0.0001"
                      onWheel={(e) => e.currentTarget.blur()}
                      value={manualLon}
                      onChange={(e) => setManualLon(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg p-1.5 text-xs text-slate-100 font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 block mb-1" htmlFor="edit-chart-tz">
                      UTC Offset (h)
                    </label>
                    <input
                      id="edit-chart-tz"
                      type="number"
                      step="0.25"
                      onWheel={(e) => e.currentTarget.blur()}
                      value={manualTz}
                      onChange={(e) => setManualTz(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg p-1.5 text-xs text-slate-100 font-mono"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 5. Notes & Default Flag */}
          <div className="space-y-2.5 pt-1 border-t border-slate-800/80">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-300 block" htmlFor="edit-chart-notes">
                Notes (Optional)
              </label>
              <textarea
                id="edit-chart-notes"
                rows={2}
                maxLength={2000}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="BTR notes, consultation reminders, life milestones..."
                className="w-full bg-slate-900/90 border border-slate-700/80 focus:border-amber-500 rounded-xl p-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-500 resize-none"
              />
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-300 font-semibold cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isDefault}
                onChange={(e) => setIsDefault(e.target.checked)}
                className="w-4 h-4 rounded accent-amber-500 cursor-pointer"
              />
              <span>Set as Default Chart (auto-opens on cloud sync)</span>
            </label>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/20 flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {isSaving ? (
                <>
                  <span className="animate-spin">⏳</span>
                  <span>Updating...</span>
                </>
              ) : (
                <>
                  <span>💾</span>
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
