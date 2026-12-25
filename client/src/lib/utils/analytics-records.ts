import type { AnalyticsBet } from "./analytics";
import { buildBetTypeProfitTotals } from "./analytics";

type ProfitGroup = {
  label: string;
  profit: number;
  bets: number;
};

type WinningStreak = {
  count: number;
  profit: number;
  startDate: string;
  endDate: string;
};

export type PersonalRecords = {
  biggestWin: AnalyticsBet | null;
  biggestLoss: AnalyticsBet | null;
  highestWinningOdds: AnalyticsBet | null;
  bestCategory: ProfitGroup | null;
  bestBetType: ProfitGroup | null;
  longestWinningStreak: WinningStreak | null;
};

const bestGroup = (groups: ProfitGroup[]): ProfitGroup | null =>
  groups.sort((a, b) => b.profit - a.profit || a.label.localeCompare(b.label))[0] ?? null;

export const buildPersonalRecords = (bets: AnalyticsBet[]): PersonalRecords => {
  const settled = bets
    .filter((bet) => bet.status !== "pending")
    .sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id);
  const categoryTotals = new Map<string, ProfitGroup>();

  let biggestWin: AnalyticsBet | null = null;
  let biggestLoss: AnalyticsBet | null = null;
  let highestWinningOdds: AnalyticsBet | null = null;
  let currentStreakCount = 0;
  let currentStreakProfit = 0;
  let currentStreakStartDate = "";
  let longestWinningStreak: WinningStreak | null = null;

  for (const bet of settled) {
    if (bet.profit > 0 && (!biggestWin || bet.profit > biggestWin.profit)) {
      biggestWin = bet;
    }
    if (bet.profit < 0 && (!biggestLoss || bet.profit < biggestLoss.profit)) {
      biggestLoss = bet;
    }
    if (
      bet.status === "won" &&
      (!highestWinningOdds || bet.finalOdds > highestWinningOdds.finalOdds)
    ) {
      highestWinningOdds = bet;
    }

    const category = categoryTotals.get(bet.category) ?? {
      label: bet.category,
      profit: 0,
      bets: 0,
    };
    category.profit += bet.profit;
    category.bets += 1;
    categoryTotals.set(bet.category, category);

    if (bet.status === "won" || bet.status === "half_won") {
      if (currentStreakCount === 0) currentStreakStartDate = bet.date;
      currentStreakCount += 1;
      currentStreakProfit += bet.profit;
      if (!longestWinningStreak || currentStreakCount > longestWinningStreak.count) {
        longestWinningStreak = {
          count: currentStreakCount,
          profit: currentStreakProfit,
          startDate: currentStreakStartDate,
          endDate: bet.date,
        };
      }
    } else {
      currentStreakCount = 0;
      currentStreakProfit = 0;
    }
  }

  return {
    biggestWin,
    biggestLoss,
    highestWinningOdds,
    bestCategory: bestGroup([...categoryTotals.values()]),
    bestBetType: bestGroup(buildBetTypeProfitTotals(settled)),
    longestWinningStreak,
  };
};
