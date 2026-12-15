import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import {
  SURVEY_COMMENT_MAX_LENGTH,
  SURVEY_TOKEN_MAX_LENGTH,
  SurveyTrigger,
} from '../constant';

/** One survey sent to a customer and their answer (20.11). */
@Entity('survey_request')
@Index('uq_survey_request_token', ['token'], { unique: true })
@Index('uq_survey_request_related', ['tenantId', 'trigger', 'relatedId'], {
  unique: true,
})
@Index('idx_survey_request_tenant_sent', ['tenantId', 'sentAt'])
export class SurveyRequest extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: SURVEY_TOKEN_MAX_LENGTH })
  token!: string;

  @Column({ type: 'varchar', length: 30 })
  trigger!: SurveyTrigger;

  @Column({ name: 'related_id', type: 'uuid' })
  relatedId!: string;

  @Column({ name: 'contact_id', type: 'uuid' })
  contactId!: string;

  @Column({ name: 'sent_at', type: 'timestamptz' })
  sentAt!: Date;

  @Column({ type: 'smallint', nullable: true })
  score!: number | null;

  @Column({
    type: 'varchar',
    length: SURVEY_COMMENT_MAX_LENGTH,
    nullable: true,
  })
  comment!: string | null;

  @Column({ name: 'answered_at', type: 'timestamptz', nullable: true })
  answeredAt!: Date | null;
}
