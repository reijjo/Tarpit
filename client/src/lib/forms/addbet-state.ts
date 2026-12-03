import type { BetSelection, BetType } from "../types/bets";

export type AddBetLegValues = {
  homeTeam: string;
  awayTeam: string;
  category: string;
  eventDate: string;
  betType: BetType;
  livebet: boolean;
  odds: number;
  selections: BetSelection[];
};

export type AddBetState = {
  notificationId: number;
  success: boolean;
  message?: string;
  errors: {
    homeTeam?: string[];
    awayTeam?: string[];
    category?: string[];
    betType?: string[];
    livebet?: string[];
    odds?: string[];
    eventDate?: string[];
    selections?: string[];
    form?: string[];
  };
  values: {
    currentLeg: AddBetLegValues;
    legs: AddBetLegValues[];
  };
};

export const initialAddBetState: AddBetState = {
  notificationId: 0,
  success: false,
  errors: {},
  values: {
    currentLeg: {
      homeTeam: "",
      awayTeam: "",
      category: "",
      eventDate: "",
      betType: "moneyline",
      livebet: false,
      odds: 0,
      selections: [],
    },
    legs: [],
  },
};
