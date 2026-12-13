import { RASHIS } from "./constants";
import type { EphemerisResult } from "./types";
import { calculateJaiminiKarakas, type KarakaCode } from "./jaimini";
import { calculateInduLagna, calculateBhagyaBindu } from "./samirTripathiSuite";
import {
  calculateShodashavargaChart,
  VARGA_DEFINITIONS,
  type VargaId,
  type VargaMeta,
} from "./shodashavarga";
import { calculateGochar, type GocharResult, type PlanetTransitInfo } from "./gochar";

export const VARGA_ORDER: readonly VargaId[] = [
  "D1",
  "D2",
  "D3",
  "D4",
  "D7",
  "D9",
  "D10",
  "D12",
  "D16",
  "D20",
  "D24",
  "D27",
  "D30",
  "D40",
  "D45",
  "D60",
] as const;

export type KundliChartMode =
  | { kind: "varga"; vargaId: VargaId }
  | { kind: "transit"; anchor: "lagna" | "moon"; includeNatal: boolean };

export interface KundliOccupantBadge {
  id: string;
  aspectPlanetId: string;
  symbol: string;
  name: string;
  fullName: string;
  isRetro?: boolean;
  isUpagraha?: boolean;
  isSpecialPoint?: boolean;
  pointType?: "IL" | "BB";
  tooltip?: string;
  deg: number;
  rashiIndex: number;
  karakaCode?: KarakaCode;
  isTransit?: boolean;
  isVargottama?: boolean;
  dignity?: string;
  netEfficacy?: PlanetTransitInfo["netEfficacy"];
}

export interface KundliChartScene {
  mode: KundliChartMode;
  baseAscRashiIndex: number;
  baseLagnaDeg: number | null;
  baseNakshatraName: string | null;
  chartCenterTitle: string;
  vargaMeta: VargaMeta | null;
  vargottamaPlanets: string[];
  gocharSummary: GocharResult | null;
  houseOccupants: Record<number, KundliOccupantBadge[]>;
}

function normRashiIndex(longitude: number): number {
  const norm = ((longitude % 360) + 360) % 360;
  return Math.floor(norm / 30) % 12;
}

function houseFromAnchor(rashiIndex: number, anchorRashiIndex: number): number {
  return ((rashiIndex - anchorRashiIndex + 12) % 12) + 1;
}

function createEmptyHouseMap(): Record<number, KundliOccupantBadge[]> {
  const map: Record<number, KundliOccupantBadge[]> = {};
  for (let h = 1; h <= 12; h++) map[h] = [];
  return map;
}

/**
 * Builds the chart scene uniformly for D1 Natal, any D2–D60 Shodashavarga chart,
 * or live Current Transit (Gochar) anchored to the opened DOB's Natal Lagna or Natal Moon.
 */
export function buildKundliChartScene(params: {
  mode: KundliChartMode;
  natalEphemeris: EphemerisResult;
  transitEphemeris?: EphemerisResult | null;
  showUpagrahas: boolean;
  showModernPlanets: boolean;
  jaimini?: ReturnType<typeof calculateJaiminiKarakas>;
  induLagna?: ReturnType<typeof calculateInduLagna>;
  bhagyaBindu?: ReturnType<typeof calculateBhagyaBindu>;
}): KundliChartScene {
  const { mode, natalEphemeris, showUpagrahas, showModernPlanets } = params;
  const jaimini = params.jaimini ?? calculateJaiminiKarakas(natalEphemeris);
  const induLagna = params.induLagna ?? calculateInduLagna(natalEphemeris);
  const bhagyaBindu = params.bhagyaBindu ?? calculateBhagyaBindu(natalEphemeris);
  const houseOccupants = createEmptyHouseMap();

  // 1. Live Transit (Gochar) Chart Mode evaluated over the opened DOB
  if (mode.kind === "transit") {
    const activeTransit = params.transitEphemeris ?? natalEphemeris;
    const gocharSummary = calculateGochar(natalEphemeris, activeTransit);

    const moonLon = natalEphemeris.planets.Moon?.siderealLongitude;
    const baseAscRashiIndex =
      mode.anchor === "moon" && typeof moonLon === "number" && Number.isFinite(moonLon)
        ? normRashiIndex(moonLon)
        : normRashiIndex(natalEphemeris.ascendant.siderealLongitude);

    const anchorLon =
      mode.anchor === "moon" && typeof moonLon === "number" && Number.isFinite(moonLon)
        ? moonLon
        : natalEphemeris.ascendant.siderealLongitude;
    const baseNakshatraName =
      mode.anchor === "moon"
        ? natalEphemeris.planets.Moon?.nakshatra.sanskritName ?? null
        : natalEphemeris.ascendant.nakshatra.sanskritName;

    if (mode.includeNatal) {
      Object.values(natalEphemeris.planets).forEach((p) => {
        if (!showModernPlanets && p.isModernPlanet) return;
        const rIdx = normRashiIndex(p.siderealLongitude);
        const relHouse = houseFromAnchor(rIdx, baseAscRashiIndex);
        const karaka = jaimini.planetToKaraka[p.id];
        houseOccupants[relHouse].push({
          id: p.id,
          aspectPlanetId: p.id,
          symbol: p.symbol,
          name: p.name.substring(0, 2),
          fullName: `Natal ${p.name}`,
          isRetro: p.isRetrograde,
          deg: ((p.siderealLongitude % 30) + 30) % 30,
          rashiIndex: rIdx,
          karakaCode: karaka?.code,
          isTransit: false,
          tooltip: `Natal ${p.name} (${RASHIS[rIdx].englishName} ${(p.siderealLongitude % 30).toFixed(1)}°) • H${relHouse} from ${mode.anchor === "moon" ? "Natal Moon" : "Natal Lagna"}`,
        });
      });

      if (showUpagrahas) {
        Object.values(natalEphemeris.upagrahas).forEach((u) => {
          const rIdx = normRashiIndex(u.siderealLongitude);
          const relHouse = houseFromAnchor(rIdx, baseAscRashiIndex);
          houseOccupants[relHouse].push({
            id: u.id,
            aspectPlanetId: u.id,
            symbol: "✦",
            name: u.name.substring(0, 2),
            fullName: `Natal ${u.name}`,
            isUpagraha: true,
            deg: ((u.siderealLongitude % 30) + 30) % 30,
            rashiIndex: rIdx,
            isTransit: false,
          });
        });
      }
    }

    const transitInfoById = new Map(gocharSummary.transits.map((t) => [t.id, t]));
    Object.values(activeTransit.planets).forEach((tp) => {
      if (!showModernPlanets && tp.isModernPlanet) return;
      const rIdx = normRashiIndex(tp.siderealLongitude);
      const relHouse = houseFromAnchor(rIdx, baseAscRashiIndex);
      const info = transitInfoById.get(tp.id);
      houseOccupants[relHouse].push({
        id: `transit_${tp.id}`,
        aspectPlanetId: tp.id,
        symbol: tp.symbol,
        name: tp.name.substring(0, 2),
        fullName: `Transit ${tp.name}`,
        isRetro: tp.isRetrograde,
        deg: ((tp.siderealLongitude % 30) + 30) % 30,
        rashiIndex: rIdx,
        isTransit: true,
        netEfficacy: info?.netEfficacy,
        tooltip: `Transit ${tp.name} (गोचर): ${RASHIS[rIdx].englishName} ${(tp.siderealLongitude % 30).toFixed(1)}° • H${relHouse} from ${mode.anchor === "moon" ? "Moon" : "Lagna"}${info ? ` • ${info.netEfficacy} (H${info.transitHouseFromMoon} from Moon)` : ""}`,
      });
    });

    return {
      mode,
      baseAscRashiIndex,
      baseLagnaDeg: ((anchorLon % 30) + 30) % 30,
      baseNakshatraName,
      chartCenterTitle: mode.anchor === "moon" ? "Chandra Gochar" : "Live Gochar",
      vargaMeta: null,
      vargottamaPlanets: [],
      gocharSummary,
      houseOccupants,
    };
  }

  // 2. Shodashavarga D2–D60 Divisional Chart Mode
  if (mode.vargaId !== "D1") {
    const vargaChart = calculateShodashavargaChart(
      natalEphemeris,
      mode.vargaId,
      showUpagrahas,
      showModernPlanets
    );
    const meta = vargaChart.varga;

    vargaChart.entities.forEach((e) => {
      const targetHouse = houseOccupants[e.house] ? e.house : 1;
      houseOccupants[targetHouse].push({
        id: e.id,
        aspectPlanetId: e.id,
        symbol: e.symbol,
        name: e.name.substring(0, 2),
        fullName: e.name,
        isRetro: e.isRetro,
        isUpagraha: e.isUpagraha,
        isVargottama: e.isVargottama,
        dignity: e.dignity,
        deg: e.natalDegrees,
        rashiIndex: e.vargaSignIndex,
        tooltip: e.isUpagraha
          ? `${e.name} (Upagraha) in ${e.vargaRashi.englishName} (${meta.id})`
          : `${e.name} (${meta.id}): ${e.vargaRashi.englishName} • ${e.dignity}${e.isVargottama ? " • Vargottama ★" : ""}${e.isRetro ? " • Retrograde" : ""}`,
      });
    });

    return {
      mode,
      baseAscRashiIndex: vargaChart.ascendant.vargaSignIndex,
      baseLagnaDeg: null,
      baseNakshatraName: null,
      chartCenterTitle: `${meta.id} ${meta.name}`,
      vargaMeta: meta,
      vargottamaPlanets: vargaChart.vargottamaPlanets,
      gocharSummary: null,
      houseOccupants,
    };
  }

  // 3. Default D1 Natal Rashi Kundli Mode
  const baseAscRashiIndex = normRashiIndex(natalEphemeris.ascendant.siderealLongitude);

  Object.values(natalEphemeris.planets).forEach((p) => {
    if (!showModernPlanets && p.isModernPlanet) return;
    const karaka = jaimini.planetToKaraka[p.id];
    const rIdx = normRashiIndex(p.siderealLongitude);
    houseOccupants[p.house].push({
      id: p.id,
      aspectPlanetId: p.id,
      symbol: p.symbol,
      name: p.name.substring(0, 2),
      fullName: p.name,
      isRetro: p.isRetrograde,
      deg: ((p.siderealLongitude % 30) + 30) % 30,
      rashiIndex: rIdx,
      karakaCode: karaka?.code,
    });
  });

  if (induLagna && induLagna.induLagnaHouseFromD1) {
    const rIdx = normRashiIndex(induLagna.induLagnaLongitude);
    houseOccupants[induLagna.induLagnaHouseFromD1].push({
      id: "indu_lagna",
      aspectPlanetId: "indu_lagna",
      symbol: "💰",
      name: "IL",
      fullName: `Indu Lagna (${induLagna.induLagnaRashi.englishName})`,
      isSpecialPoint: true,
      pointType: "IL",
      deg: ((induLagna.induLagnaLongitude % 30) + 30) % 30,
      rashiIndex: rIdx,
      tooltip: `Indu Lagna (IL - Moon-Ray Wealth): ${induLagna.induLagnaRashi.englishName} ${(induLagna.induLagnaLongitude % 30).toFixed(1)}° (${induLagna.wealthGrade})`,
    });
  }

  if (bhagyaBindu && bhagyaBindu.house) {
    const rIdx = normRashiIndex(bhagyaBindu.longitude);
    houseOccupants[bhagyaBindu.house].push({
      id: "bhagya_bindu",
      aspectPlanetId: "bhagya_bindu",
      symbol: "🎯",
      name: "BB",
      fullName: `Bhagya Bindu (${bhagyaBindu.rashi.englishName})`,
      isSpecialPoint: true,
      pointType: "BB",
      deg: ((bhagyaBindu.longitude % 30) + 30) % 30,
      rashiIndex: rIdx,
      tooltip: `Bhagya Bindu (BB - Fortune Point): ${bhagyaBindu.rashi.englishName} ${(bhagyaBindu.longitude % 30).toFixed(1)}° in House ${bhagyaBindu.house} (${bhagyaBindu.nakshatra})`,
    });
  }

  if (showUpagrahas) {
    Object.values(natalEphemeris.upagrahas).forEach((u) => {
      const rIdx = normRashiIndex(u.siderealLongitude);
      houseOccupants[u.house].push({
        id: u.id,
        aspectPlanetId: u.id,
        symbol: "✦",
        name: u.name.substring(0, 2),
        fullName: u.name,
        isUpagraha: true,
        deg: ((u.siderealLongitude % 30) + 30) % 30,
        rashiIndex: rIdx,
      });
    });
  }

  return {
    mode,
    baseAscRashiIndex,
    baseLagnaDeg: ((natalEphemeris.ascendant.siderealLongitude % 30) + 30) % 30,
    baseNakshatraName: natalEphemeris.ascendant.nakshatra.sanskritName,
    chartCenterTitle: "Rashi Kundli",
    vargaMeta: VARGA_DEFINITIONS.D1,
    vargottamaPlanets: [],
    gocharSummary: null,
    houseOccupants,
  };
}
