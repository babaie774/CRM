import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiPage, apiSend, type QueryParams } from '../http/request';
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
  organizationName: string | null;
  jobTitle: string | null;
  phones: string[];
  emails: string[];
  city: string | null;
  address: string | null;
  nationalId: string | null;
  source: string | null;
  lifecycleStage: LifecycleStage;
  tags: string[];
  roles: ContactRole[];
  messengers: ContactMessenger[];
  ownerName: string | null;
  description: string | null;
  lastActivityAt: string | null;
  createdAt: string;
}

export interface ContactListFilter {
  search?: string;
  lifecycleStage?: LifecycleStage;
  role?: ContactRole;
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
}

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
