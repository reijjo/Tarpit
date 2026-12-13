import type { BetStatus, BetType } from "@/lib/types/bets";
import type { BetLeg } from "@/lib/types/bets";

export const formatBetType = (betType: BetType): string => {
  return betType
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join("");
};

export const calculateProfit = (
  stake: number,
  odds: number,
  status: BetStatus,
): string => {
  const potentialProfit = stake * (odds - 1);
  let profit = 0;

  switch (status) {
    case "won":
      profit = potentialProfit;
      break;
    case "lost":
      profit = -stake;
      break;
    case "half_won":
      profit = potentialProfit / 2;
      break;
    case "half_lost":
      profit = -stake / 2;
      break;
    case "push":
      profit = 0;
      break;
  }

  return `${profit > 0 ? "+" : ""}${profit.toFixed(2)}u`;
};

export const formatBetDate = (legs: BetLeg[]): string => {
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
  if (name === "nba" || name === "nhl" || name === "nfl") {
    return name.toUpperCase();
  }

  return name;
};
