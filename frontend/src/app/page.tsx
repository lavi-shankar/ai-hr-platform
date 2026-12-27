import Link from "next/link";

function Brand() {
  return (
    <Link
      href="/"
      className="inline-flex items-baseline font-display text-[26px] font-bold tracking-[-0.05em] text-[#111315]"
      aria-label="brio home"
    >
      <span>br</span>
      <span className="relative inline-flex flex-col items-center leading-none">
        <span
          className="mb-[3px] block h-[5px] w-[5px] bg-[#10B981]"
          aria-hidden="true"
        />
        <span className="inline-block h-[13px] w-[4px] bg-[#111315]" />
      </span>
      <span className="ml-[1px]">o</span>
    </Link>
  );
}

const features = [
  {
    index: "01",
    title: "Resume-anchored AI questions",
    description:
      "Upload your PDF once and get five technical and STAR questions built directly around your projects, stack, and target role.",
  },
  {
    index: "02",
    title: "Private browser body-language tracking",
    description:
      "MediaPipe tracks eye contact and upright posture locally in your browser. Your webcam video is never recorded or uploaded.",
  },
  {
    index: "03",
    title: "Speaking pace and filler detection",
    description:
      "See your words-per-minute pace and exact filler-word count across every answer so you know where delivery slows down.",
  },
  {
    index: "04",
    title: "Green Flag placement readiness",
    description:
      "Score 80% or higher across two mock sessions to unlock Green Flag verification for Training & Placement shortlisting.",
  },
];

const steps = [
  {
    step: "01",
    title: "Upload your resume",
    description: "Add your PDF and target job role to generate tailored interview questions.",
  },
  {
    step: "02",
    title: "Answer live on camera",
    description: "Speak through five questions while Brio tracks eye contact, posture, and pacing.",
  },
  {
    step: "03",
    title: "Review exact drop moments",
    description: "Check timestamped posture drops, full transcripts, and your readiness score.",
  },
];

function ViewfinderPreview() {
  return (
    <div className="w-full border border-[#E4E6EB] bg-white p-4">
      <div className="flex items-center justify-between border-b border-[#E4E6EB] pb-3">
        <span className="font-mono text-xs font-medium text-[#525866]">
          practice_session / live_preview
        </span>
        <span className="inline-flex items-center gap-2 font-mono text-xs font-medium text-[#111315]">
          <span className="h-2 w-2 bg-[#10B981]" />
          On-device
        </span>
      </div>

      <div className="relative mt-4 overflow-hidden bg-[#111315]">
        <svg
          className="block aspect-[16/9] w-full"
          viewBox="0 0 480 270"
          role="img"
          aria-label="Minimalist webcam tracking frame preview"
        >
          <rect width="480" height="270" fill="#111315" />
          {/* Subtle calibration grid */}
          <line x1="240" y1="0" x2="240" y2="270" stroke="#262A30" strokeWidth="1" />
          <line x1="0" y1="135" x2="480" y2="135" stroke="#262A30" strokeWidth="1" />

          {/* Minimalist silhouette */}
          <path
            d="M148 270c8-46 38-68 78-74h28c40 6 70 28 78 74z"
            fill="#1E2228"
          />
          <circle cx="240" cy="118" r="42" fill="#2A2F37" />

          {/* Crisp viewfinder tracking brackets */}
          <g stroke="#E4E6EB" strokeWidth="1.5" fill="none">
            <path d="M168 82V62h20" />
            <path d="M292 62h20v20" />
            <path d="M168 158v20h20" />
            <path d="M292 178h20v-20" />
          </g>

          {/* Landmark points — one bright Signal Emerald focal moment */}
          <g stroke="#10B981" strokeWidth="1" strokeDasharray="3 3" opacity="0.7">
            <line x1="222" y1="114" x2="258" y2="114" />
            <line x1="240" y1="114" x2="240" y2="136" />
          </g>
          <rect x="219" y="111" width="6" height="6" fill="#10B981" />
          <rect x="255" y="111" width="6" height="6" fill="#10B981" />
          <rect x="237" y="133" width="6" height="6" fill="#FAFAF7" />
        </svg>

        <div className="absolute bottom-3 left-3 border border-white/15 bg-[#111315]/90 px-2.5 py-1 font-mono text-[11px] text-white">
          Camera stays local · 0 bytes uploaded
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="border border-[#E4E6EB] bg-[#FAFAF7] p-3.5">
          <p className="text-xs font-medium text-[#525866]">Eye contact</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#111315]">88%</p>
          <div className="mt-2.5 h-1 w-full bg-[#E4E6EB]">
            <div className="h-full bg-[#10B981]" style={{ width: "88%" }} />
          </div>
        </div>
        <div className="border border-[#E4E6EB] bg-[#FAFAF7] p-3.5">
          <p className="text-xs font-medium text-[#525866]">Posture</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#111315]">84%</p>
          <div className="mt-2.5 h-1 w-full bg-[#E4E6EB]">
            <div className="h-full bg-[#111315]" style={{ width: "84%" }} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen bg-[#FAFAF7] text-[#111315]">
      <header className="border-b border-[#E4E6EB] bg-[#FAFAF7]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
          <div className="flex items-center gap-10">
            <Brand />
            <nav
              aria-label="Main navigation"
              className="hidden items-center gap-7 text-sm font-medium text-[#525866] sm:flex"
            >
              <a href="#features" className="transition hover:text-[#111315]">
                Features
              </a>
              <a href="#how-it-works" className="transition hover:text-[#111315]">
                How it works
              </a>
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="text-sm font-medium text-[#525866] transition hover:text-[#111315]"
            >
              Log in
            </Link>
            <Link
              href="/signup"
              className="rounded-sm bg-[#111315] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#272B30]"
            >
              Get started
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="border-b border-[#E4E6EB]">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
            <div>
              <h1 className="max-w-xl font-display text-4xl font-bold leading-[1.08] tracking-[-0.04em] text-[#111315] sm:text-5xl lg:text-[3.5rem]">
                Practice interviews on your resume. Fix your delivery before placement day.
              </h1>
              <p className="mt-5 max-w-lg text-base leading-7 text-[#525866]">
                Brio generates five technical and STAR questions from your PDF resume, then tracks your eye contact, posture, and speaking pace privately in your browser.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-5">
                <Link
                  href="/practice"
                  className="inline-flex items-center gap-2 rounded-sm bg-[#111315] px-6 py-3.5 text-sm font-medium text-white transition hover:bg-[#272B30]"
                >
                  Start Practice (Student)
                  <span aria-hidden="true">→</span>
                </Link>
                <Link
                  href="/host"
                  className="border-b border-[#111315] pb-0.5 text-sm font-medium text-[#111315] transition hover:border-[#10B981] hover:text-[#10B981]"
                >
                  T&amp;P Host Dashboard
                </Link>
              </div>
            </div>
            <ViewfinderPreview />
          </div>
        </section>

        <section id="features" className="mx-auto max-w-6xl scroll-mt-6 px-5 py-16 sm:px-8 lg:py-20">
          <div className="max-w-xl">
            <h2 className="font-display text-3xl font-bold tracking-[-0.03em] text-[#111315]">
              What Brio actually measures
            </h2>
            <p className="mt-3 text-base leading-7 text-[#525866]">
              Clear, objective signals on both what you say and how you present yourself—without sending webcam recordings to any server.
            </p>
          </div>

          <div className="mt-10 grid border-t border-l border-[#E4E6EB] md:grid-cols-2">
            {features.map((feature) => (
              <article
                key={feature.index}
                className="border-r border-b border-[#E4E6EB] bg-white p-7"
              >
                <span className="font-mono text-xs font-medium text-[#10B981]">
                  {feature.index}
                </span>
                <h3 className="mt-3 font-display text-xl font-semibold tracking-[-0.02em] text-[#111315]">
                  {feature.title}
                </h3>
                <p className="mt-2.5 text-sm leading-6 text-[#525866]">
                  {feature.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section
          id="how-it-works"
          className="border-t border-[#E4E6EB] bg-white"
        >
          <div className="mx-auto max-w-6xl scroll-mt-6 px-5 py-16 sm:px-8 lg:py-20">
            <h2 className="font-display text-3xl font-bold tracking-[-0.03em] text-[#111315]">
              Three steps from resume to readiness
            </h2>
            <div className="mt-10 grid gap-8 md:grid-cols-3">
              {steps.map((item) => (
                <article
                  key={item.step}
                  className="border-t-2 border-[#111315] pt-5"
                >
                  <span className="font-mono text-xs font-medium text-[#525866]">
                    Step {item.step}
                  </span>
                  <h3 className="mt-2 font-display text-lg font-semibold text-[#111315]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-[#525866]">
                    {item.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E4E6EB] bg-[#FAFAF7]">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <Brand />
          <p className="text-sm text-[#525866]">
            AI interview practice for confident students and informed placement teams.
          </p>
        </div>
      </footer>
    </div>
  );
}