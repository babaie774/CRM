import { RoleType } from '@modules/base/auth/domain/enum';
import { Roles } from '@modules/base/auth/presentation/decorator';
import { IdParam } from '@modules/base/core/presentation/decorator';
import { UnifiedGetResponse } from '@modules/base/response/domain/interface';
import { GetResponseFactory } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { SEARCH_MESSAGES } from '../../domain/constant';
import {
  deleteSavedFilterEndpoint,
  globalSearchEndpoint,
  listSavedFiltersEndpoint,
  saveSavedFilterEndpoint,
} from '../../use-case/config';
import {
  SavedFilterListQueryRequestDto,
  SavedFilterResponseDto,
  SaveSavedFilterRequestDto,
  SearchHitResponseDto,
  SearchQueryRequestDto,
} from '../../use-case/dto';
import { SavedFilterService, SearchService } from '../../use-case/service';

type FilterResponse = Promise<UnifiedGetResponse<SavedFilterResponseDto>>;

@ApiTags('Search')
@Controller()
@Roles(RoleType.OWNER, RoleType.MANAGER, RoleType.AGENT)
export class SearchController {
  constructor(
    private readonly searchService: SearchService,
    private readonly filters: SavedFilterService
  ) {}

  @Get('search')
  @ApiEndpoint(globalSearchEndpoint())
  async search(
    @Query() query: SearchQueryRequestDto
  ): Promise<UnifiedGetResponse<SearchHitResponseDto[]>> {
    return GetResponseFactory.createGetResponse({
      data: await this.searchService.search(query),
      message: SEARCH_MESSAGES.RESULTS_LOADED,
    });
  }

  @Get('saved-filters')
  @ApiEndpoint(listSavedFiltersEndpoint())
  async listFilters(
    @Query() query: SavedFilterListQueryRequestDto
  ): Promise<UnifiedGetResponse<SavedFilterResponseDto[]>> {
    return GetResponseFactory.createGetResponse({
      data: await this.filters.findVisible(query.scope),
      message: SEARCH_MESSAGES.FILTERS_LOADED,
    });
  }

  @Post('saved-filters')
  @ApiEndpoint(saveSavedFilterEndpoint())
  async createFilter(@Body() body: SaveSavedFilterRequestDto): FilterResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.filters.create(body),
      message: SEARCH_MESSAGES.FILTER_SAVED,
      status: HttpStatus.CREATED,
    });
  }

  @Put('saved-filters/:id')
  @ApiEndpoint(saveSavedFilterEndpoint())
  async updateFilter(
    @IdParam() id: string,
    @Body() body: SaveSavedFilterRequestDto
  ): FilterResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.filters.update(id, body),
      message: SEARCH_MESSAGES.FILTER_SAVED,
    });
  }

  @Delete('saved-filters/:id')
  @ApiEndpoint(deleteSavedFilterEndpoint())
  async removeFilter(@IdParam() id: string): Promise<UnifiedGetResponse<null>> {
    await this.filters.remove(id);
    return GetResponseFactory.createGetResponse({
      data: null,
      message: SEARCH_MESSAGES.FILTER_DELETED,
    });
  }
}
