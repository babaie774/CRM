import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Inject, Injectable } from '@nestjs/common';

import {
  PORTAL_NOTICE_BODY_MAX_LENGTH,
  PORTAL_NOTICE_LIST_LIMIT,
  PORTAL_NOTICE_TITLE_MAX_LENGTH,
} from '../../domain/constant';
import { PortalNotice } from '../../domain/entity';
import {
  PORTAL_NOTICE_STORE_PORT,
  PortalActor,
  PortalNoticeStorePort,
} from '../../domain/interface';
import { PortalNoticeResponseDto } from '../dto';
import { PortalNoticeInput, PortalNoticePort } from '../port';

/** Notices for customers in the portal (21.08). */
@Injectable()
export class PortalNoticeService implements PortalNoticePort {
  constructor(
    @Inject(PORTAL_NOTICE_STORE_PORT)
    private readonly store: PortalNoticeStorePort,
    private readonly context: RequestContextService
  ) {}

  /** Runs in the tenant of the caller (staff request or worker job). */
  async notify(input: PortalNoticeInput): Promise<void> {
    const notices = this.store.of(PortalNotice);
    for (const contactId of new Set(input.contactIds.filter(Boolean))) {
      await notices.create({
        contactId,
        kind: input.kind,
        title: input.title.slice(0, PORTAL_NOTICE_TITLE_MAX_LENGTH),
        body: input.body?.slice(0, PORTAL_NOTICE_BODY_MAX_LENGTH) ?? null,
        link: input.link ?? null,
      });
    }
  }

  mine(actor: PortalActor): Promise<PortalNoticeResponseDto[]> {
    return this.context.runAsTenantSystem(actor.tenantId, async () => {
      const rows = await this.recent(actor.contactId);
      return rows.map(row => PortalNoticeResponseDto.fromEntity(row));
    });
  }

  markAllRead(actor: PortalActor): Promise<void> {
    return this.context.runAsTenantSystem(actor.tenantId, async () => {
      const notices = this.store.of(PortalNotice);
      const now = new Date();
      for (const row of await this.recent(actor.contactId)) {
        if (row.readAt) continue;
        row.readAt = now;
        await notices.save(row);
      }
    });
  }

  private recent(contactId: string): Promise<PortalNotice[]> {
    return this.store
      .of(PortalNotice)
      .findAll({ contactId }, { createdAt: 'DESC' }, PORTAL_NOTICE_LIST_LIMIT);
  }
}
