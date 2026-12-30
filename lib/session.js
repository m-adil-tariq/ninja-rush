// "Who is logged in?" for server components (the layout and pages). Returns the user, or null for guests.
import { cookies } from "next/headers";
import { getCurrentUser } from "@/lib/auth";

export async function loadUser() {
  // Reading cookies tells Next.js the page depends on the request, so it is rendered per visit.
  // This must stay OUTSIDE the try/catch below, or the try/catch would swallow Next.js's signal.
  await cookies();
  try {
    return await getCurrentUser();
  } catch (error) {
    // If the database is down we show the guest view instead of crashing the whole site.
    console.error("Could not load the session:", error.message);
    return null;
  }
}
