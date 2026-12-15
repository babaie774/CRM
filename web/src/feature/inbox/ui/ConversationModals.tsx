'use client';

import { useState, type FormEvent } from 'react';

import { SelectField, TextAreaField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Modal } from '@/shared/components/base/Modal';
import { SearchSelect } from '@/shared/components/base/SearchSelect';
import { useContactOptions } from '@/shared/hooks/useContactOptions';
import { useUserOptions } from '@/shared/hooks/useUserOptions';

import { INBOX_TEXT as TEXT } from '../constants/inbox-text';
import type { useConversation } from '../hooks/useInbox';

type Action = ReturnType<typeof useConversation>['action'];

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
  action: Action;
}

export function TransferModal({ isOpen, onClose, id, action }: ModalProps) {
  const users = useUserOptions();
  const [userId, setUserId] = useState('');
  const [note, setNote] = useState('');

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    action.run(
      { id, action: 'transfer', userId, note: note || undefined },
      () => {
        setNote('');
        onClose();
      }
    );
  };

  return (
    <Modal title={TEXT.TRANSFER} isOpen={isOpen} onClose={onClose}>
      <form onSubmit={submit} className="flex flex-col gap-3">
        <SelectField
          label={TEXT.TRANSFER_TO}
          options={users}
          placeholder={TEXT.CHOOSE}
          required
          value={userId}
          onChange={event => setUserId(event.target.value)}
        />
        <TextAreaField
          label={TEXT.TRANSFER_NOTE}
          rows={2}
          value={note}
          onChange={event => setNote(event.target.value)}
        />
        <FormFooter
          label={TEXT.TRANSFER}
          isSaving={action.isBusy}
          error={action.error}
        />
      </form>
    </Modal>
  );
}

export function LinkContactModal({ isOpen, onClose, id, action }: ModalProps) {
  const contacts = useContactOptions();

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!contacts.selected) return;
    action.run(
      { id, action: 'link', contactId: contacts.selected.value },
      onClose
    );
  };

  return (
    <Modal title={TEXT.LINK} isOpen={isOpen} onClose={onClose}>
      <form onSubmit={submit} className="flex flex-col gap-3">
        <SearchSelect
          label={TEXT.PICK_CONTACT}
          options={contacts.options}
          selected={contacts.selected}
          emptyText={TEXT.NO_CONTACTS}
          onSearch={contacts.setSearch}
          onSelect={contacts.setSelected}
        />
        <FormFooter
          label={TEXT.SAVE}
          isSaving={action.isBusy}
          error={action.error}
        />
      </form>
    </Modal>
  );
}
