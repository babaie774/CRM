import { ApiProperty } from '@nestjs/swagger';

import { CaseStatus, CaseTier, CaseType } from '../../domain/enum';

import { UsageRowResponseDto } from './case-response.dto';

/** An active service package as the customer sees it (21.03). */
export class PortalServiceResponseDto {
  @ApiProperty() title!: string;
  @ApiProperty({ enum: CaseType }) caseType!: CaseType;
  @ApiProperty({ enum: CaseTier }) tier!: CaseTier;
  @ApiProperty({ enum: CaseStatus }) status!: CaseStatus;
  @ApiProperty() startsOn!: string;
  @ApiProperty({ nullable: true }) endsOn!: string | null;
  @ApiProperty({ type: [UsageRowResponseDto] }) usage!: UsageRowResponseDto[];
}
