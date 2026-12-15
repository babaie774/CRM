import { PageQueryRequestDto } from '@modules/base/repository/use-case/dto';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  Length,
  MaxLength,
  MinLength,
} from 'class-validator';

import {
  PORTAL_PASSWORD_MAX_LENGTH,
  PORTAL_PASSWORD_MIN_LENGTH,
  PORTAL_PHONE_MAX_LENGTH,
  PORTAL_RESET_CODE_DIGITS,
  PORTAL_SLUG_MAX_LENGTH,
  PortalNoticeKind,
} from '../../domain/constant';
import {
  PortalAccount,
  PortalNotice,
  PortalSession,
} from '../../domain/entity';
import { PortalAccountStatus } from '../../domain/enum';

class PortalPasswordField {
  @ApiProperty({ minLength: PORTAL_PASSWORD_MIN_LENGTH })
  @IsString()
  @MinLength(PORTAL_PASSWORD_MIN_LENGTH)
  @MaxLength(PORTAL_PASSWORD_MAX_LENGTH)
  password!: string;
}

class PortalTenantPhone extends PortalPasswordField {
  @ApiProperty({ example: 'navid' })
  @IsString()
  @MaxLength(PORTAL_SLUG_MAX_LENGTH)
  tenantSlug!: string;

  @ApiProperty({ example: '09121234567' })
  @IsString()
  @MaxLength(PORTAL_PHONE_MAX_LENGTH)
  phone!: string;
}

export class PortalAccountQueryRequestDto extends PageQueryRequestDto {
  @ApiPropertyOptional({ enum: PortalAccountStatus })
  @IsOptional()
  @IsEnum(PortalAccountStatus)
  status?: PortalAccountStatus;

  @ApiPropertyOptional({ description: 'The account of one contact.' })
  @IsOptional()
  @IsUUID()
  contactId?: string;
}

export class InvitePortalAccountRequestDto {
  @ApiProperty()
  @IsUUID()
  contactId!: string;
}

export class AcceptPortalInviteRequestDto extends PortalPasswordField {
  @ApiProperty({ description: 'The token from the invite link.' })
  @IsString()
  @MaxLength(PORTAL_SLUG_MAX_LENGTH)
  token!: string;
}

export class PortalLoginRequestDto extends PortalTenantPhone {}

export class PortalResetRequestDto {
  @ApiProperty({ example: 'navid' })
  @IsString()
  @MaxLength(PORTAL_SLUG_MAX_LENGTH)
  tenantSlug!: string;

  @ApiProperty({ example: '09121234567' })
  @IsString()
  @MaxLength(PORTAL_PHONE_MAX_LENGTH)
  phone!: string;
}

export class PortalResetConfirmRequestDto extends PortalTenantPhone {
  @ApiProperty({ example: '042917' })
  @IsString()
  @Length(PORTAL_RESET_CODE_DIGITS, PORTAL_RESET_CODE_DIGITS)
  code!: string;
}

export class PortalChangePasswordRequestDto extends PortalPasswordField {
  @ApiProperty()
  @IsString()
  @MaxLength(PORTAL_PASSWORD_MAX_LENGTH)
  currentPassword!: string;
}

export class PortalAccountResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() contactId!: string;
  @ApiProperty({ nullable: true }) contactName!: string | null;
  @ApiProperty() phone!: string;
  @ApiProperty({ enum: PortalAccountStatus }) status!: PortalAccountStatus;
  @ApiProperty({ nullable: true }) inviteExpiresAt!: string | null;
  @ApiProperty({ nullable: true }) lastLoginAt!: string | null;
  @ApiProperty() createdAt!: string;

  static fromEntity(
    account: PortalAccount,
    contactName: string | null
  ): PortalAccountResponseDto {
    return {
      id: account.id,
      contactId: account.contactId,
      contactName,
      phone: account.phone,
      status: account.status,
      inviteExpiresAt: account.inviteExpiresAt?.toISOString() ?? null,
      lastLoginAt: account.lastLoginAt?.toISOString() ?? null,
      createdAt: account.createdAt.toISOString(),
    };
  }
}

export class PortalInviteResponseDto {
  @ApiProperty({ type: PortalAccountResponseDto })
  account!: PortalAccountResponseDto;
  @ApiProperty({ description: 'Also sent by SMS. Shown once.' })
  inviteUrl!: string;
}

export class PortalSessionResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty({ nullable: true }) userAgent!: string | null;
  @ApiProperty({ nullable: true }) ipAddress!: string | null;
  @ApiProperty() lastUsedAt!: string;
  @ApiProperty() createdAt!: string;
  @ApiProperty() isCurrent!: boolean;

  static fromEntity(
    session: PortalSession,
    currentId: string | null
  ): PortalSessionResponseDto {
    return {
      id: session.id,
      userAgent: session.userAgent,
      ipAddress: session.ipAddress,
      lastUsedAt: session.lastUsedAt.toISOString(),
      createdAt: session.createdAt.toISOString(),
      isCurrent: session.id === currentId,
    };
  }
}

export class PortalFieldResponseDto {
  @ApiProperty() key!: string;
  @ApiProperty() label!: string;
  @ApiProperty() type!: string;
  @ApiProperty({
    nullable: true,
    oneOf: [{ type: 'string' }, { type: 'number' }, { type: 'boolean' }],
  })
  value!: string | number | boolean | string[] | null;
}

export class PortalProfileResponseDto {
  @ApiProperty() name!: string;
  @ApiProperty() phone!: string;
  @ApiProperty({
    type: [PortalFieldResponseDto],
    description: 'Published fields only (21.11).',
  })
  fields!: PortalFieldResponseDto[];
}

export class PortalFileResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() fileName!: string;
  @ApiProperty() mimeType!: string;
  @ApiProperty() sizeBytes!: number;
  @ApiProperty() createdAt!: string;
}

export class PortalNoticeResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty({ enum: PortalNoticeKind }) kind!: PortalNoticeKind;
  @ApiProperty() title!: string;
  @ApiProperty({ nullable: true }) body!: string | null;
  @ApiProperty({ nullable: true }) link!: string | null;
  @ApiProperty() isRead!: boolean;
  @ApiProperty() createdAt!: string;

  static fromEntity(row: PortalNotice): PortalNoticeResponseDto {
    return {
      id: row.id,
      kind: row.kind,
      title: row.title,
      body: row.body,
      link: row.link,
      isRead: Boolean(row.readAt),
      createdAt: row.createdAt.toISOString(),
    };
  }
}
