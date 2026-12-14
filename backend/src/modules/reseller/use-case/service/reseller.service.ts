import { AuditAction } from '@modules/base/audit/domain/enum';
import { AuditService } from '@modules/base/audit/use-case/service';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page } from '@modules/base/repository/domain/interface';
import {
  CONTACT_REFERENCE_PORT,
  ContactReferencePort,
} from '@modules/contact/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  RESELLER_AUDIT_ENTITY,
  RESELLER_CUSTOMERS_MAX,
  RESELLER_LIST_MAX,
  RESELLER_MESSAGES as M,
} from '../../domain/constant';
import { Reseller, ResellerCustomer } from '../../domain/entity';
import { RESELLER_STORE_PORT, ResellerStorePort } from '../../domain/interface';
import {
  AssignCustomerRequestDto,
  ContactResellerResponseDto,
  ResellerCustomerResponseDto,
  ResellerInvoiceQueryRequestDto,
  ResellerInvoiceResponseDto,
  ResellerRangeRequestDto,
  ResellerResponseDto,
  ResellerSummaryResponseDto,
  SaveResellerRequestDto,
} from '../dto';

import { ResellerFiguresService } from './reseller-figures.service';

/** Managers set up resellers and give them customers (25.10). */
@Injectable()
export class ResellerService {
  constructor(
    @Inject(RESELLER_STORE_PORT) private readonly store: ResellerStorePort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort,
    private readonly figures: ResellerFiguresService,
    private readonly audit: AuditService
  ) {}

  async list(): Promise<ResellerResponseDto[]> {
    const rows = await this.store
      .of(Reseller)
      .findAll({}, { createdAt: 'ASC' }, RESELLER_LIST_MAX);
    return this.describe(rows);
  }

  async save(
    id: string | null,
    input: SaveResellerRequestDto
  ): Promise<ResellerResponseDto> {
    const names = await this.contacts.findNames([input.contactId]);
    if (!names.has(input.contactId))
      throw AppException.notFound(M.CONTACT_NOT_FOUND);
    const taken = await this.store
      .of(Reseller)
      .findOne({ contactId: input.contactId });
    if (taken && taken.id !== id) throw AppException.conflict(M.ALREADY);
    const values = {
      contactId: input.contactId,
      region: input.region?.trim() || null,
      commissionRate: input.commissionRate,
      isActive: input.isActive,
      note: input.note?.trim() || null,
    };
    let row: Reseller;
    if (id) {
      row = await this.get(id);
      const before = { ...row };
      Object.assign(row, values);
      row = await this.store.of(Reseller).save(row);
      await this.audit.recordChanges(RESELLER_AUDIT_ENTITY, before, row);
    } else {
      row = await this.store.of(Reseller).create(values);
      await this.audit.recordEvent({
        entityType: RESELLER_AUDIT_ENTITY,
        entityId: row.id,
        action: AuditAction.CREATE,
      });
    }
    const [response] = await this.describe([row]);
    return response;
  }

  async customers(id: string): Promise<ResellerCustomerResponseDto[]> {
    return this.figures.customers(await this.get(id));
  }

  async assign(
    id: string,
    input: AssignCustomerRequestDto
  ): Promise<ResellerCustomerResponseDto[]> {
    const reseller = await this.get(id);
    if (reseller.contactId === input.contactId)
      throw AppException.badRequest(M.SELF_CUSTOMER);
    await this.place(reseller, input.contactId);
    return this.figures.customers(reseller);
  }

  /** Gives a customer to a reseller, moving them from another one. */
  async place(reseller: Reseller, contactId: string): Promise<void> {
    if (!(await this.contacts.exists(contactId)))
      throw AppException.notFound(M.CONTACT_NOT_FOUND);
    const customers = this.store.of(ResellerCustomer);
    const current = await customers.findOne({ contactId });
    if (current?.resellerId === reseller.id) return;
    const count = await customers.count({ resellerId: reseller.id });
    if (count >= RESELLER_CUSTOMERS_MAX)
      throw AppException.badRequest(M.TOO_MANY_CUSTOMERS);
    if (current) await customers.softDelete(current.id);
    const row = await customers.create({
      resellerId: reseller.id,
      contactId,
      assignedAt: new Date(),
    });
    await this.audit.recordEvent({
      entityType: RESELLER_AUDIT_ENTITY,
      entityId: row.id,
      action: AuditAction.CREATE,
    });
  }

  async release(contactId: string): Promise<void> {
    const row = await this.store.of(ResellerCustomer).findOne({ contactId });
    if (!row) throw AppException.notFound(M.CUSTOMER_NOT_FOUND);
    await this.store.of(ResellerCustomer).softDelete(row.id);
    await this.audit.recordEvent({
      entityType: RESELLER_AUDIT_ENTITY,
      entityId: row.id,
      action: AuditAction.DELETE,
    });
  }

  async summary(
    id: string,
    range: ResellerRangeRequestDto
  ): Promise<ResellerSummaryResponseDto> {
    return this.figures.summary(await this.get(id), range);
  }

  async invoices(
    id: string,
    query: ResellerInvoiceQueryRequestDto
  ): Promise<Page<ResellerInvoiceResponseDto>> {
    return this.figures.invoices(await this.get(id), query);
  }

  async ofContact(contactId: string): Promise<ContactResellerResponseDto> {
    if (!(await this.contacts.exists(contactId)))
      throw AppException.notFound(M.CONTACT_NOT_FOUND);
    const own = await this.store.of(Reseller).findOne({ contactId });
    const link = await this.store.of(ResellerCustomer).findOne({ contactId });
    const served = link
      ? await this.store.of(Reseller).findById(link.resellerId)
      : null;
    const described = await this.describe(
      [own, served].filter((row): row is Reseller => row !== null)
    );
    const byId = new Map(described.map(row => [row.id, row]));
    return {
      asReseller: own ? (byId.get(own.id) ?? null) : null,
      servedBy: served ? (byId.get(served.id) ?? null) : null,
    };
  }

  private async get(id: string): Promise<Reseller> {
    const row = await this.store.of(Reseller).findById(id);
    if (!row) throw AppException.notFound(M.NOT_FOUND);
    return row;
  }

  private async describe(rows: Reseller[]): Promise<ResellerResponseDto[]> {
    const names = await this.contacts.findNames(rows.map(row => row.contactId));
    return Promise.all(
      rows.map(async row => ({
        id: row.id,
        contactId: row.contactId,
        contactName: names.get(row.contactId) ?? null,
        region: row.region,
        commissionRate: row.commissionRate,
        isActive: row.isActive,
        note: row.note,
        customers: await this.store
          .of(ResellerCustomer)
          .count({ resellerId: row.id }),
      }))
    );
  }
}
