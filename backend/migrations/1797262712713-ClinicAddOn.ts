import { MigrationInterface, QueryRunner } from 'typeorm';

export class ClinicAddOn1797262712713 implements MigrationInterface {
  name = 'ClinicAddOn1797262712713';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "wallet_entry" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "contact_id" uuid NOT NULL, "kind" character varying(10) NOT NULL, "amount" bigint NOT NULL, "related_type" character varying(20), "related_id" uuid, "note" character varying(1000), "user_id" uuid NOT NULL, CONSTRAINT "PK_bbe01e358e16f9671488ec458bd" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_wallet_entry_contact" ON "wallet_entry" ("tenant_id", "contact_id", "created_at") `
    );
    await queryRunner.query(
      `CREATE TABLE "clinic_waitlist" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "contact_id" uuid NOT NULL, "doctor_user_id" uuid, "service_id" uuid, "note" character varying(1000), "status" character varying(10) NOT NULL DEFAULT 'waiting', "offered_starts_at" TIMESTAMP WITH TIME ZONE, "offered_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_30c57dac239f0b18903a17a8254" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_clinic_waitlist_status" ON "clinic_waitlist" ("tenant_id", "status", "created_at") `
    );
    await queryRunner.query(
      `CREATE TABLE "clinic_visit" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "contact_id" uuid NOT NULL, "doctor_user_id" uuid NOT NULL, "service_id" uuid NOT NULL, "source" character varying(10) NOT NULL, "booking_id" uuid, "referral_id" uuid, "status" character varying(12) NOT NULL, "visit_day" date NOT NULL, "checked_in_at" TIMESTAMP WITH TIME ZONE NOT NULL, "started_at" TIMESTAMP WITH TIME ZONE, "ended_at" TIMESTAMP WITH TIME ZONE, "front_note" character varying(1000), "amount_due" bigint NOT NULL DEFAULT '0', "needs_next_booking" boolean NOT NULL DEFAULT false, "next_in_days" integer, "invoice_id" uuid, "next_booking_id" uuid, "closed_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_3f1b0ab9dc11ecaedc0441f4c86" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_clinic_visit_contact" ON "clinic_visit" ("tenant_id", "contact_id") `
    );
    await queryRunner.query(
      `CREATE INDEX "idx_clinic_visit_day" ON "clinic_visit" ("tenant_id", "visit_day", "doctor_user_id") `
    );
    await queryRunner.query(
      `CREATE TABLE "clinic_settings" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "has_waiting_step" boolean NOT NULL DEFAULT true, "has_checkout_step" boolean NOT NULL DEFAULT true, "cancel_hours" integer NOT NULL DEFAULT '24', "late_cancel_fee" bigint NOT NULL DEFAULT '0', "max_reschedules" integer NOT NULL DEFAULT '2', "offer_count" integer NOT NULL DEFAULT '3', "is_confidential_default" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_b0c4cdd69fc13bd7961fa44e6a7" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_clinic_settings_tenant" ON "clinic_settings" ("tenant_id") `
    );
    await queryRunner.query(
      `CREATE TABLE "clinic_service" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "name" character varying(120) NOT NULL, "department" character varying(80), "duration_minutes" integer NOT NULL, "price" bigint NOT NULL DEFAULT '0', "deposit_amount" bigint NOT NULL DEFAULT '0', "follow_up_days" integer, "form_fields" jsonb NOT NULL DEFAULT '[]', "consent_text" text, "consent_version" integer NOT NULL DEFAULT '0', "is_active" boolean NOT NULL DEFAULT true, CONSTRAINT "PK_a2ccecb928dd63cfd1913730aca" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_clinic_service_tenant" ON "clinic_service" ("tenant_id", "is_active") `
    );
    await queryRunner.query(
      `CREATE TABLE "clinic_referral" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "from_visit_id" uuid NOT NULL, "contact_id" uuid NOT NULL, "from_user_id" uuid NOT NULL, "to_user_id" uuid, "to_department" character varying(80), "service_id" uuid, "reason" character varying(1000) NOT NULL, "status" character varying(10) NOT NULL DEFAULT 'open', "visit_id" uuid, CONSTRAINT "PK_6d4be5cff576bab6eaf3f2eba81" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_clinic_referral_status" ON "clinic_referral" ("tenant_id", "status") `
    );
    await queryRunner.query(
      `CREATE TABLE "clinic_record" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "visit_id" uuid NOT NULL, "contact_id" uuid NOT NULL, "doctor_user_id" uuid NOT NULL, "findings" text, "actions" text, "follow_up" text, "form_data" jsonb NOT NULL DEFAULT '{}', "is_confidential" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_73d328a41b703c7d2658415f9c0" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_clinic_record_contact" ON "clinic_record" ("tenant_id", "contact_id") `
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_clinic_record_visit" ON "clinic_record" ("tenant_id", "visit_id") `
    );
    await queryRunner.query(
      `CREATE TABLE "clinic_member" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "user_id" uuid NOT NULL, "role" character varying(12) NOT NULL, "department" character varying(80), "can_see_clinical" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_b09f677433c847fe1b3ad68a239" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_clinic_member_user" ON "clinic_member" ("tenant_id", "user_id") `
    );
    await queryRunner.query(
      `CREATE TABLE "clinic_consent" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "contact_id" uuid NOT NULL, "service_id" uuid, "visit_id" uuid, "title" character varying(200) NOT NULL, "body" text NOT NULL, "version" integer NOT NULL DEFAULT '1', "signed_by_name" character varying(120) NOT NULL, "signed_at" TIMESTAMP WITH TIME ZONE NOT NULL, "recorded_by_user_id" uuid NOT NULL, "access_level" character varying(10) NOT NULL, CONSTRAINT "PK_806a985b7809ef419c8733ddb90" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_clinic_consent_contact" ON "clinic_consent" ("tenant_id", "contact_id") `
    );
    await queryRunner.query(
      `CREATE TABLE "clinic_booking" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "appointment_id" uuid NOT NULL, "contact_id" uuid NOT NULL, "doctor_user_id" uuid NOT NULL, "service_id" uuid NOT NULL, "starts_at" TIMESTAMP WITH TIME ZONE NOT NULL, "ends_at" TIMESTAMP WITH TIME ZONE NOT NULL, "status" character varying(14) NOT NULL DEFAULT 'booked', "deposit_amount" bigint NOT NULL DEFAULT '0', "deposit_status" character varying(10) NOT NULL DEFAULT 'none', "reschedule_count" integer NOT NULL DEFAULT '0', "waitlist_id" uuid, CONSTRAINT "PK_9c2371c21191cc2de0423247a30" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_clinic_booking_time" ON "clinic_booking" ("tenant_id", "starts_at") `
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_clinic_booking_appointment" ON "clinic_booking" ("tenant_id", "appointment_id") `
    );
    await queryRunner.query(
      `CREATE TABLE "clinic_access_log" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "contact_id" uuid NOT NULL, "user_id" uuid NOT NULL, "target" character varying(12) NOT NULL, "target_id" uuid, CONSTRAINT "PK_a2f860ec036396df7ae5e2cbcc2" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_clinic_access_contact" ON "clinic_access_log" ("tenant_id", "contact_id", "created_at") `
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."idx_clinic_access_contact"`);
    await queryRunner.query(`DROP TABLE "clinic_access_log"`);
    await queryRunner.query(
      `DROP INDEX "public"."uq_clinic_booking_appointment"`
    );
    await queryRunner.query(`DROP INDEX "public"."idx_clinic_booking_time"`);
    await queryRunner.query(`DROP TABLE "clinic_booking"`);
    await queryRunner.query(`DROP INDEX "public"."idx_clinic_consent_contact"`);
    await queryRunner.query(`DROP TABLE "clinic_consent"`);
    await queryRunner.query(`DROP INDEX "public"."uq_clinic_member_user"`);
    await queryRunner.query(`DROP TABLE "clinic_member"`);
    await queryRunner.query(`DROP INDEX "public"."uq_clinic_record_visit"`);
    await queryRunner.query(`DROP INDEX "public"."idx_clinic_record_contact"`);
    await queryRunner.query(`DROP TABLE "clinic_record"`);
    await queryRunner.query(`DROP INDEX "public"."idx_clinic_referral_status"`);
    await queryRunner.query(`DROP TABLE "clinic_referral"`);
    await queryRunner.query(`DROP INDEX "public"."idx_clinic_service_tenant"`);
    await queryRunner.query(`DROP TABLE "clinic_service"`);
    await queryRunner.query(`DROP INDEX "public"."uq_clinic_settings_tenant"`);
    await queryRunner.query(`DROP TABLE "clinic_settings"`);
    await queryRunner.query(`DROP INDEX "public"."idx_clinic_visit_day"`);
    await queryRunner.query(`DROP INDEX "public"."idx_clinic_visit_contact"`);
    await queryRunner.query(`DROP TABLE "clinic_visit"`);
    await queryRunner.query(`DROP INDEX "public"."idx_clinic_waitlist_status"`);
    await queryRunner.query(`DROP TABLE "clinic_waitlist"`);
    await queryRunner.query(`DROP INDEX "public"."idx_wallet_entry_contact"`);
    await queryRunner.query(`DROP TABLE "wallet_entry"`);
  }
}
