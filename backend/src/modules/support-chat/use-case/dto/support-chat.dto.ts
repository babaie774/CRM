import { PageQueryRequestDto } from '@modules/base/repository/use-case/dto';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

import {
  SUPPORT_BODY_MAX,
  SUPPORT_PAGE_MAX,
  SUPPORT_SUBJECT_MAX,
  SUPPORT_VERSION_MAX,
} from '../../domain/constant';
import { SupportMessage, SupportThread } from '../../domain/entity';
import { SupportSide, SupportThreadStatus } from '../../domain/enum';

export class SupportMessageRequestDto {
  @ApiProperty({ example: 'The invoice print shows the wrong date.' })
  @IsString()
  @MinLength(1)
  @MaxLength(SUPPORT_BODY_MAX)
  body!: string;

  @ApiPropertyOptional({ description: 'The panel page the user is on.' })
  @IsOptional()
  @IsString()
  @MaxLength(SUPPORT_PAGE_MAX)
  pagePath?: string;

  @ApiPropertyOptional({ description: 'The panel version.' })
  @IsOptional()
  @IsString()
  @MaxLength(SUPPORT_VERSION_MAX)
  appVersion?: string;
}

export class OpenSupportThreadRequestDto extends SupportMessageRequestDto {
  @ApiProperty({ example: 'Invoice print' })
  @IsString()
  @MinLength(1)
  @MaxLength(SUPPORT_SUBJECT_MAX)
  subject!: string;
}

export class VendorReplyRequestDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(SUPPORT_BODY_MAX)
  body!: string;
}

export class SupportDeskQueryRequestDto extends PageQueryRequestDto {
  @ApiPropertyOptional({ enum: SupportThreadStatus })
  @IsOptional()
  @IsEnum(SupportThreadStatus)
  status?: SupportThreadStatus;
}

export class SupportThreadResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() subject!: string;
  @ApiProperty({ enum: SupportThreadStatus }) status!: SupportThreadStatus;
  @ApiProperty() isUnread!: boolean;
  @ApiProperty() lastMessageAt!: string;
  @ApiProperty() createdAt!: string;
  @ApiProperty({ nullable: true }) userName!: string | null;
  @ApiProperty({ nullable: true, description: 'Vendor views only.' })
  tenantName!: string | null;

  static fromEntity(
    thread: SupportThread,
    side: SupportSide,
    tenantName: string | null = null
  ): SupportThreadResponseDto {
    return {
      id: thread.id,
      subject: thread.subject,
      status: thread.status,
      isUnread:
        side === SupportSide.CUSTOMER
          ? thread.isUnreadByCustomer
          : thread.isUnreadByVendor,
      lastMessageAt: thread.lastMessageAt.toISOString(),
      createdAt: thread.createdAt.toISOString(),
      userName: thread.userName,
      tenantName,
    };
  }
}

export class SupportMessageResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty({ enum: SupportSide }) side!: SupportSide;
  @ApiProperty() body!: string;
  @ApiProperty({ nullable: true }) pagePath!: string | null;
  @ApiProperty({ nullable: true }) appVersion!: string | null;
  @ApiProperty() createdAt!: string;

  static fromEntity(message: SupportMessage): SupportMessageResponseDto {
    return {
      id: message.id,
      side: message.side,
      body: message.body,
      pagePath: message.pagePath,
      appVersion: message.appVersion,
      createdAt: message.createdAt.toISOString(),
    };
  }
}

export class SupportThreadDetailResponseDto extends SupportThreadResponseDto {
  @ApiProperty({ type: [SupportMessageResponseDto] })
  messages!: SupportMessageResponseDto[];
}

export class SupportUnreadResponseDto {
  @ApiProperty() count!: number;
}
