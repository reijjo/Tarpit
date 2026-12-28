import { mock } from "bun:test";

import type { ApiResponse } from "@/lib/types/api";
import type { Bet } from "@/lib/types/bets";

export const mockRevalidatePath = mock(() => {});
export const mockAddNewBet = mock(async () => ({
  success: true,
  message: "Added!",
}));
export const mockModifyBet = mock(async () => ({
  success: true,
  message: "Updated!",
}));
export const mockModifyBetLeg = mock(async () => ({
  success: true,
  message: "Updated!",
}));
export const mockDeleteBet = mock(async (): Promise<ApiResponse<Bet[]>> => ({
  success: true,
  data: [],
  message: "Deleted!",
}));

mock.module("next/cache", () => ({ revalidatePath: mockRevalidatePath }));
mock.module("@/lib/services/bets", () => ({
  addNewBet: mockAddNewBet,
  modifyBet: mockModifyBet,
  modifyBetLeg: mockModifyBetLeg,
  deleteBet: mockDeleteBet,
}));
