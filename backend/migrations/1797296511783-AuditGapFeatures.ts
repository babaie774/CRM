import { MigrationInterface, QueryRunner } from 'typeorm';

export class AuditGapFeatures1797296511783 implements MigrationInterface {
  name = 'AuditGapFeatures1797296511783';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "survey_settings" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "after_invoice_paid" boolean NOT NULL DEFAULT false, "after_visit_closed" boolean NOT NULL DEFAULT false, "after_ticket_closed" boolean NOT NULL DEFAULT false, "after_appointment_attended" boolean NOT NULL DEFAULT false, "message_text" character varying(300) NOT NULL, "scanned_until" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_89fc312c965af1bbd5d8f15049e" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_survey_settings_tenant" ON "survey_settings" ("tenant_id") WHERE "deleted_at" IS NULL`
    );
    await queryRunner.query(
      `CREATE TABLE "survey_request" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "token" character varying(40) NOT NULL, "trigger" character varying(30) NOT NULL, "related_id" uuid NOT NULL, "contact_id" uuid NOT NULL, "sent_at" TIMESTAMP WITH TIME ZONE NOT NULL, "score" smallint, "comment" character varying(1000), "answered_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_0bc9735c00f0b5c63993ca8f5b6" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_survey_request_tenant_sent" ON "survey_request" ("tenant_id", "sent_at") `
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_survey_request_related" ON "survey_request" ("tenant_id", "trigger", "related_id") `
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_survey_request_token" ON "survey_request" ("token") `
    );
    await queryRunner.query(
      `CREATE TABLE "security_policy" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "require_two_factor_for_managers" boolean NOT NULL DEFAULT false, "audit_keep_days" integer, "message_keep_days" integer, CONSTRAINT "PK_d79ec7f420d323e3b2972a2b356" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_security_policy_tenant" ON "security_policy" ("tenant_id") WHERE "deleted_at" IS NULL`
    );
    await queryRunner.query(
      `CREATE TABLE "metric_definition" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "name" character varying(120) NOT NULL, "description" character varying(1000), "source" character varying(30) NOT NULL, "filters" jsonb NOT NULL DEFAULT '[]', "measure" character varying(10) NOT NULL DEFAULT 'count', "measure_field" character varying(60), "date_field" character varying(60), CONSTRAINT "PK_319d03d7fb12ec73f41958402fd" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_metric_definition_tenant" ON "metric_definition" ("tenant_id", "name") `
    );
    await queryRunner.query(
      `CREATE TABLE "custom_report" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "name" character varying(120) NOT NULL, "description" character varying(1000), "source" character varying(30) NOT NULL, "columns" text array NOT NULL DEFAULT '{}', "filters" jsonb NOT NULL DEFAULT '[]', "group_by" character varying(60), "measure" character varying(10) NOT NULL DEFAULT 'count', "measure_field" character varying(60), "frequency" character varying(10) NOT NULL DEFAULT 'none', "recipient_user_ids" uuid array NOT NULL DEFAULT '{}', "last_sent_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_42bf420b835e1d741bbac0ad6ee" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_custom_report_schedule" ON "custom_report" ("frequency", "last_sent_at") `
    );
    await queryRunner.query(
      `CREATE INDEX "idx_custom_report_tenant" ON "custom_report" ("tenant_id", "name") `
    );
    await queryRunner.query(
      `CREATE TABLE "portal_notice" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "contact_id" uuid NOT NULL, "kind" character varying(30) NOT NULL, "title" character varying(160) NOT NULL, "body" character varying(500), "link" character varying(200), "read_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_38edf53ad00ab8ae311f0c739a1" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_portal_notice_contact" ON "portal_notice" ("tenant_id", "contact_id", "created_at") `
    );
    await queryRunner.query(
      `CREATE TABLE "notification_preference" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "user_id" uuid NOT NULL, "muted_categories" text array NOT NULL DEFAULT '{}', CONSTRAINT "PK_ba8d816b10f3dcfcd2e71ce5776" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_notification_preference_user" ON "notification_preference" ("tenant_id", "user_id") WHERE "deleted_at" IS NULL`
    );
    await queryRunner.query(
      `CREATE TABLE "kb_category" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "name" character varying(80) NOT NULL, "sort_order" integer NOT NULL DEFAULT '0', CONSTRAINT "PK_925e6ce1a645e4b503a324471ea" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_kb_category_tenant" ON "kb_category" ("tenant_id", "sort_order") `
    );
    await queryRunner.query(
      `CREATE TABLE "kb_article" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "title" character varying(200) NOT NULL, "body" text NOT NULL, "category_id" uuid, "tags" text array NOT NULL DEFAULT '{}', "is_published" boolean NOT NULL DEFAULT false, "view_count" integer NOT NULL DEFAULT '0', "updated_by_user_id" uuid, CONSTRAINT "PK_314e8c89f96287f959bbe4dba27" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_kb_article_tenant" ON "kb_article" ("tenant_id", "category_id", "updated_at") `
    );
    await queryRunner.query(
      `CREATE TABLE "price_list" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "name" character varying(120) NOT NULL, "contact_tag" character varying(40), "contact_ids" uuid array NOT NULL DEFAULT '{}', "valid_from" date, "valid_to" date, "priority" smallint NOT NULL DEFAULT '0', "items" jsonb NOT NULL DEFAULT '[]', "is_active" boolean NOT NULL DEFAULT true, CONSTRAINT "PK_52ea7826468b1c889cb2c28df03" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_price_list_tenant_active" ON "price_list" ("tenant_id", "is_active") `
    );
    await queryRunner.query(
      `CREATE TABLE "pricing_settings" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "max_discount_percent" smallint, CONSTRAINT "PK_622d1dfc3ddcd144464036020fb" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_pricing_settings_tenant" ON "pricing_settings" ("tenant_id") `
    );
    await queryRunner.query(
      `ALTER TABLE "invoice" ADD "needs_discount_approval" boolean NOT NULL DEFAULT false`
    );
    await queryRunner.query(
      `ALTER TABLE "invoice" ADD "discount_approved_by" uuid`
    );
    await queryRunner.query(
      `ALTER TABLE "app_user" ADD "two_factor_secret" character varying(64)`
    );
    await queryRunner.query(
      `ALTER TABLE "app_user" ADD "is_two_factor_enabled" boolean NOT NULL DEFAULT false`
    );
    await queryRunner.query(
      `ALTER TABLE "custom_field_definition" ADD "required_stage_ids" uuid array NOT NULL DEFAULT '{}'`
    );
    await queryRunner.query(
      `ALTER TABLE "contact" ADD "roles" text array NOT NULL DEFAULT '{customer}'`
    );
    await queryRunner.query(
      `ALTER TABLE "contact" ADD "messengers" jsonb NOT NULL DEFAULT '[]'`
    );
    await queryRunner.query(
      `ALTER TABLE "product" ADD "price_valid_until" date`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "product" DROP COLUMN "price_valid_until"`
    );
    await queryRunner.query(`ALTER TABLE "contact" DROP COLUMN "messengers"`);
    await queryRunner.query(`ALTER TABLE "contact" DROP COLUMN "roles"`);
    await queryRunner.query(
      `ALTER TABLE "custom_field_definition" DROP COLUMN "required_stage_ids"`
    );
    await queryRunner.query(
      `ALTER TABLE "app_user" DROP COLUMN "is_two_factor_enabled"`
    );
    await queryRunner.query(
      `ALTER TABLE "app_user" DROP COLUMN "two_factor_secret"`
    );
    await queryRunner.query(
      `ALTER TABLE "invoice" DROP COLUMN "discount_approved_by"`
    );
    await queryRunner.query(
      `ALTER TABLE "invoice" DROP COLUMN "needs_discount_approval"`
    );
    await queryRunner.query(`DROP INDEX "public"."uq_pricing_settings_tenant"`);
    await queryRunner.query(`DROP TABLE "pricing_settings"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_price_list_tenant_active"`
    );
    await queryRunner.query(`DROP TABLE "price_list"`);
    await queryRunner.query(`DROP INDEX "public"."idx_kb_article_tenant"`);
    await queryRunner.query(`DROP TABLE "kb_article"`);
    await queryRunner.query(`DROP INDEX "public"."idx_kb_category_tenant"`);
    await queryRunner.query(`DROP TABLE "kb_category"`);
    await queryRunner.query(
      `DROP INDEX "public"."uq_notification_preference_user"`
    );
    await queryRunner.query(`DROP TABLE "notification_preference"`);
    await queryRunner.query(`DROP INDEX "public"."idx_portal_notice_contact"`);
    await queryRunner.query(`DROP TABLE "portal_notice"`);
    await queryRunner.query(`DROP INDEX "public"."idx_custom_report_tenant"`);
    await queryRunner.query(`DROP INDEX "public"."idx_custom_report_schedule"`);
    await queryRunner.query(`DROP TABLE "custom_report"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_metric_definition_tenant"`
    );
    await queryRunner.query(`DROP TABLE "metric_definition"`);
    await queryRunner.query(`DROP INDEX "public"."uq_security_policy_tenant"`);
    await queryRunner.query(`DROP TABLE "security_policy"`);
    await queryRunner.query(`DROP INDEX "public"."uq_survey_request_token"`);
    await queryRunner.query(`DROP INDEX "public"."uq_survey_request_related"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_survey_request_tenant_sent"`
    );
    await queryRunner.query(`DROP TABLE "survey_request"`);
    await queryRunner.query(`DROP INDEX "public"."uq_survey_settings_tenant"`);
    await queryRunner.query(`DROP TABLE "survey_settings"`);
  }
}
