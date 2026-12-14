import { AppException } from '@modules/base/error-monitoring/domain/exception';
import {
  NOTIFIER_PORT,
  NotifierPort,
} from '@modules/notification/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  SERVICE_DELIVERY_MESSAGES as M,
  SD_THREAD_PAGE,
} from '../../domain/constant';
import { RecordMessage } from '../../domain/entity';
import { ThreadAuthor } from '../../domain/enum';
import {
  SD_STORE_PORT,
  ServiceDeliveryStorePort,
} from '../../domain/interface';
import { ThreadMessageResponseDto } from '../dto';
import {
  RecordThreadRegistryPort,
  ThreadRecordOwner,
  ThreadRecordResolver,
} from '../port';

import { StaffAccessService } from './staff-access.service';

interface ThreadRef {
  relatedType: string;
  relatedId: string;
}

/** Talk under a record instead of a separate ticket (25.25). */
@Injectable()
export class RecordThreadService implements RecordThreadRegistryPort {
  private readonly resolvers = new Map<string, ThreadRecordResolver>();

  constructor(
    @Inject(SD_STORE_PORT) private readonly store: ServiceDeliveryStorePort,
    @Inject(NOTIFIER_PORT) private readonly notifier: NotifierPort,
    private readonly access: StaffAccessService
  ) {}

  register(relatedType: string, resolver: ThreadRecordResolver): void {
    this.resolvers.set(relatedType, resolver);
  }

  async staffRead(ref: ThreadRef): Promise<ThreadMessageResponseDto[]> {
    await this.staffOwner(ref);
    return this.read(ref);
  }

  async staffPost(
    ref: ThreadRef,
    body: string
  ): Promise<ThreadMessageResponseDto[]> {
    const owner = await this.staffOwner(ref);
    await this.store.of(RecordMessage).create({
      ...ref,
      contactId: owner.contactId,
      author: ThreadAuthor.STAFF,
      authorUserId: this.access.userId(),
      body: body.trim(),
    });
    return this.read(ref);
  }

  /** Runs inside the customer's tenant; only records of this contact. */
  async customerRead(
    ref: ThreadRef,
    contactId: string
  ): Promise<ThreadMessageResponseDto[]> {
    await this.customerOwner(ref, contactId);
    return this.read(ref);
  }

  async customerPost(
    ref: ThreadRef,
    contactId: string,
    body: string
  ): Promise<ThreadMessageResponseDto[]> {
    const owner = await this.customerOwner(ref, contactId);
    await this.store.of(RecordMessage).create({
      ...ref,
      contactId,
      author: ThreadAuthor.CUSTOMER,
      authorUserId: null,
      body: body.trim(),
    });
    if (owner.staffUserIds.length > 0) {
      await this.notifier.notify({
        userIds: owner.staffUserIds,
        title: M.NOTIFY_THREAD,
        body: body.trim(),
      });
    }
    return this.read(ref);
  }

  private async resolve(ref: ThreadRef): Promise<ThreadRecordOwner | null> {
    const resolver = this.resolvers.get(ref.relatedType);
    if (!resolver) throw AppException.badRequest(M.THREAD_TYPE_UNKNOWN);
    return resolver(ref.relatedId);
  }

  private async staffOwner(ref: ThreadRef): Promise<ThreadRecordOwner> {
    const owner = await this.resolve(ref);
    const canSee =
      owner &&
      (this.access.isManager() ||
        owner.staffUserIds.includes(this.access.userId()));
    if (!owner || !canSee) throw AppException.notFound(M.RECORD_NOT_FOUND);
    return owner;
  }

  private async customerOwner(
    ref: ThreadRef,
    contactId: string
  ): Promise<ThreadRecordOwner> {
    const owner = await this.resolve(ref);
    if (owner?.contactId !== contactId) {
      throw AppException.notFound(M.RECORD_NOT_FOUND);
    }
    return owner;
  }

  private async read(ref: ThreadRef): Promise<ThreadMessageResponseDto[]> {
    const rows = await this.store
      .of(RecordMessage)
      .findAll(ref, { createdAt: 'ASC' }, SD_THREAD_PAGE);
    const names = await this.access.userNames(
      rows.map(row => row.authorUserId)
    );
    return rows.map(row => ({
      id: row.id,
      author: row.author,
      authorName: row.authorUserId
        ? (names.get(row.authorUserId) ?? null)
        : null,
      body: row.body,
      createdAt: row.createdAt,
    }));
  }
}
