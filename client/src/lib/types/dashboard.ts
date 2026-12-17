import type { BetStatus } from "@/lib/types/bets";

export type DashboardSummary = {
  totalBets: number;
  totalStake: number;
  totalProfit: number;
};

export type RecentBet = {
  id: number;
  stake: string;
  finalOdds: string;
  status: BetStatus;
  freebet: boolean;
  eventDate: string;
};

export type DashboardPeriod = "today" | "yesterday" | "7days" | "30days";
