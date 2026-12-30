import AuthForm from "@/components/AuthForm";

export const metadata = { title: "Sign up" };

export default function SignupPage() {
  return (
    <section aria-labelledby="signup-title" className="flex flex-col items-center gap-6">
      <h1 id="signup-title" className="sticker text-4xl">Join the dojo</h1>
      <AuthForm mode="signup" />
    </section>
  );
}
