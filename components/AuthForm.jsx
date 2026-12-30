"use client";
// Login / signup form. Validates in the browser first (rules in lib/validators.js), then sends
// the data to our own API route with fetch. `redirectTo` is where to go after success.
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Button from "./Button";
import Card from "./Card";
import { validateEmail, validatePassword, validateUsername } from "@/lib/validators";

const inputClass =
  "mt-1 w-full rounded-2xl border-2 border-white/70 bg-white/70 px-4 py-3 text-[#1b1040] placeholder:text-[#1b1040]/50";

export default function AuthForm({ mode, redirectTo = "/" }) {
  const isSignup = mode === "signup";
  const router = useRouter();
  const [errors, setErrors] = useState({}); // per-field messages from client validation
  const [serverError, setServerError] = useState(""); // message from the API
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const values = {
      email: String(form.get("email")).trim(),
      password: String(form.get("password")),
    };
    const found = { email: validateEmail(values.email) };
    // Only signup enforces the password rules; login just needs something typed.
    found.password = isSignup ? validatePassword(values.password) : values.password ? "" : "Enter your password.";
    if (isSignup) {
      values.username = String(form.get("username")).trim();
      found.username = validateUsername(values.username);
    }

    setErrors(found);
    setServerError("");
    if (Object.values(found).some(Boolean)) return;

    setLoading(true);
    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const result = await response.json();
      if (!result.ok) {
        setServerError(result.error);
        return;
      }
      router.push(redirectTo);
      router.refresh(); // reload server data so the navbar shows the logged-in user
    } catch {
      setServerError("Could not reach the server. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  const field = (name, label, type, autoComplete) => (
    <div>
      <label htmlFor={name} className="font-bold">{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        autoComplete={autoComplete}
        className={inputClass}
        aria-invalid={Boolean(errors[name])}
        aria-describedby={errors[name] ? `${name}-error` : undefined}
      />
      {errors[name] && (
        <p id={`${name}-error`} className="mt-1 text-sm font-bold text-[#c40b6b] dark:text-[#ff8ac4]">{errors[name]}</p>
      )}
    </div>
  );

  return (
    <Card className="mx-auto w-full max-w-md">
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {isSignup && field("username", "Username", "text", "username")}
        {field("email", "Email", "email", "email")}
        {field("password", "Password", "password", isSignup ? "new-password" : "current-password")}
        <Button type="submit" shine disabled={loading}>
          {loading ? "Please wait..." : isSignup ? "Create account" : "Log in"}
        </Button>
        <div aria-live="polite" className="min-h-6 text-center font-bold text-[#c40b6b] dark:text-[#ff8ac4]">
          {serverError}
        </div>
        <p className="text-center">
          {isSignup ? "Already a ninja? " : "New here? "}
          <Link href={isSignup ? "/login" : "/signup"} className="font-bold underline">
            {isSignup ? "Log in" : "Create an account"}
          </Link>
        </p>
      </form>
    </Card>
  );
}
