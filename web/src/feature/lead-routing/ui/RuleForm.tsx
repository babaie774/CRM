'use client';

import { useState, type FormEvent } from 'react';

import type { RoutingRule, SaveRoutingRuleInput } from '../hooks/types';
import { Button } from '@/shared/components/base/Button';
import {
  CheckboxField,
  SelectField,
  TextField,
  type SelectOption,
} from '@/shared/components/base/Field';

import { ROUTING_TEXT, STRATEGY_LABELS } from '../constants/lead-routing-text';
import { digitsOnly, joinTags, splitTags } from '../utils/routing-form.utils';

import { CheckboxGroup } from './CheckboxGroup';

interface RuleFormProps {
  rule: RoutingRule | null;
  memberOptions: SelectOption[];
  campaignOptions: SelectOption[];
  isSaving: boolean;
  error?: string;
  onSubmit: (input: SaveRoutingRuleInput & { id?: string }) => void;
}

const STRATEGY_OPTIONS = Object.entries(STRATEGY_LABELS).map(
  ([value, label]) => ({ value, label })
);

const EMPTY_RULE: SaveRoutingRuleInput = {
  name: '',
  priority: 0,
  sources: [],
  campaignIds: [],
  cities: [],
  strategy: 'round_robin',
  memberUserIds: [],
  isSkillMatched: false,
  isCityMatched: false,
  isActive: true,
};

export function RuleForm(props: RuleFormProps) {
  const [rule, setRule] = useState<SaveRoutingRuleInput>(
    props.rule ?? EMPTY_RULE
  );
  const [priority, setPriority] = useState(String(rule.priority));
  const [sources, setSources] = useState(joinTags(rule.sources));
  const [cities, setCities] = useState(joinTags(rule.cities));
  const [isMissingMembers, setIsMissingMembers] = useState(false);
  const set = (changes: Partial<SaveRoutingRuleInput>) =>
    setRule(current => ({ ...current, ...changes }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (rule.memberUserIds.length === 0) {
      setIsMissingMembers(true);
      return;
    }
    setIsMissingMembers(false);
    props.onSubmit({
      ...rule,
      id: props.rule?.id,
      name: rule.name.trim(),
      priority: Number(priority || 0),
      sources: splitTags(sources),
      cities: splitTags(cities),
    });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <TextField
          label={ROUTING_TEXT.RULE_NAME}
          required
          value={rule.name}
          onChange={event => set({ name: event.target.value })}
        />
        <TextField
          label={ROUTING_TEXT.PRIORITY}
          hint={ROUTING_TEXT.PRIORITY_HINT}
          inputMode="numeric"
          dir="ltr"
          value={priority}
          onChange={event => setPriority(digitsOnly(event.target.value))}
        />
        <TextField
          label={ROUTING_TEXT.SOURCES}
          hint={ROUTING_TEXT.TAGS_HINT}
          value={sources}
          onChange={event => setSources(event.target.value)}
        />
        <TextField
          label={ROUTING_TEXT.CITIES}
          hint={ROUTING_TEXT.TAGS_HINT}
          value={cities}
          onChange={event => setCities(event.target.value)}
        />
        <SelectField
          label={ROUTING_TEXT.STRATEGY}
          options={STRATEGY_OPTIONS}
          value={rule.strategy}
          onChange={event =>
            set({
              strategy: event.target.value as SaveRoutingRuleInput['strategy'],
            })
          }
        />
      </div>
      {props.campaignOptions.length > 0 ? (
        <CheckboxGroup
          label={ROUTING_TEXT.CAMPAIGNS}
          hint={ROUTING_TEXT.NONE_MEANS_ALL}
          options={props.campaignOptions}
          selected={rule.campaignIds}
          onChange={campaignIds => set({ campaignIds })}
        />
      ) : null}
      <CheckboxGroup
        label={ROUTING_TEXT.RULE_MEMBERS}
        hint={ROUTING_TEXT.RULE_MEMBERS_HINT}
        options={props.memberOptions}
        selected={rule.memberUserIds}
        onChange={memberUserIds => set({ memberUserIds })}
      />
      <CheckboxField
        label={ROUTING_TEXT.SKILL_MATCH}
        checked={rule.isSkillMatched}
        onChange={isSkillMatched => set({ isSkillMatched })}
      />
      <CheckboxField
        label={ROUTING_TEXT.CITY_MATCH}
        checked={rule.isCityMatched}
        onChange={isCityMatched => set({ isCityMatched })}
      />
      <CheckboxField
        label={ROUTING_TEXT.ACTIVE}
        checked={rule.isActive}
        onChange={isActive => set({ isActive })}
      />
      {isMissingMembers ? (
        <p role="alert" className="text-sm text-danger">
          {ROUTING_TEXT.MEMBERS_REQUIRED}
        </p>
      ) : null}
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
