import { PackageKey } from '@modules/base/auth/domain/enum';

import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';

import { LicenseBinding, SIGNED_FILE_MAX_LENGTH } from '../../domain/constant';

/** The text of a signed .crmlic or .crmmod file the vendor gave the customer. */
export class InstallationResponseDto {
  @ApiProperty({ enum: ['cloud', 'onprem'] }) mode!: 'cloud' | 'onprem';
}

export class SignedFileRequestDto {
  @ApiProperty({ description: 'The whole file as text.' })
  @IsString()
  @MinLength(10)
  @MaxLength(SIGNED_FILE_MAX_LENGTH)
  content!: string;
}

export class LicenseViewResponseDto {
  @ApiProperty() licenseId!: string;
  @ApiProperty() customer!: string;
  @ApiProperty() issuedAt!: string;
  @ApiProperty({ nullable: true, type: String }) expiresAt!: string | null;
  @ApiProperty() maxUsers!: number;
  @ApiProperty() maxStorageMb!: number;
  @ApiProperty() maxSmsPerMonth!: number;
  @ApiProperty({ enum: PackageKey, isArray: true }) modules!: PackageKey[];
  @ApiProperty({ enum: LicenseBinding }) binding!: LicenseBinding;
  @ApiProperty() uploadedAt!: Date;
}

export class ActivationResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty({ enum: PackageKey }) module!: PackageKey;
  @ApiProperty({ nullable: true, type: String }) expiresAt!: string | null;
  @ApiProperty() isExpired!: boolean;
  @ApiProperty() uploadedAt!: Date;
}

export class LicenseStatusResponseDto {
  @ApiProperty({ enum: ['cloud', 'onprem'] }) mode!: 'cloud' | 'onprem';
  @ApiProperty() isValid!: boolean;
  @ApiProperty({ nullable: true, type: String }) problem!: string | null;
  @ApiProperty({
    nullable: true,
    type: String,
    description: 'Give this to the vendor to issue a license for this server.',
  })
  serverFingerprint!: string | null;
  @ApiProperty({ type: LicenseViewResponseDto, nullable: true })
  license!: LicenseViewResponseDto | null;
  @ApiProperty({ type: [ActivationResponseDto] })
  activations!: ActivationResponseDto[];
  @ApiProperty({ enum: PackageKey, isArray: true }) modules!: PackageKey[];
}
