import { Column, Entity, PrimaryColumn } from 'typeorm';

/** Last number used per tenant and document kind. Rows are locked while a number is taken. */
@Entity('document_sequence')
export class DocumentSequence {
  @PrimaryColumn({ name: 'tenant_id', type: 'uuid' })
  tenantId!: string;

  @PrimaryColumn({ type: 'varchar', length: 20 })
  kind!: string;

  @Column({ name: 'last_number', type: 'int', default: 0 })
  lastNumber!: number;
}
