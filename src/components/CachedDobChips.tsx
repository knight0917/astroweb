"use client";

import React from "react";
import { useAstroStore } from "../store/useAstroStore";
import { isCachedDobMatch } from "../lib/dobCache";

interface CachedDobChipsProps {
  compact?: boolean;
  onSelectEntry?: () => void;
  showClear?: boolean;
}

/**
 * Reusable 1-click switcher strip for auto-cached recent DOBs.
 */
export function CachedDobChips({
  compact = false,
  onSelectEntry,
  showClear = false,
}: CachedDobChipsProps) {
  const {
    cachedDobs,
    currentDate,
    location,
    gender,
    isLive,
    loadCachedDob,
    removeCachedDobById,
    clearCachedDobs,
  } = useAstroStore();

  if (cachedDobs.length === 0) return null;

  return (
    <div
      className={`flex items-center gap-1.5 min-w-0 ${
        compact ? "flex-wrap max-h-24 overflow-y-auto custom-scrollbar" : "overflow-x-auto no-scrollbar"
      }`}
    >
      {cachedDobs.map((entry) => {
        const active = isCachedDobMatch(entry, currentDate, location, gender, isLive);
        const displayTitle = entry.profileName
          ? `${entry.profileName} · ${entry.label}`
          : entry.label;

        return (
          <div
            key={entry.id}
            className={`inline-flex items-center rounded-lg border transition-all flex-shrink-0 ${
              compact ? "text-[9.5px]" : "text-[11px]"
            } font-bold ${
              active
                ? "bg-amber-500/20 border-amber-400 text-amber-200 ring-1 ring-amber-400/40 shadow-sm"
                : "bg-slate-900/90 hover:bg-slate-800 border-slate-700/80 hover:border-amber-400/60 text-slate-300"
            }`}
          >
            <button
              type="button"
              onClick={() => {
                loadCachedDob(entry);
                onSelectEntry?.();
              }}
              className={`${
                compact ? "px-1.5 py-0.5 max-w-[175px]" : "px-2.5 py-1"
              } flex items-center gap-1.5 cursor-pointer truncate`}
              title={`Switch to ${displayTitle} (${entry.location.cityName}, ${entry.gender === "female" ? "Female" : "Male"})`}
            >
              {active && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0" />
              )}
              <span className="truncate">{displayTitle}</span>
              {!compact && (
                <span className="text-[9.5px] text-slate-400 font-medium hidden sm:inline">
                  • {entry.location.cityName}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                removeCachedDobById(entry.id);
              }}
              aria-label={`Remove cached DOB ${displayTitle}`}
              title="Remove from DOB cache"
              className="pr-1.5 pl-0.5 text-slate-500 hover:text-rose-400 cursor-pointer transition-colors"
            >
              ×
            </button>
          </div>
        );
      })}

      {showClear && cachedDobs.length > 1 && (
        <button
          type="button"
          onClick={clearCachedDobs}
          className="px-2 py-0.5 text-[10px] font-bold text-slate-500 hover:text-rose-400 cursor-pointer flex-shrink-0 transition-colors"
          title="Clear all cached DOBs"
        >
          Clear
        </button>
      )}
    </div>
  );
}
