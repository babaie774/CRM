import { DT_ITEMS_MARKER } from '../constant';
import { DocSectionType } from '../enum';

export interface ItemCells {
  description: string;
  quantity: string;
  unitPrice: string;
  discount: string;
  tax: string;
  total: string;
}

export type DocSection =
  | { type: DocSectionType.TEXT; text: string }
  | { type: DocSectionType.ITEMS; rows: ItemCells[] };

const FIELD = /\{\{\s*([a-z_]+(?:\.[a-z_]+)?)\s*\}\}/g;

/** Puts values in {{fields}}; an unknown field prints as nothing. */
export const fillText = (
  text: string,
  values: Record<string, string>
): string => text.replace(FIELD, (_, key: string) => values[key] ?? '');

/**
 * Splits a template into text blocks and the table of lines (a line that
 * holds only {{items}}), with fields filled (25.01).
 */
export const fillTemplate = (
  body: string,
  values: Record<string, string>,
  items: ItemCells[] | null
): DocSection[] => {
  const sections: DocSection[] = [];
  let buffer: string[] = [];
  const flush = (): void => {
    if (buffer.length) {
      sections.push({
        type: DocSectionType.TEXT,
        text: fillText(buffer.join('\n'), values),
      });
    }
    buffer = [];
  };
  for (const line of body.split('\n')) {
    if (line.trim() === DT_ITEMS_MARKER) {
      flush();
      if (items) sections.push({ type: DocSectionType.ITEMS, rows: items });
    } else {
      buffer.push(line);
    }
  }
  flush();
  return sections;
};
