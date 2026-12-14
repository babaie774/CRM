import { CheckboxField } from '@/shared/components/base/Field';

import { ROLE_LABELS, TENANT_ROLES } from '../constants/ext-text';
import type { RoleType } from '../hooks/types';

/** A checkbox per tenant role. */
export function RoleChecks({
  label,
  value,
  onChange,
}: {
  label: string;
  value: RoleType[];
  onChange: (roles: RoleType[]) => void;
}) {
  return (
    <fieldset className="flex flex-col gap-1">
      <legend className="mb-1 text-sm font-bold">{label}</legend>
      <div className="flex flex-wrap gap-4">
        {TENANT_ROLES.map(role => (
          <CheckboxField
            key={role}
            label={ROLE_LABELS[role] ?? role}
            checked={value.includes(role)}
            onChange={isOn =>
              onChange(
                isOn ? [...value, role] : value.filter(item => item !== role)
              )
            }
          />
        ))}
      </div>
    </fieldset>
  );
}
