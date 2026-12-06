"use client";

import { useState } from "react";
import Link from "next/link";

type HealthResponse = { status: string };

export default function Home() {
  const [response, setResponse] = useState<HealthResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function checkHealth() {
    setLoading(true);
    setError(null);
    setResponse(null);

    try {
      const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";
      const result = await fetch(`${apiBaseUrl}/health`);
      if (!result.ok) throw new Error(`Request failed with status ${result.status}`);
      setResponse((await result.json()) as HealthResponse);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to reach the backend.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6 py-16 text-slate-900">
      <section className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
        <p className="text-sm font-semibold uppercase tracking-widest text-indigo-600">AI HR Platform</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight">Frontend and backend are ready</h1>
        <p className="mt-3 text-slate-600">Check that the FastAPI service is responding.</p>
        <Link href="/practice" className="mt-7 inline-flex rounded-lg border border-slate-300 px-5 py-3 font-semibold text-slate-700 transition hover:bg-slate-50">
          Try practice mode
        </Link>
        <button
          type="button"
          onClick={checkHealth}
          disabled={loading}
          className="ml-3 mt-7 rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-wait disabled:opacity-60"
        >
          {loading ? "Checking…" : "Check API health"}
        </button>
        {response && (
          <pre role="status" className="mt-6 overflow-x-auto rounded-lg bg-emerald-50 p-4 text-sm text-emerald-800">
            {JSON.stringify(response, null, 2)}
          </pre>
        )}
        {error && <p role="alert" className="mt-6 rounded-lg bg-rose-50 p-4 text-sm text-rose-700">{error}</p>}
      </section>
    </main>
  );
}
