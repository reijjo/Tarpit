"use client";

import { useActionState } from "react";

import { addBet } from "@/lib/actions/bets/add-bet";
import { initialAddBetState } from "@/lib/forms/addbet-state";
import { BetOptions } from "@/lib/types/bets";

import BetLegsForm from "./betlegs-form/BetLegsForm";
import FinishBetForm from "./finishbet-form/FinishBetForm";

type AddBetFormProps = {
  username: string;
  options: BetOptions;
};

export default function AddBetForm({ username, options }: AddBetFormProps) {
  const [state, formAction, isPending] = useActionState(
    addBet,
    initialAddBetState,
  );

  if (state.step === 2) {
    return (
      <FinishBetForm
        state={state}
        formAction={formAction}
        isPending={isPending}
        username={username}
        bookmakers={options.bookmakers}
        tippers={options.tippers}
      />
    );
  }

  return (
    <BetLegsForm
      state={state}
      formAction={formAction}
      isPending={isPending}
      categories={options.categories}
    />
  );
}
