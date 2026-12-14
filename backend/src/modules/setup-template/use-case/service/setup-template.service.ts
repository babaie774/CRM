import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  IndustryKey,
  SetupInstallContext,
  SetupSampleRef,
} from '@modules/base/setup/domain/interface';
import { SetupRegistryService } from '@modules/base/setup/use-case/service';

import { Inject, Injectable, Logger } from '@nestjs/common';

import { SETUP_TEMPLATE_MESSAGES as M } from '../../domain/constant';
import { SetupInstall } from '../../domain/entity';
import { SETUP_STORE_PORT, SetupStorePort } from '../../domain/interface';
import {
  SampleRemovalResponseDto,
  SetupIndustryResponseDto,
  SetupInstallResponseDto,
} from '../dto';

/**
 * Ready-made setups per business (11.13): every module adds its part
 * (fields, templates, pipeline, form, services, courses, classes, call
 * list, sample data). A failed part is reported; the rest stay.
 */
@Injectable()
export class SetupTemplateService {
  private readonly logger = new Logger(SetupTemplateService.name);

  constructor(
    @Inject(SETUP_STORE_PORT) private readonly store: SetupStorePort,
    private readonly registry: SetupRegistryService,
    private readonly context: RequestContextService
  ) {}

  async industries(): Promise<SetupIndustryResponseDto[]> {
    const installs = await this.installs().findAll({});
    const allowed = this.registry.allowed(this.context.getActor().packages);
    return Object.values(IndustryKey).map(industry => {
      const install = installs.find(row => row.industry === industry);
      return {
        industry,
        parts: allowed
          .filter(contributor => contributor.industries.includes(industry))
          .map(contributor => contributor.kind),
        install: install ? SetupInstallResponseDto.fromEntity(install) : null,
      };
    });
  }

  async install(
    industry: IndustryKey,
    shouldAddSamples: boolean
  ): Promise<SetupInstallResponseDto> {
    if (await this.installs().findOne({ industry })) {
      throw AppException.conflict(M.ALREADY_INSTALLED);
    }
    const context: SetupInstallContext = {
      industry,
      withSamples: shouldAddSamples,
      sampleContactIds: [],
    };
    const counts: Record<string, number> = {};
    const samples: SetupSampleRef[] = [];
    const failed: string[] = [];
    for (const contributor of this.registry.allowed(
      this.context.getActor().packages
    )) {
      try {
        const part = await contributor.install(context);
        Object.assign(counts, part.counts);
        samples.push(...part.samples);
      } catch (error) {
        this.logger.warn(
          `setup ${industry} part ${contributor.kind}: ${(error as Error).message}`
        );
        failed.push(contributor.kind);
      }
    }
    const row = await this.installs().create({
      industry,
      withSamples: shouldAddSamples,
      counts,
      failed,
      samples,
      samplesRemovedAt: null,
      installedBy: this.context.getUserId(),
    });
    return SetupInstallResponseDto.fromEntity(row);
  }

  /** Every sample of every setup goes in one click; real data stays. */
  async removeSamples(): Promise<SampleRemovalResponseDto> {
    const installs = (await this.installs().findAll({})).filter(
      row => !row.samplesRemovedAt && row.samples.length
    );
    if (!installs.length) throw AppException.badRequest(M.NO_SAMPLES);
    let removed = 0;
    // Children (deals, classes) before the contacts they hang on.
    const contributors = [
      ...this.registry.allowed(this.context.getActor().packages),
    ].reverse();
    for (const install of installs) {
      for (const contributor of contributors) {
        const ids = install.samples
          .filter(sample => sample.kind === contributor.kind)
          .map(sample => sample.id);
        if (ids.length) removed += await contributor.removeSamples(ids);
      }
      install.samplesRemovedAt = new Date();
      await this.installs().save(install);
    }
    return { removed };
  }

  /** Contacts still marked as samples, so the checklist does not count them. */
  async liveSampleContactIds(): Promise<string[]> {
    const installs = await this.installs().findAll({});
    return installs
      .filter(row => !row.samplesRemovedAt)
      .flatMap(row => row.samples)
      .filter(sample => sample.kind === 'contacts')
      .map(sample => sample.id);
  }

  async hasInstall(): Promise<boolean> {
    return (await this.installs().count({})) > 0;
  }

  private installs() {
    return this.store.of(SetupInstall);
  }
}
