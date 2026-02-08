import { NextResponse } from "next/server";
import { mkdir, writeFile, readdir, stat } from "fs/promises";
import { join } from "path";
import { randomUUID } from "crypto";
import archiver from "archiver";
import { transcribeVideo } from "@/lib/transcribe";
import { computeEnergyProfile } from "@/lib/audio";
import { buildChecklist, buildClipPlan, buildPostingTimes, generatePlatformPlans } from "@/lib/analysis";
import { renderClipForPlatforms } from "@/lib/clipping";
import type { ClipSpec, ProcessingResult, TranscriptSegment } from "@/lib/types";
import { getVideoDuration } from "@/lib/metadata";
import { createWriteStream } from "fs";

const MAX_UPLOAD_BYTES = 1024 * 1024 * 1024;

export const runtime = "nodejs";
export const maxDuration = 300;

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Missing file" }, { status: 400 });
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json({ error: "File too large" }, { status: 413 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const sessionId = randomUUID();
    const sessionRoot = join(process.cwd(), "public", "generated", sessionId);
    await mkdir(sessionRoot, { recursive: true });

    const videoPath = join(sessionRoot, `${sessionId}.mp4`);
    await writeFile(videoPath, buffer);

    const segments = await transcribeVideo(videoPath);
    const energy = await computeEnergyProfile(videoPath);

    const durationTargets = [
      { id: "short", min: 15, max: 20 },
      { id: "medium", min: 30, max: 40 },
      { id: "long", min: 50, max: 60 },
    ];

    let clips = buildClipPlan(segments, energy, durationTargets);
    clips = await ensureClipCoverage(clips, durationTargets, videoPath, segments);

    const renderJobs = clips.map((clip) =>
      renderClipForPlatforms(clip, {
        root: sessionRoot,
        inputPath: videoPath,
        segments: clip.segments,
      })
    );

    await Promise.all(renderJobs);

    const plans = generatePlatformPlans(clips);
    const checklist = buildChecklist();
    const postingTimes = buildPostingTimes();

    const archivePath = join(sessionRoot, "package.zip");
    await createZip(sessionRoot, archivePath);

    const response: ProcessingResult = {
      sessionId,
      clips,
      plans,
      checklist,
      postingTimes,
      downloadUrl: `/generated/${sessionId}/package.zip`,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Processing failed" }, { status: 500 });
  }
}

async function createZip(sourceDir: string, zipPath: string) {
  const output = createWriteStream(zipPath);
  const archive = archiver("zip", { zlib: { level: 9 } });

  const completion = new Promise<void>((resolve, reject) => {
    output.on("close", () => resolve());
    output.on("error", (err) => reject(err));
  });

  archive.pipe(output);

  const entries = await readdir(sourceDir);
  for (const entry of entries) {
    if (entry === "package.zip") continue;
    const entryPath = join(sourceDir, entry);
    const entryStat = await stat(entryPath);
    if (entryStat.isDirectory()) {
      archive.directory(entryPath, entry);
    } else {
      archive.file(entryPath, { name: entry });
    }
  }

  await archive.finalize();
  await completion;
}

async function ensureClipCoverage(
  clips: ClipSpec[],
  targets: { id: string; min: number; max: number }[],
  videoPath: string,
  transcript: TranscriptSegment[]
): Promise<ClipSpec[]> {
  const result = [...clips];
  const duration = await getVideoDuration(videoPath);
  for (const target of targets) {
    if (result.some((clip) => clip.targetId === target.id)) continue;
    const fallback = buildFallbackClip(target, duration, transcript);
    if (fallback) {
      result.push(fallback);
    }
  }
  return result;
}

function buildFallbackClip(
  target: { id: string; min: number; max: number },
  mediaDuration: number,
  segments: TranscriptSegment[]
): ClipSpec | null {
  if (!mediaDuration) return null;
  const window = Math.min(target.max, mediaDuration);
  const start = Math.max(0, (mediaDuration - window) / 2);
  const end = Math.min(mediaDuration, start + window);
  const usableSegments = segments
    .filter((segment) => segment.start < end && segment.end > start)
    .map((segment) => ({
      ...segment,
      start: Math.max(segment.start, start),
      end: Math.min(segment.end, end),
    }));

  return {
    id: randomUUID(),
    targetId: target.id,
    start,
    end,
    duration: end - start,
    score: 0.2,
    hookText: usableSegments[0]?.text ?? "Don't miss this moment",
    segments: usableSegments,
    energy: [],
  };
}
