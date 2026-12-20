import { expect, test } from "@playwright/test";
import { Client } from "pg";

import { loginUser, registerUser, testiukko } from "../helpers/auth";
import { clearDatabase } from "../helpers/database";

async function seedBets() {
  const connectionString = process.env.TEST_DATABASE_URL;
  if (
    !connectionString ||
    new URL(connectionString).pathname !== "/tarpit_test"
  ) {
    throw new Error("Invalid test database");
  }

  const client = new Client({ connectionString });
  try {
    await client.connect();
    await client.query(
      "INSERT INTO bet_categories (name) VALUES ('dashboard test') ON CONFLICT (name) DO NOTHING",
    );
    const user = await client.query(
      "SELECT id FROM users WHERE username = $1",
      [testiukko.username],
    );
    const category = await client.query(
      "SELECT id FROM bet_categories WHERE name = 'dashboard test'",
    );
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    for (const [status, stake, date] of [
      ["won", 10, today],
      ["lost", 4, yesterday],
      ["pending", 2, today],
    ] as const) {
      const result = await client.query(
        "INSERT INTO bets (user_id, stake, final_odds, final_type, status) VALUES ($1, $2, 2, 'single', $3) RETURNING id",
        [user.rows[0].id, stake, status],
      );
      await client.query(
        "INSERT INTO bet_legs (bet_id, category_id, home_team, away_team, event_date, odds, bet_type, selections) VALUES ($1, $2, 'Home', 'Away', $3, 2, 'moneyline', $4)",
        [
          result.rows[0].id,
          category.rows[0].id,
          date.toLocaleDateString("sv-SE"),
          JSON.stringify([{ id: "1", selection: "Home", result: null }]),
        ],
      );
    }
  } finally {
    await client.end();
  }
}

test.describe("Dashboard", () => {
  test.beforeEach(async ({ page }) => {
    await clearDatabase();
    await registerUser(page);
  });

  test("shows empty results for a new user", async ({ page }) => {
    await loginUser(page);
    await expect(page.getByText("No settled bets yet.")).toBeVisible();
    await expect(page.getByText("0 bets", { exact: true })).toBeVisible();
    await expect(page.getByText("Total bets").locator("..")).toContainText("0");
  });

  test("shows all-time results and selected recent performance", async ({
    page,
  }) => {
    await seedBets();
    await loginUser(page);

    await expect(page.getByText("Total bets").locator("..")).toContainText("3");
    await expect(page.getByText("Settled stake").locator("..")).toContainText(
      "14u",
    );
    await expect(page.getByText("Total profit").locator("..")).toContainText(
      "6.00u",
    );
    await expect(page.getByText("Return %").locator("..")).toContainText(
      "142.86%",
    );
    await expect(page.getByText("2 settled bets")).toBeVisible();
    await expect(page.getByText("50.0%", { exact: true })).toBeVisible();

    const recent = page
      .getByRole("heading", { name: "Recent bets" })
      .locator("..");
    await expect(recent.getByText("Net profit").locator("..")).toContainText(
      "+10.00u",
    );
    await expect(
      recent.getByText("ROI", { exact: true }).locator(".."),
    ).toContainText("100.00%");
    await recent.getByText("Yesterday", { exact: true }).click();
    await expect(recent.getByText("Net profit").locator("..")).toContainText(
      "-4.00u",
    );
    await expect(
      recent.getByText("ROI", { exact: true }).locator(".."),
    ).toContainText("-100.00%");
  });
});
