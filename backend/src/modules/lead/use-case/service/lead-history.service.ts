import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Inject, Injectable } from '@nestjs/common';

import { LeadHistoryKind } from '../../domain/enum';
import {
  LEAD_HISTORY_REPOSITORY_TOKEN,
  LeadHistoryRepositoryPort,
} from '../../domain/interface';

export interface LeadHistoryInput {
  leadId: string;
  kind: LeadHistoryKind;
  from?: string | null;
  to?: string | null;
  note?: string | null;
  /** The system (routing, jobs) records without an actor. */
  isSystem?: boolean;
}

@Injectable()
export class LeadHistoryService {
  constructor(
    @Inject(LEAD_HISTORY_REPOSITORY_TOKEN)
    private readonly history: LeadHistoryRepositoryPort,
    private readonly context: RequestContextService
  ) {}

  record(input: LeadHistoryInput): Promise<void> {
    return this.history.add({
      leadId: input.leadId,
      kind: input.kind,
      fromValue: input.from ?? null,
      toValue: input.to ?? null,
      note: input.note ?? null,
      actorUserId: input.isSystem ? null : this.context.getUserId(),
    });
  }
}
