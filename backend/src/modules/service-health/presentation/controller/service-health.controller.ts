import { RoleType } from '@modules/base/auth/domain/enum';
import { Roles } from '@modules/base/auth/presentation/decorator';
import { ok, One } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { SERVICE_HEALTH_MESSAGES as M } from '../../domain/constant';
import { serviceHealthEndpoint } from '../../use-case/config';
import { ServiceHealthResponseDto } from '../../use-case/dto';
import { ServiceHealthService } from '../../use-case/service';

/** The service health page of a business (16.10). */
@ApiTags('Service health')
@Controller('service-health')
@Roles(RoleType.OWNER, RoleType.MANAGER)
export class ServiceHealthController {
  constructor(private readonly health: ServiceHealthService) {}

  @Get()
  @ApiEndpoint(serviceHealthEndpoint())
  async status(): One<ServiceHealthResponseDto> {
    return ok(await this.health.status(), M.HEALTH_LOADED);
  }
}
