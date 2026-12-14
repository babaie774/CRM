import { PageQueryRequestDto } from '@modules/base/repository/use-case/dto';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

import {
  CHEQUE_NOTE_MAX_LENGTH,
  CHEQUE_TEXT_MAX_LENGTH,
} from '../../domain/constant';
import { ChequeDirection, ChequeStatus } from '../../domain/enum';

export class SaveChequeRequestDto {
  @ApiProperty({ enum: ChequeDirection })
  @IsEnum(ChequeDirection)
  direction!: ChequeDirection;

  @ApiProperty({
    description: '16 digits; Persian digits and spaces are accepted.',
  })
  @IsString()
  @MaxLength(40)
  sayadNumber!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(40)
  serialNumber?: string;

  @ApiProperty()
  @IsString()
  @MinLength(2)
  @MaxLength(CHEQUE_TEXT_MAX_LENGTH)
  bankName!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(CHEQUE_TEXT_MAX_LENGTH)
  branchName?: string;

  @ApiProperty({
    description: 'Who wrote it (received) or whom it is to (paid).',
  })
  @IsString()
  @MinLength(2)
  @MaxLength(CHEQUE_TEXT_MAX_LENGTH)
  partyName!: string;

  @ApiProperty({ description: 'Rials.' })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  amount!: number;

  @ApiPropertyOptional({ example: '2026-12-01' })
  @IsOptional()
  @IsDateString()
  issueDate?: string;

  @ApiProperty({ example: '2027-01-15' })
  @IsDateString()
  dueDate!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  contactId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  invoiceId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(CHEQUE_NOTE_MAX_LENGTH)
  note?: string;
}

export class ChangeChequeStatusRequestDto {
  @ApiProperty({ enum: ChequeStatus })
  @IsEnum(ChequeStatus)
  status!: ChequeStatus;

  @ApiPropertyOptional({ description: 'Required when the status is spent.' })
  @IsOptional()
  @IsString()
  @MaxLength(CHEQUE_TEXT_MAX_LENGTH)
  spentTo?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(CHEQUE_NOTE_MAX_LENGTH)
  note?: string;
}

export class ChequeQueryRequestDto extends PageQueryRequestDto {
  @ApiPropertyOptional({ enum: ChequeDirection })
  @IsOptional()
  @IsEnum(ChequeDirection)
  direction?: ChequeDirection;

  @ApiPropertyOptional({ enum: ChequeStatus })
  @IsOptional()
  @IsEnum(ChequeStatus)
  status?: ChequeStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  contactId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(CHEQUE_TEXT_MAX_LENGTH)
  search?: string;

  @ApiPropertyOptional({ example: '2027-01-01' })
  @IsOptional()
  @IsDateString()
  dueFrom?: string;

  @ApiPropertyOptional({ example: '2027-01-31' })
  @IsOptional()
  @IsDateString()
  dueTo?: string;
}

export class ChequeEventResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty({ enum: ChequeStatus, nullable: true })
  fromStatus!: ChequeStatus | null;
  @ApiProperty({ enum: ChequeStatus }) toStatus!: ChequeStatus;
  @ApiProperty({ nullable: true, type: String }) note!: string | null;
  @ApiProperty({ nullable: true, type: String }) userId!: string | null;
  @ApiProperty() at!: Date;
}

export class ChequeResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty({ enum: ChequeDirection }) direction!: ChequeDirection;
  @ApiProperty({ enum: ChequeStatus }) status!: ChequeStatus;
  @ApiProperty() sayadNumber!: string;
  @ApiProperty({ nullable: true, type: String }) serialNumber!: string | null;
  @ApiProperty() bankName!: string;
  @ApiProperty({ nullable: true, type: String }) branchName!: string | null;
  @ApiProperty() partyName!: string;
  @ApiProperty() amount!: number;
  @ApiProperty({ nullable: true, type: String }) issueDate!: string | null;
  @ApiProperty() dueDate!: string;
  @ApiProperty({ nullable: true, type: String }) contactId!: string | null;
  @ApiProperty({ nullable: true, type: String }) contactName!: string | null;
  @ApiProperty({ nullable: true, type: String }) invoiceId!: string | null;
  @ApiProperty({ nullable: true, type: String }) spentTo!: string | null;
  @ApiProperty({ nullable: true, type: String }) note!: string | null;
  @ApiProperty({ enum: ChequeStatus, isArray: true })
  nextStatuses!: ChequeStatus[];
  @ApiProperty() createdAt!: Date;
}

export class ChequeDetailResponseDto extends ChequeResponseDto {
  @ApiProperty({ type: [ChequeEventResponseDto] })
  history!: ChequeEventResponseDto[];
}

export class ChequeBucketResponseDto {
  @ApiProperty() count!: number;
  @ApiProperty() amount!: number;
}

export class ChequeSideSummaryResponseDto {
  @ApiProperty({ type: ChequeBucketResponseDto })
  open!: ChequeBucketResponseDto;
  @ApiProperty({ type: ChequeBucketResponseDto })
  overdue!: ChequeBucketResponseDto;
  @ApiProperty({ type: ChequeBucketResponseDto })
  dueSoon!: ChequeBucketResponseDto;
  @ApiProperty({ type: ChequeBucketResponseDto })
  bounced!: ChequeBucketResponseDto;
}

export class ChequeSummaryResponseDto {
  @ApiProperty({ type: ChequeSideSummaryResponseDto })
  received!: ChequeSideSummaryResponseDto;
  @ApiProperty({ type: ChequeSideSummaryResponseDto })
  paid!: ChequeSideSummaryResponseDto;
  @ApiProperty({ description: 'Days counted as due soon.' })
  dueSoonDays!: number;
}
