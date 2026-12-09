"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import * as z from "zod";

import { AddBetState, initialAddBetState } from "@/lib/forms/addbet-state";
import { addNewBet, modifyBet } from "@/lib/services/bets";
import { ApiResponse } from "@/lib/types/api";
import { Bet, BetType, FinalType, UpdateBetData } from "@/lib/types/bets";
import { betLegSchema, betSchema } from "@/lib/validations/bets";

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
  return modifyBet(id, data);
};
