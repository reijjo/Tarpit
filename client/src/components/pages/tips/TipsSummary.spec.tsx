import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test } from "bun:test";

import type { Tip } from "@/lib/types/tips";

import TipsSummary from "./TipsSummary";

afterEach(cleanup);

test("excludes three-leg all-draw tips from average odds", () => {
  const tip: Tip = {
    id: 1,
    stake: 1,
    finalOdds: 2,
    finalType: "single",
    status: "won",
    isPickOfDay: false,
    legs: [],
  };
  const drawLeg: Tip["legs"][number] = {
    id: 1,
    betId: 2,
    categoryId: 1,
    categoryName: null,
    homeTeam: "Home",
    awayTeam: "Away",
    eventDate: "2026-12-20",
    odds: "2",
    betType: "three_way",
    selections: [{ id: "draw", selection: "Home/Away Draw", result: null }],
    homeResult: null,
    awayResult: null,
    result: "lost",
  };

  render(
    <TipsSummary
      tips={[
        tip,
        {
          ...tip,
          id: 2,
          finalOdds: 20,
          finalType: "treble",
          status: "lost",
          legs: [drawLeg, drawLeg, drawLeg],
        },
      ]}
    />,
  );

  expect(screen.getByText("Avg odds").parentElement?.textContent).toContain("2.00");
});
