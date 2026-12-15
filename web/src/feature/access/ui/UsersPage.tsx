'use client';

import { TextField } from '@/shared/components/base/Field';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Pagination } from '@/shared/components/base/Pagination';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';

import { USERS_TEXT } from '../constants/access-text';
import { useUsers } from '../hooks/useUsers';

import { NewUserForm, TeamsPanel } from './UserForms';
import { UserRow } from './UserRow';

const HEAD_CLASS = 'px-4 py-2 text-start whitespace-nowrap';

export function UsersPage() {
  const state = useUsers();
  const users = state.result?.items ?? [];
  const leaders = users.map(user => ({ value: user.id, label: user.fullName }));
  const rowError =
    state.update.error ?? state.assign.error ?? state.resetPassword.error;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={USERS_TEXT.TITLE} />
      <div className="max-w-sm">
        <TextField
          label={USERS_TEXT.SEARCH}
          type="search"
          value={state.search}
          onChange={event => state.setSearch(event.target.value)}
        />
      </div>
      {rowError ? <ErrorNote text={rowError} /> : null}
      <section
        aria-label={USERS_TEXT.TITLE}
        className="rounded-lg border border-line bg-surface"
      >
        {state.isLoading ? <LoadingRows /> : null}
        {state.hasError ? <ErrorNote text={USERS_TEXT.LOAD_ERROR} /> : null}
        {!state.isLoading && !state.hasError && users.length === 0 ? (
          <EmptyState text={USERS_TEXT.EMPTY} />
        ) : null}
        {users.length > 0 ? (
          <div className="relative overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-line text-muted">
                <tr>
                  <th scope="col" className={HEAD_CLASS}>
                    {USERS_TEXT.NAME}
                  </th>
                  <th scope="col" className={HEAD_CLASS}>
                    {USERS_TEXT.ROLE}
                  </th>
                  <th scope="col" className={HEAD_CLASS}>
                    {USERS_TEXT.CUSTOM_ROLE}
                  </th>
                  <th scope="col" className={HEAD_CLASS}>
                    {USERS_TEXT.TEAM}
                  </th>
                  <th scope="col" className={HEAD_CLASS}>
                    {USERS_TEXT.LAST_LOGIN}
                  </th>
                  <th scope="col" className={HEAD_CLASS}>
                    {USERS_TEXT.STATUS}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {users.map(user => (
                  <UserRow key={user.id} user={user} state={state} />
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
        {state.result && state.result.total > state.result.limit ? (
          <Pagination
            page={state.page}
            limit={state.result.limit}
            total={state.result.total}
            onChange={state.setPage}
          />
        ) : null}
      </section>
      <div className="grid gap-4 lg:grid-cols-2">
        <NewUserForm state={state} />
        <TeamsPanel state={state} leaders={leaders} />
      </div>
    </div>
  );
}
