import { ApiProperty } from '@nestjs/swagger';

import {
  AiInsightKind,
  AiReviewStatus,
  AiSubjectType,
} from '../../domain/enum';
import type {
  AiOutput,
  Evidence,
  QualityCriterion,
} from '../../domain/interface';

export class AiSettingsResponseDto {
  @ApiProperty() isEnabled!: boolean;
  @ApiProperty({ nullable: true }) baseUrl!: string | null;
  @ApiProperty() hasApiKey!: boolean;
  @ApiProperty({ nullable: true }) chatModel!: string | null;
  @ApiProperty({ nullable: true }) transcribeModel!: string | null;
  @ApiProperty() qualityCriteria!: QualityCriterion[];
}

export class AiInsightResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty({ enum: AiInsightKind }) kind!: AiInsightKind;
  @ApiProperty({ enum: AiSubjectType }) subjectType!: AiSubjectType;
  @ApiProperty({ nullable: true }) subjectId!: string | null;
  @ApiProperty({ nullable: true }) question!: string | null;

  @ApiProperty({ description: 'What the model proposed.' })
  output!: AiOutput;

  @ApiProperty({
    nullable: true,
    description: 'A person’s correction; it wins.',
  })
  editedOutput!: AiOutput | null;

  @ApiProperty({ description: 'Quotes and facts the output rests on.' })
  evidence!: Evidence[];

  @ApiProperty() model!: string;
  @ApiProperty({ enum: AiReviewStatus }) status!: AiReviewStatus;
  @ApiProperty({ nullable: true }) reviewNote!: string | null;
  @ApiProperty({ nullable: true }) reviewedByName!: string | null;
  @ApiProperty({ nullable: true }) reviewedAt!: Date | null;
  @ApiProperty({ nullable: true }) createdByName!: string | null;
  @ApiProperty({ nullable: true }) taskId!: string | null;
  @ApiProperty() createdAt!: Date;
}

export class ScoredItemResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() title!: string;
  @ApiProperty({ nullable: true }) ownerName!: string | null;
  @ApiProperty({ description: '0 to 100.' }) score!: number;
  @ApiProperty({ description: 'The reasons behind the score.' })
  factors!: Evidence[];
}

export class TaskMadeResponseDto {
  @ApiProperty() taskId!: string;
}
