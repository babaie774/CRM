import { RoleType } from '@modules/base/auth/domain/enum';
import { Roles } from '@modules/base/auth/presentation/decorator';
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

import { TICKET_MESSAGES } from '../../domain/constant';
import {
  deleteTicketCategoryEndpoint,
  listTicketCategoriesEndpoint,
  saveTicketCategoryEndpoint,
} from '../../use-case/config';
import {
  SaveTicketCategoryRequestDto,
  TicketCategoryListQueryRequestDto,
  TicketCategoryResponseDto,
} from '../../use-case/dto';
import { TicketCategoryService } from '../../use-case/service';

@ApiTags('Tickets')
@Controller('ticket-categories')
@Roles(RoleType.OWNER, RoleType.MANAGER)
export class TicketCategoryController {
  constructor(private readonly categories: TicketCategoryService) {}

  @Get()
  @Roles(RoleType.OWNER, RoleType.MANAGER, RoleType.AGENT)
  @ApiEndpoint(listTicketCategoriesEndpoint())
  async list(
    @Query() query: TicketCategoryListQueryRequestDto
  ): Promise<UnifiedGetResponse<TicketCategoryResponseDto[]>> {
    return GetResponseFactory.createGetResponse({
      data: await this.categories.findAll(query.includeInactive),
      message: TICKET_MESSAGES.CATEGORY_LIST_LOADED,
    });
  }

  @Post()
  @ApiEndpoint(saveTicketCategoryEndpoint())
  async create(
    @Body() body: SaveTicketCategoryRequestDto
  ): Promise<UnifiedGetResponse<TicketCategoryResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.categories.create(body),
      message: TICKET_MESSAGES.CATEGORY_SAVED,
      status: HttpStatus.CREATED,
    });
  }

  @Put(':id')
  @ApiEndpoint(saveTicketCategoryEndpoint())
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: SaveTicketCategoryRequestDto
  ): Promise<UnifiedGetResponse<TicketCategoryResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.categories.update(id, body),
      message: TICKET_MESSAGES.CATEGORY_SAVED,
    });
  }

  @Delete(':id')
  @ApiEndpoint(deleteTicketCategoryEndpoint())
  async remove(
    @Param('id', ParseUUIDPipe) id: string
  ): Promise<UnifiedGetResponse<null>> {
    await this.categories.remove(id);
    return GetResponseFactory.createGetResponse({
      data: null,
      message: TICKET_MESSAGES.CATEGORY_DELETED,
    });
  }
}
