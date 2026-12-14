import { PackageKey } from '@modules/base/auth/domain/enum';
import { ENVIRONMENT_CONFIG_KEY } from '@modules/base/core/domain/constant';
import {
  Environment,
  InstallationEnvironment,
} from '@modules/base/core/domain/interface';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { TenantStatus } from '@modules/tenant/domain/enum';
import {
  TENANT_ADMIN_PORT,
  TenantAdminPort,
} from '@modules/tenant/use-case/port';

import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import {
  INSTALLATION_MESSAGES as M,
  LICENSE_STATUS_CACHE_MS,
  LicenseBinding,
  SignedFileKind,
} from '../../domain/constant';
import { InstallationLicense, ModuleActivation } from '../../domain/entity';
import {
  LICENSE_REPOSITORY_TOKEN,
  LicenseRepositoryPort,
} from '../../domain/interface';
import {
  isPastDate,
  LicensePayload,
  ModulePayload,
  readSignedFile,
  SignedFileFailure,
} from '../util/signed-file.util';

import { HardwareService } from './hardware.service';

export interface ActivationView {
  id: string;
  module: PackageKey;
  expiresAt: string | null;
  isExpired: boolean;
  uploadedAt: Date;
}

export interface LicenseView extends Omit<LicensePayload, 'binding'> {
  binding: LicenseBinding;
  uploadedAt: Date;
}

export interface LicenseStatus {
  mode: InstallationEnvironment['mode'];
  isValid: boolean;
  /** Why the license does not work, in the user's words; null when it does. */
  problem: string | null;
  serverFingerprint: string | null;
  license: LicenseView | null;
  activations: ActivationView[];
  /** What the business may use: core, the license's modules and valid activations. */
  modules: PackageKey[];
}

export interface Uploader {
  tenantId: string;
  userId: string | null;
}

const FAILURE_MESSAGES: Record<SignedFileFailure, string> = {
  unreadable: M.FILE_INVALID,
  signature: M.SIGNATURE_INVALID,
  kind: M.WRONG_KIND,
};

/**
 * The license of a customer's own server (23.08, 23.12–23.14): checks the
 * vendor's signature, the server it is tied to and the end date, and gives
 * the business the modules and limits the license allows.
 */
@Injectable()
export class LicenseService {
  private readonly installation: InstallationEnvironment;
  private cached: { at: number; status: LicenseStatus } | null = null;

  constructor(
    @Inject(LICENSE_REPOSITORY_TOKEN)
    private readonly store: LicenseRepositoryPort,
    @Inject(TENANT_ADMIN_PORT) private readonly tenants: TenantAdminPort,
    private readonly hardware: HardwareService,
    config: ConfigService
  ) {
    this.installation = config.getOrThrow<Environment>(
      ENVIRONMENT_CONFIG_KEY
    ).installation;
  }

  get mode(): InstallationEnvironment['mode'] {
    return this.installation.mode;
  }

  /** For the guard: read again at most once a minute. */
  async isUsable(): Promise<boolean> {
    const now = Date.now();
    if (!this.cached || now - this.cached.at > LICENSE_STATUS_CACHE_MS) {
      this.cached = { at: now, status: await this.status() };
    }
    return this.cached.status.isValid;
  }

  async status(): Promise<LicenseStatus> {
    const serverFingerprint = await this.hardware.fingerprint();
    const row = await this.store.findLatestLicense();
    const payload = row ? this.read<LicensePayload>(row.signedFile) : null;
    if (!row || !payload) {
      return {
        mode: this.mode,
        isValid: false,
        problem: M.NO_LICENSE,
        serverFingerprint,
        license: null,
        activations: [],
        modules: [PackageKey.CORE],
      };
    }
    const activations = await this.activationsOf(payload.licenseId);
    const problem = await this.problemOf(payload, serverFingerprint);
    return {
      mode: this.mode,
      isValid: problem === null,
      problem,
      serverFingerprint,
      license: toView(payload, row),
      activations,
      modules: modulesOf(payload, activations),
    };
  }

  async uploadLicense(text: string, by: Uploader): Promise<LicenseStatus> {
    const payload = this.readOrFail<LicensePayload>(
      text,
      SignedFileKind.LICENSE
    );
    const problem = await this.problemOf(
      payload,
      await this.hardware.fingerprint()
    );
    if (problem) throw AppException.badRequest(problem);
    await this.store.saveLicense({
      id: payload.licenseId,
      signedFile: text.trim(),
      uploadedBy: by.userId,
    });
    return this.applyTo(by.tenantId);
  }

  async activateModule(text: string, by: Uploader): Promise<LicenseStatus> {
    const payload = this.readOrFail<ModulePayload>(text, SignedFileKind.MODULE);
    const current = await this.status();
    if (!current.license) throw AppException.badRequest(M.NO_LICENSE);
    if (payload.licenseId !== current.license.licenseId) {
      throw AppException.badRequest(M.MODULE_OTHER_LICENSE);
    }
    if (isPastDate(payload.expiresAt)) {
      throw AppException.badRequest(M.MODULE_EXPIRED);
    }
    await this.store.saveActivation({
      id: payload.activationId,
      licenseId: payload.licenseId,
      packageKey: payload.module,
      signedFile: text.trim(),
      uploadedBy: by.userId,
    });
    return this.applyTo(by.tenantId);
  }

  /** Writes the license's modules and limits onto the business. */
  async applyTo(tenantId: string): Promise<LicenseStatus> {
    this.cached = null;
    const status = await this.status();
    if (status.license) {
      await this.tenants.applyLimits(tenantId, {
        packages: status.modules,
        maxUsers: status.license.maxUsers,
        maxStorageMb: status.license.maxStorageMb,
        maxSmsPerMonth: status.license.maxSmsPerMonth,
      });
      // The guard enforces the end date; sign-in stays open so the owner can upload a new license.
      await this.tenants.setAccess(tenantId, TenantStatus.ACTIVE, null);
    }
    return status;
  }

  private async problemOf(
    payload: LicensePayload,
    fingerprint: string | null
  ): Promise<string | null> {
    if (isPastDate(payload.expiresAt)) return M.LICENSE_EXPIRED;
    if (payload.binding.type === LicenseBinding.MACHINE) {
      return payload.binding.fingerprint === fingerprint
        ? null
        : M.HARDWARE_MISMATCH;
    }
    return payload.binding.keyId === (await this.hardware.usbKeyId())
      ? null
      : M.USB_KEY_MISSING;
  }

  private async activationsOf(licenseId: string): Promise<ActivationView[]> {
    const rows = await this.store.findActivations(licenseId);
    return rows.flatMap((row: ModuleActivation) => {
      const payload = this.read<ModulePayload>(
        row.signedFile,
        SignedFileKind.MODULE
      );
      if (!payload || payload.licenseId !== licenseId) return [];
      return [
        {
          id: row.id,
          module: payload.module,
          expiresAt: payload.expiresAt,
          isExpired: isPastDate(payload.expiresAt),
          uploadedAt: row.uploadedAt,
        },
      ];
    });
  }

  private read<T>(text: string, kind = SignedFileKind.LICENSE): T | null {
    const result = readSignedFile<T>(
      text,
      kind,
      this.installation.licensePublicKey
    );
    return result.ok ? result.payload : null;
  }

  private readOrFail<T>(text: string, kind: SignedFileKind): T {
    const result = readSignedFile<T>(
      text,
      kind,
      this.installation.licensePublicKey
    );
    if (!result.ok)
      throw AppException.badRequest(FAILURE_MESSAGES[result.reason]);
    return result.payload;
  }
}

function toView(
  payload: LicensePayload,
  row: InstallationLicense
): LicenseView {
  return {
    ...payload,
    binding: payload.binding.type,
    uploadedAt: row.uploadedAt,
  };
}

function modulesOf(
  payload: LicensePayload,
  activations: ActivationView[]
): PackageKey[] {
  const unlocked = activations
    .filter(item => !item.isExpired)
    .map(item => item.module);
  return Array.from(
    new Set([PackageKey.CORE, ...payload.modules, ...unlocked])
  );
}
