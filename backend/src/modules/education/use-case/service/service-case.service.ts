import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page } from '@modules/base/repository/domain/interface';

import { Inject, Injectable } from '@nestjs/common';

import { EDUCATION_MESSAGES } from '../../domain/constant';
import { ServiceCase } from '../../domain/entity';
import { CaseEventKind, CaseStatus } from '../../domain/enum';
import {
  CASE_LOG_REPOSITORY_TOKEN,
  CaseLogRepositoryPort,
  SERVICE_CASE_REPOSITORY_TOKEN,
  ServiceCaseRepositoryPort,
} from '../../domain/interface';
import {
  CaseEventResponseDto,
  CaseListQueryRequestDto,
  CaseResponseDto,
  ChangeTierRequestDto,
  ChecklistRequestDto,
  CloseCaseRequestDto,
  CreateCaseRequestDto,
  RenewCaseRequestDto,
  SuspendCaseRequestDto,
  TransferCaseRequestDto,
  UpdateCaseRequestDto,
} from '../dto';

import { CaseAccessService } from './case-access.service';

const teamOf = (row: ServiceCase) => ({
  counselorUserId: row.counselorUserId,
  assistantUserId: row.assistantUserId,
  supervisorUserId: row.supervisorUserId,
});

/** Service files: intake, team, pause, renewal, level and closing (19.x). */
@Injectable()
export class ServiceCaseService {
  constructor(
    @Inject(SERVICE_CASE_REPOSITORY_TOKEN)
    private readonly cases: ServiceCaseRepositoryPort,
    @Inject(CASE_LOG_REPOSITORY_TOKEN)
    private readonly log: CaseLogRepositoryPort,
    private readonly access: CaseAccessService
  ) {}

  async list(query: CaseListQueryRequestDto): Promise<Page<CaseResponseDto>> {
    const page = await this.cases.findPage(
      {
        status: query.status,
        caseType: query.caseType,
        contactId: query.contactId,
        memberUserId: this.access.memberFilter(),
      },
      query.toPageRequest()
    );
    return { ...page, items: await this.toResponses(page.items) };
  }

  async get(id: string): Promise<CaseResponseDto> {
    return this.toResponse(await this.access.getCase(id));
  }

  async create(body: CreateCaseRequestDto): Promise<CaseResponseDto> {
    await this.access.assertContact(body.contactId);
    await this.access.assertMembers([
      body.counselorUserId,
      body.assistantUserId,
      body.supervisorUserId,
    ]);
    this.assertDates(body.startsOn, body.endsOn ?? null);
    const row = await this.cases.create({
      contactId: body.contactId,
      caseType: body.caseType,
      title: body.title.trim(),
      tier: body.tier,
      counselorUserId: body.counselorUserId,
      assistantUserId: body.assistantUserId ?? null,
      supervisorUserId: body.supervisorUserId ?? null,
      intake: body.intake ?? {},
      sessionsPerMonth: body.sessionsPerMonth,
      followUpsPerMonth: body.followUpsPerMonth,
      startsOn: body.startsOn,
      endsOn: body.endsOn ?? null,
    });
    await this.addEvent(row, CaseEventKind.CREATED, null, teamOf(row));
    return this.toResponse(row);
  }

  async update(id: string, body: UpdateCaseRequestDto) {
    const row = await this.openCase(id);
    if (body.title !== undefined) row.title = body.title.trim();
    if (body.intake !== undefined) row.intake = body.intake;
    return this.toResponse(await this.cases.save(row));
  }

  /** New counselor or team; history and promises stay on the file (19.12). */
  async transfer(id: string, body: TransferCaseRequestDto) {
    const row = await this.openCase(id);
    await this.access.assertMembers([
      body.counselorUserId,
      body.assistantUserId,
      body.supervisorUserId,
    ]);
    const before = teamOf(row);
    row.counselorUserId = body.counselorUserId;
    row.assistantUserId = body.assistantUserId ?? null;
    row.supervisorUserId = body.supervisorUserId ?? null;
    const saved = await this.cases.save(row);
    await this.addEvent(saved, CaseEventKind.TEAM_CHANGED, body.note, {
      before,
      after: teamOf(saved),
    });
    return this.toResponse(saved);
  }

  async suspend(id: string, body: SuspendCaseRequestDto) {
    const row = await this.openCase(id);
    if (row.status !== CaseStatus.ACTIVE) {
      throw AppException.badRequest(EDUCATION_MESSAGES.CASE_NOT_ACTIVE);
    }
    row.status = CaseStatus.SUSPENDED;
    row.suspendedUntil = body.until ?? null;
    const saved = await this.cases.save(row);
    await this.addEvent(saved, CaseEventKind.SUSPENDED, body.note, {
      until: saved.suspendedUntil,
    });
    return this.toResponse(saved);
  }

  async resume(id: string) {
    const row = await this.openCase(id);
    if (row.status !== CaseStatus.SUSPENDED) {
      throw AppException.badRequest(EDUCATION_MESSAGES.CASE_NOT_SUSPENDED);
    }
    row.status = CaseStatus.ACTIVE;
    row.suspendedUntil = null;
    const saved = await this.cases.save(row);
    await this.addEvent(saved, CaseEventKind.RESUMED, null, {});
    return this.toResponse(saved);
  }

  /** A new period on the same file (19.08). */
  async renew(id: string, body: RenewCaseRequestDto) {
    const row = await this.openCase(id);
    this.assertDates(row.startsOn, body.endsOn);
    const before = row.endsOn;
    row.endsOn = body.endsOn;
    const saved = await this.cases.save(row);
    await this.addEvent(saved, CaseEventKind.RENEWED, body.note, {
      before,
      after: saved.endsOn,
    });
    return this.toResponse(saved);
  }

  async changeTier(id: string, body: ChangeTierRequestDto) {
    const row = await this.openCase(id);
    const before = {
      tier: row.tier,
      sessionsPerMonth: row.sessionsPerMonth,
      followUpsPerMonth: row.followUpsPerMonth,
    };
    row.tier = body.tier;
    row.sessionsPerMonth = body.sessionsPerMonth;
    row.followUpsPerMonth = body.followUpsPerMonth;
    const saved = await this.cases.save(row);
    await this.addEvent(saved, CaseEventKind.TIER_CHANGED, body.note, {
      before,
      after: {
        tier: saved.tier,
        sessionsPerMonth: saved.sessionsPerMonth,
        followUpsPerMonth: saved.followUpsPerMonth,
      },
    });
    return this.toResponse(saved);
  }

  /** Closing keeps every record (19.14). */
  async close(id: string, body: CloseCaseRequestDto) {
    const row = await this.openCase(id);
    row.status = CaseStatus.CLOSED;
    row.closeReason = body.reason.trim();
    row.closedAt = new Date();
    const saved = await this.cases.save(row);
    await this.addEvent(saved, CaseEventKind.CLOSED, saved.closeReason, {});
    return this.toResponse(saved);
  }

  async events(id: string): Promise<CaseEventResponseDto[]> {
    const row = await this.access.getCase(id);
    const events = await this.log.listEvents(row.id);
    const userName = await this.access.userNames(
      events.map(event => event.userId)
    );
    return events.map(event =>
      CaseEventResponseDto.fromEntity(event, userName)
    );
  }

  /** The assistant's checklist for this file (22.10). */
  async checklist(id: string, body: ChecklistRequestDto) {
    const row = await this.openCase(id);
    const event = await this.addEvent(row, CaseEventKind.CHECKLIST, body.note, {
      items: body.items.map(item => ({ ...item })),
    });
    const userName = await this.access.userNames([event.userId]);
    return CaseEventResponseDto.fromEntity(event, userName);
  }

  private async openCase(id: string): Promise<ServiceCase> {
    const row = await this.access.getCase(id);
    if (row.status === CaseStatus.CLOSED) {
      throw AppException.badRequest(EDUCATION_MESSAGES.CASE_CLOSED);
    }
    return row;
  }

  private assertDates(startsOn: string, endsOn: string | null): void {
    if (endsOn && endsOn < startsOn) {
      throw AppException.badRequest(EDUCATION_MESSAGES.DATES_INVALID);
    }
  }

  private addEvent(
    row: ServiceCase,
    kind: CaseEventKind,
    note: string | null | undefined,
    data: Record<string, unknown>
  ) {
    return this.log.addEvent({
      caseId: row.id,
      kind,
      note: note?.trim() || null,
      userId: this.access.userId(),
      data,
    });
  }

  async toResponses(rows: ServiceCase[]): Promise<CaseResponseDto[]> {
    const [contactName, userName] = await Promise.all([
      this.access.contactNames(rows.map(row => row.contactId)),
      this.access.userNames(
        rows.flatMap(row => [
          row.counselorUserId,
          row.assistantUserId,
          row.supervisorUserId,
        ])
      ),
    ]);
    return rows.map(row =>
      CaseResponseDto.fromEntity(row, contactName(row.contactId), userName)
    );
  }

  private async toResponse(row: ServiceCase): Promise<CaseResponseDto> {
    return (await this.toResponses([row]))[0];
  }
}
