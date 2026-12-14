import type {
  AccessAction,
  AccessSection,
  CustomRoleInput,
  DataScope,
} from '../hooks/types';

const DEFAULT_SCOPE: DataScope = 'own';

/** Turns one action of a section on or off; a section with no action left is dropped. */
export function toggleAction(
  input: CustomRoleInput,
  section: AccessSection,
  action: AccessAction
): CustomRoleInput {
  const current = input.sections[section];
  const actions = current?.actions ?? [];
  const next = actions.includes(action)
    ? actions.filter(item => item !== action)
    : [...actions, action];
  const sections = { ...input.sections };
  if (next.length) {
    sections[section] = {
      actions: next,
      scope: current?.scope ?? DEFAULT_SCOPE,
    };
  } else {
    delete sections[section];
  }
  return { ...input, sections };
}

export function setScope(
  input: CustomRoleInput,
  section: AccessSection,
  scope: DataScope
): CustomRoleInput {
  const current = input.sections[section];
  if (!current) return input;
  return {
    ...input,
    sections: { ...input.sections, [section]: { ...current, scope } },
  };
}

export function toggleHidden(
  input: CustomRoleInput,
  section: AccessSection,
  field: string
): CustomRoleInput {
  const hidden = input.hiddenFields ?? {};
  const fields = hidden[section] ?? [];
  const next = fields.includes(field)
    ? fields.filter(item => item !== field)
    : [...fields, field];
  const hiddenFields = { ...hidden };
  if (next.length) hiddenFields[section] = next;
  else delete hiddenFields[section];
  return { ...input, hiddenFields };
}
