import { MigrationInterface, QueryRunner } from 'typeorm';

export class FinanceExtras1797269840642 implements MigrationInterface {
  name = 'FinanceExtras1797269840642';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "tax_submission" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "invoice_id" uuid NOT NULL, "invoice_number" integer NOT NULL, "subject" character varying(14) NOT NULL, "tax_id" character varying(22) NOT NULL, "status" character varying(10) NOT NULL DEFAULT 'pending', "reference_number" character varying(80), "errors" character varying(1000), "sent_at" TIMESTAMP WITH TIME ZONE NOT NULL, "checked_at" TIMESTAMP WITH TIME ZONE, "check_count" integer NOT NULL DEFAULT '0', "sent_by" uuid NOT NULL, CONSTRAINT "PK_7a1e6f59266c8921b8444db229f" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_tax_submission_tax_id" ON "tax_submission" ("tax_id") `
    );
    await queryRunner.query(
      `CREATE INDEX "ix_tax_submission_pending" ON "tax_submission" ("status") `
    );
    await queryRunner.query(
      `CREATE INDEX "ix_tax_submission_invoice" ON "tax_submission" ("tenant_id", "invoice_id") `
    );
    await queryRunner.query(
      `CREATE TABLE "recurring_contract" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "title" character varying(160) NOT NULL, "contact_id" uuid NOT NULL, "service_contact_id" uuid, "period" character varying(12) NOT NULL, "status" character varying(12) NOT NULL DEFAULT 'active', "start_date" date NOT NULL, "end_date" date, "next_invoice_date" date NOT NULL, "lines" jsonb NOT NULL, "is_auto_issue" boolean NOT NULL DEFAULT true, "is_send_pay_link" boolean NOT NULL DEFAULT false, "notes" character varying(1000), "invoice_count" integer NOT NULL DEFAULT '0', "last_invoice_id" uuid, "owner_user_id" uuid NOT NULL, CONSTRAINT "PK_a9905948a551793f05948f065cb" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "ix_recurring_contract_contact" ON "recurring_contract" ("tenant_id", "contact_id") `
    );
    await queryRunner.query(
      `CREATE INDEX "ix_recurring_contract_due" ON "recurring_contract" ("status", "next_invoice_date") `
    );
    await queryRunner.query(
      `CREATE TABLE "pay_link" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "invoice_id" uuid NOT NULL, "installment_id" uuid, "invoice_number" integer NOT NULL, "amount" bigint NOT NULL, "token" character varying(64) NOT NULL, "status" character varying(12) NOT NULL DEFAULT 'open', "expires_at" TIMESTAMP WITH TIME ZONE NOT NULL, "authority" character varying(64), "ref_id" character varying(64), "paid_at" TIMESTAMP WITH TIME ZONE, "payment_id" uuid, "sent_to" character varying(20), "created_by" uuid NOT NULL, CONSTRAINT "PK_68a31887eb95ee3f5eb605ea83c" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "ix_pay_link_invoice" ON "pay_link" ("tenant_id", "invoice_id") `
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_pay_link_token" ON "pay_link" ("token") `
    );
    await queryRunner.query(
      `CREATE TABLE "finance_settings" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "legal_name" character varying(160), "economic_code" character varying(20), "national_id" character varying(20), "registration_no" character varying(20), "postal_code" character varying(20), "phone" character varying(20), "address" character varying(300), "invoice_footer" character varying(1000), "merchant_id" character varying(60), "is_tax_enabled" boolean NOT NULL DEFAULT false, "tax_memory_id" character varying(20), "tax_service_id" character varying(20), "tax_bridge_url" character varying(300), "tax_bridge_token" character varying(500), "tax_serial" bigint NOT NULL DEFAULT '0', CONSTRAINT "PK_c453ad0c4be72b0dd16a2973a5d" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_finance_settings_tenant" ON "finance_settings" ("tenant_id") WHERE deleted_at IS NULL`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."uq_finance_settings_tenant"`);
    await queryRunner.query(`DROP TABLE "finance_settings"`);
    await queryRunner.query(`DROP INDEX "public"."uq_pay_link_token"`);
    await queryRunner.query(`DROP INDEX "public"."ix_pay_link_invoice"`);
    await queryRunner.query(`DROP TABLE "pay_link"`);
    await queryRunner.query(`DROP INDEX "public"."ix_recurring_contract_due"`);
    await queryRunner.query(
      `DROP INDEX "public"."ix_recurring_contract_contact"`
    );
    await queryRunner.query(`DROP TABLE "recurring_contract"`);
    await queryRunner.query(`DROP INDEX "public"."ix_tax_submission_invoice"`);
    await queryRunner.query(`DROP INDEX "public"."ix_tax_submission_pending"`);
    await queryRunner.query(`DROP INDEX "public"."uq_tax_submission_tax_id"`);
    await queryRunner.query(`DROP TABLE "tax_submission"`);
  }
}
