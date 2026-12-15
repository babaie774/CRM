import {
  badRequestResponse,
  createdResponse,
  describeEndpoint,
  forbiddenResponse,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

const STAFF = 'Any staff role.';
const MANAGERS = 'OWNER and MANAGER.';

export const listDocTemplatesEndpoint = () =>
  describeEndpoint(
    'Document templates',
    `${STAFF} Filter by kind (invoice, contract, contact); the default comes first.`,
    [okResponse('Loaded.')]
  );

export const getDocTemplateEndpoint = () =>
  describeEndpoint('One document template', STAFF, [
    okResponse('Loaded.'),
    notFoundResponse('No such template.'),
  ]);

export const docFieldsEndpoint = () =>
  describeEndpoint(
    'Fields a template can use',
    `${STAFF} The {{fields}} for one kind, with their labels (25.01).`,
    [okResponse('Loaded.')]
  );

export const saveDocTemplateEndpoint = () =>
  describeEndpoint(
    'Save a document template',
    `${MANAGERS} Text with {{fields}}, an optional logo, and whether it is the default for its kind (25.01).`,
    [
      okResponse('Saved.'),
      createdResponse('Created.'),
      badRequestResponse(
        'The logo is not an image data URL, or a field is too long.'
      ),
      forbiddenResponse('Not a manager.'),
      notFoundResponse('No such template.'),
    ]
  );

export const removeDocTemplateEndpoint = () =>
  describeEndpoint('Remove a document template', MANAGERS, [
    okResponse('Removed (moved to the trash).'),
    forbiddenResponse('Not a manager.'),
    notFoundResponse('No such template.'),
  ]);

export const renderDocEndpoint = () =>
  describeEndpoint(
    'Fill a template from a record',
    `${STAFF} Returns text blocks and the table of lines, ready to print. Agents can only print their own records (25.01).`,
    [
      okResponse('The filled document.'),
      notFoundResponse(
        "No such template, or the record is missing or not the caller's."
      ),
    ]
  );
