"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabaseClient";

export default function SignupPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"student" | "recruiter">("student");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          role,
        },
      },
    });

    setLoading(false);

    if (signUpError) {
      setError(signUpError.message);
      return;
    }

    if (data.session) {
      router.push(role === "recruiter" ? "/host" : "/practice");
    } else {
      setMessage(
        "Account created! Please check your email inbox to confirm your account before logging in."
      );
    }
  };

  return (
    <div className="brio-account-page flex min-h-[calc(100dvh-7rem)] items-center justify-center px-4 py-10 lg:min-h-[calc(100dvh-5rem)]">
      <div className="brio-account-card w-full max-w-md rounded-xl border p-6 shadow-sm sm:p-8">
        <div className="mb-6 text-center">
          <Link href="/" className="font-display text-2xl font-bold tracking-tight">
            Brio
          </Link>
          <h1 className="mt-3 font-display text-2xl font-semibold tracking-tight">Create your account</h1>
          <p className="brio-account-muted mt-2 text-sm">
            Create your account to start practicing or evaluating candidates
          </p>
        </div>

        <form onSubmit={handleSignup} className="space-y-4">
          <div>
            <label className="brio-account-muted mb-1 block text-sm font-medium">
              Full Name
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Aarav Sharma"
              className="brio-account-input w-full rounded-md border px-3.5 py-2.5 text-sm"
            />
          </div>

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
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="brio-account-input w-full rounded-md border px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="brio-account-muted mb-2 block text-sm font-medium">
              I am signing up as
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole("student")}
                className="brio-account-choice rounded-md border px-3 py-2.5 text-sm font-medium transition"
                data-selected={role === "student"}
                aria-pressed={role === "student"}
              >
                Student
              </button>
              <button
                type="button"
                onClick={() => setRole("recruiter")}
                className="brio-account-choice rounded-md border px-3 py-2.5 text-sm font-medium transition"
                data-selected={role === "recruiter"}
                aria-pressed={role === "recruiter"}
              >
                T&amp;P / Recruiter
              </button>
            </div>
          </div>

          {error && (
            <div className="brio-account-error rounded-md border px-3 py-2 text-sm">
              {error}
            </div>
          )}

          {message && (
            <div className="brio-account-success rounded-md border px-3 py-2 text-sm">
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="brio-account-submit btn-bouncy w-full rounded-md py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="brio-account-muted mt-6 text-center text-sm">
          Already have an account?{" "}
          <Link href="/login" className="brio-account-link font-medium hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
