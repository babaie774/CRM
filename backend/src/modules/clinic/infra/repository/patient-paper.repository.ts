import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { ClinicConsent, ClinicReferral } from '../../domain/entity';
import {
  PatientPaperRepositoryPort,
  ReferralFilter,
} from '../../domain/interface';

/** Signed consents and referrals. */
@Injectable()
export class PatientPaperRepository implements PatientPaperRepositoryPort {
  private readonly consents: TenantScopedRepository<ClinicConsent>;
  private readonly referrals: TenantScopedRepository<ClinicReferral>;

  constructor(
    @InjectRepository(ClinicConsent) consents: Repository<ClinicConsent>,
    @InjectRepository(ClinicReferral) referrals: Repository<ClinicReferral>,
    context: RequestContextService
  ) {
    this.consents = new TenantScopedRepository(consents, context);
    this.referrals = new TenantScopedRepository(referrals, context);
  }

  addConsent(values: Partial<ClinicConsent>): Promise<ClinicConsent> {
    return this.consents.create(values);
  }

  listConsents(contactId: string): Promise<ClinicConsent[]> {
    return this.consents.orm.find({
      where: this.consents.scopedWhere({ contactId }),
      order: { signedAt: 'DESC' },
    });
  }

  createReferral(values: Partial<ClinicReferral>): Promise<ClinicReferral> {
    return this.referrals.create(values);
  }

  findReferral(id: string): Promise<ClinicReferral | null> {
    return this.referrals.findById(id);
  }

  saveReferral(row: ClinicReferral): Promise<ClinicReferral> {
    return this.referrals.save(row);
  }

  listReferrals(
    filter: ReferralFilter,
    limit: number
  ): Promise<ClinicReferral[]> {
    return this.referrals.orm.find({
      where: this.referrals.scopedWhere({
        ...(filter.status ? { status: filter.status } : {}),
        ...(filter.contactId ? { contactId: filter.contactId } : {}),
      }),
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }
}
