import { AppException } from '@modules/base/error-monitoring/domain/exception';
import {
  ONLINE_PAYMENT_CLIENT,
  OnlinePaymentClientPort,
} from '@modules/base/payment/domain/interface';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  INVOICE_LEDGER_PORT,
  InvoiceLedgerPort,
} from '@modules/invoice/use-case/port';
import {
  TENANT_LOOKUP_PORT,
  TenantLookupPort,
} from '@modules/tenant/use-case/port';

import { Inject, Injectable, Logger } from '@nestjs/common';

import { FINANCE_MESSAGES, PAY_CALLBACK_OK } from '../../domain/constant';
import { PayLink } from '../../domain/entity';
import { PayLinkStatus } from '../../domain/enum';
import {
  PUBLIC_PAY_LINK_REPOSITORY_TOKEN,
  PublicPayLinkRepositoryPort,
} from '../../domain/interface';
import {
  PayStartResponseDto,
  PublicPayLinkResponseDto,
  VerifyPayRequestDto,
} from '../dto';

import { PayLinkService } from './pay-link.service';

const ONLINE_REFERENCE_PREFIX = 'ONLINE:';

/** The page behind /p/{token}: the payer needs no login (18.16). */
@Injectable()
export class PublicPayService {
  private readonly logger = new Logger(PublicPayService.name);

  constructor(
    @Inject(PUBLIC_PAY_LINK_REPOSITORY_TOKEN)
    private readonly links: PublicPayLinkRepositoryPort,
    @Inject(INVOICE_LEDGER_PORT) private readonly ledger: InvoiceLedgerPort,
    @Inject(TENANT_LOOKUP_PORT) private readonly tenants: TenantLookupPort,
    @Inject(ONLINE_PAYMENT_CLIENT)
    private readonly gateway: OnlinePaymentClientPort,
    private readonly payLinks: PayLinkService,
    private readonly context: RequestContextService
  ) {}

  async get(token: string): Promise<PublicPayLinkResponseDto> {
    const link = await this.getLink(token);
    const settings = await this.links.findSettingsOf(link.tenantId);
    const business =
      settings?.legalName ??
      (await this.tenants.findAccessById(link.tenantId))?.name ??
      '';
    return {
      businessName: business,
      invoiceNumber: link.invoiceNumber,
      amount: link.amount,
      status: link.status,
      isExpired: this.isExpired(link),
      isInstallment: link.installmentId !== null,
      expiresAt: link.expiresAt.toISOString(),
      paidAt: link.paidAt?.toISOString() ?? null,
      refId: link.refId,
    };
  }

  async start(token: string): Promise<PayStartResponseDto> {
    const link = await this.getLink(token);
    if (link.status !== PayLinkStatus.OPEN || this.isExpired(link)) {
      throw AppException.badRequest(FINANCE_MESSAGES.PAY_LINK_NOT_OPEN);
    }
    const merchantId = await this.merchantOf(link);
    const started = await this.gateway.start(merchantId, {
      amount: link.amount,
      description: `Invoice ${link.invoiceNumber}`,
      callbackUrl: `${this.payLinks.urlOf(token)}/result`,
      mobile: link.sentTo,
    });
    if (!started) {
      throw AppException.badRequest(FINANCE_MESSAGES.PAYMENT_START_FAILED);
    }
    link.authority = started.authority;
    await this.links.save(link);
    return { redirectUrl: started.redirectUrl };
  }

  async verify(
    token: string,
    input: VerifyPayRequestDto
  ): Promise<PublicPayLinkResponseDto> {
    const link = await this.getLink(token);
    if (
      link.status === PayLinkStatus.OPEN &&
      input.status === PAY_CALLBACK_OK &&
      link.authority === input.authority
    ) {
      await this.settle(link, await this.merchantOf(link));
    }
    return this.get(token);
  }

  private async settle(link: PayLink, merchantId: string): Promise<void> {
    const result = await this.gateway.verify(
      merchantId,
      link.authority as string,
      link.amount
    );
    if (!result.isPaid) return;
    const paidAt = new Date();
    if (
      !(await this.links.markPaid(link.id, { refId: result.refId, paidAt }))
    ) {
      return;
    }
    try {
      const paymentId = await this.context.runAsTenantSystem(
        link.tenantId,
        () =>
          this.ledger.recordSettlement({
            invoiceId: link.invoiceId,
            amount: link.amount,
            paidAt,
            reference: `${ONLINE_REFERENCE_PREFIX}${result.refId ?? link.authority}`,
            isOnline: true,
          })
      );
      await this.links.save({
        ...link,
        status: PayLinkStatus.PAID,
        refId: result.refId,
        paidAt,
        paymentId,
      });
    } catch (error) {
      this.logger.error(
        `Paid link ${link.id} could not be recorded on its invoice: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }

  private async merchantOf(link: PayLink): Promise<string> {
    const settings = await this.links.findSettingsOf(link.tenantId);
    if (!settings?.merchantId) {
      throw AppException.badRequest(FINANCE_MESSAGES.ONLINE_NOT_READY);
    }
    return settings.merchantId;
  }

  private async getLink(token: string): Promise<PayLink> {
    const link = await this.links.findByToken(token);
    if (!link) throw AppException.notFound(FINANCE_MESSAGES.PAY_LINK_NOT_FOUND);
    return link;
  }

  private isExpired(link: PayLink): boolean {
    return (
      link.status === PayLinkStatus.OPEN &&
      link.expiresAt.getTime() < Date.now()
    );
  }
}
