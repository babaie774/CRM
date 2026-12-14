import { PackageKey } from '@modules/base/auth/domain/enum';

/** The businesses a ready-made setup exists for (11.13). */
export enum IndustryKey {
  CLINIC = 'clinic',
  SCHOOL = 'school',
  CALL_CENTER = 'call_center',
}

export const ALL_INDUSTRIES: readonly IndustryKey[] =
  Object.values(IndustryKey);

/** A sample record a setup made, so it can be removed with one click. */
export interface SetupSampleRef {
  kind: string;
  id: string;
}

/**
 * Shared between the contributors of one install, in order: e.g. the
 * contact contributor leaves its sample contacts for the deal contributor.
 */
export interface SetupInstallContext {
  industry: IndustryKey;
  withSamples: boolean;
  sampleContactIds: string[];
}

export interface SetupContribution {
  /** What was added, by item name (fields, templates, stages…). */
  counts: Record<string, number>;
  samples: SetupSampleRef[];
}

/**
 * A module's part of a ready-made setup. install runs for the request's
 * tenant; it adds nothing that already exists with the same name.
 */
export interface SetupContributor {
  readonly kind: string;
  readonly packageKey: PackageKey;
  /** Lower runs first. */
  readonly order: number;
  /** The businesses this part adds anything for. */
  readonly industries: readonly IndustryKey[];
  install(context: SetupInstallContext): Promise<SetupContribution>;
  /** Removes this module's sample records; returns how many went. */
  removeSamples(ids: string[]): Promise<number>;
}
