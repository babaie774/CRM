import { ActivityDirection } from '@modules/activity/domain/enum';
import {
  ACTIVITY_LOGGED_EVENT,
  ActivityLoggedEvent,
} from '@modules/activity/domain/event';
import { PackageKey } from '@modules/base/auth/domain/enum';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  TENANT_LOOKUP_PORT,
  TenantLookupPort,
} from '@modules/tenant/use-case/port';

import { Inject, Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';

import { ENROLLMENT_BATCH, SEQUENCE_RELATED_TYPE } from '../../domain/constant';
import { SequenceEnrollment } from '../../domain/entity';
import { EnrollmentStatus, EnrollmentStopReason } from '../../domain/enum';
import {
  ENROLLMENT_REPOSITORY_TOKEN,
  EnrollmentRepositoryPort,
  SEQUENCE_REPOSITORY_TOKEN,
  SequenceRepositoryPort,
} from '../../domain/interface';
import { hoursFrom } from '../../domain/util';

import { EnrollmentService } from './enrollment.service';
import { WorkflowActionService } from './workflow-action.service';

/**
 * Worker side of follow-up sequences (07.10, 08.09): runs each due step,
 * then moves the contact to the next one or marks the sequence done.
 */
@Injectable()
export class EnrollmentJobService {
  private readonly logger = new Logger(EnrollmentJobService.name);

  constructor(
    @Inject(ENROLLMENT_REPOSITORY_TOKEN)
    private readonly enrollments: EnrollmentRepositoryPort,
    @Inject(SEQUENCE_REPOSITORY_TOKEN)
    private readonly sequences: SequenceRepositoryPort,
    @Inject(TENANT_LOOKUP_PORT) private readonly tenants: TenantLookupPort,
    private readonly actions: WorkflowActionService,
    private readonly enrollmentService: EnrollmentService,
    private readonly context: RequestContextService
  ) {}

  async runDue(): Promise<number> {
    const due = await this.enrollments.findDue(ENROLLMENT_BATCH);
    const allowed = new Map<string, boolean>();
    let done = 0;
    for (const row of due) {
      if (!allowed.has(row.tenantId)) {
        allowed.set(row.tenantId, await this.hasMarketing(row.tenantId));
      }
      if (!allowed.get(row.tenantId)) continue;
      await this.context
        .runAsTenantSystem(row.tenantId, () => this.runStep(row.id))
        .then(() => done++)
        .catch((error: unknown) => {
          this.logger.error(
            `Sequence step failed for enrollment ${row.id}`,
            error instanceof Error ? error.stack : String(error)
          );
        });
    }
    return done;
  }

  /** The customer wrote or called in: stop sequences that wait for no reply. */
  @OnEvent(ACTIVITY_LOGGED_EVENT, { async: true, promisify: true })
  async onActivityLogged(event: ActivityLoggedEvent): Promise<void> {
    if (event.direction !== ActivityDirection.INBOUND || !event.contactId)
      return;
    const contactId = event.contactId;
    await this.context
      .runAsTenantSystem(event.tenantId, () =>
        this.enrollmentService.stopOnReply(contactId)
      )
      .catch((error: unknown) => {
        this.logger.error(
          `Stopping sequences failed for contact ${contactId}`,
          error instanceof Error ? error.stack : String(error)
        );
      });
  }

  private async runStep(id: string): Promise<void> {
    const row = await this.enrollments.findById(id);
    if (row?.status !== EnrollmentStatus.ACTIVE) return;
    const sequence = await this.sequences.findById(row.sequenceId);
    const step = sequence?.steps[row.stepIndex];
    if (!sequence?.isActive || !step) {
      await this.finish(row, EnrollmentStopReason.SEQUENCE_OFF);
      return;
    }
    // Moved on first, so a failing step is not sent again every minute.
    const next = sequence.steps[row.stepIndex + 1];
    row.stepIndex += 1;
    if (next) {
      row.nextRunAt = hoursFrom(new Date(), next.delayHours);
      await this.enrollments.save(row);
    } else {
      await this.finish(row, null);
    }
    await this.actions.run(step, {
      contactId: row.contactId,
      ownerUserId: row.ownerUserId,
      relatedType: row.relatedType ?? SEQUENCE_RELATED_TYPE,
      relatedId: row.relatedId ?? sequence.id,
    });
  }

  private async finish(
    row: SequenceEnrollment,
    reason: EnrollmentStopReason | null
  ): Promise<void> {
    row.status = reason ? EnrollmentStatus.STOPPED : EnrollmentStatus.COMPLETED;
    row.stopReason = reason;
    row.nextRunAt = null;
    await this.enrollments.save(row);
  }

  private async hasMarketing(tenantId: string): Promise<boolean> {
    const access = await this.tenants.findAccessById(tenantId);
    return !!access?.isActive && access.packages.includes(PackageKey.MARKETING);
  }
}
