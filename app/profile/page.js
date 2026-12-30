// Your profile: edit details and manage your own scores.
import Link from "next/link";
import { ObjectId } from "mongodb";
import ProfileForm from "@/components/ProfileForm";
import ScoreHistory from "@/components/ScoreHistory";
import { requirePageRole } from "@/lib/auth";
import { getDb } from "@/lib/db";

export const metadata = { title: "Profile" };

export default async function ProfilePage() {
  const user = await requirePageRole("user");
  const db = await getDb();
  const docs = await db.collection("scores")
    .find({ userId: new ObjectId(user.id) }).sort({ createdAt: -1 }).limit(50).toArray();
  const scores = docs.map((s) => ({
    id: String(s._id), score: s.score, flagged: s.flagged, date: s.createdAt.toLocaleDateString("en-GB"),
  }));

  return (
    <section aria-labelledby="profile-title" className="flex flex-col gap-6">
      <h1 id="profile-title" className="sticker self-start text-4xl">Profile</h1>
      <Link href={`/players/${user.id}`} className="self-start font-bold underline">View my public profile</Link>
      <ProfileForm user={user} />
      <ScoreHistory scores={scores} />
    </section>
  );
}
