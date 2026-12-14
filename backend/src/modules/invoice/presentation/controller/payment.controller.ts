import { RoleType, AccessSection } from '@modules/base/auth/domain/enum';
import { Roles, AccessArea } from '@modules/base/auth/presentation/decorator';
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
  Delete,
  Get,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { INVOICE_MESSAGES } from '../../domain/constant';
import {
  createPaymentEndpoint,
  deletePaymentEndpoint,
  listPaymentsEndpoint,
  statementEndpoint,
} from '../../use-case/config';
import {
  CreatePaymentRequestDto,
  PaymentListQueryRequestDto,
  PaymentResponseDto,
  StatementQueryRequestDto,
  StatementRowResponseDto,
} from '../../use-case/dto';
import { PaymentService } from '../../use-case/service';

@ApiTags('Payments')
@Controller('payments')
@AccessArea(AccessSection.INVOICES)
@Roles(RoleType.OWNER, RoleType.MANAGER, RoleType.AGENT)
export class PaymentController {
  constructor(private readonly payments: PaymentService) {}

  @Get()
  @ApiEndpoint(listPaymentsEndpoint())
  async list(
    @Query() query: PaymentListQueryRequestDto
  ): Promise<UnifiedPaginatedResponse<PaymentResponseDto>> {
    const page = await this.payments.findPage(query);
    return PaginatedResponseFactory.createPaginatedResponse({
      ...page,
      data: page.items,
      message: INVOICE_MESSAGES.PAYMENT_LIST_LOADED,
    });
  }

  @Get('statement')
  @ApiEndpoint(statementEndpoint())
  async statement(
    @Query() query: StatementQueryRequestDto
  ): Promise<UnifiedGetResponse<StatementRowResponseDto[]>> {
    return GetResponseFactory.createGetResponse({
      data: await this.payments.statement(query.contactId),
      message: INVOICE_MESSAGES.STATEMENT_LOADED,
    });
  }

  @Post()
  @ApiEndpoint(createPaymentEndpoint())
  async create(
    @Body() body: CreatePaymentRequestDto
  ): Promise<UnifiedGetResponse<PaymentResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.payments.create(body),
      message: INVOICE_MESSAGES.PAYMENT_SAVED,
      status: HttpStatus.CREATED,
    });
  }

  @Delete(':id')
  @Roles(RoleType.OWNER, RoleType.MANAGER)
  @ApiEndpoint(deletePaymentEndpoint())
  async remove(
    @Param('id', ParseUUIDPipe) id: string
  ): Promise<UnifiedGetResponse<null>> {
    await this.payments.remove(id);
    return GetResponseFactory.createGetResponse({
      data: null,
      message: INVOICE_MESSAGES.PAYMENT_DELETED,
    });
  }
}
