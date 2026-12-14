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
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { TASK_MESSAGES } from '../../domain/constant';
import {
  calendarTasksEndpoint,
  cancelTaskEndpoint,
  completeTaskEndpoint,
  createTaskEndpoint,
  deleteTaskEndpoint,
  getTaskEndpoint,
  listTasksEndpoint,
  reopenTaskEndpoint,
  summaryTasksEndpoint,
  updateTaskEndpoint,
} from '../../use-case/config';
import {
  CompleteTaskRequestDto,
  SaveTaskRequestDto,
  TaskCalendarQueryRequestDto,
  TaskListQueryRequestDto,
  TaskResponseDto,
  TaskSummaryQueryRequestDto,
  TaskSummaryResponseDto,
} from '../../use-case/dto';
import { TaskService } from '../../use-case/service';

@ApiTags('Tasks')
@Controller('tasks')
@AccessArea(AccessSection.TASKS)
@Roles(RoleType.OWNER, RoleType.MANAGER, RoleType.AGENT)
export class TaskController {
  constructor(private readonly tasks: TaskService) {}

  @Get()
  @ApiEndpoint(listTasksEndpoint())
  async list(
    @Query() query: TaskListQueryRequestDto
  ): Promise<UnifiedPaginatedResponse<TaskResponseDto>> {
    const page = await this.tasks.findPage(query);
    return PaginatedResponseFactory.createPaginatedResponse({
      ...page,
      data: page.items,
      message: TASK_MESSAGES.LIST_LOADED,
    });
  }

  @Get('calendar')
  @ApiEndpoint(calendarTasksEndpoint())
  async calendar(
    @Query() query: TaskCalendarQueryRequestDto
  ): Promise<UnifiedGetResponse<TaskResponseDto[]>> {
    return GetResponseFactory.createGetResponse({
      data: await this.tasks.findCalendar(query),
      message: TASK_MESSAGES.LIST_LOADED,
    });
  }

  @Get('summary')
  @ApiEndpoint(summaryTasksEndpoint())
  async summary(
    @Query() query: TaskSummaryQueryRequestDto
  ): Promise<UnifiedGetResponse<TaskSummaryResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.tasks.summarize(query.assigneeUserId),
      message: TASK_MESSAGES.SUMMARY_LOADED,
    });
  }

  @Get(':id')
  @ApiEndpoint(getTaskEndpoint())
  async get(
    @Param('id', ParseUUIDPipe) id: string
  ): Promise<UnifiedGetResponse<TaskResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.tasks.getOne(id),
      message: TASK_MESSAGES.LIST_LOADED,
    });
  }

  @Post()
  @ApiEndpoint(createTaskEndpoint())
  async create(
    @Body() body: SaveTaskRequestDto
  ): Promise<UnifiedGetResponse<TaskResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.tasks.create(body),
      message: TASK_MESSAGES.CREATED,
      status: HttpStatus.CREATED,
    });
  }

  @Put(':id')
  @ApiEndpoint(updateTaskEndpoint())
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: SaveTaskRequestDto
  ): Promise<UnifiedGetResponse<TaskResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.tasks.update(id, body),
      message: TASK_MESSAGES.UPDATED,
    });
  }

  @Post(':id/complete')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(completeTaskEndpoint())
  async complete(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: CompleteTaskRequestDto
  ): Promise<UnifiedGetResponse<TaskResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.tasks.complete(id, body.resultNote),
      message: TASK_MESSAGES.COMPLETED,
    });
  }

  @Post(':id/cancel')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(cancelTaskEndpoint())
  async cancel(
    @Param('id', ParseUUIDPipe) id: string
  ): Promise<UnifiedGetResponse<TaskResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.tasks.cancel(id),
      message: TASK_MESSAGES.CANCELLED,
    });
  }

  @Post(':id/reopen')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(reopenTaskEndpoint())
  async reopen(
    @Param('id', ParseUUIDPipe) id: string
  ): Promise<UnifiedGetResponse<TaskResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.tasks.reopen(id),
      message: TASK_MESSAGES.REOPENED,
    });
  }

  @Delete(':id')
  @ApiEndpoint(deleteTaskEndpoint())
  async remove(
    @Param('id', ParseUUIDPipe) id: string
  ): Promise<UnifiedGetResponse<null>> {
    await this.tasks.remove(id);
    return GetResponseFactory.createGetResponse({
      data: null,
      message: TASK_MESSAGES.DELETED,
    });
  }
}
