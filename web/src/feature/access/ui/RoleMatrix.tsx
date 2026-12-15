'use client';

import type {
  AccessOptions,
  AccessSection,
  CustomRoleInput,
  DataScope,
} from '../hooks/types';
import {
  ACTION_LABELS,
  FIELD_LABELS,
  labelOf,
  ROLES_TEXT,
  SCOPE_LABELS,
  SECTION_LABELS,
} from '../constants/access-text';
import { setScope, toggleAction, toggleHidden } from '../utils/matrix';

const HEAD_CLASS = 'px-3 py-2 text-start whitespace-nowrap';
const CELL_CLASS = 'px-3 py-2';
const BOX_CLASS = 'size-5 accent-accent';

interface RoleMatrixProps {
  options: AccessOptions;
  input: CustomRoleInput;
  onChange: (input: CustomRoleInput) => void;
}

/** Section × action ticks with a data scope per section (12.13). */
export function RoleMatrix({ options, input, onChange }: RoleMatrixProps) {
  return (
    <div className="relative overflow-x-auto rounded-md border border-line">
      <table className="w-full text-sm">
        <caption className="sr-only">{ROLES_TEXT.MATRIX}</caption>
        <thead className="border-b border-line text-muted">
          <tr>
            <th scope="col" className={HEAD_CLASS}>
              {ROLES_TEXT.SECTION}
            </th>
            {options.actions.map(action => (
              <th key={action} scope="col" className={HEAD_CLASS}>
                {labelOf(ACTION_LABELS, action)}
              </th>
            ))}
            <th scope="col" className={HEAD_CLASS}>
              {ROLES_TEXT.SCOPE}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {options.sections.map(section => {
            const access = input.sections[section];
            const name = labelOf(SECTION_LABELS, section);
            return (
              <tr key={section}>
                <th scope="row" className={`${CELL_CLASS} text-start`}>
                  {name}
                </th>
                {options.actions.map(action => (
                  <td key={action} className={CELL_CLASS}>
                    <input
                      type="checkbox"
                      className={BOX_CLASS}
                      aria-label={ROLES_TEXT.ACTION_OF(
                        labelOf(ACTION_LABELS, action),
                        name
                      )}
                      checked={access?.actions.includes(action) ?? false}
                      onChange={() =>
                        onChange(toggleAction(input, section, action))
                      }
                    />
                  </td>
                ))}
                <td className={CELL_CLASS}>
                  <select
                    aria-label={ROLES_TEXT.SCOPE_OF(name)}
                    className="min-h-9 rounded-md border border-line bg-surface px-2 focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-60"
                    value={access?.scope ?? 'own'}
                    disabled={!access}
                    onChange={event =>
                      onChange(
                        setScope(
                          input,
                          section,
                          event.target.value as DataScope
                        )
                      )
                    }
                  >
                    {options.scopes.map(scope => (
                      <option key={scope} value={scope}>
                        {labelOf(SCOPE_LABELS, scope)}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** Fields a role must not see, per section (12.05). */
export function HiddenFieldsPicker({
  options,
  input,
  onChange,
}: RoleMatrixProps) {
  const sections = Object.keys(options.hideableFields) as AccessSection[];
  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-muted">{ROLES_TEXT.HIDDEN_HINT}</p>
      {sections.map(section => {
        const name = labelOf(SECTION_LABELS, section);
        const hidden = input.hiddenFields?.[section] ?? [];
        return (
          <fieldset key={section} className="flex flex-wrap gap-x-4 gap-y-2">
            <legend className="mb-1 text-sm font-bold">
              {ROLES_TEXT.HIDDEN_OF(name)}
            </legend>
            {(options.hideableFields[section] ?? []).map(field => (
              <label
                key={field}
                className="flex min-h-9 items-center gap-2 text-sm"
              >
                <input
                  type="checkbox"
                  className={BOX_CLASS}
                  checked={hidden.includes(field)}
                  onChange={() => onChange(toggleHidden(input, section, field))}
                />
                {labelOf(FIELD_LABELS, field)}
              </label>
            ))}
          </fieldset>
        );
      })}
    </div>
  );
}
