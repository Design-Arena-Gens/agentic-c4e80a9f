## Agentic Video Automation Assistant

Convert long-form videos into vertical clips engineered for YouTube Shorts, Instagram Reels, and Facebook Reels. The pipeline:

- Detects hook-worthy segments via Whisper transcription + audio energy scoring
- Generates 15–20s, 30–40s, and 50–60s clips
- Burns bold subtitles, reframes to 9:16, and loudness-normalizes audio
- Produces captions, SEO descriptions, hashtag packs, and posting schedules
- Bundles exports into `/YouTube`, `/Instagram`, and `/Facebook` folders and zips them for download

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the dev server:
   ```bash
   npm run dev
   ```
3. Visit [http://localhost:3000](http://localhost:3000) and upload your long-form video (MP4/MOV/MKV).

### Requirements

- Node.js 18+
- FFmpeg available via the bundled `@ffmpeg-installer/ffmpeg`
- CPU capable of running `@xenova/transformers` Whisper Small (first run downloads weights to cache)

## Production Build

```bash
npm run build
npm run start
```

## Deployment

The app is optimized for Vercel. Ensure `@xenova/transformers` weights are cached or persisted between builds for faster cold starts. Deployed instance should expose `/api/process` as a Node.js runtime function (already configured via `export const runtime = "nodejs"`).
