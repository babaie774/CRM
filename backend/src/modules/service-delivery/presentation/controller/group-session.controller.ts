import { IdParam } from '@modules/base/core/presentation/decorator';
import { Many, ok, okPage, One } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import {
  Body,
  Controller,
  Delete,
  Get,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { SERVICE_DELIVERY_MESSAGES as M } from '../../domain/constant';
import {
  addAttendeeEndpoint,
  addCreditEndpoint,
  attendanceEndpoint,
  getSessionEndpoint,
  listCreditsEndpoint,
  listSessionsEndpoint,
  removeAttendeeEndpoint,
  saveSessionEndpoint,
} from '../../use-case/config';
import {
  AddAttendeeRequestDto,
  AttendanceRequestDto,
  CreditQueryRequestDto,
  CreditResponseDto,
  SaveCreditRequestDto,
  SaveSessionRequestDto,
  SessionDetailResponseDto,
  SessionQueryRequestDto,
  SessionResponseDto,
} from '../../use-case/dto';
import { GroupSessionService } from '../../use-case/service';

type Detail = One<SessionDetailResponseDto>;

@ApiTags('Service delivery')
@Controller('group-sessions')
export class GroupSessionController {
  constructor(private readonly sessions: GroupSessionService) {}

  @Get()
  @ApiEndpoint(listSessionsEndpoint())
  async list(@Query() query: SessionQueryRequestDto): Many<SessionResponseDto> {
    return okPage(await this.sessions.list(query), M.SESSIONS_LOADED);
  }

  @Post()
  @ApiEndpoint(saveSessionEndpoint())
  async create(@Body() body: SaveSessionRequestDto): Detail {
    return ok(await this.sessions.save(null, body), M.SESSION_SAVED, true);
  }

  @Get(':id')
  @ApiEndpoint(getSessionEndpoint())
  async get(@IdParam() id: string): Detail {
    return ok(await this.sessions.get(id), M.SESSION_LOADED);
  }

  @Put(':id')
  @ApiEndpoint(saveSessionEndpoint())
  async update(
    @IdParam() id: string,
    @Body() body: SaveSessionRequestDto
  ): Detail {
    return ok(await this.sessions.save(id, body), M.SESSION_SAVED);
  }

  @Post(':id/attendees')
  @ApiEndpoint(addAttendeeEndpoint())
  async add(
    @IdParam() id: string,
    @Body() body: AddAttendeeRequestDto
  ): Detail {
    return ok(await this.sessions.addAttendee(id, body), M.ATTENDEE_SAVED);
  }

  @Post(':id/attendees/:attendeeId')
  @ApiEndpoint(attendanceEndpoint())
  async attendance(
    @IdParam() id: string,
    @IdParam('attendeeId') attendeeId: string,
    @Body() body: AttendanceRequestDto
  ): Detail {
    return ok(
      await this.sessions.setAttendance(id, attendeeId, body.status),
      M.ATTENDEE_SAVED
    );
  }

  @Delete(':id/attendees/:attendeeId')
  @ApiEndpoint(removeAttendeeEndpoint())
  async remove(
    @IdParam() id: string,
    @IdParam('attendeeId') attendeeId: string
  ): Detail {
    return ok(
      await this.sessions.removeAttendee(id, attendeeId),
      M.ATTENDEE_REMOVED
    );
  }
}

@ApiTags('Service delivery')
@Controller('service-credits')
export class ServiceCreditController {
  constructor(private readonly sessions: GroupSessionService) {}

  @Get()
  @ApiEndpoint(listCreditsEndpoint())
  async list(@Query() query: CreditQueryRequestDto): One<CreditResponseDto[]> {
    return ok(await this.sessions.credits(query.contactId), M.CREDITS_LOADED);
  }

  @Post()
  @ApiEndpoint(addCreditEndpoint())
  async add(@Body() body: SaveCreditRequestDto): One<CreditResponseDto> {
    return ok(await this.sessions.addCredit(body), M.CREDIT_SAVED, true);
  }
}
