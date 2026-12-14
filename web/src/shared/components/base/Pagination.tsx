import { formatNumber } from '@/shared/utils/format';

import { Button } from './Button';

interface PaginationProps {
  page: number;
  limit: number;
  total: number;
  onChange: (page: number) => void;
}

export function Pagination({ page, limit, total, onChange }: PaginationProps) {
  const pageCount = Math.max(1, Math.ceil(total / Math.max(limit, 1)));
  if (pageCount <= 1) return null;
  return (
    <nav
      aria-label="صفحه‌ها"
      className="mt-3 flex items-center justify-between gap-2 text-sm"
    >
      <Button
        variant="secondary"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        صفحه قبل
      </Button>
      <span className="text-muted">
        صفحه {formatNumber(page)} از {formatNumber(pageCount)}
      </span>
      <Button
        variant="secondary"
        disabled={page >= pageCount}
        onClick={() => onChange(page + 1)}
      >
        صفحه بعد
      </Button>
    </nav>
  );
}
