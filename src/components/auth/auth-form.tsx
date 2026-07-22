"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

/*
  Email/password + magic-link auth (spec §8). Degrades gracefully: if Supabase is
  not configured the form explains that and stays out of the way.
*/

type Mode = "login" | "register";

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") ?? "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<
    { kind: "idle" | "loading" } | { kind: "error" | "info"; message: string }
  >({ kind: "idle" });

  const supabase = createClient();
  const configured = supabase !== null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setStatus({ kind: "loading" });

    if (mode === "register") {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${location.origin}/auth/callback?next=${next}` },
      });
      if (error) return setStatus({ kind: "error", message: error.message });
      // When email confirmation is disabled, sign-up returns a session — go straight in.
      if (data.session) {
        router.push(next !== "/" ? next : "/dashboard/seller");
        router.refresh();
        return;
      }
      return setStatus({
        kind: "info",
        message: "Check your email to confirm your account.",
      });
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return setStatus({ kind: "error", message: error.message });
    router.push(next);
    router.refresh();
  };

  const magicLink = async () => {
    if (!supabase || !email) {
      return setStatus({ kind: "error", message: "Enter your email first." });
    }
    setStatus({ kind: "loading" });
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${location.origin}/auth/callback?next=${next}` },
    });
    if (error) return setStatus({ kind: "error", message: error.message });
    setStatus({ kind: "info", message: "We sent you a sign-in link. Check your email." });
  };

  const field =
    "w-full rounded-tag border border-line bg-surface px-3 py-2.5 text-sm text-ink outline-none focus-visible:border-petrol";

  return (
    <div className="mx-auto w-full max-w-sm">
      <p className="eyebrow">{mode === "login" ? "Welcome back" : "Get started"}</p>
      <h1 className="font-display text-3xl font-bold text-ink">
        {mode === "login" ? "Sign in" : "Create your account"}
      </h1>

      {!configured && (
        <p className="mt-4 rounded-tag bg-amber/15 px-3 py-2 text-sm text-amber-ink">
          Authentication is not configured yet. Add your Supabase keys to
          <code className="font-data"> .env.local</code> to enable sign-in.
        </p>
      )}

      <form onSubmit={submit} className="mt-6 space-y-3">
        <div>
          <label htmlFor="email" className="eyebrow mb-1.5 block">
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={field}
            disabled={!configured}
          />
        </div>
        <div>
          <label htmlFor="password" className="eyebrow mb-1.5 block">
            Password
          </label>
          <input
            id="password"
            type="password"
            required
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={field}
            disabled={!configured}
          />
        </div>

        {status.kind === "error" && (
          <p className="text-sm text-danger">{status.message}</p>
        )}
        {status.kind === "info" && (
          <p className="text-sm text-petrol-ink">{status.message}</p>
        )}

        <button
          type="submit"
          disabled={!configured || status.kind === "loading"}
          className="w-full rounded-tag bg-petrol px-4 py-2.5 font-data text-sm font-semibold text-paper hover:bg-petrol-ink disabled:opacity-50"
        >
          {status.kind === "loading"
            ? "Please wait…"
            : mode === "login"
              ? "Sign in"
              : "Create account"}
        </button>

        <button
          type="button"
          onClick={magicLink}
          disabled={!configured || status.kind === "loading"}
          className="w-full rounded-tag border border-line px-4 py-2.5 font-data text-sm font-medium text-ink-soft hover:border-petrol disabled:opacity-50"
        >
          Email me a sign-in link
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-steel">
        {mode === "login" ? (
          <>
            New here?{" "}
            <Link href="/register" className="text-petrol hover:underline">
              Create an account
            </Link>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <Link href="/login" className="text-petrol hover:underline">
              Sign in
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
