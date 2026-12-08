import styles from "./AddLegButtons.module.css";

import { ArrowRight, Plus } from "lucide-react";

import Button from "@/components/ui/button/Button";

type AddLegButtonsProps = {
  editLegId: string | null;
  onCancelEdit: () => void;
  isPending: boolean;
  hasLegs: boolean;
};

export default function AddLegButtons({
  editLegId,
  onCancelEdit,
  isPending,
  hasLegs,
}: AddLegButtonsProps) {
  return (
    <>
      {editLegId ? (
        <div className={styles.btn_group}>
          <Button type="button" variant="outline" onClick={onCancelEdit}>
            Cancel
          </Button>

          <Button type="submit" name="intent" value="edit-leg">
            Save changes
          </Button>
        </div>
      ) : (
        <div className={styles.btn_group}>
          <Button
            type="submit"
            variant="outline"
            value="add-leg"
            name="intent"
            disabled={isPending}
          >
            <Plus size={14} />
            <span>Add another leg</span>
          </Button>
          <Button
            type="submit"
            value="continue"
            name="intent"
            disabled={isPending}
            formNoValidate={hasLegs}
          >
            <span>{isPending ? "Loading..." : "Continue"}</span>
            <ArrowRight size={14} />
          </Button>
        </div>
      )}
    </>
  );
}
