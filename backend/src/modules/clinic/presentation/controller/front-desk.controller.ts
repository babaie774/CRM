import { IdParam } from '@modules/base/core/presentation/decorator';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import { Body, Controller, Get, Post, Query } from '@nestjs/common';

import { CLINIC_MESSAGES as MSG } from '../../domain/constant';
import {
  acceptReferralEndpoint,
  cancelReferralEndpoint,
  checkoutCloseEndpoint,
  checkoutInvoiceEndpoint,
  checkoutListEndpoint,
  checkoutNextBookingEndpoint,
  checkoutWalletEndpoint,
  listReferralsEndpoint,
} from '../../use-case/config';
import {
  AcceptReferralRequestDto,
  NextBookingRequestDto,
  ReferralQueryRequestDto,
  ReferralResponseDto,
  VisitResponseDto,
} from '../../use-case/dto';
import { CheckoutService, ReferralService } from '../../use-case/service';
import { ClinicStaff } from '../decorator';

import { ok, Reply } from './clinic-response.util';

/** Reception's handoffs: checkout and incoming referrals (28.10). */
@Controller('clinic')
@ClinicStaff()
export class FrontDeskController {
  constructor(
    private readonly checkout: CheckoutService,
    private readonly referrals: ReferralService
  ) {}

  @Get('checkout')
  @ApiEndpoint(checkoutListEndpoint())
  async list(): Reply<VisitResponseDto[]> {
    return ok(await this.checkout.list(), MSG.HANDOFFS_LOADED);
  }

  @Post('checkout/:id/invoice')
  @ApiEndpoint(checkoutInvoiceEndpoint())
  async invoice(@IdParam() id: string): Reply<VisitResponseDto> {
    return ok(await this.checkout.invoice(id), MSG.HANDOFF_SAVED);
  }

  @Post('checkout/:id/wallet')
  @ApiEndpoint(checkoutWalletEndpoint())
  async payFromWallet(@IdParam() id: string): Reply<VisitResponseDto> {
    return ok(await this.checkout.payFromWallet(id), MSG.HANDOFF_SAVED);
  }

  @Post('checkout/:id/next-booking')
  @ApiEndpoint(checkoutNextBookingEndpoint())
  async bookNext(
    @IdParam() id: string,
    @Body() body: NextBookingRequestDto
  ): Reply<VisitResponseDto> {
    return ok(
      await this.checkout.bookNext(id, body.startsAt),
      MSG.HANDOFF_SAVED
    );
  }

  @Post('checkout/:id/close')
  @ApiEndpoint(checkoutCloseEndpoint())
  async close(@IdParam() id: string): Reply<VisitResponseDto> {
    return ok(await this.checkout.close(id), MSG.HANDOFF_SAVED);
  }

  @Get('referrals')
  @ApiEndpoint(listReferralsEndpoint())
  async referralList(
    @Query() query: ReferralQueryRequestDto
  ): Reply<ReferralResponseDto[]> {
    return ok(await this.referrals.list(query), MSG.REFERRALS_LOADED);
  }

  @Post('referrals/:id/accept')
  @ApiEndpoint(acceptReferralEndpoint())
  async accept(
    @IdParam() id: string,
    @Body() body: AcceptReferralRequestDto
  ): Reply<VisitResponseDto> {
    return ok(await this.referrals.accept(id, body), MSG.VISIT_SAVED);
  }

  @Post('referrals/:id/cancel')
  @ApiEndpoint(cancelReferralEndpoint())
  async cancelReferral(@IdParam() id: string): Reply<ReferralResponseDto> {
    return ok(await this.referrals.cancel(id), MSG.REFERRAL_SAVED);
  }
}
