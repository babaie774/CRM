import { RoleType } from '@modules/base/auth/domain/enum';
import { Roles } from '@modules/base/auth/presentation/decorator';
import { PageQueryRequestDto } from '@modules/base/repository/use-case/dto';
import { UnifiedPaginatedResponse } from '@modules/base/response/domain/interface';
import { PaginatedResponseFactory } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { AUDIT_MESSAGES } from '../../domain/constant';
import {
  auditHistoryEndpoint,
  securityEventsEndpoint,
} from '../../use-case/config';
import {
  AuditHistoryQueryRequestDto,
  AuditLogResponseDto,
} from '../../use-case/dto';
import { AuditService } from '../../use-case/service';

@ApiTags('Audit')
@Controller('audit-logs')
export class AuditController {
  constructor(private readonly audit: AuditService) {}

  @Get()
  @ApiEndpoint(auditHistoryEndpoint())
  async history(
    @Query() query: AuditHistoryQueryRequestDto
  ): Promise<UnifiedPaginatedResponse<AuditLogResponseDto>> {
    const page = await this.audit.findEntityHistory(
      query.entityType,
      query.entityId,
      query.toPageRequest()
    );
    return PaginatedResponseFactory.createPaginatedResponse({
      ...page,
      data: page.items.map(item => AuditLogResponseDto.fromEntity(item)),
      message: AUDIT_MESSAGES.HISTORY_LOADED,
    });
  }

  @Get('security')
  @Roles(RoleType.OWNER, RoleType.MANAGER)
  @ApiEndpoint(securityEventsEndpoint())
  async securityEvents(
    @Query() query: PageQueryRequestDto
  ): Promise<UnifiedPaginatedResponse<AuditLogResponseDto>> {
    const page = await this.audit.findSecurityEvents(query.toPageRequest());
    return PaginatedResponseFactory.createPaginatedResponse({
      ...page,
      data: page.items.map(item => AuditLogResponseDto.fromEntity(item)),
      message: AUDIT_MESSAGES.HISTORY_LOADED,
    });
  }
}
