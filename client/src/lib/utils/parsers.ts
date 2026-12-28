import type { BetLeg, BetStatus, BetType, FinalType } from "@/lib/types/bets";
import type { DashboardPeriod, RecentBet } from "@/lib/types/dashboard";

export const formatBetType = (betType: BetType): string => {
  return betType
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join("");
};

export const getProfit = (
  stake: number,
  odds: number,
  status: BetStatus,
): number => {
  const potentialProfit = stake * (odds - 1);

  switch (status) {
    case "won":
      return potentialProfit;
    case "lost":
      return -stake;
    case "half_won":
      return potentialProfit / 2;
    case "half_lost":
      return -stake / 2;
    default:
      return 0;
  }
};

export const calculateProfit = (
  stake: number,
  odds: number,
  status: BetStatus,
): string => {
  const profit = getProfit(stake, odds, status);

  return `${profit > 0 ? "+" : ""}${profit.toFixed(2)}u`;
};

export const formatBetDate = (legs: Pick<BetLeg, "eventDate">[]): string => {
  const latestDate = legs
    .map((leg) => leg.eventDate)
    .sort()
    .at(-1);

  if (!latestDate) return "";

  return latestDate.split("-").reverse().join("/");
};

export const parseSelection = (
  type: BetType,
  selected: string,
  home: string,
  away: string,
): string => {
  if (!selected) return "";

  const homeTeam = home.trim() || "Home";
  const awayTeam = away.trim() || "Away";

  switch (type) {
    case "moneyline":
      if (selected === "home") return `${homeTeam} ML`;
      if (selected === "away") return `${awayTeam} ML`;
      return selected;
    case "three_way":
      if (selected === "home") return homeTeam;
      if (selected === "away") return awayTeam;
      if (selected === "draw") return `${homeTeam}/${awayTeam} Draw`;
      return selected;
    case "over":
      return `${homeTeam}/${awayTeam} Over ${selected.replace(/^o/i, "")}`;
    case "under":
      return `${homeTeam}/${awayTeam} Under ${selected.replace(/^u/i, "")}`;
    default:
      return selected;
  }
};

export const formatStoredSelection = (
  type: BetType,
  selection: string,
): string => {
  if (type === "over") {
    if (/^over\s/i.test(selection)) return selection;
    return `Over ${selection.replace(/^o/i, "")}`;
  }

  if (type === "under") {
    if (/^under\s/i.test(selection)) return selection;
    return `Under ${selection.replace(/^u/i, "")}`;
  }

  return selection;
};

const SINGLE_LINE_TYPES = new Set<BetType>([
  "moneyline",
  "three_way",
  "handicap",
  "other",
  "correct_score",
]);

export const formatBetLegSelection = (leg: BetLeg): string => {
  const selections = leg.selections
    .map((selection) => formatStoredSelection(leg.betType, selection.selection))
    .join(", ");

  if (SINGLE_LINE_TYPES.has(leg.betType)) return selections;

  if (leg.betType === "over") {
    return `${leg.homeTeam} / ${leg.awayTeam} - o${selections.replace(/^(over|o)\s*/i, "")}`;
  }

  if (leg.betType === "under") {
    return `${leg.homeTeam} / ${leg.awayTeam} - u${selections.replace(/^(under|u)\s*/i, "")}`;
  }

  return `${leg.homeTeam} / ${leg.awayTeam} - ${selections}`;
};

export const resolveSelectedOption = (
  type: BetType,
  selection: string,
  home: string,
  away: string,
): string => {
  if (!selection) return "";

  const homeTeam = home.trim() || "Home";
  const awayTeam = away.trim() || "Away";

  switch (type) {
    case "moneyline":
      if (selection === `${homeTeam} ML`) return "home";
      if (selection === `${awayTeam} ML`) return "away";
      return "";
    case "three_way":
      if (selection === homeTeam) return "home";
      if (selection === awayTeam) return "away";
      if (selection === `${homeTeam}/${awayTeam} Draw`) return "draw";
      return "";
    case "over":
      if (/^over\s/i.test(selection)) {
        return selection.replace(/^over\s+/i, "");
      }
      return selection.toLowerCase().startsWith("o")
        ? selection.slice(1)
        : selection;
    case "under":
      if (/^under\s/i.test(selection)) {
        return selection.replace(/^under\s+/i, "");
      }
      return selection.toLowerCase().startsWith("u")
        ? selection.slice(1)
        : selection;
    default:
      return selection;
  }
};

export const parseLeague = (name: string): string => {
  if (["nba", "nhl", "nfl", "mlb"].includes(name.toLowerCase())) {
    return name.toUpperCase();
  }

  return name.charAt(0).toUpperCase() + name.slice(1);
};

export const filterBetsByPeriod = (
  bets: RecentBet[],
  period: DashboardPeriod,
): RecentBet[] => {
  const today = new Date();
  const start = new Date(today);
  const end = new Date(today);

  switch (period) {
    case "yesterday":
      start.setDate(start.getDate() - 1);
      end.setDate(end.getDate() - 1);
      break;
    case "7days":
      start.setDate(start.getDate() - 6);
      break;
    case "30days":
      start.setDate(start.getDate() - 29);
      break;
  }

  const startDate = start.toLocaleDateString("sv-SE");
  const endDate = end.toLocaleDateString("sv-SE");

  return bets.filter(
    (bet) => bet.eventDate >= startDate && bet.eventDate <= endDate,
  );
};

type PerformanceBet = {
  stake: number | string;
  finalOdds: number | string;
  finalType: FinalType;
  status: BetStatus;
  isAllDrawBet?: boolean;
};

export const isAllDrawBet = (
  legs: Pick<BetLeg, "betType" | "selections">[],
): boolean =>
  legs.length >= 3 &&
  legs.every(
    (leg) =>
      leg.betType === "three_way" &&
      leg.selections.length === 1 &&
      leg.selections[0].selection.endsWith(" Draw"),
  );

export const calculatePerformance = (bets: PerformanceBet[]) => {
  const settled = bets.filter((bet) => bet.status !== "pending");

  const won = settled.filter(
    (bet) => bet.status === "won" || bet.status === "half_won",
  ).length;

  const lost = settled.filter(
    (bet) => bet.status === "lost" || bet.status === "half_lost",
  ).length;

  const stake = settled.reduce((sum, bet) => sum + Number(bet.stake), 0);

  const profit = settled.reduce(
    (sum, bet) =>
      sum + getProfit(Number(bet.stake), Number(bet.finalOdds), bet.status),
    0,
  );

  const oddsBets = bets.filter(
    (bet) => bet.finalType !== "multiple_correct_scores" && !bet.isAllDrawBet,
  );
  const totalOdds = oddsBets.reduce(
    (sum, bet) => sum + Number(bet.finalOdds),
    0,
  );

  return {
    profit,
    totalStake: stake,
    roi: stake > 0 ? (profit / stake) * 100 : null,
    winRate: won + lost > 0 ? (won / (won + lost)) * 100 : null,
    averageOdds: oddsBets.length > 0 ? totalOdds / oddsBets.length : null,
    totalBets: bets.length,
    won,
    lost,
    pending: bets.length - settled.length,
    push: settled.length - won - lost,
  };
};

export const calculateProfitHistory = (bets: RecentBet[]) => {
  const dailyProfits = new Map<string, number>();

  for (const bet of bets) {
    if (bet.status === "pending") continue;

    const profit = getProfit(
      Number(bet.stake),
      Number(bet.finalOdds),
      bet.status,
    );

    const current = dailyProfits.get(bet.eventDate) ?? 0;

    dailyProfits.set(bet.eventDate, current + profit);
  }

  let cumulativeProfit = 0;

  return [...dailyProfits.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, profit]) => {
      cumulativeProfit += profit;

      return {
        date,
        profit: Number(cumulativeProfit.toFixed(2)),
      };
    });
};

export const formatStake = (value: number | string): string => {
  const num = Number(value);
  if (!Number.isFinite(num)) return "0u";

  const fixed = num.toFixed(2).replace(/\.?0+$/, "");
  const formatted = fixed.replace(/^(-?)0\./, "$1.");
  return `${formatted === "-0" ? "0" : formatted}u`;
};
