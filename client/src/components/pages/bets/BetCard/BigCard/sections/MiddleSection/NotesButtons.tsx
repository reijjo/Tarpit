import styles from "./NotesButtons.module.css";

import { useCallback, useRef, useState } from "react";

import Button from "@/components/ui/button/Button";
import Modal from "@/components/ui/modal/Modal";
import ModifyBetModal from "@/components/ui/modal/ModifyBetModal/ModifyBetModal";
import { Bet, BetOptions, BetStatus } from "@/lib/types/bets";

type NotesButtonsProps = {
  notes: string | null;
  bet: Bet;
  betOptions: BetOptions;
  status: BetStatus;
  onStatusChange: (status: BetStatus) => void;
  isBoss: boolean;
};

export default function NotesButtons({
  notes,
  bet,
  betOptions,
  status,
  onStatusChange,
  isBoss,
}: NotesButtonsProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [modalKey, setModalKey] = useState(0);
  const handleClose = useCallback(() => {
    dialogRef.current?.close();
  }, []);

  return (
    <div className={styles.notes_buttons}>
      {notes && (
        <div className={styles.notes}>
          <p>Notes</p>
          <p>{notes}</p>
        </div>
      )}
      <div className={styles.btn_group}>
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            setModalKey((prev) => prev + 1);
            dialogRef.current?.showModal();
          }}
        >
          Modify Bet
        </Button>
      </div>

      <Modal ref={dialogRef} title="Modify Bet">
        <ModifyBetModal
          key={modalKey}
          bet={bet}
          betOptions={betOptions}
          status={status}
          onStatusChange={onStatusChange}
          onClose={handleClose}
          isBoss={isBoss}
        />
      </Modal>
    </div>
  );
}
