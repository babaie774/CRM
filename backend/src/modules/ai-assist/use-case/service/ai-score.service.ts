import {
  USER_DIRECTORY_PORT,
  UserDirectoryPort,
} from '@modules/identity/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  AI_CONTEXT_READER_TOKEN,
  AiContextReaderPort,
  ScoredItem,
} from '../../domain/interface';
import { ScoredItemResponseDto } from '../dto';

import { AiInsightService } from './ai-insight.service';

/** Data-based scores that need no language model (14.05, 14.06). */
@Injectable()
export class AiScoreService {
  constructor(
    @Inject(AI_CONTEXT_READER_TOKEN)
    private readonly reader: AiContextReaderPort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort,
    private readonly insights: AiInsightService
  ) {}

  async leadPriority(): Promise<ScoredItemResponseDto[]> {
    return this.named(
      await this.reader.leadPriority(this.insights.ownerFilter())
    );
  }

  async dealRisk(): Promise<ScoredItemResponseDto[]> {
    return this.named(await this.reader.dealRisk(this.insights.ownerFilter()));
  }

  private async named(items: ScoredItem[]): Promise<ScoredItemResponseDto[]> {
    const names = await this.users.findNames(
      items
        .map(item => item.ownerUserId)
        .filter((id): id is string => Boolean(id))
    );
    return items.map(({ ownerUserId, ...item }) => ({
      ...item,
      ownerName: ownerUserId ? (names.get(ownerUserId) ?? null) : null,
    }));
  }
}
