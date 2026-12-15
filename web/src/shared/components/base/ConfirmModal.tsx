'use client';

import { Button } from './Button';
import { Modal } from './Modal';
import { COMMON_TEXT } from '@/shared/constants/common-text';

interface ConfirmModalProps {
  title: string;
  message: string;
  confirmLabel: string;
  isOpen: boolean;
  isBusy: boolean;
  error?: string;
  onConfirm: () => void;
  onClose: () => void;
}

/** Confirmation step for delete, cancel and other actions that cannot be taken back. */
export function ConfirmModal(props: ConfirmModalProps) {
  return (
    <Modal title={props.title} isOpen={props.isOpen} onClose={props.onClose}>
      <p className="text-sm">{props.message}</p>
      {props.error ? (
        <p role="alert" className="mt-3 text-sm text-danger">
          {props.error}
        </p>
      ) : null}
      <div className="mt-4 flex justify-end gap-2">
        <Button variant="secondary" onClick={props.onClose}>
          {COMMON_TEXT.CANCEL}
        </Button>
        <Button
          variant="danger"
          isBusy={props.isBusy}
          onClick={props.onConfirm}
        >
          {props.confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
