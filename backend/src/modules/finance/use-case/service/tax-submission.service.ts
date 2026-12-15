import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page, PageRequest } from '@modules/base/repository/domain/interface';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  CONTACT_REFERENCE_PORT,
  ContactReferencePort,
} from '@modules/contact/use-case/port';
import {
  INVOICE_LEDGER_PORT,
  InvoiceLedgerPort,
  LedgerInvoice,
} from '@modules/invoice/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  FINANCE_ERROR_MAX_LENGTH,
  FINANCE_MESSAGES,
  TAX_INQUIRY_BATCH,
  TAX_INQUIRY_MAX_ATTEMPTS,
} from '../../domain/constant';
import { FinanceSettings, TaxSubmission } from '../../domain/entity';
import { TaxSubject, TaxSubmissionStatus } from '../../domain/enum';
import {
  FINANCE_SETTINGS_REPOSITORY_TOKEN,
  FinanceSettingsRepositoryPort,
  TAX_GATEWAY_PORT,
  TAX_SUBMISSION_REPOSITORY_TOKEN,
  TaxBridgeEndpoint,
  TaxGatewayPort,
  TaxSubmissionFilter,
  TaxSubmissionRepositoryPort,
} from '../../domain/interface';
import { buildTaxId, buildTaxPayload } from '../../domain/util';
import { TaxSubmissionResponseDto, toTaxResponse } from '../dto';

const SENDABLE = ['issued', 'partially_paid', 'paid'];
const CANCELLED = 'cancelled';
const OPEN_OR_DONE = [
  TaxSubmissionStatus.PENDING,
  TaxSubmissionStatus.ACCEPTED,
];

interface Ready {
  settings: FinanceSettings;
  endpoint: TaxBridgeEndpoint;
}

const errorText = (error: unknown): string =>
  (error instanceof Error ? error.message : String(error)).slice(
    0,
    FINANCE_ERROR_MAX_LENGTH
  );

/** Official invoices to the tax system through a bridge (18.18). */
@Injectable()
export class TaxSubmissionService {
  constructor(
    @Inject(TAX_SUBMISSION_REPOSITORY_TOKEN)
    private readonly submissions: TaxSubmissionRepositoryPort,
    @Inject(FINANCE_SETTINGS_REPOSITORY_TOKEN)
    private readonly settings: FinanceSettingsRepositoryPort,
    @Inject(TAX_GATEWAY_PORT) private readonly gateway: TaxGatewayPort,
    @Inject(INVOICE_LEDGER_PORT) private readonly ledger: InvoiceLedgerPort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort,
    private readonly context: RequestContextService
  ) {}

  async findPage(
    filter: TaxSubmissionFilter,
    page: PageRequest
  ): Promise<Page<TaxSubmissionResponseDto>> {
    const result = await this.submissions.findPage(filter, page);
    return { ...result, items: result.items.map(toTaxResponse) };
  }

  async findForInvoice(invoiceId: string): Promise<TaxSubmissionResponseDto[]> {
    return (await this.submissions.findForInvoice(invoiceId)).map(
      toTaxResponse
    );
  }

  async send(invoiceId: string): Promise<TaxSubmissionResponseDto> {
    const ready = await this.getReady();
    const invoice = await this.getInvoice(invoiceId);
    if (!SENDABLE.includes(invoice.status)) {
      throw AppException.badRequest(FINANCE_MESSAGES.TAX_INVOICE_STATUS);
    }
    const earlier = await this.submissions.findForInvoice(invoiceId);
    if (
      earlier.some(
        row =>
          row.subject === TaxSubject.ORIGINAL &&
          OPEN_OR_DONE.includes(row.status)
      )
    ) {
      throw AppException.badRequest(FINANCE_MESSAGES.TAX_ALREADY_SENT);
    }
    return this.submit(ready, invoice, TaxSubject.ORIGINAL, null);
  }

  /** The tax system keeps accepted invoices: a CRM cancellation is sent too. */
  async cancel(invoiceId: string): Promise<TaxSubmissionResponseDto> {
    const ready = await this.getReady();
    const invoice = await this.getInvoice(invoiceId);
    const earlier = await this.submissions.findForInvoice(invoiceId);
    const accepted = earlier.find(
      row =>
        row.subject === TaxSubject.ORIGINAL &&
        row.status === TaxSubmissionStatus.ACCEPTED
    );
    const isCancelSent = earlier.some(
      row =>
        row.subject === TaxSubject.CANCELLATION &&
        OPEN_OR_DONE.includes(row.status)
    );
    if (invoice.status !== CANCELLED || !accepted || isCancelSent) {
      throw AppException.badRequest(FINANCE_MESSAGES.TAX_CANCEL_NEEDS_ACCEPTED);
    }
    return this.submit(ready, invoice, TaxSubject.CANCELLATION, accepted.taxId);
  }

  async check(id: string): Promise<TaxSubmissionResponseDto> {
    const row = await this.submissions.findById(id);
    if (!row) throw AppException.notFound(FINANCE_MESSAGES.TAX_NOT_FOUND);
    const endpoint = await this.settings.findTaxEndpoint();
    if (!endpoint)
      throw AppException.badRequest(FINANCE_MESSAGES.TAX_NOT_READY);
    return toTaxResponse(await this.inquire(row, endpoint));
  }

  /** The worker's run for the current tenant. */
  async checkPending(): Promise<number> {
    const endpoint = await this.settings.findTaxEndpoint();
    if (!endpoint) return 0;
    const rows = await this.submissions.findPending(TAX_INQUIRY_BATCH);
    for (const row of rows) await this.inquire(row, endpoint);
    return rows.length;
  }

  private async inquire(
    row: TaxSubmission,
    endpoint: TaxBridgeEndpoint
  ): Promise<TaxSubmission> {
    if (row.status !== TaxSubmissionStatus.PENDING || !row.referenceNumber) {
      return row;
    }
    row.checkedAt = new Date();
    row.checkCount += 1;
    try {
      const answer = await this.gateway.inquire(endpoint, row.referenceNumber);
      if (answer.status !== 'pending') {
        row.status =
          answer.status === 'accepted'
            ? TaxSubmissionStatus.ACCEPTED
            : TaxSubmissionStatus.REJECTED;
      }
      row.errors = answer.errors;
    } catch (error) {
      row.errors = errorText(error);
    }
    if (
      row.status === TaxSubmissionStatus.PENDING &&
      row.checkCount >= TAX_INQUIRY_MAX_ATTEMPTS
    ) {
      row.status = TaxSubmissionStatus.FAILED;
    }
    return this.submissions.save(row);
  }

  private async submit(
    ready: Ready,
    invoice: LedgerInvoice,
    subject: TaxSubject,
    referenceTaxId: string | null
  ): Promise<TaxSubmissionResponseDto> {
    const buyer = await this.contacts.findBillingInfo(invoice.contactId);
    const serial = await this.settings.nextTaxSerial();
    const issuedAt = new Date(`${invoice.issueDate}T12:00:00`);
    const taxId = buildTaxId(
      ready.settings.taxMemoryId as string,
      issuedAt,
      serial
    );
    const payload = buildTaxPayload({
      taxId,
      subject,
      referenceTaxId,
      invoice: { ...invoice, issuedAt },
      seller: {
        economicCode: ready.settings.economicCode as string,
        serviceId: ready.settings.taxServiceId as string,
      },
      buyer: {
        isOrganization: buyer?.isOrganization ?? false,
        nationalId: buyer?.nationalId ?? null,
      },
    });
    const base = {
      invoiceId: invoice.id,
      invoiceNumber: invoice.number,
      subject,
      taxId,
      sentAt: new Date(),
      sentBy: this.context.getUserId(),
    };
    try {
      const sent = await this.gateway.send(ready.endpoint, taxId, payload);
      return toTaxResponse(
        await this.submissions.create({
          ...base,
          status: TaxSubmissionStatus.PENDING,
          referenceNumber: sent.referenceNumber,
        })
      );
    } catch (error) {
      return toTaxResponse(
        await this.submissions.create({
          ...base,
          status: TaxSubmissionStatus.FAILED,
          errors: errorText(error),
        })
      );
    }
  }

  private async getReady(): Promise<Ready> {
    const settings = await this.settings.find();
    const endpoint = await this.settings.findTaxEndpoint();
    if (
      !settings?.isTaxEnabled ||
      !settings.economicCode ||
      !settings.taxMemoryId ||
      !settings.taxServiceId ||
      !endpoint
    ) {
      throw AppException.badRequest(FINANCE_MESSAGES.TAX_NOT_READY);
    }
    return { settings, endpoint };
  }

  private async getInvoice(id: string): Promise<LedgerInvoice> {
    const invoice = await this.ledger.findInvoice(id);
    if (!invoice)
      throw AppException.notFound(FINANCE_MESSAGES.INVOICE_NOT_FOUND);
    return invoice;
  }
}
