import { MigrationInterface, QueryRunner } from 'typeorm';

export class ClinicInsurance1797288186401 implements MigrationInterface {
  name = 'ClinicInsurance1797288186401';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "clinic_prescription" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "contact_id" uuid NOT NULL, "visit_id" uuid, "doctor_user_id" uuid NOT NULL, "doctor_code" character varying(40) NOT NULL, "insurer" character varying(20) NOT NULL, "national_code" character varying(10), "items" jsonb NOT NULL DEFAULT '[]', "note" character varying(300), "status" character varying(20) NOT NULL DEFAULT 'draft', "tracking_code" character varying(40), "is_manual" boolean NOT NULL DEFAULT false, "sent_at" TIMESTAMP WITH TIME ZONE, "error" character varying(300), CONSTRAINT "PK_3be88a173b6edd7a7019092cc31" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "ix_clinic_prescription_contact" ON "clinic_prescription" ("tenant_id", "contact_id") `
    );
    await queryRunner.query(
      `CREATE TABLE "clinic_insurance_link" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "mode" character varying(20) NOT NULL DEFAULT 'manual', "base_url" character varying(300), "api_token" text, "center_code" character varying(40), "last_error" character varying(300), CONSTRAINT "PK_92dfb98d479eb693122bd396477" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE TABLE "clinic_insurance_check" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "contact_id" uuid NOT NULL, "visit_id" uuid, "insurer" character varying(20) NOT NULL, "national_code" character varying(10) NOT NULL, "status" character varying(20) NOT NULL, "is_manual" boolean NOT NULL DEFAULT false, "plan_name" character varying(300), "cover_percent" smallint, "valid_until" date, "message" character varying(300), "checked_by_user_id" uuid NOT NULL, CONSTRAINT "PK_a87f52c2e388c31cdb495fb70f6" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "ix_clinic_insurance_check_contact" ON "clinic_insurance_check" ("tenant_id", "contact_id") `
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX "public"."ix_clinic_insurance_check_contact"`
    );
    await queryRunner.query(`DROP TABLE "clinic_insurance_check"`);
    await queryRunner.query(`DROP TABLE "clinic_insurance_link"`);
    await queryRunner.query(
      `DROP INDEX "public"."ix_clinic_prescription_contact"`
    );
    await queryRunner.query(`DROP TABLE "clinic_prescription"`);
  }
}
