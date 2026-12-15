import { Public } from '@modules/base/auth/presentation/decorator';
import { IdParam } from '@modules/base/core/presentation/decorator';
import { Many, ok, One, okPage } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';
import { PortalAuthGuard } from '@modules/portal/presentation/guard';

import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { KNOWLEDGE_BASE_MESSAGES as M } from '../../domain/constant';
import {
  portalKbArticleEndpoint,
  portalKbArticlesEndpoint,
  portalKbCategoriesEndpoint,
} from '../../use-case/config';
import {
  KbArticleListQueryRequestDto,
  KbArticleResponseDto,
  KbArticleSummaryResponseDto,
  KbCategoryResponseDto,
} from '../../use-case/dto';
import { PortalKnowledgeService } from '../../use-case/service';

/** Help articles for customers (20.09). */
@ApiTags('Portal')
@Controller('portal/knowledge')
@Public()
@UseGuards(PortalAuthGuard)
export class PortalKnowledgeController {
  constructor(private readonly knowledge: PortalKnowledgeService) {}

  @Get('categories')
  @ApiEndpoint(portalKbCategoriesEndpoint())
  async categories(): One<KbCategoryResponseDto[]> {
    return ok(await this.knowledge.categories(), M.CATEGORIES_LOADED);
  }

  @Get('articles')
  @ApiEndpoint(portalKbArticlesEndpoint())
  async articles(
    @Query() query: KbArticleListQueryRequestDto
  ): Many<KbArticleSummaryResponseDto> {
    return okPage(await this.knowledge.search(query), M.ARTICLES_LOADED);
  }

  @Get('articles/:id')
  @ApiEndpoint(portalKbArticleEndpoint())
  async article(@IdParam() id: string): One<KbArticleResponseDto> {
    return ok(await this.knowledge.article(id), M.ARTICLE_LOADED);
  }
}
