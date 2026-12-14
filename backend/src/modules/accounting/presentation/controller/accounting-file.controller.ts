import { RoleType } from '@modules/base/auth/domain/enum';
import { Roles } from '@modules/base/auth/presentation/decorator';
import { UnifiedGetResponse } from '@modules/base/response/domain/interface';
import { GetResponseFactory } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import {
  Body,
  Controller,
  Header,
  HttpCode,
  HttpStatus,
  Post,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { ACCOUNTING_MESSAGES } from '../../domain/constant';
import {
  applyAccountingPresetEndpoint,
  exportAccountingEndpoint,
} from '../../use-case/config';
import {
  AccountingExportQueryRequestDto,
  ApplyAccountingPresetRequestDto,
  ApplyAccountingPresetResponseDto,
} from '../../use-case/dto';
import {
  AccountingExportService,
  AccountingPresetService,
} from '../../use-case/service';

/** Export files and ready-made package setups (26.09, 26.11). */
@ApiTags('Accounting')
@Controller('accounting')
@Roles(RoleType.OWNER, RoleType.MANAGER)
export class AccountingFileController {
  constructor(
    private readonly exports: AccountingExportService,
    private readonly presets: AccountingPresetService
  ) {}

  @Post('export')
  @HttpCode(HttpStatus.OK)
  @Header('Content-Type', 'text/csv; charset=utf-8')
  @Header('Content-Disposition', 'attachment; filename="accounting-export.csv"')
  @ApiEndpoint(exportAccountingEndpoint())
  export(@Query() query: AccountingExportQueryRequestDto): Promise<string> {
    return this.exports.exportCsv(query.layout);
  }

  @Post('presets')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(applyAccountingPresetEndpoint())
  async applyPreset(
    @Body() body: ApplyAccountingPresetRequestDto
  ): Promise<UnifiedGetResponse<ApplyAccountingPresetResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.presets.apply(body.preset),
      message: ACCOUNTING_MESSAGES.PRESET_APPLIED,
    });
  }
}
