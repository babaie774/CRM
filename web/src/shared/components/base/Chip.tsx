export type ChipTone = 'neutral' | 'good' | 'warn' | 'bad' | 'info';

const TONE_CLASSES: Record<ChipTone, string> = {
  neutral: 'bg-page text-muted border-line',
  good: 'bg-good-soft text-good border-good-soft',
  warn: 'bg-warn-soft text-warn border-warn-soft',
  bad: 'bg-danger-soft text-danger border-danger-soft',
  info: 'bg-info-soft text-info border-info-soft',
};

/** Status chip: the text carries the meaning, the colour only helps. */
export function Chip({
  label,
  tone = 'neutral',
}: {
  label: string;
  tone?: ChipTone;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-bold whitespace-nowrap ${TONE_CLASSES[tone]}`}
    >
      {label}
    </span>
  );
}
