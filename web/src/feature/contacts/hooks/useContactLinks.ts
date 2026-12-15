'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import {
  useAddContactRelationMutation,
  useContactDuplicatesQuery,
  useContactRelationsQuery,
  useMergeContactMutation,
  useRemoveContactRelationMutation,
  type Contact,
} from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';
import { useContactOptions } from '@/shared/hooks/useContactOptions';

export type { ContactRelation } from '@/api';

/** People linked to this contact, such as a parent or a payer (01.04). */
export function useContactRelations(contactId: string) {
  const relations = useContactRelationsQuery(contactId);
  const related = useContactOptions();
  const [relationType, setRelationType] = useState('');
  const add = useAddContactRelationMutation();
  const remove = useRemoveContactRelationMutation();
  const relatedId = related.selected?.value ?? '';
  return {
    items: relations.data ?? [],
    isLoading: relations.isPending,
    related,
    relationType,
    setRelationType,
    canAdd:
      Boolean(relatedId) &&
      relatedId !== contactId &&
      relationType.trim() !== '',
    add: {
      ...mutationState(add),
      run: () =>
        add.mutate(
          {
            contactId,
            relatedContactId: relatedId,
            relationType: relationType.trim(),
          },
          {
            onSuccess: () => {
              related.setSelected(null);
              setRelationType('');
            },
          }
        ),
    },
    remove: mutationState(remove),
  };
}

/** Other contacts with the same phone or email, and merging them (01.08, 01.09). */
export function useContactDuplicates(contact: Contact) {
  const router = useRouter();
  const duplicates = useContactDuplicatesQuery({
    phone: contact.phones[0],
    email: contact.emails[0],
    excludeId: contact.id,
  });
  const merge = useMergeContactMutation();
  const [other, setOther] = useState<Contact | null>(null);
  const [isOtherKept, setIsOtherKept] = useState(false);
  const kept = isOtherKept && other ? other : contact;
  const removed = isOtherKept ? contact : other;
  return {
    items: duplicates.data ?? [],
    isLoading:
      duplicates.isPending && Boolean(contact.phones[0] || contact.emails[0]),
    other,
    kept,
    removed,
    open: (item: Contact) => {
      setOther(item);
      setIsOtherKept(false);
    },
    close: () => setOther(null),
    swap: () => setIsOtherKept(value => !value),
    merge: {
      isBusy: merge.isPending,
      error: merge.error?.message,
      run: () => {
        if (!removed) return;
        merge.mutate(
          { targetId: kept.id, sourceId: removed.id },
          {
            onSuccess: () => {
              setOther(null);
              if (kept.id !== contact.id)
                router.replace(`/contacts/${kept.id}`);
            },
          }
        );
      },
    },
  };
}
