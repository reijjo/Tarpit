"use client";

import formStyles from "../AddBetForm.module.css";

import { useState } from "react";

import { ArrowLeft } from "lucide-react";

import Button from "@/components/ui/button/Button";
import Notification from "@/components/ui/notification/Notification";
import { AddBetState } from "@/lib/forms/addbet-state";
import { BetOption } from "@/lib/types/bets";
import {
  calculateCombinedOdds,
  getFinalTypeFromLegs,
} from "@/lib/utils/bet-options";

import FinishInputs from "./form-sections/FinishInputs";
import LegsList from "./form-sections/LegsList";
import PayoutRow from "./form-sections/PayoutRow";

type FinishBetFormProps = {
  state: AddBetState;
  formAction: (formData: FormData) => void;
  isPending: boolean;
  username: string;
  bookmakers: BetOption[];
  tippers: BetOption[];
};

export default function FinishBetForm({
  state,
  formAction,
  isPending,
  username,
  bookmakers,
  tippers,
}: FinishBetFormProps) {
  const { legs, betDetails } = state.values;
  const finalType = getFinalTypeFromLegs(legs);
  const combinedOdds = calculateCombinedOdds(legs);

  const [stake, setStake] = useState(
    betDetails.stake ? String(betDetails.stake) : "",
  );

  return (
    <form className={formStyles.add_form} action={formAction}>
      <input type="hidden" name="finalType" value={finalType} />
      <input type="hidden" name="finalOdds" value={combinedOdds} />
      <input type="hidden" name="username" value={username} />

      <div className={formStyles.add_headers}>
        <h2 className="h3-style">Finish Bet</h2>
        <p>Step 2 of 2</p>
      </div>

      <LegsList legs={legs} finalType={finalType} details={betDetails} />
      <hr />

      <FinishInputs
        details={betDetails}
        formState={state}
        bookmakers={bookmakers}
        tippers={tippers}
      />
      <hr />

      <PayoutRow
        stake={stake}
        setStake={setStake}
        odds={combinedOdds}
        formState={state}
      />

      {state.errors.form && (
        <Notification
          key={state.notificationId}
          message={state.errors.form[0] ?? "Please try again."}
          variant="error"
        />
      )}

      <div className={formStyles.btn_group}>
        <Button
          type="submit"
          variant="outline"
          value="back"
          name="intent"
          disabled={isPending}
          formNoValidate
        >
          <ArrowLeft size={14} />
          <span>Go Back</span>
        </Button>
        <Button type="submit" value="finish" name="intent" disabled={isPending}>
          <span>{isPending ? "Adding..." : "Add Bet"}</span>
        </Button>
      </div>
    </form>
  );
}
