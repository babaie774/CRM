import { PackageKey, RoleType } from '@modules/base/auth/domain/enum';
import {
  RequirePackage,
  Roles,
} from '@modules/base/auth/presentation/decorator';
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
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { LEAD_ROUTING_MESSAGES } from '../../domain/constant';
import {
  deleteRoutingMemberEndpoint,
  deleteRoutingRuleEndpoint,
  deleteScoreRuleEndpoint,
  getRoutingSettingsEndpoint,
  listRoutingMembersEndpoint,
  listRoutingRulesEndpoint,
  listScoreRulesEndpoint,
  saveRoutingMemberEndpoint,
  saveRoutingRuleEndpoint,
  saveRoutingSettingsEndpoint,
  saveScoreRuleEndpoint,
} from '../../use-case/config';
import {
  RoutingMemberResponseDto,
  RoutingRuleResponseDto,
  RoutingSettingsResponseDto,
  SaveRoutingMemberRequestDto,
  SaveRoutingRuleRequestDto,
  SaveRoutingSettingsRequestDto,
  SaveScoreRuleRequestDto,
  ScoreRuleResponseDto,
} from '../../use-case/dto';
import {
  RoutingMemberService,
  RoutingRuleService,
  RoutingSettingsService,
  ScoreRuleService,
} from '../../use-case/service';

type Done = Promise<UnifiedGetResponse<null>>;
type RuleResponse = Promise<UnifiedGetResponse<RoutingRuleResponseDto>>;
type ScoreResponse = Promise<UnifiedGetResponse<ScoreRuleResponseDto>>;
type SettingsResponse = Promise<UnifiedGetResponse<RoutingSettingsResponseDto>>;

/** Routing (03.02–03.07, 04.12) and scoring (04.08) settings. */
@ApiTags('Lead routing')
@Controller('lead-routing')
@RequirePackage(PackageKey.MARKETING)
@Roles(RoleType.OWNER, RoleType.MANAGER)
export class LeadRoutingController {
  constructor(
    private readonly settings: RoutingSettingsService,
    private readonly members: RoutingMemberService,
    private readonly rules: RoutingRuleService,
    private readonly scoreRules: ScoreRuleService
  ) {}

  @Get('settings')
  @ApiEndpoint(getRoutingSettingsEndpoint())
  async getSettings(): SettingsResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.settings.find(),
      message: LEAD_ROUTING_MESSAGES.SETTINGS_LOADED,
    });
  }

  @Put('settings')
  @ApiEndpoint(saveRoutingSettingsEndpoint())
  async saveSettings(
    @Body() body: SaveRoutingSettingsRequestDto
  ): SettingsResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.settings.save(body),
      message: LEAD_ROUTING_MESSAGES.SETTINGS_SAVED,
    });
  }

  @Get('members')
  @ApiEndpoint(listRoutingMembersEndpoint())
  async listMembers(): Promise<UnifiedGetResponse<RoutingMemberResponseDto[]>> {
    return GetResponseFactory.createGetResponse({
      data: await this.members.findAll(),
      message: LEAD_ROUTING_MESSAGES.MEMBERS_LOADED,
    });
  }

  @Put('members/:userId')
  @ApiEndpoint(saveRoutingMemberEndpoint())
  async saveMember(
    @IdParam('userId') userId: string,
    @Body() body: SaveRoutingMemberRequestDto
  ): Promise<UnifiedGetResponse<RoutingMemberResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.members.save(userId, body),
      message: LEAD_ROUTING_MESSAGES.MEMBER_SAVED,
    });
  }

  @Delete('members/:userId')
  @ApiEndpoint(deleteRoutingMemberEndpoint())
  async removeMember(@IdParam('userId') userId: string): Done {
    await this.members.remove(userId);
    return GetResponseFactory.createGetResponse({
      data: null,
      message: LEAD_ROUTING_MESSAGES.MEMBER_DELETED,
    });
  }

  @Get('rules')
  @ApiEndpoint(listRoutingRulesEndpoint())
  async listRules(): Promise<UnifiedGetResponse<RoutingRuleResponseDto[]>> {
    return GetResponseFactory.createGetResponse({
      data: await this.rules.findAll(),
      message: LEAD_ROUTING_MESSAGES.RULES_LOADED,
    });
  }

  @Post('rules')
  @ApiEndpoint(saveRoutingRuleEndpoint())
  async createRule(@Body() body: SaveRoutingRuleRequestDto): RuleResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.rules.create(body),
      message: LEAD_ROUTING_MESSAGES.RULE_SAVED,
      status: HttpStatus.CREATED,
    });
  }

  @Put('rules/:id')
  @ApiEndpoint(saveRoutingRuleEndpoint())
  async updateRule(
    @IdParam() id: string,
    @Body() body: SaveRoutingRuleRequestDto
  ): RuleResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.rules.update(id, body),
      message: LEAD_ROUTING_MESSAGES.RULE_SAVED,
    });
  }

  @Delete('rules/:id')
  @ApiEndpoint(deleteRoutingRuleEndpoint())
  async removeRule(@IdParam() id: string): Done {
    await this.rules.remove(id);
    return GetResponseFactory.createGetResponse({
      data: null,
      message: LEAD_ROUTING_MESSAGES.RULE_DELETED,
    });
  }

  @Get('score-rules')
  @ApiEndpoint(listScoreRulesEndpoint())
  async listScoreRules(): Promise<UnifiedGetResponse<ScoreRuleResponseDto[]>> {
    return GetResponseFactory.createGetResponse({
      data: await this.scoreRules.findAll(),
      message: LEAD_ROUTING_MESSAGES.SCORE_RULES_LOADED,
    });
  }

  @Post('score-rules')
  @ApiEndpoint(saveScoreRuleEndpoint())
  async createScoreRule(@Body() body: SaveScoreRuleRequestDto): ScoreResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.scoreRules.create(body),
      message: LEAD_ROUTING_MESSAGES.SCORE_RULE_SAVED,
      status: HttpStatus.CREATED,
    });
  }

  @Put('score-rules/:id')
  @ApiEndpoint(saveScoreRuleEndpoint())
  async updateScoreRule(
    @IdParam() id: string,
    @Body() body: SaveScoreRuleRequestDto
  ): ScoreResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.scoreRules.update(id, body),
      message: LEAD_ROUTING_MESSAGES.SCORE_RULE_SAVED,
    });
  }

  @Delete('score-rules/:id')
  @ApiEndpoint(deleteScoreRuleEndpoint())
  async removeScoreRule(@IdParam() id: string): Done {
    await this.scoreRules.remove(id);
    return GetResponseFactory.createGetResponse({
      data: null,
      message: LEAD_ROUTING_MESSAGES.SCORE_RULE_DELETED,
    });
  }
}
