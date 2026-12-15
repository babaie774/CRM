import {
  ATTACHMENT_PORTAL_PORT,
  AttachmentPortalPort,
} from '@modules/attachment/use-case/port';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  NOTIFIER_PORT,
  NotifierPort,
} from '@modules/notification/use-case/port';
import { PortalActor } from '@modules/portal/domain/interface';
import {
  PORTAL_ACTOR_PORT,
  PortalActorPort,
} from '@modules/portal/use-case/port';

import { Inject, Injectable, OnModuleInit } from '@nestjs/common';

import {
  ATTACHMENT_DOCUMENT_ITEM,
  SERVICE_DELIVERY_MESSAGES as M,
  SD_LIST_MAX,
  THREAD_DOCUMENT_REQUEST,
  THREAD_SERVICE_JOB,
} from '../../domain/constant';
import {
  DocumentItem,
  DocumentRequest,
  GroupAttendee,
  GroupSession,
  ServiceCredit,
  ServiceJob,
} from '../../domain/entity';
import {
  DocumentItemKind,
  DocumentItemStatus,
  ServiceJobStatus,
} from '../../domain/enum';
import {
  SD_STORE_PORT,
  ServiceDeliveryStorePort,
} from '../../domain/interface';
import { documentStatus } from '../../domain/util';
import {
  CustomerAnswerRequestDto,
  PortalDocumentResponseDto,
  PortalJobResponseDto,
  PortalServicesResponseDto,
  ThreadMessageResponseDto,
} from '../dto';

import { RecordThreadService } from './record-thread.service';

export interface CustomerFile {
  fileName: string;
  mimeType: string;
  content: Buffer;
}

interface ThreadRef {
  relatedType: string;
  relatedId: string;
}

const toPortalJob = (job: ServiceJob): PortalJobResponseDto => ({
  id: job.id,
  title: job.title,
  status: job.status,
  doneAt: job.doneAt,
  answeredAt: job.answeredAt,
  customerNote: job.customerNote,
  canAnswer: job.status === ServiceJobStatus.DONE,
  steps: job.steps.map(step => step.label),
  stepsDone: job.steps.filter(step => step.doneAt).length,
});

const toPortalDocument = (row: DocumentRequest): PortalDocumentResponseDto => ({
  id: row.id,
  title: row.title,
  dueAt: row.dueAt,
  status: row.status,
  note: row.note,
  items: row.items,
});

/** The customer's side in the portal; nothing here trusts a staff session. */
@Injectable()
export class CustomerDeliveryService implements OnModuleInit {
  constructor(
    @Inject(SD_STORE_PORT) private readonly store: ServiceDeliveryStorePort,
    @Inject(PORTAL_ACTOR_PORT) private readonly actor: PortalActorPort,
    @Inject(ATTACHMENT_PORTAL_PORT)
    private readonly files: AttachmentPortalPort,
    @Inject(NOTIFIER_PORT) private readonly notifier: NotifierPort,
    private readonly threads: RecordThreadService,
    private readonly context: RequestContextService
  ) {}

  /** Jobs and document requests can carry a thread (25.25). */
  onModuleInit(): void {
    this.threads.register(THREAD_SERVICE_JOB, async id => {
      const job = await this.store.of(ServiceJob).findById(id);
      if (!job) return null;
      const assignees = job.steps.flatMap(step =>
        step.assigneeUserId ? [step.assigneeUserId] : []
      );
      return {
        contactId: job.contactId,
        staffUserIds: [...new Set([job.ownerUserId, ...assignees])],
      };
    });
    this.threads.register(THREAD_DOCUMENT_REQUEST, async id => {
      const row = await this.store.of(DocumentRequest).findById(id);
      return row
        ? { contactId: row.contactId, staffUserIds: [row.ownerUserId] }
        : null;
    });
  }

  private run<T>(work: (actor: PortalActor) => Promise<T>): Promise<T> {
    const actor = this.actor.current();
    return this.context.runAsTenantSystem(actor.tenantId, () => work(actor));
  }

  overview(): Promise<PortalServicesResponseDto> {
    return this.run(async ({ contactId }) => {
      const recent = { createdAt: 'DESC' } as const;
      const jobs = await this.store
        .of(ServiceJob)
        .findAll({ contactId }, recent, SD_LIST_MAX);
      const documents = await this.store
        .of(DocumentRequest)
        .findAll({ contactId }, recent, SD_LIST_MAX);
      const bookings = await this.store
        .of(GroupAttendee)
        .findAll({ contactId }, recent, SD_LIST_MAX);
      const sessions = await Promise.all(
        bookings.map(async booking => ({
          booking,
          session: await this.store
            .of(GroupSession)
            .findById(booking.sessionId),
        }))
      );
      const credits = await this.store
        .of(ServiceCredit)
        .findAll({ contactId }, recent, SD_LIST_MAX);
      return {
        jobs: jobs
          .filter(job => job.status !== ServiceJobStatus.CANCELLED)
          .map(toPortalJob),
        documents: documents.map(toPortalDocument),
        sessions: sessions.flatMap(({ booking, session }) =>
          session
            ? [
                {
                  id: session.id,
                  title: session.title,
                  startsAt: session.startsAt,
                  endsAt: session.endsAt,
                  place: session.place,
                  status: session.status,
                  attendance: booking.status,
                },
              ]
            : []
        ),
        credits: credits.map(row => ({
          id: row.id,
          contactId: row.contactId,
          title: row.title,
          total: row.total,
          used: row.used,
          expiresAt: row.expiresAt,
        })),
      };
    });
  }

  /** Confirms the service was received, or disputes it, with a note (25.17). */
  answer(
    id: string,
    input: CustomerAnswerRequestDto
  ): Promise<PortalJobResponseDto> {
    return this.run(async ({ contactId }) => {
      const job = await this.store.of(ServiceJob).findOne({ id, contactId });
      if (!job) throw AppException.notFound(M.JOB_NOT_FOUND);
      if (job.status !== ServiceJobStatus.DONE) {
        throw AppException.conflict(M.CONFIRM_NOT_WAITING);
      }
      job.status = input.isConfirmed
        ? ServiceJobStatus.CONFIRMED
        : ServiceJobStatus.DISPUTED;
      job.answeredAt = new Date();
      job.customerNote = input.note?.trim() || null;
      await this.store.of(ServiceJob).save(job);
      await this.notifier.notify({
        userIds: [job.ownerUserId],
        title: input.isConfirmed ? M.NOTIFY_CONFIRMED : M.NOTIFY_DISPUTED,
        body: job.customerNote
          ? `${job.title}: ${job.customerNote}`
          : job.title,
        link: `/services/${job.id}`,
      });
      return toPortalJob(job);
    });
  }

  sendText(
    id: string,
    key: string,
    text: string
  ): Promise<PortalDocumentResponseDto> {
    return this.run(async ({ contactId }) => {
      const { row, item } = await this.openItem(id, key, contactId);
      if (item.kind !== DocumentItemKind.TEXT) {
        throw AppException.badRequest(M.ITEM_NEEDS_FILE);
      }
      item.textValue = text.trim();
      return this.markSent(row, item);
    });
  }

  sendFile(
    id: string,
    key: string,
    file: CustomerFile
  ): Promise<PortalDocumentResponseDto> {
    return this.run(async ({ contactId }) => {
      const { row, item } = await this.openItem(id, key, contactId);
      if (item.kind !== DocumentItemKind.FILE) {
        throw AppException.badRequest(M.ITEM_NEEDS_TEXT);
      }
      const stored = await this.files.storeFromCustomer({
        contactId,
        relatedType: ATTACHMENT_DOCUMENT_ITEM,
        relatedId: row.id,
        ...file,
      });
      item.attachmentId = stored.id;
      item.fileName = stored.fileName;
      return this.markSent(row, item);
    });
  }

  readThread(ref: ThreadRef): Promise<ThreadMessageResponseDto[]> {
    return this.run(({ contactId }) =>
      this.threads.customerRead(ref, contactId)
    );
  }

  postThread(
    ref: ThreadRef,
    body: string
  ): Promise<ThreadMessageResponseDto[]> {
    return this.run(({ contactId }) =>
      this.threads.customerPost(ref, contactId, body)
    );
  }

  private async openItem(
    id: string,
    key: string,
    contactId: string
  ): Promise<{ row: DocumentRequest; item: DocumentItem }> {
    const row = await this.store.of(DocumentRequest).findOne({ id, contactId });
    if (!row) throw AppException.notFound(M.DOCUMENT_NOT_FOUND);
    const item = row.items.find(entry => entry.key === key);
    if (!item) throw AppException.notFound(M.ITEM_NOT_FOUND);
    if (item.status === DocumentItemStatus.ACCEPTED) {
      throw AppException.conflict(M.ITEM_LOCKED);
    }
    return { row, item };
  }

  private async markSent(
    row: DocumentRequest,
    item: DocumentItem
  ): Promise<PortalDocumentResponseDto> {
    item.status = DocumentItemStatus.SUBMITTED;
    item.reviewNote = null;
    item.sentAt = new Date().toISOString();
    row.items = [...row.items];
    row.status = documentStatus(row.items);
    await this.store.of(DocumentRequest).save(row);
    await this.notifier.notify({
      userIds: [row.ownerUserId],
      title: M.NOTIFY_DOC_SENT,
      body: `${row.title}: ${item.label}`,
      link: `/documents/${row.id}`,
    });
    return toPortalDocument(row);
  }
}
