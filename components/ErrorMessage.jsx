// Friendly themed error with an optional Retry button. aria-live announces it to screen readers.
import { TriangleAlert } from "lucide-react";
import Button from "./Button";

export default function ErrorMessage({ message = "Something went wrong.", onRetry }) {
  return (
    <div role="alert" aria-live="assertive" className="glass flex flex-col items-center gap-4 p-8 text-center">
      <TriangleAlert className="h-10 w-10 text-tangerine" aria-hidden="true" />
      <p className="text-lg font-bold">{message}</p>
      {onRetry && (
        <Button variant="purple" onClick={onRetry}>
          Retry
        </Button>
      )}
    </div>
  );
}
