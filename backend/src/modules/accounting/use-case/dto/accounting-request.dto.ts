import { PageQueryRequestDto } from '@modules/base/repository/use-case/dto';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';

import {
  ACCOUNTING_CODE_MAX_LENGTH,
  ACCOUNTING_CSV_MAX_LENGTH,
  ACCOUNTING_LABEL_MAX_LENGTH,
  ACCOUNTING_NAME_MAX_LENGTH,
  ACCOUNTING_TOKEN_MAX_LENGTH,
  ACCOUNTING_URL_MAX_LENGTH,
} from '../../domain/constant';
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

export class AccountingOwnershipRequestDto {
  @ApiProperty({ enum: AccountingOwner })
  @IsEnum(AccountingOwner)
  counterparty!: AccountingOwner;

  @ApiProperty({ enum: AccountingOwner })
  @IsEnum(AccountingOwner)
  product!: AccountingOwner;

  @ApiProperty({
    enum: AccountingOwner,
    description:
      'crm: receipts are sent out. accounting: settlements are pulled in.',
  })
  @IsEnum(AccountingOwner)
  payment!: AccountingOwner;
}

export class SaveAccountingConnectionRequestDto {
  @ApiProperty({ example: 'Sepidar via bridge' })
  @IsString()
  @MinLength(1)
  @MaxLength(ACCOUNTING_NAME_MAX_LENGTH)
  name!: string;

  @ApiProperty({ enum: AccountingProvider })
  @IsEnum(AccountingProvider)
  provider!: AccountingProvider;

  @ApiProperty()
  @IsBoolean()
  isActive!: boolean;

  @ApiPropertyOptional({
    nullable: true,
    example: 'https://bridge.example.com/api',
    description: 'Required for http_json: public https only.',
  })
  @IsOptional()
  @IsString()
  @MaxLength(ACCOUNTING_URL_MAX_LENGTH)
  baseUrl?: string | null;

  @ApiPropertyOptional({
    description:
      'Leave out to keep the saved token; an empty string removes it.',
  })
  @IsOptional()
  @IsString()
  @MaxLength(ACCOUNTING_TOKEN_MAX_LENGTH)
  apiToken?: string;

  @ApiProperty({ enum: AccountingCurrency })
  @IsEnum(AccountingCurrency)
  currency!: AccountingCurrency;

  @ApiProperty({ enum: AccountingRounding })
  @IsEnum(AccountingRounding)
  rounding!: AccountingRounding;

  @ApiProperty({ type: AccountingOwnershipRequestDto })
  @ValidateNested()
  @Type(() => AccountingOwnershipRequestDto)
  ownership!: AccountingOwnershipRequestDto;

  @ApiPropertyOptional({
    enum: AccountingPreset,
    description: 'Export layout (26.11). Leave out to keep the saved one.',
  })
  @IsOptional()
  @IsEnum(AccountingPreset)
  preset?: AccountingPreset;
}

export class ApplyAccountingPresetRequestDto {
  @ApiProperty({ enum: AccountingPreset })
  @IsEnum(AccountingPreset)
  preset!: AccountingPreset;
}

export class AccountingExportQueryRequestDto {
  @ApiPropertyOptional({
    enum: AccountingPreset,
    description: "Leave out to use the connection's preset.",
  })
  @IsOptional()
  @IsEnum(AccountingPreset)
  layout?: AccountingPreset;
}

export class AccountingMappingQueryRequestDto {
  @ApiPropertyOptional({ enum: AccountingMappingKind })
  @IsOptional()
  @IsEnum(AccountingMappingKind)
  kind?: AccountingMappingKind;
}

export class SaveAccountingMappingRequestDto {
  @ApiProperty({ enum: AccountingMappingKind })
  @IsEnum(AccountingMappingKind)
  kind!: AccountingMappingKind;

  @ApiProperty({
    example: 'default',
    description:
      'Contact id, product id, a tax rate such as "10", or "default".',
  })
  @IsString()
  @MinLength(1)
  @MaxLength(ACCOUNTING_CODE_MAX_LENGTH)
  localKey!: string;

  @ApiProperty({ example: '6101' })
  @IsString()
  @MinLength(1)
  @MaxLength(ACCOUNTING_CODE_MAX_LENGTH)
  externalCode!: string;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(ACCOUNTING_LABEL_MAX_LENGTH)
  label?: string | null;
}

export class AccountingSyncItemQueryRequestDto extends PageQueryRequestDto {
  @ApiPropertyOptional({ enum: AccountingSyncStatus })
  @IsOptional()
  @IsEnum(AccountingSyncStatus)
  status?: AccountingSyncStatus;

  @ApiPropertyOptional({ enum: AccountingDirection })
  @IsOptional()
  @IsEnum(AccountingDirection)
  direction?: AccountingDirection;

  @ApiPropertyOptional({ enum: AccountingDocumentType })
  @IsOptional()
  @IsEnum(AccountingDocumentType)
  documentType?: AccountingDocumentType;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  invoiceId?: string;
}

export class MatchSettlementRequestDto {
  @ApiProperty()
  @IsUUID()
  invoiceId!: string;
}

export class AccountingCsvRequestDto {
  @ApiProperty({
    description:
      'Settlements: reference, amount, paid_at, and invoice_ref or invoice_number. Amounts in the connection currency.',
  })
  @IsString()
  @MinLength(1)
  @MaxLength(ACCOUNTING_CSV_MAX_LENGTH)
  csv!: string;
}

export class ReconcileRequestDto {
  @ApiPropertyOptional({
    description:
      'Balances: balance, and invoice_ref or invoice_number. Leave out on an API connection to pull them.',
  })
  @IsOptional()
  @IsString()
  @MaxLength(ACCOUNTING_CSV_MAX_LENGTH)
  csv?: string;
}
