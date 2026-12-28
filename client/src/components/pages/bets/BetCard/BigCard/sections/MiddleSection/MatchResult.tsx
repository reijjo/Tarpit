import styles from "./MatchResult.module.css";

import { useActionState, useEffect, useRef } from "react";

import Button from "@/components/ui/button/Button";
import TextInput from "@/components/ui/inputs/TextInput";
import Notification from "@/components/ui/notification/Notification";
import { addResults } from "@/lib/actions/bets/bet-results";
import { initialAddResultsState } from "@/lib/forms/add-results-state";
import type { BetLeg } from "@/lib/types/bets";

type MatchResultProps = {
  leg: BetLeg;
};

export default function MatchResult({ leg }: MatchResultProps) {
  const hasResult = leg.homeResult !== null && leg.awayResult !== null;
  const hasAnyResult = leg.homeResult !== null || leg.awayResult !== null;
  const [state, formAction, isPending] = useActionState(
    addResults.bind(null, leg.betId, leg.id, hasAnyResult),
    initialAddResultsState,
  );
  const popoverRef = useRef<HTMLDivElement>(null);
  const popoverId = `add-result-${leg.id}`;

  useEffect(() => {
    if (state.success) popoverRef.current?.hidePopover();
  }, [state.notificationId, state.success]);

  return (
    <div className={styles.match}>
      <div className={styles.teams}>
        <p className={styles.team}>{leg.homeTeam}</p>
        <p className={styles.muted}>vs</p>
        <p className={styles.team}>{leg.awayTeam}</p>
        {leg.livebet && (
          <div className={styles.live}>
            <p>·</p>
            <p>live bet</p>
          </div>
        )}
      </div>
      <div className={styles.results}>
        <Button
          variant="text"
          size="sm"
          popoverTarget={popoverId}
          className={hasResult ? styles.result_trigger : undefined}
        >
          {hasResult ? (
            <>
              <span className="font-nums">{leg.homeResult}</span>
              <span className={styles.muted}>-</span>
              <span className="font-nums">{leg.awayResult}</span>
            </>
          ) : (
            "Add result"
          )}
        </Button>
        <div
          ref={popoverRef}
          popover="auto"
          id={popoverId}
          className={styles.result_popover}
        >
          <form className={styles.result_form} action={formAction}>
            <TextInput
              label={leg.homeTeam}
              type="number"
              inputSize="xs"
              name="homeResult"
              placeholder={`${leg.homeTeam}`}
              inputError={state.errors.homeResult}
              defaultValue={
                state.values.homeResult !== ""
                  ? state.values.homeResult
                  : (leg.homeResult ?? "")
              }
              min={0}
              step={1}
            />
            <TextInput
              label={leg.awayTeam}
              type="number"
              inputSize="xs"
              name="awayResult"
              placeholder={`${leg.awayTeam}`}
              inputError={state.errors.awayResult}
              defaultValue={
                state.values.awayResult !== ""
                  ? state.values.awayResult
                  : (leg.awayResult ?? "")
              }
              min={0}
              step={1}
            />
            {state.errors.form?.[0] && (
              <Notification
                key={state.notificationId}
                message={state.errors.form[0]}
                variant="error"
                size="sm"
              />
            )}
            <Button size="sm" type="submit" disabled={isPending}>
              {isPending ? "Saving..." : "Save Result"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
