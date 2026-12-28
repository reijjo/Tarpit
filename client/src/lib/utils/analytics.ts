import type { DivergingBarItem } from "@/components/charts/DivergingBarChart";
import type {
  Bet,
  BetOption,
  BetStatus,
  BetType,
  FinalType,
} from "@/lib/types/bets";

import { BET_TYPE_LABELS, FINAL_TYPE_LABELS } from "./bet-options";
import {
  calculatePerformance,
  getProfit,
  isAllDrawBet,
  parseLeague,
} from "./parsers";

export type AnalyticsRange = "7" | "30" | "90" | "all";

export type AnalyticsLeg = {
  betType: BetType;
  result: BetStatus;
};

export type AnalyticsBet = {
  id: number;
  tipperId: number | null;
  date: string;
  category: string;
  stake: number;
  finalOdds: number;
  finalType: FinalType;
  isAllDrawBet: boolean;
  status: BetStatus;
  profit: number;
  legs: AnalyticsLeg[];
};

export type AnalyticsChartPoint = {
  date: string;
  total: number;
  [category: string]: string | number;
};

export const MIXED_CATEGORY = "Mixed";

export const ANALYTICS_RANGES: { value: AnalyticsRange; label: string }[] = [
  { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" },
  { value: "90", label: "Last 90 days" },
  { value: "all", label: "All time" },
];

export const CHART_COLORS = [
  "var(--success-base)",
  "var(--primary-light)",
  "var(--warning-light)",
  "var(--accent-light)",
  "#a5abff",
  "#fc8fba",
];

// Converts settled bets into simple rows ready for filtering and charting.
// Multi-category bets are grouped under "Mixed" and dated by their latest leg.
export const toAnalyticsBets = (
  bets: Bet[],
  categories: BetOption[],
): AnalyticsBet[] => {
  const categoryNames = new Map(
    categories.map((c) => [c.id, parseLeague(c.name)]),
  );

  return bets.flatMap((bet) => {
    if (bet.status === "pending") return [];

    const date = bet.legs
      .map((leg) => leg.eventDate)
      .filter(Boolean)
      .sort()
      .at(-1);
    if (!date) return [];

    const legCategories = new Set(bet.legs.map((leg) => leg.categoryId));
    const category =
      legCategories.size > 1
        ? MIXED_CATEGORY
        : (categoryNames.get([...legCategories][0]) ?? "Other");

    const stake = Number(bet.stake);
    const finalOdds = Number(bet.finalOdds);

    return {
      id: bet.id,
      tipperId: bet.tipperId,
      date,
      category,
      stake,
      finalOdds,
      finalType: bet.finalType,
      isAllDrawBet: isAllDrawBet(bet.legs),
      status: bet.status,
      profit: getProfit(stake, finalOdds, bet.status),
      legs: bet.legs.map((leg) => ({
        betType: leg.betType,
        result: leg.result !== "pending" ? leg.result : bet.status,
      })),
    };
  });
};

export const getCategories = (bets: AnalyticsBet[]): string[] => {
  const unique = [...new Set(bets.map((b) => b.category))].filter(
    (name) => name !== MIXED_CATEGORY,
  );
  unique.sort((a, b) => a.localeCompare(b));

  if (bets.some((b) => b.category === MIXED_CATEGORY)) {
    unique.push(MIXED_CATEGORY);
  }
  return unique;
};

export type TipperFilterOption = {
  id: number | null;
  label: string;
};

// Returns sorted tipper filter options present in settled bets.
// Appends "No tipper" when bets without a tipper exist alongside named ones.
export const getTipperOptions = (
  bets: AnalyticsBet[],
  tippers: BetOption[],
): TipperFilterOption[] => {
  const names = new Map(tippers.map((t) => [t.id, t.name]));
  const ids = new Set(bets.map((b) => b.tipperId));

  const options: TipperFilterOption[] = [...ids]
    .filter((id): id is number => id !== null)
    .map((id) => ({
      id,
      label: names.get(id) ?? "Unknown tipper",
    }))
    .sort((a, b) => a.label.localeCompare(b.label));

  if (options.length === 0) return [];
  if (ids.has(null)) {
    options.push({ id: null, label: "No tipper" });
  }
  return options;
};

const addDays = (isoDate: string, days: number): string => {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
};

export const getDateRange = (
  bets: AnalyticsBet[],
  range: AnalyticsRange,
  endDate?: string,
): { start: string; end: string } | null => {
  if (bets.length === 0) return null;

  const dates = bets.map((b) => b.date).sort();
  const end = endDate ?? dates.at(-1)!;
  const start = range === "all" ? dates[0] : addDays(end, -(Number(range) - 1));

  return { start, end };
};

export const buildProfitSeries = (
  bets: AnalyticsBet[],
  start: string,
  end: string,
  categories: string[],
): AnalyticsChartPoint[] => {
  let total = 0;
  const running = Object.fromEntries(categories.map((c) => [c, 0]));
  const points: AnalyticsChartPoint[] = [];

  for (let date = start; date <= end; date = addDays(date, 1)) {
    for (const bet of bets) {
      if (bet.date !== date) continue;
      total += bet.profit;
      if (bet.category in running) running[bet.category] += bet.profit;
    }

    const point: AnalyticsChartPoint = { date, total: Number(total.toFixed(2)) };
    for (const category of categories) {
      point[category] = Number(running[category].toFixed(2));
    }
    points.push(point);
  }

  return points;
};

export const formatShortDate = (isoDate: string): string => {
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return isoDate;

  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
};

export const formatUnits = (value: number): string => {
  const clean = Object.is(value, -0) ? 0 : value;
  return `${clean > 0 ? "+" : ""}${clean.toFixed(2)}u`;
};

export type OddsRangeStat = {
  label: string;
  profit: number;
  bets: number;
  winRate: number | null;
  roi: number | null;
};

export const ODDS_RANGES: { label: string; min: number }[] = [
  { label: "1.01–1.29", min: 1.01 },
  { label: "1.30–1.39", min: 1.3 },
  { label: "1.40–1.49", min: 1.4 },
  { label: "1.50–1.74", min: 1.5 },
  { label: "1.75–1.99", min: 1.75 },
  { label: "2.00–2.49", min: 2.0 },
  { label: "2.50–2.99", min: 2.5 },
  { label: "3.00–3.99", min: 3.0 },
  { label: "4.00–4.99", min: 4.0 },
  { label: "5.00+", min: 5.0 },
];

export const buildBetTypeProfitTotals = (bets: AnalyticsBet[]) => {
  const totals = new Map<FinalType, { profit: number; bets: number }>();

  for (const bet of bets) {
    const total = totals.get(bet.finalType) ?? { profit: 0, bets: 0 };
    total.profit += bet.profit;
    total.bets += 1;
    totals.set(bet.finalType, total);
  }

  return [...totals.entries()].map(([type, total]) => ({
    label: FINAL_TYPE_LABELS[type],
    ...total,
  }));
};

export const buildBetTypeProfit = (bets: AnalyticsBet[]): DivergingBarItem[] =>
  buildBetTypeProfitTotals(bets).map(({ label, profit }) => ({
    label,
    value: Number(profit.toFixed(2)),
  }));

export type TipperProfit = DivergingBarItem & { bets: number };

export const buildTipperProfit = (
  bets: AnalyticsBet[],
  tippers: BetOption[],
): TipperProfit[] => {
  const names = new Map(tippers.map((tipper) => [tipper.id, tipper.name]));
  const totals = new Map<number | null, { profit: number; bets: number }>();

  for (const bet of bets) {
    const current = totals.get(bet.tipperId) ?? { profit: 0, bets: 0 };
    current.profit += bet.profit;
    current.bets += 1;
    totals.set(bet.tipperId, current);
  }

  return [...totals.entries()].map(([tipperId, total]) => ({
    label: tipperId === null ? "No tipper" : (names.get(tipperId) ?? "Unknown tipper"),
    value: Number(total.profit.toFixed(2)),
    bets: total.bets,
  }));
};

export const buildOddsRangeProfit = (bets: AnalyticsBet[]): OddsRangeStat[] => {
  return ODDS_RANGES.map((range, index) => {
    const nextMin = ODDS_RANGES[index + 1]?.min;
    const bucket = bets.filter(
      (bet) =>
        bet.finalOdds >= range.min &&
        (nextMin === undefined || bet.finalOdds < nextMin),
    );
    const stats = calculatePerformance(bucket);

    return {
      label: range.label,
      profit: Number(stats.profit.toFixed(2)),
      bets: stats.totalBets,
      winRate: stats.winRate,
      roi: stats.roi,
    };
  });
};

export type BetTypeStat = {
  betType: BetType;
  label: string;
  total: number;
  won: number;
  lost: number;
  push: number;
  winRate: number | null;
};

export const buildBetTypeStats = (bets: AnalyticsBet[]): BetTypeStat[] => {
  const counts = new Map<
    BetType,
    { won: number; lost: number; push: number; total: number }
  >();

  for (const bet of bets) {
    if (bet.legs.length !== 1) continue;
    const leg = bet.legs[0];
    const current = counts.get(leg.betType) ?? {
      won: 0,
      lost: 0,
      push: 0,
      total: 0,
    };

    current.total += 1;
    if (bet.status === "won" || bet.status === "half_won") {
      current.won += 1;
    } else if (bet.status === "lost" || bet.status === "half_lost") {
      current.lost += 1;
    } else if (bet.status === "push") {
      current.push += 1;
    }

    counts.set(leg.betType, current);
  }

  return [...counts.entries()]
    .map(([betType, stat]) => {
      const decided = stat.won + stat.lost;
      return {
        betType,
        label: BET_TYPE_LABELS[betType],
        ...stat,
        winRate: decided > 0 ? Number(((stat.won / decided) * 100).toFixed(1)) : null,
      };
    })
    .sort((a, b) => (b.winRate ?? -1) - (a.winRate ?? -1) || b.total - a.total);
};
