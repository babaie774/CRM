import { SurveyTrigger } from '../../domain/constant';
import { SurveySettings } from '../../domain/entity';

import { enabledTriggers } from './survey-job.service';

describe('enabledTriggers', () => {
  it('lists only the events the organization turned on', () => {
    const settings = {
      afterInvoicePaid: true,
      afterVisitClosed: false,
      afterTicketClosed: true,
      afterAppointmentAttended: false,
    } as SurveySettings;
    expect(enabledTriggers(settings)).toEqual([
      SurveyTrigger.INVOICE_PAID,
      SurveyTrigger.TICKET_CLOSED,
    ]);
  });
});
