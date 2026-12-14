interface StatCardProps {
  label: string;
  value: string;
  note?: string;
  isAlert?: boolean;
}

/** One number with what it is and what it is compared with, in words. */
export function StatCard({
  label,
  value,
  note,
  isAlert = false,
}: StatCardProps) {
  return (
    <div className="rounded-lg border border-line bg-surface p-4">
      <p className="text-sm whitespace-nowrap text-muted">{label}</p>
      <p
        className={`mt-1 text-xl font-bold ${isAlert ? 'text-danger' : 'text-ink'}`}
      >
        {value}
      </p>
      {note ? <p className="mt-1 text-xs text-muted">{note}</p> : null}
    </div>
  );
}
