import type { Campaign, SaveCampaignInput } from '../hooks/types';
import { rialsToTomans, tomansToRials } from '@/shared/utils/format';

export interface CampaignFormValues {
  name: string;
  channel: Campaign['channel'];
  status: Campaign['status'];
  startsOn: string;
  endsOn: string;
  budgetTomans: string;
  targetAudience: string;
  utmCampaign: string;
  notes: string;
}

export const EMPTY_CAMPAIGN: CampaignFormValues = {
  name: '',
  channel: 'instagram',
  status: 'draft',
  startsOn: '',
  endsOn: '',
  budgetTomans: '',
  targetAudience: '',
  utmCampaign: '',
  notes: '',
};

export const toFormValues = (campaign: Campaign): CampaignFormValues => ({
  name: campaign.name,
  channel: campaign.channel,
  status: campaign.status,
  startsOn: campaign.startsOn ?? '',
  endsOn: campaign.endsOn ?? '',
  budgetTomans:
    campaign.budget === null ? '' : String(rialsToTomans(campaign.budget)),
  targetAudience: campaign.targetAudience ?? '',
  utmCampaign: campaign.utmCampaign ?? '',
  notes: campaign.notes ?? '',
});

export const fromFormValues = (
  values: CampaignFormValues
): SaveCampaignInput => ({
  name: values.name.trim(),
  channel: values.channel,
  status: values.status,
  startsOn: values.startsOn || null,
  endsOn: values.endsOn || null,
  budget:
    values.budgetTomans.trim() === ''
      ? null
      : tomansToRials(Number(values.budgetTomans)),
  targetAudience: values.targetAudience.trim() || null,
  utmCampaign: values.utmCampaign.trim() || null,
  notes: values.notes.trim() || null,
});
