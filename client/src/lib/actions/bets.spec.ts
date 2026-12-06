import { describe, expect, test } from "bun:test";

import { AddBetState, initialAddBetState } from "@/lib/forms/addbet-state";

import { addBet } from "./bets";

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
