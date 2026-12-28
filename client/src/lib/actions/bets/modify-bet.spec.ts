import { beforeEach, describe, expect, test } from "bun:test";

import {
  type ModifyBetState,
  initialModifyBetState,
} from "@/lib/forms/modifybet-state";

import { mockModifyBet } from "./test-mocks";

const { modifyBetForm } = await import("./modify-bet");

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
