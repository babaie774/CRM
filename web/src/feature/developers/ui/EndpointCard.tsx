import { DEVELOPERS_TEXT, SAMPLE_RESPONSE } from '../constants/developers-text';
import type { Endpoint } from '../utils/openapi';

import { CodeBlock } from './CodeBlock';
import { TryItForm } from './TryItForm';

const METHOD_CLASSES: Record<string, string> = {
  GET: 'bg-info-soft text-info',
  POST: 'bg-good-soft text-good',
  PUT: 'bg-warn-soft text-warn',
  PATCH: 'bg-warn-soft text-warn',
  DELETE: 'bg-danger-soft text-danger',
};

/** One endpoint: description, parameters, examples, answers and try it. */
export function EndpointCard({
  endpoint,
  apiKey,
}: {
  endpoint: Endpoint;
  apiKey: string;
}) {
  return (
    <details className="rounded-md border border-line bg-surface">
      <summary className="flex min-h-11 cursor-pointer flex-wrap items-center gap-2 p-2">
        <span
          className={`rounded px-2 py-0.5 text-xs font-bold ${METHOD_CLASSES[endpoint.method] ?? ''}`}
        >
          {endpoint.method}
        </span>
        <code dir="ltr" className="min-w-0 text-sm break-all">
          {endpoint.path}
        </code>
        <span className="text-sm text-muted">{endpoint.summary}</span>
      </summary>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-3 border-t border-line p-3">
        {endpoint.description ? (
          <p dir="ltr" className="text-start text-sm leading-6">
            {endpoint.description}
          </p>
        ) : null}
        {endpoint.parameters.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <caption className="mb-1 text-start font-bold">
                {DEVELOPERS_TEXT.PARAMETERS}
              </caption>
              <thead>
                <tr className="border-b border-line">
                  <th scope="col" className="p-1 text-start">
                    {DEVELOPERS_TEXT.NAME}
                  </th>
                  <th scope="col" className="p-1 text-start">
                    {DEVELOPERS_TEXT.WHERE}
                  </th>
                  <th scope="col" className="p-1 text-start">
                    {DEVELOPERS_TEXT.REQUIRED}
                  </th>
                </tr>
              </thead>
              <tbody>
                {endpoint.parameters.map(parameter => (
                  <tr
                    key={`${parameter.in}-${parameter.name}`}
                    className="border-b border-line"
                  >
                    <td className="p-1" dir="ltr">
                      {parameter.name}
                    </td>
                    <td className="p-1" dir="ltr">
                      {parameter.in}
                    </td>
                    <td className="p-1">
                      {parameter.required
                        ? DEVELOPERS_TEXT.REQUIRED
                        : DEVELOPERS_TEXT.OPTIONAL}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
        {endpoint.bodyExample !== undefined ? (
          <div>
            <h4 className="mb-1 text-sm font-bold">
              {DEVELOPERS_TEXT.REQUEST_EXAMPLE}
            </h4>
            <CodeBlock value={endpoint.bodyExample} />
          </div>
        ) : null}
        <div>
          <h4 className="mb-1 text-sm font-bold">
            {DEVELOPERS_TEXT.RESPONSE_CODES}
          </h4>
          <ul className="text-sm">
            {endpoint.responses.map(response => (
              <li key={response.code}>
                <span dir="ltr" className="font-bold">
                  {response.code}
                </span>{' '}
                <span dir="ltr">{response.description}</span>
              </li>
            ))}
          </ul>
          <h4 className="mt-2 mb-1 text-sm font-bold">
            {DEVELOPERS_TEXT.RESPONSE_EXAMPLE}
          </h4>
          <CodeBlock value={SAMPLE_RESPONSE} />
        </div>
        <TryItForm endpoint={endpoint} apiKey={apiKey} />
      </div>
    </details>
  );
}
