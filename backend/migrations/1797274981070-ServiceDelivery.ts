import { MigrationInterface, QueryRunner } from 'typeorm';

export class ServiceDelivery1797274981070 implements MigrationInterface {
  name = 'ServiceDelivery1797274981070';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "service_checklist" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "name" character varying(160) NOT NULL, "steps" jsonb NOT NULL DEFAULT '[]', "is_active" boolean NOT NULL DEFAULT true, CONSTRAINT "PK_51eaba00577f75fbe9b9746d9fa" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE TABLE "service_job" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "title" character varying(160) NOT NULL, "contact_id" uuid NOT NULL, "checklist_id" uuid, "owner_user_id" uuid NOT NULL, "status" character varying(12) NOT NULL, "due_at" TIMESTAMP WITH TIME ZONE, "steps" jsonb NOT NULL DEFAULT '[]', "needs_confirmation" boolean NOT NULL DEFAULT true, "done_at" TIMESTAMP WITH TIME ZONE, "answered_at" TIMESTAMP WITH TIME ZONE, "customer_note" character varying(500), CONSTRAINT "PK_2af6cb5e90de24db07f06b01f9b" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "ix_service_job_owner" ON "service_job" ("tenant_id", "owner_user_id", "status") `
    );
    await queryRunner.query(
      `CREATE INDEX "ix_service_job_contact" ON "service_job" ("tenant_id", "contact_id") `
    );
    await queryRunner.query(
      `CREATE TABLE "record_message" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "related_type" character varying(30) NOT NULL, "related_id" uuid NOT NULL, "contact_id" uuid NOT NULL, "author" character varying(10) NOT NULL, "author_user_id" uuid, "body" character varying(2000) NOT NULL, CONSTRAINT "PK_cb5718b47c99441150715cde700" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "ix_record_message_record" ON "record_message" ("tenant_id", "related_type", "related_id") `
    );
    await queryRunner.query(
      `CREATE TABLE "service_credit" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "contact_id" uuid NOT NULL, "title" character varying(160) NOT NULL, "total" integer NOT NULL, "used" integer NOT NULL DEFAULT '0', "expires_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_0c6a5a1845fcbcc3a4f678bceaa" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "ix_service_credit_contact" ON "service_credit" ("tenant_id", "contact_id") `
    );
    await queryRunner.query(
      `CREATE TABLE "group_session" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "title" character varying(160) NOT NULL, "starts_at" TIMESTAMP WITH TIME ZONE NOT NULL, "ends_at" TIMESTAMP WITH TIME ZONE NOT NULL, "capacity" integer NOT NULL, "owner_user_id" uuid NOT NULL, "place" character varying(160), "status" character varying(12) NOT NULL, CONSTRAINT "PK_ccf8f8652472e1d0e53204585ee" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "ix_group_session_time" ON "group_session" ("tenant_id", "starts_at") `
    );
    await queryRunner.query(
      `CREATE TABLE "group_attendee" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "session_id" uuid NOT NULL, "contact_id" uuid NOT NULL, "status" character varying(10) NOT NULL, "credit_id" uuid, "is_credit_used" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_c999c4d782fd878ec32bb1c1589" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_group_attendee" ON "group_attendee" ("tenant_id", "session_id", "contact_id") `
    );
    await queryRunner.query(
      `CREATE TABLE "document_request" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "title" character varying(160) NOT NULL, "contact_id" uuid NOT NULL, "owner_user_id" uuid NOT NULL, "due_at" TIMESTAMP WITH TIME ZONE, "status" character varying(12) NOT NULL, "note" character varying(500), "items" jsonb NOT NULL DEFAULT '[]', CONSTRAINT "PK_b156ad65bddb8804da116202a01" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "ix_document_request_contact" ON "document_request" ("tenant_id", "contact_id") `
    );
    await queryRunner.query(
      `ALTER TABLE "attachment" ADD "uploaded_by_contact_id" uuid`
    );
    await queryRunner.query(
      `ALTER TABLE "attachment" ALTER COLUMN "uploaded_by_user_id" DROP NOT NULL`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "attachment" ALTER COLUMN "uploaded_by_user_id" SET NOT NULL`
    );
    await queryRunner.query(
      `ALTER TABLE "attachment" DROP COLUMN "uploaded_by_contact_id"`
    );
    await queryRunner.query(
      `DROP INDEX "public"."ix_document_request_contact"`
    );
    await queryRunner.query(`DROP TABLE "document_request"`);
    await queryRunner.query(`DROP INDEX "public"."uq_group_attendee"`);
    await queryRunner.query(`DROP TABLE "group_attendee"`);
    await queryRunner.query(`DROP INDEX "public"."ix_group_session_time"`);
    await queryRunner.query(`DROP TABLE "group_session"`);
    await queryRunner.query(`DROP INDEX "public"."ix_service_credit_contact"`);
    await queryRunner.query(`DROP TABLE "service_credit"`);
    await queryRunner.query(`DROP INDEX "public"."ix_record_message_record"`);
    await queryRunner.query(`DROP TABLE "record_message"`);
    await queryRunner.query(`DROP INDEX "public"."ix_service_job_contact"`);
    await queryRunner.query(`DROP INDEX "public"."ix_service_job_owner"`);
    await queryRunner.query(`DROP TABLE "service_job"`);
    await queryRunner.query(`DROP TABLE "service_checklist"`);
  }
}
