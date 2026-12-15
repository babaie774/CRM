'use client';

import { useSyncExternalStore } from 'react';

import {
  API_BASE_PATH,
  DEVELOPERS_TEXT,
  ERROR_STATUS,
  ERROR_TEXT,
  SAMPLE_KEY,
  SAMPLE_RESPONSE,
} from '../constants/developers-text';

import { CodeBlock } from './CodeBlock';

function Topic({ title, body }: { title: string; body: string }) {
  return (
    <div>
      <h3 className="mb-1 font-bold">{title}</h3>
      <p className="text-sm leading-7">{body}</p>
    </div>
  );
}

/** Authentication, keys, limits, versions, pages and errors (16.15). */
/** The page origin never changes while it is open. */
const noChange = () => () => undefined;

export function GuideSection() {
  const origin = useSyncExternalStore(
    noChange,
    () => window.location.origin,
    () => ''
  );
  const base = `${origin}${API_BASE_PATH}`;
  return (
    <section
      aria-labelledby="guide"
      className="grid grid-cols-[minmax(0,1fr)] gap-4"
    >
      <h2 id="guide" className="text-lg font-bold">
        {DEVELOPERS_TEXT.GUIDE}
      </h2>
      <div>
        <h3 className="mb-1 font-bold">{DEVELOPERS_TEXT.BASE_URL}</h3>
        <CodeBlock value={base} />
      </div>
      <Topic title={DEVELOPERS_TEXT.AUTH} body={DEVELOPERS_TEXT.AUTH_BODY} />
      <CodeBlock
        value={`curl -H "x-api-key: ${SAMPLE_KEY}" "${base}/contacts?limit=5"`}
      />
      <Topic
        title={DEVELOPERS_TEXT.TEST_KEYS}
        body={DEVELOPERS_TEXT.TEST_KEYS_BODY}
      />
      <Topic
        title={DEVELOPERS_TEXT.LIMITS}
        body={DEVELOPERS_TEXT.LIMITS_BODY}
      />
      <Topic
        title={DEVELOPERS_TEXT.VERSIONS}
        body={DEVELOPERS_TEXT.VERSIONS_BODY}
      />
      <Topic title={DEVELOPERS_TEXT.PAGES} body={DEVELOPERS_TEXT.PAGES_BODY} />
      <Topic
        title={DEVELOPERS_TEXT.RESPONSES}
        body={DEVELOPERS_TEXT.RESPONSES_BODY}
      />
      <CodeBlock value={SAMPLE_RESPONSE} />
      <div>
        <h3 className="mb-2 font-bold">{DEVELOPERS_TEXT.ERRORS}</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-start">
                <th scope="col" className="p-2 text-start">
                  {DEVELOPERS_TEXT.HTTP_STATUS}
                </th>
                <th scope="col" className="p-2 text-start">
                  {DEVELOPERS_TEXT.ERROR_CODE}
                </th>
                <th scope="col" className="p-2 text-start">
                  {DEVELOPERS_TEXT.MEANING}
                </th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(ERROR_STATUS).map(([code, status]) => (
                <tr key={code} className="border-b border-line">
                  <td className="p-2" dir="ltr">
                    {status}
                  </td>
                  <td className="p-2" dir="ltr">
                    {code}
                  </td>
                  <td className="p-2">
                    {ERROR_TEXT[code as keyof typeof ERROR_TEXT]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
