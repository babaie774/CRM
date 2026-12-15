'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { SelectField, TextField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Panel } from '@/shared/components/base/Panel';
import { LoadingRows } from '@/shared/components/base/StateViews';
import { formatDate } from '@/shared/utils/format';

import { UPSELL_PATHS, UPSELL_TEXT as TEXT } from '../constants/upsell-text';
import { useContactUpsell } from '../hooks/useUpsell';

const linkClass =
  'text-accent-strong underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-accent';

/** Open follow-up offers of one customer, with a quick add form. */
export function ContactUpsellPanel({ contactId }: { contactId: string }) {
  const upsell = useContactUpsell(contactId);
  const [isAdding, setAdding] = useState(false);
  const [product, setProduct] = useState('');
  const [need, setNeed] = useState('');

  if (!upsell.isOn) return null;

  const add = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    upsell.create.run(
      { contactId, offerProductId: product, need: need.trim() || undefined },
      () => {
        setAdding(false);
        setProduct('');
        setNeed('');
      }
    );
  };

  return (
    <Panel title={TEXT.PANEL}>
      {upsell.isLoading ? <LoadingRows /> : null}
      <div className="flex flex-col gap-3 text-sm">
        {!upsell.isLoading && upsell.offers.length === 0 ? (
          <p className="text-muted">{TEXT.NONE_OPEN}</p>
        ) : null}
        {upsell.offers.length > 0 ? (
          <ul className="flex flex-col gap-1">
            {upsell.offers.map(offer => (
              <li key={offer.id}>
                {offer.offerProductName ?? TEXT.OFFER}
                <span className="text-muted">
                  {' · '}
                  {TEXT.DUE}: {formatDate(offer.dueAt)}
                </span>
              </li>
            ))}
          </ul>
        ) : null}
        <Link href={UPSELL_PATHS.offers} className={linkClass}>
          {TEXT.ALL_OFFERS}
        </Link>
        {isAdding ? (
          <form onSubmit={add} className="flex flex-col gap-3">
            <SelectField
              label={TEXT.PRODUCT}
              required
              placeholder={TEXT.CHOOSE}
              options={upsell.productOptions}
              value={product}
              onChange={event => setProduct(event.target.value)}
            />
            <TextField
              label={TEXT.NEED}
              value={need}
              onChange={event => setNeed(event.target.value)}
            />
            <FormFooter
              label={TEXT.ADD}
              isSaving={upsell.create.isBusy}
              error={upsell.create.error}
            />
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
