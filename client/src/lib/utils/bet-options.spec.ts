import { describe, expect, test } from "bun:test";

import { getFinalTypeFromLegs } from "./bet-options";

describe("getFinalTypeFromLegs", () => {
  test("uses Bet Builder when every leg is a Bet Builder", () => {
    expect(getFinalTypeFromLegs([{ betType: "bet_builder" }])).toBe(
      "bet_builder",
    );
    expect(
      getFinalTypeFromLegs([
        { betType: "bet_builder" },
        { betType: "bet_builder" },
      ]),
    ).toBe("bet_builder");
  });

  test("uses Multi-score only for multiple Correct Score legs", () => {
    expect(getFinalTypeFromLegs([{ betType: "correct_score" }])).toBe(
      "single",
    );
    expect(
      getFinalTypeFromLegs([
        { betType: "correct_score" },
        { betType: "correct_score" },
      ]),
    ).toBe("multiple_correct_scores");
  });

  test("uses leg count when types are mixed", () => {
    expect(
      getFinalTypeFromLegs([
        { betType: "bet_builder" },
        { betType: "moneyline" },
      ]),
    ).toBe("double");
  });

  test("uses Single for one ordinary leg", () => {
    expect(getFinalTypeFromLegs([{ betType: "moneyline" }])).toBe("single");
  });
});
