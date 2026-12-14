import { PageQueryRequestDto } from '@modules/base/repository/use-case/dto';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

import {
  ORDER_MAX_AMOUNT,
  ORDER_MAX_ITEMS,
  ORDER_MAX_QUANTITY,
  ORDER_NOTES_MAX_LENGTH,
  ORDER_TEXT_MAX_LENGTH,
} from '../../domain/constant';
import { Order, OrderItem } from '../../domain/entity';
import { OrderSource, OrderStatus } from '../../domain/enum';

const QUANTITY_DECIMALS = 3;

export class OrderItemRequestDto {
  @ApiPropertyOptional({
    description: 'Name and price default to the product.',
  })
  @IsOptional()
  @IsUUID()
  productId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(ORDER_TEXT_MAX_LENGTH)
  description?: string;

  @ApiProperty({ example: 1 })
  @IsNumber({ maxDecimalPlaces: QUANTITY_DECIMALS })
  @IsPositive()
  @Max(ORDER_MAX_QUANTITY)
  quantity!: number;

  @ApiPropertyOptional({ description: 'Rials, before tax.' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(ORDER_MAX_AMOUNT)
  unitPrice?: number;
}

export class SaveOrderRequestDto {
  @ApiProperty()
  @IsUUID()
  contactId!: string;

  @ApiPropertyOptional({
    nullable: true,
    description: 'Service owner (09.10).',
  })
  @IsOptional()
  @IsUUID()
  handoffUserId?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(ORDER_NOTES_MAX_LENGTH)
  notes?: string;

  @ApiProperty({ type: [OrderItemRequestDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(ORDER_MAX_ITEMS)
  @ValidateNested({ each: true })
  @Type(() => OrderItemRequestDto)
  items!: OrderItemRequestDto[];
}

export class OrderListQueryRequestDto extends PageQueryRequestDto {
  @ApiPropertyOptional({ enum: OrderStatus })
  @IsOptional()
  @IsEnum(OrderStatus)
  status?: OrderStatus;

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
}

export class ChangeOrderStatusRequestDto {
  @ApiProperty({
    enum: [OrderStatus.CONFIRMED, OrderStatus.FULFILLED, OrderStatus.CANCELLED],
  })
  @IsEnum(OrderStatus)
  status!: OrderStatus;

  @ApiPropertyOptional({ description: 'Required to cancel.' })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(ORDER_TEXT_MAX_LENGTH)
  reason?: string;
}

export class OrderServicesQueryRequestDto {
  @ApiProperty()
  @IsUUID()
  contactId!: string;
}

export class OrderItemResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty({ nullable: true }) productId!: string | null;
  @ApiProperty() description!: string;
  @ApiProperty() quantity!: number;
  @ApiProperty() unitPrice!: number;
  @ApiProperty() lineTotal!: number;

  static fromEntity(item: OrderItem): OrderItemResponseDto {
    return {
      id: item.id,
      productId: item.productId,
      description: item.description,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      lineTotal: item.lineTotal,
    };
  }
}

export class OrderResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() number!: number;
  @ApiProperty({ enum: OrderStatus }) status!: OrderStatus;
  @ApiProperty() contactId!: string;
  @ApiProperty({ nullable: true }) contactName!: string | null;
  @ApiProperty({ enum: OrderSource }) sourceType!: OrderSource;
  @ApiProperty({ nullable: true }) sourceId!: string | null;
  @ApiProperty({ description: 'Rials, before tax.' }) total!: number;
  @ApiProperty({ nullable: true }) notes!: string | null;
  @ApiProperty() ownerUserId!: string;
  @ApiProperty({ nullable: true }) handoffUserId!: string | null;
  @ApiProperty({ nullable: true }) handoffUserName!: string | null;
  @ApiProperty({ nullable: true }) invoiceId!: string | null;
  @ApiProperty({ nullable: true }) confirmedAt!: string | null;
  @ApiProperty({ nullable: true }) fulfilledAt!: string | null;
  @ApiProperty({ nullable: true }) cancelledAt!: string | null;
  @ApiProperty({ nullable: true }) cancelReason!: string | null;
  @ApiProperty() createdAt!: string;

  static fromEntity(
    order: Order,
    names: { contact: string | null; handoff: string | null }
  ): OrderResponseDto {
    return {
      id: order.id,
      number: order.number,
      status: order.status,
      contactId: order.contactId,
      contactName: names.contact,
      sourceType: order.sourceType,
      sourceId: order.sourceId,
      total: order.total,
      notes: order.notes,
      ownerUserId: order.ownerUserId,
      handoffUserId: order.handoffUserId,
      handoffUserName: names.handoff,
      invoiceId: order.invoiceId,
      confirmedAt: order.confirmedAt?.toISOString() ?? null,
      fulfilledAt: order.fulfilledAt?.toISOString() ?? null,
      cancelledAt: order.cancelledAt?.toISOString() ?? null,
      cancelReason: order.cancelReason,
      createdAt: order.createdAt.toISOString(),
    };
  }
}

export class OrderDetailResponseDto extends OrderResponseDto {
  @ApiProperty({ type: [OrderItemResponseDto] }) items!: OrderItemResponseDto[];
}

export class ActiveServiceResponseDto {
  @ApiProperty() orderId!: string;
  @ApiProperty() orderNumber!: number;
  @ApiProperty({ nullable: true }) productId!: string | null;
  @ApiProperty() description!: string;
  @ApiProperty() quantity!: number;
  @ApiProperty() fulfilledAt!: string;
  @ApiProperty({ nullable: true }) handoffUserId!: string | null;
}
