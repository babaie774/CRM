import { RoleType } from '@modules/base/auth/domain/enum';
import { Roles } from '@modules/base/auth/presentation/decorator';
import { IdParam } from '@modules/base/core/presentation/decorator';
import { UnifiedGetResponse } from '@modules/base/response/domain/interface';
import { GetResponseFactory } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { INTEGRATION_MESSAGES } from '../../domain/constant';
import {
  createApiKeyEndpoint,
  listApiKeysEndpoint,
  revokeApiKeyEndpoint,
} from '../../use-case/config';
import {
  ApiKeyResponseDto,
  CreateApiKeyRequestDto,
  CreatedApiKeyResponseDto,
} from '../../use-case/dto';
import { ApiKeyService } from '../../use-case/service';

@ApiTags('API keys')
@Controller('api-keys')
@Roles(RoleType.OWNER)
export class ApiKeyController {
  constructor(private readonly keys: ApiKeyService) {}

  @Get()
  @ApiEndpoint(listApiKeysEndpoint())
  async list(): Promise<UnifiedGetResponse<ApiKeyResponseDto[]>> {
    return GetResponseFactory.createGetResponse({
      data: await this.keys.findAll(),
      message: INTEGRATION_MESSAGES.KEYS_LOADED,
    });
  }

  @Post()
  @ApiEndpoint(createApiKeyEndpoint())
  async create(
    @Body() body: CreateApiKeyRequestDto
  ): Promise<UnifiedGetResponse<CreatedApiKeyResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.keys.create(body),
      message: INTEGRATION_MESSAGES.KEY_CREATED,
      status: HttpStatus.CREATED,
    });
  }

  @Post(':id/revoke')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(revokeApiKeyEndpoint())
  async revoke(
    @IdParam() id: string
  ): Promise<UnifiedGetResponse<ApiKeyResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.keys.revoke(id),
      message: INTEGRATION_MESSAGES.KEY_REVOKED,
    });
  }
}
