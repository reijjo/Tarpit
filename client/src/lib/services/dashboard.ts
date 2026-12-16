import { ApiResponse } from "@/lib/types/api";

import { DashboardSummary } from "../types/dashboard";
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
