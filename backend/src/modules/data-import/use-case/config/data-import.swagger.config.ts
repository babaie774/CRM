import {
  badRequestResponse,
  createdResponse,
  describeEndpoint,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

const MANAGERS = 'OWNER and MANAGER (01.13, 16.07).';

export const importPresetsEndpoint = () =>
  describeEndpoint(
    'What can be imported',
    `${MANAGERS} Sources (Didar, Payamgostar, Excel, other), the targets of the business's packages with their fields, kinds and the column names each field is matched by, and the row limits.`,
    [okResponse('The presets.')]
  );

export const listImportsEndpoint = () =>
  describeEndpoint('Imports', `${MANAGERS} Newest first.`, [
    okResponse('A page of imports.'),
  ]);

export const getImportEndpoint = () =>
  describeEndpoint(
    'One import',
    `${MANAGERS} With its first checked rows as a preview until it is done.`,
    [okResponse('The import.'), notFoundResponse('No such import.')]
  );

export const importReportEndpoint = () =>
  describeEndpoint(
    'Problems of an import',
    `${MANAGERS} Refused cells (row, field, problem) and skipped rows (row, reason: duplicate, not_allowed, failed), for the error report.`,
    [okResponse('The problems.'), notFoundResponse('No such import.')]
  );

export const createImportEndpoint = () =>
  describeEndpoint(
    'Start an import',
    `${MANAGERS} Takes the column names and, optionally, the column of each field; without it columns are matched by name. Every required field needs a column.`,
    [
      createdResponse('The import, waiting for rows.'),
      badRequestResponse('Unknown target, or a bad or missing column.'),
    ]
  );

export const addImportRowsEndpoint = () =>
  describeEndpoint(
    'Send rows of an import',
    `${MANAGERS} Up to 1,000 rows per request, in file order. Each cell is checked for its field (required, phone, email, number, amount, Solar Hijri or Gregorian date); good rows are kept, problems are counted.`,
    [
      okResponse('The import with its counts.'),
      badRequestResponse(
        'Too many rows, a row wider than the header, or not uploading.'
      ),
      notFoundResponse('No such import.'),
    ]
  );

export const finishImportUploadEndpoint = () =>
  describeEndpoint(
    'Finish sending rows',
    `${MANAGERS} The import waits for the start, with a preview of its first rows.`,
    [
      okResponse('The checked import.'),
      badRequestResponse('Not uploading.'),
      notFoundResponse('No such import.'),
    ]
  );

export const applyImportEndpoint = () =>
  describeEndpoint(
    'Import the next rows',
    `${MANAGERS} Imports up to 250 rows and returns the counts; call again until the status is done. Rows whose phone or email exists are skipped unless the import allows duplicates.`,
    [
      okResponse('The import with its counts.'),
      badRequestResponse('Not checked, or no good rows.'),
      notFoundResponse('No such import.'),
    ]
  );

export const deleteImportEndpoint = () =>
  describeEndpoint(
    'Delete an import',
    `${MANAGERS} Removes the import and its waiting rows; records already imported stay.`,
    [
      okResponse('Deleted.'),
      badRequestResponse('It is running.'),
      notFoundResponse('No such import.'),
    ]
  );
