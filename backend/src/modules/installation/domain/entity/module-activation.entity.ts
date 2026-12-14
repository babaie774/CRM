import { Column, CreateDateColumn, Entity, PrimaryColumn } from 'typeorm';

/** One bought module, unlocked by a signed activation file (23.12). Installation table. */
@Entity('module_activation')
export class ModuleActivation {
  /** The activation id the vendor wrote into the file. */
  @PrimaryColumn({ type: 'varchar', length: 64 })
  id!: string;

  @Column({ name: 'license_id', type: 'varchar', length: 64 })
  licenseId!: string;

  @Column({ name: 'package_key', type: 'varchar', length: 40 })
  packageKey!: string;

  @Column({ name: 'signed_file', type: 'text' })
  signedFile!: string;

  @Column({ name: 'uploaded_by', type: 'uuid', nullable: true })
  uploadedBy!: string | null;

  @CreateDateColumn({ name: 'uploaded_at', type: 'timestamptz' })
  uploadedAt!: Date;
}
