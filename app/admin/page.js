// Admin panel: users and game settings. Admins only.
import ConfigManager from "@/components/ConfigManager";
import UserManager from "@/components/UserManager";
import { requirePageRole } from "@/lib/auth";

export const metadata = { title: "Admin" };

export default async function AdminPage() {
  const user = await requirePageRole("admin");
  return (
    <section aria-labelledby="admin-title" className="flex flex-col gap-6">
      <h1 id="admin-title" className="sticker self-start text-4xl">Admin panel</h1>
      <UserManager selfId={user.id} />
      <ConfigManager />
    </section>
  );
}
