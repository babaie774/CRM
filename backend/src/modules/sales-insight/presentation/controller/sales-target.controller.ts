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

import { SALES_INSIGHT_MESSAGES } from '../../domain/constant';
import {
  deleteTargetEndpoint,
  listTargetsEndpoint,
  saveTargetEndpoint,
} from '../../use-case/config';
import {
  SalesTargetResponseDto,
  SaveSalesTargetRequestDto,
} from '../../use-case/dto';
import { SalesTargetService } from '../../use-case/service';
import { InsightManagers } from '../decorator';

type TargetResponse = Promise<UnifiedGetResponse<SalesTargetResponseDto>>;

@Controller('sales-targets')
@InsightManagers()
export class SalesTargetController {
  constructor(private readonly targets: SalesTargetService) {}

  @Get()
  @ApiEndpoint(listTargetsEndpoint())
  async list(): Promise<UnifiedGetResponse<SalesTargetResponseDto[]>> {
    return GetResponseFactory.createGetResponse({
      data: await this.targets.list(),
      message: SALES_INSIGHT_MESSAGES.TARGETS_LOADED,
    });
  }

  @Post()
  @ApiEndpoint(saveTargetEndpoint())
  async create(@Body() body: SaveSalesTargetRequestDto): TargetResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.targets.create(body),
      message: SALES_INSIGHT_MESSAGES.TARGET_SAVED,
      status: HttpStatus.CREATED,
    });
  }

  @Put(':id')
  @ApiEndpoint(saveTargetEndpoint())
  async update(
    @IdParam() id: string,
    @Body() body: SaveSalesTargetRequestDto
  ): TargetResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.targets.update(id, body),
      message: SALES_INSIGHT_MESSAGES.TARGET_SAVED,
    });
  }

  @Delete(':id')
  @ApiEndpoint(deleteTargetEndpoint())
  async remove(@IdParam() id: string): Promise<UnifiedGetResponse<null>> {
    await this.targets.remove(id);
    return GetResponseFactory.createGetResponse({
      data: null,
      message: SALES_INSIGHT_MESSAGES.TARGET_DELETED,
    });
  }
}
