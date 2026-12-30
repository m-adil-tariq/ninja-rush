// Worker dashboard: moderate scores and manage announcements. Workers and admins only.
import AnnouncementManager from "@/components/AnnouncementManager";
import ScoreModeration from "@/components/ScoreModeration";
import { requirePageRole } from "@/lib/auth";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  await requirePageRole("worker");
  return (
    <section aria-labelledby="dash-title" className="flex flex-col gap-6">
      <h1 id="dash-title" className="sticker self-start text-4xl">Dashboard</h1>
      <ScoreModeration />
      <AnnouncementManager />
    </section>
  );
}
