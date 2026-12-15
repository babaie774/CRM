import { RoleType, AccessSection } from '@modules/base/auth/domain/enum';
import { Roles, AccessArea } from '@modules/base/auth/presentation/decorator';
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
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { ACTIVITY_MESSAGES } from '../../domain/constant';
import {
  createActivityEndpoint,
  deleteActivityEndpoint,
  listActivitiesEndpoint,
  updateActivityEndpoint,
} from '../../use-case/config';
import {
  ActivityListQueryRequestDto,
  ActivityResponseDto,
  SaveActivityRequestDto,
} from '../../use-case/dto';
import { ActivityService } from '../../use-case/service';

@ApiTags('Activities')
@Controller('activities')
@AccessArea(AccessSection.ACTIVITIES)
@Roles(RoleType.OWNER, RoleType.MANAGER, RoleType.AGENT)
export class ActivityController {
  constructor(private readonly activities: ActivityService) {}

  @Get()
  @ApiEndpoint(listActivitiesEndpoint())
  async list(
    @Query() query: ActivityListQueryRequestDto
  ): Promise<UnifiedPaginatedResponse<ActivityResponseDto>> {
    const page = await this.activities.findPage(query);
    return PaginatedResponseFactory.createPaginatedResponse({
      ...page,
      data: page.items,
      message: ACTIVITY_MESSAGES.LIST_LOADED,
    });
  }

  @Post()
  @ApiEndpoint(createActivityEndpoint())
  async create(
    @Body() body: SaveActivityRequestDto
  ): Promise<UnifiedGetResponse<ActivityResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.activities.create(body),
      message: ACTIVITY_MESSAGES.SAVED,
      status: HttpStatus.CREATED,
    });
  }

  @Put(':id')
  @ApiEndpoint(updateActivityEndpoint())
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: SaveActivityRequestDto
  ): Promise<UnifiedGetResponse<ActivityResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.activities.update(id, body),
      message: ACTIVITY_MESSAGES.SAVED,
    });
  }

  @Delete(':id')
  @ApiEndpoint(deleteActivityEndpoint())
  async remove(
    @Param('id', ParseUUIDPipe) id: string
  ): Promise<UnifiedGetResponse<null>> {
    await this.activities.remove(id);
    return GetResponseFactory.createGetResponse({
      data: null,
      message: ACTIVITY_MESSAGES.DELETED,
    });
  }
}
