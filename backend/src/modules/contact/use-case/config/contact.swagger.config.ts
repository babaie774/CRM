import { ApiEndpointDescriptor } from '@modules/base/swagger/domain/interface';

import { HttpStatus } from '@nestjs/common';

const SCOPE =
  'Tenant users. An AGENT sees and changes only the contacts it owns; OWNER and MANAGER see all.';

const describe = (
  summary: string,
  description: string,
  responses: ApiEndpointDescriptor['responses']
): ApiEndpointDescriptor => ({ summary, description, responses });

const OK = (description: string) => ({ status: HttpStatus.OK, description });
const NOT_FOUND = {
  status: HttpStatus.NOT_FOUND,
  description: 'No such contact in the caller scope.',
};
const FORBIDDEN = {
  status: HttpStatus.FORBIDDEN,
  description: 'Role not allowed.',
};

export const listContactsEndpoint = (): ApiEndpointDescriptor =>
  describe(
    'List contacts',
    `${SCOPE} Advanced search (01.12): text, type, stage, tag, owner, organisation, city, source, created range.`,
    [OK('A page of contacts.')]
  );

export const getContactEndpoint = (): ApiEndpointDescriptor =>
  describe('Get a contact', SCOPE, [OK('The contact.'), NOT_FOUND]);

export const createContactEndpoint = (): ApiEndpointDescriptor =>
  describe(
    'Create a contact',
    `${SCOPE} Phones are normalised. Fails with 409 when a contact with the same phone or email exists, unless isDuplicateAllowed is true. The creator is the default owner.`,
    [
      { status: HttpStatus.CREATED, description: 'The contact.' },
      { status: HttpStatus.CONFLICT, description: 'Duplicate found.' },
    ]
  );

export const updateContactEndpoint = (): ApiEndpointDescriptor =>
  describe(
    'Update a contact',
    `${SCOPE} Every changed field is written to the history (01.11).`,
    [OK('The contact.'), NOT_FOUND]
  );

export const deleteContactEndpoint = (): ApiEndpointDescriptor =>
  describe(
    'Delete a contact',
    `${SCOPE} Moves it to the recycle bin (12.12).`,
    [OK('Deleted.'), NOT_FOUND]
  );

export const restoreContactEndpoint = (): ApiEndpointDescriptor =>
  describe(
    'Restore a contact',
    `${SCOPE} Brings it back from the recycle bin.`,
    [OK('Restored.'), NOT_FOUND]
  );

export const trashContactsEndpoint = (): ApiEndpointDescriptor =>
  describe('Recycle bin', `${SCOPE} Deleted contacts, newest first.`, [
    OK('A page of deleted contacts.'),
  ]);

export const duplicatesEndpoint = (): ApiEndpointDescriptor =>
  describe(
    'Find duplicates',
    `${SCOPE} Contacts with the given phone or email (01.08).`,
    [OK('Matching contacts.')]
  );

export const mergeContactEndpoint = (): ApiEndpointDescriptor =>
  describe(
    'Merge two contacts',
    'OWNER and MANAGER. Phones, emails, tags, relations, tasks, deals and invoices of sourceId move to the contact in the path; sourceId goes to the recycle bin (01.09).',
    [OK('The merged contact.'), FORBIDDEN, NOT_FOUND]
  );

export const bulkContactEndpoint = (): ApiEndpointDescriptor =>
  describe(
    'Bulk action',
    `${SCOPE} Assign owner, add or remove a tag, set stage, or delete, for up to 200 contacts.`,
    [OK('How many contacts changed.')]
  );

export const importContactsEndpoint = (): ApiEndpointDescriptor =>
  describe(
    'Import contacts',
    `${SCOPE} Up to 500 rows parsed from Excel or CSV by the panel. Duplicates are skipped and reported by row number (01.13).`,
    [OK('Created and skipped counts.')]
  );

export const exportContactsEndpoint = (): ApiEndpointDescriptor =>
  describe(
    'Export contacts',
    'OWNER and MANAGER. CSV (UTF-8 with BOM) of the filtered contacts, at most 10000 rows. Every export is logged (12.07).',
    [OK('CSV file.'), FORBIDDEN]
  );

export const tagsEndpoint = (): ApiEndpointDescriptor =>
  describe('Tags in use', `${SCOPE} Distinct tags for the tag picker.`, [
    OK('Tags.'),
  ]);

export const relationsEndpoint = (): ApiEndpointDescriptor =>
  describe(
    'Relations of a contact',
    `${SCOPE} Linked contacts with the link type (01.04).`,
    [OK('Relations.')]
  );

export const saveRelationEndpoint = (): ApiEndpointDescriptor =>
  describe('Link two contacts', SCOPE, [OK('Linked.'), NOT_FOUND]);

export const deleteRelationEndpoint = (): ApiEndpointDescriptor =>
  describe('Remove a link', SCOPE, [
    OK('Removed.'),
    { status: HttpStatus.NOT_FOUND, description: 'No such link.' },
  ]);
