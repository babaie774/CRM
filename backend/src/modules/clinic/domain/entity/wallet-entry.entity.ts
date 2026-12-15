import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';
import { moneyTransformer } from '@modules/base/repository/domain/transformer';

import { Column, Entity, Index } from 'typeorm';

import { NOTE_MAX_LENGTH } from '../constant/clinic.constants';
import { WalletEntryKind } from '../enum';

/** One line of a patient's credit wallet; the balance is their sum (25.14). */
@Entity('wallet_entry')
@Index('idx_wallet_entry_contact', ['tenantId', 'contactId', 'createdAt'])
export class WalletEntry extends TenantOwnedEntity {
  @Column({ name: 'contact_id', type: 'uuid' })
  contactId!: string;

  @Column({ type: 'varchar', length: 10 })
  kind!: WalletEntryKind;

  /** Rials; positive adds credit, negative takes it. */
  @Column({ type: 'bigint', transformer: moneyTransformer })
  amount!: number;

  @Column({ name: 'related_type', type: 'varchar', length: 20, nullable: true })
  relatedType!: string | null;

  @Column({ name: 'related_id', type: 'uuid', nullable: true })
  relatedId!: string | null;

  @Column({ type: 'varchar', length: NOTE_MAX_LENGTH, nullable: true })
  note!: string | null;

  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;
}
