import { MigrationInterface, QueryRunner } from 'typeorm';

export class VendorSubscriptions1797267850197 implements MigrationInterface {
  name = 'VendorSubscriptions1797267850197';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "subscription" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "plan_id" uuid NOT NULL, "status" character varying(20) NOT NULL, "period" character varying(10) NOT NULL DEFAULT 'monthly', "trial_ends_at" date, "current_period_end" date, "is_auto_renew" boolean NOT NULL DEFAULT true, "grace_days" integer NOT NULL DEFAULT '7', "reminded_for" date, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_284977035c745e5fd6175a2e0f1" UNIQUE ("tenant_id"), CONSTRAINT "PK_8c3e00ebd02103caa1174cd5d9d" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE TABLE "subscription_plan" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "code" character varying(30) NOT NULL, "name" character varying(80) NOT NULL, "description" character varying(300), "packages" text array NOT NULL DEFAULT '{core}', "max_users" integer NOT NULL, "max_storage_mb" integer NOT NULL, "max_sms_per_month" integer NOT NULL, "monthly_price" bigint NOT NULL DEFAULT '0', "yearly_price" bigint NOT NULL DEFAULT '0', "trial_days" integer NOT NULL DEFAULT '14', "is_active" boolean NOT NULL DEFAULT true, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_648a1e2c0454e51939498d3bb2b" UNIQUE ("code"), CONSTRAINT "PK_5fde988e5d9b9a522d70ebec27c" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE TABLE "subscription_invoice" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "number" SERIAL NOT NULL, "tenant_id" uuid NOT NULL, "subscription_id" uuid NOT NULL, "plan_id" uuid NOT NULL, "plan_name" character varying(80) NOT NULL, "period" character varying(10) NOT NULL, "amount" bigint NOT NULL, "status" character varying(10) NOT NULL DEFAULT 'open', "due_at" date NOT NULL, "period_start" date, "period_end" date, "pay_token" character varying(64) NOT NULL, "gateway_authority" character varying(64), "gateway_ref" character varying(64), "method" character varying(10), "paid_at" TIMESTAMP WITH TIME ZONE, "note" character varying(300), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_9d579d40f295f21ceec5478a35d" UNIQUE ("number"), CONSTRAINT "UQ_d2e3514222da68309f7dbd01bed" UNIQUE ("pay_token"), CONSTRAINT "PK_9bdc6c5a044ba2044407cc61130" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_subscription_invoice_tenant" ON "subscription_invoice" ("tenant_id", "created_at") `
    );
    await queryRunner.query(
      `CREATE TABLE "support_access" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "staff_id" uuid NOT NULL, "reason" character varying(300) NOT NULL, "hours" integer NOT NULL, "status" character varying(20) NOT NULL DEFAULT 'pending', "decided_by_user_id" uuid, "decided_at" TIMESTAMP WITH TIME ZONE, "expires_at" TIMESTAMP WITH TIME ZONE, "last_entered_at" TIMESTAMP WITH TIME ZONE, "entry_count" integer NOT NULL DEFAULT '0', "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_a7880dd47c43260c01cae9e7ea8" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_support_access_staff" ON "support_access" ("staff_id", "created_at") `
    );
    await queryRunner.query(
      `CREATE INDEX "idx_support_access_tenant" ON "support_access" ("tenant_id", "created_at") `
    );
    await queryRunner.query(
      `ALTER TABLE "tenant" ADD "max_storage_mb" integer NOT NULL DEFAULT '1024'`
    );
    await queryRunner.query(
      `ALTER TABLE "tenant" ADD "max_sms_per_month" integer NOT NULL DEFAULT '1000'`
    );
    await queryRunner.query(
      `ALTER TABLE "auth_session" ADD "support_access_id" uuid`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "auth_session" DROP COLUMN "support_access_id"`
    );
    await queryRunner.query(
      `ALTER TABLE "tenant" DROP COLUMN "max_sms_per_month"`
    );
    await queryRunner.query(
      `ALTER TABLE "tenant" DROP COLUMN "max_storage_mb"`
    );
    await queryRunner.query(`DROP INDEX "public"."idx_support_access_tenant"`);
    await queryRunner.query(`DROP INDEX "public"."idx_support_access_staff"`);
    await queryRunner.query(`DROP TABLE "support_access"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_subscription_invoice_tenant"`
    );
    await queryRunner.query(`DROP TABLE "subscription_invoice"`);
    await queryRunner.query(`DROP TABLE "subscription_plan"`);
    await queryRunner.query(`DROP TABLE "subscription"`);
  }
}
