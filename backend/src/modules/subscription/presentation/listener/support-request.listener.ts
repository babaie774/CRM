import {
  SUPPORT_ACCESS_REQUESTED_EVENT,
  SupportAccessRequestedEvent,
} from '@modules/identity/domain/event';

import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';

import { SUBSCRIPTION_MESSAGES } from '../../domain/constant';
import { fillText } from '../../domain/util';
import { TenantAlertService } from '../../use-case/service';

const SUPPORT_ACCESS_LINK = '/settings/support-access';

/** Owners hear about a support access request in the panel (29.06). */
@Injectable()
export class SupportRequestListener {
  constructor(private readonly alerts: TenantAlertService) {}

  @OnEvent(SUPPORT_ACCESS_REQUESTED_EVENT, { async: true, promisify: true })
  async onRequested(event: SupportAccessRequestedEvent): Promise<void> {
    await this.alerts.alert(event.tenantId, {
      title: SUBSCRIPTION_MESSAGES.NOTIFY_SUPPORT_REQUEST,
      body: fillText(SUBSCRIPTION_MESSAGES.NOTIFY_SUPPORT_REQUEST_BODY, {
        staff: event.staffName,
        reason: event.reason,
      }),
      link: SUPPORT_ACCESS_LINK,
    });
  }
}
