import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { BookingLink } from '../../domain/entity';
import { BookingLinkRepositoryPort } from '../../domain/interface';

@Injectable()
export class BookingLinkRepository implements BookingLinkRepositoryPort {
  private readonly scoped: TenantScopedRepository<BookingLink>;

  constructor(
    @InjectRepository(BookingLink) repository: Repository<BookingLink>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(repository, context);
  }

  findByToken(token: string): Promise<BookingLink | null> {
    return this.scoped.orm.findOne({ where: { token } });
  }

  async findSecret(linkId: string): Promise<string | null> {
    const row = await this.scoped.orm
      .createQueryBuilder('link')
      .addSelect('link.sharedSecret')
      .where('link.id = :linkId AND link.tenant_id = :tenantId', {
        linkId,
        tenantId: this.scoped.tenantId(),
      })
      .getOne();
    return row?.sharedSecret ?? null;
  }

  async saveSecret(linkId: string, secret: string): Promise<void> {
    await this.scoped.orm.update(
      { id: linkId, tenantId: this.scoped.tenantId() },
      { sharedSecret: secret }
    );
  }

  async markReceived(
    linkId: string,
    booked: number,
    error: string | null
  ): Promise<void> {
    await this.scoped.orm
      .createQueryBuilder()
      .update(BookingLink)
      .set({
        bookingCount: () => `booking_count + ${Number(booked)}`,
        lastReceivedAt: new Date(),
        lastError: error,
      })
      .where('id = :linkId AND tenant_id = :tenantId', {
        linkId,
        tenantId: this.scoped.tenantId(),
      })
      .execute();
  }

  async markPulled(linkId: string): Promise<void> {
    await this.scoped.orm.update(
      { id: linkId, tenantId: this.scoped.tenantId() },
      { lastPulledAt: new Date() }
    );
  }
}
