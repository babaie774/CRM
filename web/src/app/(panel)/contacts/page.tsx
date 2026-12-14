import { Suspense } from 'react';

import { ContactList } from '@/feature/contacts/ui/ContactList';
import { SavedFilterBar } from '@/feature/search/ui/SavedFilterBar';

export default function ContactsPage() {
  return (
    <Suspense>
      <ContactList
        savedFilters={
          <SavedFilterBar scope="contacts" keys={['search', 'stage']} />
        }
      />
    </Suspense>
  );
}
