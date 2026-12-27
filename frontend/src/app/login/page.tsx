"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabaseClient";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { data, error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (signInError) {
      setError(signInError.message);
      return;
    }

    const userRole = data.user?.user_metadata?.role;
    router.push(userRole === "recruiter" ? "/host" : "/practice");
  };

  return (
    <div className="brio-account-page flex min-h-[calc(100dvh-7rem)] items-center justify-center px-4 py-10 lg:min-h-[calc(100dvh-5rem)]">
      <div className="brio-account-card w-full max-w-md rounded-xl border p-6 shadow-sm sm:p-8">
        <div className="mb-6 text-center">
          <Link href="/" className="font-display text-2xl font-bold tracking-tight">
            Brio
          </Link>
          <h1 className="mt-3 font-display text-2xl font-semibold tracking-tight">Log in</h1>
          <p className="brio-account-muted mt-2 text-sm">
            Welcome back. Sign in to your account
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="brio-account-muted mb-1 block text-sm font-medium">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@college.edu"
              className="brio-account-input w-full rounded-md border px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="brio-account-muted mb-1 block text-sm font-medium">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="brio-account-input w-full rounded-md border px-3.5 py-2.5 text-sm"
            />
          </div>

          {error && (
            <div className="brio-account-error rounded-md border px-3 py-2 text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="brio-account-submit btn-bouncy w-full rounded-md py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="brio-account-muted mt-6 text-center text-sm">
          Don&apos;t have an account?{" "}
          <Link href="/signup" className="brio-account-link font-medium hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
