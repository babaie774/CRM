import { PageQueryRequestDto } from '@modules/base/repository/use-case/dto';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

import {
  FINANCE_ADDRESS_MAX_LENGTH,
  FINANCE_CODE_MAX_LENGTH,
  FINANCE_LINES_MAX,
  FINANCE_MERCHANT_MAX_LENGTH,
  FINANCE_NAME_MAX_LENGTH,
  FINANCE_NOTE_MAX_LENGTH,
  FINANCE_TITLE_MAX_LENGTH,
  FINANCE_TOKEN_MAX_LENGTH,
  FINANCE_URL_MAX_LENGTH,
} from '../../domain/constant';
import {
  ContractPeriod,
  ContractStatus,
  TaxSubmissionStatus,
} from '../../domain/enum';

const MAX_PERCENT = 100;
const MAX_QUANTITY = 1_000_000;
const MOBILE_PATTERN = /^09\d{9}$/;

export const CONTRACT_DECISIONS = [
  ContractStatus.ACTIVE,
  ContractStatus.PAUSED,
  ContractStatus.CANCELLED,
] as const;

/** Every field is optional: what is left out stays; an empty string clears it. */
export class SaveFinanceSettingsRequestDto {
  @ApiPropertyOptional({ example: 'Example Trading Co.' })
  @IsOptional()
  @IsString()
  @MaxLength(FINANCE_NAME_MAX_LENGTH)
  legalName?: string;

  @ApiPropertyOptional({ example: '10100000000' })
  @IsOptional()
  @IsString()
  @MaxLength(FINANCE_CODE_MAX_LENGTH)
  economicCode?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(FINANCE_CODE_MAX_LENGTH)
  nationalId?: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(FINANCE_CODE_MAX_LENGTH)
  registrationNo?: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(FINANCE_CODE_MAX_LENGTH)
  postalCode?: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(FINANCE_CODE_MAX_LENGTH)
  phone?: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(FINANCE_ADDRESS_MAX_LENGTH)
  address?: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(FINANCE_NOTE_MAX_LENGTH)
  invoiceFooter?: string;

  @ApiPropertyOptional({
    description: "The business's own Zarinpal merchant id (18.16).",
  })
  @IsOptional()
  @IsString()
  @MaxLength(FINANCE_MERCHANT_MAX_LENGTH)
  merchantId?: string;

  @ApiPropertyOptional() @IsOptional() @IsBoolean() isTaxEnabled?: boolean;

  @ApiPropertyOptional({
    example: 'A11216',
    description: 'Fiscal memory id, 6 letters or digits.',
  })
  @IsOptional()
  @IsString()
  @MaxLength(FINANCE_CODE_MAX_LENGTH)
  taxMemoryId?: string;

  @ApiPropertyOptional({
    example: '2330000000000',
    description: 'Product or service id, 13 digits.',
  })
  @IsOptional()
  @IsString()
  @MaxLength(FINANCE_CODE_MAX_LENGTH)
  taxServiceId?: string;

  @ApiPropertyOptional({ example: 'https://bridge.example.com/api' })
  @IsOptional()
  @IsString()
  @MaxLength(FINANCE_URL_MAX_LENGTH)
  taxBridgeUrl?: string;

  @ApiPropertyOptional({
    description: 'Write only. Left out keeps the saved token.',
  })
  @IsOptional()
  @IsString()
  @MaxLength(FINANCE_TOKEN_MAX_LENGTH)
  taxBridgeToken?: string;
}

export class CreatePayLinkRequestDto {
  @ApiProperty() @IsUUID() invoiceId!: string;

  @ApiPropertyOptional({
    description: 'Pay one installment instead of the whole balance.',
  })
  @IsOptional()
  @IsUUID()
  installmentId?: string;

  @ApiPropertyOptional({ description: 'SMS the link to the payer.' })
  @IsOptional()
  @IsBoolean()
  isSendSms?: boolean;

  @ApiPropertyOptional({
    example: '09121234567',
    description: "Instead of the payer's first phone.",
  })
  @IsOptional()
  @Matches(MOBILE_PATTERN)
  phone?: string;
}

export class PayLinkQueryRequestDto {
  @ApiProperty() @IsUUID() invoiceId!: string;
}

export class VerifyPayRequestDto {
  @ApiProperty({ description: 'Authority from the gateway return URL.' })
  @IsString()
  @MinLength(1)
  @MaxLength(FINANCE_MERCHANT_MAX_LENGTH)
  authority!: string;

  @ApiProperty({ example: 'OK' })
  @IsString()
  @MaxLength(FINANCE_CODE_MAX_LENGTH)
  status!: string;
}

export class ContractLineRequestDto {
  @ApiPropertyOptional() @IsOptional() @IsUUID() productId?: string;

  @ApiProperty({ example: 'Monthly support' })
  @IsString()
  @MinLength(1)
  @MaxLength(FINANCE_TITLE_MAX_LENGTH)
  description!: string;

  @ApiProperty({ example: 1 })
  @IsNumber()
  @Min(0)
  @Max(MAX_QUANTITY)
  quantity!: number;

  @ApiProperty({ description: 'Rials.' }) @IsInt() @Min(0) unitPrice!: number;

  @ApiPropertyOptional({ description: 'Rials for the line.' })
  @IsOptional()
  @IsInt()
  @Min(0)
  discountAmount?: number;

  @ApiPropertyOptional({
    nullable: true,
    description: "Percent; null takes the product's rate.",
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(MAX_PERCENT)
  taxRate?: number | null;
}

export class SaveContractRequestDto {
  @ApiProperty({ example: 'Annual support' })
  @IsString()
  @MinLength(1)
  @MaxLength(FINANCE_TITLE_MAX_LENGTH)
  title!: string;

  @ApiProperty({ description: 'Who pays.' }) @IsUUID() contactId!: string;

  @ApiPropertyOptional({
    nullable: true,
    description: 'Who receives the service (18.13).',
  })
  @IsOptional()
  @IsUUID()
  serviceContactId?: string | null;

  @ApiProperty({ enum: ContractPeriod })
  @IsEnum(ContractPeriod)
  period!: ContractPeriod;
  @ApiProperty({ example: '2026-12-21' }) @IsDateString() startDate!: string;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsDateString()
  endDate?: string | null;

  @ApiProperty({ type: [ContractLineRequestDto] })
  @ValidateNested({ each: true })
  @Type(() => ContractLineRequestDto)
  @ArrayMinSize(1)
  @ArrayMaxSize(FINANCE_LINES_MAX)
  lines!: ContractLineRequestDto[];

  @ApiProperty() @IsBoolean() isAutoIssue!: boolean;
  @ApiProperty() @IsBoolean() isSendPayLink!: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(FINANCE_NOTE_MAX_LENGTH)
  notes?: string;
}

export class ContractQueryRequestDto extends PageQueryRequestDto {
  @ApiPropertyOptional({ enum: ContractStatus })
  @IsOptional()
  @IsEnum(ContractStatus)
  status?: ContractStatus;

  @ApiPropertyOptional() @IsOptional() @IsUUID() contactId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(FINANCE_TITLE_MAX_LENGTH)
  search?: string;
}

export class ContractStatusRequestDto {
  @ApiProperty({ enum: CONTRACT_DECISIONS })
  @IsIn(CONTRACT_DECISIONS)
  status!: (typeof CONTRACT_DECISIONS)[number];
}

export class TaxQueryRequestDto extends PageQueryRequestDto {
  @ApiPropertyOptional({ enum: TaxSubmissionStatus })
  @IsOptional()
  @IsEnum(TaxSubmissionStatus)
  status?: TaxSubmissionStatus;

  @ApiPropertyOptional() @IsOptional() @IsUUID() invoiceId?: string;
}
