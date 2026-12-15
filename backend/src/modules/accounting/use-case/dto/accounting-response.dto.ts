import { ApiProperty } from '@nestjs/swagger';

import {
  AccountingConnection,
  AccountingMapping,
  AccountingSyncItem,
} from '../../domain/entity';
import {
  AccountingCurrency,
  AccountingDirection,
  AccountingDocumentType,
  AccountingMappingKind,
  AccountingOwner,
  AccountingProvider,
  AccountingRounding,
  AccountingSyncStatus,
  AccountingPreset,
} from '../../domain/enum';

export class AccountingOwnershipResponseDto {
  @ApiProperty({ enum: AccountingOwner }) counterparty!: AccountingOwner;
  @ApiProperty({ enum: AccountingOwner }) product!: AccountingOwner;
  @ApiProperty({ enum: AccountingOwner }) payment!: AccountingOwner;
}

export class AccountingConnectionResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty({ enum: AccountingProvider }) provider!: AccountingProvider;
  @ApiProperty() isActive!: boolean;
  @ApiProperty({ nullable: true }) baseUrl!: string | null;
  @ApiProperty({ description: 'The token itself is never returned.' })
  hasToken!: boolean;
  @ApiProperty({ enum: AccountingCurrency }) currency!: AccountingCurrency;
  @ApiProperty({ enum: AccountingRounding }) rounding!: AccountingRounding;
  @ApiProperty({ enum: AccountingPreset }) preset!: AccountingPreset;
  @ApiProperty({ type: AccountingOwnershipResponseDto })
  ownership!: AccountingOwnershipResponseDto;
  @ApiProperty({ nullable: true }) settlementsPulledAt!: string | null;
  @ApiProperty({ nullable: true }) lastReconciledAt!: string | null;

  static fromEntity(
    connection: AccountingConnection,
    hasToken: boolean
  ): AccountingConnectionResponseDto {
    return {
      id: connection.id,
      name: connection.name,
      provider: connection.provider,
      isActive: connection.isActive,
      baseUrl: connection.baseUrl,
      hasToken,
      currency: connection.currency,
      rounding: connection.rounding,
      preset: connection.preset,
      ownership: connection.ownership,
      settlementsPulledAt:
        connection.settlementsPulledAt?.toISOString() ?? null,
      lastReconciledAt: connection.lastReconciledAt?.toISOString() ?? null,
    };
  }
}

export class AccountingMappingResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty({ enum: AccountingMappingKind }) kind!: AccountingMappingKind;
  @ApiProperty() localKey!: string;
  @ApiProperty() externalCode!: string;
  @ApiProperty({ nullable: true }) label!: string | null;

  static fromEntity(mapping: AccountingMapping): AccountingMappingResponseDto {
    return {
      id: mapping.id,
      kind: mapping.kind,
      localKey: mapping.localKey,
      externalCode: mapping.externalCode,
      label: mapping.label,
    };
  }
}

export class AccountingSyncItemResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty({ enum: AccountingDirection }) direction!: AccountingDirection;
  @ApiProperty({ enum: AccountingDocumentType })
  documentType!: AccountingDocumentType;
  @ApiProperty() idempotencyKey!: string;
  @ApiProperty({ enum: AccountingSyncStatus }) status!: AccountingSyncStatus;
  @ApiProperty({ nullable: true }) recordId!: string | null;
  @ApiProperty({ nullable: true }) invoiceId!: string | null;
  @ApiProperty({ nullable: true }) externalRef!: string | null;
  @ApiProperty({ type: Object }) payload!: Record<string, unknown>;
  @ApiProperty({ nullable: true }) error!: string | null;
  @ApiProperty() attempts!: number;
  @ApiProperty({ nullable: true }) processedAt!: string | null;
  @ApiProperty() createdAt!: string;

  static fromEntity(item: AccountingSyncItem): AccountingSyncItemResponseDto {
    return {
      id: item.id,
      direction: item.direction,
      documentType: item.documentType,
      idempotencyKey: item.idempotencyKey,
      status: item.status,
      recordId: item.recordId,
      invoiceId: item.invoiceId,
      externalRef: item.externalRef,
      payload: item.payload,
      error: item.error,
      attempts: item.attempts,
      processedAt: item.processedAt?.toISOString() ?? null,
      createdAt: item.createdAt.toISOString(),
    };
  }
}

export class AccountingSummaryResponseDto {
  @ApiProperty({ description: 'Sync items per status.', type: Object })
  counts!: Record<string, number>;
}

export class AccountingImportResultResponseDto {
  @ApiProperty() applied!: number;
  @ApiProperty({ description: 'Waiting for a manual match.' })
  unmatched!: number;
  @ApiProperty() failed!: number;
  @ApiProperty({ description: 'Already received before.' }) duplicates!: number;
  @ApiProperty({ description: 'Rows that could not be read.' })
  invalid!: number;
}

export class ReconcileRowResponseDto {
  @ApiProperty({ nullable: true }) invoiceId!: string | null;
  @ApiProperty({ nullable: true }) invoiceNumber!: number | null;
  @ApiProperty({ nullable: true }) externalRef!: string | null;
  @ApiProperty({ nullable: true, description: 'In the connection currency.' })
  crmBalance!: number | null;
  @ApiProperty({ nullable: true }) accountingBalance!: number | null;
  @ApiProperty() difference!: number;
}

export class ReconcileResponseDto {
  @ApiProperty() checked!: number;
  @ApiProperty() matched!: number;
  @ApiProperty({ type: [ReconcileRowResponseDto] })
  mismatches!: ReconcileRowResponseDto[];
}

export class ApplyAccountingPresetResponseDto {
  @ApiProperty({ enum: AccountingPreset }) preset!: AccountingPreset;
  @ApiProperty({ description: 'Starting codes saved; mapped ones were kept.' })
  addedMappings!: number;
}
