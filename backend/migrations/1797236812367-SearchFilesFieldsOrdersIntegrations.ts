import { MigrationInterface, QueryRunner } from 'typeorm';

export class SearchFilesFieldsOrdersIntegrations1797236812367 implements MigrationInterface {
  name = 'SearchFilesFieldsOrdersIntegrations1797236812367';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "saved_filter" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "scope" character varying(20) NOT NULL, "name" character varying(60) NOT NULL, "query" jsonb NOT NULL DEFAULT '{}', "is_shared" boolean NOT NULL DEFAULT false, "owner_user_id" uuid NOT NULL, CONSTRAINT "PK_efff8142c6db3d6ed6f47bc2719" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_saved_filter_tenant_scope" ON "saved_filter" ("tenant_id", "scope") `
    );
    await queryRunner.query(
      `CREATE TABLE "sales_order" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "number" integer NOT NULL, "status" character varying(12) NOT NULL DEFAULT 'draft', "contact_id" uuid NOT NULL, "source_type" character varying(12) NOT NULL DEFAULT 'manual', "source_id" uuid, "total" bigint NOT NULL DEFAULT '0', "notes" text, "owner_user_id" uuid NOT NULL, "handoff_user_id" uuid, "invoice_id" uuid, "confirmed_at" TIMESTAMP WITH TIME ZONE, "fulfilled_at" TIMESTAMP WITH TIME ZONE, "cancelled_at" TIMESTAMP WITH TIME ZONE, "cancel_reason" character varying(300), CONSTRAINT "PK_1631a193003bfc4297c61ba38ba" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_sales_order_tenant_source" ON "sales_order" ("tenant_id", "source_type", "source_id") `
    );
    await queryRunner.query(
      `CREATE INDEX "idx_sales_order_tenant_contact" ON "sales_order" ("tenant_id", "contact_id") `
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_sales_order_tenant_number" ON "sales_order" ("tenant_id", "number") `
    );
    await queryRunner.query(
      `CREATE TABLE "sales_order_item" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "order_id" uuid NOT NULL, "product_id" uuid, "description" character varying(300) NOT NULL, "quantity" numeric(12,3) NOT NULL, "unit_price" bigint NOT NULL, "line_total" bigint NOT NULL, "position" smallint NOT NULL, CONSTRAINT "PK_5375fbf5198189315567b87c2be" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_sales_order_item_tenant_order" ON "sales_order_item" ("tenant_id", "order_id", "position") `
    );
    await queryRunner.query(
      `CREATE TABLE "webhook_endpoint" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "url" character varying(500) NOT NULL, "description" character varying(120), "events" text array NOT NULL DEFAULT '{}', "secret" character varying(80) NOT NULL, "is_active" boolean NOT NULL DEFAULT true, "created_by_user_id" uuid NOT NULL, CONSTRAINT "PK_6c98112122b2b8a4f3984d2efa8" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_webhook_endpoint_tenant" ON "webhook_endpoint" ("tenant_id", "is_active") `
    );
    await queryRunner.query(
      `CREATE TABLE "webhook_delivery" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "endpoint_id" uuid NOT NULL, "event" character varying(40) NOT NULL, "payload" jsonb NOT NULL, "status" character varying(10) NOT NULL DEFAULT 'pending', "attempts" smallint NOT NULL DEFAULT '0', "next_attempt_at" TIMESTAMP WITH TIME ZONE NOT NULL, "response_status" smallint, "last_error" character varying(300), "delivered_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_b1ae290239a778f12399db91354" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_webhook_delivery_due" ON "webhook_delivery" ("next_attempt_at") WHERE status = 'pending'`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_webhook_delivery_endpoint" ON "webhook_delivery" ("tenant_id", "endpoint_id", "created_at") `
    );
    await queryRunner.query(
      `CREATE TABLE "api_key" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "name" character varying(60) NOT NULL, "display_prefix" character varying(24) NOT NULL, "key_hash" character(64) NOT NULL, "can_write" boolean NOT NULL DEFAULT false, "created_by_user_id" uuid NOT NULL, "expires_at" TIMESTAMP WITH TIME ZONE, "last_used_at" TIMESTAMP WITH TIME ZONE, "revoked_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_b1bd840641b8acbaad89c3d8d11" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_api_key_tenant" ON "api_key" ("tenant_id", "created_at") `
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_api_key_hash" ON "api_key" ("key_hash") `
    );
    await queryRunner.query(
      `CREATE TABLE "custom_field_value" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "entity_type" character varying(20) NOT NULL, "entity_id" uuid NOT NULL, "values" jsonb NOT NULL DEFAULT '{}', CONSTRAINT "PK_1799a7f1082505c7caa9098d924" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_custom_field_value_record" ON "custom_field_value" ("tenant_id", "entity_type", "entity_id") `
    );
    await queryRunner.query(
      `CREATE TABLE "custom_field_definition" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "entity_type" character varying(20) NOT NULL, "key" character varying(40) NOT NULL, "label" character varying(60) NOT NULL, "type" character varying(20) NOT NULL, "options" text array NOT NULL DEFAULT '{}', "is_required" boolean NOT NULL DEFAULT false, "section" character varying(40), "sort_order" integer NOT NULL DEFAULT '0', "help_text" character varying(200), "visible_roles" character varying array NOT NULL DEFAULT '{}', "condition" jsonb, "formula" character varying(200), "is_archived" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_f75626eda05d6b2c0671422f0c8" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_custom_field_tenant_entity_key" ON "custom_field_definition" ("tenant_id", "entity_type", "key") WHERE deleted_at IS NULL`
    );
    await queryRunner.query(
      `CREATE TABLE "attachment" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "related_type" character varying(30) NOT NULL, "related_id" uuid NOT NULL, "file_name" character varying(200) NOT NULL, "mime_type" character varying(120) NOT NULL, "size_bytes" integer NOT NULL, "storage_key" character varying(120) NOT NULL, "visibility" character varying(10) NOT NULL DEFAULT 'team', "uploaded_by_user_id" uuid NOT NULL, CONSTRAINT "PK_d2a80c3a8d467f08a750ac4b420" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_attachment_tenant_record" ON "attachment" ("tenant_id", "related_type", "related_id", "created_at") `
    );
    await queryRunner.query(
      `ALTER TABLE "activity" ADD "mentioned_user_ids" uuid array NOT NULL DEFAULT '{}'`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "activity" DROP COLUMN "mentioned_user_ids"`
    );
    await queryRunner.query(
      `DROP INDEX "public"."idx_attachment_tenant_record"`
    );
    await queryRunner.query(`DROP TABLE "attachment"`);
    await queryRunner.query(
      `DROP INDEX "public"."uq_custom_field_tenant_entity_key"`
    );
    await queryRunner.query(`DROP TABLE "custom_field_definition"`);
    await queryRunner.query(
      `DROP INDEX "public"."uq_custom_field_value_record"`
    );
    await queryRunner.query(`DROP TABLE "custom_field_value"`);
    await queryRunner.query(`DROP INDEX "public"."uq_api_key_hash"`);
    await queryRunner.query(`DROP INDEX "public"."idx_api_key_tenant"`);
    await queryRunner.query(`DROP TABLE "api_key"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_webhook_delivery_endpoint"`
    );
    await queryRunner.query(`DROP INDEX "public"."idx_webhook_delivery_due"`);
    await queryRunner.query(`DROP TABLE "webhook_delivery"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_webhook_endpoint_tenant"`
    );
    await queryRunner.query(`DROP TABLE "webhook_endpoint"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_sales_order_item_tenant_order"`
    );
    await queryRunner.query(`DROP TABLE "sales_order_item"`);
    await queryRunner.query(
      `DROP INDEX "public"."uq_sales_order_tenant_number"`
    );
    await queryRunner.query(
      `DROP INDEX "public"."idx_sales_order_tenant_contact"`
    );
    await queryRunner.query(
      `DROP INDEX "public"."idx_sales_order_tenant_source"`
    );
    await queryRunner.query(`DROP TABLE "sales_order"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_saved_filter_tenant_scope"`
    );
    await queryRunner.query(`DROP TABLE "saved_filter"`);
  }
}
