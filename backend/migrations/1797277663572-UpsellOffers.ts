import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpsellOffers1797277663572 implements MigrationInterface {
  name = 'UpsellOffers1797277663572';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "upsell_rule" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "name" character varying(80) NOT NULL, "trigger_product_id" uuid NOT NULL, "offer_product_id" uuid NOT NULL, "pitch" text, "delay_days" integer NOT NULL DEFAULT '0', "is_active" boolean NOT NULL DEFAULT true, CONSTRAINT "PK_260988cd9c44099690e33b35658" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE TABLE "upsell_offer" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "contact_id" uuid NOT NULL, "offer_product_id" uuid NOT NULL, "rule_id" uuid, "invoice_id" uuid, "owner_user_id" uuid NOT NULL, "need" text, "status" character varying(12) NOT NULL, "due_at" TIMESTAMP WITH TIME ZONE NOT NULL, "closed_at" TIMESTAMP WITH TIME ZONE, "close_note" text, CONSTRAINT "PK_a15a413c5ccc48ee8ef426c9920" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "ix_upsell_offer_contact" ON "upsell_offer" ("tenant_id", "contact_id") `
    );
    await queryRunner.query(
      `CREATE INDEX "ix_upsell_offer_owner" ON "upsell_offer" ("tenant_id", "owner_user_id", "status") `
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."ix_upsell_offer_owner"`);
    await queryRunner.query(`DROP INDEX "public"."ix_upsell_offer_contact"`);
    await queryRunner.query(`DROP TABLE "upsell_offer"`);
    await queryRunner.query(`DROP TABLE "upsell_rule"`);
  }
}
