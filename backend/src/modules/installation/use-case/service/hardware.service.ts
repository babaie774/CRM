import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';

import { ENVIRONMENT_CONFIG_KEY } from '@modules/base/core/domain/constant';
import {
  Environment,
  InstallationEnvironment,
} from '@modules/base/core/domain/interface';

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { FINGERPRINT_SALT, SignedFileKind } from '../../domain/constant';
import { readSignedFile, UsbKeyPayload } from '../util/signed-file.util';

const FINGERPRINT_LENGTH = 32;

/** What ties a license to one server: its machine id, or a signed key file on a USB drive (23.13). */
@Injectable()
export class HardwareService {
  private readonly installation: InstallationEnvironment;

  constructor(config: ConfigService) {
    this.installation = config.getOrThrow<Environment>(
      ENVIRONMENT_CONFIG_KEY
    ).installation;
  }

  /** Null when the machine id can't be read (no mount); a machine-bound license then fails. */
  async fingerprint(): Promise<string | null> {
    try {
      const machineId = (
        await readFile(this.installation.machineIdFile, 'utf8')
      ).trim();
      if (!machineId) return null;
      return createHash('sha256')
        .update(`${FINGERPRINT_SALT}:${machineId}`)
        .digest('hex')
        .slice(0, FINGERPRINT_LENGTH);
    } catch {
      return null;
    }
  }

  /** The key id of the plugged-in USB key, or null when it is missing or not signed by the vendor. */
  async usbKeyId(): Promise<string | null> {
    if (!this.installation.usbKeyFile) return null;
    try {
      const text = await readFile(this.installation.usbKeyFile, 'utf8');
      const result = readSignedFile<UsbKeyPayload>(
        text,
        SignedFileKind.USB_KEY,
        this.installation.licensePublicKey
      );
      return result.ok ? result.payload.keyId : null;
    } catch {
      return null;
    }
  }
}
