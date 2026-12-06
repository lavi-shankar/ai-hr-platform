"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { FaceLandmarker, PoseLandmarker } from "@mediapipe/tasks-vision";

type Moment = { time: string; kind: string; detail: string };
type Metrics = { eye: number; posture: number };
type SessionSummary = Metrics & { duration: string; moments: Moment[] };

const WASM_URL = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.3.0/wasm";
const FACE_MODEL = "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";
const POSE_MODEL = "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task";

function clamp(value: number, low = 0, high = 1) {
  return Math.min(high, Math.max(low, value));
}

function average(values: number[]) {
  return values.length ? Math.round(values.reduce((total, value) => total + value, 0) / values.length) : 0;
}

function scoreFace(landmarks: { x: number; y: number; visibility?: number }[] | undefined) {
  if (!landmarks || landmarks.length < 478) return 0;
  const point = (index: number) => landmarks[index];
  const nose = point(1);
  const left = point(234);
  const right = point(454);
  const eyeCenter = (point(33).x + point(263).x) / 2;
  const faceWidth = Math.max(0.001, Math.abs(right.x - left.x));
  const yawOffset = Math.abs(nose.x - eyeCenter) / faceWidth;

  const irisL = landmarks.slice(468, 473);
  const irisR = landmarks.slice(473, 478);
  const irisCenter = (iris: typeof irisL) => ({
    x: iris.reduce((sum, p) => sum + p.x, 0) / iris.length,
    y: iris.reduce((sum, p) => sum + p.y, 0) / iris.length,
  });
  const leftIris = irisCenter(irisL);
  const rightIris = irisCenter(irisR);
  const eyeOffset = (iris: { x: number; y: number }, outer: number, inner: number, upper: number, lower: number) => {
    const eyeWidth = Math.max(0.001, Math.abs(point(outer).x - point(inner).x));
    const eyeHeight = Math.max(0.001, Math.abs(point(upper).y - point(lower).y));
    const centerX = (point(outer).x + point(inner).x) / 2;
    const centerY = (point(upper).y + point(lower).y) / 2;
    return Math.hypot((iris.x - centerX) / eyeWidth, ((iris.y - centerY) / eyeHeight) * 0.35);
  };
  const gazeOffset = (eyeOffset(leftIris, 33, 133, 159, 145) + eyeOffset(rightIris, 263, 362, 386, 374)) / 2;
  const headScore = 1 - clamp((yawOffset - 0.025) / 0.17);
  const gazeScore = 1 - clamp((gazeOffset - 0.12) / 0.36);
  return Math.round((headScore * 0.55 + gazeScore * 0.45) * 100);
}

function scorePose(landmarks: { x: number; y: number; visibility?: number }[] | undefined) {
  if (!landmarks || landmarks.length < 25) return 0;
  const shoulderL = landmarks[11];
  const shoulderR = landmarks[12];
  const hipL = landmarks[23];
  const hipR = landmarks[24];
  if ([shoulderL, shoulderR, hipL, hipR].some((point) => (point.visibility ?? 1) < 0.35)) return 0;
  const shoulderWidth = Math.max(0.001, Math.abs(shoulderR.x - shoulderL.x));
  const shoulderLevel = 1 - clamp(Math.abs(shoulderR.y - shoulderL.y) / shoulderWidth / 0.35);
  const shoulderMid = { x: (shoulderL.x + shoulderR.x) / 2, y: (shoulderL.y + shoulderR.y) / 2 };
  const hipMid = { x: (hipL.x + hipR.x) / 2, y: (hipL.y + hipR.y) / 2 };
  const torsoHeight = Math.max(0.02, Math.abs(hipMid.y - shoulderMid.y));
  const lean = Math.abs(hipMid.x - shoulderMid.x) / torsoHeight;
  const upright = 1 - clamp(lean / 0.45);
  return Math.round((shoulderLevel * 0.5 + upright * 0.5) * 100);
}

function formatTime(seconds: number) {
  const mins = Math.floor(seconds / 60).toString().padStart(2, "0");
  const secs = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${mins}:${secs}`;
}

export default function PracticePage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const faceRef = useRef<FaceLandmarker | null>(null);
  const poseRef = useRef<PoseLandmarker | null>(null);
  const rafRef = useRef<number | null>(null);
  const startAtRef = useRef(0);
  const samplesRef = useRef<{ eye: number[]; posture: number[] }>({ eye: [], posture: [] });
  const momentsRef = useRef<Moment[]>([]);
  const droppedRef = useRef({ eye: false, posture: false });
  const [running, setRunning] = useState(false);
  const [starting, setStarting] = useState(false);
  const [status, setStatus] = useState("Camera off");
  const [error, setError] = useState<string | null>(null);
  const [metrics, setMetrics] = useState<Metrics>({ eye: 0, posture: 0 });
  const [summary, setSummary] = useState<SessionSummary | null>(null);

  const releaseResources = useCallback(() => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    faceRef.current?.close();
    poseRef.current?.close();
    faceRef.current = null;
    poseRef.current = null;
  }, []);

  const stopSession = useCallback(() => {
    if (!startAtRef.current) return;
    const durationSeconds = (Date.now() - startAtRef.current) / 1000;
    setSummary({
      eye: average(samplesRef.current.eye),
      posture: average(samplesRef.current.posture),
      duration: formatTime(durationSeconds),
      moments: [...momentsRef.current],
    });
    startAtRef.current = 0;
    releaseResources();
    setRunning(false);
    setStatus("Camera off");
  }, [releaseResources]);

  useEffect(() => () => releaseResources(), [releaseResources]);

  const startSession = async () => {
    if (starting || running) return;
    setStarting(true);
    setError(null);
    setSummary(null);
    setMetrics({ eye: 0, posture: 0 });
    samplesRef.current = { eye: [], posture: [] };
    momentsRef.current = [];
    droppedRef.current = { eye: false, posture: false };
    setStatus("Requesting camera");
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("Camera access needs a secure connection (HTTPS or localhost).");
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: 1280, height: 720 }, audio: false });
      streamRef.current = stream;
      if (!videoRef.current) throw new Error("Video preview could not be started.");
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
      setStatus("Loading on-device models");

      const { FaceLandmarker, FilesetResolver, PoseLandmarker } = await import("@mediapipe/tasks-vision");
      const vision = await FilesetResolver.forVisionTasks(WASM_URL);
      const [face, pose] = await Promise.all([
        FaceLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: FACE_MODEL, delegate: "GPU" },
          runningMode: "VIDEO",
          numFaces: 1,
          outputFaceBlendshapes: false,
          outputFacialTransformationMatrixes: false,
        }),
        PoseLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: POSE_MODEL, delegate: "GPU" },
          runningMode: "VIDEO",
          numPoses: 1,
        }),
      ]);
      faceRef.current = face;
      poseRef.current = pose;
      startAtRef.current = Date.now();
      setRunning(true);
      setStatus("Live · on-device");

      const loop = () => {
        const video = videoRef.current;
        if (!video || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA || !faceRef.current || !poseRef.current) {
          rafRef.current = requestAnimationFrame(loop);
          return;
        }
        const now = performance.now();
        const faceResult = faceRef.current.detectForVideo(video, now);
        const poseResult = poseRef.current.detectForVideo(video, now);
        const eye = scoreFace(faceResult.faceLandmarks[0]) ;
        const posture = scorePose(poseResult.landmarks[0]);
        samplesRef.current.eye.push(eye);
        samplesRef.current.posture.push(posture);
        setMetrics({ eye, posture });

        const elapsed = (Date.now() - startAtRef.current) / 1000;
        const addMoment = (key: "eye" | "posture", label: string, value: number) => {
          const dropped = value < 60;
          if (dropped && !droppedRef.current[key]) {
            momentsRef.current.push({ time: formatTime(elapsed), kind: label, detail: `${label} dropped below 60%` });
          }
          droppedRef.current[key] = dropped;
        };
        addMoment("eye", "Eye contact", eye);
        addMoment("posture", "Posture", posture);
        rafRef.current = requestAnimationFrame(loop);
      };
      rafRef.current = requestAnimationFrame(loop);
    } catch (cause) {
      releaseResources();
      setRunning(false);
      setStarting(false);
      setStatus("Camera off");
      setError(cause instanceof Error ? cause.message : "Could not start the practice session.");
    }
    setStarting(false);
  };

  return (
    <main className="min-h-screen bg-[#f5f7fb] px-5 py-8 text-slate-900 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex items-center justify-between">
          <Link href="/" className="text-sm font-medium text-slate-500 transition hover:text-indigo-700">← Home</Link>
          <span className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-500">Practice mode</span>
        </header>
        <div className="mb-7">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-indigo-600">Private, on-device practice</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Build a confident presence</h1>
          <p className="mt-3 max-w-2xl text-slate-600">Practice facing the camera and keeping a steady, upright posture. Video stays in this browser and isn’t recorded or uploaded. MediaPipe may send usage and performance metrics.</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.65fr)_minmax(260px,0.85fr)]">
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 shadow-sm">
            <div className="relative aspect-video">
              <video ref={videoRef} autoPlay muted playsInline className="h-full w-full scale-x-[-1] object-cover" />
              {!running && <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-slate-800 to-slate-950 px-8 text-center text-white">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-2xl">◉</div>
                <p className="text-lg font-semibold">Your camera preview will appear here</p>
                <p className="mt-2 max-w-sm text-sm text-slate-300">Start when you’re ready. You can stop at any time.</p>
              </div>}
              <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-slate-950/55 px-3 py-1.5 text-xs font-medium text-white backdrop-blur">
                <span className={`h-2 w-2 rounded-full ${running ? "animate-pulse bg-emerald-400" : "bg-slate-400"}`} />{status}
              </div>
              {running && <div className="absolute bottom-4 left-4 flex gap-2">
                <span className="rounded-full bg-slate-950/55 px-3 py-1.5 text-xs text-white backdrop-blur">Eye {metrics.eye}%</span>
                <span className="rounded-full bg-slate-950/55 px-3 py-1.5 text-xs text-white backdrop-blur">Posture {metrics.posture}%</span>
              </div>}
            </div>
            <div className="flex flex-col gap-4 border-t border-white/10 bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div><p className="font-semibold text-slate-900">{running ? "Session in progress" : "Ready when you are"}</p><p className="mt-1 text-sm text-slate-500">No video is saved. Results stay in this page.</p></div>
              <button type="button" onClick={running ? stopSession : startSession} disabled={starting} className={`rounded-lg px-5 py-3 text-sm font-semibold text-white shadow-sm transition disabled:cursor-wait disabled:opacity-60 ${running ? "bg-rose-600 hover:bg-rose-700" : "bg-indigo-600 hover:bg-indigo-700"}`}>
                {running ? "Stop session" : starting ? "Starting…" : "Start session"}
              </button>
            </div>
          </section>

          <aside className="space-y-4">
            <MetricCard title="Eye contact" value={metrics.eye} description="Facing and looking toward the camera" icon="◎" />
            <MetricCard title="Posture" value={metrics.posture} description="Shoulders level and torso upright" icon="↟" />
            {error && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"><p className="font-semibold">Couldn’t start</p><p className="mt-1">{error}</p></div>}
          </aside>
        </div>

        {summary && <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div><p className="text-sm font-semibold uppercase tracking-[0.14em] text-indigo-600">Session complete</p><h2 className="mt-1 text-2xl font-bold">Your practice summary</h2></div>
            <span className="rounded-full bg-slate-100 px-3 py-1.5 text-sm text-slate-600">{summary.duration}</span>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <SummaryMetric label="Average eye contact" value={summary.eye} />
            <SummaryMetric label="Average posture score" value={summary.posture} />
          </div>
          <div className="mt-7">
            <h3 className="font-semibold">Moments to revisit</h3>
            {summary.moments.length ? <ul className="mt-3 divide-y divide-slate-100">
              {summary.moments.map((moment, index) => <li key={`${moment.time}-${moment.kind}-${index}`} className="flex items-center gap-4 py-3 text-sm">
                <span className="rounded-md bg-slate-100 px-2 py-1 font-mono text-xs text-slate-600">{moment.time}</span>
                <span className="font-medium text-slate-800">{moment.kind}</span><span className="text-slate-500">{moment.detail}</span>
              </li>)}
            </ul> : <p className="mt-2 text-sm text-slate-500">No drops below 60% were detected this session.</p>}
          </div>
        </section>}
        <p className="mt-6 text-center text-xs text-slate-400">Scores are rough practice feedback based on visible landmarks. They are not a measure of ability or performance.</p>
      </div>
    </main>
  );
}

function MetricCard({ title, value, description, icon }: { title: string; value: number; description: string; icon: string }) {
  return <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
    <div className="flex items-start justify-between"><div><p className="text-sm font-medium text-slate-500">{title}</p><p className="mt-2 text-4xl font-bold tracking-tight text-slate-900">{value}<span className="text-2xl text-slate-400">%</span></p></div><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-xl text-indigo-600">{icon}</span></div>
    <p className="mt-3 text-sm text-slate-500">{description}</p>
    <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-indigo-500 transition-all duration-300" style={{ width: `${value}%` }} /></div>
  </div>;
}

function SummaryMetric({ label, value }: { label: string; value: number }) {
  return <div className="rounded-xl bg-slate-50 p-5"><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-3xl font-bold">{value}<span className="text-xl font-medium text-slate-400">%</span></p><div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-indigo-500" style={{ width: `${value}%` }} /></div></div>;
}
