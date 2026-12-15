import { randomBytes } from 'node:crypto';

import { ENVIRONMENT_CONFIG_KEY } from '@modules/base/core/domain/constant';
import { Environment } from '@modules/base/core/domain/interface';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  MESSAGE_SENDER_PORT,
  MessageSenderPort,
} from '@modules/communication/use-case/port';
import {
  CONTACT_REFERENCE_PORT,
  ContactReferencePort,
} from '@modules/contact/use-case/port';
import {
  INVOICE_LEDGER_PORT,
  InvoiceLedgerPort,
  LedgerInvoice,
} from '@modules/invoice/use-case/port';
import {
  TENANT_LOOKUP_PORT,
  TenantLookupPort,
} from '@modules/tenant/use-case/port';

import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import {
  FINANCE_MESSAGES,
  PAY_LINK_PATH,
  PAY_LINK_TOKEN_BYTES,
  PAY_LINK_VALID_DAYS,
  RIALS_PER_TOMAN,
} from '../../domain/constant';
import { PayLink } from '../../domain/entity';
import { PayLinkStatus } from '../../domain/enum';
import {
  FINANCE_SETTINGS_REPOSITORY_TOKEN,
  FinanceSettingsRepositoryPort,
  PAY_LINK_REPOSITORY_TOKEN,
  PayLinkRepositoryPort,
} from '../../domain/interface';
import { PayLinkResponseDto, toPayLinkResponse } from '../dto';

const DAY_MS = 86_400_000;
/** Invoice statuses that can still take money. */
const PAYABLE = ['issued', 'partially_paid'];

export interface NewPayLink {
  invoiceId: string;
  installmentId?: string | null;
  isSendSms?: boolean;
  phone?: string;
}

/** Online payment links for invoices and installments, sent by SMS (18.16). */
@Injectable()
export class PayLinkService {
  private readonly webUrl: string;

  constructor(
    @Inject(PAY_LINK_REPOSITORY_TOKEN)
    private readonly links: PayLinkRepositoryPort,
    @Inject(FINANCE_SETTINGS_REPOSITORY_TOKEN)
    private readonly settings: FinanceSettingsRepositoryPort,
    @Inject(INVOICE_LEDGER_PORT) private readonly ledger: InvoiceLedgerPort,
    @Inject(MESSAGE_SENDER_PORT) private readonly sender: MessageSenderPort,
    @Inject(TENANT_LOOKUP_PORT) private readonly tenants: TenantLookupPort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort,
    private readonly context: RequestContextService,
    config: ConfigService
  ) {
    this.webUrl = config
      .getOrThrow<Environment>(ENVIRONMENT_CONFIG_KEY)
      .app.webUrl.replace(/\/+$/, '');
  }

  urlOf(token: string): string {
    return `${this.webUrl}${PAY_LINK_PATH}/${token}`;
  }

  async findForInvoice(invoiceId: string): Promise<PayLinkResponseDto[]> {
    const rows = await this.links.findForInvoice(invoiceId);
    return rows.map(row => toPayLinkResponse(row, this.urlOf(row.token)));
  }

  async create(input: NewPayLink): Promise<PayLinkResponseDto> {
    const settings = await this.settings.find();
    if (!settings?.merchantId) {
      throw AppException.badRequest(FINANCE_MESSAGES.ONLINE_NOT_READY);
    }
    const invoice = await this.ledger.findInvoice(input.invoiceId);
    if (!invoice)
      throw AppException.notFound(FINANCE_MESSAGES.INVOICE_NOT_FOUND);
    if (!PAYABLE.includes(invoice.status)) {
      throw AppException.badRequest(FINANCE_MESSAGES.INVOICE_NOT_PAYABLE);
    }
    const amount = await this.amountOf(invoice, input.installmentId ?? null);
    let link = await this.links.create({
      invoiceId: invoice.id,
      installmentId: input.installmentId ?? null,
      invoiceNumber: invoice.number,
      amount,
      token: randomBytes(PAY_LINK_TOKEN_BYTES).toString('base64url'),
      status: PayLinkStatus.OPEN,
      expiresAt: new Date(Date.now() + PAY_LINK_VALID_DAYS * DAY_MS),
      createdBy: this.context.getUserId(),
    });
    if (input.isSendSms) {
      link = await this.send(link, invoice, settings.legalName, input.phone);
    }
    return toPayLinkResponse(link, this.urlOf(link.token));
  }

  async cancel(id: string): Promise<PayLinkResponseDto> {
    const link = await this.links.findById(id);
    if (!link) throw AppException.notFound(FINANCE_MESSAGES.PAY_LINK_NOT_FOUND);
    if (link.status !== PayLinkStatus.OPEN) {
      throw AppException.badRequest(FINANCE_MESSAGES.PAY_LINK_NOT_OPEN);
    }
    link.status = PayLinkStatus.CANCELLED;
    const saved = await this.links.save(link);
    return toPayLinkResponse(saved, this.urlOf(saved.token));
  }

  private async amountOf(
    invoice: LedgerInvoice,
    installmentId: string | null
  ): Promise<number> {
    if (!installmentId) {
      const balance = invoice.total - invoice.paidTotal;
      if (balance <= 0) {
        throw AppException.badRequest(FINANCE_MESSAGES.INVOICE_NOT_PAYABLE);
      }
      return balance;
    }
    const installments = await this.ledger.findInstallments(invoice.id);
    const installment = installments.find(row => row.id === installmentId);
    if (!installment) {
      throw AppException.notFound(FINANCE_MESSAGES.INSTALLMENT_NOT_FOUND);
    }
    const remaining = installment.amount - installment.paidAmount;
    if (remaining <= 0) {
      throw AppException.badRequest(FINANCE_MESSAGES.INSTALLMENT_PAID);
    }
    return remaining;
  }

  private async send(
    link: PayLink,
    invoice: LedgerInvoice,
    legalName: string | null,
    phone: string | undefined
  ): Promise<PayLink> {
    const to =
      phone ??
      (await this.contacts.findMessagingInfo(invoice.contactId))?.phone;
    if (!to) throw AppException.badRequest(FINANCE_MESSAGES.NO_PHONE);
    const business =
      legalName ??
      (await this.tenants.findAccessById(this.context.getTenantId()))?.name ??
      '';
    const toman = Math.round(link.amount / RIALS_PER_TOMAN).toLocaleString(
      'fa-IR'
    );
    await this.sender.sendSms({
      phone: to,
      text: FINANCE_MESSAGES.PAY_SMS_TEXT(
        business,
        String(invoice.number),
        toman,
        this.urlOf(link.token)
      ),
      relatedType: 'invoice',
      relatedId: invoice.id,
    });
    link.sentTo = to;
    return this.links.save(link);
  }
}
