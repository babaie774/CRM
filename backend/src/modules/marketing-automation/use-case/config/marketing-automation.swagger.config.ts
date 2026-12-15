import {
  badRequestResponse,
  describeEndpoint,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

const ACCESS = 'OWNER and MANAGER, marketing add-on.';

export const listWorkflowsEndpoint = () =>
  describeEndpoint(
    'Workflows',
    `${ACCESS} Every workflow with how many times it ran (10.01).`,
    [okResponse('Workflows.')]
  );

export const saveWorkflowEndpoint = () =>
  describeEndpoint(
    'Save a workflow',
    `${ACCESS} When a lead, deal or contact is created or changed (optionally one watched field), after a delay, test the conditions and run the actions, or the "otherwise" actions (10.01-10.05). New workflows start off.`,
    [
      okResponse('The workflow.'),
      badRequestResponse('Field, action, user or limit invalid.'),
      notFoundResponse('Workflow not found.'),
    ]
  );

export const deleteWorkflowEndpoint = () =>
  describeEndpoint('Delete a workflow', ACCESS, [
    okResponse('Deleted.'),
    notFoundResponse('Workflow not found.'),
  ]);

export const testWorkflowEndpoint = () =>
  describeEndpoint(
    'Test a workflow',
    `${ACCESS} Dry run on one real record: shows each condition with the record's value and the actions that would run. Nothing is changed or sent (10.10).`,
    [
      okResponse('Result per condition.'),
      notFoundResponse('Workflow or record not found.'),
    ]
  );

export const listSequencesEndpoint = () =>
  describeEndpoint(
    'Follow-up sequences',
    `${ACCESS} Sequences with active, completed and stopped counts (07.10, 08.09).`,
    [okResponse('Sequences.')]
  );

export const saveSequenceEndpoint = () =>
  describeEndpoint(
    'Save a follow-up sequence',
    `${ACCESS} Timed SMS and task steps; may stop when the customer replies. Turning it off stops everyone in it.`,
    [
      okResponse('The sequence.'),
      badRequestResponse('Step or limit invalid.'),
      notFoundResponse('Sequence not found.'),
    ]
  );

export const deleteSequenceEndpoint = () =>
  describeEndpoint('Delete a follow-up sequence', ACCESS, [
    okResponse('Deleted.'),
    notFoundResponse('Sequence not found.'),
  ]);

export const listEnrollmentsEndpoint = () =>
  describeEndpoint(
    'People in a sequence',
    `${ACCESS} Newest first, 50 a page, with the step each one is on.`,
    [
      okResponse('A page of enrollments.'),
      notFoundResponse('Sequence not found.'),
    ]
  );

export const enrollEndpoint = () =>
  describeEndpoint(
    'Add contacts to a sequence',
    `${ACCESS} Unknown contacts and those already in are skipped.`,
    [
      okResponse('Added and skipped counts.'),
      notFoundResponse('Sequence not found.'),
    ]
  );

export const stopEnrollmentEndpoint = () =>
  describeEndpoint('Stop one contact', ACCESS, [
    okResponse('Stopped.'),
    notFoundResponse('Enrollment not found.'),
  ]);

export const listSegmentsEndpoint = () =>
  describeEndpoint(
    'Smart groups',
    `${ACCESS} Groups with how many contacts match now (08.07).`,
    [okResponse('Groups.')]
  );

export const saveSegmentEndpoint = () =>
  describeEndpoint(
    'Save a smart group',
    `${ACCESS} All conditions must match: city, stage, source, tag, owner, no purchase in N days, created in N days.`,
    [
      okResponse('The group with its size.'),
      badRequestResponse('Condition value invalid.'),
      notFoundResponse('Group not found.'),
    ]
  );

export const deleteSegmentEndpoint = () =>
  describeEndpoint('Delete a smart group', ACCESS, [
    okResponse('Deleted.'),
    notFoundResponse('Group not found.'),
  ]);

export const previewSegmentEndpoint = () =>
  describeEndpoint(
    'Preview a smart group',
    `${ACCESS} Size and up to 20 names for conditions that are not saved yet.`,
    [
      okResponse('Size and sample.'),
      badRequestResponse('Condition value invalid.'),
    ]
  );

export const listMessagesEndpoint = () =>
  describeEndpoint(
    'Campaign messages',
    `${ACCESS} Newest first, 50 a page, with sent, replied and converted (within 14 days) per variant (08.06, 08.10).`,
    [okResponse('A page of messages.')]
  );

export const scheduleMessageEndpoint = () =>
  describeEndpoint(
    'Schedule a campaign message',
    `${ACCESS} SMS to a smart group at a set time (08.08). Only contacts with marketing consent who are not blocked get it (27.10). For an A/B test give a second template and its share (08.10).`,
    [
      okResponse('The scheduled message.'),
      badRequestResponse('Time in the past or variant invalid.'),
      notFoundResponse('Group or campaign not found.'),
    ]
  );

export const cancelMessageEndpoint = () =>
  describeEndpoint(
    'Cancel a campaign message',
    `${ACCESS} Only before it starts sending.`,
    [
      okResponse('Cancelled.'),
      badRequestResponse('Already sending or sent.'),
      notFoundResponse('Message not found.'),
    ]
  );
