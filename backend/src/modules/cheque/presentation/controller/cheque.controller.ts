import { TENANT_WIDE_ROLES } from '@modules/base/auth/domain/constant';
import { Roles } from '@modules/base/auth/presentation/decorator';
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

import { CHEQUE_MESSAGES as M } from '../../domain/constant';
import {
  chequeDetailEndpoint,
  chequeStatusEndpoint,
  chequeSummaryEndpoint,
  deleteChequeEndpoint,
  listChequesEndpoint,
  saveChequeEndpoint,
} from '../../use-case/config';
import {
  ChangeChequeStatusRequestDto,
  ChequeDetailResponseDto,
  ChequeQueryRequestDto,
  ChequeResponseDto,
  ChequeSummaryResponseDto,
  SaveChequeRequestDto,
} from '../../use-case/dto';
import { ChequeService } from '../../use-case/service';

type Detail = One<ChequeDetailResponseDto>;

@ApiTags('Cheques')
@Controller('cheques')
@Roles(...TENANT_WIDE_ROLES)
export class ChequeController {
  constructor(private readonly cheques: ChequeService) {}

  @Get()
  @ApiEndpoint(listChequesEndpoint())
  async list(@Query() query: ChequeQueryRequestDto): Many<ChequeResponseDto> {
    return okPage(await this.cheques.findPage(query), M.LIST_LOADED);
  }

  @Get('summary')
  @ApiEndpoint(chequeSummaryEndpoint())
  async summary(): One<ChequeSummaryResponseDto> {
    return ok(await this.cheques.summary(), M.SUMMARY_LOADED);
  }

  @Get(':id')
  @ApiEndpoint(chequeDetailEndpoint())
  async detail(@IdParam() id: string): Detail {
    return ok(await this.cheques.getDetail(id), M.LOADED);
  }

  @Post()
  @ApiEndpoint(saveChequeEndpoint())
  async create(@Body() body: SaveChequeRequestDto): Detail {
    return ok(await this.cheques.save(null, body), M.SAVED, true);
  }

  @Put(':id')
  @ApiEndpoint(saveChequeEndpoint())
  async update(
    @IdParam() id: string,
    @Body() body: SaveChequeRequestDto
  ): Detail {
    return ok(await this.cheques.save(id, body), M.SAVED);
  }

  @Post(':id/status')
  @ApiEndpoint(chequeStatusEndpoint())
  async changeStatus(
    @IdParam() id: string,
    @Body() body: ChangeChequeStatusRequestDto
  ): Detail {
    return ok(await this.cheques.changeStatus(id, body), M.STATUS_CHANGED);
  }

  @Delete(':id')
  @ApiEndpoint(deleteChequeEndpoint())
  async remove(@IdParam() id: string): One<null> {
    await this.cheques.remove(id);
    return ok(null, M.DELETED);
  }
}
