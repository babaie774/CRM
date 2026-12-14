import { AppException } from '@modules/base/error-monitoring/domain/exception';

import { Inject, Injectable } from '@nestjs/common';

import {
  LEAD_ROUTING_MESSAGES,
  ROUTING_MAX_RULES,
} from '../../domain/constant';
import { LeadRoutingRule } from '../../domain/entity';
import {
  LEAD_ROUTING_RULE_REPOSITORY_TOKEN,
  LeadRoutingRuleRepositoryPort,
} from '../../domain/interface';
import { RoutingRuleResponseDto, SaveRoutingRuleRequestDto } from '../dto';

const unique = (values: string[]): string[] => [
  ...new Set(values.map(value => value.trim()).filter(Boolean)),
];

/** Which leads go to which experts (03.02–03.05). */
@Injectable()
export class RoutingRuleService {
  constructor(
    @Inject(LEAD_ROUTING_RULE_REPOSITORY_TOKEN)
    private readonly rules: LeadRoutingRuleRepositoryPort
  ) {}

  async findAll(): Promise<RoutingRuleResponseDto[]> {
    const rows = await this.rules.findAll();
    return rows.map(row => RoutingRuleResponseDto.fromEntity(row));
  }

  async create(
    input: SaveRoutingRuleRequestDto
  ): Promise<RoutingRuleResponseDto> {
    if ((await this.rules.count()) >= ROUTING_MAX_RULES) {
      throw AppException.badRequest(LEAD_ROUTING_MESSAGES.TOO_MANY_RULES);
    }
    const rule = await this.rules.create(this.toValues(input));
    return RoutingRuleResponseDto.fromEntity(rule);
  }

  async update(
    id: string,
    input: SaveRoutingRuleRequestDto
  ): Promise<RoutingRuleResponseDto> {
    const rule = await this.getById(id);
    Object.assign(rule, this.toValues(input));
    return RoutingRuleResponseDto.fromEntity(await this.rules.save(rule));
  }

  async remove(id: string): Promise<void> {
    await this.getById(id);
    await this.rules.remove(id);
  }

  private async getById(id: string): Promise<LeadRoutingRule> {
    const rule = await this.rules.findById(id);
    if (!rule)
      throw AppException.notFound(LEAD_ROUTING_MESSAGES.RULE_NOT_FOUND);
    return rule;
  }

  private toValues(input: SaveRoutingRuleRequestDto): Partial<LeadRoutingRule> {
    return {
      name: input.name.trim(),
      priority: input.priority ?? 0,
      sources: unique(input.sources),
      campaignIds: unique(input.campaignIds),
      cities: unique(input.cities),
      strategy: input.strategy,
      memberUserIds: unique(input.memberUserIds),
      isSkillMatched: input.isSkillMatched ?? false,
      isCityMatched: input.isCityMatched ?? false,
      isActive: input.isActive ?? true,
    };
  }
}
