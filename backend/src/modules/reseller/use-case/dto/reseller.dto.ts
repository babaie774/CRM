import { PageQueryRequestDto } from '@modules/base/repository/use-case/dto';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsDateString,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

import {
  RESELLER_MAX_RATE,
  RESELLER_NOTE_MAX_LENGTH,
  RESELLER_REGION_MAX_LENGTH,
} from '../../domain/constant';

const RATE_DECIMALS = 2;

export class SaveResellerRequestDto {
  @ApiProperty({ description: 'The contact who becomes a reseller.' })
  @IsUUID()
  contactId!: string;

  @ApiPropertyOptional({ nullable: true, type: String })
  @IsOptional()
  @IsString()
  @MaxLength(RESELLER_REGION_MAX_LENGTH)
  region?: string | null;

  @ApiProperty({ description: 'Percent of what their customers pay.' })
  @IsNumber({ maxDecimalPlaces: RATE_DECIMALS })
  @Min(0)
  @Max(RESELLER_MAX_RATE)
  commissionRate!: number;

  @ApiProperty()
  @IsBoolean()
  isActive!: boolean;

  @ApiPropertyOptional({ nullable: true, type: String })
  @IsOptional()
  @IsString()
  @MaxLength(RESELLER_NOTE_MAX_LENGTH)
  note?: string | null;
}

export class AssignCustomerRequestDto {
  @ApiProperty({ description: 'Moves the customer from another reseller.' })
  @IsUUID()
  contactId!: string;
}

export class ResellerRangeRequestDto {
  @ApiProperty({ example: '2026-01-01' })
  @IsDateString()
  from!: string;

  @ApiProperty({ example: '2026-12-31', description: 'Inclusive.' })
  @IsDateString()
  to!: string;
}

export class ResellerInvoiceQueryRequestDto extends PageQueryRequestDto {}

export class ResellerResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() contactId!: string;
  @ApiProperty({ nullable: true, type: String }) contactName!: string | null;
  @ApiProperty({ nullable: true, type: String }) region!: string | null;
  @ApiProperty() commissionRate!: number;
  @ApiProperty() isActive!: boolean;
  @ApiProperty({ nullable: true, type: String }) note!: string | null;
  @ApiProperty() customers!: number;
}

export class ResellerCustomerResponseDto {
  @ApiProperty() contactId!: string;
  @ApiProperty({ nullable: true, type: String }) name!: string | null;
  @ApiProperty() assignedAt!: Date;
  @ApiProperty({ description: 'All they ever paid, in rials.' })
  paidTotal!: number;
}

export class ResellerSummaryResponseDto {
  @ApiProperty({ nullable: true, type: String }) region!: string | null;
  @ApiProperty() commissionRate!: number;
  @ApiProperty() customers!: number;
  @ApiProperty({ description: 'Customers who paid in the range.' })
  payingCustomers!: number;
  @ApiProperty({ description: 'Paid in the range, in rials.' }) sales!: number;
  @ApiProperty({ description: 'Commission on that, in rials.' })
  commission!: number;
}

export class ResellerInvoiceResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() number!: number;
  @ApiProperty() contactId!: string;
  @ApiProperty({ nullable: true, type: String }) contactName!: string | null;
  @ApiProperty() issueDate!: string;
  @ApiProperty() status!: string;
  @ApiProperty() total!: number;
  @ApiProperty() paidTotal!: number;
}

export class ContactResellerResponseDto {
  @ApiProperty({
    nullable: true,
    type: ResellerResponseDto,
    description: 'When this contact is itself a reseller.',
  })
  @Type(() => ResellerResponseDto)
  asReseller!: ResellerResponseDto | null;

  @ApiProperty({
    nullable: true,
    type: ResellerResponseDto,
    description: 'The reseller this customer is given to.',
  })
  @Type(() => ResellerResponseDto)
  servedBy!: ResellerResponseDto | null;
}

export class ResellerStatusResponseDto {
  @ApiProperty() isReseller!: boolean;
}
