'use client';

import { COMMON_TEXT } from '@/shared/constants/common-text';
import { useState } from 'react';

import { Chip } from '@/shared/components/base/Chip';
import { EditableList } from '@/shared/components/base/EditableList';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';
import { formatNumber } from '@/shared/utils/format';

import {
  ROUTING_TEXT,
  SCORE_FIELD_LABELS,
  SCORE_OPERATOR_LABELS,
  STRATEGY_LABELS,
} from '../constants/lead-routing-text';
import { useLeadRouting } from '../hooks/useLeadRouting';
import { joinTags } from '../utils/routing-form.utils';
import { valueLabel } from '../utils/score-rule.utils';

import { MemberForm } from './MemberForm';
import { RoutingJobsPanel } from './RoutingJobsPanel';
import { RuleForm } from './RuleForm';
import { ScoreRuleForm } from './ScoreRuleForm';

type Editing = { kind: 'member' | 'rule' | 'score'; id: string | null } | null;

const activeChip = (isActive: boolean) => (
  <Chip
    label={isActive ? ROUTING_TEXT.ACTIVE : ROUTING_TEXT.INACTIVE}
    tone={isActive ? 'good' : 'neutral'}
  />
);

const tagsOrAll = (tags: string[]) =>
  tags.length ? joinTags(tags) : ROUTING_TEXT.ANY;

export function LeadRoutingPage() {
  const page = useLeadRouting();
  const [editing, setEditing] = useState<Editing>(null);
  const close = () => setEditing(null);
  const { members, rules, scores } = page;

  if (page.isLoading) return <LoadingRows />;
  if (page.hasError || !page.settings.data)
    return <ErrorNote text={ROUTING_TEXT.LOAD_ERROR} />;

  const memberIds = new Set(members.items.map(member => member.userId));
  const memberOptions = members.items.map(member => ({
    value: member.userId,
    label: member.userName ?? ROUTING_TEXT.NONE,
  }));
  const find = <T extends { id: string }>(items: T[]) =>
    items.find(item => item.id === editing?.id) ?? null;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={ROUTING_TEXT.TITLE} />
      <p className="text-sm text-muted">{ROUTING_TEXT.HINT}</p>
      <RoutingJobsPanel
        settings={page.settings.data}
        isSaving={page.settings.isSaving}
        error={page.settings.saveError}
        onSave={page.settings.save}
      />
      <EditableList
        title={ROUTING_TEXT.MEMBERS}
        emptyText={ROUTING_TEXT.MEMBERS_EMPTY}
        rows={members.items.map(member => {
          const name = member.userName ?? ROUTING_TEXT.NONE;
          const open = formatNumber(member.openLeads);
          return {
            id: member.userId,
            title: name,
            badges: member.isAvailable ? null : (
              <Chip label={ROUTING_TEXT.UNAVAILABLE} tone="warn" />
            ),
            details: [
              member.maxActiveLeads === null
                ? ROUTING_TEXT.OPEN_LEADS_NO_CAP(open)
                : ROUTING_TEXT.OPEN_LEADS(
                    open,
                    formatNumber(member.maxActiveLeads)
                  ),
              `${ROUTING_TEXT.SKILLS}: ${tagsOrAll(member.skills)}`,
              `${ROUTING_TEXT.CITIES}: ${tagsOrAll(member.cities)}`,
            ].join(COMMON_TEXT.LIST_SEPARATOR),
            deleteMessage: ROUTING_TEXT.REMOVE_MEMBER(name),
          };
        })}
        isDeleting={members.isDeleting}
        deleteError={members.deleteError}
        onAdd={() => setEditing({ kind: 'member', id: null })}
        onEdit={id => setEditing({ kind: 'member', id })}
        onDelete={members.remove}
      />
      <EditableList
        title={ROUTING_TEXT.RULES}
        emptyText={ROUTING_TEXT.RULES_EMPTY}
        rows={rules.items.map(rule => ({
          id: rule.id,
          title: rule.name,
          badges: activeChip(rule.isActive),
          details: ROUTING_TEXT.RULE_LINE(
            formatNumber(rule.priority),
            STRATEGY_LABELS[rule.strategy],
            formatNumber(rule.memberUserIds.length)
          ),
          deleteMessage: ROUTING_TEXT.DELETE_RULE(rule.name),
        }))}
        isDeleting={rules.isDeleting}
        deleteError={rules.deleteError}
        onAdd={() => setEditing({ kind: 'rule', id: null })}
        onEdit={id => setEditing({ kind: 'rule', id })}
        onDelete={rules.remove}
      />
      <EditableList
        title={ROUTING_TEXT.SCORES}
        hint={ROUTING_TEXT.SCORES_HINT}
        emptyText={ROUTING_TEXT.SCORES_EMPTY}
        rows={scores.items.map(rule => ({
          id: rule.id,
          title: ROUTING_TEXT.SCORE_LINE(
            SCORE_FIELD_LABELS[rule.field],
            SCORE_OPERATOR_LABELS[rule.operator],
            valueLabel(rule.field, rule.value, page.campaignOptions)
          ),
          badges: activeChip(rule.isActive),
          details: ROUTING_TEXT.POINTS_VALUE(formatNumber(rule.points)),
          deleteMessage: ROUTING_TEXT.DELETE_SCORE,
        }))}
        isDeleting={scores.isDeleting}
        deleteError={scores.deleteError}
        onAdd={() => setEditing({ kind: 'score', id: null })}
        onEdit={id => setEditing({ kind: 'score', id })}
        onDelete={scores.remove}
      />
      <Modal
        title={ROUTING_TEXT.MEMBERS}
        isOpen={editing?.kind === 'member'}
        onClose={close}
      >
        {editing?.kind === 'member' ? (
          <MemberForm
            member={
              members.items.find(member => member.userId === editing.id) ?? null
            }
            userOptions={page.users.filter(user => !memberIds.has(user.value))}
            isSaving={members.isSaving}
            error={members.saveError}
            onSubmit={input => members.save(input, close)}
          />
        ) : null}
      </Modal>
      <Modal
        title={ROUTING_TEXT.RULES}
        isOpen={editing?.kind === 'rule'}
        onClose={close}
      >
        {editing?.kind === 'rule' ? (
          <RuleForm
            rule={find(rules.items)}
            memberOptions={memberOptions}
            campaignOptions={page.campaignOptions}
            isSaving={rules.isSaving}
            error={rules.saveError}
            onSubmit={input => rules.save(input, close)}
          />
        ) : null}
      </Modal>
      <Modal
        title={ROUTING_TEXT.SCORES}
        isOpen={editing?.kind === 'score'}
        onClose={close}
      >
        {editing?.kind === 'score' ? (
          <ScoreRuleForm
            rule={find(scores.items)}
            campaignOptions={page.campaignOptions}
            isSaving={scores.isSaving}
            error={scores.saveError}
            onSubmit={input => scores.save(input, close)}
          />
        ) : null}
      </Modal>
    </div>
  );
}
