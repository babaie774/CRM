import { RoleType } from '@modules/base/auth/domain/enum';
import { Roles } from '@modules/base/auth/presentation/decorator';
import { IdParam } from '@modules/base/core/presentation/decorator';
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
  HttpStatus,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { FINANCE_MESSAGES } from '../../domain/constant';
import {
  contractStatusEndpoint,
  getContractEndpoint,
  invoiceContractEndpoint,
  listContractsEndpoint,
  saveContractEndpoint,
} from '../../use-case/config';
import {
  ContractQueryRequestDto,
  ContractResponseDto,
  ContractRunResponseDto,
  ContractStatusRequestDto,
  SaveContractRequestDto,
} from '../../use-case/dto';
import { ContractRunService, ContractService } from '../../use-case/service';

type ContractResponse = Promise<UnifiedGetResponse<ContractResponseDto>>;

@ApiTags('Finance')
@Controller('finance/contracts')
@Roles(RoleType.OWNER, RoleType.MANAGER)
export class ContractController {
  constructor(
    private readonly contracts: ContractService,
    private readonly runs: ContractRunService
  ) {}

  @Get()
  @ApiEndpoint(listContractsEndpoint())
  async list(
    @Query() query: ContractQueryRequestDto
  ): Promise<UnifiedPaginatedResponse<ContractResponseDto>> {
    const page = await this.contracts.findPage(
      {
        status: query.status,
        contactId: query.contactId,
        search: query.search?.trim() || undefined,
      },
      query.toPageRequest()
    );
    return PaginatedResponseFactory.createPaginatedResponse({
      ...page,
      data: page.items,
      message: FINANCE_MESSAGES.CONTRACTS_LOADED,
    });
  }

  @Get(':id')
  @ApiEndpoint(getContractEndpoint())
  async get(@IdParam() id: string): ContractResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.contracts.getOne(id),
      message: FINANCE_MESSAGES.CONTRACT_LOADED,
    });
  }

  @Post()
  @ApiEndpoint(saveContractEndpoint())
  async create(@Body() body: SaveContractRequestDto): ContractResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.contracts.create(body),
      message: FINANCE_MESSAGES.CONTRACT_SAVED,
      status: HttpStatus.CREATED,
    });
  }

  @Put(':id')
  @ApiEndpoint(saveContractEndpoint())
  async update(
    @IdParam() id: string,
    @Body() body: SaveContractRequestDto
  ): ContractResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.contracts.update(id, body),
      message: FINANCE_MESSAGES.CONTRACT_SAVED,
    });
  }

  @Patch(':id/status')
  @ApiEndpoint(contractStatusEndpoint())
  async status(
    @IdParam() id: string,
    @Body() body: ContractStatusRequestDto
  ): ContractResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.contracts.setStatus(id, body),
      message: FINANCE_MESSAGES.CONTRACT_SAVED,
    });
  }

  @Post(':id/invoice-now')
  @ApiEndpoint(invoiceContractEndpoint())
  async invoiceNow(
    @IdParam() id: string
  ): Promise<UnifiedGetResponse<ContractRunResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.runs.invoiceNow(id),
      message: FINANCE_MESSAGES.CONTRACT_INVOICED,
      status: HttpStatus.CREATED,
    });
  }
}
