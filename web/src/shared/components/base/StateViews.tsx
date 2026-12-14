import { COMMON_TEXT } from '@/shared/constants/common-text';

export function LoadingRows() {
  return (
    <p role="status" className="py-6 text-center text-sm text-muted">
      {COMMON_TEXT.LOADING}
    </p>
  );
}

export function EmptyState({ text }: { text: string }) {
  return <p className="py-6 text-center text-sm text-muted">{text}</p>;
}

export function ErrorNote({ text }: { text: string }) {
  return (
    <p role="alert" className="py-4 text-center text-sm text-danger">
      {text}
    </p>
  );
}
