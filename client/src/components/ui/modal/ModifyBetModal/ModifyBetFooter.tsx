import styles from "./ModifyBetFooter.module.css";

import { useState } from "react";

import { useRouter } from "next/navigation";

import { X } from "lucide-react";

import Notification from "@/components/ui/notification/Notification";
import { removeBet } from "@/lib/actions/bets/bets";

import Button from "../../button/Button";

type ModifyBetFooterProps = {
  isPending: boolean;
  onClose: () => void;
  id: number;
};

export default function ModifyBetFooter({
  isPending,
  onClose,
  id,
}: ModifyBetFooterProps) {
  const router = useRouter();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    setDeleteError("");

    try {
      const result = await removeBet(id);

      if (!result.success) {
        setDeleteError(result.message ?? result.error);
        return;
      }

      router.refresh();
      onClose();
    } catch {
      setDeleteError("Could not delete the bet. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  const isBusy = isPending || isDeleting;

  return (
    <div className={styles.footer_bar}>
      <div className={styles.delete_zone}>
        {deleteError && (
          <Notification message={deleteError} variant="error" size="sm" />
        )}
        {!confirmDelete ? (
          <Button
            type="button"
            variant="danger"
            size="sm"
            disabled={isBusy}
            onClick={() => {
              setDeleteError("");
              setConfirmDelete(true);
            }}
          >
            Delete Bet
          </Button>
        ) : (
          <div className={styles.split_delete}>
            <Button
              type="button"
              variant="danger"
              size="sm"
              disabled={isBusy}
              onClick={() => setConfirmDelete(false)}
              aria-label="Cancel delete"
              className={styles.split_cancel}
            >
              <X size={16} aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              disabled={isBusy}
              className={styles.split_confirm}
              onClick={handleConfirmDelete}
            >
              {isDeleting ? "Deleting..." : "Delete this bet?"}
            </Button>
          </div>
        )}
      </div>

      <div className={styles.modal_actions}>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onClose}
          disabled={isBusy}
        >
          Cancel
        </Button>
        <Button type="submit" size="sm" disabled={isBusy}>
          {isPending ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </div>
  );
}
