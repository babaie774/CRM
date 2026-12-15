import { FormFieldType } from '../enum';

/** One field of a service's clinical form (23.01, 28.12). */
export interface FormField {
  key: string;
  label: string;
  type: FormFieldType;
  options?: string[];
}

export type FormData = Record<string, string | number | boolean>;
