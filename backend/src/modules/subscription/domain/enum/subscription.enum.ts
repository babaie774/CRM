export enum SubscriptionStatus {
  TRIAL = 'trial',
  ACTIVE = 'active',
  /** The period is over and unpaid; the tenant still works during the grace days. */
  PAST_DUE = 'past_due',
  SUSPENDED = 'suspended',
  CANCELLED = 'cancelled',
}

export enum BillingPeriod {
  MONTHLY = 'monthly',
  YEARLY = 'yearly',
}

export enum SubscriptionInvoiceStatus {
  OPEN = 'open',
  PAID = 'paid',
  VOID = 'void',
}

export enum SubscriptionPaymentMethod {
  ONLINE = 'online',
  MANUAL = 'manual',
}

export enum ChurnRisk {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
}

/** First steps of a new customer (29.04), read from its data. */
export enum OnboardingStep {
  SETUP_INSTALLED = 'setup_installed',
  OWNER_LOGGED_IN = 'owner_logged_in',
  TEAM_INVITED = 'team_invited',
  CONTACTS_ADDED = 'contacts_added',
  TASK_CREATED = 'task_created',
  SMS_TEMPLATE = 'sms_template',
  FIRST_INVOICE = 'first_invoice',
}
