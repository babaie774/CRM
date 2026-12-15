'use client';

import type { ReactNode } from 'react';

import { Panel } from '@/shared/components/base/Panel';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';

import { INSIGHTS_TEXT as TEXT } from '../constants/sales-insights-text';

interface QueryPanelProps<T> {
  title: string;
  query: { data: T | undefined; isPending: boolean; isError: boolean };
  isEmpty: (data: T) => boolean;
  actions?: ReactNode;
  children: (data: T) => ReactNode;
}

/** A report panel that shows loading, error and empty states for its query. */
export function QueryPanel<T>(props: QueryPanelProps<T>) {
  const { data, isPending, isError } = props.query;
  const body = () => {
    if (isPending) return <LoadingRows />;
    if (isError || data === undefined)
      return <ErrorNote text={TEXT.LOAD_ERROR} />;
    if (props.isEmpty(data)) return <EmptyState text={TEXT.EMPTY} />;
    return props.children(data);
  };
  return (
    <Panel title={props.title}>
      {props.actions ? <div className="mb-3">{props.actions}</div> : null}
      {body()}
    </Panel>
  );
}
