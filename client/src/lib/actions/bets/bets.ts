"use server";

import { revalidatePath } from "next/cache";

import { deleteBet, modifyBet } from "@/lib/services/bets";
import { ApiResponse } from "@/lib/types/api";
import { Bet, UpdateBetData } from "@/lib/types/bets";

export const updateBet = async (
  id: number,
  data: UpdateBetData,
): Promise<ApiResponse<Bet>> => {
  const result = await modifyBet(id, data);

  if (result.success) revalidatePath("/tips");

  return result;
};

export const removeBet = async (id: number) => {
  const result = await deleteBet(id);

  if (result.success) {
    revalidatePath("/bets");
    revalidatePath("/tips");
  }

  return result;
};
