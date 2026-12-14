import { ValueTransformer } from 'typeorm';

/** numeric columns come back from PostgreSQL as strings. */
export const decimalTransformer: ValueTransformer = {
  to: (value: number | null | undefined) => value,
  from: (value: string | null) => (value === null ? null : Number(value)),
};
