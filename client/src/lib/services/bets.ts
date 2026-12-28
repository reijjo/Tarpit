import { ApiResponse } from "@/lib/types/api";
import {
  Bet,
  BetLeg,
  BetOptions,
  BetSelection,
  UpdateBetData,
  UserTipSportBookmaker,
} from "@/lib/types/bets";

import { getSessionHeaders } from "../utils/session";
import { BetData, BetLegResultData } from "../validations/bets";

const BETS_API_URL = "/api/v1/bets";

export const getBets = async (limit?: number): Promise<ApiResponse<Bet[]>> => {
  try {
    const url = `${process.env.NEXT_PUBLIC_API_URL}${BETS_API_URL}${
      limit === undefined ? "" : `?limit=${limit}`
    }`;

    const response = await fetch(url, {
      headers: await getSessionHeaders(),
      cache: "no-store",
    });

    const result: ApiResponse<Bet[]> = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: result.message || "Failed to get bets",
      };
    }

    return result;
  } catch (error) {
    console.error("Error fetching bets: ", error);
    return {
      success: false,
      error: "Something went wrong with the bets. Try again.",
    };
  }
};

export const getBetOptions = async (): Promise<ApiResponse<BetOptions>> => {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}${BETS_API_URL}/options`,
      {
        headers: await getSessionHeaders(),
        cache: "no-store",
      },
    );

    const result: ApiResponse<BetOptions> = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: result.message || "Failed to get bet options",
      };
    }

    return result;
  } catch (error) {
    console.error("Error fetching bet options:", error);

    return {
      success: false,
      error: "Something went wrong with the bet options.",
    };
  }
};

export const getBetsPageData = async () => {
  const [bets, options] = await Promise.all([getBets(), getBetOptions()]);

  return { bets, options };
};

export const addNewBet = async (data: BetData): Promise<ApiResponse<Bet>> => {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}${BETS_API_URL}`,
      {
        method: "POST",
        headers: {
          ...(await getSessionHeaders()),
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      },
    );

    const result: ApiResponse<Bet> = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: result.message || "Failed to add new bet",
      };
    }

    return result;
  } catch (error) {
    console.error("Error adding new bet:", error);
    return {
      success: false,
      error: "Something went wrong while adding the bet. Please try again.",
    };
  }
};

export const modifyBet = async (
  id: number,
  data: UpdateBetData,
): Promise<ApiResponse<Bet>> => {
  if (!id) {
    return {
      success: false,
      error: "Invalid call.",
    };
  }

  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}${BETS_API_URL}/${id}`,
      {
        method: "PATCH",
        headers: {
          ...(await getSessionHeaders()),
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      },
    );

    const result: ApiResponse<Bet> = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: result.message || "Failed to update bet status.",
      };
    }

    return result;
  } catch (error) {
    console.error("Error updating bet status.", error);
    return {
      success: false,
      error:
        "Something weird happened when updating the bet status. Please try again",
    };
  }
};

type UpdateBetLegData = Partial<BetLegResultData> & {
  selections?: BetSelection[];
};

export const modifyBetLeg = async (
  betId: number,
  legId: number,
  data: UpdateBetLegData,
): Promise<ApiResponse<BetLeg>> => {
  if (!betId || !legId) {
    return { success: false, error: "Invalid call." };
  }

  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}${BETS_API_URL}/${betId}/legs/${legId}`,
      {
        method: "PATCH",
        headers: {
          ...(await getSessionHeaders()),
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      },
    );

    const result: ApiResponse<BetLeg> = await response.json();
    if (!response.ok) {
      return {
        success: false,
        error: result.message || "Failed to update bet leg.",
      };
    }

    return result;
  } catch (error) {
    console.error("Error updating bet leg:", error);
    return {
      success: false,
      error: "Something went wrong while updating the bet leg.",
    };
  }
};

export const deleteBet = async (id: number): Promise<ApiResponse> => {
  if (!id) {
    return {
      success: false,
      error: "Invalid call.",
    };
  }

  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}${BETS_API_URL}/${id}`,
      {
        method: "DELETE",
        headers: {
          ...(await getSessionHeaders()),
        },
      },
    );

    const result: ApiResponse = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: result.message || "Failed to delete bet.",
      };
    }

    return result;
  } catch (error) {
    console.error("Error deleting bet: ", error);
    return {
      success: false,
      error: "Error deleting bet, try again.",
    };
  }
};

// ------------
// User tippers/categories/bookmakers
// ------------
export const getUserTipSportBookmaker = async (
  route: "categories" | "bookmakers" | "tippers",
): Promise<ApiResponse<UserTipSportBookmaker[]>> => {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}${BETS_API_URL}/${route}`,
      {
        headers: {
          ...(await getSessionHeaders()),
          "Content-Type": "application/json",
        },
        cache: "no-store",
      },
    );

    const result: ApiResponse<UserTipSportBookmaker[]> = await response.json();
    if (!response.ok) {
      return {
        success: false,
        error: result.message || "Please try again.",
      };
    }

    return result;
  } catch (error) {
    console.error("Error getting tip/sport/bookmaker: ", error);
    return {
      success: false,
      error: "Ooops, please try again.",
    };
  }
};
