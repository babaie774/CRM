import { RoleType } from '@modules/base/auth/domain/enum';
import { Roles } from '@modules/base/auth/presentation/decorator';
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
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { IDENTITY_MESSAGES } from '../../domain/constant';
import {
  createUserEndpoint,
  listUsersEndpoint,
  resetPasswordEndpoint,
  updateUserEndpoint,
  userOptionsEndpoint,
} from '../../use-case/config';
import {
  CreateUserRequestDto,
  ResetUserPasswordRequestDto,
  UpdateUserRequestDto,
  UserListQueryRequestDto,
  UserOptionResponseDto,
  UserResponseDto,
} from '../../use-case/dto';
import { UserService } from '../../use-case/service';

@ApiTags('Users')
@Controller('users')
export class UserController {
  constructor(private readonly users: UserService) {}

  @Get()
  @Roles(RoleType.OWNER, RoleType.MANAGER)
  @ApiEndpoint(listUsersEndpoint())
  async list(
    @Query() query: UserListQueryRequestDto
  ): Promise<UnifiedPaginatedResponse<UserResponseDto>> {
    const page = await this.users.findPage(query);
    return PaginatedResponseFactory.createPaginatedResponse({
      ...page,
      data: page.items.map(user => UserResponseDto.fromEntity(user)),
      message: IDENTITY_MESSAGES.USER_LIST_LOADED,
    });
  }

  @Get('options')
  @Roles(RoleType.OWNER, RoleType.MANAGER, RoleType.AGENT)
  @ApiEndpoint(userOptionsEndpoint())
  async options(): Promise<UnifiedGetResponse<UserOptionResponseDto[]>> {
    return GetResponseFactory.createGetResponse({
      data: await this.users.findOptions(),
      message: IDENTITY_MESSAGES.USER_LIST_LOADED,
    });
  }

  @Post()
  @Roles(RoleType.OWNER, RoleType.MANAGER)
  @ApiEndpoint(createUserEndpoint())
  async create(
    @Body() body: CreateUserRequestDto
  ): Promise<UnifiedGetResponse<UserResponseDto>> {
    const user = await this.users.create(body);
    return GetResponseFactory.createGetResponse({
      data: UserResponseDto.fromEntity(user),
      message: IDENTITY_MESSAGES.USER_CREATED,
      status: HttpStatus.CREATED,
    });
  }

  @Patch(':id')
  @Roles(RoleType.OWNER, RoleType.MANAGER)
  @ApiEndpoint(updateUserEndpoint())
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: UpdateUserRequestDto
  ): Promise<UnifiedGetResponse<UserResponseDto>> {
    const user = await this.users.update(id, body);
    return GetResponseFactory.createGetResponse({
      data: UserResponseDto.fromEntity(user),
      message: IDENTITY_MESSAGES.USER_UPDATED,
    });
  }

  @Post(':id/password')
  @HttpCode(HttpStatus.OK)
  @Roles(RoleType.OWNER, RoleType.MANAGER)
  @ApiEndpoint(resetPasswordEndpoint())
  async resetPassword(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: ResetUserPasswordRequestDto
  ): Promise<UnifiedGetResponse<null>> {
    await this.users.resetPassword(id, body.password);
    return GetResponseFactory.createGetResponse({
      data: null,
      message: IDENTITY_MESSAGES.PASSWORD_CHANGED,
    });
  }
}
