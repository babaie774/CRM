import { MigrationInterface, QueryRunner } from 'typeorm';

export class OnPremLicense1797284227127 implements MigrationInterface {
  name = 'OnPremLicense1797284227127';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "module_activation" ("id" character varying(64) NOT NULL, "license_id" character varying(64) NOT NULL, "package_key" character varying(40) NOT NULL, "signed_file" text NOT NULL, "uploaded_by" uuid, "uploaded_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_70945fcbd516cccef371e4d3b1a" PRIMARY KEY ("id"))`
    );
    await queryRunner.query(
      `CREATE TABLE "installation_license" ("id" character varying(64) NOT NULL, "signed_file" text NOT NULL, "uploaded_by" uuid, "uploaded_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_260c69f68e0d73d8629eef05117" PRIMARY KEY ("id"))`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "installation_license"`);
    await queryRunner.query(`DROP TABLE "module_activation"`);
  }
}
