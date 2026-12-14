import { periodDays, toPeriod } from '@modules/base/core/domain/util';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import {
  USER_DIRECTORY_PORT,
  UserDirectoryPort,
} from '@modules/identity/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  SALES_INSIGHT_MESSAGES,
  TARGET_MAX_DAYS,
  TARGET_MAX_ROWS,
} from '../../domain/constant';
import { SalesTarget } from '../../domain/entity';
import {
  SALES_INSIGHT_REPOSITORY_TOKEN,
  SALES_TARGET_REPOSITORY_TOKEN,
  SalesInsightRepositoryPort,
  SalesTargetRepositoryPort,
} from '../../domain/interface';
import { SalesTargetResponseDto, SaveSalesTargetRequestDto } from '../dto';

/** Sales goals per expert or for the team, with what was reached (13.13). */
@Injectable()
export class SalesTargetService {
  constructor(
    @Inject(SALES_TARGET_REPOSITORY_TOKEN)
    private readonly targets: SalesTargetRepositoryPort,
    @Inject(SALES_INSIGHT_REPOSITORY_TOKEN)
    private readonly insights: SalesInsightRepositoryPort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort
  ) {}

  async list(): Promise<SalesTargetResponseDto[]> {
    const rows = await this.targets.findRecent(TARGET_MAX_ROWS);
    return this.withProgress(rows);
  }

  async create(
    input: SaveSalesTargetRequestDto
  ): Promise<SalesTargetResponseDto> {
    if ((await this.targets.count()) >= TARGET_MAX_ROWS) {
      throw AppException.badRequest(SALES_INSIGHT_MESSAGES.TOO_MANY_TARGETS);
    }
    const values = await this.validated(input);
    const [saved] = await this.withProgress([
      await this.targets.create(values),
    ]);
    return saved;
  }

  async update(
    id: string,
    input: SaveSalesTargetRequestDto
  ): Promise<SalesTargetResponseDto> {
    const target = await this.getById(id);
    Object.assign(target, await this.validated(input));
    const [saved] = await this.withProgress([await this.targets.save(target)]);
    return saved;
  }

  async remove(id: string): Promise<void> {
    await this.getById(id);
    await this.targets.softDelete(id);
  }

  private async validated(
    input: SaveSalesTargetRequestDto
  ): Promise<Partial<SalesTarget>> {
    const startsOn = input.startsOn.slice(0, 10);
    const endsOn = input.endsOn.slice(0, 10);
    const days = periodDays(toPeriod(startsOn, endsOn));
    if (!(days >= 1 && days <= TARGET_MAX_DAYS)) {
      throw AppException.badRequest(
        SALES_INSIGHT_MESSAGES.TARGET_RANGE_INVALID
      );
    }
    const goals = [input.wonAmount, input.wonDeals, input.convertedLeads];
    if (goals.every(goal => goal === null || goal === undefined)) {
      throw AppException.badRequest(SALES_INSIGHT_MESSAGES.TARGET_EMPTY);
    }
    const userId = input.userId ?? null;
    if (userId && !(await this.users.isActiveMember(userId))) {
      throw AppException.badRequest(SALES_INSIGHT_MESSAGES.TARGET_USER_INVALID);
    }
    return {
      userId,
      startsOn,
      endsOn,
      wonAmount: input.wonAmount ?? null,
      wonDeals: input.wonDeals ?? null,
      convertedLeads: input.convertedLeads ?? null,
    };
  }

  private async withProgress(
    rows: SalesTarget[]
  ): Promise<SalesTargetResponseDto[]> {
    const names = await this.users.findNames(
      rows.flatMap(row => (row.userId ? [row.userId] : []))
    );
    return Promise.all(
      rows.map(async row =>
        SalesTargetResponseDto.fromEntity(
          row,
          row.userId ? (names.get(row.userId) ?? null) : null,
          await this.insights.targetActuals(
            row.userId,
            toPeriod(row.startsOn, row.endsOn)
          )
        )
      )
    );
  }

  private async getById(id: string): Promise<SalesTarget> {
    const target = await this.targets.findById(id);
    if (!target) {
      throw AppException.notFound(SALES_INSIGHT_MESSAGES.TARGET_NOT_FOUND);
    }
    return target;
  }
}
