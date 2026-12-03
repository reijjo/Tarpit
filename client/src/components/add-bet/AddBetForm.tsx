"use client";
import styles from "./AddBetForm.module.css";

import { ChangeEvent, useActionState, useState } from "react";

import { ArrowRight, Plus } from "lucide-react";

import Notification from "@/components/ui/notification/Notification";
import { addBet } from "@/lib/actions/bets";
import { initialAddBetState } from "@/lib/forms/addbet-state";
import { BetType } from "@/lib/types/bets";

import Button from "../ui/button/Button";
import Select from "../ui/inputs/Select";
import TextInput from "../ui/inputs/TextInput";
import BetSelection from "./BetSelection/BetSelection";

const BET_TYPE_LABELS: Record<BetType, string> = {
  moneyline: "Moneyline",
  three_way: "1X2",
  handicap: "Handicap",
  over: "Over",
  under: "Under",
  bet_builder: "BetBuilder",
  btts: "Both teams to score",
  other: "Other",
  player_props: "Player Props",
  correct_score: "Correct Score",
  ladder_challenge: "Ladder Challenge",
};

const BET_TYPE_OPTIONS = (
  Object.entries(BET_TYPE_LABELS) as [BetType, string][]
).map(([value, label]) => ({ value, label }));

type AddBetTeams = {
  homeTeam: string;
  awayTeam: string;
};

export default function AddBetForm() {
  const [betType, setBetType] = useState<BetType>("moneyline");
  const [teams, setTeams] = useState<AddBetTeams>({
    homeTeam: "",
    awayTeam: "",
  });

  const [state, formAction, isPending] = useActionState(
    addBet,
    initialAddBetState,
  );

  const today = new Date().toLocaleDateString("sv-SE");
  const { currentLeg, legs } = state.values;

  const handleTeams = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setTeams((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <form className={styles.add_form} action={formAction}>
      <div className={styles.add_headers}>
        <h2 className="h3-style">Bet selections</h2>
        <p>Step 1 of 2</p>
      </div>

      <div className={styles.match_fields}>
        <TextInput
          label="Home Team"
          inputSize="sm"
          placeholder="Home"
          name="homeTeam"
          onChange={handleTeams}
          defaultValue={currentLeg.homeTeam}
          inputError={state.errors.homeTeam}
          autoComplete="off"
        />
        <TextInput
          label="Away Team"
          inputSize="sm"
          placeholder="Away"
          name="awayTeam"
          onChange={handleTeams}
          defaultValue={currentLeg.awayTeam}
          inputError={state.errors.awayTeam}
          autoComplete="off"
        />
      </div>

      <div className={styles.type_date_fields}>
        <TextInput
          label="Sport/League"
          inputSize="sm"
          placeholder="e.g. NHL, NBA, Premier League"
          name="category"
          defaultValue={currentLeg.category}
          inputError={state.errors.category}
          autoComplete="off"
        />

        <Select
          label="bet type"
          inputSize="sm"
          options={BET_TYPE_OPTIONS}
          value={betType}
          onChange={setBetType}
          name="betType"
          autoComplete="off"
          info
        />
      </div>

      <div className={`${styles.odds_league_fields} ${styles.number_input}`}>
        <TextInput
          label="Odds"
          isOptional={false}
          required
          type="number"
          step={0.01}
          min={1}
          placeholder="1.91"
          inputSize="sm"
          name="odds"
          autoComplete="off"
          inputError={state.errors.odds}
          defaultValue={currentLeg.odds || ""}
        />

        <TextInput
          label="Date"
          type="date"
          inputSize="sm"
          name="eventDate"
          defaultValue={today}
          inputError={state.errors.eventDate}
          autoComplete="off"
        />
      </div>

      <hr
        style={{
          border: "none",
          borderTop: "1px solid var(--muted-base)",
        }}
      />

      <BetSelection
        key={betType}
        type={betType}
        home={teams.homeTeam}
        away={teams.awayTeam}
        inputError={state.errors.selections}
      />

      <hr
        style={{
          border: "none",
          borderTop: "1px solid var(--muted-base)",
        }}
      />

      {state.errors.form && (
        <Notification
          key={state.notificationId}
          message={state.errors.form[0] ?? "Please try again."}
          variant="error"
        />
      )}

      <div className={styles.btn_group}>
        <Button type="button" variant="outline">
          <Plus size={14} />
          <span>Add another leg</span>
        </Button>
        <Button type="submit" disabled={isPending}>
          <span>{isPending ? "Loading..." : "Continue"}</span>
          <ArrowRight size={14} />
        </Button>
      </div>
    </form>
  );
}
