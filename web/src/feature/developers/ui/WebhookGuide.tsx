import {
  DEVELOPERS_TEXT,
  HEADER_TEXT,
  SIGNATURE_CODE,
  WEBHOOK_ACTIONS,
  WEBHOOK_RECORD_TYPES,
  WEBHOOK_SAMPLE,
} from '../constants/developers-text';

import { CodeBlock } from './CodeBlock';

/** Webhook delivery, headers, signature check and events, with a sample (16.05, 16.15). */
export function WebhookGuide() {
  return (
    <section
      aria-labelledby="webhooks"
      className="grid grid-cols-[minmax(0,1fr)] gap-4"
    >
      <h2 id="webhooks" className="text-lg font-bold">
        {DEVELOPERS_TEXT.WEBHOOKS}
      </h2>
      <p className="text-sm leading-7">{DEVELOPERS_TEXT.WEBHOOKS_BODY}</p>
      <div>
        <h3 className="mb-1 font-bold">{DEVELOPERS_TEXT.WEBHOOK_HEADERS}</h3>
        <dl className="grid gap-1 text-sm sm:grid-cols-[max-content_1fr] sm:gap-x-4">
          {Object.entries(HEADER_TEXT).map(([name, text]) => (
            <div key={name} className="contents">
              <dt dir="ltr" className="text-start font-bold">
                {name}
              </dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div>
        <h3 className="mb-1 font-bold">{DEVELOPERS_TEXT.WEBHOOK_SIGNATURE}</h3>
        <p className="mb-2 text-sm leading-7">
          {DEVELOPERS_TEXT.WEBHOOK_SIGNATURE_BODY}
        </p>
        <CodeBlock value={SIGNATURE_CODE} />
      </div>
      <div>
        <h3 className="mb-1 font-bold">{DEVELOPERS_TEXT.WEBHOOK_EVENTS}</h3>
        <p className="mb-2 text-sm leading-7">
          {DEVELOPERS_TEXT.WEBHOOK_EVENTS_BODY}
        </p>
        <p className="text-sm">
          {DEVELOPERS_TEXT.RECORD_TYPES}:{' '}
          <span dir="ltr">{WEBHOOK_RECORD_TYPES.join(', ')}</span>
        </p>
        <p className="mb-2 text-sm">
          {DEVELOPERS_TEXT.ACTIONS}:{' '}
          <span dir="ltr">{WEBHOOK_ACTIONS.join(', ')}</span>
        </p>
        <h4 className="mb-1 text-sm font-bold">
          {DEVELOPERS_TEXT.WEBHOOK_SAMPLE}
        </h4>
        <CodeBlock value={WEBHOOK_SAMPLE} />
      </div>
    </section>
  );
}
