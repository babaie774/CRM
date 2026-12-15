import assert from 'node:assert/strict';
import { test } from 'node:test';

import { parseXlsx, XlsxReadError } from './xlsx';

const deflate = async (bytes: Uint8Array): Promise<Uint8Array> =>
  new Uint8Array(
    await new Response(
      new Blob([bytes as BlobPart])
        .stream()
        .pipeThrough(new CompressionStream('deflate-raw'))
    ).arrayBuffer()
  );

/** A minimal zip writer (no CRC check in the reader), deflating each file. */
const zip = async (files: Record<string, string>): Promise<ArrayBuffer> => {
  const encoder = new TextEncoder();
  const locals: Uint8Array[] = [];
  const centrals: Uint8Array[] = [];
  let offset = 0;
  for (const [name, text] of Object.entries(files)) {
    const nameBytes = encoder.encode(name);
    const data = await deflate(encoder.encode(text));
    const local = new Uint8Array(30 + nameBytes.length + data.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(8, 8, true);
    lv.setUint32(18, data.length, true);
    lv.setUint16(26, nameBytes.length, true);
    local.set(nameBytes, 30);
    local.set(data, 30 + nameBytes.length);
    const central = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(central.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(10, 8, true);
    cv.setUint32(20, data.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint32(42, offset, true);
    central.set(nameBytes, 46);
    locals.push(local);
    centrals.push(central);
    offset += local.length;
  }
  const centralSize = centrals.reduce((sum, part) => sum + part.length, 0);
  const end = new Uint8Array(22);
  const ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, centrals.length, true);
  ev.setUint16(10, centrals.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  const all = new Uint8Array(offset + centralSize + end.length);
  let at = 0;
  for (const part of [...locals, ...centrals, end]) {
    all.set(part, at);
    at += part.length;
  }
  return all.buffer;
};

test('reads shared, inline, number and date cells of the first sheet', async () => {
  const file = await zip({
    'xl/workbook.xml':
      '<workbook><sheets><sheet name="A" sheetId="1" r:id="rId7"/></sheets></workbook>',
    'xl/_rels/workbook.xml.rels':
      '<Relationships><Relationship Id="rId7" Target="worksheets/data.xml"/></Relationships>',
    'xl/sharedStrings.xml':
      '<sst><si><t>نام</t></si><si><r><t>موبا</t></r><r><t>یل</t></r></si><si><t>A &amp; B</t></si></sst>',
    'xl/styles.xml':
      '<styleSheet><numFmts><numFmt numFmtId="170" formatCode="yyyy/mm/dd"/></numFmts><cellXfs><xf numFmtId="0"/><xf numFmtId="170"/></cellXfs></styleSheet>',
    'xl/worksheets/data.xml':
      '<worksheet><sheetData>' +
      '<row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c><c r="D1" t="inlineStr"><is><t>تاریخ</t></is></c></row>' +
      '<row r="2"/>' +
      '<row r="3"><c r="A3" t="s"><v>2</v></c><c r="B3"><v>9121234567</v></c><c r="D3" s="1"><v>45292</v></c></row>' +
      '</sheetData></worksheet>',
  });
  assert.deepEqual(await parseXlsx(file), [
    ['نام', 'موبایل', '', 'تاریخ'],
    ['A & B', '9121234567', '', '2024-01-01'],
  ]);
});

test('a file that is not a zip fails clearly', async () => {
  await assert.rejects(
    parseXlsx(new TextEncoder().encode('a,b').buffer as ArrayBuffer),
    XlsxReadError
  );
});
