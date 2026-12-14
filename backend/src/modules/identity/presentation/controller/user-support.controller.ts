import { RoleType } from '@modules/base/auth/domain/enum';
import { CloudOnly, Roles } from '@modules/base/auth/presentation/decorator';
import { UnifiedGetResponse } from '@modules/base/response/domain/interface';
import { GetResponseFactory } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import { Body, Controller, HttpStatus, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { IDENTITY_MESSAGES } from '../../domain/constant';
import { createUserSupportEndpoint } from '../../use-case/config';
import {
  CreateTenantUserSupportRequestDto,
  UserResponseDto,
} from '../../use-case/dto';
import { UserService } from '../../use-case/service';

@ApiTags('Users (support)')
@Controller('users')
@CloudOnly()
export class UserSupportController {
  constructor(private readonly users: UserService) {}

  @Post('support')
  @Roles(RoleType.ADMIN, RoleType.SUPPORT)
  @ApiEndpoint(createUserSupportEndpoint())
  async create(
    @Body() body: CreateTenantUserSupportRequestDto
  ): Promise<UnifiedGetResponse<UserResponseDto>> {
    const user = await this.users.createForTenant(body);
    return GetResponseFactory.createGetResponse({
      data: UserResponseDto.fromEntity(user),
      message: IDENTITY_MESSAGES.USER_CREATED,
      status: HttpStatus.CREATED,
    });
  }
}
