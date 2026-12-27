import Link from "next/link";

export default function HostPage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <div className="mb-8">
        <p className="font-mono text-xs font-medium text-[#10B981]">T&amp;P workspace</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-[#111315]">
          Host dashboard
        </h1>
        <p className="mt-2 text-sm text-[#525866]">
          Review student interview readiness sessions here when candidate data is connected.
        </p>
      </div>
      <section className="border border-[#E4E6EB] bg-white p-8">
        <h2 className="font-display text-lg font-semibold text-[#111315]">No candidate data connected</h2>
        <p className="mt-2 max-w-xl text-sm leading-6 text-[#525866]">
          Candidate sessions and Green Flag results will appear here once the dashboard is connected to a source of session data.
        </p>
        <Link href="/practice" className="mt-5 inline-flex bg-[#111315] px-4 py-2 text-sm font-medium text-white">
          Go to practice
        </Link>
      </section>
    </main>
  );
}
