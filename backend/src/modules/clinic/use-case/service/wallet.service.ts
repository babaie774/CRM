import { AppException } from '@modules/base/error-monitoring/domain/exception';

import { Inject, Injectable } from '@nestjs/common';

import { CLINIC_MESSAGES, LIST_LIMIT } from '../../domain/constant';
import { WalletEntry } from '../../domain/entity';
import { WalletEntryKind } from '../../domain/enum';
import {
  BOOKING_REPOSITORY_TOKEN,
  BookingRepositoryPort,
} from '../../domain/interface';
import { signedAmount } from '../../domain/util';
import {
  WalletEntryRequestDto,
  WalletEntryResponseDto,
  WalletResponseDto,
} from '../dto';

import { ClinicAccessService } from './clinic-access.service';

export interface WalletMove {
  contactId: string;
  kind: WalletEntryKind;
  /** Positive Rials; the kind gives the sign (adjust keeps its own). */
  amount: number;
  relatedType?: string;
  relatedId?: string;
  note?: string | null;
}

/** The patient's credit: charge, spend, refund and a full trail (25.14). */
@Injectable()
export class WalletService {
  constructor(
    @Inject(BOOKING_REPOSITORY_TOKEN)
    private readonly store: BookingRepositoryPort,
    private readonly access: ClinicAccessService
  ) {}

  balance(contactId: string): Promise<number> {
    return this.store.walletBalance(contactId);
  }

  move(move: WalletMove): Promise<WalletEntry> {
    return this.store.addWalletEntry({
      contactId: move.contactId,
      kind: move.kind,
      amount: signedAmount(move.kind, move.amount),
      relatedType: move.relatedType ?? null,
      relatedId: move.relatedId ?? null,
      note: move.note ?? null,
      userId: this.access.userId(),
    });
  }

  /** Takes credit only when the balance covers it. */
  async spend(move: Omit<WalletMove, 'kind'>): Promise<WalletEntry> {
    if ((await this.balance(move.contactId)) < move.amount) {
      throw AppException.badRequest(CLINIC_MESSAGES.WALLET_LOW);
    }
    return this.move({ ...move, kind: WalletEntryKind.SPEND });
  }

  async get(contactId: string): Promise<WalletResponseDto> {
    await this.access.assertContact(contactId);
    const [balance, rows] = await Promise.all([
      this.balance(contactId),
      this.store.listWallet(contactId, LIST_LIMIT),
    ]);
    const userName = await this.access.userNames(rows.map(row => row.userId));
    return {
      contactId,
      balance,
      entries: rows.map(row =>
        WalletEntryResponseDto.fromEntity(row, userName)
      ),
    };
  }

  /** Charge or refund at the desk; an adjust is for managers only. */
  async manual(
    contactId: string,
    body: WalletEntryRequestDto
  ): Promise<WalletResponseDto> {
    await this.access.assertContact(contactId);
    if (body.kind === WalletEntryKind.ADJUST && !this.access.isManager()) {
      throw AppException.forbidden(CLINIC_MESSAGES.ADJUST_MANAGERS);
    }
    const isAllowed = [
      WalletEntryKind.CHARGE,
      WalletEntryKind.REFUND,
      WalletEntryKind.ADJUST,
    ].includes(body.kind);
    if (!isAllowed) throw AppException.badRequest();
    const amount =
      body.kind === WalletEntryKind.ADJUST
        ? body.amount
        : Math.abs(body.amount);
    if (body.kind === WalletEntryKind.REFUND) {
      await this.spendCheck(contactId, amount);
    }
    await this.move({
      contactId,
      kind: body.kind,
      amount,
      note: body.note?.trim() || null,
    });
    return this.get(contactId);
  }

  private async spendCheck(contactId: string, amount: number): Promise<void> {
    if ((await this.balance(contactId)) < amount) {
      throw AppException.badRequest(CLINIC_MESSAGES.WALLET_LOW);
    }
  }
}
