"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useAstroStore } from "../store/useAstroStore";
import { calculateVimshottariDasha } from "../engine/dasha";
import {
  DASHA_LEVELS,
  findActiveDashaPath,
  getDashaDrilldownView,
  stepBackDashaPath,
  type DashaDrilldownRow,
} from "../engine/dashaDrilldown";
import { formatUtcDateToLocalParts, resolveTimezoneOffset } from "../engine/timeUtils";
import type { GeoLocation } from "../engine/types";

function formatDashaTimestamp(
  date: Date,
  precision: "date" | "hm" | "hms",
  location: GeoLocation
): string {
  const parts = formatUtcDateToLocalParts(date, location, "local");
  if (precision === "date") {
    return parts.formattedDate;
  }
  const timePortion = precision === "hm" ? parts.timeStr.slice(0, 5) : parts.timeStr;
  return `${parts.formattedDate}, ${timePortion}`;
}

export default function DashaDrilldownList() {
  const { ephemeris, currentDate, location, setViewMode } = useAstroStore();
  const [path, setPath] = useState<number[]>([]);
  const [selectedLeafIdx, setSelectedLeafIdx] = useState<number | null>(null);
  const [evalDate, setEvalDate] = useState<Date>(() => new Date());

  const birthDate = useMemo(() => {
    if (currentDate instanceof Date && Number.isFinite(currentDate.getTime())) {
      return currentDate;
    }
    const fallback = new Date(ephemeris.utcDate);
    return Number.isFinite(fallback.getTime()) ? fallback : new Date();
  }, [currentDate, ephemeris.utcDate]);

  const birthMs = birthDate.getTime();
  const moonLon = ephemeris.planets.Moon?.siderealLongitude;
  const hasValidMoon = typeof moonLon === "number" && Number.isFinite(moonLon);

  // Reset drill-down stack whenever chart timestamp or natal Moon changes
  useEffect(() => {
    setPath([]);
    setSelectedLeafIdx(null);
    setEvalDate(new Date());
  }, [birthMs, moonLon]);

  const dashaResult = useMemo(() => {
    if (!hasValidMoon) return null;
    return calculateVimshottariDasha(new Date(birthMs), moonLon, evalDate);
  }, [hasValidMoon, birthMs, moonLon, evalDate]);

  const view = useMemo(() => {
    if (!dashaResult) return null;
    return getDashaDrilldownView(dashaResult, path, evalDate);
  }, [dashaResult, path, evalDate]);

  const activeSummaryChain = useMemo(() => {
    if (!dashaResult) return null;
    const activeIndices = findActiveDashaPath(dashaResult, evalDate, 3);
    if (activeIndices.length === 0) return null;
    const activeView = getDashaDrilldownView(dashaResult, activeIndices, evalDate);
    return activeView.breadcrumbs.map((b) => b.lord.name);
  }, [dashaResult, evalDate]);

  const tzLabel = useMemo(() => {
    const offset = resolveTimezoneOffset(location);
    const sign = offset >= 0 ? "+" : "";
    return `UTC${sign}${offset}`;
  }, [location]);

  if (!hasValidMoon || !dashaResult || !view) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-xs text-slate-400">
        Unable to compute Vimshottari Dasha: Moon sidereal longitude is unavailable for the active chart.
      </div>
    );
  }

  const handleGoBack = () => {
    setSelectedLeafIdx(null);
    setPath((prev) => stepBackDashaPath(prev));
  };

  const handleRowClick = (item: DashaDrilldownRow) => {
    if (item.canDrillDown) {
      setSelectedLeafIdx(null);
      setPath([...view.effectivePath, item.index]);
    } else {
      setSelectedLeafIdx((prev) => (prev === item.index ? null : item.index));
    }
  };

  const handleJumpToActive = () => {
    const now = new Date();
    setEvalDate(now);
    const activePath = findActiveDashaPath(dashaResult, now, 3);
    setSelectedLeafIdx(null);
    setPath(activePath);
  };

  const inspectedLeaf =
    !view.nextLevel && selectedLeafIdx !== null
      ? view.items[selectedLeafIdx] ?? null
      : !view.nextLevel && view.activeRowIndex >= 0
      ? view.items[view.activeRowIndex] ?? null
      : null;

  return (
    <div className="flex flex-col gap-3">
      {/* Top Navigation & Back Arrow Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/75 px-3 py-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={handleGoBack}
            disabled={!view.canGoBack}
            aria-label="Go back one Dasha level"
            title={view.canGoBack ? "Go back one level" : "Already at Mahadasha list"}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-all ${
              view.canGoBack
                ? "cursor-pointer border-amber-500/40 bg-slate-800 text-amber-300 hover:bg-slate-700 hover:text-amber-200 shadow-sm"
                : "cursor-not-allowed border-slate-800 bg-slate-900/40 text-slate-600"
            }`}
          >
            <svg
              className="h-3.5 w-3.5 shrink-0"
              viewBox="0 0 20 20"
              fill="currentColor"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                d="M17 10a.75.75 0 01-.75.75H5.612l4.158 3.96a.75.75 0 11-1.04 1.08l-5.5-5.25a.75.75 0 010-1.08l5.5-5.25a.75.75 0 111.04 1.08L5.612 9.25H16.25A.75.75 0 0117 10z"
                clipRule="evenodd"
              />
            </svg>
            <span>Back</span>
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-slate-100 truncate">
                {view.currentLevel.title}
              </span>
              <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                {view.currentLevel.shortLabel} · {view.currentLevel.depth + 1}/{DASHA_LEVELS.length}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 truncate">
              {view.nextLevel
                ? `Click any planet to open its ${view.nextLevel.title}s`
                : `Final tier (${view.currentLevel.hindiTitle}) — click a row for classical notes`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleJumpToActive}
            title="Jump straight to the active Sookshmadasha chain right now"
            className="cursor-pointer rounded-lg border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 transition-colors hover:bg-emerald-500/25"
          >
            Jump to Active
          </button>
          <button
            type="button"
            onClick={() => setViewMode("dasha")}
            title="Open full multi-column Vimshottari Dasha explorer"
            className="cursor-pointer rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-slate-300 transition-colors hover:border-amber-500/40 hover:text-amber-300"
          >
            Full View ↗
          </button>
        </div>
      </div>

      {/* Interactive Breadcrumb Chain */}
      <div className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-800/80 bg-slate-900/50 px-2.5 py-1.5 text-[11px]">
        <button
          type="button"
          onClick={() => {
            setSelectedLeafIdx(null);
            setPath([]);
          }}
          className={`cursor-pointer rounded px-1.5 py-0.5 font-semibold transition-colors ${
            view.breadcrumbs.length === 0
              ? "bg-amber-500/20 text-amber-300"
              : "text-slate-300 hover:bg-slate-800 hover:text-white"
          }`}
        >
          Mahadashas
        </button>

        {view.breadcrumbs.map((crumb) => {
          const isImmediateParent = crumb.depth === view.breadcrumbs.length - 1;
          return (
            <React.Fragment key={`${crumb.level.code}-${crumb.index}`}>
              <span className="text-slate-600">›</span>
              <button
                type="button"
                onClick={() => {
                  setSelectedLeafIdx(null);
                  setPath(view.effectivePath.slice(0, crumb.depth + 1));
                }}
                className={`cursor-pointer rounded px-1.5 py-0.5 font-semibold transition-colors ${
                  isImmediateParent
                    ? "bg-indigo-500/20 text-indigo-200 border border-indigo-500/30"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                {crumb.lord.symbol} {crumb.lord.name} {crumb.level.shortLabel}
              </button>
            </React.Fragment>
          );
        })}

        {view.breadcrumbs.length > 0 && (
          <>
            <span className="text-slate-600">›</span>
            <span className="rounded bg-amber-500/15 px-1.5 py-0.5 font-semibold text-amber-300">
              {view.currentLevel.title}s
            </span>
          </>
        )}
      </div>

      {/* Nakshatra & Active Running Summary Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-slate-400">
        <div>
          Janma Nakshatra:{" "}
          <span className="font-semibold text-slate-200">{dashaResult.startingNakshatraName}</span>{" "}
          · Balance:{" "}
          <span className="font-semibold text-amber-300">
            {dashaResult.startingLord.name} ({dashaResult.balanceFormatted})
          </span>
        </div>
        <div className="flex items-center gap-2">
          {activeSummaryChain && (
            <span>
              Now:{" "}
              <span className="font-semibold text-emerald-300">
                {activeSummaryChain.join(" › ")}
              </span>
            </span>
          )}
          <span className="text-slate-500">({tzLabel})</span>
        </div>
      </div>

      {/* Selected Parent Span Summary when Drilled Down */}
      {view.parentPeriod && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-indigo-500/25 bg-indigo-950/20 px-3 py-2 text-xs">
          <div className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full shrink-0"
              style={{ backgroundColor: view.parentPeriod.lord.color }}
            />
            <span className="font-semibold text-slate-100">
              {view.parentPeriod.lord.name} {view.parentPeriod.level.title}
            </span>
            <span className="text-slate-400">({view.parentPeriod.durationLabel})</span>
          </div>
          <span className="font-mono text-[11px] text-slate-300">
            {formatDashaTimestamp(
              view.parentPeriod.startDate,
              view.parentPeriod.level.timePrecision,
              location
            )}{" "}
            →{" "}
            {formatDashaTimestamp(
              view.parentPeriod.endDate,
              view.parentPeriod.level.timePrecision,
              location
            )}
          </span>
        </div>
      )}

      {/* 9-Row Interactive Drill-Down List */}
      <div className="flex flex-col gap-1.5">
        {view.items.map((item) => {
          const isLeafSelected = !item.canDrillDown && selectedLeafIdx === item.index;
          return (
            <button
              key={`${view.currentLevel.code}-${item.lord.id}-${item.index}`}
              type="button"
              onClick={() => handleRowClick(item)}
              className={`group flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left transition-all ${
                item.isActive
                  ? "border-emerald-500/50 bg-emerald-950/25 hover:bg-emerald-950/40 ring-1 ring-emerald-500/25"
                  : isLeafSelected
                  ? "border-amber-500/50 bg-amber-950/20 hover:bg-amber-950/30"
                  : "border-slate-800/90 bg-slate-900/55 hover:border-amber-500/40 hover:bg-slate-800/70"
              }`}
            >
              {/* Left: Planet Identity */}
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0 shadow-sm"
                  style={{ backgroundColor: item.lord.color }}
                />
                <span className="text-sm font-bold text-slate-200 shrink-0">
                  {item.lord.symbol}
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-bold text-slate-100">
                      {item.lord.name}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      ({item.lord.hindiName})
                    </span>
                    {item.isActive && (
                      <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-300 border border-emerald-500/40">
                        Active
                      </span>
                    )}
                  </div>
                  {item.classicalEffect && (
                    <p className="mt-0.5 text-[10px] text-slate-400 line-clamp-1">
                      {item.classicalEffect}
                    </p>
                  )}
                </div>
              </div>

              {/* Right: Span & Drill Chevron */}
              <div className="flex items-center gap-2.5 shrink-0">
                <div className="text-right">
                  <div className="font-mono text-[11px] text-slate-200">
                    {formatDashaTimestamp(
                      item.startDate,
                      view.currentLevel.timePrecision,
                      location
                    )}{" "}
                    <span className="text-slate-500">→</span>{" "}
                    {formatDashaTimestamp(
                      item.endDate,
                      view.currentLevel.timePrecision,
                      location
                    )}
                  </div>
                  <div className="text-[10px] font-semibold text-amber-300/90">
                    {item.durationLabel}
                  </div>
                </div>

                {item.canDrillDown && (
                  <span
                    aria-hidden="true"
                    className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-slate-700/80 bg-slate-950/60 text-xs font-bold text-slate-400 transition-colors group-hover:border-amber-500/50 group-hover:text-amber-300"
                  >
                    ›
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Classical Context Card for Leaf (Dehadasha) Selection */}
      {inspectedLeaf && inspectedLeaf.classicalEffect && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-950/15 p-3 text-xs text-slate-200">
          <div className="mb-1 flex items-center justify-between gap-2">
            <span className="font-bold text-amber-300">
              {inspectedLeaf.lord.symbol} {inspectedLeaf.lord.name} Dehadasha Insight
            </span>
            <span className="font-mono text-[10px] text-slate-400">
              {inspectedLeaf.durationLabel}
            </span>
          </div>
          <p className="leading-relaxed text-slate-300">{inspectedLeaf.classicalEffect}</p>
        </div>
      )}
    </div>
  );
}
