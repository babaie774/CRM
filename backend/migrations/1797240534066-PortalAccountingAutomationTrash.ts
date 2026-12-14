import { MigrationInterface, QueryRunner } from 'typeorm';

export class PortalAccountingAutomationTrash1797240534066 implements MigrationInterface {
  name = 'PortalAccountingAutomationTrash1797240534066';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "portal_session" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "account_id" uuid NOT NULL, "refresh_token_hash" character varying(64) NOT NULL, "user_agent" character varying(300), "ip_address" character varying(64), "expires_at" TIMESTAMP WITH TIME ZONE NOT NULL, "last_used_at" TIMESTAMP WITH TIME ZONE NOT NULL, "revoked_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_0423d054fd039b95950e541c8c1" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_portal_session_account" ON "portal_session" ("tenant_id", "account_id") `
    );
    await queryRunner.query(
      `CREATE TABLE "portal_account" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "contact_id" uuid NOT NULL, "phone" character varying(20) NOT NULL, "status" character varying(10) NOT NULL DEFAULT 'invited', "password_hash" character varying(200), "invite_token_hash" character varying(64), "invite_expires_at" TIMESTAMP WITH TIME ZONE, "reset_code_hash" character varying(64), "reset_expires_at" TIMESTAMP WITH TIME ZONE, "reset_attempts" smallint NOT NULL DEFAULT '0', "failed_logins" smallint NOT NULL DEFAULT '0', "locked_until" TIMESTAMP WITH TIME ZONE, "last_login_at" TIMESTAMP WITH TIME ZONE, "invited_by_user_id" uuid NOT NULL, CONSTRAINT "PK_5081d2cbe3fecd80b80764f70bd" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_portal_account_invite" ON "portal_account" ("invite_token_hash") WHERE invite_token_hash IS NOT NULL`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_portal_account_phone" ON "portal_account" ("tenant_id", "phone") WHERE deleted_at IS NULL`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_portal_account_contact" ON "portal_account" ("tenant_id", "contact_id") WHERE deleted_at IS NULL`
    );
    await queryRunner.query(
      `CREATE TABLE "automation_run" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "handler" character varying(80) NOT NULL, "status" character varying(10) NOT NULL DEFAULT 'queued', "trigger" character varying(200) NOT NULL, "record_type" character varying(40), "record_id" uuid, "payload" jsonb NOT NULL DEFAULT '{}', "result" jsonb, "error" character varying(500), "skip_reason" character varying(20), "attempts" smallint NOT NULL DEFAULT '0', "max_attempts" smallint NOT NULL, "depth" smallint NOT NULL DEFAULT '0', "chain_id" uuid NOT NULL, "parent_run_id" uuid, "idempotency_key" character varying(160), "run_after" TIMESTAMP WITH TIME ZONE NOT NULL, "started_at" TIMESTAMP WITH TIME ZONE, "finished_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_4ff55678add249448424b660bfc" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_automation_run_key" ON "automation_run" ("tenant_id", "handler", "idempotency_key") WHERE idempotency_key IS NOT NULL`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_automation_run_due" ON "automation_run" ("run_after") WHERE status = 'queued'`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_automation_run_chain" ON "automation_run" ("tenant_id", "chain_id") `
    );
    await queryRunner.query(
      `CREATE INDEX "idx_automation_run_record" ON "automation_run" ("tenant_id", "record_type", "record_id") `
    );
    await queryRunner.query(
      `CREATE INDEX "idx_automation_run_tenant" ON "automation_run" ("tenant_id", "created_at") `
    );
    await queryRunner.query(
      `CREATE TABLE "accounting_sync_item" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "direction" character varying(10) NOT NULL, "document_type" character varying(20) NOT NULL, "idempotency_key" character varying(160) NOT NULL, "status" character varying(20) NOT NULL, "record_id" uuid, "invoice_id" uuid, "external_ref" character varying(120), "payload" jsonb NOT NULL, "error" character varying(500), "attempts" smallint NOT NULL DEFAULT '0', "processed_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_87baa38feeae4459383c1160c44" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_accounting_sync_item_ref" ON "accounting_sync_item" ("tenant_id", "external_ref") `
    );
    await queryRunner.query(
      `CREATE INDEX "idx_accounting_sync_item_invoice" ON "accounting_sync_item" ("tenant_id", "invoice_id") `
    );
    await queryRunner.query(
      `CREATE INDEX "idx_accounting_sync_item_list" ON "accounting_sync_item" ("tenant_id", "status", "created_at") `
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_accounting_sync_item_key" ON "accounting_sync_item" ("tenant_id", "idempotency_key") `
    );
    await queryRunner.query(
      `CREATE TABLE "accounting_mapping" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "kind" character varying(20) NOT NULL, "local_key" character varying(80) NOT NULL, "external_code" character varying(80) NOT NULL, "label" character varying(200), CONSTRAINT "PK_caa40543d8b0299f8b53627f975" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_accounting_mapping" ON "accounting_mapping" ("tenant_id", "kind", "local_key") WHERE deleted_at IS NULL`
    );
    await queryRunner.query(
      `CREATE TABLE "accounting_connection" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "name" character varying(100) NOT NULL, "provider" character varying(20) NOT NULL, "is_active" boolean NOT NULL DEFAULT false, "base_url" character varying(300), "api_token" character varying(500), "currency" character varying(3) NOT NULL DEFAULT 'IRR', "rounding" character varying(10) NOT NULL DEFAULT 'half_up', "ownership" jsonb NOT NULL, "settlements_pulled_at" TIMESTAMP WITH TIME ZONE, "last_reconciled_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_41cb79c05093cbdedb29436c6ee" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_accounting_connection_tenant" ON "accounting_connection" ("tenant_id") WHERE deleted_at IS NULL`
    );
    await queryRunner.query(
      `ALTER TABLE "custom_field_definition" ADD "is_portal_visible" boolean NOT NULL DEFAULT false`
    );
    await queryRunner.query(
      `ALTER TABLE "attachment" ADD "is_portal_visible" boolean NOT NULL DEFAULT false`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "attachment" DROP COLUMN "is_portal_visible"`
    );
    await queryRunner.query(
      `ALTER TABLE "custom_field_definition" DROP COLUMN "is_portal_visible"`
    );
    await queryRunner.query(
      `DROP INDEX "public"."uq_accounting_connection_tenant"`
    );
    await queryRunner.query(`DROP TABLE "accounting_connection"`);
    await queryRunner.query(`DROP INDEX "public"."uq_accounting_mapping"`);
    await queryRunner.query(`DROP TABLE "accounting_mapping"`);
    await queryRunner.query(
      `DROP INDEX "public"."uq_accounting_sync_item_key"`
    );
    await queryRunner.query(
      `DROP INDEX "public"."idx_accounting_sync_item_list"`
    );
    await queryRunner.query(
      `DROP INDEX "public"."idx_accounting_sync_item_invoice"`
    );
    await queryRunner.query(
      `DROP INDEX "public"."idx_accounting_sync_item_ref"`
    );
    await queryRunner.query(`DROP TABLE "accounting_sync_item"`);
    await queryRunner.query(`DROP INDEX "public"."idx_automation_run_tenant"`);
    await queryRunner.query(`DROP INDEX "public"."idx_automation_run_record"`);
    await queryRunner.query(`DROP INDEX "public"."idx_automation_run_chain"`);
    await queryRunner.query(`DROP INDEX "public"."idx_automation_run_due"`);
    await queryRunner.query(`DROP INDEX "public"."uq_automation_run_key"`);
    await queryRunner.query(`DROP TABLE "automation_run"`);
    await queryRunner.query(`DROP INDEX "public"."uq_portal_account_contact"`);
    await queryRunner.query(`DROP INDEX "public"."uq_portal_account_phone"`);
    await queryRunner.query(`DROP INDEX "public"."uq_portal_account_invite"`);
    await queryRunner.query(`DROP TABLE "portal_account"`);
    await queryRunner.query(`DROP INDEX "public"."idx_portal_session_account"`);
    await queryRunner.query(`DROP TABLE "portal_session"`);
  }
}
