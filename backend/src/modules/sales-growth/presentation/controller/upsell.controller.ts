import { PackageKey, RoleType } from '@modules/base/auth/domain/enum';
import {
  RequirePackage,
  Roles,
} from '@modules/base/auth/presentation/decorator';
import { IdParam } from '@modules/base/core/presentation/decorator';
import { Many, ok, okPage, One } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import { Body, Controller, Get, Post, Put, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { SALES_GROWTH_MESSAGES as M } from '../../domain/constant';
import {
  closeUpsellOfferEndpoint,
  createUpsellOfferEndpoint,
  listUpsellOffersEndpoint,
  listUpsellRulesEndpoint,
  saveUpsellRuleEndpoint,
} from '../../use-case/config';
import {
  CloseUpsellOfferRequestDto,
  CreateUpsellOfferRequestDto,
  SaveUpsellRuleRequestDto,
  UpsellOfferQueryRequestDto,
  UpsellOfferResponseDto,
  UpsellRuleResponseDto,
} from '../../use-case/dto';
import { UpsellService } from '../../use-case/service';

type Rules = One<UpsellRuleResponseDto[]>;
type Offer = One<UpsellOfferResponseDto>;

@ApiTags('Sales growth')
@Controller('upsell')
@RequirePackage(PackageKey.MARKETING)
export class UpsellController {
  constructor(private readonly upsell: UpsellService) {}

  @Get('rules')
  @ApiEndpoint(listUpsellRulesEndpoint())
  async rules(): Rules {
    return ok(await this.upsell.rules(), M.UPSELL_RULES_LOADED);
  }

  @Post('rules')
  @Roles(RoleType.OWNER, RoleType.MANAGER)
  @ApiEndpoint(saveUpsellRuleEndpoint())
  async createRule(@Body() body: SaveUpsellRuleRequestDto): Rules {
    return ok(
      await this.upsell.saveRule(null, body),
      M.UPSELL_RULE_SAVED,
      true
    );
  }

  @Put('rules/:id')
  @Roles(RoleType.OWNER, RoleType.MANAGER)
  @ApiEndpoint(saveUpsellRuleEndpoint())
  async updateRule(
    @IdParam() id: string,
    @Body() body: SaveUpsellRuleRequestDto
  ): Rules {
    return ok(await this.upsell.saveRule(id, body), M.UPSELL_RULE_SAVED);
  }

  @Get('offers')
  @ApiEndpoint(listUpsellOffersEndpoint())
  async offers(
    @Query() query: UpsellOfferQueryRequestDto
  ): Many<UpsellOfferResponseDto> {
    return okPage(await this.upsell.offers(query), M.UPSELL_OFFERS_LOADED);
  }

  @Post('offers')
  @ApiEndpoint(createUpsellOfferEndpoint())
  async create(@Body() body: CreateUpsellOfferRequestDto): Offer {
    return ok(await this.upsell.create(body), M.UPSELL_OFFER_SAVED, true);
  }

  @Post('offers/:id/close')
  @ApiEndpoint(closeUpsellOfferEndpoint())
  async close(
    @IdParam() id: string,
    @Body() body: CloseUpsellOfferRequestDto
  ): Offer {
    return ok(await this.upsell.close(id, body), M.UPSELL_OFFER_SAVED);
  }
}
