import type { BetSelection, BetType, FinalType } from "../types/bets";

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

export type AddBetDetailsValues = {
  stake: number;
  finalOdds: number;
  finalType: FinalType;
  bookmaker: string;
  tipper: string;
  notes: string;
  freebet: boolean;
};

export type AddBetState = {
  step: 1 | 2;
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
    stake?: string[];
    finalOdds?: string[];
    finalType?: string[];
    bookmaker?: string[];
    tipper?: string[];
    notes?: string[];
    freebet?: string[];
    legs?: string[];
    form?: string[];
  };
  values: {
    currentLeg: AddBetLegValues;
    legs: AddedLeg[];
    betDetails: AddBetDetailsValues;
  };
};

export const initialAddBetState: AddBetState = {
  step: 1,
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
    betDetails: {
      stake: 0,
      finalOdds: 0,
      finalType: "single",
      bookmaker: "",
      tipper: "",
      notes: "",
      freebet: false,
    },
  },
};

export type AddedLeg = AddBetLegValues & {
  id: string;
};
