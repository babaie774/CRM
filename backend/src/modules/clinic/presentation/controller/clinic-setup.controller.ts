import { IdParam } from '@modules/base/core/presentation/decorator';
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

import { CLINIC_MESSAGES as MSG } from '../../domain/constant';
import {
  createServiceEndpoint,
  getClinicSettingsEndpoint,
  listMembersEndpoint,
  listServicesEndpoint,
  removeMemberEndpoint,
  saveClinicSettingsEndpoint,
  saveMemberEndpoint,
  updateServiceEndpoint,
} from '../../use-case/config';
import {
  ClinicMemberResponseDto,
  ClinicServiceResponseDto,
  ClinicSettingsResponseDto,
  SaveClinicSettingsRequestDto,
  SaveMemberRequestDto,
  SaveServiceRequestDto,
  ServiceQueryRequestDto,
} from '../../use-case/dto';
import { ClinicSetupService } from '../../use-case/service';
import { ClinicManagers, ClinicStaff } from '../decorator';

import { ok, Reply } from './clinic-response.util';

@Controller('clinic')
@ClinicStaff()
export class ClinicSetupController {
  constructor(private readonly setup: ClinicSetupService) {}

  @Get('settings')
  @ApiEndpoint(getClinicSettingsEndpoint())
  async getSettings(): Reply<ClinicSettingsResponseDto> {
    return ok(await this.setup.getSettings(), MSG.SETTINGS_LOADED);
  }

  @Put('settings')
  @ClinicManagers()
  @ApiEndpoint(saveClinicSettingsEndpoint())
  async saveSettings(
    @Body() body: SaveClinicSettingsRequestDto
  ): Reply<ClinicSettingsResponseDto> {
    return ok(await this.setup.saveSettings(body), MSG.SETTINGS_SAVED);
  }

  @Get('members')
  @ApiEndpoint(listMembersEndpoint())
  async members(): Reply<ClinicMemberResponseDto[]> {
    return ok(await this.setup.members(), MSG.MEMBERS_LOADED);
  }

  @Put('members/:userId')
  @ClinicManagers()
  @ApiEndpoint(saveMemberEndpoint())
  async saveMember(
    @IdParam('userId') userId: string,
    @Body() body: SaveMemberRequestDto
  ): Reply<ClinicMemberResponseDto> {
    return ok(await this.setup.saveMember(userId, body), MSG.MEMBER_SAVED);
  }

  @Delete('members/:userId')
  @ClinicManagers()
  @ApiEndpoint(removeMemberEndpoint())
  async removeMember(@IdParam('userId') userId: string): Reply<null> {
    await this.setup.removeMember(userId);
    return ok(null, MSG.MEMBER_REMOVED);
  }

  @Get('services')
  @ApiEndpoint(listServicesEndpoint())
  async services(
    @Query() query: ServiceQueryRequestDto
  ): Reply<ClinicServiceResponseDto[]> {
    return ok(
      await this.setup.services(Boolean(query.isActiveOnly)),
      MSG.SERVICES_LOADED
    );
  }

  @Post('services')
  @ClinicManagers()
  @ApiEndpoint(createServiceEndpoint())
  async createService(
    @Body() body: SaveServiceRequestDto
  ): Reply<ClinicServiceResponseDto> {
    return ok(await this.setup.saveService(body), MSG.SERVICE_SAVED);
  }

  @Put('services/:id')
  @ClinicManagers()
  @ApiEndpoint(updateServiceEndpoint())
  async updateService(
    @IdParam() id: string,
    @Body() body: SaveServiceRequestDto
  ): Reply<ClinicServiceResponseDto> {
    return ok(await this.setup.saveService(body, id), MSG.SERVICE_SAVED);
  }
}
