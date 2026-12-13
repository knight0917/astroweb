import {
  calculateDehadashas,
  calculatePranadashas,
  calculateSookshmadashas,
  formatSubPeriodDuration,
  getBphsSubPeriodEffect,
  type AntardashaNode,
  type DashaLord,
  type DehadashaNode,
  type MahadashaNode,
  type PranadashaNode,
  type PratyantardashaNode,
  type SookshmadashaNode,
  type VimshottariDashaResult,
} from "./dasha";

export type DashaLevelCode = "MD" | "AD" | "PD" | "SD" | "PrD" | "DD";

export interface DashaLevelMeta {
  code: DashaLevelCode;
  depth: number;
  title: string;
  shortLabel: string;
  hindiTitle: string;
  timePrecision: "date" | "hm" | "hms";
}

export const DASHA_LEVELS: readonly DashaLevelMeta[] = [
  { code: "MD", depth: 0, title: "Mahadasha", shortLabel: "MD", hindiTitle: "महादशा", timePrecision: "date" },
  { code: "AD", depth: 1, title: "Antardasha", shortLabel: "AD", hindiTitle: "अन्तर्दशा", timePrecision: "date" },
  { code: "PD", depth: 2, title: "Pratyantardasha", shortLabel: "PD", hindiTitle: "प्रत्यन्तर्दशा", timePrecision: "hm" },
  { code: "SD", depth: 3, title: "Sookshmadasha", shortLabel: "SD", hindiTitle: "सूक्ष्मदशा", timePrecision: "hm" },
  { code: "PrD", depth: 4, title: "Pranadasha", shortLabel: "PrD", hindiTitle: "प्राणदशा", timePrecision: "hms" },
  { code: "DD", depth: 5, title: "Dehadasha", shortLabel: "DD", hindiTitle: "देहदशा", timePrecision: "hms" },
] as const;

export interface DashaBreadcrumb {
  depth: number;
  index: number;
  level: DashaLevelMeta;
  lord: DashaLord;
  startDate: Date;
  endDate: Date;
  durationLabel: string;
}

export interface DashaDrilldownRow {
  index: number;
  lord: DashaLord;
  startDate: Date;
  endDate: Date;
  durationLabel: string;
  isActive: boolean;
  canDrillDown: boolean;
  classicalEffect: string | null;
}

export interface DashaDrilldownView {
  currentLevel: DashaLevelMeta;
  nextLevel: DashaLevelMeta | null;
  effectivePath: number[];
  breadcrumbs: DashaBreadcrumb[];
  parentPeriod: DashaBreadcrumb | null;
  items: DashaDrilldownRow[];
  activeRowIndex: number;
  canGoBack: boolean;
}

type AnyPeriodNode =
  | MahadashaNode
  | AntardashaNode
  | PratyantardashaNode
  | SookshmadashaNode
  | PranadashaNode
  | DehadashaNode;

const MS_PER_DAY = 86_400_000;
const DAYS_PER_YEAR = 365.2425;
const DAYS_PER_MONTH = DAYS_PER_YEAR / 12;

/**
 * Formats period length cleanly across all 6 Vimshottari tiers (years down to seconds).
 */
export function formatDashaLevelDuration(
  level: DashaLevelCode,
  startDate: Date,
  endDate: Date,
  lordYears: number
): string {
  const durationMs = Math.max(0, endDate.getTime() - startDate.getTime());

  if (level === "MD") {
    const exactYears = durationMs / (DAYS_PER_YEAR * MS_PER_DAY);
    if (Math.abs(exactYears - lordYears) < 0.02) {
      return `${lordYears} yrs`;
    }
    const totalDays = durationMs / MS_PER_DAY;
    let y = Math.floor(totalDays / DAYS_PER_YEAR);
    const remDaysAfterY = totalDays - y * DAYS_PER_YEAR;
    let m = Math.floor(remDaysAfterY / DAYS_PER_MONTH);
    let d = Math.round(remDaysAfterY - m * DAYS_PER_MONTH);
    if (d >= 30) {
      m += 1;
      d = 0;
    }
    if (m >= 12) {
      y += 1;
      m -= 12;
    }
    const parts: string[] = [];
    if (y > 0) parts.push(`${y}y`);
    if (m > 0) parts.push(`${m}m`);
    if (y === 0 && d > 0) parts.push(`${d}d`);
    return parts.length > 0 ? `${parts.join(" ")} (Bal)` : "0d";
  }

  if (level === "AD" && durationMs >= 30 * MS_PER_DAY) {
    const totalDays = durationMs / MS_PER_DAY;
    let y = Math.floor(totalDays / DAYS_PER_YEAR);
    const remDaysAfterY = totalDays - y * DAYS_PER_YEAR;
    let m = Math.floor(remDaysAfterY / DAYS_PER_MONTH);
    let d = Math.round(remDaysAfterY - m * DAYS_PER_MONTH);
    if (d >= 30) {
      m += 1;
      d = 0;
    }
    if (m >= 12) {
      y += 1;
      m -= 12;
    }
    const parts: string[] = [];
    if (y > 0) parts.push(`${y}y`);
    if (m > 0) parts.push(`${m}m`);
    if (d > 0 && y === 0) parts.push(`${d}d`);
    return parts.length > 0 ? parts.join(" ") : formatSubPeriodDuration(durationMs);
  }

  return formatSubPeriodDuration(durationMs);
}

function isPeriodActiveAt(node: { startDate: Date; endDate: Date }, evalMs: number): boolean {
  return node.startDate.getTime() <= evalMs && evalMs < node.endDate.getTime();
}

function getChildNodesForDepth(node: AnyPeriodNode, parentDepth: number): AnyPeriodNode[] {
  switch (parentDepth) {
    case 0:
      return (node as MahadashaNode).antardashas;
    case 1:
      return (node as AntardashaNode).pratyantardashas;
    case 2:
      return calculateSookshmadashas(node as PratyantardashaNode);
    case 3:
      return calculatePranadashas(node as SookshmadashaNode);
    case 4:
      return calculateDehadashas(node as PranadashaNode);
    default:
      return [];
  }
}

/**
 * Steps back one hierarchy level in the drill-down path.
 */
export function stepBackDashaPath(path: readonly number[]): number[] {
  if (path.length === 0) return [];
  return path.slice(0, -1);
}

/**
 * Finds the active drill-down index chain down to `targetDepth` (default 3 = Sookshmadasha list).
 * Returns [] if evaluation date lies outside the computed 120-year cycle.
 */
export function findActiveDashaPath(
  result: VimshottariDashaResult,
  evalDate: Date = new Date(),
  targetDepth: number = 3
): number[] {
  const evalMs = Number.isFinite(evalDate.getTime()) ? evalDate.getTime() : Date.now();
  const clampedDepth = Math.max(0, Math.min(DASHA_LEVELS.length - 1, Math.floor(targetDepth)));
  const path: number[] = [];

  let currentNodes: AnyPeriodNode[] = result.mahadashas;
  for (let depth = 0; depth < clampedDepth; depth++) {
    const activeIdx = currentNodes.findIndex((node) => isPeriodActiveAt(node, evalMs));
    if (activeIdx < 0) break;
    path.push(activeIdx);
    currentNodes = getChildNodesForDepth(currentNodes[activeIdx], depth);
    if (currentNodes.length === 0) break;
  }

  return path;
}

/**
 * Resolves the visible level, breadcrumb trail, and 9 period rows for a given selection path.
 * Safely clamps invalid or stale indices so chart switches never crash.
 */
export function getDashaDrilldownView(
  result: VimshottariDashaResult,
  rawPath: readonly number[],
  evalDate: Date = new Date()
): DashaDrilldownView {
  const evalMs = Number.isFinite(evalDate.getTime()) ? evalDate.getTime() : Date.now();
  const maxSelectableParents = DASHA_LEVELS.length - 1;
  const breadcrumbs: DashaBreadcrumb[] = [];
  const effectivePath: number[] = [];

  let currentNodes: AnyPeriodNode[] = result.mahadashas;
  let parentLord: DashaLord | null = null;

  for (let depth = 0; depth < Math.min(rawPath.length, maxSelectableParents); depth++) {
    const idx = rawPath[depth];
    if (!Number.isInteger(idx) || idx < 0 || idx >= currentNodes.length) {
      break;
    }

    const selected = currentNodes[idx];
    const levelMeta = DASHA_LEVELS[depth];
    breadcrumbs.push({
      depth,
      index: idx,
      level: levelMeta,
      lord: selected.lord,
      startDate: selected.startDate,
      endDate: selected.endDate,
      durationLabel: formatDashaLevelDuration(
        levelMeta.code,
        selected.startDate,
        selected.endDate,
        selected.lord.years
      ),
    });
    effectivePath.push(idx);
    parentLord = selected.lord;

    const children = getChildNodesForDepth(selected, depth);
    if (children.length === 0) break;
    currentNodes = children;
  }

  const currentDepth = effectivePath.length;
  const currentLevel = DASHA_LEVELS[currentDepth];
  const nextLevel = currentDepth < maxSelectableParents ? DASHA_LEVELS[currentDepth + 1] : null;
  const parentPeriod = breadcrumbs.length > 0 ? breadcrumbs[breadcrumbs.length - 1] : null;

  let activeRowIndex = -1;
  const items: DashaDrilldownRow[] = currentNodes.map((node, index) => {
    const active = isPeriodActiveAt(node, evalMs);
    if (active) activeRowIndex = index;

    const classicalEffect =
      currentDepth >= 2 && parentLord
        ? getBphsSubPeriodEffect(
            currentLevel.code as "PD" | "SD" | "PrD" | "DD",
            parentLord.name,
            node.lord.name
          )
        : null;

    return {
      index,
      lord: node.lord,
      startDate: node.startDate,
      endDate: node.endDate,
      durationLabel: formatDashaLevelDuration(
        currentLevel.code,
        node.startDate,
        node.endDate,
        node.lord.years
      ),
      isActive: active,
      canDrillDown: currentDepth < maxSelectableParents,
      classicalEffect,
    };
  });

  return {
    currentLevel,
    nextLevel,
    effectivePath,
    breadcrumbs,
    parentPeriod,
    items,
    activeRowIndex,
    canGoBack: effectivePath.length > 0,
  };
}
