'use client';

import {
  useCampaignOptionsQuery,
  useMessageTemplatesQuery,
  useSegmentsQuery,
  useSequencesQuery,
} from '@/api';
import type { SelectOption } from '@/shared/components/base/Field';
import { useUserOptions } from '@/shared/hooks/useUserOptions';

const toOptions = (items: { id: string; name: string }[] | undefined) =>
  (items ?? []).map(item => ({ value: item.id, label: item.name }));

export interface ActionOptions {
  users: SelectOption[];
  templates: SelectOption[];
  sequences: SelectOption[];
}

/** Pickers the action editor needs: members, SMS templates, sequences. */
export function useActionOptions(): ActionOptions {
  const templates = useMessageTemplatesQuery('sms');
  const sequences = useSequencesQuery();
  return {
    users: useUserOptions(),
    templates: toOptions(templates.data),
    sequences: toOptions(sequences.data),
  };
}

/** Pickers of the campaign message form. */
export function useMessageOptions() {
  const templates = useMessageTemplatesQuery('sms');
  const segments = useSegmentsQuery();
  const campaigns = useCampaignOptionsQuery();
  return {
    templates: toOptions(templates.data),
    segments: toOptions(segments.data),
    campaigns: toOptions(campaigns.data?.items),
    templateName: (id: string | null) =>
      templates.data?.find(template => template.id === id)?.name,
    segmentName: (id: string) =>
      segments.data?.find(segment => segment.id === id)?.name,
  };
}
