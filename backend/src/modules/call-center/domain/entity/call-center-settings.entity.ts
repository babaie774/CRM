import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import {
  DEFAULT_COLLISION_MINUTES,
  DEFAULT_MISSED_FOLLOW_UP_HOURS,
  NOTICE_MAX_LENGTH,
  TOKEN_MAX_LENGTH,
  URL_MAX_LENGTH,
} from '../constant/call-center.constants';
import { CallExtension } from '../interface/call-center.types';

/** One row per tenant: phone system link, extensions and call rules. */
@Entity('call_center_settings')
@Index('uq_call_center_settings_tenant', ['tenantId'], { unique: true })
@Index('uq_call_center_settings_token', ['webhookToken'], { unique: true })
export class CallCenterSettings extends TenantOwnedEntity {
  /** Secret part of the URL the phone system posts call events to (06.02). */
  @Column({ name: 'webhook_token', type: 'varchar', length: 64 })
  webhookToken!: string;

  /** Click to call bridge (06.03); null = dialing from the panel is off. */
  @Column({
    name: 'dialer_url',
    type: 'varchar',
    length: URL_MAX_LENGTH,
    nullable: true,
  })
  dialerUrl!: string | null;

  /** Bearer token for the bridge; never returned by the API. */
  @Column({
    name: 'dialer_token',
    type: 'varchar',
    length: TOKEN_MAX_LENGTH,
    nullable: true,
    select: false,
  })
  dialerToken!: string | null;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  extensions!: CallExtension[];

  /** Hours until the follow-up task of a missed call is due (06.05). */
  @Column({
    name: 'missed_follow_up_hours',
    type: 'int',
    default: DEFAULT_MISSED_FOLLOW_UP_HOURS,
  })
  missedFollowUpHours!: number;

  /** A number in a call with one operator is refused to others this long (03.10). */
  @Column({
    name: 'collision_minutes',
    type: 'int',
    default: DEFAULT_COLLISION_MINUTES,
  })
  collisionMinutes!: number;

  /** Recordings are kept only when the tenant allows it (06.15). */
  @Column({ name: 'is_recording_enabled', type: 'boolean', default: false })
  isRecordingEnabled!: boolean;

  /** Days a recording link is kept; null = until removed by hand. */
  @Column({ name: 'recording_retention_days', type: 'int', nullable: true })
  recordingRetentionDays!: number | null;

  /** The notice callers hear or read about recording, for the record. */
  @Column({
    name: 'recording_notice',
    type: 'varchar',
    length: NOTICE_MAX_LENGTH,
    nullable: true,
  })
  recordingNotice!: string | null;
}
