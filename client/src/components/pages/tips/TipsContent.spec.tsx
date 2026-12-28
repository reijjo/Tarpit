import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test } from "bun:test";

import type { Tip } from "@/lib/types/tips";

import TipsContent from "./TipsContent";

afterEach(cleanup);

test("includes today's settled tips in Recap but excludes future tips", () => {
  const today = new Date().toLocaleDateString("sv-SE");
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  const tip: Tip = {
    id: 1,
    stake: 1,
    finalOdds: 2,
    finalType: "single",
    status: "won",
    isPickOfDay: true,
    legs: [
      {
        id: 1,
        betId: 1,
        categoryId: 1,
        categoryName: "Football",
        homeTeam: "Home",
        awayTeam: "Away",
        eventDate: today,
        odds: "2",
        betType: "moneyline",
        selections: [{ id: "selection-1", selection: "Home", result: "won" }],
        homeResult: null,
        awayResult: null,
        result: "won",
      },
    ],
  };

  render(
    <TipsContent
      tips={[
        tip,
        {
          ...tip,
          id: 2,
          status: "pending",
          legs: [{ ...tip.legs[0], id: 2, eventDate: "2000-01-01" }],
        },
        {
          ...tip,
          id: 3,
          legs: [
            {
              ...tip.legs[0],
              id: 3,
              eventDate: tomorrow.toLocaleDateString("sv-SE"),
            },
          ],
        },
      ]}
    />,
  );

  expect(
    screen.getByText("Settled tips (1 pending)").parentElement?.textContent,
  ).toContain("1");
  expect(
    screen.getByText("Record (W–L–P)").parentElement?.textContent,
  ).toContain("1–0–0");
  expect(screen.getByText("Total profit").parentElement?.textContent).toContain(
    "+1.00u",
  );
});
