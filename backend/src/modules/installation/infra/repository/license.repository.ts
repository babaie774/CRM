import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { InstallationLicense, ModuleActivation } from '../../domain/entity';
import { LicenseRepositoryPort } from '../../domain/interface';

@Injectable()
export class LicenseRepository implements LicenseRepositoryPort {
  constructor(
    @InjectRepository(InstallationLicense)
    private readonly licenses: Repository<InstallationLicense>,
    @InjectRepository(ModuleActivation)
    private readonly activations: Repository<ModuleActivation>
  ) {}

  findLatestLicense(): Promise<InstallationLicense | null> {
    return this.licenses.findOne({
      where: {},
      order: { uploadedAt: 'DESC' },
    });
  }

  async saveLicense(values: Partial<InstallationLicense>): Promise<void> {
    await this.licenses.save(this.licenses.create(values));
  }

  findActivations(licenseId: string): Promise<ModuleActivation[]> {
    return this.activations.find({
      where: { licenseId },
      order: { uploadedAt: 'ASC' },
    });
  }

  async saveActivation(values: Partial<ModuleActivation>): Promise<void> {
    await this.activations.save(this.activations.create(values));
  }
}
