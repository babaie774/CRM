import {
  PackageKey,
  RoleType,
  AccessSection,
} from '@modules/base/auth/domain/enum';
import {
  RequirePackage,
  Roles,
  AccessArea,
} from '@modules/base/auth/presentation/decorator';
import { IdParam } from '@modules/base/core/presentation/decorator';
import {
  UnifiedGetResponse,
  UnifiedPaginatedResponse,
} from '@modules/base/response/domain/interface';
import {
  GetResponseFactory,
  PaginatedResponseFactory,
} from '@modules/base/response/use-case/factory';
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

import { CAMPAIGN_MESSAGES } from '../../domain/constant';
import {
  addCampaignCostEndpoint,
  deleteCampaignCostEndpoint,
  deleteCampaignEndpoint,
  getCampaignEndpoint,
  listCampaignCostsEndpoint,
  listCampaignsEndpoint,
  listReferrersEndpoint,
  saveCampaignEndpoint,
} from '../../use-case/config';
import {
  AddCampaignCostRequestDto,
  CampaignCostResponseDto,
  CampaignListQueryRequestDto,
  CampaignResponseDto,
  ReferrerResponseDto,
  SaveCampaignRequestDto,
} from '../../use-case/dto';
import {
  CampaignCostService,
  CampaignReferrerService,
  CampaignService,
} from '../../use-case/service';

type CampaignResponse = Promise<UnifiedGetResponse<CampaignResponseDto>>;
type Done = Promise<UnifiedGetResponse<null>>;

@ApiTags('Campaigns')
@Controller('campaigns')
@AccessArea(AccessSection.CAMPAIGNS)
@RequirePackage(PackageKey.MARKETING)
@Roles(RoleType.OWNER, RoleType.MANAGER)
export class CampaignController {
  constructor(
    private readonly campaigns: CampaignService,
    private readonly costs: CampaignCostService,
    private readonly referrers: CampaignReferrerService
  ) {}

  @Get()
  @Roles(RoleType.OWNER, RoleType.MANAGER, RoleType.AGENT)
  @ApiEndpoint(listCampaignsEndpoint())
  async list(
    @Query() query: CampaignListQueryRequestDto
  ): Promise<UnifiedPaginatedResponse<CampaignResponseDto>> {
    const page = await this.campaigns.findPage(query);
    return PaginatedResponseFactory.createPaginatedResponse({
      ...page,
      data: page.items,
      message: CAMPAIGN_MESSAGES.LIST_LOADED,
    });
  }

  @Get('referrers')
  @Roles(RoleType.OWNER, RoleType.MANAGER, RoleType.AGENT)
  @ApiEndpoint(listReferrersEndpoint())
  async listReferrers(): Promise<UnifiedGetResponse<ReferrerResponseDto[]>> {
    return GetResponseFactory.createGetResponse({
      data: await this.referrers.findTop(),
      message: CAMPAIGN_MESSAGES.REFERRERS_LOADED,
    });
  }

  @Get(':id')
  @Roles(RoleType.OWNER, RoleType.MANAGER, RoleType.AGENT)
  @ApiEndpoint(getCampaignEndpoint())
  async get(@IdParam() id: string): CampaignResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.campaigns.findOne(id),
      message: CAMPAIGN_MESSAGES.LOADED,
    });
  }

  @Post()
  @ApiEndpoint(saveCampaignEndpoint())
  async create(@Body() body: SaveCampaignRequestDto): CampaignResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.campaigns.create(body),
      message: CAMPAIGN_MESSAGES.CREATED,
      status: HttpStatus.CREATED,
    });
  }

  @Put(':id')
  @ApiEndpoint(saveCampaignEndpoint())
  async update(
    @IdParam() id: string,
    @Body() body: SaveCampaignRequestDto
  ): CampaignResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.campaigns.update(id, body),
      message: CAMPAIGN_MESSAGES.UPDATED,
    });
  }

  @Delete(':id')
  @ApiEndpoint(deleteCampaignEndpoint())
  async remove(@IdParam() id: string): Done {
    await this.campaigns.remove(id);
    return GetResponseFactory.createGetResponse({
      data: null,
      message: CAMPAIGN_MESSAGES.DELETED,
    });
  }

  @Get(':id/costs')
  @ApiEndpoint(listCampaignCostsEndpoint())
  async listCosts(
    @IdParam() id: string
  ): Promise<UnifiedGetResponse<CampaignCostResponseDto[]>> {
    return GetResponseFactory.createGetResponse({
      data: await this.costs.findAll(id),
      message: CAMPAIGN_MESSAGES.COSTS_LOADED,
    });
  }

  @Post(':id/costs')
  @ApiEndpoint(addCampaignCostEndpoint())
  async addCost(
    @IdParam() id: string,
    @Body() body: AddCampaignCostRequestDto
  ): Promise<UnifiedGetResponse<CampaignCostResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.costs.add(id, body),
      message: CAMPAIGN_MESSAGES.COST_ADDED,
      status: HttpStatus.CREATED,
    });
  }

  @Delete(':id/costs/:costId')
  @ApiEndpoint(deleteCampaignCostEndpoint())
  async removeCost(
    @IdParam() id: string,
    @IdParam('costId') costId: string
  ): Done {
    await this.costs.remove(id, costId);
    return GetResponseFactory.createGetResponse({
      data: null,
      message: CAMPAIGN_MESSAGES.COST_DELETED,
    });
  }
}
