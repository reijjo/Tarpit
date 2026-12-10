export type AddResultData = {
  homeResult: string;
  awayResult: string;
};

export type AddResultsState = {
  notificationId: number;
  success: boolean;
  message?: string;
  errors: {
    homeResult?: string[];
    awayResult?: string[];
    form?: string[];
  };
  values: AddResultData;
};

export const initialAddResultsState: AddResultsState = {
  notificationId: 0,
  success: false,
  errors: {},
  values: {
    homeResult: "",
    awayResult: "",
  },
};
