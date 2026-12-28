import type { BetStatus, FinalType } from "@/lib/types/bets";

export type DashboardSummary = {
  totalBets: number;
  totalStake: number;
  totalProfit: number;
  won: number;
  lost: number;
  push: number;
};

export type RecentBet = {
  id: number;
  stake: string;
  finalOdds: string;
  finalType: FinalType;
  isAllDrawBet: boolean;
  status: BetStatus;
  freebet: boolean;
  eventDate: string;
};

export type DashboardPeriod = "today" | "yesterday" | "7days" | "30days";
