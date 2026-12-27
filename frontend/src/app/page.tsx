import Link from "next/link";
import type { ReactNode } from "react";

type IconName = "file" | "camera" | "voice" | "flag" | "arrow" | "check" | "chart" | "target";

const icons: Record<IconName, ReactNode> = {
  file: <><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v5h4M9 12h6M9 16h6" /></>,
  camera: <><rect x="3" y="6" width="13" height="12" rx="3" /><path d="m16 10 5-3v10l-5-3z" /></>,
  voice: <><path d="M4 10v4M8 6v12M12 3v18M16 7v10M20 10v4" /></>,
  flag: <><path d="M6 21V4m0 1c5-4 7 4 14 0v10c-7 4-9-4-14 0" /></>,
  arrow: <><path d="M4 12h15m-6-6 6 6-6 6" /></>,
  check: <path d="m5 12 4 4L19 6" />,
  chart: <><path d="M4 20h16M7 16v-4m5 4V8m5 8V4" /></>,
  target: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" /></>,
};

function Icon({ name, className = "h-5 w-5" }: { name: IconName; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {icons[name]}
    </svg>
  );
}

function Brand() {
  return (
    <Link href="/" className="inline-flex items-center gap-2.5 text-[25px] font-bold tracking-[-0.055em] text-slate-950" aria-label="Brio home">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-200">
        <svg viewBox="0 0 32 32" fill="none" className="h-6 w-6" aria-hidden="true">
          <path d="M8 23V9h8.5a4 4 0 0 1 0 8H8m0-1h10a3.5 3.5 0 0 1 0 7H8" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      Brio
    </Link>
  );
}

const features: { icon: IconName; title: string; description: string; tone: string }[] = [
  { icon: "file", title: "Resume anchored AI questions", description: "Upload a PDF and practice technical and STAR questions tailored to your projects and skills.", tone: "bg-indigo-50 text-indigo-600" },
  { icon: "camera", title: "Private body language tracking", description: "See live eye contact and posture feedback with MediaPipe. Your webcam video stays in your browser.", tone: "bg-sky-50 text-sky-700" },
  { icon: "voice", title: "Voice and delivery metrics", description: "Follow your speaking pace in words per minute and see how often you use common filler words.", tone: "bg-violet-50 text-violet-700" },
  { icon: "flag", title: "Green Flag verification", description: "Score 80% or higher twice to unlock Green Flag eligibility for T&P shortlisting.", tone: "bg-emerald-50 text-emerald-700" },
];

const steps: { icon: IconName; title: string; description: string }[] = [
  { icon: "file", title: "Upload your resume", description: "Add your PDF and target role to shape your questions." },
  { icon: "camera", title: "Take a live mock interview", description: "Answer questions aloud with your webcam and microphone." },
  { icon: "flag", title: "Get your readiness score", description: "Review your feedback and work toward your Green Flag." },
];

function DashboardPreview() {
  return (
    <div className="relative mx-auto w-full max-w-[520px]">
      <div className="absolute -inset-5 -z-10 rounded-[2.5rem] bg-indigo-200/40 blur-2xl" />
      <div className="overflow-hidden rounded-[1.7rem] border border-indigo-100 bg-white p-3 shadow-[0_24px_65px_-25px_rgba(54,48,130,0.34)] sm:p-4">
        <div className="flex items-center justify-between px-2 pb-3 pt-1">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600"><Icon name="chart" className="h-4 w-4" /></span>
            Practice overview
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-500">Preview</span>
        </div>
        <div className="relative overflow-hidden rounded-xl bg-[#242654]">
          <svg className="block aspect-[2.05/1] w-full" viewBox="0 0 420 205" role="img" aria-label="Illustration of a webcam practice session">
            <defs>
              <linearGradient id="preview-bg" x1="0" x2="1" y1="0" y2="1">
                <stop stopColor="#454988" /><stop offset="1" stopColor="#222448" />
              </linearGradient>
              <linearGradient id="preview-shirt" x1="0" x2="1" y1="0" y2="1">
                <stop stopColor="#a9a8ff" /><stop offset="1" stopColor="#7771db" />
              </linearGradient>
            </defs>
            <rect width="420" height="205" fill="url(#preview-bg)" />
            <path d="M0 157 128 43 213 0H0zm420-13L290 35 232 0h188z" fill="#7775c0" opacity=".17" />
            <path d="M0 180h420" stroke="#b5b3ff" strokeOpacity=".13" />
            <path d="M118 205c7-37 32-54 67-60h49c37 6 60 24 69 60z" fill="url(#preview-shirt)" />
            <path d="M191 135v20c9 13 28 13 38 0v-20" fill="#bc857d" />
            <path d="M170 82c0-30 16-49 40-49s42 18 42 49l-6 36c-7 22-20 32-36 32s-30-11-37-32z" fill="#dca39a" />
            <path d="M168 89c-7-36 9-63 39-66 34-4 51 20 47 61l-9 12-3-29c-15 2-32-4-43-15-6 15-17 24-31 29z" fill="#262342" />
            <path d="M183 98h11m33 0h11" stroke="#5e434d" strokeWidth="3" strokeLinecap="round" />
            <path d="M200 122q10 7 20 0" stroke="#965e64" strokeWidth="2.5" strokeLinecap="round" fill="none" />
            <g stroke="#c1bfff" strokeWidth="1.6" fill="none" opacity=".8">
              <path d="M149 73V58h15m92 0h15v15M149 119v15h15m92 0h15v-15" />
              <path d="m184 98 26 12 26-12m-26 12v17" strokeDasharray="3 4" />
            </g>
            <g fill="#b9f5e2"><circle cx="184" cy="98" r="2.5" /><circle cx="236" cy="98" r="2.5" /><circle cx="210" cy="110" r="2.5" /></g>
          </svg>
          <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-slate-950/55 px-2.5 py-1 text-[11px] font-medium text-white">
            <span className="h-2 w-2 rounded-full bg-emerald-400" /> Live session
          </span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          {[["Eye contact", 88], ["Posture", 84]].map(([label, value]) => (
            <div key={label} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 sm:p-4">
              <p className="text-xs font-medium text-slate-500">{label}</p>
              <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900">{value}<span className="text-base text-slate-400">%</span></p>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-indigo-100">
                <div className="h-full rounded-full bg-indigo-500" style={{ width: String(value) + "%" }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen bg-[#f8f9fd] text-slate-900">
      <header className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-5 px-5 py-4 sm:px-8 lg:px-10">
          <Brand />
          <nav aria-label="Main navigation" className="order-3 flex w-full items-center gap-6 pt-4 text-sm font-medium text-slate-600 sm:order-none sm:w-auto sm:pt-0">
            <a href="#features" className="transition hover:text-indigo-600">Features</a>
            <a href="#how-it-works" className="transition hover:text-indigo-600">How It Works</a>
          </nav>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link href="/login" className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100">Login</Link>
            <Link href="/signup" className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700">Get Started</Link>
          </div>
        </div>
      </header>

      <main>
        <section className="overflow-hidden border-b border-indigo-100 bg-[radial-gradient(ellipse_at_85%_20%,#e9e8ff_0%,transparent_48%),linear-gradient(135deg,#ffffff_0%,#f4f4ff_100%)]">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:px-10 lg:py-24">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white/80 px-3 py-1.5 text-xs font-semibold text-indigo-700">
                <span className="h-2 w-2 rounded-full bg-indigo-500" /> AI interview readiness
              </div>
              <h1 className="mt-6 max-w-2xl text-4xl font-bold leading-[1.08] tracking-[-0.055em] text-slate-950 sm:text-5xl lg:text-[3.7rem]">
                Build interview confidence and <span className="text-indigo-600">stronger body language.</span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-slate-600 sm:text-lg">
                Practice with AI mock interviews tailored to your resume. Get clear feedback on your communication, delivery, and presence.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link href="/practice" className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700">
                  Start Practice (Student) <Icon name="arrow" className="h-4 w-4" />
                </Link>
                <Link href="/host" className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-sm font-semibold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-700">
                  <Icon name="chart" className="h-4 w-4" /> T&amp;P Host Dashboard
                </Link>
              </div>
            </div>
            <DashboardPreview />
          </div>
        </section>

        <section id="features" className="mx-auto max-w-7xl scroll-mt-6 px-5 py-16 sm:px-8 lg:px-10 lg:py-20">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Core features</p>
            <h2 className="mt-2 text-3xl font-bold tracking-[-0.04em] text-slate-950 sm:text-4xl">Everything you need to practice</h2>
            <p className="mt-3 text-base leading-7 text-slate-600">From your first question to your readiness feedback, Brio keeps the process focused.</p>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {features.map((feature) => (
              <article key={feature.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/40">
                <span className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${feature.tone}`}><Icon name={feature.icon} className="h-6 w-6" /></span>
                <h3 className="mt-5 text-lg font-semibold leading-snug tracking-tight text-slate-900">{feature.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{feature.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="how-it-works" className="mx-auto max-w-7xl scroll-mt-6 px-5 pb-16 sm:px-8 lg:px-10 lg:pb-20">
          <div className="rounded-[1.75rem] border border-indigo-100 bg-[#f0efff] p-6 sm:p-9 lg:p-10">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">How it works</p>
            <h2 className="mt-2 text-3xl font-bold tracking-[-0.04em] text-slate-950 sm:text-4xl">Three steps to get ready</h2>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {steps.map((step, index) => (
                <article key={step.title} className="rounded-2xl border border-white bg-white/80 p-5">
                  <div className="flex items-center justify-between">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700"><Icon name={step.icon} /></span>
                    <span className="text-xs font-bold tracking-wider text-indigo-500">0{index + 1}</span>
                  </div>
                  <h3 className="mt-4 font-semibold text-slate-900">{step.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-slate-600">{step.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-7 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
          <Brand />
          <p className="text-sm text-slate-500">AI interview practice for confident students and informed placement teams.</p>
        </div>
      </footer>
    </div>
  );
}
