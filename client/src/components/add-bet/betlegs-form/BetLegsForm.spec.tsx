import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test } from "bun:test";

import { AddBetState, initialAddBetState } from "@/lib/forms/addbet-state";

import BetLegsForm from "./BetLegsForm";

describe("BetLegsForm", () => {
  afterEach(cleanup);

  test("sets formNoValidate on Continue button when at least one leg exists", () => {
    const stateWithLeg: AddBetState = {
      ...initialAddBetState,
      values: {
        ...initialAddBetState.values,
        legs: [
          {
            id: "leg-1",
            homeTeam: "Arsenal",
            awayTeam: "Chelsea",
            category: "Premier League",
            eventDate: "2026-12-05",
            betType: "moneyline",
            livebet: false,
            odds: 1.95,
            selections: [{ id: "sel-1", selection: "Arsenal", result: null }],
          },
        ],
      },
    };

    render(
      <BetLegsForm
        state={stateWithLeg}
        formAction={() => {}}
        isPending={false}
      />,
    );

    const continueButton = screen.getByRole("button", { name: /continue/i });
    expect(continueButton.hasAttribute("formnovalidate")).toBe(true);
  });

  test("does not set formNoValidate on Continue button when no legs exist", () => {
    render(
      <BetLegsForm
        state={initialAddBetState}
        formAction={() => {}}
        isPending={false}
      />,
    );

    const continueButton = screen.getByRole("button", { name: /continue/i });
    expect(continueButton.hasAttribute("formnovalidate")).toBe(false);
  });
});
