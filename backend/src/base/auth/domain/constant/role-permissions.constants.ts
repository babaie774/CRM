import { SectionAccess } from '@modules/base/request-context/domain/interface';

import { AccessAction, AccessSection, DataScope } from '../enum/access.enum';
import { RoleType } from '../enum/role-type.enum';

/** The role matrix: the only place that lists roles together. */

/** Every tenant user. */
export const TENANT_ROLES: readonly RoleType[] = [
  RoleType.OWNER,
  RoleType.MANAGER,
  RoleType.AGENT,
];

/** Roles that see every record of the tenant, not only their own, and manage settings. */
export const TENANT_WIDE_ROLES: readonly RoleType[] = [
  RoleType.OWNER,
  RoleType.MANAGER,
];

/** Base roles a custom role may sign in with; OWNER stays unique. */
export const CUSTOM_ROLE_BASES: readonly RoleType[] = [
  RoleType.MANAGER,
  RoleType.AGENT,
];

const { VIEW, CREATE, EDIT, DELETE, EXPORT } = AccessAction;
const ALL_SECTIONS = Object.values(AccessSection);

const grant = (
  sections: readonly AccessSection[],
  actions: AccessAction[],
  scope: DataScope
): Partial<Record<AccessSection, SectionAccess>> =>
  Object.fromEntries(sections.map(section => [section, { actions, scope }]));

const SALES_SECTIONS: readonly AccessSection[] = [
  AccessSection.CONTACTS,
  AccessSection.LEADS,
  AccessSection.DEALS,
  AccessSection.ACTIVITIES,
  AccessSection.TASKS,
  AccessSection.APPOINTMENTS,
  AccessSection.CALLS,
];

export interface RolePreset {
  key: string;
  baseRole: RoleType;
  sections: Partial<Record<AccessSection, SectionAccess>>;
}

/**
 * Starting points for the four roles of 12.01: operator, supervisor,
 * sales manager and system administrator. Names live in the messages file.
 */
export const ROLE_PRESETS: readonly RolePreset[] = [
  {
    key: 'operator',
    baseRole: RoleType.AGENT,
    sections: {
      ...grant(SALES_SECTIONS, [VIEW, CREATE, EDIT], DataScope.OWN),
      ...grant([AccessSection.TICKETS], [VIEW, CREATE, EDIT], DataScope.OWN),
      ...grant([AccessSection.PRODUCTS], [VIEW], DataScope.ORG),
    },
  },
  {
    key: 'supervisor',
    baseRole: RoleType.AGENT,
    sections: {
      ...grant(SALES_SECTIONS, [VIEW, CREATE, EDIT, DELETE], DataScope.TEAM),
      ...grant(
        [AccessSection.TICKETS, AccessSection.REPORTS],
        [VIEW, CREATE, EDIT],
        DataScope.TEAM
      ),
      ...grant([AccessSection.PRODUCTS], [VIEW], DataScope.ORG),
    },
  },
  {
    key: 'sales_manager',
    baseRole: RoleType.MANAGER,
    sections: {
      ...grant(
        [
          ...SALES_SECTIONS,
          AccessSection.INVOICES,
          AccessSection.ORDERS,
          AccessSection.CAMPAIGNS,
          AccessSection.REPORTS,
        ],
        [VIEW, CREATE, EDIT, DELETE, EXPORT],
        DataScope.ORG
      ),
      ...grant([AccessSection.PRODUCTS], [VIEW], DataScope.ORG),
    },
  },
  {
    key: 'system_admin',
    baseRole: RoleType.MANAGER,
    sections: grant(
      ALL_SECTIONS,
      [VIEW, CREATE, EDIT, DELETE, EXPORT],
      DataScope.ORG
    ),
  },
];
