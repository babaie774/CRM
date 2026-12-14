import { IndustryKey } from '@modules/base/setup/domain/interface';

/** The vendor panel installs a ready-made setup for a new customer (29.04). */
export interface SetupInstallPort {
  /** Runs for the request's tenant; the caller sets the tenant and its packages. */
  install(industry: IndustryKey, shouldAddSamples: boolean): Promise<void>;
}
export const SETUP_INSTALL_PORT = Symbol('SETUP_INSTALL_PORT');
