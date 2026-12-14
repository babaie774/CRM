import { ApiProperty } from '@nestjs/swagger';

import { Campaign, CampaignCost } from '../../domain/entity';
import { CampaignChannel, CampaignStatus } from '../../domain/enum';
import { costPer, percentOf } from '../../domain/util';

export interface CampaignFigures {
  spent: number;
  leads: number;
  validLeads: number;
  customers: number;
}

export class CampaignResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty({ enum: CampaignChannel }) channel!: CampaignChannel;
  @ApiProperty({ enum: CampaignStatus }) status!: CampaignStatus;
  @ApiProperty({ nullable: true }) startsOn!: string | null;
  @ApiProperty({ nullable: true }) endsOn!: string | null;
  @ApiProperty({ nullable: true }) budget!: number | null;
  @ApiProperty({ nullable: true }) targetAudience!: string | null;
  @ApiProperty({ nullable: true }) utmCampaign!: string | null;
  @ApiProperty({ nullable: true }) notes!: string | null;
  @ApiProperty({ description: 'Sum of cost rows (08.03).' }) spent!: number;
  @ApiProperty({ description: 'Leads that came in (08.04).' }) leads!: number;
  @ApiProperty({ description: 'Leads checked as valid, or converted.' })
  validLeads!: number;
  @ApiProperty({ description: 'Converted leads (08.13).' }) customers!: number;
  @ApiProperty({ nullable: true, description: 'Spent / valid leads (08.11).' })
  costPerLead!: number | null;
  @ApiProperty({ nullable: true, description: 'Spent / customers (08.12).' })
  costPerCustomer!: number | null;
  @ApiProperty({ nullable: true, description: 'Customers / leads, percent.' })
  conversionRate!: number | null;
  @ApiProperty() createdAt!: string;

  static fromEntity(
    campaign: Campaign,
    figures: CampaignFigures
  ): CampaignResponseDto {
    return {
      id: campaign.id,
      name: campaign.name,
      channel: campaign.channel,
      status: campaign.status,
      startsOn: campaign.startsOn,
      endsOn: campaign.endsOn,
      budget: campaign.budget,
      targetAudience: campaign.targetAudience,
      utmCampaign: campaign.utmCampaign,
      notes: campaign.notes,
      ...figures,
      costPerLead: costPer(figures.spent, figures.validLeads),
      costPerCustomer: costPer(figures.spent, figures.customers),
      conversionRate: percentOf(figures.customers, figures.leads),
      createdAt: campaign.createdAt.toISOString(),
    };
  }
}

export class CampaignCostResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() amount!: number;
  @ApiProperty() spentOn!: string;
  @ApiProperty({ nullable: true }) note!: string | null;

  static fromEntity(cost: CampaignCost): CampaignCostResponseDto {
    return {
      id: cost.id,
      amount: cost.amount,
      spentOn: cost.spentOn,
      note: cost.note,
    };
  }
}

export class ReferrerResponseDto {
  @ApiProperty() contactId!: string;
  @ApiProperty({ nullable: true }) contactName!: string | null;
  @ApiProperty({ description: 'Leads they introduced.' }) leads!: number;
  @ApiProperty({ description: 'Of which became customers.' })
  customers!: number;
}
