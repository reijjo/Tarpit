import { useEffect, useRef, useState } from "react";

import styles from "../AddBetForm.module.css";
import Notification from "@/components/ui/notification/Notification";
import { AddBetState } from "@/lib/forms/addbet-state";
import { AddBetTeams, BetType } from "@/lib/types/bets";

import AddLegButtons from "./form-sections/AddLegButtons";
import AddedLegsList from "./form-sections/AddedLegsList";
import BetLegInputs from "./form-sections/BetLegInputs";
import BetSelection from "./form-sections/BetSelection/BetSelection";

type BetLegsFormProps = {
  state: AddBetState;
  formAction: (formData: FormData) => void;
  isPending: boolean;
};

const initialTeams: AddBetTeams = {
  homeTeam: "",
  awayTeam: "",
};

export default function BetLegsForm({
  state,
  formAction,
  isPending,
}: BetLegsFormProps) {
  const [betType, setBetType] = useState<BetType>("moneyline");
  const [teams, setTeams] = useState<AddBetTeams>(initialTeams);
  const [editLegId, setEditLegId] = useState<string | null>(null);

  const { legs } = state.values;
  const currentLeg =
    legs.find((leg) => leg.id === editLegId) ?? state.values.currentLeg;

  const formRef = useRef<HTMLFormElement>(null);
  const previousLegCount = useRef(legs.length);

  useEffect(() => {
    if (legs.length > previousLegCount.current) {
      formRef.current?.reset();
      setTeams(initialTeams);
    }

    previousLegCount.current = legs.length;
  }, [legs.length]);

  const modifyLeg = (id: string) => {
    const leg = legs.find((leg) => leg.id === id);

    if (!leg) return;

    setEditLegId(id);
    setBetType(leg.betType);
    setTeams({
      homeTeam: leg.homeTeam,
      awayTeam: leg.awayTeam,
    });
  };

  return (
    <form
      className={styles.add_form}
      action={formAction}
      ref={formRef}
      key={editLegId ?? "new-leg"}
    >
      {editLegId && <input type="hidden" name="legId" value={editLegId} />}

      <div className={styles.add_headers}>
        <h2 className="h3-style">
          {editLegId ? "Edit leg" : "Bet selections"}
        </h2>
        <p>Step 1 of 2</p>
      </div>

      <BetLegInputs
        currentLeg={currentLeg}
        formState={state}
        type={betType}
        setType={setBetType}
        setTeams={setTeams}
      />

      <hr />

      <BetSelection
        key={`${legs.length}-${betType}`}
        type={betType}
        home={teams.homeTeam}
        away={teams.awayTeam}
        inputError={state.errors.selections}
      />

      <hr />

      {state.errors.form && (
        <Notification
          key={state.notificationId}
          message={state.errors.form[0] ?? "Please try again."}
          variant="error"
        />
      )}

      <AddedLegsList legs={legs} modify={modifyLeg} />

      <AddLegButtons
        editLegId={editLegId}
        setEditLegId={setEditLegId}
        isPending={isPending}
        hasLegs={legs.length > 0}
      />
    </form>
  );
}
