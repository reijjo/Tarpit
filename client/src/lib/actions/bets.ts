import * as z from "zod";

import { BetType } from "@/lib//types/bets";
import { AddBetState, initialAddBetState } from "@/lib/forms/addbet-state";
import { betLegSchema } from "@/lib/validations/bets";

export const addBet = async (
  prevState: AddBetState,
  formData: FormData,
): Promise<AddBetState> => {
  const values = {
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

  console.log("FormData", Object.fromEntries(formData));
  console.log("Parsed values", values);

  const validated = betLegSchema.safeParse(values);

  console.log("validated", validated);

  if (!validated.success) {
    console.log(z.flattenError(validated.error).fieldErrors);

    return {
      notificationId: prevState.notificationId + 1,
      success: false,
      errors: z.flattenError(validated.error).fieldErrors,
      values: {
        currentLeg: values,
        legs: prevState.values.legs,
      },
    };
  }

  console.log("validated.data", validated.data);

  return initialAddBetState;
};
