import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsOptional, IsUUID } from 'class-validator';

export class ReportRangeQueryRequestDto {
  @ApiProperty({ example: '2026-12-01', description: 'First day, inclusive.' })
  @IsDateString()
  from!: string;

  @ApiProperty({ example: '2026-12-14', description: 'Last day, inclusive.' })
  @IsDateString()
  to!: string;

  @ApiPropertyOptional({
    description:
      'Branch or unit id: only its users and the units under it (16.03). Empty means the whole organization.',
  })
  @IsOptional()
  @IsUUID()
  unitId?: string;
}

export class CallReportQueryRequestDto extends ReportRangeQueryRequestDto {
  @ApiPropertyOptional({
    description: 'OWNER / MANAGER only; AGENT always sees own calls.',
  })
  @IsOptional()
  @IsUUID()
  ownerUserId?: string;
}

export class ReportFigureResponseDto {
  @ApiProperty() current!: number;
  @ApiProperty({ description: 'Same number of days right before.' })
  previous!: number;
  @ApiProperty({
    nullable: true,
    description: 'Percent; null when previous is 0.',
  })
  changePercent!: number | null;
}

export class SalesReportResponseDto {
  @ApiProperty() from!: string;
  @ApiProperty() to!: string;
  @ApiProperty() days!: number;
  @ApiProperty({ type: ReportFigureResponseDto })
  newContacts!: ReportFigureResponseDto;
  @ApiProperty({ type: ReportFigureResponseDto })
  qualifiedContacts!: ReportFigureResponseDto;
  @ApiProperty({ type: ReportFigureResponseDto })
  ordersConfirmed!: ReportFigureResponseDto;
  @ApiProperty({ type: ReportFigureResponseDto })
  ordersAmount!: ReportFigureResponseDto;
  @ApiProperty({ type: ReportFigureResponseDto })
  invoicesIssued!: ReportFigureResponseDto;
  @ApiProperty({ type: ReportFigureResponseDto })
  invoicedAmount!: ReportFigureResponseDto;
  @ApiProperty({ type: ReportFigureResponseDto })
  collectedAmount!: ReportFigureResponseDto;
  @ApiProperty({
    type: ReportFigureResponseDto,
    nullable: true,
    description: 'Marketing add-on only.',
  })
  dealsOpened!: ReportFigureResponseDto | null;
  @ApiProperty({ type: ReportFigureResponseDto, nullable: true })
  dealsWon!: ReportFigureResponseDto | null;
  @ApiProperty({ type: ReportFigureResponseDto, nullable: true })
  dealsWonAmount!: ReportFigureResponseDto | null;
}

export class CallTotalsResponseDto {
  @ApiProperty() total!: number;
  @ApiProperty() inbound!: number;
  @ApiProperty() outbound!: number;
  @ApiProperty({ description: 'no_answer, busy, unreachable, rejected.' })
  unreached!: number;
  @ApiProperty() totalMinutes!: number;
}

export class CallsByUserResponseDto extends CallTotalsResponseDto {
  @ApiProperty() userId!: string;
  @ApiProperty({ nullable: true }) userName!: string | null;
}

export class CallsByOutcomeResponseDto {
  @ApiProperty({ nullable: true }) outcome!: string | null;
  @ApiProperty() count!: number;
}

export class CallReportResponseDto {
  @ApiProperty() from!: string;
  @ApiProperty() to!: string;
  @ApiProperty({ type: CallTotalsResponseDto }) totals!: CallTotalsResponseDto;
  @ApiProperty({
    type: CallTotalsResponseDto,
    description: 'Same number of days right before.',
  })
  previousTotals!: CallTotalsResponseDto;
  @ApiProperty({ type: [CallsByUserResponseDto] })
  byUser!: CallsByUserResponseDto[];
  @ApiProperty({ type: [CallsByOutcomeResponseDto] })
  byOutcome!: CallsByOutcomeResponseDto[];
}
