import { type Page, expect, test } from "@playwright/test";

import { loginUser, registerUser } from "../helpers/auth";
import { clearDatabase } from "../helpers/database";

async function addValidLeg(page: Page, homeTeam = "HJK") {
  await page.getByLabel("Home Team").fill(homeTeam);
  await page.getByLabel("Away Team").fill("KuPS");
  await page.getByLabel("Sport/League").fill("Veikkausliiga");
  await page.getByLabel("Odds").fill("2.5");
  await page
    .getByText(`${homeTeam.trim() || "Home"} ML`, { exact: true })
    .click();
  await page.getByRole("button", { name: "Continue" }).click();
}

type TestBetType = "bet_builder" | "moneyline" | "correct_score";

async function addLeg(
  page: Page,
  betType: TestBetType,
  homeTeam: string,
  addAnotherLeg: boolean,
) {
  await page.getByLabel("Home Team").fill(homeTeam);
  await page.getByLabel("Away Team").fill("KuPS");
  await page.getByLabel("Sport/League").fill("Veikkausliiga");
  await page.getByLabel("bet type").selectOption(betType);
  await page.getByLabel("Odds").fill("2.5");

  if (betType === "bet_builder") {
    const selectionDraft = page.getByPlaceholder("e.g LeBron 20+ points");
    await selectionDraft.fill(`${homeTeam} to win`);
    await page.getByRole("button", { name: "Add", exact: true }).click();
    await selectionDraft.fill("Over 2.5 goals");
    await page.getByRole("button", { name: "Add", exact: true }).click();
  } else if (betType === "moneyline") {
    await page.getByText(`${homeTeam} ML`, { exact: true }).click();
  } else {
    await page.getByLabel("Selection").fill("2-1");
  }

  await page
    .getByRole("button", {
      name: addAnotherLeg ? "Add another leg" : "Continue",
    })
    .click();

  if (addAnotherLeg) {
    await expect(page.getByText("Added legs", { exact: true })).toBeVisible();
  } else {
    await expect(
      page.getByRole("heading", { name: "Finish Bet" }),
    ).toBeVisible();
  }
}

async function createBetAndCheckType(
  page: Page,
  legs: TestBetType[],
  finalTypeLabel: string,
  matchingCardsAfterSave: number,
) {
  await page.goto("/bets/add");

  for (const [index, betType] of legs.entries()) {
    await addLeg(page, betType, `Team ${index + 1}`, index < legs.length - 1);
  }

  await expect(
    page.getByRole("heading", { name: finalTypeLabel, exact: true }),
  ).toBeVisible();
  await page.getByLabel("Bookmaker").fill("Veikkaus");
  await page
    .getByRole("spinbutton", { name: "Add units (e.g. 1.5)" })
    .fill("10");
  await page.getByRole("button", { name: "Add Bet" }).click();

  await expect(page).toHaveURL(/\/bets$/);
  await expect(page.getByText(finalTypeLabel, { exact: true })).toHaveCount(
    matchingCardsAfterSave,
  );
}

test.describe("Add bet form", () => {
  test.describe.configure({ mode: "serial" });

  test.beforeEach(async ({ page }) => {
    await clearDatabase();
    await registerUser(page);
    await loginUser(page);
    await page.goto("/bets/add");
  });

  test("shows an error for an invalid leg", async ({ page }) => {
    await addValidLeg(page, "A");

    await expect(
      page.getByText("Min 2 characters", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Bet selections" }),
    ).toBeVisible();
  });

  test("shows an error for invalid finish details", async ({ page }) => {
    await addValidLeg(page);

    await page.getByLabel("Bookmaker").fill("A");
    await page
      .getByRole("spinbutton", { name: "Add units (e.g. 1.5)" })
      .fill("10");
    await page.getByRole("button", { name: "Add Bet" }).click();

    await expect(
      page.getByText("Min 2 characters", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Finish Bet" }),
    ).toBeVisible();
  });

  test("shows a form error when submitting without an active session", async ({
    page,
  }) => {
    await addValidLeg(page);
    await page.context().clearCookies();

    await page.getByLabel("Bookmaker").fill("Veikkaus");
    await page
      .getByRole("spinbutton", { name: "Add units (e.g. 1.5)" })
      .fill("10");
    await page.getByRole("button", { name: "Add Bet" }).click();

    await expect(
      page.getByRole("alert").filter({ hasText: "Please log in first." }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Finish Bet" }),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/bets\/add$/);
  });

  test("successfully adds a bet", async ({ page }) => {
    await addValidLeg(page);

    await page.getByLabel("Bookmaker").fill("Veikkaus");
    await page
      .getByRole("spinbutton", { name: "Add units (e.g. 1.5)" })
      .fill("10");
    await page.getByRole("button", { name: "Add Bet" }).click();

    await expect(page).toHaveURL(/\/bets$/);
    await expect(page.getByText("HJK ML", { exact: true })).toBeVisible();
  });

  test("successfully adds a Bet Builder bet", async ({ page }) => {
    await page.getByLabel("Home Team").fill("HJK");
    await page.getByLabel("Away Team").fill("KuPS");
    await page.getByLabel("Sport/League").fill("Veikkausliiga");
    await page.getByLabel("bet type").selectOption("bet_builder");
    await page.getByLabel("Odds").fill("2.5");

    const selectionDraft = page.getByPlaceholder("e.g LeBron 20+ points");
    await selectionDraft.fill("HJK to win");
    await page.getByRole("button", { name: "Add", exact: true }).click();
    await selectionDraft.fill("Over 2.5 goals");
    await page.getByRole("button", { name: "Add", exact: true }).click();
    await page.getByRole("button", { name: "Continue" }).click();

    await page.getByLabel("Bookmaker").fill("Veikkaus");
    await page
      .getByRole("spinbutton", { name: "Add units (e.g. 1.5)" })
      .fill("10");
    await page.getByRole("button", { name: "Add Bet" }).click();

    await expect(page).toHaveURL(/\/bets$/);
    await page
      .getByRole("button", {
        name: /HJK \/ KuPS - HJK to win, Over 2\.5 goals/,
      })
      .click();
    await expect(page.getByText("HJK to win", { exact: true })).toBeVisible();
    await expect(
      page.getByText("Over 2.5 goals", { exact: true }),
    ).toBeVisible();
  });

  test("continues after correcting a one-selection Bet Builder", async ({
    page,
  }) => {
    await page.getByLabel("Home Team").fill("HJK");
    await page.getByLabel("Away Team").fill("KuPS");
    await page.getByLabel("bet type").selectOption("bet_builder");
    await page.getByLabel("Odds").fill("2.5");
    const draft = page.getByPlaceholder("e.g LeBron 20+ points");
    await draft.fill("HJK to win");
    await page.getByRole("button", { name: "Add", exact: true }).click();
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(
      page.getByText(
        "Bet Builder requires 2+ selections, other bets exactly 1",
      ),
    ).toBeVisible();

    await draft.fill("Over 2.5 goals");
    await page.getByRole("button", { name: "Add", exact: true }).click();
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(
      page.getByRole("heading", { name: "Finish Bet" }),
    ).toBeVisible();
  });

  test("does not restore a failed Moneyline selection into Bet Builder", async ({
    page,
  }) => {
    await page.getByLabel("Home Team").fill("HJK");
    await page.getByLabel("Away Team").fill("KuPS");
    await page.getByLabel("Odds").fill("2.5");
    await page.getByLabel("bet type").selectOption("bet_builder");
    await page.getByLabel("bet type").selectOption("moneyline");
    await page.getByText("HJK ML", { exact: true }).click();
    await page.getByLabel("Home Team").fill("A");
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(
      page.getByText("Min 2 characters", { exact: true }),
    ).toBeVisible();

    await page.getByLabel("bet type").selectOption("bet_builder");
    await expect(
      page.getByRole("button", { name: "Remove A ML", exact: true }),
    ).toHaveCount(0);
    await expect(
      page.getByText("No selection yet.", { exact: true }),
    ).toBeVisible();
  });

  test("shows final types for Bet Builder and Correct Score combinations", async ({
    page,
  }) => {
    await createBetAndCheckType(
      page,
      ["bet_builder", "bet_builder"],
      "Bet Builder",
      1,
    );
    await createBetAndCheckType(
      page,
      ["bet_builder", "moneyline"],
      "Double",
      1,
    );
    await createBetAndCheckType(page, ["moneyline"], "Single", 1);
    await createBetAndCheckType(page, ["correct_score"], "Single", 2);
    await createBetAndCheckType(
      page,
      ["correct_score", "correct_score"],
      "Multi-score",
      1,
    );
  });
});
