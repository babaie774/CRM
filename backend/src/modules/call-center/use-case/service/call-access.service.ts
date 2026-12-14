import { TENANT_WIDE_ROLES } from '@modules/base/auth/domain/constant';
import { RoleType } from '@modules/base/auth/domain/enum';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  CONTACT_REFERENCE_PORT,
  ContactReferencePort,
} from '@modules/contact/use-case/port';
import {
  USER_DIRECTORY_PORT,
  UserDirectoryPort,
} from '@modules/identity/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import { CALL_CENTER_MESSAGES } from '../../domain/constant';
import { CallRecord } from '../../domain/entity';
import {
  CALL_RECORD_REPOSITORY_TOKEN,
  CallRecordRepositoryPort,
} from '../../domain/interface';
import { CallResponseDto } from '../dto';

/** Who may see a call, and its names for the panel. */
@Injectable()
export class CallAccessService {
  constructor(
    @Inject(CALL_RECORD_REPOSITORY_TOKEN)
    private readonly calls: CallRecordRepositoryPort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort,
    private readonly context: RequestContextService
  ) {}

  isManager(): boolean {
    return TENANT_WIDE_ROLES.includes(this.context.getActor().role as RoleType);
  }

  /** Agents see only their own calls. */
  ownerFilter(): string | undefined {
    return this.isManager() ? undefined : this.context.getUserId();
  }

  async get(id: string): Promise<CallRecord> {
    const call = await this.calls.findById(id);
    const owner = this.ownerFilter();
    if (!call || (owner && call.userId !== owner)) {
      throw AppException.notFound(CALL_CENTER_MESSAGES.NOT_FOUND);
    }
    return call;
  }

  async toResponses(calls: CallRecord[]): Promise<CallResponseDto[]> {
    const [users, contacts] = await Promise.all([
      this.users.findNames(calls.map(call => call.userId ?? '')),
      this.contacts.findNames(calls.map(call => call.contactId ?? '')),
    ]);
    return calls.map(call =>
      CallResponseDto.fromEntity(call, {
        userName: call.userId ? (users.get(call.userId) ?? null) : null,
        contactName: call.contactId
          ? (contacts.get(call.contactId) ?? null)
          : null,
      })
    );
  }

  async toResponse(call: CallRecord): Promise<CallResponseDto> {
    return (await this.toResponses([call]))[0];
  }
}
