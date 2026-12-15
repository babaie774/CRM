import { PageQueryRequestDto } from '@modules/base/repository/use-case/dto';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEnum,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

import {
  NAME_MAX_LENGTH,
  UPSELL_MAX_DELAY_DAYS,
  UPSELL_TEXT_MAX_LENGTH,
} from '../../domain/constant';
import { UpsellOfferStatus } from '../../domain/enum';

export class SaveUpsellRuleRequestDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(NAME_MAX_LENGTH)
  name!: string;

  @ApiProperty({
    description: 'A paid invoice with this product raises the offer.',
  })
  @IsUUID()
  triggerProductId!: string;

  @ApiProperty({ description: 'The VIP or add-on product to offer.' })
  @IsUUID()
  offerProductId!: string;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(UPSELL_TEXT_MAX_LENGTH)
  pitch?: string | null;

  @ApiProperty({ minimum: 0, maximum: UPSELL_MAX_DELAY_DAYS })
  @IsInt()
  @Min(0)
  @Max(UPSELL_MAX_DELAY_DAYS)
  delayDays!: number;

  @ApiProperty()
  @IsBoolean()
  isActive!: boolean;
}

export class CreateUpsellOfferRequestDto {
  @ApiProperty()
  @IsUUID()
  contactId!: string;

  @ApiProperty()
  @IsUUID()
  offerProductId!: string;

  @ApiPropertyOptional({ description: 'The need it answers.' })
  @IsOptional()
  @IsString()
  @MaxLength(UPSELL_TEXT_MAX_LENGTH)
  need?: string;
}

export class CloseUpsellOfferRequestDto {
  @ApiProperty({
    enum: [UpsellOfferStatus.ACCEPTED, UpsellOfferStatus.DECLINED],
  })
  @IsIn([UpsellOfferStatus.ACCEPTED, UpsellOfferStatus.DECLINED])
  status!: UpsellOfferStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(UPSELL_TEXT_MAX_LENGTH)
  note?: string;
}

export class UpsellOfferQueryRequestDto extends PageQueryRequestDto {
  @ApiPropertyOptional({ enum: ['mine', 'all'] })
  @IsOptional()
  @IsIn(['mine', 'all'])
  scope?: 'mine' | 'all';

  @ApiPropertyOptional({ enum: UpsellOfferStatus })
  @IsOptional()
  @IsEnum(UpsellOfferStatus)
  status?: UpsellOfferStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  contactId?: string;
}

export class UpsellRuleResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty() triggerProductId!: string;
  @ApiProperty({ nullable: true }) triggerProductName!: string | null;
  @ApiProperty() offerProductId!: string;
  @ApiProperty({ nullable: true }) offerProductName!: string | null;
  @ApiProperty({ nullable: true }) pitch!: string | null;
  @ApiProperty() delayDays!: number;
  @ApiProperty() isActive!: boolean;
}

export class UpsellOfferResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() contactId!: string;
  @ApiProperty({ nullable: true }) contactName!: string | null;
  @ApiProperty() offerProductId!: string;
  @ApiProperty({ nullable: true }) offerProductName!: string | null;
  @ApiProperty({ nullable: true }) ruleName!: string | null;
  @ApiProperty({ nullable: true }) pitch!: string | null;
  @ApiProperty({ nullable: true }) invoiceId!: string | null;
  @ApiProperty() ownerUserId!: string;
  @ApiProperty({ nullable: true }) ownerName!: string | null;
  @ApiProperty({ nullable: true }) need!: string | null;
  @ApiProperty({ enum: UpsellOfferStatus }) status!: UpsellOfferStatus;
  @ApiProperty() dueAt!: Date;
  @ApiProperty({ nullable: true }) closedAt!: Date | null;
  @ApiProperty({ nullable: true }) closeNote!: string | null;
  @ApiProperty() createdAt!: Date;
}
