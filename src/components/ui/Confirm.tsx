// "Are you sure?" for steps that cannot be undone, such as deleting a listing.
import { useCallback } from "react";
import { Button } from "./Button";
import { Dialog } from "./Dialog";
import styles from "./Confirm.module.css";

interface Props {
  title: string;
  text?: string;
  confirmLabel: string;
  cancelLabel: string;
  closeLabel: string;
  busy?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function Confirm({ title, text, confirmLabel, cancelLabel, closeLabel, busy, onConfirm, onClose }: Props) {
  const close = useCallback(() => {
    if (!busy) onClose();
  }, [busy, onClose]);
  return (
    <Dialog
      title={title}
      onClose={close}
      closeLabel={closeLabel}
      footer={
        <div className={styles.actions}>
          <Button onClick={close} disabled={busy}>
            {cancelLabel}
          </Button>
          <Button variant="danger" onClick={onConfirm} disabled={busy}>
            {confirmLabel}
          </Button>
        </div>
      }
    >
      {text && <p className={styles.text}>{text}</p>}
    </Dialog>
  );
}
