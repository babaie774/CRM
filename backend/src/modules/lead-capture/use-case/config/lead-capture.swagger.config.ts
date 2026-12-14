import {
  badRequestResponse,
  createdResponse,
  describeEndpoint,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

const MANAGERS = 'Marketing add-on. OWNER and MANAGER only.';
const PUBLIC =
  'No login. The token in the link picks the form and its tenant; an unknown or inactive form, or a tenant without the marketing add-on, answers 404.';

export const listLeadFormsEndpoint = () =>
  describeEndpoint(
    'Web forms',
    `${MANAGERS} With leads sent and bot posts refused in the last 30 days.`,
    [okResponse('All forms, newest first.')]
  );

export const saveLeadFormEndpoint = () =>
  describeEndpoint(
    'Save a web form',
    `${MANAGERS} Name and phone are always asked; email, city and need can be hidden, optional or required. Leads join the chosen campaign and source (02.08). At most 50 forms.`,
    [
      createdResponse('The form, with its public token.'),
      badRequestResponse('Too many forms or unknown campaign.'),
      notFoundResponse(),
    ]
  );

export const rotateLeadFormEndpoint = () =>
  describeEndpoint(
    'New link for a form',
    `${MANAGERS} Makes a new token; the old link stops working.`,
    [okResponse('The form.'), notFoundResponse()]
  );

export const deleteLeadFormEndpoint = () =>
  describeEndpoint('Delete a web form', MANAGERS, [
    okResponse('Deleted.'),
    notFoundResponse(),
  ]);

export const getPublicFormEndpoint = () =>
  describeEndpoint('Show a web form', `${PUBLIC} Title, text and fields.`, [
    okResponse('The form.'),
    notFoundResponse(),
  ]);

export const submitPublicFormEndpoint = () =>
  describeEndpoint(
    'Send a web form',
    `${PUBLIC} Makes a lead (channel form) with the UTM tags (02.09). Anti-abuse (02.12): a filled "website" field or a post under 3 seconds after "renderedAt" is answered as success but dropped; more than 5 posts from one address in 10 minutes answers 429.`,
    [
      createdResponse('The thank-you text.'),
      badRequestResponse('Missing field or invalid phone.'),
      notFoundResponse(),
      {
        status: 429,
        description: 'Too many posts from this address.',
      },
    ]
  );
