import { PageQueryRequestDto } from '@modules/base/repository/use-case/dto';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';

import {
  INVOICE_MAX_ALLOCATIONS,
  INVOICE_MAX_AMOUNT,
  INVOICE_MAX_INSTALLMENTS,
  INVOICE_MAX_INTERVAL_MONTHS,
  INVOICE_MAX_ITEMS,
  INVOICE_MAX_QUANTITY,
  INVOICE_MAX_TAX_RATE,
  INVOICE_NOTE_MAX_LENGTH,
  INVOICE_NOTES_MAX_LENGTH,
  INVOICE_REFERENCE_MAX_LENGTH,
  INVOICE_TEXT_MAX_LENGTH,
  INVOICE_UNIT_MAX_LENGTH,
} from '../../domain/constant';
import {
  InvoiceKind,
  InvoiceStatus,
  PaymentDirection,
  PaymentMethod,
} from '../../domain/enum';

const QUANTITY_DECIMALS = 3;

export class InvoiceItemRequestDto {
  @ApiPropertyOptional({
    description:
      'Name, unit, price and tax are taken from the product when not given.',
  })
  @IsOptional()
  @IsUUID()
  productId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(INVOICE_TEXT_MAX_LENGTH)
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(INVOICE_UNIT_MAX_LENGTH)
  unit?: string;

  @ApiProperty({ example: 1 })
  @IsNumber({ maxDecimalPlaces: QUANTITY_DECIMALS })
  @IsPositive()
  @Max(INVOICE_MAX_QUANTITY)
  quantity!: number;

  @ApiPropertyOptional({ description: 'Rials.' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(INVOICE_MAX_AMOUNT)
  unitPrice?: number;

  @ApiPropertyOptional({ description: 'Rials, for the whole line.' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(INVOICE_MAX_AMOUNT)
  discountAmount?: number;

  @ApiPropertyOptional({ description: 'Percent.' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(INVOICE_MAX_TAX_RATE)
  taxRate?: number;
}

export class SaveInvoiceRequestDto {
  @ApiProperty({ enum: InvoiceKind })
  @IsEnum(InvoiceKind)
  kind!: InvoiceKind;

  @ApiProperty({ description: 'Payer.' })
  @IsUUID()
  contactId!: string;

  @ApiPropertyOptional({
    description: 'Service receiver when not the payer (18.13).',
    nullable: true,
  })
  @IsOptional()
  @IsUUID()
  serviceContactId?: string | null;

  @ApiProperty({ example: '2026-12-14' })
  @IsDateString()
  issueDate!: string;

  @ApiPropertyOptional({ example: '2026-12-30' })
  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @ApiPropertyOptional({ description: 'Quote expiry (18.02).' })
  @IsOptional()
  @IsDateString()
  validUntil?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(INVOICE_NOTES_MAX_LENGTH)
  notes?: string;

  @ApiProperty({ type: [InvoiceItemRequestDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(INVOICE_MAX_ITEMS)
  @ValidateNested({ each: true })
  @Type(() => InvoiceItemRequestDto)
  items!: InvoiceItemRequestDto[];
}

export class InvoiceListQueryRequestDto extends PageQueryRequestDto {
  @ApiPropertyOptional({ enum: InvoiceKind })
  @IsOptional()
  @IsEnum(InvoiceKind)
  kind?: InvoiceKind;

  @ApiPropertyOptional({ enum: InvoiceStatus })
  @IsOptional()
  @IsEnum(InvoiceStatus)
  status?: InvoiceStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  contactId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  number?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  issuedFrom?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  issuedTo?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  isOverdue?: boolean;
}

export class CancelInvoiceRequestDto {
  @ApiProperty({ description: 'Kept in the financial trail (18.12).' })
  @IsString()
  @MaxLength(INVOICE_TEXT_MAX_LENGTH)
  reason!: string;
}

const QUOTE_DECISIONS = [
  InvoiceStatus.SENT,
  InvoiceStatus.ACCEPTED,
  InvoiceStatus.REJECTED,
] as const;

export class QuoteStatusRequestDto {
  @ApiProperty({ enum: QUOTE_DECISIONS })
  @IsIn(QUOTE_DECISIONS)
  status!: (typeof QUOTE_DECISIONS)[number];
}

export class InstallmentPlanRequestDto {
  @ApiProperty({ example: 6 })
  @IsInt()
  @Min(1)
  @Max(INVOICE_MAX_INSTALLMENTS)
  count!: number;

  @ApiProperty({ example: '2027-01-01' })
  @IsDateString()
  firstDueDate!: string;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(INVOICE_MAX_INTERVAL_MONTHS)
  intervalMonths?: number;
}

export class AllocationRequestDto {
  @ApiProperty()
  @IsUUID()
  invoiceId!: string;

  @ApiProperty()
  @IsInt()
  @IsPositive()
  @Max(INVOICE_MAX_AMOUNT)
  amount!: number;
}

export class CreatePaymentRequestDto {
  @ApiProperty()
  @IsUUID()
  contactId!: string;

  @ApiProperty({ enum: PaymentDirection })
  @IsEnum(PaymentDirection)
  direction!: PaymentDirection;

  @ApiProperty({ description: 'Rials.' })
  @IsInt()
  @IsPositive()
  @Max(INVOICE_MAX_AMOUNT)
  amount!: number;

  @ApiProperty({ enum: PaymentMethod })
  @IsEnum(PaymentMethod)
  method!: PaymentMethod;

  @ApiProperty()
  @IsDateString()
  paidAt!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(INVOICE_REFERENCE_MAX_LENGTH)
  reference?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(INVOICE_NOTE_MAX_LENGTH)
  note?: string;

  @ApiPropertyOptional({
    type: [AllocationRequestDto],
    description: 'Receipts only: which invoices this payment settles (18.08).',
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(INVOICE_MAX_ALLOCATIONS)
  @ValidateNested({ each: true })
  @Type(() => AllocationRequestDto)
  allocations?: AllocationRequestDto[];
}

export class PaymentListQueryRequestDto extends PageQueryRequestDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  contactId?: string;
}

export class StatementQueryRequestDto {
  @ApiProperty()
  @IsUUID()
  contactId!: string;
}
