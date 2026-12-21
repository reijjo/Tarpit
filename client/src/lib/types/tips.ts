import { BetLeg, BetSelection, BetStatus, BetType, FinalType } from "./bets";

export type Tip = {
  id: number;
  stake: number;
  finalOdds: number;
  finalType: FinalType;
  status: BetStatus;
  isPickOfDay: boolean;
  legs: BetLeg[];
};

export type TipLeg = {
  id: number;
  betId: number;
  categoryId: number;
  homeTeam: string;
  awayTeam: string;
  eventDate: string;
  odds: string;
  betType: BetType;
  selections: BetSelection[];
  homeResult: number | null;
  awayResult: number | null;
  result: BetStatus;
};
