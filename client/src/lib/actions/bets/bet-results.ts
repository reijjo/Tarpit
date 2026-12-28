"use server";

import { revalidatePath } from "next/cache";

import * as z from "zod";

import type {
  AddResultData,
  AddResultsState,
} from "@/lib/forms/add-results-state";
import { modifyBetLeg } from "@/lib/services/bets";
import type { BetSelection } from "@/lib/types/bets";
import { betLegResultSchema, betSelectionSchema } from "@/lib/validations/bets";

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
