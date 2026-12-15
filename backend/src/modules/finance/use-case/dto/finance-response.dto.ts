import { ApiProperty } from '@nestjs/swagger';

import {
  ContractPeriod,
  ContractStatus,
  PayLinkStatus,
  TaxSubject,
  TaxSubmissionStatus,
} from '../../domain/enum';

export class FinanceSettingsResponseDto {
  @ApiProperty({ nullable: true }) legalName!: string | null;
  @ApiProperty({ nullable: true }) economicCode!: string | null;
  @ApiProperty({ nullable: true }) nationalId!: string | null;
  @ApiProperty({ nullable: true }) registrationNo!: string | null;
  @ApiProperty({ nullable: true }) postalCode!: string | null;
  @ApiProperty({ nullable: true }) phone!: string | null;
  @ApiProperty({ nullable: true }) address!: string | null;
  @ApiProperty({ nullable: true }) invoiceFooter!: string | null;
  @ApiProperty({ nullable: true }) merchantId!: string | null;
  @ApiProperty({ description: 'A merchant id is set.' })
  isOnlinePaymentReady!: boolean;
  @ApiProperty() isTaxEnabled!: boolean;
  @ApiProperty({ nullable: true }) taxMemoryId!: string | null;
  @ApiProperty({ nullable: true }) taxServiceId!: string | null;
  @ApiProperty({ nullable: true }) taxBridgeUrl!: string | null;
  @ApiProperty({ description: 'A bridge token is saved; never returned.' })
  hasTaxBridgeToken!: boolean;
  @ApiProperty({ description: 'Enabled and every tax field is set.' })
  isTaxReady!: boolean;
}

export class PayLinkResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() invoiceId!: string;
  @ApiProperty({ nullable: true }) installmentId!: string | null;
  @ApiProperty({ description: 'Rials.' }) amount!: number;
  @ApiProperty({ enum: PayLinkStatus }) status!: PayLinkStatus;
  @ApiProperty({ description: 'The public page to pay on.' }) url!: string;
  @ApiProperty() expiresAt!: string;
  @ApiProperty({ nullable: true }) paidAt!: string | null;
  @ApiProperty({ nullable: true }) refId!: string | null;
  @ApiProperty({ nullable: true }) sentTo!: string | null;
  @ApiProperty() createdAt!: string;
}

export class PublicPayLinkResponseDto {
  @ApiProperty() businessName!: string;
  @ApiProperty() invoiceNumber!: number;
  @ApiProperty({ description: 'Rials.' }) amount!: number;
  @ApiProperty({ enum: PayLinkStatus }) status!: PayLinkStatus;
  @ApiProperty() isExpired!: boolean;
  @ApiProperty() isInstallment!: boolean;
  @ApiProperty() expiresAt!: string;
  @ApiProperty({ nullable: true }) paidAt!: string | null;
  @ApiProperty({ nullable: true }) refId!: string | null;
}

export class PayStartResponseDto {
  @ApiProperty() redirectUrl!: string;
}

export class ContractLineResponseDto {
  @ApiProperty({ nullable: true }) productId!: string | null;
  @ApiProperty() description!: string;
  @ApiProperty() quantity!: number;
  @ApiProperty() unitPrice!: number;
  @ApiProperty() discountAmount!: number;
  @ApiProperty({ nullable: true }) taxRate!: number | null;
}

export class ContractResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() title!: string;
  @ApiProperty() contactId!: string;
  @ApiProperty({ nullable: true }) contactName!: string | null;
  @ApiProperty({ nullable: true }) serviceContactId!: string | null;
  @ApiProperty({ nullable: true }) serviceContactName!: string | null;
  @ApiProperty({ enum: ContractPeriod }) period!: ContractPeriod;
  @ApiProperty({ enum: ContractStatus }) status!: ContractStatus;
  @ApiProperty() startDate!: string;
  @ApiProperty({ nullable: true }) endDate!: string | null;
  @ApiProperty() nextInvoiceDate!: string;
  @ApiProperty({ description: 'Rials per period, before tax.' })
  periodAmount!: number;
  @ApiProperty({ type: [ContractLineResponseDto] })
  lines!: ContractLineResponseDto[];
  @ApiProperty() isAutoIssue!: boolean;
  @ApiProperty() isSendPayLink!: boolean;
  @ApiProperty({ nullable: true }) notes!: string | null;
  @ApiProperty() invoiceCount!: number;
  @ApiProperty({ nullable: true }) lastInvoiceId!: string | null;
  @ApiProperty() createdAt!: string;
}

export class ContractRunResponseDto {
  @ApiProperty() invoiceId!: string;
  @ApiProperty() invoiceNumber!: number;
  @ApiProperty() contract!: ContractResponseDto;
}

export class TaxSubmissionResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() invoiceId!: string;
  @ApiProperty() invoiceNumber!: number;
  @ApiProperty({ enum: TaxSubject }) subject!: TaxSubject;
  @ApiProperty({ example: 'A11216049B1000000000197' }) taxId!: string;
  @ApiProperty({ enum: TaxSubmissionStatus }) status!: TaxSubmissionStatus;
  @ApiProperty({ nullable: true }) referenceNumber!: string | null;
  @ApiProperty({ nullable: true }) errors!: string | null;
  @ApiProperty() sentAt!: string;
  @ApiProperty({ nullable: true }) checkedAt!: string | null;
}
