import type { AddedLeg } from "@/lib/forms/addbet-state";
import type { BetOption, BetType, FinalType } from "@/lib/types/bets";

export const getOptionName = (
  options: BetOption[],
  id: number | null,
): string => {
  const name = options.find((option) => option.id === id)?.name ?? "";

  if (["nhl", "nba", "mlb", "nfl"].includes(name)) {
    return name.toUpperCase();
  }

  return name.charAt(0).toUpperCase() + name.slice(1);
};

export const BET_TYPE_LABELS: Record<BetType, string> = {
  moneyline: "Moneyline",
  three_way: "1X2",
  handicap: "Handicap",
  over: "Over",
  under: "Under",
  bet_builder: "Bet Builder",
  btts: "Both teams to score",
  other: "Other",
  player_props: "Player Props",
  correct_score: "Correct Score",
  ladder_challenge: "Ladder Challenge",
};

export const BET_TYPE_OPTIONS = (
  Object.entries(BET_TYPE_LABELS) as [BetType, string][]
).map(([value, label]) => ({ value, label }));

export const FINAL_TYPE_LABELS: Record<FinalType, string> = {
  single: "Single",
  double: "Double",
  treble: "Treble",
  "4_fold": "4-Fold",
  parlay_5_plus: "Parlay (5+)",
  multiple_correct_scores: "Multiple Correct Scores",
};

export const FINAL_TYPE_OPTIONS = (
  Object.entries(FINAL_TYPE_LABELS) as [FinalType, string][]
).map(([value, label]) => ({ value, label }));

/** Returns the default final bet type based on the number of legs. */
export const getDefaultFinalType = (legCount: number): FinalType => {
  if (legCount <= 1) return "single";
  if (legCount === 2) return "double";
  if (legCount === 3) return "treble";
  if (legCount === 4) return "4_fold";
  return "parlay_5_plus";
};

/** Multiplies all leg odds together and rounds to 2 decimal places. */
export const calculateCombinedOdds = (legs: AddedLeg[]): number => {
  if (legs.length === 0) return 0;
  const product = legs.reduce((acc, leg) => acc * leg.odds, 1);
  return Math.round(product * 100) / 100;
};
