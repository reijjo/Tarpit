"use client";

import { useActionState } from "react";

import { addBet } from "@/lib/actions/bets/bets";
import { initialAddBetState } from "@/lib/forms/addbet-state";

import BetLegsForm from "./betlegs-form/BetLegsForm";
import FinishBetForm from "./finishbet-form/FinishBetForm";

type AddBetFormProps = {
  username: string;
};

export default function AddBetForm({ username }: AddBetFormProps) {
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
      />
    );
  }

  return (
    <BetLegsForm state={state} formAction={formAction} isPending={isPending} />
  );
}
