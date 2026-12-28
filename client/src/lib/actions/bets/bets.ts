"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import * as z from "zod";

import type {
  AddResultData,
  AddResultsState,
} from "@/lib/forms/add-results-state";
import { AddBetState, initialAddBetState } from "@/lib/forms/addbet-state";
import type {
  ModifyBetLegValues,
  ModifyBetState,
  ModifyBetValues,
} from "@/lib/forms/modifybet-state";
import {
  addNewBet,
  deleteBet,
  modifyBet,
  modifyBetLeg,
} from "@/lib/services/bets";
import { ApiResponse } from "@/lib/types/api";
import { Bet, BetType, FinalType, UpdateBetData } from "@/lib/types/bets";
import type { BetSelection } from "@/lib/types/bets";
import {
  betLegResultSchema,
  betLegSchema,
  betSchema,
  betSelectionSchema,
} from "@/lib/validations/bets";

export const updateBetSelectionResults = async (
  betId: number,
  legId: number,
  selections: BetSelection[],
) => {
  const parsedSelections = z.array(betSelectionSchema).safeParse(selections);

  if (
    !Number.isSafeInteger(betId) ||
    betId <= 0 ||
    !Number.isSafeInteger(legId) ||
    legId <= 0 ||
    !parsedSelections.success
  ) {
    return { success: false as const, error: "Invalid selection result." };
  }

  const result = await modifyBetLeg(betId, legId, {
    selections: parsedSelections.data,
  });

  if (result.success) revalidatePath("/bets");
  return result;
};

const parseLegValues = (formData: FormData) => {
  return {
    homeTeam: String(formData.get("homeTeam") ?? "").trim() || "Home",
    awayTeam: String(formData.get("awayTeam") ?? "").trim() || "Away",
    category: String(formData.get("category") ?? "").trim() || "Uncategorized",
    betType: formData.get("betType") as BetType,
    odds: Number(formData.get("odds") ?? 0),
    eventDate: String(formData.get("eventDate") ?? ""),
    livebet: formData.has("livebet"),
    selections: formData.getAll("selection").map((selection) => ({
      id: crypto.randomUUID(),
      selection: String(selection),
      result: null,
    })),
  };
};

export const addResults = async (
  betId: number,
  legId: number,
  hasExistingResults: boolean,
  prevState: AddResultsState,
  formData: FormData,
): Promise<AddResultsState> => {
  const values: AddResultData = {
    homeResult: String(formData.get("homeResult") ?? ""),
    awayResult: String(formData.get("awayResult") ?? ""),
  };

  if (
    !Number.isSafeInteger(betId) ||
    betId <= 0 ||
    !Number.isSafeInteger(legId) ||
    legId <= 0
  ) {
    return {
      notificationId: prevState.notificationId + 1,
      success: false,
      values,
      errors: { form: ["Invalid bet leg."] },
    };
  }

  const validated = betLegResultSchema.safeParse(values);

  if (!validated.success) {
    return {
      notificationId: prevState.notificationId + 1,
      success: false,
      values,
      errors: z.flattenError(validated.error).fieldErrors,
    };
  }

  if (
    !hasExistingResults &&
    validated.data.homeResult === null &&
    validated.data.awayResult === null
  ) {
    return {
      notificationId: prevState.notificationId + 1,
      success: true,
      values,
      errors: {},
    };
  }

  const res = await modifyBetLeg(betId, legId, validated.data);

  if (!res.success) {
    return {
      notificationId: prevState.notificationId + 1,
      success: false,
      values,
      errors: { form: [res.message ?? res.error] },
    };
  }

  revalidatePath("/bets");

  return {
    notificationId: prevState.notificationId + 1,
    success: true,
    values,
    errors: {},
  };
};

const handleLegIntent = (
  prevState: AddBetState,
  formData: FormData,
  intent: "add-leg" | "continue",
): AddBetState => {
  const values = parseLegValues(formData);
  const { legs } = prevState.values;

  const canContinue =
    intent === "continue" &&
    legs.length > 0 &&
    !String(formData.get("odds") ?? "").trim() &&
    values.selections.length === 0;

  const nextState: AddBetState = {
    ...prevState,
    notificationId: prevState.notificationId + 1,
    success: true,
    errors: {},
    step: intent === "continue" ? 2 : 1,
    values: {
      ...prevState.values,
      currentLeg: initialAddBetState.values.currentLeg,
    },
  };

  if (canContinue) {
    return nextState;
  }

  const validated = betLegSchema.safeParse(values);

  if (!validated.success) {
    return {
      ...nextState,
      step: 1,
      success: false,
      errors: z.flattenError(validated.error).fieldErrors,
      values: {
        ...prevState.values,
        currentLeg: values,
      },
    };
  }

  return {
    ...nextState,
    values: {
      ...nextState.values,
      legs: [
        ...legs,
        {
          ...validated.data,
          id: crypto.randomUUID(),
        },
      ],
    },
  };
};

const handleEditLegIntent = (
  prevState: AddBetState,
  formData: FormData,
): AddBetState => {
  const legId = String(formData.get("legId") ?? "");
  const values = parseLegValues(formData);
  const validated = betLegSchema.safeParse(values);

  if (!validated.success) {
    return {
      ...prevState,
      step: 1,
      notificationId: prevState.notificationId + 1,
      success: false,
      errors: z.flattenError(validated.error).fieldErrors,
      values: {
        ...prevState.values,
        currentLeg: values,
      },
    };
  }

  return {
    ...prevState,
    step: 1,
    notificationId: prevState.notificationId + 1,
    success: true,
    errors: {},
    values: {
      ...prevState.values,
      currentLeg: initialAddBetState.values.currentLeg,
      legs: prevState.values.legs.map((leg) =>
        leg.id === legId ? { ...validated.data, id: leg.id } : leg,
      ),
    },
  };
};

const handleFinishIntent = async (
  prevState: AddBetState,
  formData: FormData,
): Promise<AddBetState> => {
  const betDetails = {
    stake: Number(formData.get("stake") ?? 0),
    finalOdds: Number(formData.get("finalOdds") ?? 0),
    finalType: String(formData.get("finalType") ?? "single") as FinalType,
    bookmaker: String(formData.get("bookmaker") ?? "").trim(),
    tipper:
      String(formData.get("tipper") ?? "").trim() ||
      String(formData.get("username") ?? "").trim(),
    notes: String(formData.get("notes") ?? "").trim(),
    freebet: formData.has("freebet"),
  };

  const validated = betSchema.safeParse({
    ...betDetails,
    bookmaker: betDetails.bookmaker || undefined,
    tipper: betDetails.tipper || undefined,
    notes: betDetails.notes || undefined,
    legs: prevState.values.legs,
  });

  if (!validated.success) {
    return {
      ...prevState,
      step: 2,
      notificationId: prevState.notificationId + 1,
      success: false,
      errors: z.flattenError(validated.error).fieldErrors,
      values: {
        ...prevState.values,
        betDetails,
      },
    };
  }

  const res = await addNewBet(validated.data);

  if (!res.success) {
    return {
      ...prevState,
      step: 2,
      notificationId: prevState.notificationId + 1,
      success: false,
      message: res.message,
      errors: {
        form: [res.message ?? res.error],
      },
      values: {
        ...prevState.values,
        betDetails,
      },
    };
  }

  revalidatePath("/bets");
  revalidatePath("/bets/add");
  redirect("/bets");
};

export const addBet = async (
  prevState: AddBetState,
  formData: FormData,
): Promise<AddBetState> => {
  const intent = String(formData.get("intent") ?? "");

  switch (intent) {
    case "back":
      return {
        ...prevState,
        step: 1,
        errors: {},
      };

    case "finish":
      return handleFinishIntent(prevState, formData);

    case "add-leg":
    case "continue":
      return handleLegIntent(prevState, formData, intent);

    case "edit-leg":
      return handleEditLegIntent(prevState, formData);
  }

  if (intent.startsWith("remove-leg:")) {
    const legId = intent.slice("remove-leg:".length);

    return {
      ...prevState,
      success: true,
      errors: {},
      values: {
        ...prevState.values,
        legs: prevState.values.legs.filter((leg) => leg.id !== legId),
      },
    };
  }

  return prevState;
};

export const updateBet = async (
  id: number,
  data: UpdateBetData,
): Promise<ApiResponse<Bet>> => {
  const result = await modifyBet(id, data);

  if (result.success) revalidatePath("/tips");

  return result;
};

function parseModifyBetLegs(rawLegs: FormDataEntryValue | null): {
  present: boolean;
  legs: ModifyBetLegValues[];
  invalidJson: boolean;
} {
  if (typeof rawLegs !== "string" || rawLegs.trim() === "") {
    return { present: false, legs: [], invalidJson: false };
  }
  try {
    const parsed = JSON.parse(rawLegs);
    if (!Array.isArray(parsed)) {
      return { present: true, legs: [], invalidJson: true };
    }
    return {
      present: true,
      legs: parsed as ModifyBetLegValues[],
      invalidJson: false,
    };
  } catch {
    return { present: true, legs: [], invalidJson: true };
  }
}

function validateModifyBetLegs(legs: ModifyBetLegValues[]): {
  legErrors: Record<number, Record<string, string[]>>;
  legsError?: string[];
} {
  if (legs.length === 0) {
    return { legErrors: {}, legsError: ["Bet must contain at least one leg"] };
  }

  const legErrors: Record<number, Record<string, string[]>> = {};
  for (const leg of legs) {
    const parsed = betLegSchema.safeParse({
      category: leg.category,
      homeTeam: leg.homeTeam,
      awayTeam: leg.awayTeam,
      eventDate: leg.eventDate,
      livebet: Boolean(leg.livebet),
      odds: Number(leg.odds || 0),
      betType: leg.betType,
      selections: leg.selections,
      homeResult: leg.homeResult,
      awayResult: leg.awayResult,
      result: leg.result,
    });

    if (!parsed.success) {
      legErrors[leg.id] = z.flattenError(parsed.error).fieldErrors;
    }
  }

  return {
    legErrors,
    legsError:
      Object.keys(legErrors).length > 0
        ? ["Please fix the highlighted bet leg fields."]
        : undefined,
  };
}

export const modifyBetForm = async (
  prevState: ModifyBetState,
  formData: FormData,
): Promise<ModifyBetState> => {
  const betId = Number(formData.get("betId"));
  const parsedLegs = parseModifyBetLegs(formData.get("legs"));
  const hasIsPickOfDay = formData.has("isPickOfDay");
  const isPickOfDay = formData.get("isPickOfDay") === "true";
  const values: ModifyBetValues = {
    stake: String(formData.get("stake") ?? ""),
    finalOdds: String(formData.get("finalOdds") ?? ""),
    finalType: (formData.get("finalType") as FinalType | null) ?? "single",
    bookmaker: String(formData.get("bookmaker") ?? ""),
    tipper: String(formData.get("tipper") ?? ""),
    notes: String(formData.get("notes") ?? ""),
    freebet:
      formData.get("freebet") === "on" || formData.get("freebet") === "true",
    isPickOfDay,
    legs: parsedLegs.legs,
  };

  if (!Number.isSafeInteger(betId) || betId <= 0) {
    return {
      notificationId: prevState.notificationId + 1,
      success: false,
      values,
      errors: { form: ["Invalid bet."] },
    };
  }

  if (parsedLegs.invalidJson) {
    return {
      notificationId: prevState.notificationId + 1,
      success: false,
      values,
      errors: { legs: ["Invalid bet legs data."] },
    };
  }

  const validated = betSchema
    .pick({ stake: true, bookmaker: true, tipper: true, notes: true })
    .safeParse({
      stake: Number(values.stake || 0),
      bookmaker: values.bookmaker.trim() || undefined,
      tipper: values.tipper.trim() || undefined,
      notes: formData.has("notes")
        ? values.notes.trim() || undefined
        : undefined,
    });

  const legValidation = parsedLegs.present
    ? validateModifyBetLegs(values.legs)
    : { legErrors: {}, legsError: undefined };

  if (!validated.success || legValidation.legsError) {
    return {
      notificationId: prevState.notificationId + 1,
      success: false,
      values,
      errors: {
        ...(validated.success
          ? {}
          : z.flattenError(validated.error).fieldErrors),
        ...(legValidation.legsError ? { legs: legValidation.legsError } : {}),
        ...(Object.keys(legValidation.legErrors).length > 0
          ? { legErrors: legValidation.legErrors }
          : {}),
      },
    };
  }

  const legsPayload = parsedLegs.present
    ? values.legs.map((leg) => ({
        id: leg.id,
        category: leg.category.trim(),
        homeTeam: leg.homeTeam.trim(),
        awayTeam: leg.awayTeam.trim(),
        eventDate: leg.eventDate,
        livebet: Boolean(leg.livebet),
        odds: Number(leg.odds),
        betType: leg.betType,
        selections: leg.selections.map((sel) => ({
          ...sel,
          selection: sel.selection.trim(),
        })),
      }))
    : undefined;

  const res = await modifyBet(betId, {
    stake: validated.data.stake,
    bookmaker: validated.data.bookmaker ?? null,
    tipper: validated.data.tipper ?? null,
    ...(formData.has("notes") ? { notes: validated.data.notes ?? null } : {}),
    ...(hasIsPickOfDay ? { isPickOfDay } : {}),
    ...(legsPayload ? { legs: legsPayload } : {}),
  });

  if (!res.success) {
    console.error(res.error);
    return {
      notificationId: prevState.notificationId + 1,
      success: false,
      values,
      errors: { form: [res.message ?? res.error] },
    };
  }

  revalidatePath("/bets");
  revalidatePath(`/bets/${betId}`);
  revalidatePath("/tips");

  return {
    notificationId: prevState.notificationId + 1,
    success: true,
    values,
    errors: {},
  };
};

export const removeBet = async (id: number) => {
  const result = await deleteBet(id);

  if (result.success) {
    revalidatePath("/bets");
    revalidatePath(`/bets/${id}`);
    revalidatePath("/tips");
  }

  return result;
};
