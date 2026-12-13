"use client";

import React from "react";
import { useAstroStore } from "../store/useAstroStore";

interface UpagrahaToggleButtonProps {
  compact?: boolean;
  className?: string;
}

/**
 * Global toggle button controlling Upagraha visibility across all 2D/3D charts.
 */
export default function UpagrahaToggleButton({
  compact = false,
  className = "",
}: UpagrahaToggleButtonProps) {
  const { showUpagrahas, setShowUpagrahas } = useAstroStore();

  return (
    <button
      type="button"
      onClick={() => setShowUpagrahas(!showUpagrahas)}
      aria-pressed={showUpagrahas}
      title={
        showUpagrahas
          ? "Hide 11 Upagrahas (Mandi, Gulika, Dhuma, etc.) from all charts"
          : "Show 11 Upagrahas (Mandi, Gulika, Dhuma, etc.) in all charts"
      }
      className={`rounded-lg font-bold border transition-all cursor-pointer inline-flex items-center gap-1 whitespace-nowrap ${
        compact ? "px-2.5 py-1.5 text-xs" : "px-2.5 py-1 text-[11px]"
      } ${
        showUpagrahas
          ? "bg-purple-900/60 border-purple-500 text-purple-200 shadow-sm shadow-purple-500/20"
          : "bg-slate-900/90 border-slate-700 text-slate-300 hover:border-purple-500/50 hover:text-purple-200"
      } ${className}`}
    >
      <span className={showUpagrahas ? "text-purple-300" : "text-slate-400"}>✦</span>
      <span>
        {compact
          ? showUpagrahas
            ? "Upagrahas: On"
            : "Show Upagrahas"
          : showUpagrahas
          ? "Hide Upagrahas"
          : "Show Upagrahas"}
      </span>
    </button>
  );
}
