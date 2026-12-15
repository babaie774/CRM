import { formatDateTime } from '@/shared/utils/format';

export interface ChatItem {
  id: string;
  isMine: boolean;
  author: string;
  body: string;
  /** Extra line under the message, such as the page it was sent from. */
  note?: string | null;
  createdAt: string;
}

/** A conversation as speech bubbles; mine on one side, theirs on the other. */
export function ChatMessages({ items }: { items: ChatItem[] }) {
  return (
    <ol className="flex flex-col gap-2">
      {items.map(item => (
        <li
          key={item.id}
          className={`flex max-w-[85%] flex-col rounded-lg px-3 py-2 text-sm ${
            item.isMine ? 'self-end bg-good-soft' : 'self-start bg-page'
          }`}
        >
          <span className="text-xs font-bold text-muted">{item.author}</span>
          <span className="whitespace-pre-wrap">{item.body}</span>
          {item.note ? (
            <span dir="ltr" className="text-start text-xs text-muted">
              {item.note}
            </span>
          ) : null}
          <span className="text-xs text-muted">
            {formatDateTime(item.createdAt)}
          </span>
        </li>
      ))}
    </ol>
  );
}
