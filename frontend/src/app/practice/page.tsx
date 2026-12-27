"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { FaceLandmarker, PoseLandmarker } from "@mediapipe/tasks-vision";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

type Moment = { time: string; kind: string; detail: string };
type Metrics = { eye: number; posture: number };
type InterviewQuestion = { type: string; question: string };
type TranscriptEntry = { question: string; answer: string };
type SessionSummary = Metrics & {
  duration: string;
  moments: Moment[];
  wpm: number;
  fillerCount: number;
  transcript: TranscriptEntry[];
};

type RecognitionResult = { 0: { transcript: string }; length: number };
type RecognitionEvent = { results: ArrayLike<RecognitionResult> };
type BrowserSpeechRecognition = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: RecognitionEvent) => void) | null;
  onerror: (() => void) | null;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};
type BrowserSpeechRecognitionConstructor = new () => BrowserSpeechRecognition;
type SpeechRecognitionWindow = Window & {
  SpeechRecognition?: BrowserSpeechRecognitionConstructor;
  webkitSpeechRecognition?: BrowserSpeechRecognitionConstructor;
};

const WASM_URL = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.3.0/wasm";
const FACE_MODEL =
  "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";
const POSE_MODEL =
  "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task";

function clamp(value: number, low = 0, high = 1) {
  return Math.min(high, Math.max(low, value));
}

function average(values: number[]) {
  return values.length
    ? Math.round(values.reduce((total, value) => total + value, 0) / values.length)
    : 0;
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
  const eyeOffset = (
    iris: { x: number; y: number },
    outer: number,
    inner: number,
    upper: number,
    lower: number
  ) => {
    const eyeWidth = Math.max(0.001, Math.abs(point(outer).x - point(inner).x));
    const eyeHeight = Math.max(0.001, Math.abs(point(upper).y - point(lower).y));
    const centerX = (point(outer).x + point(inner).x) / 2;
    const centerY = (point(upper).y + point(lower).y) / 2;
    return Math.hypot((iris.x - centerX) / eyeWidth, ((iris.y - centerY) / eyeHeight) * 0.35);
  };
  const gazeOffset =
    (eyeOffset(leftIris, 33, 133, 159, 145) + eyeOffset(rightIris, 263, 362, 386, 374)) / 2;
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
  if ([shoulderL, shoulderR, hipL, hipR].some((point) => (point.visibility ?? 1) < 0.35))
    return 0;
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
  const mins = Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0");
  const secs = Math.floor(seconds % 60)
    .toString()
    .padStart(2, "0");
  return `${mins}:${secs}`;
}

function Brand() {
  return (
    <Link
      href="/"
      className="inline-flex items-baseline font-display text-[24px] font-bold tracking-[-0.05em] text-[#111315]"
      aria-label="brio home"
    >
      <span>br</span>
      <span className="relative inline-flex flex-col items-center leading-none">
        <span className="mb-[3px] block h-[5px] w-[5px] bg-[#10B981]" aria-hidden="true" />
        <span className="inline-block h-[12px] w-[3.5px] bg-[#111315]" />
      </span>
      <span className="ml-[1px]">o</span>
    </Link>
  );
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
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const answersRef = useRef<TranscriptEntry[]>([]);
  const interviewStartAtRef = useRef(0);

  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [jobRole, setJobRole] = useState("");
  const [setupExpanded, setSetupExpanded] = useState(true);
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [generating, setGenerating] = useState(false);
  const [interviewError, setInterviewError] = useState<string | null>(null);
  const [interviewActive, setInterviewActive] = useState(false);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answerText, setAnswerText] = useState("");
  const [recognitionStatus, setRecognitionStatus] = useState("Microphone idle");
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
    if (interviewActive && questions[questionIndex]) {
      const updated = [...answersRef.current];
      updated[questionIndex] = {
        question: questions[questionIndex].question,
        answer: answerText.trim(),
      };
      answersRef.current = updated;
    }
    const durationSeconds = (Date.now() - startAtRef.current) / 1000;
    const completedTranscript = [...answersRef.current];
    const spokenAnswers = completedTranscript
      .map((entry) => entry.answer)
      .join(" ")
      .trim();
    const wordCount = spokenAnswers ? spokenAnswers.split(/\s+/).length : 0;
    const interviewMinutes = interviewStartAtRef.current
      ? Math.max((Date.now() - interviewStartAtRef.current) / 60_000, 1 / 60)
      : 0;
    const fillerCount = spokenAnswers.match(/\b(?:um|uh|like|basically|actually)\b/gi)?.length ?? 0;

    window.speechSynthesis?.cancel();
    try {
      recognitionRef.current?.abort();
    } catch {
      // Recognition may already have stopped.
    }
    recognitionRef.current = null;

    setSummary({
      eye: average(samplesRef.current.eye),
      posture: average(samplesRef.current.posture),
      duration: formatTime(durationSeconds),
      moments: [...momentsRef.current],
      wpm: interviewMinutes ? Math.round(wordCount / interviewMinutes) : 0,
      fillerCount,
      transcript: completedTranscript,
    });
    setInterviewActive(false);
    setRecognitionStatus("Microphone stopped");
    startAtRef.current = 0;
    interviewStartAtRef.current = 0;
    releaseResources();
    setRunning(false);
    setStatus("Camera off");
  }, [answerText, interviewActive, questionIndex, questions, releaseResources]);

  useEffect(
    () => () => {
      window.speechSynthesis?.cancel();
      recognitionRef.current?.abort();
      releaseResources();
    },
    [releaseResources]
  );

  const startSession = async (): Promise<boolean> => {
    if (starting || running) return false;
    setStarting(true);
    setError(null);
    setSummary(null);
    setMetrics({ eye: 0, posture: 0 });
    samplesRef.current = { eye: [], posture: [] };
    momentsRef.current = [];
    droppedRef.current = { eye: false, posture: false };
    setStatus("Requesting camera");

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("Camera access requires HTTPS or localhost.");
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: 1280, height: 720 },
        audio: false,
      });
      streamRef.current = stream;
      if (!videoRef.current) throw new Error("Video preview could not be started.");
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
      setStatus("Loading on-device models");

      const { FaceLandmarker, FilesetResolver, PoseLandmarker } = await import(
        "@mediapipe/tasks-vision"
      );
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
        if (
          !video ||
          video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA ||
          !faceRef.current ||
          !poseRef.current
        ) {
          rafRef.current = requestAnimationFrame(loop);
          return;
        }
        const now = performance.now();
        const faceResult = faceRef.current.detectForVideo(video, now);
        const poseResult = poseRef.current.detectForVideo(video, now);
        const eye = scoreFace(faceResult.faceLandmarks[0]);
        const posture = scorePose(poseResult.landmarks[0]);
        samplesRef.current.eye.push(eye);
        samplesRef.current.posture.push(posture);
        setMetrics({ eye, posture });

        const elapsed = (Date.now() - startAtRef.current) / 1000;
        const addMoment = (key: "eye" | "posture", label: string, value: number) => {
          const dropped = value < 60;
          if (dropped && !droppedRef.current[key]) {
            momentsRef.current.push({
              time: formatTime(elapsed),
              kind: label,
              detail: `${label} dropped below 60%`,
            });
          }
          droppedRef.current[key] = dropped;
        };
        addMoment("eye", "Eye contact", eye);
        addMoment("posture", "Posture", posture);
        rafRef.current = requestAnimationFrame(loop);
      };
      rafRef.current = requestAnimationFrame(loop);
      return true;
    } catch (cause) {
      releaseResources();
      setRunning(false);
      setStatus("Camera off");
      setError(cause instanceof Error ? cause.message : "Could not start the practice session.");
      return false;
    } finally {
      setStarting(false);
    }
  };

  const generateInterview = async () => {
    if (!resumeFile || !jobRole.trim() || generating) return;
    if (resumeFile.size > 5 * 1024 * 1024) {
      setInterviewError("Please upload a PDF smaller than 5 MB.");
      return;
    }
    setGenerating(true);
    setInterviewError(null);
    setQuestions([]);
    setSummary(null);

    try {
      const formData = new FormData();
      formData.append("file", resumeFile);
      formData.append("job_role", jobRole.trim());
      const response = await fetch(`${API_URL}/upload-resume`, {
        method: "POST",
        body: formData,
      });
      const contentType = response.headers.get("content-type") ?? "";
      const responseText = await response.text();
      let payload: { detail?: unknown; questions?: unknown } = {};
      if (contentType.includes("application/json")) {
        try {
          payload = JSON.parse(responseText) as typeof payload;
        } catch {
          throw new Error("The AI server returned an unexpected response. Please try again.");
        }
      }
      if (!response.ok) {
        const detail =
          typeof payload.detail === "string"
            ? payload.detail
            : `The AI server returned HTTP ${response.status}. Wait a few seconds and try again.`;
        throw new Error(detail);
      }
      if (!contentType.includes("application/json")) {
        throw new Error(
          "The AI server is waking up or unavailable. Wait 20 seconds and try again."
        );
      }
      const returnedQuestions = payload.questions;
      if (
        !Array.isArray(returnedQuestions) ||
        returnedQuestions.length !== 5 ||
        returnedQuestions.some((item) => typeof item?.question !== "string")
      ) {
        throw new Error("Could not parse five questions from the server response.");
      }
      setQuestions(returnedQuestions as InterviewQuestion[]);
      setQuestionIndex(0);
      answersRef.current = [];
      setAnswerText("");
      setSetupExpanded(false);
    } catch (cause) {
      const message =
        cause instanceof Error ? cause.message : "Could not generate interview questions.";
      setInterviewError(
        cause instanceof TypeError
          ? "Could not reach the AI server. It may be waking up—please wait 20–30 seconds and try again."
          : message
      );
    } finally {
      setGenerating(false);
    }
  };

  const startInterview = async () => {
    if (questions.length !== 5) return;
    const ready = await startSession();
    if (!ready) return;
    answersRef.current = [];
    setQuestionIndex(0);
    setAnswerText("");
    interviewStartAtRef.current = Date.now();
    setInterviewActive(true);
  };

  const nextQuestion = () => {
    const currentQuestion = questions[questionIndex];
    if (!currentQuestion) return;
    const updated = [...answersRef.current];
    updated[questionIndex] = {
      question: currentQuestion.question,
      answer: answerText.trim(),
    };
    answersRef.current = updated;
    setAnswerText("");
    if (questionIndex < questions.length - 1) {
      setQuestionIndex((current) => current + 1);
    } else {
      stopSession();
    }
  };

  useEffect(() => {
    if (!interviewActive || !questions[questionIndex]) return;
    const question = questions[questionIndex].question;
    window.speechSynthesis?.cancel();
    if ("speechSynthesis" in window) {
      window.speechSynthesis.speak(new SpeechSynthesisUtterance(question));
    }

    const speechWindow = window as SpeechRecognitionWindow;
    const Recognition = speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
    if (!Recognition) {
      setRecognitionStatus("Voice recognition unavailable · type your answer below");
      return () => window.speechSynthesis?.cancel();
    }

    const recognition = new Recognition();
    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.onstart = () => setRecognitionStatus("Listening · speak your answer");
    recognition.onerror = () => {
      if (recognitionRef.current === recognition)
        setRecognitionStatus("Microphone unavailable · type your answer below");
    };
    recognition.onend = () => {
      if (recognitionRef.current === recognition)
        setRecognitionStatus("Listening paused · you can type or continue");
    };
    recognition.onresult = (event) => {
      if (recognitionRef.current !== recognition) return;
      const recognized = Array.from(
        { length: event.results.length },
        (_, index) => event.results[index][0].transcript
      )
        .join(" ")
        .trim();
      setAnswerText(recognized);
    };
    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      setRecognitionStatus("Microphone unavailable · type your answer below");
    }

    return () => {
      window.speechSynthesis?.cancel();
      try {
        recognition.stop();
      } catch {
        // Recognition may already have stopped.
      }
      if (recognitionRef.current === recognition) recognitionRef.current = null;
    };
  }, [interviewActive, questionIndex, questions]);

  const liveCue = !running
    ? null
    : metrics.eye < 60
      ? "Bring your gaze back toward the camera lens"
      : metrics.posture < 60
        ? "Level your shoulders and sit upright"
        : "Steady presence · keep going";

  const overallReadiness = summary ? Math.round((summary.eye + summary.posture) / 2) : 0;

  return (
    <div className="min-h-screen bg-[#FAFAF7] text-[#111315]">
      <header className="border-b border-[#E4E6EB] bg-[#FAFAF7]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
          <div className="flex items-center gap-6">
            <Brand />
            <span className="hidden h-4 w-px bg-[#E4E6EB] sm:block" aria-hidden="true" />
            <span className="hidden font-mono text-xs text-[#525866] sm:block">
              Practice Room
            </span>
          </div>
          <Link
            href="/"
            className="text-sm font-medium text-[#525866] transition hover:text-[#111315]"
          >
            ← Home
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
        <div className="mb-6">
          <h1 className="font-display text-3xl font-bold tracking-[-0.03em] text-[#111315]">
            Mock interview session
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-[#525866]">
            Your webcam stays strictly inside this browser and is never recorded or uploaded.
          </p>
        </div>

        {/* Setup Bar — collapses cleanly once questions are ready */}
        <section className="mb-6 border border-[#E4E6EB] bg-white">
          {!setupExpanded && questions.length === 5 ? (
            <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5">
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <span className="h-2 w-2 bg-[#10B981]" aria-hidden="true" />
                <span className="font-medium text-[#111315]">
                  {resumeFile?.name ?? "Resume.pdf"}
                </span>
                <span className="text-[#E4E6EB]">/</span>
                <span className="text-[#525866]">{jobRole}</span>
                <span className="font-mono text-xs text-[#10B981]">5 questions ready</span>
              </div>
              <button
                type="button"
                disabled={running}
                onClick={() => setSetupExpanded(true)}
                className="border border-[#E4E6EB] px-3 py-1.5 text-xs font-medium text-[#111315] transition hover:border-[#111315] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Change resume / role
              </button>
            </div>
          ) : (
            <div className="p-5 sm:p-6">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#111315]">
                    Interview setup
                  </h2>
                  <p className="mt-0.5 text-xs text-[#525866]">
                    PDF text is sent to Gemini to generate five role-specific questions.
                  </p>
                </div>
                {questions.length === 5 && (
                  <button
                    type="button"
                    onClick={() => setSetupExpanded(false)}
                    className="text-xs font-medium text-[#525866] hover:text-[#111315]"
                  >
                    Collapse
                  </button>
                )}
              </div>

              <div className="grid gap-4 md:grid-cols-[1fr_1fr_auto] md:items-end">
                <label className="block text-xs font-medium text-[#111315]">
                  Resume PDF (max 5 MB)
                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    disabled={generating || running}
                    onChange={(event) => {
                      setResumeFile(event.target.files?.[0] ?? null);
                      setQuestions([]);
                      setInterviewError(null);
                    }}
                    className="mt-1.5 block w-full rounded-sm border border-[#E4E6EB] bg-[#FAFAF7] px-3 py-2 text-sm text-[#111315] file:mr-3 file:rounded-sm file:border-0 file:bg-[#111315] file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-white"
                  />
                </label>

                <label className="block text-xs font-medium text-[#111315]">
                  Target job role
                  <input
                    value={jobRole}
                    disabled={generating || running}
                    onChange={(event) => {
                      setJobRole(event.target.value);
                      setQuestions([]);
                      setInterviewError(null);
                    }}
                    placeholder="e.g., Software Engineering Intern"
                    className="mt-1.5 block w-full rounded-sm border border-[#E4E6EB] bg-[#FAFAF7] px-3 py-2.5 text-sm text-[#111315] outline-none transition placeholder:text-[#8A919E] focus:border-[#111315] focus:bg-white"
                  />
                </label>

                <button
                  type="button"
                  onClick={generateInterview}
                  disabled={!resumeFile || !jobRole.trim() || generating || running}
                  className="rounded-sm bg-[#111315] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#272B30] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {generating ? "Generating…" : "Generate 5 questions"}
                </button>
              </div>

              {generating && (
                <p role="status" className="mt-3 font-mono text-xs text-[#525866]">
                  Parsing PDF and generating tailored questions… (first request can take ~30s while the server wakes up)
                </p>
              )}
              {interviewError && (
                <p
                  role="alert"
                  className="mt-3 border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800"
                >
                  {interviewError}
                </p>
              )}
            </div>
          )}
        </section>

        {/* Main 2-column Practice Workspace */}
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.65fr)_minmax(270px,0.85fr)]">
          <section className="overflow-hidden border border-[#E4E6EB] bg-white">
            <div className="relative aspect-video bg-[#111315]">
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className="h-full w-full scale-x-[-1] object-cover"
              />

              {/* Viewfinder corner brackets */}
              <div className="pointer-events-none absolute inset-5">
                <span className="absolute left-0 top-0 h-4 w-4 border-l-2 border-t-2 border-white/30" />
                <span className="absolute right-0 top-0 h-4 w-4 border-r-2 border-t-2 border-white/30" />
                <span className="absolute bottom-0 left-0 h-4 w-4 border-b-2 border-l-2 border-white/30" />
                <span className="absolute bottom-0 right-0 h-4 w-4 border-b-2 border-r-2 border-white/30" />
              </div>

              {!running && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#111315] px-8 text-center text-white">
                  <p className="font-display text-lg font-semibold">Camera preview</p>
                  <p className="mt-1.5 max-w-sm text-sm text-[#9CA3AF]">
                    {questions.length === 5
                      ? "Your five questions are ready. Start when you are seated and facing the lens."
                      : "Upload your resume and enter a role above to unlock the live session."}
                  </p>
                </div>
              )}

              <div className="absolute left-4 top-4 inline-flex items-center gap-2 border border-white/15 bg-[#111315]/85 px-2.5 py-1 font-mono text-xs text-white">
                <span
                  className={`h-2 w-2 ${running ? "bg-[#10B981]" : "bg-[#6B7280]"}`}
                />
                {status}
              </div>

              {liveCue && (
                <div className="absolute bottom-4 left-4 border border-white/15 bg-[#111315]/85 px-3 py-1.5 font-mono text-xs text-white">
                  {liveCue}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-4 border-t border-[#E4E6EB] bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-[#111315]">
                  {running
                    ? "Live interview in progress"
                    : questions.length === 5
                      ? "Ready to begin"
                      : "Complete setup above to begin"}
                </p>
                <p className="mt-0.5 text-xs text-[#525866]">
                  Local browser processing only. No video is saved.
                </p>
              </div>
              <button
                type="button"
                onClick={running ? stopSession : startInterview}
                disabled={starting || (!running && questions.length !== 5)}
                className={`rounded-sm px-5 py-2.5 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-40 ${
                  running
                    ? "bg-rose-600 hover:bg-rose-700"
                    : "bg-[#111315] hover:bg-[#272B30]"
                }`}
              >
                {running
                  ? "End interview"
                  : starting
                    ? "Starting camera…"
                    : "Start Live Interview"}
              </button>
            </div>
          </section>

          {/* Right Telemetry Sidebar */}
          <aside className="flex flex-col gap-4">
            <RingMetricCard
              title="Eye contact"
              value={metrics.eye}
              description="Facing and looking toward the camera lens"
              active={running}
            />
            <RingMetricCard
              title="Posture"
              value={metrics.posture}
              description="Shoulders level and torso upright"
              active={running}
            />
            {error && (
              <div
                role="alert"
                className="border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
              >
                <p className="font-semibold">Camera error</p>
                <p className="mt-1 text-xs leading-5">{error}</p>
              </div>
            )}
          </aside>
        </div>

        {/* Active Question Card */}
        {interviewActive && questions[questionIndex] && (
          <section className="mt-6 border border-[#111315] bg-white p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <span className="font-mono text-xs font-medium text-[#525866]">
                Question {questionIndex + 1} / {questions.length}
              </span>
              <span className="border border-[#E4E6EB] bg-[#FAFAF7] px-2.5 py-1 font-mono text-xs capitalize text-[#111315]">
                {questions[questionIndex].type.replaceAll("_", " ")}
              </span>
            </div>

            <div className="mb-5 h-1 w-full bg-[#E4E6EB]">
              <div
                className="h-full bg-[#10B981] transition-all duration-300"
                style={{ width: `${((questionIndex + 1) / questions.length) * 100}%` }}
              />
            </div>

            <h2 className="font-display text-xl font-bold leading-snug text-[#111315] sm:text-2xl">
              {questions[questionIndex].question}
            </h2>

            <div className="mt-5 flex items-center gap-2 font-mono text-xs text-[#525866]" aria-live="polite">
              <span
                className={`h-2 w-2 ${
                  recognitionStatus.startsWith("Listening ·") ? "bg-[#10B981]" : "bg-[#9CA3AF]"
                }`}
              />
              {recognitionStatus}
            </div>

            <label
              className="mt-4 block text-xs font-medium text-[#111315]"
              htmlFor="answer-transcript"
            >
              Live answer transcript{" "}
              <span className="font-normal text-[#525866]">
                (editable if your mic misses a word)
              </span>
            </label>
            <textarea
              id="answer-transcript"
              rows={4}
              value={answerText}
              onChange={(event) => setAnswerText(event.target.value)}
              placeholder="Your spoken answer will appear here…"
              className="mt-1.5 block w-full resize-y rounded-sm border border-[#E4E6EB] bg-[#FAFAF7] p-3.5 text-sm leading-relaxed text-[#111315] outline-none transition focus:border-[#111315] focus:bg-white"
            />

            <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
              <p className="max-w-xl text-xs text-[#525866]">
                Transcript stays in this browser for your end-of-session summary.
              </p>
              <button
                type="button"
                onClick={nextQuestion}
                className="rounded-sm bg-[#111315] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#272B30]"
              >
                {questionIndex === questions.length - 1 ? "Finish & view summary" : "Next question →"}
              </button>
            </div>
          </section>
        )}

        {/* Session Summary */}
        {summary && (
          <section className="mt-6 border border-[#E4E6EB] bg-white p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E4E6EB] pb-5">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#111315]">
                  Session summary
                </h2>
                <p className="mt-1 text-sm text-[#525866]">
                  {overallReadiness >= 80
                    ? "Strong delivery — meets the 80% Green Flag readiness threshold."
                    : "Review the timestamps below to sharpen your presence before the next round."}
                </p>
              </div>
              <div className="flex items-center gap-3 font-mono text-xs">
                <span className="border border-[#E4E6EB] bg-[#FAFAF7] px-3 py-1.5 text-[#111315]">
                  Duration {summary.duration}
                </span>
                {overallReadiness >= 80 && (
                  <span className="bg-[#10B981] px-3 py-1.5 font-semibold text-white">
                    Green Flag · {overallReadiness}%
                  </span>
                )}
              </div>
            </div>

            <div className="mt-6 grid border-t border-l border-[#E4E6EB] sm:grid-cols-2 xl:grid-cols-4">
              <SummaryCell label="Average eye contact" value={`${summary.eye}%`} />
              <SummaryCell label="Average posture" value={`${summary.posture}%`} />
              <SummaryCell label="Speaking pace" value={`${summary.wpm} WPM`} />
              <SummaryCell label="Filler words" value={`${summary.fillerCount}`} />
            </div>

            <div className="mt-8">
              <h3 className="font-display text-base font-semibold text-[#111315]">
                Moments to revisit
              </h3>
              {summary.moments.length ? (
                <ul className="mt-3 divide-y divide-[#E4E6EB] border-y border-[#E4E6EB]">
                  {summary.moments.map((moment, index) => (
                    <li
                      key={`${moment.time}-${moment.kind}-${index}`}
                      className="flex flex-wrap items-center gap-4 py-3 text-sm"
                    >
                      <span className="bg-[#FAFAF7] px-2 py-0.5 font-mono text-xs text-[#111315]">
                        {moment.time}
                      </span>
                      <span className="font-medium text-[#111315]">{moment.kind}</span>
                      <span className="text-[#525866]">{moment.detail}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-[#525866]">
                  No drops below 60% were detected during this session.
                </p>
              )}
            </div>

            <div className="mt-8">
              <h3 className="font-display text-base font-semibold text-[#111315]">
                Interview transcript
              </h3>
              {summary.transcript.length ? (
                <ol className="mt-3 space-y-3">
                  {summary.transcript.map((entry, index) => (
                    <li
                      key={`${index}-${entry.question}`}
                      className="border border-[#E4E6EB] bg-[#FAFAF7] p-4"
                    >
                      <p className="font-mono text-xs text-[#525866]">
                        Question {index + 1}
                      </p>
                      <p className="mt-1 font-medium text-[#111315]">{entry.question}</p>
                      <p className="mt-2.5 whitespace-pre-wrap text-sm leading-relaxed text-[#525866]">
                        {entry.answer || "No answer transcript captured."}
                      </p>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-2 text-sm text-[#525866]">No answers were captured.</p>
              )}
            </div>
          </section>
        )}

        <p className="mt-8 text-xs text-[#525866]">
          Scores are rough practice estimates based on visible landmarks and are not a measure of ability.
        </p>
      </main>
    </div>
  );
}

function RingMetricCard({
  title,
  value,
  description,
  active,
}: {
  title: string;
  value: number;
  description: string;
  active: boolean;
}) {
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;
  const strokeColor = !active
    ? "#D1D5DB"
    : value >= 75
      ? "#10B981"
      : value >= 60
        ? "#D97706"
        : "#DC2626";

  return (
    <div className="border border-[#E4E6EB] bg-white p-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#525866]">{title}</p>
          <p className="mt-1 font-mono text-3xl font-semibold text-[#111315]">
            {value}
            <span className="text-lg text-[#8A919E]">%</span>
          </p>
        </div>
        <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64" aria-hidden="true">
          <circle
            cx="32"
            cy="32"
            r={radius}
            fill="none"
            stroke="#E4E6EB"
            strokeWidth="4"
          />
          <circle
            cx="32"
            cy="32"
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth="4"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-300"
          />
        </svg>
      </div>
      <p className="mt-3 text-xs leading-5 text-[#525866]">{description}</p>
    </div>
  );
}

function SummaryCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-r border-b border-[#E4E6EB] bg-[#FAFAF7] p-5">
      <p className="text-xs font-medium text-[#525866]">{label}</p>
      <p className="mt-2 font-mono text-2xl font-semibold text-[#111315]">{value}</p>
    </div>
  );
}