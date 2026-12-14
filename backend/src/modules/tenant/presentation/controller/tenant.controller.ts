import { UnifiedGetResponse } from '@modules/base/response/domain/interface';
import { GetResponseFactory } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { TENANT_MESSAGES } from '../../domain/constant';
import { currentTenantEndpoint } from '../../use-case/config';
import { TenantResponseDto } from '../../use-case/dto';
import { TenantService } from '../../use-case/service';

@ApiTags('Tenant')
@Controller('tenants')
export class TenantController {
  constructor(private readonly tenants: TenantService) {}

  @Get('current')
  @ApiEndpoint(currentTenantEndpoint())
  async current(): Promise<UnifiedGetResponse<TenantResponseDto>> {
    const tenant = await this.tenants.getCurrent();
    return GetResponseFactory.createGetResponse({
      data: TenantResponseDto.fromEntity(tenant),
      message: TENANT_MESSAGES.LOADED,
    });
  }
}
