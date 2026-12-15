import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import {
  ArchiveUnreadableError,
  readArchive,
  writeArchive,
} from './org-archive.util';

async function* lines(count: number) {
  for (let index = 0; index < count; index += 1) {
    yield JSON.stringify({
      t: 'contact',
      r: { id: index, name: `نام ${index}` },
    });
  }
}

const collect = async (source: AsyncIterable<string>) => {
  const out: string[] = [];
  for await (const line of source) out.push(line);
  return out;
};

describe('org archive', () => {
  let dir: string;
  beforeEach(async () => {
    dir = await mkdtemp(path.join(tmpdir(), 'crx-'));
  });
  afterEach(() => rm(dir, { recursive: true, force: true }));

  it('reads back what it wrote', async () => {
    const file = path.join(dir, 'a.crmx');
    await writeArchive(file, 'pass-phrase-1', lines(2000));
    const read = await collect(readArchive(file, 'pass-phrase-1'));
    expect(read).toHaveLength(2000);
    expect(JSON.parse(read[1999] ?? '')).toEqual({
      t: 'contact',
      r: { id: 1999, name: 'نام 1999' },
    });
  });

  it('refuses a wrong pass phrase', async () => {
    const file = path.join(dir, 'b.crmx');
    await writeArchive(file, 'pass-phrase-1', lines(10));
    await expect(collect(readArchive(file, 'other-phrase'))).rejects.toThrow(
      ArchiveUnreadableError
    );
  });

  it('refuses a changed byte', async () => {
    const file = path.join(dir, 'c.crmx');
    await writeArchive(file, 'pass-phrase-1', lines(500));
    const bytes = await readFile(file);
    bytes[60] = (bytes[60] ?? 0) ^ 0xff;
    await writeFile(file, bytes);
    await expect(collect(readArchive(file, 'pass-phrase-1'))).rejects.toThrow(
      ArchiveUnreadableError
    );
  });

  it('refuses a file that is not an archive', async () => {
    const file = path.join(dir, 'd.crmx');
    await writeFile(file, 'hello world, this is not an archive at all');
    await expect(collect(readArchive(file, 'x'))).rejects.toThrow(
      ArchiveUnreadableError
    );
  });
});
