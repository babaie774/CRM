import { useMutation, useQueryClient } from '@tanstack/react-query';

import {
  apiGet,
  apiPage,
  apiSend,
  apiUrl,
  type QueryParams,
} from '../http/request';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

export type ContactType = 'person' | 'organization';
export type LifecycleStage = 'lead' | 'prospect' | 'customer' | 'inactive';
/** One person can be a customer and a supplier at once (01.03). */
export type ContactRole = 'customer' | 'employee' | 'supplier' | 'partner';
export type MessengerApp =
  'telegram' | 'bale' | 'eitaa' | 'rubika' | 'whatsapp' | 'instagram';

/** The contact's id on a messenger (23.06). */
export interface ContactMessenger {
  app: MessengerApp;
  handle: string;
}

export interface Contact {
  id: string;
  type: ContactType;
  name: string;
  organizationId: string | null;
  organizationName: string | null;
  jobTitle: string | null;
  phones: string[];
  emails: string[];
  city: string | null;
  address: string | null;
  nationalId: string | null;
  birthDate: string | null;
  source: string | null;
  lifecycleStage: LifecycleStage;
  tags: string[];
  roles: ContactRole[];
  messengers: ContactMessenger[];
  ownerUserId: string | null;
  ownerName: string | null;
  description: string | null;
  /** Agreed to get marketing messages (01.14). */
  hasMarketingConsent: boolean;
  isDoNotContact: boolean;
  lastActivityAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ContactListFilter {
  search?: string;
  lifecycleStage?: LifecycleStage;
  role?: ContactRole;
  tag?: string;
  ownerUserId?: string;
  organizationId?: string;
  type?: ContactType;
  createdFrom?: string;
  createdTo?: string;
  page: number;
}

export interface SaveContactInput {
  type: ContactType;
  name: string;
  phones: string[];
  emails: string[];
  city?: string;
  source?: string;
  lifecycleStage: LifecycleStage;
  tags: string[];
  roles: ContactRole[];
  messengers: ContactMessenger[];
  description?: string;
  organizationId?: string | null;
  jobTitle?: string;
  address?: string;
  nationalId?: string;
  birthDate?: string;
  ownerUserId?: string | null;
  hasMarketingConsent: boolean;
  isDoNotContact: boolean;
  /** Saves even when the phone or email is already on another contact (01.08). */
  isDuplicateAllowed?: boolean;
}

export type ContactBulkAction =
  'assign_owner' | 'add_tag' | 'remove_tag' | 'set_stage' | 'delete';

export interface ContactBulkInput {
  ids: string[];
  action: ContactBulkAction;
  value?: string;
}

export interface ContactRelation {
  id: string;
  contactId: string;
  relatedContactId: string;
  relatedContactName: string;
  relationType: string;
}

/** The server's answer when a phone or email is already on another contact. */
export const CONTACT_DUPLICATE_STATUS = 409;

export const CONTACTS_AREA = 'contacts';
const PAGE_LIMIT = 20;

export const useContactListQuery = (filter: ContactListFilter) =>
  useTenantQuery([CONTACTS_AREA, 'list', filter], () =>
    apiPage<Contact>('/contacts', {
      ...filter,
      limit: PAGE_LIMIT,
    } satisfies QueryParams)
  );

export const useContactQuery = (id: string, isEnabled = true) =>
  useTenantQuery(
    [CONTACTS_AREA, 'one', id],
    () => apiGet<Contact>(`/contacts/${id}`),
    { isEnabled: isEnabled && Boolean(id) }
  );

export const useSaveContactMutation = (id?: string) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: SaveContactInput) =>
      id
        ? apiSend<Contact>('PUT', `/contacts/${id}`, input)
        : apiSend<Contact>('POST', '/contacts', input),
    onSuccess: () => invalidateAreas(client, [CONTACTS_AREA]),
  });
};

export const useDeleteContactMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiSend<null>('DELETE', `/contacts/${id}`),
    onSuccess: () => invalidateAreas(client, [CONTACTS_AREA]),
  });
};

export const useContactTagsQuery = () =>
  useTenantQuery([CONTACTS_AREA, 'tags'], () =>
    apiGet<string[]>('/contacts/tags')
  );

/** Contacts that share a phone or email with the given ones (01.08). */
export const useContactDuplicatesQuery = (
  match: { phone?: string; email?: string; excludeId?: string },
  isEnabled = true
) =>
  useTenantQuery(
    [CONTACTS_AREA, 'duplicates', match],
    () => apiGet<Contact[]>('/contacts/duplicates', match),
    { isEnabled: isEnabled && Boolean(match.phone || match.email) }
  );

/** Moves the source contact's history into the target and removes the source (01.09). */
export const useMergeContactMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: { targetId: string; sourceId: string }) =>
      apiSend<Contact>('POST', `/contacts/${input.targetId}/merge`, {
        sourceId: input.sourceId,
      }),
    onSuccess: () => invalidateAreas(client, [CONTACTS_AREA]),
  });
};

export const useContactBulkMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: ContactBulkInput) =>
      apiSend<{ affectedCount: number }>('POST', '/contacts/bulk', input),
    onSuccess: () => invalidateAreas(client, [CONTACTS_AREA]),
  });
};

export const useContactRelationsQuery = (contactId: string) =>
  useTenantQuery([CONTACTS_AREA, 'relations', contactId], () =>
    apiGet<ContactRelation[]>(`/contacts/${contactId}/relations`)
  );

export const useAddContactRelationMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      contactId: string;
      relatedContactId: string;
      relationType: string;
    }) =>
      apiSend<null>('POST', `/contacts/${input.contactId}/relations`, {
        relatedContactId: input.relatedContactId,
        relationType: input.relationType,
      }),
    onSuccess: () => invalidateAreas(client, [CONTACTS_AREA]),
  });
};

export const useRemoveContactRelationMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (relationId: string) =>
      apiSend<null>('DELETE', `/contacts/relations/${relationId}`),
    onSuccess: () => invalidateAreas(client, [CONTACTS_AREA]),
  });
};

/** A CSV of the contacts that match the filter, for managers (01.13). */
export const contactExportUrl = (
  filter: Omit<ContactListFilter, 'page'>
): string => apiUrl('/contacts/export', filter satisfies QueryParams);
