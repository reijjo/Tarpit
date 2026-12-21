import { ApiResponse } from "../types/api";
import { Tip } from "../types/tips";

export const getTips = async (): Promise<ApiResponse<Tip[]>> => {
  try {
    const url = `${process.env.NEXT_PUBLIC_API_URL}/tips`;

    const response = await fetch(url);

    const result: ApiResponse<Tip[]> = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: result.message || "Failed to get tips",
      };
    }

    return result;
  } catch (error) {
    console.error("Error fetching tips: ", error);
    return {
      success: false,
      error: "Something went wrong with the tips. Try again.",
    };
  }
};
