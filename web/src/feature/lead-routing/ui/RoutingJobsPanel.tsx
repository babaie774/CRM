'use client';

import { useState, type FormEvent } from 'react';

import type { RoutingSettings } from '../hooks/types';
import { Button } from '@/shared/components/base/Button';
import { TextField } from '@/shared/components/base/Field';
import { Panel } from '@/shared/components/base/Panel';

import { ROUTING_TEXT } from '../constants/lead-routing-text';
import {
  digitsOnly,
  fromOptionalNumber,
  toOptionalNumber,
} from '../utils/routing-form.utils';

interface RoutingJobsPanelProps {
  settings: RoutingSettings;
  isSaving: boolean;
  error?: string;
  onSave: (input: RoutingSettings) => void;
}

/** Reclaim of unanswered leads (03.09) and reactivation of lost ones (04.06). */
export function RoutingJobsPanel(props: RoutingJobsPanelProps) {
  const [reclaim, setReclaim] = useState(
    fromOptionalNumber(props.settings.reclaimAfterHours)
  );
  const [reactivate, setReactivate] = useState(
    fromOptionalNumber(props.settings.reactivateAfterDays)
  );

  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.onSave({
      reclaimAfterHours: toOptionalNumber(reclaim),
      reactivateAfterDays: toOptionalNumber(reactivate),
    });
  };

  return (
    <Panel title={ROUTING_TEXT.JOBS}>
      <form onSubmit={submit} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <TextField
          label={ROUTING_TEXT.RECLAIM}
          inputMode="numeric"
          dir="ltr"
          hint={ROUTING_TEXT.RECLAIM_HINT}
          value={reclaim}
          onChange={event => setReclaim(digitsOnly(event.target.value))}
        />
        <TextField
          label={ROUTING_TEXT.REACTIVATE}
          inputMode="numeric"
          dir="ltr"
          hint={ROUTING_TEXT.REACTIVATE_HINT}
          value={reactivate}
          onChange={event => setReactivate(digitsOnly(event.target.value))}
        />
        {props.error ? (
          <p role="alert" className="text-sm text-danger sm:col-span-2">
            {props.error}
          </p>
        ) : null}
        <div className="flex justify-end sm:col-span-2">
          <Button type="submit" isBusy={props.isSaving}>
            {ROUTING_TEXT.SAVE}
          </Button>
        </div>
      </form>
    </Panel>
  );
}
