const JSON_INDENT = 2;

/** A left-to-right code sample. */
export function CodeBlock({ value }: { value: unknown }) {
  const text =
    typeof value === 'string'
      ? value
      : JSON.stringify(value, null, JSON_INDENT);
  return (
    <pre
      dir="ltr"
      className="overflow-x-auto rounded-md border border-line bg-page p-3 text-start text-xs leading-5"
    >
      <code>{text}</code>
    </pre>
  );
}
