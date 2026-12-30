"use client";
// Catches unexpected errors in any page below the layout. Next.js passes `reset` to try again.
import ErrorMessage from "@/components/ErrorMessage";

export default function Error({ reset }) {
  return <ErrorMessage message="Something broke on our side. Try again in a moment." onRetry={reset} />;
}
