import { PageQueryRequestDto } from '@modules/base/repository/use-case/dto';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsOptional,
} from 'class-validator';

import { NotificationCategory } from '../../domain/constant';
import { Notification } from '../../domain/entity';

export class NotificationListQueryRequestDto extends PageQueryRequestDto {
  @ApiPropertyOptional()
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  isUnreadOnly?: boolean;
}

export class NotificationResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() title!: string;
  @ApiProperty({ nullable: true }) body!: string | null;
  @ApiProperty({ nullable: true }) link!: string | null;
  @ApiProperty() isRead!: boolean;
  @ApiProperty() createdAt!: string;

  static fromEntity(row: Notification): NotificationResponseDto {
    return {
      id: row.id,
      title: row.title,
      body: row.body,
      link: row.link,
      isRead: row.readAt !== null,
      createdAt: row.createdAt.toISOString(),
    };
  }
}

export class UnreadCountResponseDto {
  @ApiProperty() unreadCount!: number;
}

export class SaveNotificationSettingsRequestDto {
  @ApiProperty({ enum: NotificationCategory, isArray: true })
  @IsArray()
  @ArrayMaxSize(Object.values(NotificationCategory).length)
  @IsEnum(NotificationCategory, { each: true })
  mutedCategories!: NotificationCategory[];
}

export class NotificationSettingsResponseDto {
  @ApiProperty({ enum: NotificationCategory, isArray: true })
  categories!: NotificationCategory[];
  @ApiProperty({
    enum: NotificationCategory,
    isArray: true,
    description: 'Always delivered; cannot be muted.',
  })
  essentialCategories!: NotificationCategory[];
  @ApiProperty({ enum: NotificationCategory, isArray: true })
  mutedCategories!: NotificationCategory[];
}
