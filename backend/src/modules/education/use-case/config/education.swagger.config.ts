import {
  badRequestResponse,
  describeEndpoint,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

const MANAGERS = 'Education add-on; OWNER and MANAGER.';
const STAFF =
  'Education add-on; staff. Agents see only files whose team they are on, and those students.';
const PORTAL =
  'Customer portal (portal cookie or bearer token), education add-on.';
const CASE_404 = notFoundResponse('File not found or not on my team.');
const STUDENT_404 = notFoundResponse('Student not found or not mine.');
const PLAN_404 = notFoundResponse('Plan not found.');
const INVALID = badRequestResponse('Input invalid.');

const staff = (title: string, text: string, ok: string, extra = [CASE_404]) =>
  describeEndpoint(title, `${STAFF} ${text}`, [okResponse(ok), ...extra]);
const managers = (
  title: string,
  text: string,
  ok: string,
  extra = [CASE_404]
) => describeEndpoint(title, `${MANAGERS} ${text}`, [okResponse(ok), ...extra]);
const portal = (title: string, text: string, ok: string, extra = [PLAN_404]) =>
  describeEndpoint(title, `${PORTAL} ${text}`, [okResponse(ok), ...extra]);

export const getEducationSettingsEndpoint = () =>
  staff(
    'Education settings',
    'Missing-report days, plan review, checklist, intake questions per file type (11.10) and plan templates (22.04).',
    'The settings.',
    []
  );
export const saveEducationSettingsEndpoint = () =>
  managers(
    'Save education settings',
    'Templates without id get one.',
    'The settings.',
    [INVALID]
  );

export const listCasesEndpoint = () =>
  staff(
    'Service files',
    'Filters: status, type, contact. Newest first.',
    'A page of files.',
    []
  );
export const createCaseEndpoint = () =>
  managers(
    'New service file',
    'A person may have several files (19.02). Team (19.04), monthly promises (19.05) and intake answers (19.03).',
    'The file.',
    [INVALID, notFoundResponse('Contact not found.')]
  );
export const getCaseEndpoint = () =>
  staff('Service file', 'With team names and intake answers.', 'The file.');
export const updateCaseEndpoint = () =>
  staff(
    'Edit service file',
    'Title and intake answers. Closed files are read-only.',
    'The file.',
    [CASE_404, INVALID]
  );
export const transferCaseEndpoint = () =>
  managers(
    'Change file team',
    'History and promises stay on the file (19.12).',
    'The file.',
    [CASE_404, INVALID]
  );
export const suspendCaseEndpoint = () =>
  staff('Pause file', 'Only an active file (19.08).', 'The file.', [
    CASE_404,
    INVALID,
  ]);
export const resumeCaseEndpoint = () =>
  staff('Resume file', 'Only a paused file.', 'The file.', [CASE_404, INVALID]);
export const renewCaseEndpoint = () =>
  managers('Renew file', 'New end date (19.08).', 'The file.', [
    CASE_404,
    INVALID,
  ]);
export const changeTierEndpoint = () =>
  managers(
    'Change service level',
    'New level and monthly promises; the price difference goes in the note (19.09).',
    'The file.',
    [CASE_404, INVALID]
  );
export const closeCaseEndpoint = () =>
  managers(
    'Close file',
    'With a reason; records are kept (19.14).',
    'The file.',
    [CASE_404, INVALID]
  );
export const caseEventsEndpoint = () =>
  staff(
    'File history',
    'Team changes, pauses, renewals, level changes, checklists.',
    'Events, newest first.'
  );
export const caseChecklistEndpoint = () =>
  staff(
    "Assistant's checklist",
    'One filled checklist on the file history (22.10).',
    'The event.',
    [CASE_404, INVALID]
  );

export const listServicesEndpoint = () =>
  staff(
    'Given services',
    'Sessions and follow-ups given, cancelled or made up.',
    'Services, newest first.'
  );
export const addServiceEndpoint = () =>
  staff(
    'Record a service',
    'Given or client-cancelled services take one from the month quota (19.06); a center cancellation does not, and a compensation must point to one (19.10).',
    'The service.',
    [
      CASE_404,
      badRequestResponse(
        'Quota used up, file not active or compensation invalid.'
      ),
    ]
  );
export const caseUsageEndpoint = () =>
  staff(
    'Quota use',
    'Promised, used, left and expired per month and kind (19.07).',
    'Usage rows.'
  );
export const listGoalsEndpoint = () =>
  staff(
    'Success plan',
    'Monthly goals with owner, actions and result (25.21).',
    'Goals.'
  );
export const saveGoalEndpoint = () =>
  staff('Save goal', 'Add or change a monthly goal.', 'The goal.', [
    CASE_404,
    INVALID,
  ]);

export const getProfileEndpoint = () =>
  staff(
    'Academic profile',
    'Grade, field, school, target exam (22.01).',
    'The profile.',
    [STUDENT_404]
  );
export const saveProfileEndpoint = () =>
  staff('Save academic profile', '', 'The profile.', [STUDENT_404, INVALID]);
export const listExamsEndpoint = () =>
  staff(
    'Exam results',
    'Mock exams with percent and level (22.02).',
    'Results, newest first.',
    [STUDENT_404]
  );
export const saveExamEndpoint = () =>
  staff('Save exam result', '', 'The result.', [STUDENT_404, INVALID]);
export const deleteExamEndpoint = () =>
  staff('Delete exam result', '', 'Deleted.', [STUDENT_404]);
export const listGuardiansEndpoint = () =>
  staff(
    'Parents',
    'Parents of the student and what each may see (21.09, 21.10).',
    'Links.',
    [STUDENT_404]
  );
export const addGuardianEndpoint = () =>
  staff('Add parent', 'Same pair again updates its switches.', 'The link.', [
    STUDENT_404,
    INVALID,
  ]);
export const updateGuardianEndpoint = () =>
  staff('Change parent access', '', 'The link.', [STUDENT_404]);
export const deleteGuardianEndpoint = () =>
  staff('Remove parent', '', 'Removed.', [STUDENT_404]);
export const listProgressEndpoint = () =>
  staff('Parent reports', 'Drafts and published (22.15).', 'Reports.', [
    STUDENT_404,
  ]);
export const saveProgressEndpoint = () =>
  staff(
    'Save parent report',
    'Parents see it only once published.',
    'The report.',
    [STUDENT_404, INVALID]
  );

export const listPlansEndpoint = () =>
  staff(
    'Study plans',
    'Filters: student, status. Newest week first.',
    'A page of plans.',
    []
  );
export const createPlanEndpoint = () =>
  staff(
    'New study plan',
    'A draft; the week starts on Saturday (22.03).',
    'The plan.',
    [STUDENT_404, INVALID]
  );
export const getPlanEndpoint = () =>
  staff('Study plan', '', 'The plan.', [PLAN_404]);
export const updatePlanEndpoint = () =>
  staff(
    'Edit study plan',
    'Drafts only; published plans get a new version (22.05).',
    'The plan.',
    [PLAN_404, INVALID]
  );
export const submitPlanEndpoint = () =>
  staff(
    'Send plan to review',
    'A manager approves it before the student sees it (25.19).',
    'The plan.',
    [PLAN_404, INVALID]
  );
export const reviewPlanEndpoint = () =>
  managers(
    'Review plan',
    'Approve (publishes) or send back with a note.',
    'The plan.',
    [PLAN_404, INVALID]
  );
export const publishPlanEndpoint = () =>
  staff(
    'Publish plan',
    'Now or at publishAt (25.28). When review is required only managers publish directly. Older versions of the week are superseded.',
    'The plan.',
    [PLAN_404, INVALID]
  );
export const newPlanVersionEndpoint = () =>
  staff(
    'New plan version',
    'A draft copy of a published plan.',
    'The new draft.',
    [PLAN_404, INVALID]
  );
export const listRequestsEndpoint = () =>
  staff(
    'Plan change requests',
    "Students' requests (22.13).",
    'Requests, newest first.',
    []
  );
export const answerRequestEndpoint = () =>
  staff(
    'Answer change request',
    'Done or rejected, with an answer.',
    'The request.',
    [notFoundResponse('Request not found.'), INVALID]
  );

export const listReportsEndpoint = () =>
  staff(
    'Daily reports',
    'Filters: student, dates, no feedback yet.',
    'A page of reports.',
    []
  );
export const saveStaffReportEndpoint = () =>
  staff(
    'Record a daily report',
    'For a student who sent it another way. One per day; saving again replaces the marks and keeps feedback.',
    'The report.',
    [STUDENT_404, INVALID]
  );
export const reportFeedbackEndpoint = () =>
  staff('Report feedback', "The counselor's comment (22.09).", 'The report.', [
    notFoundResponse('Report not found.'),
  ]);

export const dashboardEndpoint = () =>
  staff(
    'Education board',
    'Per active education file: plan done this week, study minutes this and last week, last report, last portal use, open requests, sessions this month and a health score (22.12, 22.16, 25.20, 25.27).',
    'Rows.',
    []
  );
export const commitmentsEndpoint = () =>
  staff(
    'Promises kept',
    'Promised against given service per open file and month span (19.13).',
    'Rows.',
    []
  );

export const portalStudentsEndpoint = () =>
  portal(
    'My students',
    'The signed-in person and the children they may follow (21.09).',
    'Students.',
    []
  );
export const portalPlansEndpoint = () =>
  portal(
    'Study plans',
    'Published plans whose time has come (25.28).',
    'Plans.',
    [notFoundResponse('Not allowed.')]
  );
export const portalMarkPlanEndpoint = () =>
  portal(
    'Plan seen or confirmed',
    'The student only (25.24); the first time is kept.',
    'The plan.'
  );
export const portalReportsEndpoint = () =>
  portal('Daily reports', 'Last 30 days, with feedback.', 'Reports.', [
    notFoundResponse('Not allowed.'),
  ]);
export const portalSaveReportEndpoint = () =>
  portal(
    'Send daily report',
    'The student only; checked against the plan of that day (22.06–22.08).',
    'The report.',
    [INVALID]
  );
export const portalRequestsEndpoint = () =>
  portal('My change requests', '', 'Requests.', []);
export const portalRequestChangeEndpoint = () =>
  portal('Ask for a plan change', 'The student only (22.13).', 'The request.', [
    PLAN_404,
    INVALID,
  ]);
export const portalProgressEndpoint = () =>
  portal('Parent reports', 'Published only (22.15).', 'Reports.', [
    notFoundResponse('Not allowed.'),
  ]);
export const portalServicesEndpoint = () =>
  portal('My services', 'Open files with quota use (21.03).', 'Services.', [
    notFoundResponse('Not allowed.'),
  ]);
