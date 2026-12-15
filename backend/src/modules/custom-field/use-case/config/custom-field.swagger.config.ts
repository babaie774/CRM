import {
  badRequestResponse,
  conflictResponse,
  createdResponse,
  describeEndpoint,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

const MANAGERS = 'OWNER and MANAGER.';

export const listCustomFieldsEndpoint = () =>
  describeEndpoint(
    'Custom fields of a record type',
    'Tenant users. By section and order (11.09); archived only with shouldIncludeArchived.',
    [okResponse('The field definitions.')]
  );

export const createCustomFieldEndpoint = () =>
  describeEndpoint(
    'Add a custom field',
    `${MANAGERS} Key (a-z, 0-9, _) and type are fixed afterwards. Select types need options; computed fields need a formula over number fields of the same record type (11.06); a condition shows the field only when another field has a value (11.07).`,
    [
      createdResponse('The field.'),
      badRequestResponse(
        'Options, formula or condition invalid, or limit reached.'
      ),
      conflictResponse('Key taken.'),
    ]
  );

export const updateCustomFieldEndpoint = () =>
  describeEndpoint(
    'Edit a custom field',
    `${MANAGERS} Label, options, required, section, help, roles, condition, formula.`,
    [okResponse('The field.'), notFoundResponse()]
  );

export const archiveCustomFieldEndpoint = () =>
  describeEndpoint(
    'Archive or restore a custom field',
    `${MANAGERS} An archived field leaves forms but keeps its values (11.11).`,
    [okResponse('The field.'), notFoundResponse()]
  );

export const saveCustomFieldLayoutEndpoint = () =>
  describeEndpoint(
    'Save the form layout',
    `${MANAGERS} Section and order of each field (11.09).`,
    [okResponse('All fields of the record type.'), notFoundResponse()]
  );

export const getCustomFieldValuesEndpoint = () =>
  describeEndpoint(
    'Custom values of a record',
    'Tenant users. Only fields the caller’s role may see (11.12); computed values included.',
    [okResponse('Fields and values.'), notFoundResponse()]
  );

export const saveCustomFieldValuesEndpoint = () =>
  describeEndpoint(
    'Save custom values of a record',
    'Tenant users. Missing keys keep their value, null clears. Each value is checked against its field type and options; required fields that are shown must have a value.',
    [
      okResponse('Fields and values.'),
      badRequestResponse('A value is invalid or missing.'),
    ]
  );
