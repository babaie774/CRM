import { AppException } from '@modules/base/error-monitoring/domain/exception';

import { Inject, Injectable } from '@nestjs/common';

import { LEAD_ROUTING_MESSAGES, SCORE_MAX_RULES } from '../../domain/constant';
import { LeadScoreRule } from '../../domain/entity';
import { ScoreOperator } from '../../domain/enum';
import {
  LEAD_SCORE_RULE_REPOSITORY_TOKEN,
  LeadScoreRuleRepositoryPort,
} from '../../domain/interface';
import { isValidScoreRule } from '../../domain/util';
import { SaveScoreRuleRequestDto, ScoreRuleResponseDto } from '../dto';

/** The tenant's scoring rules (04.08). */
@Injectable()
export class ScoreRuleService {
  constructor(
    @Inject(LEAD_SCORE_RULE_REPOSITORY_TOKEN)
    private readonly rules: LeadScoreRuleRepositoryPort
  ) {}

  async findAll(): Promise<ScoreRuleResponseDto[]> {
    const rows = await this.rules.findAll();
    return rows.map(row => ScoreRuleResponseDto.fromEntity(row));
  }

  async create(input: SaveScoreRuleRequestDto): Promise<ScoreRuleResponseDto> {
    if ((await this.rules.count()) >= SCORE_MAX_RULES) {
      throw AppException.badRequest(LEAD_ROUTING_MESSAGES.TOO_MANY_SCORE_RULES);
    }
    return ScoreRuleResponseDto.fromEntity(
      await this.rules.create(this.toValues(input))
    );
  }

  async update(
    id: string,
    input: SaveScoreRuleRequestDto
  ): Promise<ScoreRuleResponseDto> {
    const rule = await this.getById(id);
    Object.assign(rule, this.toValues(input));
    return ScoreRuleResponseDto.fromEntity(await this.rules.save(rule));
  }

  async remove(id: string): Promise<void> {
    await this.getById(id);
    await this.rules.remove(id);
  }

  private async getById(id: string): Promise<LeadScoreRule> {
    const rule = await this.rules.findById(id);
    if (!rule) {
      throw AppException.notFound(LEAD_ROUTING_MESSAGES.SCORE_RULE_NOT_FOUND);
    }
    return rule;
  }

  private toValues(input: SaveScoreRuleRequestDto): Partial<LeadScoreRule> {
    const value =
      input.operator === ScoreOperator.IS_SET
        ? null
        : (input.value?.trim() ?? null);
    if (!isValidScoreRule(input.field, input.operator, value)) {
      throw AppException.badRequest(LEAD_ROUTING_MESSAGES.SCORE_RULE_INVALID);
    }
    return {
      field: input.field,
      operator: input.operator,
      value,
      points: input.points,
      isActive: input.isActive ?? true,
    };
  }
}
