import { useEffect, useRef } from 'react';

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  isBusy = false,
  onConfirm,
  onCancel,
}) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  function handleClose(e) {
    const dialog = e.currentTarget;
    const returnValue = dialog.returnValue;
    dialog.returnValue = '';
    if (returnValue === 'confirm') {
      onConfirm();
    } else {
      onCancel();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="confirm-dialog"
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-body"
      onClose={handleClose}
      onCancel={(e) => {
        if (isBusy) e.preventDefault();
      }}
    >
      <h1 id="confirm-dialog-title" className="confirm-dialog-title">
        {title}
      </h1>
      <p id="confirm-dialog-body" className="confirm-dialog-body">
        {message}
      </p>
      <form method="dialog" className="confirm-dialog-actions">
        <button type="submit" value="cancel" className="btn btn--secondary" autoFocus disabled={isBusy}>
          {cancelLabel}
        </button>
        <button
          type="button"
          className="btn btn--danger"
          disabled={isBusy}
          onClick={onConfirm}
        >
          {isBusy ? 'Deleting…' : confirmLabel}
        </button>
      </form>
    </dialog>
  );
}
