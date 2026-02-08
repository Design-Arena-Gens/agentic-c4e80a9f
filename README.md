# Agentic Video Automation Assistant

This repository hosts a full-stack Next.js application (`web/`) that transforms a long-form video you provide into three viral-ready vertical clips. The workflow:

- Detects hookworthy spikes using Whisper-based transcription and audio-energy scoring.
- Cuts 15–20s, 30–40s, and 50–60s highlights with clean in/out points.
- Burns high-contrast subtitles, reframes to 9:16, and loudness-normalizes for mobile devices.
- Generates platform-specific captions, SEO descriptions, hashtag packs, posting checklists, and timing guidance.
- Exports clips into `/YouTube`, `/Instagram`, and `/Facebook` directories and zips them for download.

## Structure

```
web/
  app/                # Next.js app directory
  lib/                # Video analysis + rendering utilities
  public/             # Static assets (including Inter Bold subtitle font)
```

## Getting Started

```bash
cd web
npm install
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000), upload your source video (MP4/MOV/MKV), and wait for the automation to render your deliverables.

### Requirements

- Node.js 18+
- CPU with enough RAM for `@xenova/transformers` Whisper Small
- FFmpeg (handled automatically via `@ffmpeg-installer/ffmpeg`)

## Production

```bash
cd web
npm run build
npm run start
```

Deployment is tuned for Vercel—`/api/process` runs in the Node.js runtime and writes exports to `public/generated/<session>/`.

## License

MIT
