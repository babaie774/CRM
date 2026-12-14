import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

/** One call and its result code; the record's whole history. */
@Entity('call_attempt')
@Index('idx_call_attempt_record', ['tenantId', 'recordId', 'createdAt'])
export class CallAttempt extends TenantOwnedEntity {
  @Column({ name: 'record_id', type: 'uuid' })
  recordId!: string;

  @Column({ name: 'list_id', type: 'uuid' })
  listId!: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  @Column({ type: 'varchar', length: 40 })
  code!: string;

  /** The label as it was then, so renaming a code keeps old history readable. */
  @Column({ name: 'code_label', type: 'varchar', length: 80 })
  codeLabel!: string;

  @Column({ type: 'text', nullable: true })
  note!: string | null;

  @Column({ type: 'int' })
  round!: number;
}
