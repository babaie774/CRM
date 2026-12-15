import { AuditService } from '@modules/base/audit/use-case/service';
import { todayDateOnly } from '@modules/base/core/domain/util';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page, PageRequest } from '@modules/base/repository/domain/interface';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  CONTACT_REFERENCE_PORT,
  ContactReferencePort,
} from '@modules/contact/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  FINANCE_AUDIT_CONTRACT,
  FINANCE_MESSAGES,
} from '../../domain/constant';
import { ContractLine, RecurringContract } from '../../domain/entity';
import { ContractStatus } from '../../domain/enum';
import {
  CONTRACT_REPOSITORY_TOKEN,
  ContractFilter,
  ContractRepositoryPort,
} from '../../domain/interface';
import {
  ContractResponseDto,
  ContractStatusRequestDto,
  SaveContractRequestDto,
} from '../dto';

const CLOSED = [ContractStatus.CANCELLED, ContractStatus.ENDED];

const periodAmountOf = (lines: ContractLine[]): number =>
  lines.reduce(
    (sum, line) =>
      sum +
      Math.max(
        Math.round(line.quantity * line.unitPrice) - line.discountAmount,
        0
      ),
    0
  );

const toLines = (input: SaveContractRequestDto): ContractLine[] =>
  input.lines.map(line => ({
    productId: line.productId ?? null,
    description: line.description.trim(),
    quantity: line.quantity,
    unitPrice: line.unitPrice,
    discountAmount: line.discountAmount ?? 0,
    taxRate: line.taxRate ?? null,
  }));

/** Recurring contracts: monthly, quarterly or yearly invoices (18.17). */
@Injectable()
export class ContractService {
  constructor(
    @Inject(CONTRACT_REPOSITORY_TOKEN)
    private readonly contracts: ContractRepositoryPort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort,
    private readonly audit: AuditService,
    private readonly context: RequestContextService
  ) {}

  async findPage(
    filter: ContractFilter,
    page: PageRequest
  ): Promise<Page<ContractResponseDto>> {
    const result = await this.contracts.findPage(filter, page);
    return { ...result, items: await this.toResponses(result.items) };
  }

  async getOne(id: string): Promise<ContractResponseDto> {
    return (await this.toResponses([await this.getById(id)]))[0];
  }

  async create(input: SaveContractRequestDto): Promise<ContractResponseDto> {
    await this.check(input);
    const contract = await this.contracts.create({
      ...this.valuesOf(input),
      status: ContractStatus.ACTIVE,
      nextInvoiceDate: input.startDate,
      ownerUserId: this.context.getUserId(),
    });
    return this.getOne(contract.id);
  }

  async update(
    id: string,
    input: SaveContractRequestDto
  ): Promise<ContractResponseDto> {
    const contract = await this.getOpen(id);
    await this.check(input);
    const before = { ...contract };
    Object.assign(contract, this.valuesOf(input));
    if (contract.invoiceCount === 0) contract.nextInvoiceDate = input.startDate;
    await this.contracts.save(contract);
    await this.audit.recordChanges(FINANCE_AUDIT_CONTRACT, before, contract);
    return this.getOne(id);
  }

  /** Pause, resume or cancel. A resumed contract does not bill the paused days. */
  async setStatus(
    id: string,
    input: ContractStatusRequestDto
  ): Promise<ContractResponseDto> {
    const contract = await this.getOpen(id);
    const before = { ...contract };
    const today = todayDateOnly();
    if (
      input.status === ContractStatus.ACTIVE &&
      contract.status === ContractStatus.PAUSED &&
      contract.nextInvoiceDate < today
    ) {
      contract.nextInvoiceDate = today;
    }
    contract.status = input.status;
    await this.contracts.save(contract);
    await this.audit.recordChanges(FINANCE_AUDIT_CONTRACT, before, contract);
    return this.getOne(id);
  }

  async getById(id: string): Promise<RecurringContract> {
    const contract = await this.contracts.findById(id);
    if (!contract) {
      throw AppException.notFound(FINANCE_MESSAGES.CONTRACT_NOT_FOUND);
    }
    return contract;
  }

  async getOpen(id: string): Promise<RecurringContract> {
    const contract = await this.getById(id);
    if (CLOSED.includes(contract.status)) {
      throw AppException.badRequest(FINANCE_MESSAGES.CONTRACT_CLOSED);
    }
    return contract;
  }

  async toResponses(
    contracts: RecurringContract[]
  ): Promise<ContractResponseDto[]> {
    const ids = contracts.flatMap(row =>
      row.serviceContactId
        ? [row.contactId, row.serviceContactId]
        : [row.contactId]
    );
    const names = await this.contacts.findNames([...new Set(ids)]);
    return contracts.map(row => ({
      id: row.id,
      title: row.title,
      contactId: row.contactId,
      contactName: names.get(row.contactId) ?? null,
      serviceContactId: row.serviceContactId,
      serviceContactName: row.serviceContactId
        ? (names.get(row.serviceContactId) ?? null)
        : null,
      period: row.period,
      status: row.status,
      startDate: row.startDate,
      endDate: row.endDate,
      nextInvoiceDate: row.nextInvoiceDate,
      periodAmount: periodAmountOf(row.lines),
      lines: row.lines,
      isAutoIssue: row.isAutoIssue,
      isSendPayLink: row.isSendPayLink,
      notes: row.notes,
      invoiceCount: row.invoiceCount,
      lastInvoiceId: row.lastInvoiceId,
      createdAt: row.createdAt.toISOString(),
    }));
  }

  private valuesOf(input: SaveContractRequestDto): Partial<RecurringContract> {
    return {
      title: input.title.trim(),
      contactId: input.contactId,
      serviceContactId: input.serviceContactId ?? null,
      period: input.period,
      startDate: input.startDate,
      endDate: input.endDate ?? null,
      lines: toLines(input),
      isAutoIssue: input.isAutoIssue,
      isSendPayLink: input.isSendPayLink,
      notes: input.notes?.trim() || null,
    };
  }

  private async check(input: SaveContractRequestDto): Promise<void> {
    if (input.endDate && input.endDate < input.startDate) {
      throw AppException.badRequest(FINANCE_MESSAGES.CONTRACT_DATES);
    }
    const ids = [input.contactId, input.serviceContactId].filter(
      (id): id is string => Boolean(id)
    );
    for (const id of ids) {
      if (!(await this.contacts.exists(id))) {
        throw AppException.badRequest(FINANCE_MESSAGES.CONTACT_NOT_FOUND);
      }
    }
  }
}
