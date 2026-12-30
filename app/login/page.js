import AuthForm from "@/components/AuthForm";
import { safeRedirectPath } from "@/lib/validators";

export const metadata = { title: "Log in" };

// searchParams holds the ?next=... value that proxy.js adds when it sends a guest here.
export default async function LoginPage({ searchParams }) {
  const { next } = await searchParams;
  return (
    <section aria-labelledby="login-title" className="flex flex-col items-center gap-6">
      <h1 id="login-title" className="sticker text-4xl">Log in</h1>
      <AuthForm mode="login" redirectTo={safeRedirectPath(next)} />
    </section>
  );
}
