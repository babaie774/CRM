import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, IsNull, Repository } from 'typeorm';

import {
  ClinicBooking,
  ClinicWaitlist,
  WalletEntry,
} from '../../domain/entity';
import { WaitlistStatus } from '../../domain/enum';
import {
  BookingRangeFilter,
  BookingRepositoryPort,
  WaitlistMatch,
} from '../../domain/interface';

/** Bookings, the waiting list and the patient wallet. */
@Injectable()
export class BookingRepository implements BookingRepositoryPort {
  private readonly bookings: TenantScopedRepository<ClinicBooking>;
  private readonly waitlist: TenantScopedRepository<ClinicWaitlist>;
  private readonly wallet: TenantScopedRepository<WalletEntry>;

  constructor(
    @InjectRepository(ClinicBooking) bookings: Repository<ClinicBooking>,
    @InjectRepository(ClinicWaitlist) waitlist: Repository<ClinicWaitlist>,
    @InjectRepository(WalletEntry) wallet: Repository<WalletEntry>,
    context: RequestContextService
  ) {
    this.bookings = new TenantScopedRepository(bookings, context);
    this.waitlist = new TenantScopedRepository(waitlist, context);
    this.wallet = new TenantScopedRepository(wallet, context);
  }

  createBooking(values: Partial<ClinicBooking>): Promise<ClinicBooking> {
    return this.bookings.create(values);
  }

  saveBooking(row: ClinicBooking): Promise<ClinicBooking> {
    return this.bookings.save(row);
  }

  findBooking(id: string): Promise<ClinicBooking | null> {
    return this.bookings.findById(id);
  }

  listBookings(
    filter: BookingRangeFilter,
    limit: number
  ): Promise<ClinicBooking[]> {
    return this.bookings.orm.find({
      where: this.bookings.scopedWhere({
        startsAt: Between(filter.from, filter.to),
        ...(filter.doctorUserId ? { doctorUserId: filter.doctorUserId } : {}),
        ...(filter.contactId ? { contactId: filter.contactId } : {}),
      }),
      order: { startsAt: 'ASC' },
      take: limit,
    });
  }

  createWaitlist(values: Partial<ClinicWaitlist>): Promise<ClinicWaitlist> {
    return this.waitlist.create(values);
  }

  saveWaitlist(row: ClinicWaitlist): Promise<ClinicWaitlist> {
    return this.waitlist.save(row);
  }

  findWaitlist(id: string): Promise<ClinicWaitlist | null> {
    return this.waitlist.findById(id);
  }

  listWaitlist(
    status: WaitlistStatus | undefined,
    limit: number
  ): Promise<ClinicWaitlist[]> {
    return this.waitlist.orm.find({
      where: this.waitlist.scopedWhere(status ? { status } : {}),
      order: { createdAt: 'ASC' },
      take: limit,
    });
  }

  /** Oldest first: anyone waiting for this doctor or service, or for anyone. */
  matchWaitlist(match: WaitlistMatch): Promise<ClinicWaitlist[]> {
    const waiting = { status: WaitlistStatus.WAITING };
    return this.waitlist.orm.find({
      where: [
        this.waitlist.scopedWhere({
          ...waiting,
          doctorUserId: match.doctorUserId,
        }),
        this.waitlist.scopedWhere({
          ...waiting,
          doctorUserId: IsNull(),
          serviceId: match.serviceId,
        }),
        this.waitlist.scopedWhere({
          ...waiting,
          doctorUserId: IsNull(),
          serviceId: IsNull(),
        }),
      ],
      order: { createdAt: 'ASC' },
      take: match.limit,
    });
  }

  addWalletEntry(values: Partial<WalletEntry>): Promise<WalletEntry> {
    return this.wallet.create(values);
  }

  listWallet(contactId: string, limit: number): Promise<WalletEntry[]> {
    return this.wallet.orm.find({
      where: this.wallet.scopedWhere({ contactId }),
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  async walletBalance(contactId: string): Promise<number> {
    const row = await this.wallet
      .scopedQuery('w')
      .select('COALESCE(SUM(w.amount), 0)', 'balance')
      .andWhere('w.contact_id = :contactId', { contactId })
      .getRawOne<{ balance: string }>();
    return Number(row?.balance ?? 0);
  }
}
