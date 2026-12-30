// Friendly "403" page. proxy.js and requirePageRole() send people here when their role is too low.
import Button from "@/components/Button";
import EmptyState from "@/components/EmptyState";

export const metadata = { title: "No access" };

export default function ForbiddenPage() {
  return (
    <EmptyState emoji="⛔" title="403: dojo members only" text="Your role doesn't have access to this page.">
      <Button href="/">Back to home</Button>
    </EmptyState>
  );
}
