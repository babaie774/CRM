import { MigrationInterface, QueryRunner } from 'typeorm';

export class Extensibility1797271690928 implements MigrationInterface {
  name = 'Extensibility1797271690928';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "shared_resource" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "name" character varying(80) NOT NULL, "kind" character varying(20) NOT NULL, "user_id" uuid, "is_active" boolean NOT NULL DEFAULT true, CONSTRAINT "PK_80ef028e12394d2dca95dcefa9e" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE TABLE "resource_booking" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "title" character varying(160) NOT NULL, "starts_at" TIMESTAMP WITH TIME ZONE NOT NULL, "ends_at" TIMESTAMP WITH TIME ZONE NOT NULL, "resource_ids" uuid array NOT NULL, "contact_id" uuid, "status" character varying(20) NOT NULL, "notes" character varying(500), "created_by" uuid NOT NULL, CONSTRAINT "PK_0f993c6ae6321a08e9824495e7f" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "ix_resource_booking_time" ON "resource_booking" ("tenant_id", "starts_at") `
    );
    await queryRunner.query(
      `CREATE TABLE "relation_type" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "key" character varying(40) NOT NULL, "label" character varying(80) NOT NULL, "inverse_label" character varying(80) NOT NULL, "from_side" character varying(40) NOT NULL, "to_side" character varying(40) NOT NULL, "cardinality" character varying(20) NOT NULL, "version" integer NOT NULL DEFAULT '1', CONSTRAINT "PK_9e1fbe6be59f7bbbbd7e75cfe68" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_relation_type_tenant_key" ON "relation_type" ("tenant_id", "key") WHERE deleted_at IS NULL`
    );
    await queryRunner.query(
      `CREATE TABLE "record_link" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "relation_type_id" uuid NOT NULL, "from_id" uuid NOT NULL, "to_id" uuid NOT NULL, CONSTRAINT "PK_6efbde23e83efddb2686d2fd38f" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "ix_record_link_to" ON "record_link" ("tenant_id", "to_id") `
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_record_link" ON "record_link" ("tenant_id", "relation_type_id", "from_id", "to_id") WHERE deleted_at IS NULL`
    );
    await queryRunner.query(
      `CREATE TABLE "record_layout" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "type_id" uuid NOT NULL, "role" character varying(20) NOT NULL, "sections" jsonb NOT NULL DEFAULT '[]', "is_summary" boolean NOT NULL DEFAULT false, "version" integer NOT NULL DEFAULT '1', CONSTRAINT "PK_17552e288e3837a0f64558c9996" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_record_layout" ON "record_layout" ("tenant_id", "type_id", "role") WHERE deleted_at IS NULL`
    );
    await queryRunner.query(
      `CREATE TABLE "portal_page" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "key" character varying(40) NOT NULL, "title" character varying(80) NOT NULL, "blocks" jsonb NOT NULL DEFAULT '[]', "sort_order" integer NOT NULL DEFAULT '0', "is_published" boolean NOT NULL DEFAULT false, "package_key" character varying(20), "version" integer NOT NULL DEFAULT '1', CONSTRAINT "PK_2fbe1e623c307691607440851a2" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_portal_page_tenant_key" ON "portal_page" ("tenant_id", "key") WHERE deleted_at IS NULL`
    );
    await queryRunner.query(
      `CREATE TABLE "package_install" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "package_key" character varying(20) NOT NULL, "version" character varying(20) NOT NULL, "installed_by" uuid NOT NULL, "contents" jsonb NOT NULL DEFAULT '{}', CONSTRAINT "PK_50ca2e7b0b7eb7c664b917347e9" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_package_install" ON "package_install" ("tenant_id", "package_key") WHERE deleted_at IS NULL`
    );
    await queryRunner.query(
      `CREATE TABLE "object_type" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "key" character varying(40) NOT NULL, "name" character varying(80) NOT NULL, "fields" jsonb NOT NULL DEFAULT '[]', "states" jsonb NOT NULL DEFAULT '[]', "initial_state" character varying(40) NOT NULL, "view_roles" character varying array NOT NULL DEFAULT '{}', "edit_roles" character varying array NOT NULL DEFAULT '{}', "package_key" character varying(20), "version" integer NOT NULL DEFAULT '1', "is_archived" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_617b90dc9d9a457b6679e371f44" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_object_type_tenant_key" ON "object_type" ("tenant_id", "key") WHERE deleted_at IS NULL`
    );
    await queryRunner.query(
      `CREATE TABLE "object_record" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "type_id" uuid NOT NULL, "title" character varying(160) NOT NULL, "data" jsonb NOT NULL DEFAULT '{}', "state" character varying(40) NOT NULL, "contact_id" uuid, "owner_user_id" uuid, "is_from_portal" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_5e448a45f5198e3ee18aed1c936" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "ix_object_record_contact" ON "object_record" ("tenant_id", "contact_id") `
    );
    await queryRunner.query(
      `CREATE INDEX "ix_object_record_type" ON "object_record" ("tenant_id", "type_id", "created_at") `
    );
    await queryRunner.query(
      `CREATE TABLE "config_version" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "kind" character varying(20) NOT NULL, "ref_id" uuid NOT NULL, "version" integer NOT NULL, "snapshot" jsonb NOT NULL, "note" character varying(200), "created_by" uuid, CONSTRAINT "PK_5013ee07f77d237ff0641f7eeb7" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "ix_config_version_ref" ON "config_version" ("tenant_id", "kind", "ref_id", "version") `
    );
    await queryRunner.query(
      `CREATE TABLE "approval_flow" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "key" character varying(40) NOT NULL, "name" character varying(80) NOT NULL, "steps" jsonb NOT NULL DEFAULT '[]', "auto_approve_below" bigint, "is_active" boolean NOT NULL DEFAULT true, "package_key" character varying(20), "version" integer NOT NULL DEFAULT '1', CONSTRAINT "PK_348c0932299e2d34f8cb0da25cc" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_approval_flow_tenant_key" ON "approval_flow" ("tenant_id", "key") WHERE deleted_at IS NULL`
    );
    await queryRunner.query(
      `CREATE TABLE "approval_request" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "flow_id" uuid NOT NULL, "flow_key" character varying(40) NOT NULL, "title" character varying(160) NOT NULL, "subject_kind" character varying(40), "subject_id" uuid, "amount" bigint, "note" character varying(500), "status" character varying(20) NOT NULL, "steps" jsonb NOT NULL, "current_step" integer NOT NULL DEFAULT '0', "decisions" jsonb NOT NULL DEFAULT '[]', "requested_by" uuid NOT NULL, "decided_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_7ec7f6581285148e265d3415327" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "ix_approval_request_status" ON "approval_request" ("tenant_id", "status", "created_at") `
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."ix_approval_request_status"`);
    await queryRunner.query(`DROP TABLE "approval_request"`);
    await queryRunner.query(
      `DROP INDEX "public"."uq_approval_flow_tenant_key"`
    );
    await queryRunner.query(`DROP TABLE "approval_flow"`);
    await queryRunner.query(`DROP INDEX "public"."ix_config_version_ref"`);
    await queryRunner.query(`DROP TABLE "config_version"`);
    await queryRunner.query(`DROP INDEX "public"."ix_object_record_type"`);
    await queryRunner.query(`DROP INDEX "public"."ix_object_record_contact"`);
    await queryRunner.query(`DROP TABLE "object_record"`);
    await queryRunner.query(`DROP INDEX "public"."uq_object_type_tenant_key"`);
    await queryRunner.query(`DROP TABLE "object_type"`);
    await queryRunner.query(`DROP INDEX "public"."uq_package_install"`);
    await queryRunner.query(`DROP TABLE "package_install"`);
    await queryRunner.query(`DROP INDEX "public"."uq_portal_page_tenant_key"`);
    await queryRunner.query(`DROP TABLE "portal_page"`);
    await queryRunner.query(`DROP INDEX "public"."uq_record_layout"`);
    await queryRunner.query(`DROP TABLE "record_layout"`);
    await queryRunner.query(`DROP INDEX "public"."uq_record_link"`);
    await queryRunner.query(`DROP INDEX "public"."ix_record_link_to"`);
    await queryRunner.query(`DROP TABLE "record_link"`);
    await queryRunner.query(
      `DROP INDEX "public"."uq_relation_type_tenant_key"`
    );
    await queryRunner.query(`DROP TABLE "relation_type"`);
    await queryRunner.query(`DROP INDEX "public"."ix_resource_booking_time"`);
    await queryRunner.query(`DROP TABLE "resource_booking"`);
    await queryRunner.query(`DROP TABLE "shared_resource"`);
  }
}
