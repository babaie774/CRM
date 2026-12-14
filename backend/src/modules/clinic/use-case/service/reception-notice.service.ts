import {
  NOTIFIER_PORT,
  NotifierPort,
} from '@modules/notification/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import { CLINIC_MESSAGES } from '../../domain/constant';
import { ClinicRole } from '../../domain/enum';
import {
  CLINIC_SETUP_REPOSITORY_TOKEN,
  ClinicSetupRepositoryPort,
} from '../../domain/interface';

/** Panel notices to reception, cashiers or one doctor. */
@Injectable()
export class ReceptionNoticeService {
  constructor(
    @Inject(CLINIC_SETUP_REPOSITORY_TOKEN)
    private readonly setup: ClinicSetupRepositoryPort,
    @Inject(NOTIFIER_PORT) private readonly notifier: NotifierPort
  ) {}

  handoff(visitId: string): Promise<void> {
    return this.toFrontDesk(
      CLINIC_MESSAGES.HANDOFF_TITLE,
      `/clinic/checkout?visit=${visitId}`
    );
  }

  slotOffered(count: number): Promise<void> {
    return this.toFrontDesk(
      CLINIC_MESSAGES.SLOT_OFFER_TITLE,
      '/clinic/waitlist',
      String(count)
    );
  }

  private async toFrontDesk(
    title: string,
    link: string,
    body?: string
  ): Promise<void> {
    const members = await this.setup.listMembers();
    const userIds = members
      .filter(member =>
        [ClinicRole.RECEPTION, ClinicRole.CASHIER].includes(member.role)
      )
      .map(member => member.userId);
    if (userIds.length === 0) return;
    await this.notifier.notify({ userIds, title, link, body });
  }

  async referral(userId: string, referralId: string): Promise<void> {
    await this.notifier.notify({
      userIds: [userId],
      title: CLINIC_MESSAGES.NEW_REFERRAL_TITLE,
      link: `/clinic/referrals?id=${referralId}`,
    });
  }
}
