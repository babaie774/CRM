import {
  badRequestResponse,
  conflictResponse,
  createdResponse,
  describeEndpoint,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

const SCOPE = 'Tenant users. Results follow the caller’s visibility.';

export const globalSearchEndpoint = () =>
  describeEndpoint(
    'Global search',
    `${SCOPE} Finds contacts (name, phone, email), tickets (subject, number), invoices and quotes (number) and, with the marketing add-on, deals (title). Persian digits and phone separators are ignored (15.05).`,
    [
      okResponse('Hits, grouped by type.'),
      badRequestResponse('Term too short.'),
    ]
  );

export const listSavedFiltersEndpoint = () =>
  describeEndpoint(
    'Saved filters of a list',
    `${SCOPE} The caller’s own filters and those shared with the team (15.04).`,
    [okResponse('The filters, by name.')]
  );

export const saveSavedFilterEndpoint = () =>
  describeEndpoint(
    'Save a filter',
    `${SCOPE} Name unique per user and list; at most 30 per list. Only the creator edits it.`,
    [
      createdResponse('The filter.'),
      badRequestResponse('Limit reached.'),
      conflictResponse('Name taken.'),
    ]
  );

export const deleteSavedFilterEndpoint = () =>
  describeEndpoint(
    'Delete a saved filter',
    'The creator, or an OWNER / MANAGER for a shared filter.',
    [okResponse('Deleted.'), notFoundResponse()]
  );
