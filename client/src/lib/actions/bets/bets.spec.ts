import { beforeEach, describe, expect, test } from "bun:test";

import { mockDeleteBet, mockModifyBet, mockRevalidatePath } from "./test-mocks";

const { removeBet, updateBet } = await import("./bets");

describe("updateBet", () => {
  beforeEach(() => {
    mockModifyBet.mockClear();
    mockRevalidatePath.mockClear();
  });

  test("revalidates tips only after a successful status update", async () => {
    await updateBet(1, { status: "won" });

    expect(mockRevalidatePath).toHaveBeenCalledWith("/tips");

    mockRevalidatePath.mockClear();
    mockModifyBet.mockResolvedValueOnce({
      success: false,
      message: "Update failed",
    });

    await updateBet(1, { status: "lost" });

    expect(mockRevalidatePath).not.toHaveBeenCalled();
  });
});

describe("removeBet", () => {
  beforeEach(() => {
    mockDeleteBet.mockClear();
    mockDeleteBet.mockImplementation(async () => ({
      success: true,
      data: [],
      message: "Deleted!",
    }));
    mockRevalidatePath.mockClear();
  });

  test("returns successful delete result and revalidates bet paths", async () => {
    const result = await removeBet(1);

    expect(result.success).toBe(true);
    expect(mockDeleteBet).toHaveBeenCalledWith(1);
    expect(mockRevalidatePath).toHaveBeenCalledWith("/bets");
    expect(mockRevalidatePath).toHaveBeenCalledWith("/tips");
  });

  test("returns failed delete result without revalidating", async () => {
    mockDeleteBet.mockImplementation(async () => ({
      success: false,
      error: "Delete failed.",
    }));

    const result = await removeBet(1);

    expect(result).toEqual({ success: false, error: "Delete failed." });
    expect(mockRevalidatePath).not.toHaveBeenCalled();
  });
});
