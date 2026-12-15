import { MigrationInterface, QueryRunner } from 'typeorm';

export class EducationAddOn1797260680899 implements MigrationInterface {
  name = 'EducationAddOn1797260680899';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "study_plan" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "contact_id" uuid NOT NULL, "case_id" uuid, "title" character varying(200) NOT NULL, "week_start" date NOT NULL, "version" integer NOT NULL DEFAULT '1', "previous_id" uuid, "status" character varying(12) NOT NULL DEFAULT 'draft', "items" jsonb NOT NULL DEFAULT '[]', "note" character varying(4000), "publish_at" TIMESTAMP WITH TIME ZONE, "published_at" TIMESTAMP WITH TIME ZONE, "review_note" character varying(4000), "reviewed_by_user_id" uuid, "reviewed_at" TIMESTAMP WITH TIME ZONE, "seen_at" TIMESTAMP WITH TIME ZONE, "acknowledged_at" TIMESTAMP WITH TIME ZONE, "created_by_user_id" uuid, CONSTRAINT "PK_84eb801564e9457f18336c567ed" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_study_plan_contact" ON "study_plan" ("tenant_id", "contact_id", "week_start") `
    );
    await queryRunner.query(
      `CREATE TABLE "student_profile" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "contact_id" uuid NOT NULL, "grade" character varying(120), "field" character varying(120), "school" character varying(120), "target_exam" character varying(120), "target_rank" integer, CONSTRAINT "PK_48e055651592504b63f3910d204" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_student_profile_contact" ON "student_profile" ("tenant_id", "contact_id") WHERE "deleted_at" IS NULL`
    );
    await queryRunner.query(
      `CREATE TABLE "service_case" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "contact_id" uuid NOT NULL, "case_type" character varying(20) NOT NULL, "title" character varying(200) NOT NULL, "status" character varying(12) NOT NULL DEFAULT 'active', "tier" character varying(12) NOT NULL DEFAULT 'standard', "counselor_user_id" uuid NOT NULL, "assistant_user_id" uuid, "supervisor_user_id" uuid, "intake" jsonb NOT NULL DEFAULT '{}', "sessions_per_month" integer NOT NULL DEFAULT '0', "follow_ups_per_month" integer NOT NULL DEFAULT '0', "starts_on" date NOT NULL, "ends_on" date, "suspended_until" date, "close_reason" character varying(300), "closed_at" TIMESTAMP WITH TIME ZONE, "last_alert_on" date, CONSTRAINT "PK_3bb7629c4152e1a9d9ae0668b91" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_service_case_counselor" ON "service_case" ("tenant_id", "counselor_user_id", "status") `
    );
    await queryRunner.query(
      `CREATE INDEX "idx_service_case_contact" ON "service_case" ("tenant_id", "contact_id") `
    );
    await queryRunner.query(
      `CREATE TABLE "progress_report" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "contact_id" uuid NOT NULL, "title" character varying(200) NOT NULL, "summary" character varying(4000) NOT NULL, "recommendations" character varying(4000), "is_published" boolean NOT NULL DEFAULT false, "published_at" TIMESTAMP WITH TIME ZONE, "created_by_user_id" uuid, CONSTRAINT "PK_de44d4f311d5a0132f49f9f0820" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_progress_report_contact" ON "progress_report" ("tenant_id", "contact_id") `
    );
    await queryRunner.query(
      `CREATE TABLE "plan_change_request" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "plan_id" uuid NOT NULL, "contact_id" uuid NOT NULL, "text" character varying(4000) NOT NULL, "status" character varying(12) NOT NULL DEFAULT 'open', "answer" character varying(4000), "answered_by_user_id" uuid, "answered_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_dab0e47bf394c48ac882c456d04" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_plan_change_request_status" ON "plan_change_request" ("tenant_id", "status") `
    );
    await queryRunner.query(
      `CREATE TABLE "guardian_link" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "parent_contact_id" uuid NOT NULL, "student_contact_id" uuid NOT NULL, "can_see_plans" boolean NOT NULL DEFAULT true, "can_see_reports" boolean NOT NULL DEFAULT false, "can_see_progress" boolean NOT NULL DEFAULT true, "can_see_services" boolean NOT NULL DEFAULT true, CONSTRAINT "PK_4c5a7f1ebc8cd26ff4c4ceb145f" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_guardian_link_student" ON "guardian_link" ("tenant_id", "student_contact_id") `
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_guardian_link_pair" ON "guardian_link" ("tenant_id", "parent_contact_id", "student_contact_id") WHERE "deleted_at" IS NULL`
    );
    await queryRunner.query(
      `CREATE TABLE "exam_result" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "contact_id" uuid NOT NULL, "exam_name" character varying(120) NOT NULL, "taken_on" date NOT NULL, "score" numeric(6,2), "level" integer, "note" character varying(300), CONSTRAINT "PK_9c05af0457cef1ec4ee5f074df7" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_exam_result_contact" ON "exam_result" ("tenant_id", "contact_id", "taken_on") `
    );
    await queryRunner.query(
      `CREATE TABLE "education_settings" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "missing_report_days" integer NOT NULL DEFAULT '3', "is_plan_review_required" boolean NOT NULL DEFAULT false, "checklist_items" jsonb NOT NULL DEFAULT '[]', "intake_templates" jsonb NOT NULL DEFAULT '{}', "plan_templates" jsonb NOT NULL DEFAULT '[]', CONSTRAINT "PK_0352d0edf838336ac5b893418e7" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_education_settings_tenant" ON "education_settings" ("tenant_id") `
    );
    await queryRunner.query(
      `CREATE TABLE "daily_report" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "contact_id" uuid NOT NULL, "plan_id" uuid, "report_date" date NOT NULL, "entries" jsonb NOT NULL DEFAULT '[]', "study_minutes" integer NOT NULL DEFAULT '0', "test_count" integer NOT NULL DEFAULT '0', "correct_count" integer NOT NULL DEFAULT '0', "summary" character varying(4000), "delay_reason" character varying(4000), "feedback" character varying(4000), "feedback_by_user_id" uuid, "feedback_at" TIMESTAMP WITH TIME ZONE, "author" character varying(10) NOT NULL DEFAULT 'student', CONSTRAINT "PK_6f51b9eb292151755dc3ade12b1" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_daily_report_day" ON "daily_report" ("tenant_id", "contact_id", "report_date") WHERE "deleted_at" IS NULL`
    );
    await queryRunner.query(
      `CREATE TABLE "case_service" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "case_id" uuid NOT NULL, "kind" character varying(12) NOT NULL, "status" character varying(24) NOT NULL, "delivered_on" date NOT NULL, "compensates_id" uuid, "note" character varying(300), "user_id" uuid, CONSTRAINT "PK_16f85b93fb0e764b9a0d91f21a9" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_case_service_case" ON "case_service" ("tenant_id", "case_id", "delivered_on") `
    );
    await queryRunner.query(
      `CREATE TABLE "case_goal" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "case_id" uuid NOT NULL, "month" character(7) NOT NULL, "title" character varying(200) NOT NULL, "owner_user_id" uuid NOT NULL, "actions" character varying(4000), "result" character varying(4000), "status" character varying(12) NOT NULL DEFAULT 'open', CONSTRAINT "PK_bdbb38b50142dadc1c2513ba07f" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_case_goal_case" ON "case_goal" ("tenant_id", "case_id", "month") `
    );
    await queryRunner.query(
      `CREATE TABLE "case_event" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "case_id" uuid NOT NULL, "kind" character varying(20) NOT NULL, "note" character varying(4000), "user_id" uuid, "data" jsonb NOT NULL DEFAULT '{}', CONSTRAINT "PK_5b6e18b2d4fd178711a2269645e" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_case_event_case" ON "case_event" ("tenant_id", "case_id", "created_at") `
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."idx_case_event_case"`);
    await queryRunner.query(`DROP TABLE "case_event"`);
    await queryRunner.query(`DROP INDEX "public"."idx_case_goal_case"`);
    await queryRunner.query(`DROP TABLE "case_goal"`);
    await queryRunner.query(`DROP INDEX "public"."idx_case_service_case"`);
    await queryRunner.query(`DROP TABLE "case_service"`);
    await queryRunner.query(`DROP INDEX "public"."uq_daily_report_day"`);
    await queryRunner.query(`DROP TABLE "daily_report"`);
    await queryRunner.query(
      `DROP INDEX "public"."uq_education_settings_tenant"`
    );
    await queryRunner.query(`DROP TABLE "education_settings"`);
    await queryRunner.query(`DROP INDEX "public"."idx_exam_result_contact"`);
    await queryRunner.query(`DROP TABLE "exam_result"`);
    await queryRunner.query(`DROP INDEX "public"."uq_guardian_link_pair"`);
    await queryRunner.query(`DROP INDEX "public"."idx_guardian_link_student"`);
    await queryRunner.query(`DROP TABLE "guardian_link"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_plan_change_request_status"`
    );
    await queryRunner.query(`DROP TABLE "plan_change_request"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_progress_report_contact"`
    );
    await queryRunner.query(`DROP TABLE "progress_report"`);
    await queryRunner.query(`DROP INDEX "public"."idx_service_case_contact"`);
    await queryRunner.query(`DROP INDEX "public"."idx_service_case_counselor"`);
    await queryRunner.query(`DROP TABLE "service_case"`);
    await queryRunner.query(`DROP INDEX "public"."uq_student_profile_contact"`);
    await queryRunner.query(`DROP TABLE "student_profile"`);
    await queryRunner.query(`DROP INDEX "public"."idx_study_plan_contact"`);
    await queryRunner.query(`DROP TABLE "study_plan"`);
  }
}
