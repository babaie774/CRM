import {
  badRequestResponse,
  describeEndpoint,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

const SCOPE = 'OWNER and MANAGER. Only the tenant’s own records (12.12).';

export const listTrashTypesEndpoint = () =>
  describeEndpoint(
    'Recycle bin sections',
    `${SCOPE} Record types with a bin, with how many records each holds. Add-on types appear only with their package.`,
    [okResponse('Types and counts.')]
  );

export const listTrashEndpoint = () =>
  describeEndpoint(
    'Deleted records of one type',
    `${SCOPE} Newest first, with the time the worker removes each for good (30 days after delete).`,
    [okResponse('A page of records.'), badRequestResponse('Unknown type.')]
  );

export const restoreTrashEndpoint = () =>
  describeEndpoint(
    'Restore a deleted record',
    `${SCOPE} A contact comes back with the notes, tasks, files and appointments deleted with it.`,
    [
      okResponse('Restored.'),
      badRequestResponse('Unknown type.'),
      notFoundResponse('Not in the bin.'),
    ]
  );
