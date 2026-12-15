import { FinanceSettings, PayLink, TaxSubmission } from '../../domain/entity';

import {
  FinanceSettingsResponseDto,
  PayLinkResponseDto,
  TaxSubmissionResponseDto,
} from './finance-response.dto';

export const toSettingsResponse = (
  settings: FinanceSettings | null,
  hasToken: boolean
): FinanceSettingsResponseDto => {
  const value = <K extends keyof FinanceSettings>(key: K) =>
    settings?.[key] ?? null;
  const isTaxReady = Boolean(
    settings?.isTaxEnabled &&
    settings.economicCode &&
    settings.taxMemoryId &&
    settings.taxServiceId &&
    settings.taxBridgeUrl
  );
  return {
    legalName: value('legalName'),
    economicCode: value('economicCode'),
    nationalId: value('nationalId'),
    registrationNo: value('registrationNo'),
    postalCode: value('postalCode'),
    phone: value('phone'),
    address: value('address'),
    invoiceFooter: value('invoiceFooter'),
    merchantId: value('merchantId'),
    isOnlinePaymentReady: Boolean(settings?.merchantId),
    isTaxEnabled: settings?.isTaxEnabled ?? false,
    taxMemoryId: value('taxMemoryId'),
    taxServiceId: value('taxServiceId'),
    taxBridgeUrl: value('taxBridgeUrl'),
    hasTaxBridgeToken: hasToken,
    isTaxReady,
  };
};

export const toPayLinkResponse = (
  link: PayLink,
  url: string
): PayLinkResponseDto => ({
  id: link.id,
  invoiceId: link.invoiceId,
  installmentId: link.installmentId,
  amount: link.amount,
  status: link.status,
  url,
  expiresAt: link.expiresAt.toISOString(),
  paidAt: link.paidAt?.toISOString() ?? null,
  refId: link.refId,
  sentTo: link.sentTo,
  createdAt: link.createdAt.toISOString(),
});

export const toTaxResponse = (
  row: TaxSubmission
): TaxSubmissionResponseDto => ({
  id: row.id,
  invoiceId: row.invoiceId,
  invoiceNumber: row.invoiceNumber,
  subject: row.subject,
  taxId: row.taxId,
  status: row.status,
  referenceNumber: row.referenceNumber,
  errors: row.errors,
  sentAt: row.sentAt.toISOString(),
  checkedAt: row.checkedAt?.toISOString() ?? null,
});
