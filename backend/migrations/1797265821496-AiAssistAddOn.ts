import { MigrationInterface, QueryRunner } from 'typeorm';

export class AiAssistAddOn1797265821496 implements MigrationInterface {
  name = 'AiAssistAddOn1797265821496';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "ai_settings" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "is_enabled" boolean NOT NULL DEFAULT false, "base_url" character varying(300), "api_key" character varying(300), "chat_model" character varying(100), "transcribe_model" character varying(100), "quality_criteria" jsonb NOT NULL DEFAULT '[]', CONSTRAINT "PK_b6c95e8fdde441f7e72e1d4f10c" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_ai_settings_tenant" ON "ai_settings" ("tenant_id") WHERE deleted_at IS NULL`
    );
    await queryRunner.query(
      `CREATE TABLE "ai_insight" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "kind" character varying(20) NOT NULL, "subject_type" character varying(12) NOT NULL, "subject_id" uuid, "question" text, "output" jsonb NOT NULL, "evidence" jsonb NOT NULL DEFAULT '[]', "search_text" text NOT NULL DEFAULT '', "model" character varying(100) NOT NULL, "status" character varying(12) NOT NULL DEFAULT 'draft', "edited_output" jsonb, "review_note" character varying(500), "reviewed_by_user_id" uuid, "reviewed_at" TIMESTAMP WITH TIME ZONE, "created_by_user_id" uuid NOT NULL, "task_id" uuid, CONSTRAINT "PK_1334eee0891ec0dd97780f652f1" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_ai_insight_kind" ON "ai_insight" ("tenant_id", "kind", "created_at") `
    );
    await queryRunner.query(
      `CREATE INDEX "idx_ai_insight_subject" ON "ai_insight" ("tenant_id", "subject_type", "subject_id", "created_at") `
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."idx_ai_insight_subject"`);
    await queryRunner.query(`DROP INDEX "public"."idx_ai_insight_kind"`);
    await queryRunner.query(`DROP TABLE "ai_insight"`);
    await queryRunner.query(`DROP INDEX "public"."uq_ai_settings_tenant"`);
    await queryRunner.query(`DROP TABLE "ai_settings"`);
  }
}
