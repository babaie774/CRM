import { PackageKey } from '@modules/base/auth/domain/enum';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page } from '@modules/base/repository/domain/interface';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  PORTAL_ACTOR_PORT,
  PortalActorPort,
} from '@modules/portal/use-case/port';
import {
  TENANT_LOOKUP_PORT,
  TenantLookupPort,
} from '@modules/tenant/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import { RESELLER_MESSAGES as M } from '../../domain/constant';
import { Reseller } from '../../domain/entity';
import { RESELLER_STORE_PORT, ResellerStorePort } from '../../domain/interface';
import {
  ResellerCustomerResponseDto,
  ResellerInvoiceQueryRequestDto,
  ResellerInvoiceResponseDto,
  ResellerRangeRequestDto,
  ResellerSummaryResponseDto,
} from '../dto';

import { ResellerFiguresService } from './reseller-figures.service';

/**
 * The reseller's own view in the portal (25.10): only an active reseller of a
 * business with the marketing add-on gets in, and only their customers show.
 */
@Injectable()
export class ResellerPortalService {
  constructor(
    @Inject(RESELLER_STORE_PORT) private readonly store: ResellerStorePort,
    @Inject(PORTAL_ACTOR_PORT) private readonly actor: PortalActorPort,
    @Inject(TENANT_LOOKUP_PORT) private readonly tenants: TenantLookupPort,
    private readonly figures: ResellerFiguresService,
    private readonly context: RequestContextService
  ) {}

  summary(range: ResellerRangeRequestDto): Promise<ResellerSummaryResponseDto> {
    return this.run(reseller => this.figures.summary(reseller, range));
  }

  customers(): Promise<ResellerCustomerResponseDto[]> {
    return this.run(reseller => this.figures.customers(reseller));
  }

  invoices(
    query: ResellerInvoiceQueryRequestDto
  ): Promise<Page<ResellerInvoiceResponseDto>> {
    return this.run(reseller => this.figures.invoices(reseller, query));
  }

  private async run<T>(work: (reseller: Reseller) => Promise<T>): Promise<T> {
    const actor = this.actor.current();
    const access = await this.tenants.findAccessById(actor.tenantId);
    if (!access?.packages.includes(PackageKey.MARKETING))
      throw AppException.forbidden(M.NOT_RESELLER);
    return this.context.runAsTenantSystem(actor.tenantId, async () => {
      const reseller = await this.store
        .of(Reseller)
        .findOne({ contactId: actor.contactId, isActive: true });
      if (!reseller) throw AppException.forbidden(M.NOT_RESELLER);
      return work(reseller);
    });
  }
}
