'use client';

import { useState } from 'react';

import { useCommitmentsQuery, useEducationBoardQuery } from '@/api';
import { useSession } from '@/shared/hooks/auth/useSession';

const MONTH_LENGTH = 7;
const thisMonth = () => new Date().toISOString().slice(0, MONTH_LENGTH);

export function useEducationBoard() {
  const session = useSession();
  const board = useEducationBoardQuery();
  const [range, setRange] = useState({ from: thisMonth(), to: thisMonth() });
  const commitments = useCommitmentsQuery(range);
  const rows = board.data ?? [];
  return {
    isManager: session.isManager,
    rows,
    isLoading: board.isPending,
    hasError: board.isError,
    counts: {
      active: rows.length,
      critical: rows.filter(row => row.healthLevel === 'critical').length,
      atRisk: rows.filter(row => row.healthLevel === 'at_risk').length,
    },
    range,
    setRange: (part: 'from' | 'to', value: string) =>
      setRange(current => ({ ...current, [part]: value })),
    commitments: commitments.data ?? [],
    commitmentsLoading: commitments.isPending,
  };
}
