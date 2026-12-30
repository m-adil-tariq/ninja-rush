// Loading indicator. role="status" lets screen readers announce it politely.
import { Loader2 } from "lucide-react";

export default function Spinner({ label = "Loading..." }) {
  return (
    <div role="status" aria-live="polite" className="flex items-center justify-center gap-3 p-8">
      <Loader2 className="h-8 w-8 animate-spin text-purple" aria-hidden="true" />
      <span className="font-bold">{label}</span>
    </div>
  );
}
