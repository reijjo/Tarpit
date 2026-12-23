import type { Bet, BetOption, BetStatus, FinalType } from "@/lib/types/bets";

import { getProfit, parseLeague } from "./parsers";

export type AnalyticsRange = "7" | "30" | "90" | "all";

export type AnalyticsBet = {
  id: number;
  date: string;
  category: string;
  stake: number;
  finalOdds: number;
  finalType: FinalType;
  status: BetStatus;
  profit: number;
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
      date,
      category,
      stake,
      finalOdds,
      finalType: bet.finalType,
      status: bet.status,
      profit: getProfit(stake, finalOdds, bet.status),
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
