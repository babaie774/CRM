import { AppException } from '@modules/base/error-monitoring/domain/exception';
import {
  CONTACT_INTAKE_PORT,
  ContactIntakePort,
} from '@modules/contact/use-case/port';
import { LeadChannel } from '@modules/lead/domain/enum';
import {
  LEAD_MANAGEMENT_PORT,
  LeadManagementPort,
} from '@modules/lead/use-case/port';
import {
  TASK_CREATION_PORT,
  TaskCreationPort,
} from '@modules/task/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  CALL_BANK_MESSAGES as MSG,
  LEAD_SOURCE,
  MS_IN_DAY,
} from '../../domain/constant';
import { CallBankRecord, CallList } from '../../domain/entity';
import {
  BANK_RECORD_REPOSITORY_TOKEN,
  BankRecordRepositoryPort,
  OutcomeCode,
  RecordData,
} from '../../domain/interface';
import { cut, missingFields, outcomeState } from '../../domain/util';
import { ResultResponseDto, SaveResultRequestDto } from '../dto';

import { CallListService } from './call-list.service';
import { CallQueueService } from './call-queue.service';

const RELATED_TYPE = 'call_bank_record';

/** A result code and what it sets off: queue, closing, sales, task, do-not-call (27.06, 27.07, 27.10). */
@Injectable()
export class CallResultService {
  constructor(
    @Inject(BANK_RECORD_REPOSITORY_TOKEN)
    private readonly records: BankRecordRepositoryPort,
    @Inject(LEAD_MANAGEMENT_PORT) private readonly leads: LeadManagementPort,
    @Inject(TASK_CREATION_PORT) private readonly tasks: TaskCreationPort,
    @Inject(CONTACT_INTAKE_PORT) private readonly contacts: ContactIntakePort,
    private readonly queue: CallQueueService,
    private readonly lists: CallListService
  ) {}

  async save(
    id: string,
    body: SaveResultRequestDto
  ): Promise<ResultResponseDto> {
    const row = await this.queue.get(id);
    this.queue.assertMine(row);
    const list = await this.lists.get(row.listId);
    const code = list.codes.find(item => item.key === body.code);
    if (!code) throw AppException.badRequest(MSG.CODE_INVALID);
    this.mergeData(row, list, body);
    if (code.isToSales) this.assertQualified(row, list);
    const now = new Date();
    Object.assign(row, outcomeState(code, now), {
      attempts: row.attempts + 1,
      lastCode: code.key,
      lastCalledAt: now,
      lastCalledBy: this.queue.userId(),
      lockedByUserId: null,
      lockedUntil: null,
    });
    await this.records.addAttempt({
      recordId: row.id,
      listId: row.listId,
      userId: this.queue.userId(),
      code: code.key,
      codeLabel: code.label,
      note: body.note?.trim() || null,
      round: row.round,
    });
    if (code.isDoNotContact) await this.block(row, code);
    if (code.isToSales) row.leadId = await this.toSales(row, list);
    const taskId = await this.followUp(row, code, now);
    await this.records.save(row);
    return {
      record: (await this.queue.detail(row.id)).record,
      leadId: row.leadId,
      taskId,
    };
  }

  private mergeData(
    row: CallBankRecord,
    list: CallList,
    body: SaveResultRequestDto
  ): void {
    const keys = new Set(list.fields.map(field => field.key));
    const data: RecordData = { ...row.data };
    for (const [key, value] of Object.entries(body.data ?? {})) {
      if (!keys.has(key)) continue;
      const text = cut(value);
      if (text) data[key] = text;
      else delete data[key];
    }
    row.data = data;
    const name = cut(body.name);
    if (name) row.name = name;
  }

  private assertQualified(row: CallBankRecord, list: CallList): void {
    const missing = missingFields(list.kind, list.fields, row.data);
    if (missing.length) {
      throw AppException.badRequest(
        `${MSG.QUALIFY_REQUIRED}: ${missing.map(field => field.label).join(MSG.LIST_SEPARATOR)}`
      );
    }
  }

  private async block(row: CallBankRecord, code: OutcomeCode): Promise<void> {
    await this.records.addDnc({
      phone: row.phone,
      reason: code.label,
      userId: this.queue.userId(),
    });
    await this.contacts.markDoNotContact(row.phone);
  }

  /** The row becomes a contact and a lead; warm lists need no checking first (27.01). */
  private async toSales(row: CallBankRecord, list: CallList): Promise<string> {
    const need = list.fields
      .filter(field => row.data[field.key])
      .map(field => `${field.label}: ${row.data[field.key]}`)
      .join(MSG.LIST_SEPARATOR);
    const leadId = await this.leads.register(
      {
        name: row.name ?? row.phone,
        phone: row.phone,
        source: LEAD_SOURCE,
        city: row.city ?? undefined,
        need: need || undefined,
      },
      LeadChannel.CALL
    );
    if (list.isAssignToCaller) {
      await this.leads.assignBySystem(leadId, this.queue.userId(), list.name);
    }
    return leadId;
  }

  private async followUp(
    row: CallBankRecord,
    code: OutcomeCode,
    now: Date
  ): Promise<string | null> {
    if (code.taskInDays === null) return null;
    return this.tasks.createForSystem({
      title: `${MSG.FOLLOW_UP_TITLE}: ${row.name ?? row.phone}`,
      description: [code.label, row.phone].join(MSG.LIST_SEPARATOR),
      dueAt: new Date(now.getTime() + code.taskInDays * MS_IN_DAY),
      assigneeUserId: this.queue.userId(),
      relatedType: RELATED_TYPE,
      relatedId: row.id,
    });
  }
}
