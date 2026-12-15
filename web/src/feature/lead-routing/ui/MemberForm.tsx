'use client';

import { useState, type FormEvent } from 'react';

import type { RoutingMember, SaveRoutingMemberInput } from '../hooks/types';
import { Button } from '@/shared/components/base/Button';
import {
  CheckboxField,
  SelectField,
  TextField,
  type SelectOption,
} from '@/shared/components/base/Field';

import { ROUTING_TEXT } from '../constants/lead-routing-text';
import {
  digitsOnly,
  fromOptionalNumber,
  joinTags,
  splitTags,
  toOptionalNumber,
} from '../utils/routing-form.utils';

interface MemberFormProps {
  member: RoutingMember | null;
  userOptions: SelectOption[];
  isSaving: boolean;
  error?: string;
  onSubmit: (input: SaveRoutingMemberInput & { userId: string }) => void;
}

export function MemberForm(props: MemberFormProps) {
  const member = props.member;
  const [userId, setUserId] = useState(member?.userId ?? '');
  const [skills, setSkills] = useState(joinTags(member?.skills ?? []));
  const [cities, setCities] = useState(joinTags(member?.cities ?? []));
  const [cap, setCap] = useState(
    fromOptionalNumber(member?.maxActiveLeads ?? null)
  );
  const [isAvailable, setIsAvailable] = useState(member?.isAvailable ?? true);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.onSubmit({
      userId,
      skills: splitTags(skills),
      cities: splitTags(cities),
      maxActiveLeads: toOptionalNumber(cap),
      isAvailable,
    });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      {member ? (
        <p className="text-sm font-bold">{member.userName}</p>
      ) : (
        <SelectField
          label={ROUTING_TEXT.MEMBER}
          options={props.userOptions}
          placeholder=""
          required
          value={userId}
          onChange={event => setUserId(event.target.value)}
        />
      )}
      <TextField
        label={ROUTING_TEXT.SKILLS}
        hint={ROUTING_TEXT.TAGS_HINT}
        value={skills}
        onChange={event => setSkills(event.target.value)}
      />
      <TextField
        label={ROUTING_TEXT.CITIES}
        hint={ROUTING_TEXT.TAGS_HINT}
        value={cities}
        onChange={event => setCities(event.target.value)}
      />
      <TextField
        label={ROUTING_TEXT.CAP}
        hint={ROUTING_TEXT.CAP_HINT}
        inputMode="numeric"
        dir="ltr"
        value={cap}
        onChange={event => setCap(digitsOnly(event.target.value))}
      />
      <CheckboxField
        label={ROUTING_TEXT.AVAILABLE}
        checked={isAvailable}
        onChange={setIsAvailable}
      />
      {props.error ? (
        <p role="alert" className="text-sm text-danger">
          {props.error}
        </p>
      ) : null}
      <div className="flex justify-end">
        <Button type="submit" isBusy={props.isSaving}>
          {ROUTING_TEXT.SAVE}
        </Button>
      </div>
    </form>
  );
}
