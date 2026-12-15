import { TenantStoreRepository } from '@modules/base/repository/infra/repository';
import { PortalModule } from '@modules/portal';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { KbArticle, KbCategory } from './domain/entity';
import {
  KB_ARTICLE_REPOSITORY_TOKEN,
  KNOWLEDGE_BASE_STORE_PORT,
} from './domain/interface';
import { KbArticleRepository } from './infra/repository';
import {
  KnowledgeBaseController,
  PortalKnowledgeController,
} from './presentation/controller';
import {
  KnowledgeBaseService,
  PortalKnowledgeService,
} from './use-case/service';

/** Core: searchable answers to common questions, for staff and customers (20.09). */
@Module({
  imports: [TypeOrmModule.forFeature([KbCategory, KbArticle]), PortalModule],
  controllers: [KnowledgeBaseController, PortalKnowledgeController],
  providers: [
    TenantStoreRepository,
    { provide: KNOWLEDGE_BASE_STORE_PORT, useExisting: TenantStoreRepository },
    KbArticleRepository,
    { provide: KB_ARTICLE_REPOSITORY_TOKEN, useExisting: KbArticleRepository },
    KnowledgeBaseService,
    PortalKnowledgeService,
  ],
})
export class KnowledgeBaseModule {}
