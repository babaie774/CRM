import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  PHONE_PATTERN,
  TENANT_SLUG_MAX_LENGTH,
} from '../../domain/constant';

export class LoginRequestDto {
  @ApiPropertyOptional({
    example: 'navid',
    description:
      'Short name of the organisation. Leave empty for platform staff.',
  })
  @IsOptional()
  @IsString()
  @MaxLength(TENANT_SLUG_MAX_LENGTH)
  tenantSlug?: string;

  @ApiProperty({ example: '09121234567' })
  @Matches(PHONE_PATTERN)
  phone!: string;

  @ApiProperty()
  @IsString()
  @MaxLength(PASSWORD_MAX_LENGTH)
  password!: string;
}

export class ChangePasswordRequestDto {
  @ApiProperty()
  @IsString()
  @MaxLength(PASSWORD_MAX_LENGTH)
  currentPassword!: string;

  @ApiProperty({ minLength: PASSWORD_MIN_LENGTH })
  @IsString()
  @MinLength(PASSWORD_MIN_LENGTH)
  @MaxLength(PASSWORD_MAX_LENGTH)
  newPassword!: string;
}
