"use server";

import { revalidatePath } from "next/cache";

import * as z from "zod";

import type {
  ModifyBetLegValues,
  ModifyBetState,
  ModifyBetValues,
} from "@/lib/forms/modifybet-state";
import { modifyBet } from "@/lib/services/bets";
import { FinalType } from "@/lib/types/bets";
import { betLegSchema, betSchema } from "@/lib/validations/bets";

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
  revalidatePath("/tips");

  return {
    notificationId: prevState.notificationId + 1,
    success: true,
    values,
    errors: {},
  };
};
