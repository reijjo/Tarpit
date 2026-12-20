import styles from "../AddBetForm.module.css";

import {
  type FormEvent,
  startTransition,
  useEffect,
  useRef,
  useState,
} from "react";

import Notification from "@/components/ui/notification/Notification";
import { AddBetState } from "@/lib/forms/addbet-state";
import { AddBetTeams, BetOption, BetType } from "@/lib/types/bets";

import AddLegButtons from "./form-sections/AddLegButtons";
import AddedLegsList from "./form-sections/AddedLegsList";
import BetLegInputs from "./form-sections/BetLegInputs";
import BetSelection from "./form-sections/BetSelection/BetSelection";

type BetLegsFormProps = {
  state: AddBetState;
  formAction: (formData: FormData) => void;
  isPending: boolean;
  categories: BetOption[];
};

const initialTeams: AddBetTeams = {
  homeTeam: "",
  awayTeam: "",
};

export default function BetLegsForm({
  state,
  formAction,
  isPending,
  categories,
}: BetLegsFormProps) {
  const [betType, setBetType] = useState<BetType>("moneyline");
  const [teams, setTeams] = useState<AddBetTeams>(initialTeams);
  const [editLegId, setEditLegId] = useState<string | null>(null);
  const [editFailed, setEditFailed] = useState(false);
  const [prevNotificationId, setPrevNotificationId] = useState(
    state.notificationId,
  );

  // Returns to normal workflow after modifying a bet leg
  const exitEditMode = () => {
    setEditLegId(null);
    setEditFailed(false);
    setBetType("moneyline");
    setTeams(initialTeams);
  };

  // This helps that the notification timer doesnt get messed up
  if (state.notificationId !== prevNotificationId) {
    setPrevNotificationId(state.notificationId);

    if (state.success) {
      exitEditMode();
    } else if (editLegId) {
      setEditFailed(true);
    }
  }

  const { legs } = state.values;
  const editingLeg = editLegId
    ? legs.find((leg) => leg.id === editLegId)
    : undefined;
  const currentLeg =
    editingLeg && !editFailed ? editingLeg : state.values.currentLeg;

  const formRef = useRef<HTMLFormElement>(null);
  const resetNotificationId = useRef(state.notificationId);

  useEffect(() => {
    if (state.notificationId === resetNotificationId.current) return;
    resetNotificationId.current = state.notificationId;

    if (state.success) {
      formRef.current?.reset();
    }
  }, [state.notificationId, state.success]);

  const modifyLeg = (id: string) => {
    const leg = legs.find((leg) => leg.id === id);

    if (!leg) return;

    setEditLegId(id);
    setEditFailed(false);
    setBetType(leg.betType);
    setTeams({
      homeTeam: leg.homeTeam,
      awayTeam: leg.awayTeam,
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    // React's automatic action reset also resets the controlled bet-type select.
    // Keep the draft on validation failure; the effect above resets on success.
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const formData = new FormData(event.currentTarget, submitter);
    startTransition(() => formAction(formData));
  };

  return (
    <form
      className={styles.add_form}
      action={formAction}
      onSubmit={handleSubmit}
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
        categories={categories}
      />

      <hr />

      <BetSelection
        key={`${editLegId ?? "new"}-${legs.length}-${betType}`}
        type={betType}
        home={teams.homeTeam}
        away={teams.awayTeam}
        initialSelections={
          currentLeg.betType === betType ? currentLeg.selections : []
        }
        initialLivebet={currentLeg.livebet}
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

      {!editLegId && <AddedLegsList legs={legs} modify={modifyLeg} />}

      <AddLegButtons
        editLegId={editLegId}
        onCancelEdit={exitEditMode}
        isPending={isPending}
        hasLegs={legs.length > 0}
      />
    </form>
  );
}
