/** Parts of the panel a custom role is granted per action (12.13). */
export enum AccessSection {
  CONTACTS = 'contacts',
  LEADS = 'leads',
  DEALS = 'deals',
  INVOICES = 'invoices',
  ORDERS = 'orders',
  TASKS = 'tasks',
  TICKETS = 'tickets',
  ACTIVITIES = 'activities',
  APPOINTMENTS = 'appointments',
  PRODUCTS = 'products',
  CALLS = 'calls',
  CAMPAIGNS = 'campaigns',
  REPORTS = 'reports',
}

/** What a role may do in a section (12.04, 12.07). */
export enum AccessAction {
  VIEW = 'view',
  CREATE = 'create',
  EDIT = 'edit',
  DELETE = 'delete',
  EXPORT = 'export',
}

/** Whose records a role sees in a section (12.03, 16.03). */
export enum DataScope {
  OWN = 'own',
  TEAM = 'team',
  BRANCH = 'branch',
  ORG = 'org',
}
