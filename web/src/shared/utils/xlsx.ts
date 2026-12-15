/**
 * A small reader for the first sheet of an .xlsx file, so the panel can take
 * Excel files without a library: zip entries are inflated with the browser's
 * DecompressionStream, and the sheet XML is read cell by cell. Date cells
 * come out as yyyy-mm-dd.
 */

const EOCD_SIGNATURE = 0x06054b50;
const CENTRAL_SIGNATURE = 0x02014b50;
const EOCD_MIN_SIZE = 22;
const EOCD_SEARCH_LIMIT = 65_557;
const CENTRAL_HEADER_SIZE = 46;
const LOCAL_HEADER_SIZE = 30;
const METHOD_STORED = 0;
const METHOD_DEFLATE = 8;
const EXCEL_EPOCH_MS = Date.UTC(1899, 11, 30);
const DAY_MS = 86_400_000;
const LETTER_BASE = 26;
const CHAR_A = 64;
const BUILT_IN_DATE_FORMATS = new Set([
  14, 15, 16, 17, 18, 19, 20, 21, 22, 45, 46, 47,
]);
const ISO_DATE_LENGTH = 10;

interface ZipEntry {
  method: number;
  compressedSize: number;
  localOffset: number;
}

export class XlsxReadError extends Error {}

const readEntries = (view: DataView): Map<string, ZipEntry> => {
  const start = Math.max(0, view.byteLength - EOCD_SEARCH_LIMIT);
  let eocd = -1;
  for (let at = view.byteLength - EOCD_MIN_SIZE; at >= start; at -= 1) {
    if (view.getUint32(at, true) === EOCD_SIGNATURE) {
      eocd = at;
      break;
    }
  }
  if (eocd < 0) throw new XlsxReadError('not a zip file');
  const count = view.getUint16(eocd + 10, true);
  let at = view.getUint32(eocd + 16, true);
  const entries = new Map<string, ZipEntry>();
  const decoder = new TextDecoder();
  for (let index = 0; index < count; index += 1) {
    if (view.getUint32(at, true) !== CENTRAL_SIGNATURE) break;
    const nameLength = view.getUint16(at + 28, true);
    const extraLength = view.getUint16(at + 30, true);
    const commentLength = view.getUint16(at + 32, true);
    const name = decoder.decode(
      new Uint8Array(view.buffer, view.byteOffset + at + CENTRAL_HEADER_SIZE, nameLength)
    );
    entries.set(name, {
      method: view.getUint16(at + 10, true),
      compressedSize: view.getUint32(at + 20, true),
      localOffset: view.getUint32(at + 42, true),
    });
    at += CENTRAL_HEADER_SIZE + nameLength + extraLength + commentLength;
  }
  return entries;
};

const inflate = async (data: Uint8Array): Promise<Uint8Array> => {
  const stream = new Blob([data as BlobPart])
    .stream()
    .pipeThrough(new DecompressionStream('deflate-raw'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
};

const readText = async (
  view: DataView,
  entries: Map<string, ZipEntry>,
  name: string
): Promise<string | null> => {
  const entry = entries.get(name);
  if (!entry) return null;
  const at = entry.localOffset;
  const dataStart =
    at +
    LOCAL_HEADER_SIZE +
    view.getUint16(at + 26, true) +
    view.getUint16(at + 28, true);
  const raw = new Uint8Array(
    view.buffer,
    view.byteOffset + dataStart,
    entry.compressedSize
  );
  if (entry.method === METHOD_STORED) return new TextDecoder().decode(raw);
  if (entry.method !== METHOD_DEFLATE) {
    throw new XlsxReadError('unsupported compression');
  }
  return new TextDecoder().decode(await inflate(raw));
};

const decodeXml = (text: string): string =>
  text
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) =>
      String.fromCodePoint(Number.parseInt(hex, 16))
    )
    .replace(/&#(\d+);/g, (_, dec: string) =>
      String.fromCodePoint(Number(dec))
    )
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');

const allText = (xml: string): string =>
  [...xml.matchAll(/<t\b[^>]*>([^<]*)<\/t>/g)]
    .map(match => decodeXml(match[1] ?? ''))
    .join('');

const readSharedStrings = (xml: string | null): string[] =>
  xml
    ? [...xml.matchAll(/<si>([\s\S]*?)<\/si>/g)].map(match =>
        allText(match[1] ?? '')
      )
    : [];

/** Style index -> is a date format, from styles.xml. */
const readDateStyles = (xml: string | null): boolean[] => {
  if (!xml) return [];
  const custom = new Map<number, string>();
  for (const match of xml.matchAll(/<numFmt\b([^>]*)>/g)) {
    const attributes = match[1] ?? '';
    const id = /numFmtId="(\d+)"/.exec(attributes)?.[1];
    const code = /formatCode="([^"]*)"/.exec(attributes)?.[1];
    if (id && code !== undefined) custom.set(Number(id), decodeXml(code));
  }
  const xfs = /<cellXfs\b[^>]*>([\s\S]*?)<\/cellXfs>/.exec(xml)?.[1] ?? '';
  return [...xfs.matchAll(/<xf\b([^>]*)\/?>/g)].map(match => {
    const id = Number(/numFmtId="(\d+)"/.exec(match[1] ?? '')?.[1] ?? 0);
    if (BUILT_IN_DATE_FORMATS.has(id)) return true;
    const code = custom.get(id)?.replace(/"[^"]*"|\[[^\]]*\]/g, '') ?? '';
    return /[dy]/i.test(code);
  });
};

const columnIndex = (ref: string): number => {
  const letters = /^[A-Z]+/.exec(ref)?.[0] ?? 'A';
  let index = 0;
  for (const letter of letters) {
    index = index * LETTER_BASE + (letter.charCodeAt(0) - CHAR_A);
  }
  return index - 1;
};

const serialToDate = (serial: number): string =>
  new Date(EXCEL_EPOCH_MS + Math.round(serial * DAY_MS))
    .toISOString()
    .slice(0, ISO_DATE_LENGTH);

const firstSheetPath = (
  workbook: string | null,
  rels: string | null
): string => {
  const relId = workbook
    ? /<sheet\b[^>]*r:id="([^"]+)"/.exec(workbook)?.[1]
    : undefined;
  if (relId && rels) {
    const target = [...rels.matchAll(/<Relationship\b([^>]*)>/g)]
      .map(match => match[1] ?? '')
      .filter(attributes => /\bId="([^"]+)"/.exec(attributes)?.[1] === relId)
      .map(attributes => /\bTarget="([^"]+)"/.exec(attributes)?.[1])[0];
    if (target) {
      return target.startsWith('/') ? target.slice(1) : `xl/${target}`;
    }
  }
  return 'xl/worksheets/sheet1.xml';
};

interface CellContext {
  shared: string[];
  dateStyles: boolean[];
}

const readCellValue = (
  attributes: string,
  body: string,
  context: CellContext
): string => {
  const type = /\bt="([^"]+)"/.exec(attributes)?.[1];
  if (type === 'inlineStr') return allText(body);
  const value = decodeXml(/<v>([\s\S]*?)<\/v>/.exec(body)?.[1] ?? '');
  if (type === 's') return context.shared[Number(value)] ?? '';
  if (type === 'b') return value === '1' ? 'TRUE' : 'FALSE';
  if (type === 'str' || type === 'e' || value === '') return value;
  const style = Number(/\bs="(\d+)"/.exec(attributes)?.[1] ?? -1);
  const number = Number(value);
  if (context.dateStyles[style] && Number.isFinite(number)) {
    return serialToDate(number);
  }
  return value;
};

const readRows = (sheet: string, context: CellContext): string[][] => {
  const rows: string[][] = [];
  for (const rowMatch of sheet.matchAll(
    /<row\b[^>]*?(?:\/>|>([\s\S]*?)<\/row>)/g
  )) {
    const cells: string[] = [];
    let next = 0;
    for (const cellMatch of (rowMatch[1] ?? '').matchAll(
      /<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g
    )) {
      const attributes = cellMatch[1] ?? '';
      const ref = /\br="([A-Z]+\d+)"/.exec(attributes)?.[1];
      const index = ref ? columnIndex(ref) : next;
      while (cells.length < index) cells.push('');
      cells[index] = readCellValue(attributes, cellMatch[2] ?? '', context);
      next = index + 1;
    }
    rows.push(cells);
  }
  return rows.filter(cells => cells.some(value => value.trim()));
};

/** The rows of the first sheet, as text. Throws XlsxReadError on a bad file. */
export const parseXlsx = async (data: ArrayBuffer): Promise<string[][]> => {
  const view = new DataView(data);
  const entries = readEntries(view);
  const read = (name: string) => readText(view, entries, name);
  const sheetPath = firstSheetPath(
    await read('xl/workbook.xml'),
    await read('xl/_rels/workbook.xml.rels')
  );
  const sheet = await read(sheetPath);
  if (!sheet) throw new XlsxReadError('no sheet');
  return readRows(sheet, {
    shared: readSharedStrings(await read('xl/sharedStrings.xml')),
    dateStyles: readDateStyles(await read('xl/styles.xml')),
  });
};
