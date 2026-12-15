/** Verhoeff tables, one string of digits per row. */
const VERHOEFF_D = [
  '0123456789',
  '1234067895',
  '2340178956',
  '3401289567',
  '4012395678',
  '5987604321',
  '6598710432',
  '7659821043',
  '8765932104',
  '9876543210',
].map(row => [...row].map(Number));
const VERHOEFF_P = [
  '0123456789',
  '1576283094',
  '5803796142',
  '8916043527',
  '9453126780',
  '4286573901',
  '2793806415',
  '7046913258',
].map(row => [...row].map(Number));
const VERHOEFF_INV = [...'0432156789'].map(Number);
const P_ROWS = 8;
const DAY_MS = 86_400_000;
const DAYS_DECIMAL_WIDTH = 6;
const DAYS_HEX_WIDTH = 5;
const SERIAL_DECIMAL_WIDTH = 12;
const SERIAL_HEX_WIDTH = 10;
const HEX = 16;

/** The Verhoeff check digit of a string of decimal digits. */
export const verhoeffCheckDigit = (digits: string): number => {
  let check = 0;
  const reversed = [...digits].reverse();
  reversed.forEach((char, index) => {
    check = VERHOEFF_D[check][VERHOEFF_P[(index + 1) % P_ROWS][Number(char)]];
  });
  return VERHOEFF_INV[check];
};

/** Letters of the memory id become their character codes, digits stay. */
const memoryIdDigits = (memoryId: string): string =>
  [...memoryId]
    .map(char => (/\d/.test(char) ? char : String(char.charCodeAt(0))))
    .join('');

/**
 * The 22-character tax id of the tax system: memory id, days since
 * 1970 in hex, the serial in hex, and a Verhoeff check digit over the decimal
 * form of the same three parts (18.18).
 */
export const buildTaxId = (
  memoryId: string,
  issuedAt: Date,
  serial: number
): string => {
  const days = Math.floor(issuedAt.getTime() / DAY_MS);
  const decimal =
    memoryIdDigits(memoryId) +
    String(days).padStart(DAYS_DECIMAL_WIDTH, '0') +
    String(serial).padStart(SERIAL_DECIMAL_WIDTH, '0');
  return (
    memoryId +
    days.toString(HEX).padStart(DAYS_HEX_WIDTH, '0') +
    serial.toString(HEX).padStart(SERIAL_HEX_WIDTH, '0') +
    String(verhoeffCheckDigit(decimal))
  ).toUpperCase();
};
