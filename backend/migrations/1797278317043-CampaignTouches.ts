import { MigrationInterface, QueryRunner } from 'typeorm';

export class CampaignTouches1797278317043 implements MigrationInterface {
  name = 'CampaignTouches1797278317043';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "campaign_touch" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tenant_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, "contact_id" uuid NOT NULL, "lead_id" uuid, "kind" character varying(10) NOT NULL, "campaign_id" uuid, "referrer_contact_id" uuid, "source" character varying(60), "touched_at" TIMESTAMP WITH TIME ZONE NOT NULL, "note" character varying(200), CONSTRAINT "PK_46a313f40fa8764228a3f1d0a75" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE INDEX "ix_campaign_touch_contact" ON "campaign_touch" ("tenant_id", "contact_id", "touched_at") `
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."ix_campaign_touch_contact"`);
    await queryRunner.query(`DROP TABLE "campaign_touch"`);
  }
}
