import { AuditAction } from '@modules/base/audit/domain/enum';
import { AuditService } from '@modules/base/audit/use-case/service';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page, PageRequest } from '@modules/base/repository/domain/interface';
import { containsText } from '@modules/base/repository/domain/type';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  CONTACT_REFERENCE_PORT,
  ContactReferencePort,
} from '@modules/contact/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  EXT_AUDIT_RECORD,
  EXTENSIBILITY_MESSAGES as MSG,
} from '../../domain/constant';
import { ObjectRecord, ObjectType } from '../../domain/entity';
import { EXT_STORE_PORT, ExtStorePort } from '../../domain/interface';
import { canMoveState, checkRecordData } from '../../domain/util';
import {
  ObjectRecordResponseDto,
  RecordQueryRequestDto,
  SaveRecordRequestDto,
  toRecord,
} from '../dto';

import { ObjectTypeService } from './object-type.service';

/** Records of the business's own types, with life cycle and access (24.01). */
@Injectable()
export class ObjectRecordService {
  constructor(
    @Inject(EXT_STORE_PORT) private readonly store: ExtStorePort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort,
    private readonly types: ObjectTypeService,
    private readonly audit: AuditService,
    private readonly context: RequestContextService
  ) {}

  private get records() {
    return this.store.of(ObjectRecord);
  }

  async findPage(
    typeKey: string,
    query: RecordQueryRequestDto,
    page: PageRequest
  ): Promise<Page<ObjectRecordResponseDto>> {
    const type = await this.types.viewable(typeKey);
    const search = query.search?.trim();
    const result = await this.records.findPage(
      {
        typeId: type.id,
        ...(query.state ? { state: query.state } : {}),
        ...(query.contactId ? { contactId: query.contactId } : {}),
        ...(search ? { title: containsText(search) } : {}),
      },
      page
    );
    return { ...result, items: await this.toResponses(result.items) };
  }

  async getOne(typeKey: string, id: string): Promise<ObjectRecordResponseDto> {
    const type = await this.types.viewable(typeKey);
    return (await this.toResponses([await this.find(type, id)]))[0];
  }

  async create(
    typeKey: string,
    input: SaveRecordRequestDto
  ): Promise<ObjectRecordResponseDto> {
    const type = await this.types.editable(typeKey);
    const record = await this.createFor(type, input, false);
    return (await this.toResponses([record]))[0];
  }

  /** Also used by the portal's request forms (24.11). */
  async createFor(
    type: ObjectType,
    input: SaveRecordRequestDto,
    isFromPortal: boolean
  ): Promise<ObjectRecord> {
    const data = this.checkData(type, input.data);
    if (!isFromPortal) await this.checkContact(input.contactId ?? null);
    const record = await this.records.create({
      typeId: type.id,
      title: input.title.trim(),
      data,
      state: type.initialState,
      contactId: input.contactId ?? null,
      ownerUserId: isFromPortal ? null : this.context.getUserId(),
      isFromPortal,
    });
    await this.audit.recordChanges(EXT_AUDIT_RECORD, {}, record);
    return record;
  }

  async update(
    typeKey: string,
    id: string,
    input: SaveRecordRequestDto
  ): Promise<ObjectRecordResponseDto> {
    const type = await this.types.editable(typeKey);
    const record = await this.find(type, id);
    const before = { ...record };
    await this.checkContact(input.contactId ?? null);
    Object.assign(record, {
      title: input.title.trim(),
      data: this.checkData(type, input.data),
      contactId: input.contactId ?? null,
    });
    const saved = await this.records.save(record);
    await this.audit.recordChanges(EXT_AUDIT_RECORD, before, saved);
    return (await this.toResponses([saved]))[0];
  }

  async move(
    typeKey: string,
    id: string,
    state: string
  ): Promise<ObjectRecordResponseDto> {
    const type = await this.types.editable(typeKey);
    const record = await this.find(type, id);
    if (!canMoveState(type.states, record.state, state)) {
      throw AppException.badRequest(MSG.STATE_MOVE_NOT_ALLOWED);
    }
    const before = { ...record };
    record.state = state;
    const saved = await this.records.save(record);
    await this.audit.recordChanges(EXT_AUDIT_RECORD, before, saved);
    return (await this.toResponses([saved]))[0];
  }

  async remove(typeKey: string, id: string): Promise<void> {
    const type = await this.types.editable(typeKey);
    const record = await this.find(type, id);
    await this.records.softDelete(record.id);
    await this.audit.recordEvent({
      entityType: EXT_AUDIT_RECORD,
      entityId: record.id,
      action: AuditAction.DELETE,
    });
  }

  async toResponses(rows: ObjectRecord[]): Promise<ObjectRecordResponseDto[]> {
    const ids = rows.flatMap(row => (row.contactId ? [row.contactId] : []));
    const names = ids.length > 0 ? await this.contacts.findNames(ids) : null;
    return rows.map(row =>
      toRecord(row, row.contactId ? (names?.get(row.contactId) ?? null) : null)
    );
  }

  private async find(type: ObjectType, id: string): Promise<ObjectRecord> {
    const record = await this.records.findOne({ id, typeId: type.id });
    if (!record) throw AppException.notFound(MSG.RECORD_NOT_FOUND);
    return record;
  }

  private checkData(type: ObjectType, input: Record<string, unknown>) {
    const result = checkRecordData(type.fields, input);
    if (result.invalid.length > 0) {
      throw AppException.badRequest(
        MSG.RECORD_DATA_INVALID(result.invalid.join(MSG.LIST_SEPARATOR))
      );
    }
    return result.data;
  }

  private async checkContact(contactId: string | null): Promise<void> {
    if (contactId && !(await this.contacts.exists(contactId))) {
      throw AppException.badRequest(MSG.CONTACT_NOT_FOUND);
    }
  }
}
