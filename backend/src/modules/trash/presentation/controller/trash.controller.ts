import { RoleType } from '@modules/base/auth/domain/enum';
import { Roles } from '@modules/base/auth/presentation/decorator';
import { IdParam } from '@modules/base/core/presentation/decorator';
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
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { TRASH_MESSAGES } from '../../domain/constant';
import {
  listTrashEndpoint,
  listTrashTypesEndpoint,
  restoreTrashEndpoint,
} from '../../use-case/config';
import {
  TrashItemResponseDto,
  TrashListQueryRequestDto,
  TrashTypeResponseDto,
} from '../../use-case/dto';
import { TrashService } from '../../use-case/service';

@ApiTags('Recycle bin')
@Controller('trash')
@Roles(RoleType.OWNER, RoleType.MANAGER)
export class TrashController {
  constructor(private readonly trash: TrashService) {}

  @Get('types')
  @ApiEndpoint(listTrashTypesEndpoint())
  async types(): Promise<UnifiedGetResponse<TrashTypeResponseDto[]>> {
    return GetResponseFactory.createGetResponse({
      data: await this.trash.types(),
      message: TRASH_MESSAGES.TYPES_LOADED,
    });
  }

  @Get()
  @ApiEndpoint(listTrashEndpoint())
  async list(
    @Query() query: TrashListQueryRequestDto
  ): Promise<UnifiedPaginatedResponse<TrashItemResponseDto>> {
    const page = await this.trash.list(query);
    return PaginatedResponseFactory.createPaginatedResponse({
      ...page,
      data: page.items,
      message: TRASH_MESSAGES.LISTED,
    });
  }

  @Post(':type/:id/restore')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(restoreTrashEndpoint())
  async restore(
    @Param('type') type: string,
    @IdParam() id: string
  ): Promise<UnifiedGetResponse<null>> {
    await this.trash.restore(type, id);
    return GetResponseFactory.createGetResponse({
      data: null,
      message: TRASH_MESSAGES.RESTORED,
    });
  }
}
