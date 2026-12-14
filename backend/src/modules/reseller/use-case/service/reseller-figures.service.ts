import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page } from '@modules/base/repository/domain/interface';
import {
  CONTACT_REFERENCE_PORT,
  ContactReferencePort,
} from '@modules/contact/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  MS_IN_DAY,
  RESELLER_CUSTOMERS_MAX,
  RESELLER_MAX_DAYS,
  RESELLER_MESSAGES as M,
} from '../../domain/constant';
import { Reseller, ResellerCustomer } from '../../domain/entity';
import {
  RESELLER_READER_PORT,
  RESELLER_STORE_PORT,
  ResellerReaderPort,
  ResellerStorePort,
} from '../../domain/interface';
import { commissionOf } from '../../domain/util';
import {
  ResellerCustomerResponseDto,
  ResellerInvoiceQueryRequestDto,
  ResellerInvoiceResponseDto,
  ResellerRangeRequestDto,
  ResellerSummaryResponseDto,
} from '../dto';

/**
 * What one reseller may see: their customers, those customers' invoices and
 * payments, and the commission on them. Staff and the portal share it.
 */
@Injectable()
export class ResellerFiguresService {
  constructor(
    @Inject(RESELLER_STORE_PORT) private readonly store: ResellerStorePort,
    @Inject(RESELLER_READER_PORT) private readonly reader: ResellerReaderPort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort
  ) {}

  async customers(reseller: Reseller): Promise<ResellerCustomerResponseDto[]> {
    const rows = await this.customerRows(reseller);
    const ids = rows.map(row => row.contactId);
    const names = await this.contacts.findNames(ids);
    const paid = new Map(
      (await this.reader.paidBy(ids)).map(row => [row.contactId, row.amount])
    );
    return rows.map(row => ({
      contactId: row.contactId,
      name: names.get(row.contactId) ?? null,
      assignedAt: row.assignedAt,
      paidTotal: paid.get(row.contactId) ?? 0,
    }));
  }

  async summary(
    reseller: Reseller,
    range: ResellerRangeRequestDto
  ): Promise<ResellerSummaryResponseDto> {
    const from = new Date(range.from);
    const to = new Date(new Date(range.to).getTime() + MS_IN_DAY);
    const days = (to.getTime() - from.getTime()) / MS_IN_DAY;
    if (!(days > 0) || days > RESELLER_MAX_DAYS)
      throw AppException.badRequest(M.RANGE_INVALID);
    const rows = await this.customerRows(reseller);
    const paid = await this.reader.paidBy(
      rows.map(row => row.contactId),
      { from, to }
    );
    const sales = paid.reduce((sum, row) => sum + row.amount, 0);
    return {
      region: reseller.region,
      commissionRate: reseller.commissionRate,
      customers: rows.length,
      payingCustomers: paid.filter(row => row.amount > 0).length,
      sales,
      commission: commissionOf(sales, reseller.commissionRate),
    };
  }

  async invoices(
    reseller: Reseller,
    query: ResellerInvoiceQueryRequestDto
  ): Promise<Page<ResellerInvoiceResponseDto>> {
    const rows = await this.customerRows(reseller);
    const page = await this.reader.invoicesOf(
      rows.map(row => row.contactId),
      query.toPageRequest()
    );
    const names = await this.contacts.findNames(
      page.items.map(item => item.contactId)
    );
    return {
      ...page,
      items: page.items.map(item => ({
        ...item,
        contactName: names.get(item.contactId) ?? null,
      })),
    };
  }

  private customerRows(reseller: Reseller): Promise<ResellerCustomer[]> {
    return this.store
      .of(ResellerCustomer)
      .findAll(
        { resellerId: reseller.id },
        { assignedAt: 'DESC' },
        RESELLER_CUSTOMERS_MAX
      );
  }
}
