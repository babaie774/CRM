import { RoleType } from '@modules/base/auth/domain/enum';
import { jalaliMonthStart } from '@modules/base/core/domain/util';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page } from '@modules/base/repository/domain/interface';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  TENANT_OWNER_SETUP_PORT,
  TenantOwnerSetupPort,
} from '@modules/identity/use-case/port';
import {
  SETUP_INSTALL_PORT,
  SetupInstallPort,
} from '@modules/setup-template/use-case/port';
import {
  TENANT_ADMIN_PORT,
  TenantAdminPort,
} from '@modules/tenant/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import { SUBSCRIPTION_MESSAGES } from '../../domain/constant';
import { SubscriptionInvoice } from '../../domain/entity';
import {
  CUSTOMER_READER_TOKEN,
  CustomerReaderPort,
  CustomerRow,
} from '../../domain/interface';
import {
  CreateCustomerRequestDto,
  CustomerDetailResponseDto,
  CustomerListItemResponseDto,
  CustomerListQueryRequestDto,
  IssueInvoiceRequestDto,
  OnboardingStepResponseDto,
  SubscriptionInvoiceResponseDto,
  UpdateCustomerSubscriptionRequestDto,
  UsageResponseDto,
} from '../dto';

import { SubscriptionBillingService } from './subscription-billing.service';
import { SubscriptionLifecycleService } from './subscription-lifecycle.service';
import { SubscriptionPlanService } from './subscription-plan.service';
import {
  toCustomerItem,
  toInvoiceResponse,
  toOnboarding,
  toSubscriptionResponse,
  toUsageResponse,
} from './subscription.mapper';

const RECENT_INVOICES = { page: 1, limit: 20 };

/** The vendor's customer list and customer file (29.04, 29.05). Staff only. */
@Injectable()
export class CustomerService {
  constructor(
    @Inject(CUSTOMER_READER_TOKEN) private readonly reader: CustomerReaderPort,
    @Inject(TENANT_ADMIN_PORT) private readonly tenants: TenantAdminPort,
    @Inject(TENANT_OWNER_SETUP_PORT)
    private readonly owners: TenantOwnerSetupPort,
    private readonly plans: SubscriptionPlanService,
    private readonly lifecycle: SubscriptionLifecycleService,
    private readonly billing: SubscriptionBillingService,
    @Inject(SETUP_INSTALL_PORT) private readonly setup: SetupInstallPort,
    private readonly context: RequestContextService
  ) {}

  async findPage(
    query: CustomerListQueryRequestDto
  ): Promise<Page<CustomerListItemResponseDto>> {
    const page = await this.reader.findPage(
      { search: query.search?.trim(), status: query.status, risk: query.risk },
      jalaliMonthStart(new Date()),
      query.toPageRequest()
    );
    return { ...page, items: page.items.map(toCustomerItem) };
  }

  async getDetail(tenantId: string): Promise<CustomerDetailResponseDto> {
    const row = await this.getRow(tenantId);
    const [subscription, invoices, onboarding] = await Promise.all([
      this.lifecycle.findByTenant(tenantId),
      this.billing.findForTenant(tenantId, RECENT_INVOICES),
      this.onboardingOf(tenantId),
    ]);
    return {
      ...toCustomerItem(row),
      subscription: subscription
        ? toSubscriptionResponse(subscription, row.planName)
        : null,
      invoices: invoices.items.map(toInvoiceResponse),
      onboarding,
    };
  }

  /** New customer setup (29.04): tenant, owner and a trial on the chosen plan. */
  async create(
    input: CreateCustomerRequestDto
  ): Promise<CustomerDetailResponseDto> {
    const plan = await this.plans.getById(input.planId);
    const trialDays = input.trialDays ?? plan.trialDays;
    const tenant = await this.tenants.createTenant({
      name: input.name.trim(),
      slug: input.slug,
      contactPhone: input.contactPhone,
      packages: plan.packages,
      maxUsers: plan.maxUsers,
      maxStorageMb: plan.maxStorageMb,
      maxSmsPerMonth: plan.maxSmsPerMonth,
      accessEndsAt: null,
    });
    const subscription = await this.lifecycle.startTrial(
      tenant.id,
      plan,
      trialDays
    );
    await this.lifecycle.syncAccess(subscription);
    const owner = await this.owners.createOwner({
      tenantId: tenant.id,
      fullName: input.ownerFullName.trim(),
      phone: input.ownerPhone,
      password: input.ownerPassword,
    });
    const { industry } = input;
    if (industry) {
      // As the new owner, with the plan's packages, so every part fits them.
      await this.context.runAs(
        {
          userId: owner.userId,
          tenantId: tenant.id,
          role: RoleType.OWNER,
          packages: plan.packages,
        },
        () => this.setup.install(industry, input.withSamples ?? true)
      );
    }
    return this.getDetail(tenant.id);
  }

  async updateSubscription(
    tenantId: string,
    input: UpdateCustomerSubscriptionRequestDto
  ): Promise<CustomerDetailResponseDto> {
    await this.lifecycle.updateByStaff(tenantId, input);
    return this.getDetail(tenantId);
  }

  async issueInvoice(
    tenantId: string,
    input: IssueInvoiceRequestDto
  ): Promise<SubscriptionInvoiceResponseDto> {
    await this.getRow(tenantId);
    return toInvoiceResponse(
      await this.billing.issueForTenant(tenantId, input.planId, input.period)
    );
  }

  async settleInvoice(
    id: string,
    note: string
  ): Promise<SubscriptionInvoiceResponseDto> {
    return toInvoiceResponse(await this.billing.settleByStaff(id, note));
  }

  async voidInvoice(id: string): Promise<SubscriptionInvoiceResponseDto> {
    return toInvoiceResponse(await this.billing.voidByStaff(id));
  }

  async usageOf(tenantId: string): Promise<UsageResponseDto> {
    return toUsageResponse(await this.getRow(tenantId));
  }

  async onboardingOf(tenantId: string): Promise<OnboardingStepResponseDto[]> {
    return toOnboarding(await this.reader.findDoneSteps(tenantId));
  }

  recentInvoices(tenantId: string): Promise<Page<SubscriptionInvoice>> {
    return this.billing.findForTenant(tenantId, RECENT_INVOICES);
  }

  private async getRow(tenantId: string): Promise<CustomerRow> {
    const row = await this.reader.findOne(
      tenantId,
      jalaliMonthStart(new Date())
    );
    if (!row) {
      throw AppException.notFound(SUBSCRIPTION_MESSAGES.CUSTOMER_NOT_FOUND);
    }
    return row;
  }
}
