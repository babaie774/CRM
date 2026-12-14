import { RoleType, AccessSection } from '@modules/base/auth/domain/enum';
import { Roles, AccessArea } from '@modules/base/auth/presentation/decorator';
import { UnifiedGetResponse } from '@modules/base/response/domain/interface';
import { GetResponseFactory } from '@modules/base/response/use-case/factory';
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

import { APPOINTMENT_MESSAGES } from '../../domain/constant';
import {
  createAppointmentEndpoint,
  deleteAppointmentEndpoint,
  getAppointmentEndpoint,
  rangeAppointmentsEndpoint,
  statusAppointmentEndpoint,
  updateAppointmentEndpoint,
} from '../../use-case/config';
import {
  AppointmentRangeQueryRequestDto,
  AppointmentResponseDto,
  ChangeAppointmentStatusRequestDto,
  SaveAppointmentRequestDto,
} from '../../use-case/dto';
import { AppointmentService } from '../../use-case/service';

type OneResponse = Promise<UnifiedGetResponse<AppointmentResponseDto>>;

@ApiTags('Appointments')
@Controller('appointments')
@AccessArea(AccessSection.APPOINTMENTS)
@Roles(RoleType.OWNER, RoleType.MANAGER, RoleType.AGENT)
export class AppointmentController {
  constructor(private readonly appointments: AppointmentService) {}

  @Get()
  @ApiEndpoint(rangeAppointmentsEndpoint())
  async range(
    @Query() query: AppointmentRangeQueryRequestDto
  ): Promise<UnifiedGetResponse<AppointmentResponseDto[]>> {
    return GetResponseFactory.createGetResponse({
      data: await this.appointments.findInRange(query),
      message: APPOINTMENT_MESSAGES.LIST_LOADED,
    });
  }

  @Get(':id')
  @ApiEndpoint(getAppointmentEndpoint())
  async get(@Param('id', ParseUUIDPipe) id: string): OneResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.appointments.getOne(id),
      message: APPOINTMENT_MESSAGES.LOADED,
    });
  }

  @Post()
  @ApiEndpoint(createAppointmentEndpoint())
  async create(@Body() body: SaveAppointmentRequestDto): OneResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.appointments.create(body),
      message: APPOINTMENT_MESSAGES.CREATED,
      status: HttpStatus.CREATED,
    });
  }

  @Put(':id')
  @ApiEndpoint(updateAppointmentEndpoint())
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: SaveAppointmentRequestDto
  ): OneResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.appointments.update(id, body),
      message: APPOINTMENT_MESSAGES.UPDATED,
    });
  }

  @Post(':id/status')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(statusAppointmentEndpoint())
  async changeStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: ChangeAppointmentStatusRequestDto
  ): OneResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.appointments.changeStatus(id, body.status),
      message: APPOINTMENT_MESSAGES.STATUS_CHANGED,
    });
  }

  @Delete(':id')
  @Roles(RoleType.OWNER, RoleType.MANAGER)
  @ApiEndpoint(deleteAppointmentEndpoint())
  async remove(
    @Param('id', ParseUUIDPipe) id: string
  ): Promise<UnifiedGetResponse<null>> {
    await this.appointments.remove(id);
    return GetResponseFactory.createGetResponse({
      data: null,
      message: APPOINTMENT_MESSAGES.DELETED,
    });
  }
}
