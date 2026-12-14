import { ApiProperty } from '@nestjs/swagger';

import { SalesTarget } from '../../domain/entity';
import { TargetActuals } from '../../domain/interface';

class LeadFunnelResponseDto {
  @ApiProperty() leads!: number;
  @ApiProperty({ description: 'Got a first response.' }) responded!: number;
  @ApiProperty({ description: 'Marked valid, or converted.' }) valid!: number;
  @ApiProperty() converted!: number;
  @ApiProperty() lost!: number;
  @ApiProperty() invalid!: number;
}

class DealFunnelResponseDto {
  @ApiProperty() opened!: number;
  @ApiProperty() won!: number;
  @ApiProperty() lost!: number;
  @ApiProperty({ description: 'Rials.' }) wonAmount!: number;
}

export class FunnelResponseDto {
  @ApiProperty({ type: LeadFunnelResponseDto }) leads!: LeadFunnelResponseDto;
  @ApiProperty({ type: DealFunnelResponseDto }) deals!: DealFunnelResponseDto;
}

class LeadGroupResponseDto {
  @ApiProperty() leads!: number;
  @ApiProperty() valid!: number;
  @ApiProperty() converted!: number;
}

class SourceResponseDto extends LeadGroupResponseDto {
  @ApiProperty({ description: 'Lead source, or its channel when empty.' })
  source!: string;
}

class CampaignInsightResponseDto extends LeadGroupResponseDto {
  @ApiProperty() campaignId!: string;
  @ApiProperty() name!: string;
  @ApiProperty({ description: 'Rials spent in the range.' }) spent!: number;
}

export class SourcesResponseDto {
  @ApiProperty({ type: [SourceResponseDto] }) sources!: SourceResponseDto[];
  @ApiProperty({ type: [CampaignInsightResponseDto] })
  campaigns!: CampaignInsightResponseDto[];
}

export class ExpertInsightResponseDto extends LeadGroupResponseDto {
  @ApiProperty() userId!: string;
  @ApiProperty({ nullable: true }) userName!: string | null;
  @ApiProperty() responded!: number;
  @ApiProperty({ description: 'First response within the on-time window.' })
  onTime!: number;
  @ApiProperty() lost!: number;
  @ApiProperty({ nullable: true }) medianResponseMinutes!: number | null;
  @ApiProperty() won!: number;
  @ApiProperty({ description: 'Rials.' }) wonAmount!: number;
  @ApiProperty({ description: 'Open deals now.' }) openDeals!: number;
  @ApiProperty() calls!: number;
}

class CountResponseDto {
  @ApiProperty({ nullable: true }) label!: string | null;
  @ApiProperty() count!: number;
}

export class LostReasonsInsightResponseDto {
  @ApiProperty({ type: [CountResponseDto] }) leads!: CountResponseDto[];
  @ApiProperty({ type: [CountResponseDto] }) deals!: CountResponseDto[];
}

export class StageInsightResponseDto {
  @ApiProperty() stageId!: string;
  @ApiProperty() name!: string;
  @ApiProperty({ description: 'Deals that came into the stage in range.' })
  entered!: number;
  @ApiProperty({ description: 'Moved to a later stage or won.' })
  advanced!: number;
  @ApiProperty() lost!: number;
  @ApiProperty({ nullable: true, description: 'Average days before leaving.' })
  avgDaysInStage!: number | null;
  @ApiProperty() openNow!: number;
  @ApiProperty() staleNow!: number;
  @ApiProperty({ description: 'Rials.' }) openValue!: number;
}

class DurationResponseDto {
  @ApiProperty() count!: number;
  @ApiProperty({ nullable: true }) avgDays!: number | null;
  @ApiProperty({ nullable: true }) medianDays!: number | null;
}

export class ConversionTimeResponseDto {
  @ApiProperty({ type: DurationResponseDto, description: 'Lead to converted.' })
  leads!: DurationResponseDto;
  @ApiProperty({ type: DurationResponseDto, description: 'Deal to won.' })
  deals!: DurationResponseDto;
}

export class ForecastBucketResponseDto {
  @ApiProperty({
    example: 'd30',
    description: 'overdue, d30, d60, d90, later or none.',
  })
  bucket!: string;
  @ApiProperty() count!: number;
  @ApiProperty({ description: 'Rials.' }) value!: number;
  @ApiProperty({ description: 'Value times probability, rials.' })
  weighted!: number;
}

class TargetActualsResponseDto {
  @ApiProperty() wonAmount!: number;
  @ApiProperty() wonDeals!: number;
  @ApiProperty() convertedLeads!: number;
}

export class SalesTargetResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty({ nullable: true }) userId!: string | null;
  @ApiProperty({ nullable: true }) userName!: string | null;
  @ApiProperty() startsOn!: string;
  @ApiProperty() endsOn!: string;
  @ApiProperty({ nullable: true }) wonAmount!: number | null;
  @ApiProperty({ nullable: true }) wonDeals!: number | null;
  @ApiProperty({ nullable: true }) convertedLeads!: number | null;
  @ApiProperty({ type: TargetActualsResponseDto })
  actual!: TargetActualsResponseDto;

  static fromEntity(
    target: SalesTarget,
    userName: string | null,
    actual: TargetActuals
  ): SalesTargetResponseDto {
    return {
      id: target.id,
      userId: target.userId,
      userName,
      startsOn: target.startsOn,
      endsOn: target.endsOn,
      wonAmount: target.wonAmount === null ? null : Number(target.wonAmount),
      wonDeals: target.wonDeals,
      convertedLeads: target.convertedLeads,
      actual,
    };
  }
}
