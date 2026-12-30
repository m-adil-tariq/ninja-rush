import Button from "@/components/Button";
import EmptyState from "@/components/EmptyState";

export default function NotFound() {
  return (
    <EmptyState emoji="🌫️" title="404: this page vanished" text="The ninja looked everywhere. The page you wanted is not here.">
      <Button href="/">Back to home</Button>
    </EmptyState>
  );
}
