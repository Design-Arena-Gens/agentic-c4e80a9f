"use client";

import { FormEvent, useState } from "react";
import type { ProcessingResult, ClipSpec, PlatformPlan } from "@/lib/types";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState<string[]>([]);
  const [result, setResult] = useState<ProcessingResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!file) return;
    setError(null);
    setIsProcessing(true);
    setProgress(["Uploading video...", "Analyzing speech and audio...", "Rendering vertical clips..."]);
    setResult(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("/api/process", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Processing failed");
      }

      const payload = (await response.json()) as ProcessingResult;
      setResult(payload);
      setProgress([
        "Upload complete ✅",
        "Audio + transcript analysis finished ✅",
        "Rendered platform-ready clips ✅",
      ]);
    } catch (err) {
      console.error(err);
      setError("We couldn't process that file. Double-check the format and try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileChange = (nextFile: File | null) => {
    setFile(nextFile);
    setResult(null);
    setProgress([]);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-950 via-zinc-900 to-black text-zinc-100">
      <main className="mx-auto flex max-w-6xl flex-col gap-12 px-6 pb-24 pt-16">
        <header className="flex flex-col gap-4">
          <span className="text-sm font-semibold uppercase tracking-[0.35em] text-fuchsia-400">
            Agentic Video Automation Assistant
          </span>
          <h1 className="text-4xl font-semibold leading-tight md:text-5xl">
            Transform long-form content into scroll-stopping vertical stories.
          </h1>
          <p className="max-w-2xl text-lg text-zinc-300">
            Upload your source video and we&apos;ll generate optimized clips for YouTube Shorts, Instagram Reels, and
            Facebook Reels—complete with subtitles, captions, descriptions, and posting playbooks.
          </p>
        </header>

        <section className="grid gap-10 lg:grid-cols-3">
          <form
            className="lg:col-span-2 rounded-2xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-md"
            onSubmit={handleSubmit}
          >
            <div
              className="flex h-56 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-fuchsia-400/60 bg-black/40 transition hover:border-fuchsia-300/80"
              onDragOver={(event) => {
                event.preventDefault();
              }}
              onDrop={(event) => {
                event.preventDefault();
                const dropped = event.dataTransfer.files?.[0];
                if (dropped) {
                  handleFileChange(dropped);
                }
              }}
              onClick={() => {
                const input = document.getElementById("video-picker") as HTMLInputElement | null;
                input?.click();
              }}
            >
              {file ? (
                <div className="flex flex-col items-center gap-2 text-center">
                  <span className="text-sm uppercase tracking-wide text-fuchsia-300">Video loaded</span>
                  <span className="text-lg font-medium text-white">{file.name}</span>
                  <span className="text-xs text-zinc-400">Click to replace</span>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3 text-center text-zinc-300">
                  <div className="flex items-center gap-3 text-sm uppercase tracking-[0.2em] text-fuchsia-300">
                    Drop Video
                    <span className="text-zinc-600">or</span>
                    Browse
                  </div>
                  <p className="max-w-sm text-sm leading-relaxed text-zinc-400">
                    Upload the long-form source (MP4, MOV, or MKV). We only process files you provide—no external
                    downloads.
                  </p>
                </div>
              )}
              <input
                id="video-picker"
                type="file"
                accept="video/mp4,video/quicktime,video/x-matroska"
                className="hidden"
                onChange={(event) => {
                  const next = event.target.files?.[0];
                  if (next) handleFileChange(next);
                }}
              />
            </div>

            <button
              type="submit"
              disabled={!file || isProcessing}
              className="mt-6 w-full rounded-xl bg-fuchsia-500 px-4 py-4 text-lg font-semibold text-black transition hover:bg-fuchsia-400 disabled:cursor-not-allowed disabled:bg-fuchsia-900/60 disabled:text-zinc-500"
            >
              {isProcessing ? "Building your clips..." : "Generate platform-ready clips"}
            </button>

            {progress.length > 0 && (
              <ul className="mt-6 space-y-2 text-sm text-zinc-300">
                {progress.map((step) => (
                  <li key={step} className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-fuchsia-400" />
                    {step}
                  </li>
                ))}
              </ul>
            )}

            {error && <p className="mt-6 rounded-lg border border-red-500/50 bg-red-500/10 p-4 text-sm text-red-200">{error}</p>}
          </form>

          <aside className="rounded-2xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-md">
            <h2 className="text-lg font-semibold text-white">Automation Blueprint</h2>
            <ul className="mt-4 space-y-3 text-sm text-zinc-300">
              <li>• Detect hooks in the first two seconds.</li>
              <li>• Score energy peaks for emotional spikes.</li>
              <li>• Render 9:16 frames with safe margins.</li>
              <li>• Burn-in bold, mobile-first subtitles.</li>
              <li>• Normalize loudness for on-phone playback.</li>
            </ul>
            <p className="mt-6 text-xs uppercase tracking-[0.2em] text-fuchsia-300">Outputs</p>
            <ul className="mt-2 space-y-2 text-sm text-zinc-300">
              <li>✓ 15–20s, 30–40s, and 50–60s clips</li>
              <li>✓ Captions: hook, emotional, curiosity</li>
              <li>✓ SEO descriptions + hashtag sets</li>
              <li>✓ Posting checklist + timing insights</li>
              <li>✓ Ready-to-download folder bundles</li>
            </ul>
          </aside>
        </section>

        {result && (
          <section className="grid gap-10 lg:grid-cols-2">
            <ClipPanel clips={result.clips} downloadUrl={result.downloadUrl} />
            <StrategyPanel result={result} />
          </section>
        )}
      </main>
    </div>
  );
}

function ClipPanel({ clips, downloadUrl }: { clips: ClipSpec[]; downloadUrl: string }) {
  const ordering: Record<string, number> = { short: 0, medium: 1, long: 2 };
  const sorted = [...clips].sort((a, b) => (ordering[a.targetId] ?? 99) - (ordering[b.targetId] ?? 99));
  return (
    <div className="space-y-6 rounded-2xl border border-white/10 bg-white/5 p-8 shadow-lg backdrop-blur">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-white">Rendered Clips</h2>
          <p className="text-sm text-zinc-300">Hook-first highlights tailored for Shorts, Reels & more.</p>
        </div>
        <a
          href={downloadUrl}
          className="rounded-lg bg-fuchsia-500 px-4 py-2 text-sm font-semibold text-black transition hover:bg-fuchsia-400"
        >
          Download bundle
        </a>
      </div>

      <div className="space-y-4">
        {sorted.map((clip) => (
          <article key={clip.id} className="rounded-xl border border-white/10 bg-black/60 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.2em] text-fuchsia-300">{clip.targetId}</p>
                <h3 className="text-lg font-semibold text-white">{clip.hookText}</h3>
              </div>
              <span className="rounded-full border border-fuchsia-400/40 px-3 py-1 text-xs text-fuchsia-200">
                {Math.round(clip.duration)}s
              </span>
            </div>
            <dl className="mt-4 grid grid-cols-3 gap-2 text-xs text-zinc-400">
              <div>
                <dt className="uppercase tracking-[0.2em] text-zinc-500">Start</dt>
                <dd>{formatTime(clip.start)}</dd>
              </div>
              <div>
                <dt className="uppercase tracking-[0.2em] text-zinc-500">End</dt>
                <dd>{formatTime(clip.end)}</dd>
              </div>
              <div>
                <dt className="uppercase tracking-[0.2em] text-zinc-500">Score</dt>
                <dd>{clip.score.toFixed(2)}</dd>
              </div>
            </dl>
          </article>
        ))}
      </div>
      <p className="text-xs text-zinc-400">
        Folder export structure: <code>/YouTube</code>, <code>/Instagram</code>, <code>/Facebook</code>. Each clip ships
        with burned-in subtitles, 9:16 framing, and mobile-optimized loudness.
      </p>
    </div>
  );
}

function StrategyPanel({ result }: { result: ProcessingResult }) {
  return (
    <div className="space-y-6 rounded-2xl border border-white/10 bg-white/5 p-8 shadow-lg backdrop-blur">
      <div>
        <h2 className="text-xl font-semibold text-white">Publishing Playbook</h2>
        <p className="text-sm text-zinc-300">Captions, descriptions, and timing tuned for virality.</p>
      </div>

      <div className="space-y-4">
        {result.plans.map((plan) => (
          <PlatformCard key={plan.platform} plan={plan} postingTime={result.postingTimes[plan.platform]} />
        ))}
      </div>

      <div>
        <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-fuchsia-300">Final Checklist</h3>
        <ul className="mt-2 space-y-2 text-sm text-zinc-300">
          {result.checklist.map((item) => (
            <li key={item}>✓ {item}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function PlatformCard({ plan, postingTime }: { plan: PlatformPlan; postingTime: string }) {
  return (
    <article className="space-y-3 rounded-xl border border-white/10 bg-black/60 p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold capitalize text-white">{plan.platform}</h3>
        <span className="text-xs uppercase tracking-[0.2em] text-fuchsia-300">{postingTime}</span>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <CaptionBlock title="Hook" content={plan.captions.hook} />
        <CaptionBlock title="Emotional" content={plan.captions.emotional} />
        <CaptionBlock title="Curiosity" content={plan.captions.curiosity} />
      </div>
      <div>
        <h4 className="text-xs uppercase tracking-[0.2em] text-zinc-500">Description</h4>
        <p className="mt-1 whitespace-pre-wrap rounded-lg bg-white/5 p-3 text-sm text-zinc-200">{plan.description}</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <h4 className="text-xs uppercase tracking-[0.2em] text-zinc-500">Hashtags</h4>
          <p className="mt-1 text-xs text-zinc-300">{plan.hashtags.join(" ")}</p>
        </div>
        <div>
          <h4 className="text-xs uppercase tracking-[0.2em] text-zinc-500">Keywords</h4>
          <p className="mt-1 text-xs text-zinc-300">{plan.keywords.join(", ")}</p>
        </div>
      </div>
    </article>
  );
}

function CaptionBlock({ title, content }: { title: string; content: string }) {
  return (
    <div>
      <h4 className="text-xs uppercase tracking-[0.2em] text-zinc-500">{title}</h4>
      <p className="mt-1 rounded-lg bg-white/5 p-3 text-sm text-zinc-100">{content}</p>
    </div>
  );
}

function formatTime(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.round(seconds % 60)
    .toString()
    .padStart(2, "0");
  return `${mins}:${secs}`;
}
