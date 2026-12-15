import {
  badRequestResponse,
  createdResponse,
  describeEndpoint,
  forbiddenResponse,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

const STAFF = 'Clinic staff, clinic add-on (28.14).';
const MANAGERS = 'OWNER and MANAGER, clinic add-on (28.14).';
const CLINICAL =
  'Clinic members allowed to see clinical data, clinic add-on (28.14).';

export const getInsuranceLinkEndpoint = () =>
  describeEndpoint(
    'Insurance link',
    `${STAFF} Reception reads it to know whether to type results by hand. Manual, or a bridge URL that speaks the JSON contract in docs/architecture.md. The token is reported only as set or not.`,
    [okResponse('The link.')]
  );

export const saveInsuranceLinkEndpoint = () =>
  describeEndpoint(
    'Save the insurance link',
    `${MANAGERS} http_json needs a base URL. Leaving the token out keeps it.`,
    [okResponse('The link.'), badRequestResponse('The URL is missing.')]
  );

export const listInsuranceChecksEndpoint = () =>
  describeEndpoint('Insurance checks of a patient', `${STAFF} Newest first.`, [
    okResponse('The checks.'),
    notFoundResponse('No such contact.'),
  ]);

export const createInsuranceCheckEndpoint = () =>
  describeEndpoint(
    'Check insurance coverage',
    `${STAFF} Through the bridge, or with the result typed from the insurer's site in manual mode. A bridge error is kept as a failed check with its reason.`,
    [
      createdResponse('The check.'),
      badRequestResponse(
        'No ten-digit national code, or manual mode without a result.'
      ),
      notFoundResponse('No such contact or visit.'),
    ]
  );

export const listPrescriptionsEndpoint = () =>
  describeEndpoint(
    'Prescriptions',
    `${CLINICAL} By contactId or visitId, newest first.`,
    [okResponse('The prescriptions.'), forbiddenResponse('No clinical access.')]
  );

export const savePrescriptionEndpoint = () =>
  describeEndpoint(
    'Save a prescription',
    `${CLINICAL} Written by a doctor; a draft or failed one can be changed by its doctor or a manager.`,
    [
      createdResponse('The prescription.'),
      badRequestResponse(
        'Registered already, or the visit is not this patient.'
      ),
      forbiddenResponse('No clinical access, or not a doctor.'),
      notFoundResponse('No such prescription, contact or visit.'),
    ]
  );

export const deletePrescriptionEndpoint = () =>
  describeEndpoint(
    'Delete a prescription',
    `${CLINICAL} Drafts and failed ones.`,
    [
      okResponse('Deleted.'),
      badRequestResponse('Registered already.'),
      notFoundResponse('No such prescription.'),
    ]
  );

export const sendPrescriptionEndpoint = () =>
  describeEndpoint(
    'Register a prescription at the insurer',
    `${CLINICAL} Through the bridge, which returns the tracking code; in manual mode, with the tracking code typed from the insurer's system. A bridge error leaves it failed with the reason.`,
    [
      okResponse('The prescription.'),
      badRequestResponse(
        'Manual mode without a tracking code, or registered already.'
      ),
      notFoundResponse('No such prescription.'),
    ]
  );
