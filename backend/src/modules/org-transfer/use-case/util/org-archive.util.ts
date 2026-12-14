import {
  createCipheriv,
  createDecipheriv,
  randomBytes,
  scrypt,
} from 'node:crypto';
import { createReadStream, createWriteStream } from 'node:fs';
import { open, stat } from 'node:fs/promises';
import { createInterface } from 'node:readline';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { createGunzip, createGzip } from 'node:zlib';

/**
 * The encrypted transfer file (16.08, 16.14): a 4-byte mark, the scrypt salt
 * and the AES-256-GCM nonce, then gzip'd JSON lines, then the 16-byte tag
 * that proves nothing was changed and the pass phrase is right.
 */
const MAGIC = Buffer.from('CRX1');
const SALT_BYTES = 16;
const IV_BYTES = 12;
const TAG_BYTES = 16;
const KEY_BYTES = 32;
const HEADER_BYTES = MAGIC.length + SALT_BYTES + IV_BYTES;
const CIPHER = 'aes-256-gcm';

export class ArchiveUnreadableError extends Error {
  constructor() {
    super('The archive is damaged or the pass phrase is wrong');
    this.name = 'ArchiveUnreadableError';
  }
}

const deriveKey = (passphrase: string, salt: Buffer): Promise<Buffer> =>
  new Promise((resolve, reject) => {
    scrypt(passphrase, salt, KEY_BYTES, (error, key) =>
      error ? reject(error) : resolve(key)
    );
  });

/** Writes the lines to an encrypted file; returns its size in bytes. */
export async function writeArchive(
  path: string,
  passphrase: string,
  lines: AsyncIterable<string>
): Promise<number> {
  const salt = randomBytes(SALT_BYTES);
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv(CIPHER, await deriveKey(passphrase, salt), iv);
  const out = createWriteStream(path, { flags: 'wx' });
  out.write(Buffer.concat([MAGIC, salt, iv]));
  async function* withNewlines() {
    for await (const line of lines) yield `${line}\n`;
  }
  await pipeline(Readable.from(withNewlines()), createGzip(), cipher, out, {
    end: false,
  });
  out.write(cipher.getAuthTag());
  await new Promise<void>((resolve, reject) => {
    out.end(() => resolve());
    out.on('error', reject);
  });
  return (await stat(path)).size;
}

async function readHeaderAndTag(
  path: string
): Promise<{ salt: Buffer; iv: Buffer; tag: Buffer; size: number }> {
  const { size } = await stat(path);
  if (size < HEADER_BYTES + TAG_BYTES) throw new ArchiveUnreadableError();
  const handle = await open(path, 'r');
  try {
    const head = Buffer.alloc(HEADER_BYTES);
    const tag = Buffer.alloc(TAG_BYTES);
    await handle.read(head, 0, HEADER_BYTES, 0);
    await handle.read(tag, 0, TAG_BYTES, size - TAG_BYTES);
    if (!head.subarray(0, MAGIC.length).equals(MAGIC)) {
      throw new ArchiveUnreadableError();
    }
    return {
      salt: head.subarray(MAGIC.length, MAGIC.length + SALT_BYTES),
      iv: head.subarray(MAGIC.length + SALT_BYTES),
      tag,
      size,
    };
  } finally {
    await handle.close();
  }
}

/**
 * The lines of an encrypted file, in order. A wrong pass phrase or a changed
 * byte throws ArchiveUnreadableError, at the latest after the last line, so
 * read the whole file once before acting on it.
 */
export async function* readArchive(
  path: string,
  passphrase: string
): AsyncGenerator<string> {
  const { salt, iv, tag, size } = await readHeaderAndTag(path);
  const decipher = createDecipheriv(
    CIPHER,
    await deriveKey(passphrase, salt),
    iv
  );
  decipher.setAuthTag(tag);
  const body = createReadStream(path, {
    start: HEADER_BYTES,
    end: size - TAG_BYTES - 1,
  });
  const gunzip = createGunzip();
  const failure: { error: unknown } = { error: null };
  const done = pipeline(body, decipher, gunzip).catch((error: unknown) => {
    failure.error = error;
    gunzip.destroy();
  });
  try {
    for await (const line of createInterface({ input: gunzip })) {
      if (line) yield line;
    }
  } catch {
    throw new ArchiveUnreadableError();
  }
  await done;
  if (failure.error) throw new ArchiveUnreadableError();
}
