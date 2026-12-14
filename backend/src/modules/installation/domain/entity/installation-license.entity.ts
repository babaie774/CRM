import { Column, CreateDateColumn, Entity, PrimaryColumn } from 'typeorm';

/**
 * The license of a customer's own server (23.13). Installation table, not
 * a tenant's: there is one server and one business. The newest row counts.
 */
@Entity('installation_license')
export class InstallationLicense {
  /** The license id the vendor wrote into the file. */
  @PrimaryColumn({ type: 'varchar', length: 64 })
  id!: string;

  /** The signed file exactly as uploaded, so it can be checked again. */
  @Column({ name: 'signed_file', type: 'text' })
  signedFile!: string;

  @Column({ name: 'uploaded_by', type: 'uuid', nullable: true })
  uploadedBy!: string | null;

  @CreateDateColumn({ name: 'uploaded_at', type: 'timestamptz' })
  uploadedAt!: Date;
}
