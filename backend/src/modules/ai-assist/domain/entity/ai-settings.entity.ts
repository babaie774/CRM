import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import type { QualityCriterion } from '../interface/ai.types';

/**
 * How one business reaches a language model: any OpenAI-style API (an
 * Iranian gateway, a self-hosted model or a foreign service where allowed).
 */
@Entity('ai_settings')
@Index('uq_ai_settings_tenant', ['tenantId'], {
  unique: true,
  where: 'deleted_at IS NULL',
})
export class AiSettings extends TenantOwnedEntity {
  @Column({ name: 'is_enabled', type: 'boolean', default: false })
  isEnabled!: boolean;

  @Column({ name: 'base_url', type: 'varchar', length: 300, nullable: true })
  baseUrl!: string | null;

  /** Never sent back to the panel. */
  @Column({
    name: 'api_key',
    type: 'varchar',
    length: 300,
    nullable: true,
    select: false,
  })
  apiKey!: string | null;

  @Column({ name: 'chat_model', type: 'varchar', length: 100, nullable: true })
  chatModel!: string | null;

  @Column({
    name: 'transcribe_model',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  transcribeModel!: string | null;

  /** What a good call looks like here (14.04). */
  @Column({ name: 'quality_criteria', type: 'jsonb', default: () => "'[]'" })
  qualityCriteria!: QualityCriterion[];
}
