import { EXAMPLE_TEAM_NAME } from '@modules/base/swagger/domain/constant';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';

import { TEAM_NAME_MAX_LENGTH } from '../../domain/constant';
import { Team } from '../../domain/entity';

export class SaveTeamRequestDto {
  @ApiProperty({ example: EXAMPLE_TEAM_NAME })
  @IsString()
  @MaxLength(TEAM_NAME_MAX_LENGTH)
  name!: string;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsUUID()
  leaderUserId?: string | null;
}

export class TeamResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty({ nullable: true }) leaderUserId!: string | null;
  @ApiProperty() createdAt!: string;

  static fromEntity(team: Team): TeamResponseDto {
    return {
      id: team.id,
      name: team.name,
      leaderUserId: team.leaderUserId,
      createdAt: team.createdAt.toISOString(),
    };
  }
}
