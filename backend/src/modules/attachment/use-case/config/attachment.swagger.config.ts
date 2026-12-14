import {
  badRequestResponse,
  createdResponse,
  describeEndpoint,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

const SCOPE =
  'Tenant users. A file shows to its uploader, plus the team (team), OWNER and MANAGER (managers) or nobody else (private).';

export const listAttachmentsEndpoint = () =>
  describeEndpoint(
    'Files of a record',
    `${SCOPE} Newest first, at most 200 (15.12).`,
    [okResponse('The files the caller may see.')]
  );

export const uploadAttachmentEndpoint = () =>
  describeEndpoint(
    'Attach a file',
    `${SCOPE} multipart/form-data with one "file" part, at most 10 MB; PDF, images, Office files, text, CSV, ZIP and audio only. The record and visibility are query parameters.`,
    [
      createdResponse('The file.'),
      badRequestResponse('No file, too large or type not allowed.'),
    ]
  );

export const downloadAttachmentEndpoint = () =>
  describeEndpoint('Download a file', `${SCOPE} Streams the bytes.`, [
    okResponse('The file.'),
    notFoundResponse(),
  ]);

export const deleteAttachmentEndpoint = () =>
  describeEndpoint(
    'Delete a file',
    'The uploader, or an OWNER / MANAGER. Goes to the recycle bin.',
    [okResponse('Deleted.'), notFoundResponse()]
  );

export const publishAttachmentEndpoint = () =>
  describeEndpoint(
    'Publish a file to the portal',
    "For a contact's file: true shows it to that contact in the customer portal, false hides it (21.11).",
    [
      okResponse('The file.'),
      badRequestResponse('Not a contact file.'),
      notFoundResponse(),
    ]
  );
