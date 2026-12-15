import { RoleType } from '@modules/base/auth/domain/enum';
import { Roles } from '@modules/base/auth/presentation/decorator';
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
import { ApiTags } from '@nestjs/swagger';

import { LEAD_MESSAGES } from '../../domain/constant';
import {
  deleteLostReasonEndpoint,
  listLostReasonsEndpoint,
  saveLostReasonEndpoint,
} from '../../use-case/config';
import {
  LostReasonResponseDto,
  SaveLostReasonRequestDto,
} from '../../use-case/dto';
import { LeadLostReasonService } from '../../use-case/service';

type ReasonResponse = Promise<UnifiedGetResponse<LostReasonResponseDto>>;

@ApiTags('Leads')
@Controller('lead-lost-reasons')
@Roles(RoleType.OWNER, RoleType.MANAGER)
export class LeadLostReasonController {
  constructor(private readonly reasons: LeadLostReasonService) {}

  @Get()
  @Roles(RoleType.OWNER, RoleType.MANAGER, RoleType.AGENT)
  @ApiEndpoint(listLostReasonsEndpoint())
  async list(): Promise<UnifiedGetResponse<LostReasonResponseDto[]>> {
    const rows = await this.reasons.findAll();
    return GetResponseFactory.createGetResponse({
      data: rows.map(row => LostReasonResponseDto.fromEntity(row)),
      message: LEAD_MESSAGES.REASONS_LOADED,
    });
  }

  @Post()
  @ApiEndpoint(saveLostReasonEndpoint())
  async create(@Body() body: SaveLostReasonRequestDto): ReasonResponse {
    return GetResponseFactory.createGetResponse({
      data: LostReasonResponseDto.fromEntity(await this.reasons.create(body)),
      message: LEAD_MESSAGES.REASON_SAVED,
      status: HttpStatus.CREATED,
    });
  }

  @Put(':id')
  @ApiEndpoint(saveLostReasonEndpoint())
  async update(
    @IdParam() id: string,
    @Body() body: SaveLostReasonRequestDto
  ): ReasonResponse {
    return GetResponseFactory.createGetResponse({
      data: LostReasonResponseDto.fromEntity(
        await this.reasons.update(id, body)
      ),
      message: LEAD_MESSAGES.REASON_SAVED,
    });
  }

  @Delete(':id')
  @ApiEndpoint(deleteLostReasonEndpoint())
  async remove(@IdParam() id: string): Promise<UnifiedGetResponse<null>> {
    await this.reasons.remove(id);
    return GetResponseFactory.createGetResponse({
      data: null,
      message: LEAD_MESSAGES.REASON_DELETED,
    });
  }
}
