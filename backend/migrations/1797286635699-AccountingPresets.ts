import { MigrationInterface, QueryRunner } from 'typeorm';

export class AccountingPresets1797286635699 implements MigrationInterface {
  name = 'AccountingPresets1797286635699';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "accounting_connection" ADD "preset" character varying(20) NOT NULL DEFAULT 'generic'`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "accounting_connection" DROP COLUMN "preset"`
    );
  }
}
