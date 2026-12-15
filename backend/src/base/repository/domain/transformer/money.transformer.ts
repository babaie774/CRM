import { ValueTransformer } from 'typeorm';

/**
 * Money is stored as bigint rials. PostgreSQL returns bigint as a string;
 * amounts stay far below Number.MAX_SAFE_INTEGER (9e15 rials).
 */
export const moneyTransformer: ValueTransformer = {
  to: (value: number | null | undefined) => value,
  from: (value: string | null) => (value === null ? null : Number(value)),
};
