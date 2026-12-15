import {
  badRequestResponse,
  conflictResponse,
  describeEndpoint,
  forbiddenResponse,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

const OWNER = 'OWNER only.';

export const exportEndpoint = () =>
  describeEndpoint(
    'Export the whole organization',
    `${OWNER} Asks the password again. Every record, setting and uploaded file of this organization goes into one file locked with the pass phrase (16.08). The file can be downloaded for a day.`,
    [
      okResponse('The file is ready.'),
      badRequestResponse('Wrong password or a short pass phrase.'),
      forbiddenResponse(),
    ]
  );

export const downloadExportEndpoint = () =>
  describeEndpoint('Download an export', `${OWNER} The encrypted file.`, [
    okResponse('The file.'),
    notFoundResponse("Not this organization's, or older than a day."),
  ]);

export const uploadImportEndpoint = () =>
  describeEndpoint(
    'Upload an export to import',
    `${OWNER} Multipart, one "file" part. Nothing changes yet; the next step reads the file with its pass phrase (16.14).`,
    [okResponse('Stored.'), badRequestResponse('No file or too large.')]
  );

export const previewImportEndpoint = () =>
  describeEndpoint(
    'Preview an import',
    `${OWNER} Opens the file with its pass phrase and lists, per table, the rows it has and the rows that would be replaced, the file count and the active users against this organization's limit.`,
    [
      okResponse('The summary.'),
      badRequestResponse('Wrong pass phrase, damaged file or not an export.'),
      notFoundResponse('Upload the file again.'),
    ]
  );

export const applyImportEndpoint = () =>
  describeEndpoint(
    'Replace the organization with an import',
    `${OWNER} Asks the password again and the organization's short name. Reads the whole file once more, then in one transaction removes this organization's records and puts the file's in their place, and closes every sign-in. Billing and support records stay.`,
    [
      okResponse('Replaced; sign in again.'),
      badRequestResponse('Wrong password, short name or pass phrase.'),
      conflictResponse('More active users than this organization may have.'),
    ]
  );
