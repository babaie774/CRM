import { TEMPLATE_PLACEHOLDER_PATTERN } from '../constant';

/** Placeholder names a template uses, in order, without repeats. */
export const listPlaceholders = (text: string): string[] => [
  ...new Set(
    Array.from(text.matchAll(TEMPLATE_PLACEHOLDER_PATTERN), match => match[1])
  ),
];

export interface RenderResult {
  text: string;
  missing: string[];
}

/** Fills {{name}} placeholders; names without a value are reported, not guessed. */
export const renderTemplate = (
  text: string,
  variables: Record<string, string>
): RenderResult => {
  const missing = listPlaceholders(text).filter(
    name => variables[name] === undefined || variables[name] === ''
  );
  const rendered = text.replace(
    TEMPLATE_PLACEHOLDER_PATTERN,
    (whole, name: string) => variables[name] ?? whole
  );
  return { text: rendered, missing };
};
