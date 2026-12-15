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
import { ok, One } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import {
  Body,
  Controller,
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

import { NOTIFICATION_MESSAGES } from '../../domain/constant';
import {
  listNotificationsEndpoint,
  markAllReadEndpoint,
  markReadEndpoint,
  notificationSettingsEndpoint,
  saveNotificationSettingsEndpoint,
  unreadCountEndpoint,
} from '../../use-case/config';
import {
  NotificationListQueryRequestDto,
  NotificationResponseDto,
  NotificationSettingsResponseDto,
  SaveNotificationSettingsRequestDto,
  UnreadCountResponseDto,
} from '../../use-case/dto';
import { NotificationService } from '../../use-case/service';

@ApiTags('Notifications')
@Controller('notifications')
@Roles(RoleType.OWNER, RoleType.MANAGER, RoleType.AGENT)
export class NotificationController {
  constructor(private readonly notifications: NotificationService) {}

  @Get()
  @ApiEndpoint(listNotificationsEndpoint())
  async list(
    @Query() query: NotificationListQueryRequestDto
  ): Promise<UnifiedPaginatedResponse<NotificationResponseDto>> {
    const page = await this.notifications.findMine(query);
    return PaginatedResponseFactory.createPaginatedResponse({
      ...page,
      data: page.items.map(item => NotificationResponseDto.fromEntity(item)),
      message: NOTIFICATION_MESSAGES.LIST_LOADED,
    });
  }

  @Get('settings')
  @ApiEndpoint(notificationSettingsEndpoint())
  async settings(): One<NotificationSettingsResponseDto> {
    return ok(
      await this.notifications.mySettings(),
      NOTIFICATION_MESSAGES.SETTINGS_LOADED
    );
  }

  @Put('settings')
  @ApiEndpoint(saveNotificationSettingsEndpoint())
  async saveSettings(
    @Body() body: SaveNotificationSettingsRequestDto
  ): One<NotificationSettingsResponseDto> {
    return ok(
      await this.notifications.saveMySettings(body),
      NOTIFICATION_MESSAGES.SETTINGS_SAVED
    );
  }

  @Get('unread-count')
  @ApiEndpoint(unreadCountEndpoint())
  async unreadCount(): Promise<UnifiedGetResponse<UnreadCountResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: { unreadCount: await this.notifications.countMineUnread() },
      message: NOTIFICATION_MESSAGES.LIST_LOADED,
    });
  }

  @Post('read-all')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(markAllReadEndpoint())
  async markAllRead(): Promise<UnifiedGetResponse<null>> {
    await this.notifications.markAllRead();
    return GetResponseFactory.createGetResponse({
      data: null,
      message: NOTIFICATION_MESSAGES.ALL_MARKED_READ,
    });
  }

  @Post(':id/read')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(markReadEndpoint())
  async markRead(
    @Param('id', ParseUUIDPipe) id: string
  ): Promise<UnifiedGetResponse<null>> {
    await this.notifications.markRead(id);
    return GetResponseFactory.createGetResponse({
      data: null,
      message: NOTIFICATION_MESSAGES.MARKED_READ,
    });
  }
}
