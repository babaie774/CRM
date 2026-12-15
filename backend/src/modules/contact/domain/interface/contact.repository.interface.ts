import { Page, PageRequest } from '@modules/base/repository/domain/interface';

import { Contact, ContactRelation } from '../entity';
import { ContactRole, ContactType, LifecycleStage } from '../enum';

export interface ContactListFilter {
  search?: string;
  type?: ContactType;
  lifecycleStage?: LifecycleStage;
  tag?: string;
  role?: ContactRole;
  ownerUserId?: string;
  organizationId?: string;
  city?: string;
  source?: string;
  createdFrom?: string;
  createdTo?: string;
}

export interface ContactRepositoryPort {
  findById(id: string): Promise<Contact | null>;
  findByIds(ids: string[]): Promise<Contact[]>;
  findPage(
    filter: ContactListFilter,
    page: PageRequest
  ): Promise<Page<Contact>>;
  findForExport(filter: ContactListFilter, limit: number): Promise<Contact[]>;
  findDuplicates(
    phones: string[],
    emails: string[],
    excludeId: string | null,
    limit: number
  ): Promise<Contact[]>;
  /** Any owner's contact with this phone: intake must not create a twin. */
  findByPhoneTenantWide(phone: string): Promise<Contact | null>;
  setOwnerIfEmpty(id: string, userId: string): Promise<void>;
  /** Flags every contact with this phone; returns how many (27.10). */
  markDoNotContactByPhone(phone: string): Promise<number>;
  findDistinctTags(limit: number): Promise<string[]>;
  findDeletedPage(page: PageRequest): Promise<Page<Contact>>;
  create(values: Partial<Contact>): Promise<Contact>;
  save(contact: Contact): Promise<Contact>;
  saveMany(contacts: Contact[]): Promise<void>;
  softDelete(id: string): Promise<void>;
  softDeleteMany(ids: string[]): Promise<void>;
  restore(id: string): Promise<void>;
  /** When it went to the bin; null when live or missing. */
  deletedAt(id: string): Promise<Date | null>;
  touchActivity(id: string, at: Date): Promise<void>;
  movePeople(
    fromOrganizationId: string,
    toOrganizationId: string
  ): Promise<void>;
}

export const CONTACT_REPOSITORY_TOKEN = Symbol('CONTACT_REPOSITORY_TOKEN');

export interface ContactRelationRepositoryPort {
  findForContact(contactId: string): Promise<ContactRelation[]>;
  create(values: Partial<ContactRelation>): Promise<ContactRelation>;
  findById(id: string): Promise<ContactRelation | null>;
  softDelete(id: string): Promise<void>;
  moveContact(fromId: string, toId: string): Promise<void>;
}

export const CONTACT_RELATION_REPOSITORY_TOKEN = Symbol(
  'CONTACT_RELATION_REPOSITORY_TOKEN'
);
