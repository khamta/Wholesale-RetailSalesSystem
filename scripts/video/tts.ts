import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import ffmpegPath from "ffmpeg-static";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import type { VideoScene } from "./storyboard.ts";

export const LAO_VOICE = "lo-LA-KeomanyNeural";

export interface GeneratedAudio {
  sceneId: string;
  filePath: string;
  durationMs: number;
}

function getFfmpeg(): string {
  if (!ffmpegPath || !existsSync(ffmpegPath)) {
    throw new Error(`ffmpeg-static binary not found at: ${ffmpegPath}`);
  }
  return ffmpegPath;
}

export function probeDurationMs(mediaPath: string): number {
  const res = spawnSync(getFfmpeg(), ["-i", mediaPath], {
    encoding: "utf-8",
    windowsHide: true,
  });
  const stderr = res.stderr || "";
  const match = stderr.match(/Duration:\s*(\d{2}):(\d{2}):(\d{2})\.(\d{2})/);
  if (!match) {
    throw new Error(`Could not determine duration for ${mediaPath}:\n${stderr.slice(-400)}`);
  }
  const hours = Number(match[1]);
  const mins = Number(match[2]);
  const secs = Number(match[3]);
  const centis = Number(match[4]);
  return Math.round((hours * 3600 + mins * 60 + secs) * 1000 + centis * 10);
}

function hashText(text: string): string {
  return createHash("sha256").update(`${LAO_VOICE}:${text}`).digest("hex").slice(0, 16);
}

async function synthesizeOne(text: string, outFile: string, retries = 5): Promise<void> {
  for (let attempt = 1; attempt <= retries; attempt++) {
    const tts = new MsEdgeTTS({ connectionTimeoutMs: 20000, synthesisTimeoutMs: 45000 });
    try {
      await tts.setMetadata(LAO_VOICE, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);
      const { audioStream } = tts.toStream(text, { rate: "+4%" });
      const chunks: Buffer[] = [];
      await new Promise<void>((resolve, reject) => {
        audioStream.on("data", (chunk: Buffer) => chunks.push(chunk));
        audioStream.on("end", () => resolve());
        audioStream.on("error", (err: Error) => reject(err));
      });
      const buf = Buffer.concat(chunks);
      if (buf.length < 500) {
        throw new Error(`Synthesized audio too small (${buf.length} bytes)`);
      }
      writeFileSync(outFile, buf);
      tts.close();
      return;
    } catch (err) {
      tts.close();
      if (attempt === retries) throw err;
      await new Promise((r) => setTimeout(r, 1500 * attempt));
    }
  }
}

export async function generateAllNarration(
  scenes: VideoScene[],
  audioDir: string
): Promise<Map<string, GeneratedAudio>> {
  mkdirSync(audioDir, { recursive: true });
  const manifestPath = join(audioDir, "manifest.json");
  let manifest: Record<string, string> = {};
  if (existsSync(manifestPath)) {
    try {
      manifest = JSON.parse(readFileSync(manifestPath, "utf-8"));
    } catch {
      manifest = {};
    }
  }

  const results = new Map<string, GeneratedAudio>();

  for (const scene of scenes) {
    const filePath = join(audioDir, `${scene.id}.mp3`);
    const hash = hashText(scene.narration);

    if (existsSync(filePath) && manifest[scene.id] === hash) {
      const durationMs = probeDurationMs(filePath);
      results.set(scene.id, { sceneId: scene.id, filePath, durationMs });
      console.log(`  [TTS cache] ${scene.id}.mp3 (${(durationMs / 1000).toFixed(2)}s)`);
      continue;
    }

    process.stdout.write(`  [TTS synth] ${scene.id}.mp3 ... `);
    await synthesizeOne(scene.narration, filePath);
    const durationMs = probeDurationMs(filePath);
    manifest[scene.id] = hash;
    writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), "utf-8");
    results.set(scene.id, { sceneId: scene.id, filePath, durationMs });
    console.log(`done (${(durationMs / 1000).toFixed(2)}s)`);
    await new Promise((r) => setTimeout(r, 350));
  }

  return results;
}
