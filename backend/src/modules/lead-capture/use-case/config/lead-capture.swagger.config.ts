import {
  badRequestResponse,
  conflictResponse,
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

export const startPublicFormEndpoint = () =>
  describeEndpoint(
    'Start a multi-step web form',
    `${PUBLIC} Step one (25.04): name and phone become a lead at once, with the same anti-abuse rules as a one-step form. Returns a draft token for the next steps.`,
    [
      createdResponse('The draft token.'),
      badRequestResponse('Missing field or invalid phone.'),
      notFoundResponse(),
      { status: 429, description: 'Too many posts from this address.' },
    ]
  );

export const stepPublicFormEndpoint = () =>
  describeEndpoint(
    'Send a later step of a web form',
    `${PUBLIC} Need and city go onto the lead (25.04). Without a booking step this ends the form and returns the thank-you text.`,
    [
      okResponse('Saved.'),
      notFoundResponse('No such form, or the draft is unknown or finished.'),
    ]
  );

export const slotsPublicFormEndpoint = () =>
  describeEndpoint(
    'Free sales meeting times',
    `${PUBLIC} Slots in the form's working hours over the next days in which at least one of its staff has nothing booked (25.05).`,
    [
      okResponse('The free slots.'),
      notFoundResponse('No such form, or it has no booking step.'),
    ]
  );

export const bookPublicFormEndpoint = () =>
  describeEndpoint(
    'Book a sales meeting',
    `${PUBLIC} Books the slot with the first free staff member on the calendar, tied to the lead's contact, and ends the form (25.05).`,
    [
      createdResponse('Booked.'),
      notFoundResponse('No such form or draft, or no booking step.'),
      conflictResponse('The slot is no longer free.'),
    ]
  );
