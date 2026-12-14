import { IndustryKey } from '@modules/base/setup/domain/interface';

import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsEnum, Matches, MaxLength } from 'class-validator';

import { GUIDE_KEY_MAX_LENGTH, GUIDE_KEY_PATTERN } from '../../domain/constant';
import { SetupInstall } from '../../domain/entity';
import { StartStep } from '../../domain/enum';

export class InstallSetupRequestDto {
  @ApiProperty({ enum: IndustryKey })
  @IsEnum(IndustryKey)
  industry!: IndustryKey;

  @ApiProperty({ description: 'Add sample contacts, deals and classes.' })
  @IsBoolean()
  withSamples!: boolean;
}

export class GuideKeyRequestDto {
  @ApiProperty({ example: 'contacts' })
  @Matches(GUIDE_KEY_PATTERN)
  @MaxLength(GUIDE_KEY_MAX_LENGTH)
  key!: string;
}

export class SetupInstallResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty({ enum: IndustryKey }) industry!: IndustryKey;
  @ApiProperty() withSamples!: boolean;
  @ApiProperty({ type: 'object', additionalProperties: { type: 'integer' } })
  counts!: Record<string, number>;
  @ApiProperty({ type: [String] }) failed!: string[];
  @ApiProperty({ description: 'Sample records still in place.' })
  sampleCount!: number;
  @ApiProperty({ nullable: true, type: Date }) samplesRemovedAt!: Date | null;
  @ApiProperty() createdAt!: Date;

  static fromEntity(row: SetupInstall): SetupInstallResponseDto {
    return {
      id: row.id,
      industry: row.industry,
      withSamples: row.withSamples,
      counts: row.counts,
      failed: row.failed,
      sampleCount: row.samplesRemovedAt ? 0 : row.samples.length,
      samplesRemovedAt: row.samplesRemovedAt,
      createdAt: row.createdAt,
    };
  }
}

export class SetupIndustryResponseDto {
  @ApiProperty({ enum: IndustryKey }) industry!: IndustryKey;
  @ApiProperty({
    type: [String],
    description:
      "Parts this business's packages would install: fields, templates, contacts, deals, forms, clinicServices, recordTypes, classes, callLists.",
  })
  parts!: string[];
  @ApiProperty({ type: SetupInstallResponseDto, nullable: true })
  install!: SetupInstallResponseDto | null;
}

export class StartStepResponseDto {
  @ApiProperty({ enum: StartStep }) step!: StartStep;
  @ApiProperty() isDone!: boolean;
  @ApiProperty({ description: 'The count behind the step.' }) count!: number;
}

export class StartChecklistResponseDto {
  @ApiProperty({ type: [StartStepResponseDto] }) steps!: StartStepResponseDto[];
  @ApiProperty({ description: '0–100.' }) percent!: number;
}

export class SampleRemovalResponseDto {
  @ApiProperty() removed!: number;
}
