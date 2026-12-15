import { RecordHistoryPanel } from '@/feature/audit/ui/RecordHistoryPanel';
import { AttachmentsPanel } from '@/feature/attachments/ui/AttachmentsPanel';
import { ContactChequesPanel } from '@/feature/cheques/ui/ContactChequesPanel';
import { ContactTouchesPanel } from '@/feature/campaigns/ui/ContactTouchesPanel';
import { ContactResellerPanel } from '@/feature/resellers/ui/ContactResellerPanel';
import { ContactClinicLink } from '@/feature/clinic/ui/ContactClinicLink';
import { ContactProfile } from '@/feature/contacts/ui/ContactProfile';
import { ContactStatementLink } from '@/feature/invoices/ui/ContactStatementLink';
import { ContactEducationLink } from '@/feature/education/ui/ContactEducationLink';
import { PrintMenuPanel } from '@/feature/doc-templates/ui/PrintMenuPanel';
import { CustomFieldsPanel } from '@/feature/custom-fields/ui/CustomFieldsPanel';
import { ContactConversationsPanel } from '@/feature/inbox/ui/ContactConversationsPanel';
import { ContactServicesPanel } from '@/feature/services/ui/ContactServicesPanel';
import { ContactPortalPanel } from '@/feature/portal-accounts/ui/ContactPortalPanel';
import { ContactUpsellPanel } from '@/feature/sales-growth/ui/ContactUpsellPanel';

export default async function ContactPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <ContactProfile
      id={id}
      aside={
        <>
          <CustomFieldsPanel entityType="contact" entityId={id} />
          <AttachmentsPanel relatedType="contact" relatedId={id} />
          <ContactConversationsPanel contactId={id} />
          <ContactServicesPanel contactId={id} />
          <ContactChequesPanel contactId={id} />
          <ContactStatementLink contactId={id} />
          <ContactPortalPanel contactId={id} />
          <ContactUpsellPanel contactId={id} />
          <ContactTouchesPanel contactId={id} />
          <ContactResellerPanel contactId={id} />
          <ContactEducationLink contactId={id} />
          <ContactClinicLink contactId={id} />
          <PrintMenuPanel kind="contact" recordId={id} />
          <RecordHistoryPanel entityType="contact" entityId={id} />
        </>
      }
    />
  );
}
