'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { TextField } from '@/shared/components/base/Field';
import { Panel } from '@/shared/components/base/Panel';
import { SearchSelect } from '@/shared/components/base/SearchSelect';
import { useContactOptions } from '@/shared/hooks/useContactOptions';
import { formatTomans, tomansToRials } from '@/shared/utils/format';

import {
  COMMON_TEXT,
  DISCOUNT_TEXT as TEXT,
} from '../constants/sales-growth-text';
import { useDiscountCheck } from '../hooks/useDiscountCodes';

/** Try a code for a customer and an amount, then record its use. */
export function DiscountCheckPanel() {
  const contact = useContactOptions();
  const check = useDiscountCheck();
  const [code, setCode] = useState('');
  const [amount, setAmount] = useState('');
  const input = () => ({
    code: code.trim().toUpperCase(),
    contactId: contact.selected?.value ?? '',
    amount: tomansToRials(Number(amount.replace(/\D/g, '')) || 0),
  });
  const submit = (event: FormEvent) => {
    event.preventDefault();
    check.check(input());
  };

  return (
    <Panel title={TEXT.CHECK}>
      <form onSubmit={submit} className="flex flex-col gap-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <SearchSelect
            label={COMMON_TEXT.CONTACT}
            options={contact.options}
            selected={contact.selected}
            emptyText={COMMON_TEXT.NO_CONTACT}
            onSearch={contact.setSearch}
            onSelect={contact.setSelected}
          />
          <TextField
            label={TEXT.CODE}
            dir="ltr"
            required
            value={code}
            onChange={event => setCode(event.target.value.toUpperCase())}
          />
          <TextField
            label={TEXT.AMOUNT}
            inputMode="numeric"
            dir="ltr"
            required
            value={amount}
            onChange={event => setAmount(event.target.value)}
          />
        </div>
        {check.error ? (
          <p role="alert" className="text-sm text-danger">
            {check.error}
          </p>
        ) : null}
        {check.result ? (
          <p role="status" className="text-sm font-bold">
            {TEXT.CHECK_RESULT(
              formatTomans(check.result.discount),
              formatTomans(check.result.payable)
            )}
            {check.isRedeemed ? ` · ${TEXT.REDEEMED}` : ''}
          </p>
        ) : null}
        <div className="flex justify-end gap-2">
          {check.result && !check.isRedeemed ? (
            <Button
              variant="secondary"
              isBusy={check.isRedeeming}
              onClick={() => check.redeem(input())}
            >
              {TEXT.REDEEM}
            </Button>
          ) : null}
          <Button
            type="submit"
            isBusy={check.isChecking}
            disabled={!contact.selected}
          >
            {TEXT.RUN_CHECK}
          </Button>
        </div>
      </form>
    </Panel>
  );
}
