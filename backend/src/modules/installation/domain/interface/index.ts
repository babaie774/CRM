import { InstallationLicense, ModuleActivation } from '../entity';

export interface LicenseRepositoryPort {
  findLatestLicense(): Promise<InstallationLicense | null>;
  saveLicense(values: Partial<InstallationLicense>): Promise<void>;
  findActivations(licenseId: string): Promise<ModuleActivation[]>;
  saveActivation(values: Partial<ModuleActivation>): Promise<void>;
}

export const LICENSE_REPOSITORY_TOKEN = Symbol('LICENSE_REPOSITORY_TOKEN');
