import { expect, test, type Page } from "@playwright/test";

import { loginUser, registerUser } from "../helpers/auth";
import { clearDatabase } from "../helpers/database";

async function addValidLeg(page: Page, homeTeam = "HJK") {
  await page.getByLabel("Home Team").fill(homeTeam);
  await page.getByLabel("Away Team").fill("KuPS");
  await page.getByLabel("Sport/League").fill("Veikkausliiga");
  await page.getByLabel("Odds").fill("2.5");
  await page.getByText(`${homeTeam.trim() || "Home"} ML`, { exact: true }).click();
  await page.getByRole("button", { name: "Continue" }).click();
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
    await page.getByLabel("Stake").fill("10");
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
    await page.getByLabel("Stake").fill("10");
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
    await page.getByLabel("Stake").fill("10");
    await page.getByRole("button", { name: "Add Bet" }).click();

    await expect(page).toHaveURL(/\/bets$/);
    await expect(page.getByText("HJK ML", { exact: true })).toBeVisible();
  });
});
