import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { ErrorSource } from '../enum';

/**
 * A server, browser or slow-request error, grouped by fingerprint (16.17).
 * Platform table for the tech team; it keeps no business data.
 */
@Entity('error_event')
@Index('idx_error_event_last_seen', ['lastSeenAt'])
export class ErrorEvent {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index('uq_error_event_fingerprint', { unique: true })
  @Column({ type: 'varchar', length: 40 })
  fingerprint!: string;

  @Column({ type: 'varchar', length: 10 })
  source!: ErrorSource;

  @Column({ type: 'varchar', length: 500 })
  message!: string;

  @Column({ type: 'text', nullable: true })
  stack!: string | null;

  @Column({ type: 'varchar', length: 10 })
  method!: string;

  @Column({ type: 'varchar', length: 300 })
  route!: string;

  @Column({ name: 'app_version', type: 'varchar', length: 40, nullable: true })
  appVersion!: string | null;

  @Column({ type: 'integer', default: 1 })
  count!: number;

  @CreateDateColumn({ name: 'first_seen_at', type: 'timestamptz' })
  firstSeenAt!: Date;

  @Column({ name: 'last_seen_at', type: 'timestamptz' })
  lastSeenAt!: Date;

  @Column({ name: 'alerted_at', type: 'timestamptz', nullable: true })
  alertedAt!: Date | null;
}
