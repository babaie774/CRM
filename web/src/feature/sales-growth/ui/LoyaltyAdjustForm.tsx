'use client';

import { useState, type FormEvent } from 'react';

import { TextField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';

import { LOYALTY_TEXT as TEXT } from '../constants/sales-growth-text';

interface LoyaltyAdjustFormProps {
  isSaving: boolean;
  error?: string;
  onSubmit: (points: number, note: string, onDone: () => void) => void;
}

/** Adds or takes away points by hand, with a reason. */
export function LoyaltyAdjustForm(props: LoyaltyAdjustFormProps) {
  const [points, setPoints] = useState('');
  const [note, setNote] = useState('');
  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.onSubmit(Number(points) || 0, note.trim(), () => {
      setPoints('');
      setNote('');
    });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <TextField
          label={TEXT.ADJUST_POINTS}
          inputMode="numeric"
          dir="ltr"
          required
          value={points}
          onChange={event =>
            setPoints(event.target.value.replace(/[^\d-]/g, ''))
          }
        />
        <TextField
          label={TEXT.NOTE}
          required
          value={note}
          onChange={event => setNote(event.target.value)}
        />
      </div>
      <FormFooter
        label={TEXT.SAVE_ADJUST}
        isSaving={props.isSaving}
        error={props.error}
      />
    </form>
  );
}
