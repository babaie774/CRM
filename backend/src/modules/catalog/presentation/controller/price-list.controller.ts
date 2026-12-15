import { TENANT_WIDE_ROLES } from '@modules/base/auth/domain/constant';
import { AccessSection, RoleType } from '@modules/base/auth/domain/enum';
import { AccessArea, Roles } from '@modules/base/auth/presentation/decorator';
import { UnifiedGetResponse } from '@modules/base/response/domain/interface';
import { GetResponseFactory } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { CATALOG_MESSAGES } from '../../domain/constant';
import {
  deletePriceListEndpoint,
  listPriceListsEndpoint,
  pricingSettingsEndpoint,
  quotePricesEndpoint,
  savePriceListEndpoint,
} from '../../use-case/config';
import {
  PriceListResponseDto,
  PriceQuoteQueryRequestDto,
  PricingSettingsResponseDto,
  ProductPriceResponseDto,
  SavePriceListRequestDto,
  SavePricingSettingsRequestDto,
} from '../../use-case/dto';
import { PricingService } from '../../use-case/service';

const MANAGERS = TENANT_WIDE_ROLES;

/** Price lists, prices for a buyer and the discount limit (09.02–09.04). */
@ApiTags('Products')
@Controller('pricing')
@AccessArea(AccessSection.PRODUCTS)
@Roles(RoleType.OWNER, RoleType.MANAGER, RoleType.AGENT)
export class PriceListController {
  constructor(private readonly pricing: PricingService) {}

  @Get('lists')
  @ApiEndpoint(listPriceListsEndpoint())
  async list(): Promise<UnifiedGetResponse<PriceListResponseDto[]>> {
    const lists = await this.pricing.findLists();
    return GetResponseFactory.createGetResponse({
      data: lists.map(list => PriceListResponseDto.fromEntity(list)),
      message: CATALOG_MESSAGES.PRICE_LISTS_LOADED,
    });
  }

  @Post('lists')
  @Roles(...MANAGERS)
  @ApiEndpoint(savePriceListEndpoint())
  async create(
    @Body() body: SavePriceListRequestDto
  ): Promise<UnifiedGetResponse<PriceListResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: PriceListResponseDto.fromEntity(
        await this.pricing.createList(body)
      ),
      message: CATALOG_MESSAGES.PRICE_LIST_SAVED,
      status: HttpStatus.CREATED,
    });
  }

  @Put('lists/:id')
  @Roles(...MANAGERS)
  @ApiEndpoint(savePriceListEndpoint())
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: SavePriceListRequestDto
  ): Promise<UnifiedGetResponse<PriceListResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: PriceListResponseDto.fromEntity(
        await this.pricing.updateList(id, body)
      ),
      message: CATALOG_MESSAGES.PRICE_LIST_SAVED,
    });
  }

  @Delete('lists/:id')
  @Roles(...MANAGERS)
  @ApiEndpoint(deletePriceListEndpoint())
  async remove(
    @Param('id', ParseUUIDPipe) id: string
  ): Promise<UnifiedGetResponse<null>> {
    await this.pricing.removeList(id);
    return GetResponseFactory.createGetResponse({
      data: null,
      message: CATALOG_MESSAGES.PRICE_LIST_DELETED,
    });
  }

  @Get('prices')
  @ApiEndpoint(quotePricesEndpoint())
  async prices(
    @Query() query: PriceQuoteQueryRequestDto
  ): Promise<UnifiedGetResponse<ProductPriceResponseDto[]>> {
    return GetResponseFactory.createGetResponse({
      data: await this.pricing.quote(query.productIds, query.contactId),
      message: CATALOG_MESSAGES.PRICES_LOADED,
    });
  }

  @Get('settings')
  @ApiEndpoint(pricingSettingsEndpoint())
  async settings(): Promise<UnifiedGetResponse<PricingSettingsResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: PricingSettingsResponseDto.fromEntity(
        await this.pricing.getSettings()
      ),
      message: CATALOG_MESSAGES.PRICING_SETTINGS_LOADED,
    });
  }

  @Put('settings')
  @Roles(...MANAGERS)
  @ApiEndpoint(pricingSettingsEndpoint())
  async saveSettings(
    @Body() body: SavePricingSettingsRequestDto
  ): Promise<UnifiedGetResponse<PricingSettingsResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: PricingSettingsResponseDto.fromEntity(
        await this.pricing.saveSettings(body)
      ),
      message: CATALOG_MESSAGES.PRICING_SETTINGS_SAVED,
    });
  }
}
