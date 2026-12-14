import { Button } from '@/shared/components/base/Button';
import { COMMON_TEXT } from '@/shared/constants/common-text';

/** A value shown once, with a way to dismiss it. */
export function SecretNote({
  text,
  value,
  onDone,
}: {
  text: string;
  value: string;
  onDone: () => void;
}) {
  return (
    <div
      role="status"
      className="mb-3 rounded-md border border-warn-soft bg-warn-soft p-3 text-sm"
    >
      <p className="font-bold">{text}</p>
      <code
        dir="ltr"
        className="mt-2 block break-all rounded bg-surface p-2 select-all"
      >
        {value}
      </code>
      <div className="mt-2 flex justify-end">
        <Button variant="secondary" onClick={onDone}>
          {COMMON_TEXT.COPIED}
        </Button>
      </div>
    </div>
  );
}
