import { MigrationInterface, QueryRunner } from 'typeorm';

export class ClinicBookingLinks1797288446170 implements MigrationInterface {
  name = 'ClinicBookingLinks1797288446170';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "clinic_booking_link" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "name" character varying(80) NOT NULL, "kind" character varying(20) NOT NULL, "token" character varying(64) NOT NULL, "shared_secret" text, "is_active" boolean NOT NULL DEFAULT true, "service_id" uuid NOT NULL, "doctors" jsonb NOT NULL DEFAULT '[]', "hours" jsonb NOT NULL, "booking_count" integer NOT NULL DEFAULT '0', "last_received_at" TIMESTAMP WITH TIME ZONE, "last_pulled_at" TIMESTAMP WITH TIME ZONE, "last_error" character varying(300), CONSTRAINT "PK_4693cf85ea6c2972b13ccdef7d5" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_clinic_booking_link_token" ON "clinic_booking_link" ("token") `
    );
    await queryRunner.query(
      `CREATE TABLE "clinic_booking_link_event" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "link_id" uuid NOT NULL, "external_id" character varying(80) NOT NULL, "status" character varying(20) NOT NULL, "booking_id" uuid, "contact_name" character varying(80), "starts_at" TIMESTAMP WITH TIME ZONE, "error" character varying(300), CONSTRAINT "PK_5af605717d6788c00cb747a0f55" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_clinic_booking_link_event" ON "clinic_booking_link_event" ("link_id", "external_id") `
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX "public"."uq_clinic_booking_link_event"`
    );
    await queryRunner.query(`DROP TABLE "clinic_booking_link_event"`);
    await queryRunner.query(
      `DROP INDEX "public"."uq_clinic_booking_link_token"`
    );
    await queryRunner.query(`DROP TABLE "clinic_booking_link"`);
  }
}
