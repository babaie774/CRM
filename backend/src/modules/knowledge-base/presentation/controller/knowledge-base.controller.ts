import {
  TENANT_ROLES,
  TENANT_WIDE_ROLES,
} from '@modules/base/auth/domain/constant';
import { Roles } from '@modules/base/auth/presentation/decorator';
import { IdParam } from '@modules/base/core/presentation/decorator';
import { Many, ok, One, okPage } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import {
  Body,
  Controller,
  Delete,
  Get,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { KNOWLEDGE_BASE_MESSAGES as M } from '../../domain/constant';
import {
  kbArticleEndpoint,
  kbArticlesEndpoint,
  kbCategoriesEndpoint,
  kbCreateArticleEndpoint,
  kbRemoveArticleEndpoint,
  kbRemoveCategoryEndpoint,
  kbSaveCategoryEndpoint,
  kbUpdateArticleEndpoint,
} from '../../use-case/config';
import {
  KbArticleListQueryRequestDto,
  KbArticleResponseDto,
  KbArticleSummaryResponseDto,
  KbCategoryResponseDto,
  SaveKbArticleRequestDto,
  SaveKbCategoryRequestDto,
} from '../../use-case/dto';
import { KnowledgeBaseService } from '../../use-case/service';

@ApiTags('Knowledge base')
@Controller('knowledge')
@Roles(...TENANT_ROLES)
export class KnowledgeBaseController {
  constructor(private readonly knowledge: KnowledgeBaseService) {}

  @Get('categories')
  @ApiEndpoint(kbCategoriesEndpoint())
  async categories(): One<KbCategoryResponseDto[]> {
    const rows = await this.knowledge.categories();
    return ok(
      rows.map(row => KbCategoryResponseDto.fromEntity(row)),
      M.CATEGORIES_LOADED
    );
  }

  @Post('categories')
  @Roles(...TENANT_WIDE_ROLES)
  @ApiEndpoint(kbSaveCategoryEndpoint())
  async createCategory(
    @Body() body: SaveKbCategoryRequestDto
  ): One<KbCategoryResponseDto> {
    const row = await this.knowledge.createCategory(body);
    return ok(KbCategoryResponseDto.fromEntity(row), M.CATEGORY_SAVED, true);
  }

  @Put('categories/:id')
  @Roles(...TENANT_WIDE_ROLES)
  @ApiEndpoint(kbSaveCategoryEndpoint())
  async updateCategory(
    @IdParam() id: string,
    @Body() body: SaveKbCategoryRequestDto
  ): One<KbCategoryResponseDto> {
    const row = await this.knowledge.updateCategory(id, body);
    return ok(KbCategoryResponseDto.fromEntity(row), M.CATEGORY_SAVED);
  }

  @Delete('categories/:id')
  @Roles(...TENANT_WIDE_ROLES)
  @ApiEndpoint(kbRemoveCategoryEndpoint())
  async removeCategory(@IdParam() id: string): One<null> {
    await this.knowledge.removeCategory(id);
    return ok(null, M.CATEGORY_DELETED);
  }

  @Get('articles')
  @ApiEndpoint(kbArticlesEndpoint())
  async articles(
    @Query() query: KbArticleListQueryRequestDto
  ): Many<KbArticleSummaryResponseDto> {
    const page = await this.knowledge.search(query);
    return okPage(
      {
        ...page,
        items: page.items.map(row =>
          KbArticleSummaryResponseDto.fromEntity(row)
        ),
      },
      M.ARTICLES_LOADED
    );
  }

  @Get('articles/:id')
  @ApiEndpoint(kbArticleEndpoint())
  async article(@IdParam() id: string): One<KbArticleResponseDto> {
    const row = await this.knowledge.article(id);
    return ok(KbArticleResponseDto.fromArticle(row), M.ARTICLE_LOADED);
  }

  @Post('articles')
  @Roles(...TENANT_WIDE_ROLES)
  @ApiEndpoint(kbCreateArticleEndpoint())
  async createArticle(
    @Body() body: SaveKbArticleRequestDto
  ): One<KbArticleResponseDto> {
    const row = await this.knowledge.createArticle(body);
    return ok(KbArticleResponseDto.fromArticle(row), M.ARTICLE_SAVED, true);
  }

  @Put('articles/:id')
  @Roles(...TENANT_WIDE_ROLES)
  @ApiEndpoint(kbUpdateArticleEndpoint())
  async updateArticle(
    @IdParam() id: string,
    @Body() body: SaveKbArticleRequestDto
  ): One<KbArticleResponseDto> {
    const row = await this.knowledge.updateArticle(id, body);
    return ok(KbArticleResponseDto.fromArticle(row), M.ARTICLE_SAVED);
  }

  @Delete('articles/:id')
  @Roles(...TENANT_WIDE_ROLES)
  @ApiEndpoint(kbRemoveArticleEndpoint())
  async removeArticle(@IdParam() id: string): One<null> {
    await this.knowledge.removeArticle(id);
    return ok(null, M.ARTICLE_DELETED);
  }
}
