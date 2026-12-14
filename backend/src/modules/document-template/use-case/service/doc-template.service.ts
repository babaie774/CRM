import { AuditAction } from '@modules/base/audit/domain/enum';
import { AuditService } from '@modules/base/audit/use-case/service';
import { TENANT_WIDE_ROLES } from '@modules/base/auth/domain/constant';
import { RoleType } from '@modules/base/auth/domain/enum';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Inject, Injectable } from '@nestjs/common';

import {
  DOC_FIELDS,
  DOC_TEMPLATE_MESSAGES as M,
  DT_AUDIT_TYPE,
  DT_LIST_MAX,
  PERIOD_LABELS,
} from '../../domain/constant';
import { DocTemplate } from '../../domain/entity';
import { DocTemplateKind } from '../../domain/enum';
import {
  DOC_DATA_READER_PORT,
  DocDataReaderPort,
  DT_STORE_PORT,
  DocTemplateStorePort,
  RawItem,
  RawRecord,
  RawRow,
} from '../../domain/interface';
import {
  fillTemplate,
  firstOf,
  ItemCells,
  printAmount,
  printDate,
  printText,
} from '../../domain/util';
import {
  DocFieldResponseDto,
  DocTemplateResponseDto,
  RenderedDocResponseDto,
  SaveDocTemplateRequestDto,
} from '../dto';

type Values = Record<string, string>;

const toResponse = (row: DocTemplate): DocTemplateResponseDto => ({
  id: row.id,
  name: row.name,
  kind: row.kind,
  body: row.body,
  logoData: row.logoData,
  isDefault: row.isDefault,
  updatedAt: row.updatedAt,
});

const toCells = (item: RawItem): ItemCells => ({
  description: item.description,
  quantity: printAmount(item.quantity),
  unitPrice: printAmount(item.unitPrice),
  discount: printAmount(item.discountAmount),
  tax: printAmount(item.taxAmount),
  total: printAmount(item.lineTotal),
});

const businessValues = (row: RawRow): Values => ({
  'business.name': printText(row.name),
  'business.legal_name': printText(row.legal_name || row.name),
  'business.economic_code': printText(row.economic_code),
  'business.national_id': printText(row.national_id),
  'business.phone': printText(row.phone),
  'business.address': printText(row.address),
  today: printDate(new Date()),
});

const contactValues = (row: RawRow | null): Values =>
  row
    ? {
        'contact.name': printText(row.name),
        'contact.phone': printText(row.primary_phone),
        'contact.national_id': printText(row.national_id),
        'contact.email': firstOf(row.emails),
        'contact.city': printText(row.city),
        'contact.address': printText(row.address),
      }
    : {};

const invoiceValues = ({ row }: RawRecord): Values => ({
  'invoice.number': printText(row.number),
  'invoice.kind': row.kind === 'quote' ? M.KIND_QUOTE : M.KIND_INVOICE,
  'invoice.issue_date': printDate(row.issue_date),
  'invoice.due_date': printDate(row.due_date),
  'invoice.subtotal': printAmount(row.subtotal),
  'invoice.discount': printAmount(row.discount_total),
  'invoice.tax': printAmount(row.tax_total),
  'invoice.total': printAmount(row.total),
  'invoice.paid': printAmount(row.paid_total),
  'invoice.remaining': printAmount(
    Number(row.total ?? 0) - Number(row.paid_total ?? 0)
  ),
  'invoice.notes': printText(row.notes),
});

const contractValues = ({ row }: RawRecord): Values => ({
  'contract.title': printText(row.title),
  'contract.period': PERIOD_LABELS[String(row.period)] ?? '',
  'contract.start_date': printDate(row.start_date),
  'contract.end_date': printDate(row.end_date),
  'contract.notes': printText(row.notes),
});

const COLUMNS = {
  description: M.COL_DESCRIPTION,
  quantity: M.COL_QUANTITY,
  unitPrice: M.COL_UNIT_PRICE,
  discount: M.COL_DISCOUNT,
  tax: M.COL_TAX,
  total: M.COL_TOTAL,
};

/** Document templates and printing them from a record (25.01). */
@Injectable()
export class DocTemplateService {
  constructor(
    @Inject(DT_STORE_PORT) private readonly store: DocTemplateStorePort,
    @Inject(DOC_DATA_READER_PORT) private readonly reader: DocDataReaderPort,
    private readonly audit: AuditService,
    private readonly context: RequestContextService
  ) {}

  async list(kind?: DocTemplateKind): Promise<DocTemplateResponseDto[]> {
    const rows = await this.store
      .of(DocTemplate)
      .findAll(kind ? { kind } : {}, { name: 'ASC' }, DT_LIST_MAX);
    return rows
      .sort((a, b) => Number(b.isDefault) - Number(a.isDefault))
      .map(toResponse);
  }

  async get(id: string): Promise<DocTemplateResponseDto> {
    return toResponse(await this.find(id));
  }

  fields(kind: DocTemplateKind): DocFieldResponseDto[] {
    return DOC_FIELDS[kind];
  }

  async save(
    id: string | null,
    input: SaveDocTemplateRequestDto
  ): Promise<DocTemplateResponseDto> {
    const table = this.store.of(DocTemplate);
    const values = {
      name: input.name.trim(),
      kind: input.kind,
      body: input.body,
      logoData: input.logoData ?? null,
      isDefault: input.isDefault,
    };
    let row: DocTemplate;
    if (id) {
      row = await this.find(id);
      const before = { id: row.id, name: row.name, body: row.body };
      Object.assign(row, values);
      row = await table.save(row);
      const after = { id: row.id, name: row.name, body: row.body };
      await this.audit.recordChanges(DT_AUDIT_TYPE, before, after);
    } else {
      row = await table.create(values);
      await this.audit.recordEvent({
        entityType: DT_AUDIT_TYPE,
        entityId: row.id,
        action: AuditAction.CREATE,
      });
    }
    if (row.isDefault) await this.clearOtherDefaults(row);
    return toResponse(row);
  }

  async remove(id: string): Promise<void> {
    await this.find(id);
    await this.store.of(DocTemplate).softDelete(id);
    await this.audit.recordEvent({
      entityType: DT_AUDIT_TYPE,
      entityId: id,
      action: AuditAction.DELETE,
    });
  }

  async render(id: string, recordId: string): Promise<RenderedDocResponseDto> {
    const template = await this.find(id);
    const owner = this.ownerFilter();
    const values: Values = businessValues(await this.reader.business());
    let items: ItemCells[] | null = null;
    let contactId: string | null = recordId;
    if (template.kind !== DocTemplateKind.CONTACT) {
      const record =
        template.kind === DocTemplateKind.INVOICE
          ? await this.reader.invoice(recordId, owner)
          : await this.reader.contract(recordId, owner);
      if (!record) throw AppException.notFound(M.RECORD_NOT_FOUND);
      Object.assign(
        values,
        template.kind === DocTemplateKind.INVOICE
          ? invoiceValues(record)
          : contractValues(record)
      );
      items = record.items.map(toCells);
      contactId = record.contactId;
    }
    // The record itself was checked; its customer is printed whoever owns them.
    const contact = contactId
      ? await this.reader.contact(
          contactId,
          template.kind === DocTemplateKind.CONTACT ? owner : undefined
        )
      : null;
    if (template.kind === DocTemplateKind.CONTACT && !contact) {
      throw AppException.notFound(M.RECORD_NOT_FOUND);
    }
    Object.assign(values, contactValues(contact));
    return {
      name: template.name,
      logoData: template.logoData,
      sections: fillTemplate(template.body, values, items),
      columns: COLUMNS,
    };
  }

  private ownerFilter(): string | undefined {
    const role = this.context.getActor().role as RoleType;
    return TENANT_WIDE_ROLES.includes(role)
      ? undefined
      : this.context.getUserId();
  }

  private async find(id: string): Promise<DocTemplate> {
    const row = await this.store.of(DocTemplate).findById(id);
    if (!row) throw AppException.notFound(M.NOT_FOUND);
    return row;
  }

  private async clearOtherDefaults(row: DocTemplate): Promise<void> {
    const table = this.store.of(DocTemplate);
    const others = await table.findAll(
      { kind: row.kind, isDefault: true },
      undefined,
      DT_LIST_MAX
    );
    for (const other of others.filter(item => item.id !== row.id)) {
      other.isDefault = false;
      await table.save(other);
    }
  }
}
