import { beforeEach, describe, expect, mock, test } from "bun:test";

import { AddBetState, initialAddBetState } from "@/lib/forms/addbet-state";
import {
  type ModifyBetState,
  initialModifyBetState,
} from "@/lib/forms/modifybet-state";
import type { ApiResponse } from "@/lib/types/api";
import type { Bet } from "@/lib/types/bets";

import { redirectMock } from "../../../../test-setup";

const mockRevalidatePath = mock(() => {});
const mockAddNewBet = mock(async () => ({
  success: true,
  message: "Added!",
}));
const mockModifyBet = mock(async () => ({
  success: true,
  message: "Updated!",
}));
const mockModifyBetLeg = mock(async () => ({
  success: true,
  message: "Updated!",
}));
const mockDeleteBet = mock(async (): Promise<ApiResponse<Bet[]>> => ({
  success: true,
  data: [],
  message: "Deleted!",
}));

mock.module("next/cache", () => ({
  revalidatePath: mockRevalidatePath,
}));

mock.module("@/lib/services/bets", () => ({
  addNewBet: mockAddNewBet,
  deleteBet: mockDeleteBet,
  modifyBet: mockModifyBet,
  modifyBetLeg: mockModifyBetLeg,
}));

const { addBet, modifyBetForm, removeBet, updateBet } = await import("./bets");

const existingLeg = {
  id: "leg-1",
  homeTeam: "Arsenal",
  awayTeam: "Chelsea",
  category: "Premier League",
  eventDate: "2026-12-05",
  betType: "moneyline" as const,
  livebet: false,
  odds: 1.95,
  selections: [{ id: "sel-1", selection: "Arsenal", result: null }],
};

describe("addBet continue intent", () => {
  test("moves to step 2 when at least one leg exists and required fields are empty", async () => {
    const prevState: AddBetState = {
      ...initialAddBetState,
      values: {
        ...initialAddBetState.values,
        legs: [existingLeg],
      },
    };

    const formData = new FormData();
    formData.set("intent", "continue");
    formData.set("betType", "moneyline");
    formData.set("odds", "");

    const result = await addBet(prevState, formData);

    expect(result.step).toBe(2);
    expect(result.success).toBe(true);
    expect(result.values.legs).toEqual([existingLeg]);
  });

  test("stays on step 1 with errors when no legs exist and fields are empty", async () => {
    const formData = new FormData();
    formData.set("intent", "continue");
    formData.set("betType", "moneyline");
    formData.set("odds", "");

    const result = await addBet(initialAddBetState, formData);

    expect(result.step).toBe(1);
    expect(result.success).toBe(false);
    expect(result.errors.odds).toBeDefined();
  });

  test("validates new leg when legs exist and odds is provided without selection", async () => {
    const prevState: AddBetState = {
      ...initialAddBetState,
      values: {
        ...initialAddBetState.values,
        legs: [existingLeg],
      },
    };

    const formData = new FormData();
    formData.set("intent", "continue");
    formData.set("betType", "moneyline");
    formData.set("odds", "2.1");

    const result = await addBet(prevState, formData);

    expect(result.step).toBe(1);
    expect(result.success).toBe(false);
    expect(result.errors.selections).toBeDefined();
  });
});

describe("addBet edit-leg intent", () => {
  test("updates the matching leg and preserves its id on valid input", async () => {
    const prevState: AddBetState = {
      ...initialAddBetState,
      values: {
        ...initialAddBetState.values,
        legs: [existingLeg],
      },
    };

    const formData = new FormData();
    formData.set("intent", "edit-leg");
    formData.set("legId", "leg-1");
    formData.set("homeTeam", "Arsenal");
    formData.set("awayTeam", "Chelsea");
    formData.set("category", "Premier League");
    formData.set("eventDate", "2026-12-05");
    formData.set("betType", "three_way");
    formData.set("odds", "2.25");
    formData.set("selection", "Arsenal");

    const result = await addBet(prevState, formData);

    expect(result.success).toBe(true);
    expect(result.step).toBe(1);
    expect(result.values.legs).toHaveLength(1);
    expect(result.values.legs[0]).toMatchObject({
      id: "leg-1",
      betType: "three_way",
      odds: 2.25,
    });
    expect(result.values.legs[0].selections[0].selection).toBe("Arsenal");
  });

  test("returns errors and preserves currentLeg when edited leg is invalid", async () => {
    const prevState: AddBetState = {
      ...initialAddBetState,
      values: {
        ...initialAddBetState.values,
        legs: [existingLeg],
      },
    };

    const formData = new FormData();
    formData.set("intent", "edit-leg");
    formData.set("legId", "leg-1");
    formData.set("homeTeam", "Arsenal");
    formData.set("awayTeam", "Chelsea");
    formData.set("category", "Premier League");
    formData.set("eventDate", "2026-12-05");
    formData.set("betType", "moneyline");
    formData.set("odds", "2.1");

    const result = await addBet(prevState, formData);

    expect(result.success).toBe(false);
    expect(result.errors.selections).toBeDefined();
    expect(result.values.legs).toEqual([existingLeg]);
    expect(result.values.currentLeg.odds).toBe(2.1);
  });
});

describe("addBet finish intent", () => {
  beforeEach(() => {
    mockRevalidatePath.mockClear();
    redirectMock.mockClear();
    mockAddNewBet.mockClear();
  });

  test("returns step 2 error and preserves betDetails when addNewBet fails", async () => {
    mockAddNewBet.mockResolvedValueOnce({
      success: false,
      message: "Failed to add new bet",
    });

    const prevState: AddBetState = {
      ...initialAddBetState,
      step: 2,
      values: {
        ...initialAddBetState.values,
        legs: [existingLeg],
      },
    };

    const formData = new FormData();
    formData.set("intent", "finish");
    formData.set("stake", "10");
    formData.set("finalOdds", "1.95");
    formData.set("finalType", "single");

    const result = await addBet(prevState, formData);

    expect(result.step).toBe(2);
    expect(result.success).toBe(false);
    expect(result.errors.form).toEqual(["Failed to add new bet"]);
    expect(result.values.betDetails.stake).toBe(10);
    expect(mockRevalidatePath).not.toHaveBeenCalled();
    expect(redirectMock).not.toHaveBeenCalled();
  });

  test("revalidates and redirects to /bets when addNewBet succeeds", async () => {
    const prevState: AddBetState = {
      ...initialAddBetState,
      step: 2,
      values: {
        ...initialAddBetState.values,
        legs: [existingLeg],
      },
    };

    const formData = new FormData();
    formData.set("intent", "finish");
    formData.set("stake", "10");
    formData.set("finalOdds", "1.95");
    formData.set("finalType", "single");

    await expect(addBet(prevState, formData)).rejects.toThrow(
      "NEXT_REDIRECT:/bets",
    );

    expect(mockRevalidatePath).toHaveBeenCalledWith("/bets");
    expect(redirectMock).toHaveBeenCalledWith("/bets");
  });
});

describe("updateBet", () => {
  beforeEach(() => {
    mockModifyBet.mockClear();
    mockRevalidatePath.mockClear();
  });

  test("revalidates tips only after a successful status update", async () => {
    await updateBet(1, { status: "won" });

    expect(mockRevalidatePath).toHaveBeenCalledWith("/tips");

    mockRevalidatePath.mockClear();
    mockModifyBet.mockResolvedValueOnce({
      success: false,
      message: "Update failed",
    });

    await updateBet(1, { status: "lost" });

    expect(mockRevalidatePath).not.toHaveBeenCalled();
  });
});

describe("modifyBetForm", () => {
  beforeEach(() => {
    mockModifyBet.mockClear();
  });

  test("validates legs with betLegSchema and returns per-leg errors", async () => {
    const prevState: ModifyBetState = { ...initialModifyBetState };
    const formData = new FormData();
    formData.set("betId", "1");
    formData.set("stake", "2");
    formData.set(
      "legs",
      JSON.stringify([
        {
          id: 10,
          category: "A",
          homeTeam: "Arsenal",
          awayTeam: "Chelsea",
          eventDate: "2026-12-15",
          livebet: false,
          odds: "1.85",
          betType: "moneyline",
          selections: [{ id: "s1", selection: "Arsenal", result: "pending" }],
          homeResult: null,
          awayResult: null,
          result: "pending",
        },
      ]),
    );

    const result = await modifyBetForm(prevState, formData);

    expect(result.success).toBe(false);
    expect(result.errors.legErrors?.[10]?.category).toBeTruthy();
    expect(mockModifyBet).not.toHaveBeenCalled();
  });

  test("submits valid bet and legs and returns updated ModifyBetState", async () => {
    const prevState: ModifyBetState = { ...initialModifyBetState };
    const formData = new FormData();
    formData.set("betId", "1");
    formData.set("stake", "2");
    formData.set("bookmaker", "Unibet");
    formData.set(
      "legs",
      JSON.stringify([
        {
          id: 10,
          category: "Premier League",
          homeTeam: "Arsenal",
          awayTeam: "Chelsea",
          eventDate: "2026-12-15",
          livebet: false,
          odds: "1.85",
          betType: "moneyline",
          selections: [{ id: "s1", selection: "Arsenal", result: "pending" }],
          homeResult: null,
          awayResult: null,
          result: "pending",
        },
      ]),
    );

    const result = await modifyBetForm(prevState, formData);

    expect(result.success).toBe(true);
    expect(result.values.legs).toHaveLength(1);
    expect(mockModifyBet).toHaveBeenCalledWith(1, {
      stake: 2,
      bookmaker: "Unibet",
      tipper: null,
      legs: [
        {
          id: 10,
          category: "Premier League",
          homeTeam: "Arsenal",
          awayTeam: "Chelsea",
          eventDate: "2026-12-15",
          livebet: false,
          odds: 1.85,
          betType: "moneyline",
          selections: [{ id: "s1", selection: "Arsenal", result: "pending" }],
        },
      ],
    });
  });

  test("forwards isPickOfDay when present in formData", async () => {
    const prevState: ModifyBetState = { ...initialModifyBetState };
    const formData = new FormData();
    formData.set("betId", "1");
    formData.set("stake", "2");
    formData.set("isPickOfDay", "true");

    const result = await modifyBetForm(prevState, formData);

    expect(result.success).toBe(true);
    expect(result.values.isPickOfDay).toBe(true);
    expect(mockModifyBet).toHaveBeenCalledWith(1, {
      stake: 2,
      bookmaker: null,
      tipper: null,
      isPickOfDay: true,
    });
  });
});

describe("removeBet", () => {
  beforeEach(() => {
    mockDeleteBet.mockClear();
    mockDeleteBet.mockImplementation(async () => ({
      success: true,
      data: [],
      message: "Deleted!",
    }));
    mockRevalidatePath.mockClear();
  });

  test("returns successful delete result and revalidates bet paths", async () => {
    const result = await removeBet(1);

    expect(result.success).toBe(true);
    expect(mockDeleteBet).toHaveBeenCalledWith(1);
    expect(mockRevalidatePath).toHaveBeenCalledWith("/bets");
    expect(mockRevalidatePath).toHaveBeenCalledWith("/bets/1");
  });

  test("returns failed delete result without revalidating", async () => {
    mockDeleteBet.mockImplementation(async () => ({
      success: false,
      error: "Delete failed.",
    }));

    const result = await removeBet(1);

    expect(result).toEqual({ success: false, error: "Delete failed." });
    expect(mockRevalidatePath).not.toHaveBeenCalled();
  });
});
