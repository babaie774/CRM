import { AppException } from '@modules/base/error-monitoring/domain/exception';

import { Inject, Injectable } from '@nestjs/common';

import { IDENTITY_MESSAGES } from '../../domain/constant';
import { Team } from '../../domain/entity';
import {
  TEAM_REPOSITORY_TOKEN,
  TeamRepositoryPort,
} from '../../domain/interface';
import { SaveTeamRequestDto } from '../dto';

@Injectable()
export class TeamService {
  constructor(
    @Inject(TEAM_REPOSITORY_TOKEN) private readonly teams: TeamRepositoryPort
  ) {}

  findAll(): Promise<Team[]> {
    return this.teams.findAll();
  }

  async create(input: SaveTeamRequestDto): Promise<Team> {
    await this.checkNameFree(input.name);
    return this.teams.create({
      name: input.name,
      leaderUserId: input.leaderUserId ?? null,
    });
  }

  async update(id: string, input: SaveTeamRequestDto): Promise<Team> {
    const team = await this.getById(id);
    if (team.name !== input.name) {
      await this.checkNameFree(input.name);
    }
    team.name = input.name;
    team.leaderUserId = input.leaderUserId ?? null;
    return this.teams.save(team);
  }

  async remove(id: string): Promise<void> {
    await this.getById(id);
    await this.teams.softDelete(id);
  }

  private async getById(id: string): Promise<Team> {
    const team = await this.teams.findById(id);
    if (!team) {
      throw AppException.notFound(IDENTITY_MESSAGES.TEAM_NOT_FOUND);
    }
    return team;
  }

  private async checkNameFree(name: string): Promise<void> {
    if (await this.teams.findByName(name)) {
      throw AppException.conflict(IDENTITY_MESSAGES.TEAM_NAME_TAKEN);
    }
  }
}
