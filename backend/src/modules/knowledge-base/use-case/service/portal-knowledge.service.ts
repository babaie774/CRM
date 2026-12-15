import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  PORTAL_ACTOR_PORT,
  PortalActorPort,
} from '@modules/portal/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  KbArticleListQueryRequestDto,
  KbArticleResponseDto,
  KbArticleSummaryResponseDto,
  KbCategoryResponseDto,
} from '../dto';

import { KnowledgeBaseService } from './knowledge-base.service';

/** What a signed-in customer finds: published articles only (20.09). */
@Injectable()
export class PortalKnowledgeService {
  constructor(
    @Inject(PORTAL_ACTOR_PORT) private readonly actor: PortalActorPort,
    private readonly knowledge: KnowledgeBaseService,
    private readonly context: RequestContextService
  ) {}

  categories(): Promise<KbCategoryResponseDto[]> {
    return this.run(async () =>
      (await this.knowledge.categories()).map(row =>
        KbCategoryResponseDto.fromEntity(row)
      )
    );
  }

  search(query: KbArticleListQueryRequestDto) {
    return this.run(async () => {
      const page = await this.knowledge.search(query, true);
      return {
        ...page,
        items: page.items.map(row =>
          KbArticleSummaryResponseDto.fromEntity(row)
        ),
      };
    });
  }

  article(id: string): Promise<KbArticleResponseDto> {
    return this.run(async () =>
      KbArticleResponseDto.fromArticle(await this.knowledge.article(id, true))
    );
  }

  private run<T>(work: () => Promise<T>): Promise<T> {
    return this.context.runAsTenantSystem(this.actor.current().tenantId, work);
  }
}
