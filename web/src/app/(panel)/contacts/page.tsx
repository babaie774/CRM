import { Suspense } from 'react';

import { ContactList } from '@/feature/contacts/ui/ContactList';

export default function ContactsPage() {
  return (
    <Suspense>
      <ContactList />
    </Suspense>
  );
}
