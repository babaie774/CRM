/**
 * After a lead is created or its details change. Add-ons (routing, scoring)
 * listen; the core never calls them (a core module does not know add-ons).
 */
export const LEAD_SAVED_EVENT = 'lead.saved';

export interface LeadSavedEvent {
  tenantId: string;
  leadId: string;
  isNew: boolean;
}
