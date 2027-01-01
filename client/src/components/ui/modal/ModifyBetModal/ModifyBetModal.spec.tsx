import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, mock, spyOn, test } from "bun:test";

import { initialModifyBetState } from "@/lib/forms/modifybet-state";
import type { Bet, BetOptions } from "@/lib/types/bets";

import { refreshMock } from "../../../../../test-setup";

const modifyBetFormMock = mock(async () => ({
  ...initialModifyBetState,
  notificationId: 1,
  success: true,
}));

const betActions = await import("@/lib/actions/bets/modify-bet");
const { default: ModifyBetModal } = await import("./ModifyBetModal");

afterEach(() => {
  cleanup();
  mock.restore();
});

const baseBet: Bet = {
  id: 1,
  userId: 1,
  stake: 1,
  finalOdds: 1.85,
  finalType: "single",
  bookmakerId: 1,
  tipperId: null,
  status: "pending",
  notes: null,
  freebet: false,
  isPickOfDay: false,
  legs: [
    {
      id: 10,
      betId: 1,
      categoryId: 1,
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
  ],
};

const betOptions: BetOptions = {
  categories: [{ id: 1, name: "premier league" }],
  bookmakers: [{ id: 1, name: "unibet" }],
  tippers: [{ id: 1, name: "john" }],
};

test("shows Changes summary for bet and leg edits, and ignores status changes", () => {
  const { rerender } = render(
    <ModifyBetModal
      bet={baseBet}
      betOptions={betOptions}
      status="pending"
      onStatusChange={() => {}}
      onClose={() => {}}
      isBoss={false}
    />,
  );

  expect(screen.queryByText("Changes:")).toBeNull();
  expect(screen.getByText("Arsenal vs Chelsea")).toBeTruthy();

  fireEvent.change(screen.getByLabelText("stake"), { target: { value: "2" } });
  expect(screen.getByText("Changes:")).toBeTruthy();
  expect(screen.getByText("Stake: 1 → 2")).toBeTruthy();

  fireEvent.change(screen.getByLabelText("Odds"), { target: { value: "2.1" } });
  expect(screen.getByText("Odds: 1.85 → 2.1")).toBeTruthy();

  rerender(
    <ModifyBetModal
      bet={baseBet}
      betOptions={betOptions}
      status="won"
      onStatusChange={() => {}}
      onClose={() => {}}
      isBoss={false}
    />,
  );
  expect(screen.queryByText(/status/i)).toBeNull();

  fireEvent.change(screen.getByLabelText("stake"), { target: { value: "1" } });
  fireEvent.change(screen.getByLabelText("Odds"), {
    target: { value: "1.85" },
  });
  expect(screen.queryByText("Changes:")).toBeNull();
});

test("handles string stake and 3-decimal odds from API without false Changes", () => {
  const apiBet = {
    ...baseBet,
    stake: "1" as unknown as number,
    legs: [{ ...baseBet.legs[0], odds: "1.850" }],
  };

  render(
    <ModifyBetModal
      bet={apiBet}
      betOptions={betOptions}
      status="pending"
      onStatusChange={() => {}}
      onClose={() => {}}
      isBoss={false}
    />,
  );

  expect(screen.queryByText("Changes:")).toBeNull();
  expect((screen.getByLabelText("Odds") as HTMLInputElement).value).toBe(
    "1.85",
  );
});

test("does not re-trigger refresh or onClose when onClose identity changes after success", async () => {
  refreshMock.mockClear();
  modifyBetFormMock.mockClear();
  spyOn(betActions, "modifyBetForm").mockImplementation(modifyBetFormMock);
  const onCloseFirst = mock(() => {});
  const onCloseSecond = mock(() => {});

  const { rerender } = render(
    <ModifyBetModal
      bet={baseBet}
      betOptions={betOptions}
      status="pending"
      onStatusChange={() => {}}
      onClose={onCloseFirst}
      isBoss={false}
    />,
  );

  fireEvent.submit(
    screen.getByRole("button", { name: "Save Changes" }).closest("form")!,
  );

  await waitFor(() => {
    expect(refreshMock).toHaveBeenCalledTimes(1);
    expect(onCloseFirst).toHaveBeenCalledTimes(1);
  });

  rerender(
    <ModifyBetModal
      bet={baseBet}
      betOptions={betOptions}
      status="pending"
      onStatusChange={() => {}}
      onClose={onCloseSecond}
      isBoss={false}
    />,
  );

  expect(refreshMock).toHaveBeenCalledTimes(1);
  expect(onCloseSecond).toHaveBeenCalledTimes(0);
});

test("boss can toggle pick of the day checkbox and updates hidden input and Changes summary", () => {
  const { container } = render(
    <ModifyBetModal
      bet={baseBet}
      betOptions={betOptions}
      status="pending"
      onStatusChange={() => {}}
      onClose={() => {}}
      isBoss={true}
    />,
  );

  const hiddenInput = container.querySelector(
    'input[name="isPickOfDay"]',
  ) as HTMLInputElement;
  expect(hiddenInput.value).toBe("false");

  fireEvent.click(screen.getByLabelText("Add to tips"));

  expect(screen.getByLabelText("Remove from tips")).toBeTruthy();
  expect(hiddenInput.value).toBe("true");
  expect(screen.getByText("Pick of the day: no → yes")).toBeTruthy();
});

test("edits notes, updates Changes summary, and submits notes in FormData", async () => {
  modifyBetFormMock.mockClear();
  spyOn(betActions, "modifyBetForm").mockImplementation(modifyBetFormMock);

  render(
    <ModifyBetModal
      bet={{ ...baseBet, notes: "Initial note" }}
      betOptions={betOptions}
      status="pending"
      onStatusChange={() => {}}
      onClose={() => {}}
      isBoss={false}
    />,
  );

  const notesInput = screen.getByLabelText("Notes") as HTMLInputElement;
  expect(notesInput.value).toBe("Initial note");
  expect(screen.queryByText("Changes:")).toBeNull();

  fireEvent.change(notesInput, { target: { value: "Updated note" } });
  expect(screen.getByText("Changes:")).toBeTruthy();
  expect(screen.getByText("Notes: Initial note → Updated note")).toBeTruthy();

  fireEvent.change(notesInput, { target: { value: "Initial note" } });
  expect(screen.queryByText("Changes:")).toBeNull();

  fireEvent.change(notesInput, { target: { value: "" } });
  expect(screen.getByText("Notes: Initial note → (none)")).toBeTruthy();

  fireEvent.submit(
    screen.getByRole("button", { name: "Save Changes" }).closest("form")!,
  );

  await waitFor(() => {
    expect(modifyBetFormMock).toHaveBeenCalledTimes(1);
  });
  const submittedFormData = (
    modifyBetFormMock.mock.calls[0] as unknown as [unknown, FormData]
  )[1];
  expect(submittedFormData.get("notes")).toBe("");
});
