import { RoleType } from '@modules/base/auth/domain/enum';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  USER_DIRECTORY_PORT,
  UserDirectoryPort,
} from '@modules/identity/use-case/port';
import {
  TENANT_ADMIN_PORT,
  TENANT_LOOKUP_PORT,
  TenantAdminPort,
  TenantLookupPort,
  TenantSummary,
} from '@modules/tenant/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  ARCHIVE_FORMAT,
  ARCHIVE_VERSION,
  FILE_KEY_COLUMN,
  FILE_TABLE,
  INSERT_BATCH_ROWS,
  ORG_TRANSFER_MESSAGES as M,
  READ_BATCH_ROWS,
} from '../../domain/constant';
import {
  DataRow,
  ORG_DATA_REPOSITORY_TOKEN,
  OrgDataRepositoryPort,
} from '../../domain/interface';
import {
  ApplyImportInput,
  ExportInput,
  ExportResult,
  ImportPreview,
} from '../dto';
import {
  ArchiveUnreadableError,
  readArchive,
  writeArchive,
} from '../util/org-archive.util';

import { OrgTransferFilesService } from './org-transfer-files.service';

interface ArchiveHeader {
  format: string;
  version: number;
  exportedAt: string;
  tenant: { id: string; name: string; slug: string };
  tables: Record<string, number>;
  files: number;
}

type ArchiveLine =
  { h: ArchiveHeader } | { t: string; r: DataRow } | { f: string; d: string };

const parseLine = (line: string): ArchiveLine =>
  JSON.parse(line) as ArchiveLine;

const isActiveUser = (row: DataRow): boolean =>
  row.is_active === true && (row.deleted_at ?? null) === null;

/**
 * The whole business in one encrypted file, and back (16.08, 16.14): for a
 * backup, or to move between the cloud and a customer's own server. Both
 * ways ask the owner's password again; an import also asks for the short
 * name and shows what will be replaced first.
 */
interface ImportSource {
  file: string;
  passphrase: string;
  tenantId: string;
  tables: string[];
  /** Filled with the stored file keys the archive writes. */
  newKeys: Set<string>;
}

@Injectable()
export class OrgTransferService {
  constructor(
    @Inject(ORG_DATA_REPOSITORY_TOKEN)
    private readonly data: OrgDataRepositoryPort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort,
    @Inject(TENANT_ADMIN_PORT) private readonly tenants: TenantAdminPort,
    @Inject(TENANT_LOOKUP_PORT) private readonly access: TenantLookupPort,
    private readonly files: OrgTransferFilesService,
    private readonly context: RequestContextService
  ) {}

  async export(input: ExportInput): Promise<ExportResult> {
    await this.checkPassword(input.password);
    const tenant = await this.currentTenant();
    const tables = await this.data.findTenantTables();
    const counts: Record<string, number> = {};
    for (const table of tables) {
      counts[table] = await this.data.countRows(table, tenant.id);
    }
    const fileKeys = await this.data.findFileKeys(tenant.id);
    await this.files.prepareFolder(tenant.id);
    const id = this.files.newId();
    const file = this.files.transferPath(tenant.id, id) ?? '';
    const header: ArchiveHeader = {
      format: ARCHIVE_FORMAT,
      version: ARCHIVE_VERSION,
      exportedAt: new Date().toISOString(),
      tenant: { id: tenant.id, name: tenant.name, slug: tenant.slug },
      tables: counts,
      files: fileKeys.length,
    };
    const size = await writeArchive(
      file,
      input.passphrase,
      this.exportLines(header, tables, fileKeys)
    );
    return {
      id,
      fileName: `crm-${tenant.slug}-${header.exportedAt.slice(0, 10)}.crmx`,
      size,
      rows: Object.values(counts).reduce((sum, count) => sum + count, 0),
      files: fileKeys.length,
    };
  }

  async exportFile(id: string): Promise<string> {
    const file = this.files.transferPath(this.context.getTenantId(), id);
    if (!file || !(await this.files.exists(file))) {
      throw AppException.notFound(M.EXPORT_NOT_FOUND);
    }
    return file;
  }

  /** Where the controller writes an uploaded import file. */
  async newImportPath(): Promise<{ id: string; file: string }> {
    const tenantId = this.context.getTenantId();
    await this.files.prepareFolder(tenantId);
    const id = this.files.newId();
    return { id, file: this.files.transferPath(tenantId, id) ?? '' };
  }

  async preview(id: string, passphrase: string): Promise<ImportPreview> {
    const file = await this.importFile(id);
    const tenant = await this.currentTenant();
    const incoming = new Map<string, number>();
    let header: ArchiveHeader | null = null;
    let files = 0;
    let activeUsers = 0;
    for await (const line of this.read(file, passphrase)) {
      const item = parseLine(line);
      if ('h' in item) header = item.h;
      else if ('t' in item) {
        incoming.set(item.t, (incoming.get(item.t) ?? 0) + 1);
        if (item.t === 'app_user' && isActiveUser(item.r)) activeUsers += 1;
      } else files += 1;
    }
    const source = this.checkHeader(header);
    const known = await this.data.findTenantTables();
    const names = Array.from(new Set([...known, ...incoming.keys()])).sort();
    const tables = [];
    for (const table of names) {
      const isKnown = known.includes(table);
      tables.push({
        table,
        incoming: incoming.get(table) ?? 0,
        current: isKnown ? await this.data.countRows(table, tenant.id) : 0,
        isIgnored: !isKnown,
      });
    }
    const maxUsers =
      (await this.access.findAccessById(tenant.id))?.maxUsers ?? 0;
    return {
      sourceName: source.tenant.name,
      sourceSlug: source.tenant.slug,
      exportedAt: source.exportedAt,
      targetSlug: tenant.slug,
      tables: tables.filter(row => row.incoming > 0 || row.current > 0),
      files,
      activeUsers,
      maxUsers,
      canApply: activeUsers <= maxUsers,
    };
  }

  async apply(id: string, input: ApplyImportInput): Promise<void> {
    await this.checkPassword(input.password);
    const tenant = await this.currentTenant();
    if (input.confirmSlug.trim() !== tenant.slug) {
      throw AppException.badRequest(M.CONFIRM_MISMATCH);
    }
    // A full read first: nothing is removed unless the whole file is intact.
    const preview = await this.preview(id, input.passphrase);
    if (!preview.canApply) throw AppException.conflict(M.TOO_MANY_USERS);
    const file = await this.importFile(id);
    const oldKeys = await this.data.findFileKeys(tenant.id);
    const newKeys = new Set<string>();
    const tables = await this.data.findTenantTables();
    await this.data.replaceAll(
      tenant.id,
      tables,
      this.importBatches({
        file,
        passphrase: input.passphrase,
        tenantId: tenant.id,
        tables,
        newKeys,
      })
    );
    for (const key of oldKeys) {
      if (!newKeys.has(key)) await this.files.removeStored(key);
    }
    await this.files.remove(file);
  }

  private async *exportLines(
    header: ArchiveHeader,
    tables: string[],
    fileKeys: string[]
  ): AsyncGenerator<string> {
    yield JSON.stringify({ h: header });
    for (const table of tables) {
      let afterId: string | null = null;
      for (;;) {
        const rows = await this.data.readRows(
          table,
          header.tenant.id,
          afterId,
          READ_BATCH_ROWS
        );
        for (const row of rows) yield JSON.stringify({ t: table, r: row });
        const last = rows[rows.length - 1];
        if (rows.length < READ_BATCH_ROWS || !last || last.id === undefined) {
          break;
        }
        afterId = String(last.id);
      }
    }
    for (const key of fileKeys) {
      const content = await this.files.readStored(key);
      if (content)
        yield JSON.stringify({ f: key, d: content.toString('base64') });
    }
  }

  private async *importBatches({
    file,
    passphrase,
    tenantId,
    tables,
    newKeys,
  }: ImportSource): AsyncGenerator<{ table: string; rows: DataRow[] }> {
    const known = new Set(tables);
    let sourceId = '';
    let table = '';
    let rows: DataRow[] = [];
    const rekey = (key: string): string =>
      key.startsWith(`${sourceId}/`)
        ? `${tenantId}/${key.slice(sourceId.length + 1)}`
        : key;
    for await (const line of this.read(file, passphrase)) {
      const item = parseLine(line);
      if ('h' in item) {
        sourceId = item.h.tenant.id;
        continue;
      }
      if ('f' in item) {
        const key = rekey(item.f);
        newKeys.add(key);
        await this.files.writeStored(key, Buffer.from(item.d, 'base64'));
        continue;
      }
      if (!known.has(item.t)) continue;
      if (item.t !== table || rows.length >= INSERT_BATCH_ROWS) {
        if (rows.length) yield { table, rows };
        table = item.t;
        rows = [];
      }
      const row: DataRow = { ...item.r, tenant_id: tenantId };
      if (table === FILE_TABLE && typeof row[FILE_KEY_COLUMN] === 'string') {
        row[FILE_KEY_COLUMN] = rekey(row[FILE_KEY_COLUMN]);
      }
      rows.push(row);
    }
    if (rows.length) yield { table, rows };
  }

  private async *read(
    file: string,
    passphrase: string
  ): AsyncGenerator<string> {
    try {
      yield* readArchive(file, passphrase);
    } catch (error) {
      if (
        error instanceof ArchiveUnreadableError ||
        error instanceof SyntaxError
      ) {
        throw AppException.badRequest(M.UNREADABLE);
      }
      throw error;
    }
  }

  private checkHeader(header: ArchiveHeader | null): ArchiveHeader {
    if (!header || header.format !== ARCHIVE_FORMAT) {
      throw AppException.badRequest(M.NOT_AN_EXPORT);
    }
    if (header.version > ARCHIVE_VERSION) {
      throw AppException.badRequest(M.NEWER_FORMAT);
    }
    return header;
  }

  private async importFile(id: string): Promise<string> {
    const file = this.files.transferPath(this.context.getTenantId(), id);
    if (!file || !(await this.files.exists(file))) {
      throw AppException.notFound(M.IMPORT_NOT_FOUND);
    }
    return file;
  }

  private async checkPassword(password: string): Promise<void> {
    const actor = this.context.getActor();
    if (
      actor.role !== RoleType.OWNER ||
      !(await this.users.checkPassword(actor.userId, password))
    ) {
      throw AppException.badRequest(M.WRONG_PASSWORD);
    }
  }

  private async currentTenant(): Promise<TenantSummary> {
    const tenant = await this.tenants.findSummary(this.context.getTenantId());
    if (!tenant) throw AppException.notFound();
    return tenant;
  }
}
