'use client';

import { useState, type FormEvent } from 'react';

import { TextField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Panel } from '@/shared/components/base/Panel';

import { EDU_TEXT as TEXT } from '../constants/education-text';
import type { MutationState } from '@/shared/hooks/mutation-state';
import type { StudentProfile } from '../hooks/types';

const clean = (value: string) => value.trim() || null;

/** Grade, field, school and the exam target of the student (21.01). */
export function StudentProfilePanel(props: {
  profile: StudentProfile;
  save: MutationState<StudentProfile>;
}) {
  const { profile } = props;
  const [grade, setGrade] = useState(profile.grade ?? '');
  const [field, setField] = useState(profile.field ?? '');
  const [school, setSchool] = useState(profile.school ?? '');
  const [exam, setExam] = useState(profile.targetExam ?? '');
  const [rank, setRank] = useState(
    profile.targetRank === null ? '' : String(profile.targetRank)
  );
  const [isSaved, setIsSaved] = useState(false);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setIsSaved(false);
    props.save.run(
      {
        contactId: profile.contactId,
        grade: clean(grade),
        field: clean(field),
        school: clean(school),
        targetExam: clean(exam),
        targetRank: rank.trim() ? Number(rank) : null,
      },
      () => setIsSaved(true)
    );
  };

  return (
    <Panel title={TEXT.PROFILE}>
      <form onSubmit={submit} className="flex flex-col gap-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField
            label={TEXT.GRADE}
            value={grade}
            onChange={event => setGrade(event.target.value)}
          />
          <TextField
            label={TEXT.FIELD}
            value={field}
            onChange={event => setField(event.target.value)}
          />
          <TextField
            label={TEXT.SCHOOL}
            value={school}
            onChange={event => setSchool(event.target.value)}
          />
          <TextField
            label={TEXT.TARGET_EXAM}
            value={exam}
            onChange={event => setExam(event.target.value)}
          />
          <TextField
            label={TEXT.TARGET_RANK}
            type="number"
            min={1}
            value={rank}
            onChange={event => setRank(event.target.value)}
          />
        </div>
        {isSaved ? (
          <p role="status" className="text-sm text-good">
            {TEXT.SAVED}
          </p>
        ) : null}
        <FormFooter
          label={TEXT.SAVE}
          isSaving={props.save.isBusy}
          error={props.save.error}
        />
      </form>
    </Panel>
  );
}
