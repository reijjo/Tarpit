import styles from "./Modal.module.css";

import { ReactNode, RefObject } from "react";

import { X } from "lucide-react";

type ModalProps = {
  ref: RefObject<HTMLDialogElement | null>;
  title: string;
  children: ReactNode;
};
export default function Modal({ ref, title, children }: ModalProps) {
  return (
    <dialog ref={ref} className={styles.modal} closedby="any">
      <div className={styles.modal_header}>
        <h2 className="h3-style">{title}</h2>
        <button
          className={styles.modal_close}
          type="button"
          onClick={() => ref.current?.close()}
          aria-label="Close"
        >
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
