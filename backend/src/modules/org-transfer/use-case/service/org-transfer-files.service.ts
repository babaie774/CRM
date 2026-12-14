import { randomUUID } from 'node:crypto';
import { createReadStream } from 'node:fs';
import {
  mkdir,
  readdir,
  readFile,
  rm,
  stat,
  unlink,
  writeFile,
} from 'node:fs/promises';
import path from 'node:path';
import { Readable } from 'node:stream';

import { ENVIRONMENT_CONFIG_KEY } from '@modules/base/core/domain/constant';
import { Environment } from '@modules/base/core/domain/interface';

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import {
  EXPORT_FILE_EXTENSION,
  EXPORT_KEEP_MS,
  TRANSFER_FOLDER,
} from '../../domain/constant';

const ID_PATTERN = /^[0-9a-f-]{36}$/;

/**
 * Where transfer files and the business's uploaded files sit on the API's
 * disk (UPLOAD_DIR). Transfer files are per business and short-lived.
 */
@Injectable()
export class OrgTransferFilesService {
  private readonly root: string;

  constructor(config: ConfigService) {
    this.root = path.resolve(
      config.getOrThrow<Environment>(ENVIRONMENT_CONFIG_KEY).storage.uploadDir
    );
  }

  newId(): string {
    return randomUUID();
  }

  /** The transfer file of one business; null for an id that is not ours. */
  transferPath(tenantId: string, id: string): string | null {
    if (!ID_PATTERN.test(id) || !ID_PATTERN.test(tenantId)) return null;
    return path.join(
      this.root,
      TRANSFER_FOLDER,
      tenantId,
      `${id}${EXPORT_FILE_EXTENSION}`
    );
  }

  async prepareFolder(tenantId: string): Promise<void> {
    const folder = path.join(this.root, TRANSFER_FOLDER, tenantId);
    await mkdir(folder, { recursive: true });
    const now = Date.now();
    for (const name of await readdir(folder)) {
      const file = path.join(folder, name);
      if (now - (await stat(file)).mtimeMs > EXPORT_KEEP_MS) await rm(file);
    }
  }

  async exists(file: string): Promise<boolean> {
    try {
      return (await stat(file)).isFile();
    } catch {
      return false;
    }
  }

  stream(file: string): Readable {
    return createReadStream(file);
  }

  async remove(file: string): Promise<void> {
    await rm(file, { force: true });
  }

  /** An uploaded file's bytes, or null when it is gone from the disk. */
  async readStored(key: string): Promise<Buffer | null> {
    try {
      return await readFile(this.storedPath(key));
    } catch {
      return null;
    }
  }

  async writeStored(key: string, content: Buffer): Promise<void> {
    const target = this.storedPath(key);
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, content);
  }

  async removeStored(key: string): Promise<void> {
    try {
      await unlink(this.storedPath(key));
    } catch {
      // Already gone.
    }
  }

  private storedPath(key: string): string {
    const target = path.resolve(this.root, key);
    if (!target.startsWith(`${this.root}${path.sep}`)) {
      throw new Error('Storage key escapes the upload folder');
    }
    return target;
  }
}
