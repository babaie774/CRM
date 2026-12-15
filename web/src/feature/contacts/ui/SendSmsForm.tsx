'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { SelectField, TextField } from '@/shared/components/base/Field';

import { CONTACTS_TEXT } from '../constants/contacts-text';
import { useSendSms, type SmsTarget } from '../hooks/useSendSms';

export function SendSmsForm({ target }: { target: SmsTarget }) {
  const sms = useSendSms(target);
  const [text, setText] = useState('');
  const [variables, setVariables] = useState<Record<string, string>>({});

  const submit = (event: FormEvent) => {
    event.preventDefault();
    sms.send(text, variables);
  };

  if (sms.resultText) {
    return (
      <div className="flex flex-col gap-3">
        <p role="status" className="text-sm font-bold">
          {sms.resultText}
        </p>
        {sms.resultBody ? (
          <p className="rounded-md bg-page p-3 text-sm">{sms.resultBody}</p>
        ) : null}
        <div className="flex justify-end">
          <Button variant="secondary" onClick={sms.reset}>
            {CONTACTS_TEXT.SMS_AGAIN}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <SelectField
        label={CONTACTS_TEXT.SMS_TEMPLATE}
        options={[
          { value: '', label: CONTACTS_TEXT.SMS_FREE_TEXT },
          ...sms.templateOptions,
        ]}
        value={sms.templateId}
        onChange={event => sms.setTemplateId(event.target.value)}
      />
      {sms.templateBody !== null ? (
        <p className="rounded-md bg-page p-3 text-sm">{sms.templateBody}</p>
      ) : (
        <TextField
          label={CONTACTS_TEXT.SMS_TEXT}
          value={text}
          onChange={event => setText(event.target.value)}
          required
        />
      )}
      {sms.extraPlaceholders.map(name => (
        <TextField
          key={name}
          label={`{{${name}}}`}
          dir="auto"
          value={variables[name] ?? ''}
          onChange={event =>
            setVariables(current => ({
              ...current,
              [name]: event.target.value,
            }))
          }
          required
        />
      ))}
      {sms.error ? (
        <p role="alert" className="text-sm text-danger">
          {sms.error}
        </p>
      ) : null}
      <div className="flex justify-end">
        <Button type="submit" isBusy={sms.isSending}>
          {CONTACTS_TEXT.SMS_SEND}
        </Button>
      </div>
    </form>
  );
}
