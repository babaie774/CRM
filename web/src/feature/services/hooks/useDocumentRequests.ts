'use client';

import {
  useCreateDocumentRequestMutation,
  useDocumentRequestQuery,
  useDocumentRequestsQuery,
  useReviewDocumentItemMutation,
} from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';
import { useStaffRecordThread } from '@/shared/hooks/useRecordThread';
import { useUrlState } from '@/shared/hooks/useUrlState';

import { DOC_STATUS_LABELS } from '../constants/services-text';
import type { DocumentRequestStatus } from './types';

const isStatus = (value: string): value is DocumentRequestStatus =>
  value in DOC_STATUS_LABELS;

export function useDocumentRequestsPage() {
  const url = useUrlState();
  const statusParam = url.get('status');
  const status = isStatus(statusParam) ? statusParam : undefined;
  const page = Number(url.get('page', '1')) || 1;
  const list = useDocumentRequestsQuery({ status, page });
  const create = useCreateDocumentRequestMutation();
  return {
    status: status ?? '',
    page,
    result: list.data,
    isLoading: list.isPending,
    hasError: list.isError,
    create: mutationState(create),
    setStatus: (value: string) =>
      url.set({ status: value || undefined, page: undefined }),
    setPage: (value: number) => url.set({ page: value }),
  };
}

export function useDocumentRequest(id: string) {
  const query = useDocumentRequestQuery(id);
  const review = useReviewDocumentItemMutation();
  const thread = useStaffRecordThread({
    relatedType: 'document_request',
    relatedId: id,
  });
  return {
    request: query.data,
    isLoading: query.isPending,
    hasError: query.isError,
    review: mutationState(review),
    thread,
  };
}
