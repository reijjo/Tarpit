"use client";

import styles from "./ModifyBetModal.module.css";

import { useActionState, useEffect, useRef, useState } from "react";

import { useRouter } from "next/navigation";

import StatusDropdown from "@/components/pages/bets/status-dropdown/StatusDropdown";
import Notification from "@/components/ui/notification/Notification";
import { modifyBetForm } from "@/lib/actions/bets/modify-bet";
import {
  type ModifyBetLegValues,
  buildInitialModifyBetLegs,
  getModifyBetChanges,
  initialModifyBetState,
} from "@/lib/forms/modifybet-state";
import { BET_STATUSES, Bet, BetOptions, BetStatus } from "@/lib/types/bets";
import { FINAL_TYPE_LABELS, getOptionName } from "@/lib/utils/bet-options";

import Checkbox from "../../inputs/Checkbox";
import Datalist from "../../inputs/Datalist";
import PrefixSuffixInput from "../../inputs/PrefixSuffixInput";
import TextInput from "../../inputs/TextInput";
import ModifyBetFooter from "./ModifyBetFooter";
import ModifyBetLegItem from "./ModifyBetLegItem";

type ModifyBetModalProps = {
  bet: Bet;
  betOptions: BetOptions;
  status: BetStatus;
  onStatusChange: (status: BetStatus) => void;
  onClose: () => void;
  isBoss: boolean;
};

function formatChangeLabel(entry: string): string {
  const trimmed = entry.trim();
  if (!trimmed) return trimmed;

  const colonIndex = trimmed.indexOf(":");
  if (colonIndex !== -1) {
    const label = trimmed.slice(0, colonIndex).trim();
    const rest = trimmed.slice(colonIndex + 1).trim();
    const capLabel = label.charAt(0).toUpperCase() + label.slice(1);
    return rest ? `${capLabel}: ${rest}` : `${capLabel}:`;
  }

  const arrowMatch = trimmed.match(
    /^(stake|bookmaker|tipper|notes|category|bet type|home team|away team|date|odds|livebet|selection|pick of the day)\s+(.+?)\s*(->|→)\s*(.+)$/i,
  );
  if (arrowMatch) {
    const [, rawLabel, previousValue, arrow, nextValue] = arrowMatch;
    const capLabel =
      rawLabel.trim().charAt(0).toUpperCase() + rawLabel.trim().slice(1);
    return `${capLabel}: ${previousValue.trim()} ${arrow} ${nextValue.trim()}`;
  }

  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

export default function ModifyBetModal({
  bet,
  betOptions,
  status,
  onStatusChange,
  onClose,
  isBoss,
}: ModifyBetModalProps) {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(
    modifyBetForm,
    initialModifyBetState,
  );
  const initialBookmaker = getOptionName(
    betOptions.bookmakers,
    bet.bookmakerId,
  );
  const initialTipper = getOptionName(betOptions.tippers, bet.tipperId);
  const initialNotes = bet.notes ?? "";
  const initialLegs = buildInitialModifyBetLegs(bet, betOptions);

  const [stake, setStake] = useState(String(bet.stake));
  const [bookmaker, setBookmaker] = useState(initialBookmaker);
  const [tipper, setTipper] = useState(initialTipper);
  const [notes, setNotes] = useState(initialNotes);
  const [isPickOfDay, setIsPickOfDay] = useState(bet.isPickOfDay);
  const [legs, setLegs] = useState<ModifyBetLegValues[]>(initialLegs);

  const { betChanges, legChanges } = getModifyBetChanges({
    initialStake: bet.stake,
    initialBookmaker,
    initialTipper,
    initialNotes,
    initialIsPickOfDay: bet.isPickOfDay,
    initialLegs,
    stake,
    bookmaker,
    tipper,
    notes,
    isPickOfDay,
    legs,
  });
  const hasChanges = betChanges.length > 0 || legChanges.length > 0;
  const formError = state.errors.form?.[0] ?? state.errors.legs?.[0];

  const onCloseRef = useRef(onClose);
  const handledNotificationIdRef = useRef(0);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (
      !state.success ||
      state.notificationId === handledNotificationIdRef.current
    ) {
      return;
    }
    handledNotificationIdRef.current = state.notificationId;
    router.refresh();
    onCloseRef.current();
  }, [state.notificationId, state.success, router]);

  const handleLegChange = (updated: ModifyBetLegValues) => {
    setLegs((prev) =>
      prev.map((leg) => (leg.id === updated.id ? updated : leg)),
    );
  };

  return (
    <form className={styles.modify_modal_form} action={formAction}>
      <input type="hidden" name="betId" value={bet.id} />
      <input type="hidden" name="legs" value={JSON.stringify(legs)} />

      <div className={styles.header}>
        <div className={styles.type_legslen}>
          <span>
            <b>{FINAL_TYPE_LABELS[bet.finalType]}</b>
          </span>
          <span>
            {bet.legs.length} {bet.legs.length > 1 ? "legs" : "leg"}
          </span>
        </div>

        {isBoss && (
          <div className={styles.pickofday}>
            <input
              type="hidden"
              name="isPickOfDay"
              value={String(isPickOfDay)}
            />
            <Checkbox
              label={isPickOfDay ? "Remove from tips" : "Add to tips"}
              checked={isPickOfDay}
              onChange={(e) => setIsPickOfDay(e.target.checked)}
            />
          </div>
        )}
      </div>

      <hr />

      <div className={styles.modify_bet}>
        <PrefixSuffixInput
          inputSize="sm"
          label="stake"
          name="stake"
          type="number"
          inputMode="decimal"
          step={0.01}
          min={0.01}
          suffix={`${Number(stake) === 1 ? "unit" : "units"}`}
          value={stake}
          onChange={(e) => setStake(e.target.value)}
          inputError={state.errors.stake}
          autoComplete="off"
        />
        <StatusDropdown
          className={styles.modal_status}
          value={status}
          options={BET_STATUSES}
          onChange={onStatusChange}
        />
        <Datalist
          inputSize="sm"
          label="Bookmaker"
          name="bookmaker"
          suggestions={betOptions.bookmakers.map((b) => b.name)}
          value={bookmaker}
          onValueChange={setBookmaker}
          inputError={state.errors.bookmaker}
          autoComplete="off"
        />
        <Datalist
          inputSize="sm"
          label="Tipper"
          name="tipper"
          suggestions={betOptions.tippers.map((t) => t.name)}
          value={tipper}
          onValueChange={setTipper}
          inputError={state.errors.tipper}
          autoComplete="off"
        />
        <div className={styles.notes_field}>
          <TextInput
            inputSize="sm"
            label="Notes"
            name="notes"
            placeholder="Optional notes about the bet"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            inputError={state.errors.notes}
            autoComplete="off"
          />
        </div>
      </div>

      <hr />

      <div className={styles.bet_legs}>
        {legs.map((leg) => (
          <ModifyBetLegItem
            key={leg.id}
            leg={leg}
            categories={betOptions.categories}
            errors={state.errors.legErrors?.[leg.id]}
            onChange={handleLegChange}
          />
        ))}
      </div>

      <hr />

      {formError && (
        <Notification
          key={state.notificationId}
          message={formError}
          variant="error"
          size="sm"
        />
      )}

      <div className={styles.modal_footer}>
        {hasChanges && (
          <div className={styles.changes_summary} aria-live="polite">
            <span className={styles.changes_label}>Changes:</span>
            {betChanges.length > 0 && (
              <ul className={styles.changes_list}>
                {betChanges.map((change) => (
                  <li key={change}>{formatChangeLabel(change)}</li>
                ))}
              </ul>
            )}
            {legChanges.map((group) => (
              <div key={group.header} className={styles.leg_changes_group}>
                <span className={styles.leg_changes_header}>
                  {formatChangeLabel(group.header)}
                </span>
                <ul className={styles.changes_list}>
                  {group.items.map((item) => (
                    <li key={item}>{formatChangeLabel(item)}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        <ModifyBetFooter isPending={isPending} onClose={onClose} id={bet.id} />
      </div>
    </form>
  );
}
