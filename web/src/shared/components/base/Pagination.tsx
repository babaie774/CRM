import { formatNumber } from '@/shared/utils/format';

import { Button } from './Button';
import { COMMON_TEXT } from '@/shared/constants/common-text';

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
      aria-label={COMMON_TEXT.PAGES}
      className="mt-3 flex items-center justify-between gap-2 text-sm"
    >
      <Button
        variant="secondary"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        {COMMON_TEXT.PREVIOUS_PAGE}
      </Button>
      <span className="text-muted">
        {COMMON_TEXT.PAGE_OF(formatNumber(page), formatNumber(pageCount))}
      </span>
      <Button
        variant="secondary"
        disabled={page >= pageCount}
        onClick={() => onChange(page + 1)}
      >
        {COMMON_TEXT.NEXT_PAGE}
      </Button>
    </nav>
  );
}
