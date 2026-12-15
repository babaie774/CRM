'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { SelectField, TextField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Panel } from '@/shared/components/base/Panel';
import { SearchSelect } from '@/shared/components/base/SearchSelect';
import { LoadingRows } from '@/shared/components/base/StateViews';
import { useContactOptions } from '@/shared/hooks/useContactOptions';
import { formatDate } from '@/shared/utils/format';

import {
  ATTRIBUTION_TEXT as TEXT,
  TOUCH_KIND_LABELS,
} from '../constants/attribution-text';
import type { CampaignTouch, TouchKind } from '../hooks/types';
import { useContactTouches } from '../hooks/useAttribution';

const touchName = (touch: CampaignTouch): string =>
  touch.campaignName ?? touch.referrerName ?? touch.source ?? '—';

/** Every campaign, referral or source on the customer's way in (25.08). */
export function ContactTouchesPanel({ contactId }: { contactId: string }) {
  const touches = useContactTouches(contactId);
  const referrer = useContactOptions();
  const [isAdding, setAdding] = useState(false);
  const [kind, setKind] = useState<TouchKind>('source');
  const [campaignId, setCampaignId] = useState('');
  const [source, setSource] = useState('');
  const [when, setWhen] = useState('');
  const [note, setNote] = useState('');

  if (!touches.isOn) return null;

  const kinds = Object.entries(TOUCH_KIND_LABELS)
    .filter(([value]) => value !== 'campaign' || touches.campaignOptions.length)
    .map(([value, label]) => ({ value, label }));

  const add = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    touches.add.run(
      {
        contactId,
        kind,
        campaignId: kind === 'campaign' ? campaignId : undefined,
        referrerContactId:
          kind === 'referral' ? referrer.selected?.value : undefined,
        source: kind === 'source' ? source.trim() : undefined,
        touchedAt: when ? new Date(when).toISOString() : undefined,
        note: note.trim() || undefined,
      },
      () => {
        setAdding(false);
        setSource('');
        setNote('');
        setWhen('');
      }
    );
  };

  return (
    <Panel title={TEXT.PANEL}>
      {touches.isLoading ? <LoadingRows /> : null}
      <div className="flex flex-col gap-3 text-sm">
        {!touches.isLoading && touches.touches.length === 0 ? (
          <p className="text-muted">{TEXT.NONE}</p>
        ) : null}
        {touches.touches.length > 0 ? (
          <ol className="flex flex-col gap-2">
            {touches.touches.map(touch => (
              <li key={touch.id} className="flex flex-wrap items-center gap-2">
                <span className="font-bold">{touchName(touch)}</span>
                <span className="text-muted">
                  {TOUCH_KIND_LABELS[touch.kind]} ·{' '}
                  {formatDate(touch.touchedAt)}
                  {touch.leadId ? ` · ${TEXT.FROM_LEAD}` : ''}
                </span>
                {touch.note ? <span>{touch.note}</span> : null}
                <Button
                  variant="ghost"
                  isBusy={touches.remove.isBusy}
                  aria-label={`${TEXT.REMOVE} ${touchName(touch)}`}
                  onClick={() => touches.remove.run(touch.id)}
                >
                  {TEXT.REMOVE}
                </Button>
              </li>
            ))}
          </ol>
        ) : null}
        {touches.remove.error ? (
          <p role="alert" className="text-danger">
            {touches.remove.error}
          </p>
        ) : null}
        {isAdding ? (
          <form onSubmit={add} className="flex flex-col gap-3">
            <SelectField
              label={TEXT.KIND}
              value={kind}
              options={kinds}
              onChange={event => setKind(event.target.value as TouchKind)}
            />
            {kind === 'campaign' ? (
              <SelectField
                label={TEXT.CAMPAIGN}
                required
                placeholder={TEXT.CHOOSE}
                value={campaignId}
                options={touches.campaignOptions}
                onChange={event => setCampaignId(event.target.value)}
              />
            ) : null}
            {kind === 'referral' ? (
              <SearchSelect
                label={TEXT.REFERRER}
                options={referrer.options}
                selected={referrer.selected}
                emptyText={TEXT.NO_CONTACT}
                onSearch={referrer.setSearch}
                onSelect={referrer.setSelected}
              />
            ) : null}
            {kind === 'source' ? (
              <TextField
                label={TEXT.SOURCE}
                required
                maxLength={TEXT.SOURCE_MAX}
                value={source}
                onChange={event => setSource(event.target.value)}
              />
            ) : null}
            <TextField
              label={TEXT.WHEN}
              type="date"
              value={when}
              onChange={event => setWhen(event.target.value)}
            />
            <TextField
              label={TEXT.NOTE}
              maxLength={TEXT.NOTE_MAX}
              value={note}
              onChange={event => setNote(event.target.value)}
            />
            <FormFooter
              label={TEXT.SAVE}
              isSaving={touches.add.isBusy}
              error={touches.add.error}
            />
            <div>
              <Button variant="secondary" onClick={() => setAdding(false)}>
                {TEXT.CANCEL}
              </Button>
            </div>
          </form>
        ) : (
          <div>
            <Button variant="secondary" onClick={() => setAdding(true)}>
              {TEXT.ADD}
            </Button>
          </div>
        )}
      </div>
    </Panel>
  );
}
