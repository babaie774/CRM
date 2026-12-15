'use client';

import Image from 'next/image';
import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import {
  CheckboxField,
  SelectField,
  TextAreaField,
  TextField,
} from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import type { MutationState } from '@/shared/hooks/mutation-state';

import {
  DOC_KIND_LABELS,
  DOC_KINDS,
  DOC_TEMPLATE_TEXT as TEXT,
  LOGO_MAX_BYTES,
} from '../constants/doc-templates-text';
import { useDocFields } from '../hooks/useDocTemplates';
import type {
  DocTemplate,
  DocTemplateKind,
  SaveDocTemplateInput,
} from '../hooks/types';

/** A logo is an inline data URL; the box only reserves its space. */
const LOGO_WIDTH = 160;
const LOGO_HEIGHT = 64;
const BODY_ROWS = 12;

/** Name, kind, logo and text of one template, with a field picker. */
export function DocTemplateEditor({
  template,
  save,
  onDone,
}: {
  template: DocTemplate | null;
  save: MutationState<{ id?: string; body: SaveDocTemplateInput }>;
  onDone: () => void;
}) {
  const [name, setName] = useState(template?.name ?? '');
  const [kind, setKind] = useState<DocTemplateKind>(
    template?.kind ?? 'invoice'
  );
  const [body, setBody] = useState(template?.body ?? '');
  const [logo, setLogo] = useState<string | null>(template?.logoData ?? null);
  const [logoError, setLogoError] = useState<string>();
  const [isDefault, setDefault] = useState(template?.isDefault ?? false);
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const fields = useDocFields(kind);

  const insert = (key: string) => {
    const token = `{{${key}}}`;
    const area = bodyRef.current;
    const start = area?.selectionStart ?? body.length;
    const end = area?.selectionEnd ?? body.length;
    setBody(body.slice(0, start) + token + body.slice(end));
    requestAnimationFrame(() => {
      area?.focus();
      area?.setSelectionRange(start + token.length, start + token.length);
    });
  };

  const pickLogo = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.size > LOGO_MAX_BYTES) {
      setLogoError(TEXT.LOGO_TOO_BIG);
      return;
    }
    setLogoError(undefined);
    const reader = new FileReader();
    reader.onload = () => setLogo(String(reader.result));
    reader.readAsDataURL(file);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    save.run(
      {
        id: template?.id,
        body: { name: name.trim(), kind, body, logoData: logo, isDefault },
      },
      onDone
    );
  };

  return (
    <form
      onSubmit={submit}
      aria-label={template ? TEXT.EDIT : TEXT.NEW}
      className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-4"
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <TextField
          label={TEXT.NAME}
          required
          value={name}
          onChange={event => setName(event.target.value)}
        />
        <SelectField
          label={TEXT.KIND}
          value={kind}
          onChange={event => setKind(event.target.value as DocTemplateKind)}
          options={DOC_KINDS.map(value => ({
            value,
            label: DOC_KIND_LABELS[value],
          }))}
        />
      </div>
      <CheckboxField
        label={TEXT.DEFAULT}
        checked={isDefault}
        onChange={setDefault}
      />
      <div className="flex flex-col gap-1">
        <label htmlFor="doc-logo" className="text-sm font-bold">
          {TEXT.LOGO}
        </label>
        <input
          id="doc-logo"
          type="file"
          accept="image/png,image/jpeg,image/webp,image/svg+xml"
          aria-describedby="doc-logo-hint"
          onChange={pickLogo}
          className="text-sm"
        />
        <p id="doc-logo-hint" className="text-sm text-muted">
          {TEXT.LOGO_HINT}
        </p>
        {logoError ? (
          <p role="alert" className="text-sm text-danger">
            {logoError}
          </p>
        ) : null}
        {logo ? (
          <div className="flex items-center gap-2">
            <Image
              src={logo}
              alt={TEXT.LOGO_ALT}
              width={LOGO_WIDTH}
              height={LOGO_HEIGHT}
              unoptimized
              className="h-12 w-auto"
            />
            <Button variant="ghost" onClick={() => setLogo(null)}>
              {TEXT.REMOVE_LOGO}
            </Button>
          </div>
        ) : null}
      </div>
      <fieldset className="flex flex-col gap-1">
        <legend className="text-sm font-bold">{TEXT.FIELDS}</legend>
        <p className="text-sm text-muted">{TEXT.BODY_HINT}</p>
        <div className="flex flex-wrap gap-1">
          {fields.map(field => (
            <Button
              key={field.key}
              variant="secondary"
              onClick={() => insert(field.key)}
            >
              {field.label}
            </Button>
          ))}
        </div>
      </fieldset>
      <TextAreaField
        ref={bodyRef}
        label={TEXT.BODY}
        required
        dir="auto"
        rows={BODY_ROWS}
        value={body}
        onChange={event => setBody(event.target.value)}
      />
      <div className="flex flex-wrap items-start gap-2">
        <FormFooter
          label={TEXT.SAVE}
          isSaving={save.isBusy}
          error={save.error}
        />
        <Button variant="ghost" onClick={onDone}>
          {TEXT.CANCEL}
        </Button>
      </div>
    </form>
  );
}
