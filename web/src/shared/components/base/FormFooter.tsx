import { Button } from './Button';

interface FormFooterProps {
  label: string;
  isSaving: boolean;
  error?: string;
}

/** The error line and the submit button at the end of a form. */
export function FormFooter({ label, isSaving, error }: FormFooterProps) {
  return (
    <>
      {error ? (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : null}
      <div className="flex justify-end">
        <Button type="submit" isBusy={isSaving}>
          {label}
        </Button>
      </div>
    </>
  );
}
