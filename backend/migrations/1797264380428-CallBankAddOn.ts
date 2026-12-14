import { MigrationInterface, QueryRunner } from 'typeorm';

export class CallBankAddOn1797264380428 implements MigrationInterface {
  name = 'CallBankAddOn1797264380428';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "call_list" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "name" character varying(120) NOT NULL, "kind" character varying(16) NOT NULL, "fields" jsonb NOT NULL DEFAULT '[]', "codes" jsonb NOT NULL DEFAULT '[]', "lock_minutes" integer NOT NULL DEFAULT '10', "round" integer NOT NULL DEFAULT '1', "is_assign_to_caller" boolean NOT NULL DEFAULT true, "is_archived" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_ce959f318c9d218640f9a81c0a9" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_call_list_tenant" ON "call_list" ("tenant_id", "is_archived") `
    );
    await queryRunner.query(
      `CREATE TABLE "call_bank_record" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "list_id" uuid NOT NULL, "phone" character varying(20) NOT NULL, "name" character varying(120), "parent_phone" character varying(20), "city" character varying(80), "data" jsonb NOT NULL DEFAULT '{}', "status" character varying(12) NOT NULL DEFAULT 'pool', "round" integer NOT NULL DEFAULT '1', "attempts" integer NOT NULL DEFAULT '0', "last_code" character varying(40), "last_called_at" TIMESTAMP WITH TIME ZONE, "last_called_by" uuid, "next_call_at" TIMESTAMP WITH TIME ZONE, "locked_by_user_id" uuid, "locked_until" TIMESTAMP WITH TIME ZONE, "lead_id" uuid, CONSTRAINT "PK_29d0dbd7311008c31d3b3fc7908" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_call_bank_record_lock" ON "call_bank_record" ("tenant_id", "locked_by_user_id") `
    );
    await queryRunner.query(
      `CREATE INDEX "idx_call_bank_record_queue" ON "call_bank_record" ("tenant_id", "list_id", "status", "next_call_at") `
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_call_bank_record_phone" ON "call_bank_record" ("tenant_id", "phone") WHERE deleted_at IS NULL`
    );
    await queryRunner.query(
      `CREATE TABLE "call_bank_dnc" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "phone" character varying(20) NOT NULL, "reason" character varying(80) NOT NULL, "user_id" uuid NOT NULL, CONSTRAINT "PK_b54f275c832a6af382b70185c33" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_call_bank_dnc_phone" ON "call_bank_dnc" ("tenant_id", "phone") WHERE deleted_at IS NULL`
    );
    await queryRunner.query(
      `CREATE TABLE "call_attempt" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "record_id" uuid NOT NULL, "list_id" uuid NOT NULL, "user_id" uuid NOT NULL, "code" character varying(40) NOT NULL, "code_label" character varying(80) NOT NULL, "note" text, "round" integer NOT NULL, CONSTRAINT "PK_2c3819d02712e4109c7aa723cdb" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_call_attempt_record" ON "call_attempt" ("tenant_id", "record_id", "created_at") `
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."idx_call_attempt_record"`);
    await queryRunner.query(`DROP TABLE "call_attempt"`);
    await queryRunner.query(`DROP INDEX "public"."uq_call_bank_dnc_phone"`);
    await queryRunner.query(`DROP TABLE "call_bank_dnc"`);
    await queryRunner.query(`DROP INDEX "public"."uq_call_bank_record_phone"`);
    await queryRunner.query(`DROP INDEX "public"."idx_call_bank_record_queue"`);
    await queryRunner.query(`DROP INDEX "public"."idx_call_bank_record_lock"`);
    await queryRunner.query(`DROP TABLE "call_bank_record"`);
    await queryRunner.query(`DROP INDEX "public"."idx_call_list_tenant"`);
    await queryRunner.query(`DROP TABLE "call_list"`);
  }
}
