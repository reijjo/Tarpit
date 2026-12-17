import { ApiResponse } from "@/lib/types/api";

import { DashboardSummary, RecentBet } from "../types/dashboard";
import { getSessionHeaders } from "../utils/session";

const DASHBOARD_API_URL = "/api/v1/dashboard";

export const getSummary = async (): Promise<ApiResponse<DashboardSummary>> => {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}${DASHBOARD_API_URL}/summary`,
      {
        headers: await getSessionHeaders(),
        cache: "no-store",
      },
    );

    const result: ApiResponse<DashboardSummary> = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: result.message || "Failed to get summary",
      };
    }

    return result;
  } catch (error) {
    console.error("Error fetching dashboard summary: ", error);
    return {
      success: false,
      error: "Something went wrong with summary. Please try again.",
    };
  }
};

export const getRecentBets = async (): Promise<ApiResponse<RecentBet[]>> => {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}${DASHBOARD_API_URL}/recent-bets`,
      {
        headers: await getSessionHeaders(),
        cache: "no-store",
      },
    );

    const result: ApiResponse<RecentBet[]> = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: result.message || "Failed to get recent bets",
      };
    }

    return result;
  } catch (error) {
    console.error("Error fetching recent bets: ", error);
    return {
      success: false,
      error: "Something went wrong with recent bets. Please try again.",
    };
  }
};
