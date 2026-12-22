import { BetSelection, BetStatus, BetType, FinalType } from "./bets";

export type Tip = {
  id: number;
  stake: number | string;
  finalOdds: number | string;
  finalType: FinalType;
  status: BetStatus;
  isPickOfDay: boolean;
  legs: TipLeg[];
};

export type TipLeg = {
  id: number;
  betId: number;
  categoryId: number;
  categoryName: string | null;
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
