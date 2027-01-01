import {
  BET_TYPE_LABELS,
  getOptionName,
} from "@/lib/utils/bet-options";
import type {
  Bet,
  BetOptions,
  BetSelection,
  BetStatus,
  BetType,
  FinalType,
} from "@/lib/types/bets";

export type ModifyBetLegValues = {
  id: number;
  category: string;
  homeTeam: string;
  awayTeam: string;
  eventDate: string;
  livebet: boolean;
  odds: string;
  betType: BetType;
  selections: BetSelection[];
  homeResult: number | null;
  awayResult: number | null;
  result: BetStatus;
};

export type ModifyBetValues = {
  stake: string;
  finalOdds: string;
  finalType: FinalType;
  bookmaker: string;
  tipper: string;
  notes: string;
  freebet: boolean;
  isPickOfDay: boolean;
  legs: ModifyBetLegValues[];
};

export type ModifyBetState = {
  notificationId: number;
  success: boolean;
  message?: string;
  errors: {
    stake?: string[];
    finalOdds?: string[];
    finalType?: string[];
    bookmaker?: string[];
    tipper?: string[];
    notes?: string[];
    freebet?: string[];
    legs?: string[];
    legErrors?: Record<number, Record<string, string[]>>;
    form?: string[];
  };
  values: ModifyBetValues;
};

export const initialModifyBetState: ModifyBetState = {
  notificationId: 0,
  success: false,
  errors: {},
  values: {
    stake: "",
    finalOdds: "",
    finalType: "single",
    bookmaker: "",
    tipper: "",
    notes: "",
    freebet: false,
    isPickOfDay: false,
    legs: [],
  },
};

export const buildInitialModifyBetLegs = (
  bet: Bet,
  betOptions: BetOptions,
): ModifyBetLegValues[] =>
  bet.legs.map((leg) => ({
    id: leg.id,
    category: getOptionName(betOptions.categories, leg.categoryId),
    homeTeam: leg.homeTeam,
    awayTeam: leg.awayTeam,
    eventDate: leg.eventDate.slice(0, 10),
    livebet: leg.livebet,
    odds: Number.isNaN(Number(leg.odds))
      ? String(leg.odds)
      : Number(leg.odds).toFixed(2),
    betType: leg.betType,
    selections: leg.selections.map((s) => ({ ...s })),
    homeResult: leg.homeResult,
    awayResult: leg.awayResult,
    result: leg.result,
  }));

export type LegChangesGroup = {
  header: string;
  items: string[];
};

export type ModifyBetChanges = {
  betChanges: string[];
  legChanges: LegChangesGroup[];
};

function getLegFieldChanges(
  initial: ModifyBetLegValues,
  current: ModifyBetLegValues,
): string[] {
  const items: string[] = [];

  if (current.category.trim() !== initial.category.trim()) {
    items.push(
      `category ${initial.category || "(none)"} → ${current.category.trim() || "(none)"}`,
    );
  }
  if (current.betType !== initial.betType) {
    items.push(
      `bet type ${BET_TYPE_LABELS[initial.betType]} → ${BET_TYPE_LABELS[current.betType]}`,
    );
  }
  if (current.homeTeam.trim() !== initial.homeTeam.trim()) {
    items.push(`home team ${initial.homeTeam} → ${current.homeTeam.trim()}`);
  }
  if (current.awayTeam.trim() !== initial.awayTeam.trim()) {
    items.push(`away team ${initial.awayTeam} → ${current.awayTeam.trim()}`);
  }
  if (current.eventDate !== initial.eventDate) {
    items.push(`date ${initial.eventDate} → ${current.eventDate}`);
  }
  if (
    current.odds.trim() !== "" &&
    !Number.isNaN(Number(current.odds)) &&
    Number(current.odds) !== Number(initial.odds)
  ) {
    items.push(`odds ${Number(initial.odds)} → ${Number(current.odds)}`);
  }
  if (current.livebet !== initial.livebet) {
    items.push(`livebet ${initial.livebet ? "yes" : "no"} → ${current.livebet ? "yes" : "no"}`);
  }

  current.selections.forEach((sel, index) => {
    const prev = initial.selections[index];
    if (prev && sel.selection.trim() !== prev.selection.trim()) {
      items.push(
        `selection ${prev.selection} → ${sel.selection.trim() || "(none)"}`,
      );
    }
  });

  return items;
}

export function getModifyBetChanges(params: {
  initialStake: number;
  initialBookmaker: string;
  initialTipper: string;
  initialNotes: string;
  initialIsPickOfDay: boolean;
  initialLegs: ModifyBetLegValues[];
  stake: string;
  bookmaker: string;
  tipper: string;
  notes: string;
  isPickOfDay: boolean;
  legs: ModifyBetLegValues[];
}): ModifyBetChanges {
  const betChanges: string[] = [];

  if (
    params.stake.trim() !== "" &&
    !Number.isNaN(Number(params.stake)) &&
    Number(params.stake) !== Number(params.initialStake)
  ) {
    betChanges.push(
      `stake ${Number(params.initialStake)} → ${Number(params.stake)}`,
    );
  }

  const nextBookmaker = params.bookmaker.trim();
  const prevBookmaker = params.initialBookmaker.trim();
  if (nextBookmaker !== prevBookmaker) {
    betChanges.push(
      `bookmaker ${prevBookmaker || "(none)"} → ${nextBookmaker || "(none)"}`,
    );
  }

  const nextTipper = params.tipper.trim();
  const prevTipper = params.initialTipper.trim();
  if (nextTipper !== prevTipper) {
    betChanges.push(
      `tipper ${prevTipper || "(none)"} → ${nextTipper || "(none)"}`,
    );
  }

  const nextNotes = params.notes.trim();
  const prevNotes = params.initialNotes.trim();
  if (nextNotes !== prevNotes) {
    betChanges.push(
      `notes ${prevNotes || "(none)"} → ${nextNotes || "(none)"}`,
    );
  }

  if (params.isPickOfDay !== params.initialIsPickOfDay) {
    betChanges.push(
      `pick of the day ${params.initialIsPickOfDay ? "yes" : "no"} → ${params.isPickOfDay ? "yes" : "no"}`,
    );
  }

  const legChanges: LegChangesGroup[] = [];
  for (const initialLeg of params.initialLegs) {
    const currentLeg = params.legs.find((leg) => leg.id === initialLeg.id);
    if (!currentLeg) continue;
    const items = getLegFieldChanges(initialLeg, currentLeg);
    if (items.length > 0) {
      legChanges.push({
        header: `${initialLeg.homeTeam} vs ${initialLeg.awayTeam}`,
        items,
      });
    }
  }

  return { betChanges, legChanges };
}
