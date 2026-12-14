import { MigrationInterface, QueryRunner } from 'typeorm';

export class CallCenter1797258544744 implements MigrationInterface {
  name = 'CallCenter1797258544744';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "call_record" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "external_id" character varying(120), "direction" character varying(10) NOT NULL, "status" character varying(10) NOT NULL, "from_number" character varying(20) NOT NULL, "to_number" character varying(20) NOT NULL, "customer_number" character varying(20) NOT NULL, "extension" character varying(20), "user_id" uuid, "contact_id" uuid, "lead_id" uuid, "started_at" TIMESTAMP WITH TIME ZONE NOT NULL, "answered_at" TIMESTAMP WITH TIME ZONE, "ended_at" TIMESTAMP WITH TIME ZONE, "wait_seconds" integer, "talk_seconds" integer, "recording_url" character varying(500), "recording_purged_at" TIMESTAMP WITH TIME ZONE, "outcome" character varying(20), "note" text, "result_at" TIMESTAMP WITH TIME ZONE, "activity_id" uuid, "follow_up_task_id" uuid, "transferred_from_user_id" uuid, CONSTRAINT "PK_07076b3bd2491d1c7e3fd211daa" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_call_record_user" ON "call_record" ("tenant_id", "user_id", "started_at") `
    );
    await queryRunner.query(
      `CREATE INDEX "idx_call_record_number" ON "call_record" ("tenant_id", "customer_number", "status") `
    );
    await queryRunner.query(
      `CREATE INDEX "idx_call_record_started" ON "call_record" ("tenant_id", "started_at") `
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_call_record_external" ON "call_record" ("tenant_id", "external_id") WHERE "external_id" IS NOT NULL`
    );
    await queryRunner.query(
      `CREATE TABLE "call_center_settings" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "webhook_token" character varying(64) NOT NULL, "dialer_url" character varying(500), "dialer_token" character varying(200), "extensions" jsonb NOT NULL DEFAULT '[]', "missed_follow_up_hours" integer NOT NULL DEFAULT '2', "collision_minutes" integer NOT NULL DEFAULT '10', "is_recording_enabled" boolean NOT NULL DEFAULT false, "recording_retention_days" integer, "recording_notice" character varying(300), CONSTRAINT "PK_57a0f8518174640e06ffb7096cb" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_call_center_settings_token" ON "call_center_settings" ("webhook_token") `
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_call_center_settings_tenant" ON "call_center_settings" ("tenant_id") `
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX "public"."uq_call_center_settings_tenant"`
    );
    await queryRunner.query(
      `DROP INDEX "public"."uq_call_center_settings_token"`
    );
    await queryRunner.query(`DROP TABLE "call_center_settings"`);
    await queryRunner.query(`DROP INDEX "public"."uq_call_record_external"`);
    await queryRunner.query(`DROP INDEX "public"."idx_call_record_started"`);
    await queryRunner.query(`DROP INDEX "public"."idx_call_record_number"`);
    await queryRunner.query(`DROP INDEX "public"."idx_call_record_user"`);
    await queryRunner.query(`DROP TABLE "call_record"`);
  }
}
