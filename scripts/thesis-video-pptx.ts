import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import ffmpegPath from "ffmpeg-static";
import { chromium, type Browser } from "playwright-core";
import { PPTX_SCENES, type PptxSlideScene } from "./video/pptx-storyboard.ts";
import { generateAllNarration, probeDurationMs, type GeneratedAudio } from "./video/tts.ts";

const ROOT = process.cwd();
const EXPORT_DIR = join(ROOT, "docs", "thesis", "export");
const PPTX_PATH = join(EXPORT_DIR, "souksamai-store-presentation.pptx");
const TMP_DIR = join(ROOT, "docs", "thesis", "video-pptx-tmp");
const SLIDES_DIR = join(TMP_DIR, "slides");
const AUDIO_DIR = join(TMP_DIR, "audio");
const FRAMES_DIR = join(TMP_DIR, "frames");
const SEG_DIR = join(TMP_DIR, "segments");

const FINAL_VIDEO = join(EXPORT_DIR, "souksamai-store-presentation-guide.mp4");
const FINAL_SRT = join(EXPORT_DIR, "souksamai-store-presentation-guide.srt");
const FINAL_SCRIPT = join(EXPORT_DIR, "souksamai-store-presentation-guide-script.txt");

const CHROME_PATHS = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
];

function findBrowser(): string {
  for (const p of CHROME_PATHS) {
    if (existsSync(p)) return p;
  }
  throw new Error("Chrome or Edge executable not found.");
}

function getFfmpeg(): string {
  if (!ffmpegPath || !existsSync(ffmpegPath)) {
    throw new Error(`ffmpeg binary not found: ${ffmpegPath}`);
  }
  return ffmpegPath;
}

function formatSrtTime(ms: number): string {
  const clamped = Math.max(0, Math.round(ms));
  const h = Math.floor(clamped / 3600000);
  const m = Math.floor((clamped % 3600000) / 60000);
  const s = Math.floor((clamped % 60000) / 1000);
  const millis = clamped % 1000;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")},${String(millis).padStart(3, "0")}`;
}

function exportPptxSlidesIfNeeded(forceExport: boolean) {
  const allExist = PPTX_SCENES.every((s) =>
    existsSync(join(SLIDES_DIR, `slide-${String(s.slideNo).padStart(2, "0")}.png`))
  );
  if (allExist && !forceExport) {
    console.log("  [Slides] Using 28 exported PNG slides in docs/thesis/video-pptx-tmp/slides/");
    return;
  }
  if (!existsSync(PPTX_PATH)) {
    throw new Error(`PPTX file not found: ${PPTX_PATH}`);
  }
  console.log("  [Slides] Exporting PPTX slides to 1920x1080 PNG via PowerPoint...");
  const psScript = `
$pptxPath = "${PPTX_PATH.replace(/"/g, '`"')}"
$outDir = "${SLIDES_DIR.replace(/"/g, '`"')}"
New-Item -ItemType Directory -Force -Path $outDir | Out-Null
$pp = New-Object -ComObject PowerPoint.Application
$pres = $pp.Presentations.Open($pptxPath, -1, 0, 0)
for ($i = 1; $i -le $pres.Slides.Count; $i++) {
  $file = Join-Path $outDir ("slide-{0:D2}.png" -f $i)
  $pres.Slides.Item($i).Export($file, "PNG", 1920, 1080)
}
$pres.Close()
[System.Runtime.Interopservices.Marshal]::ReleaseComObject($pres) | Out-Null
[System.Runtime.Interopservices.Marshal]::ReleaseComObject($pp) | Out-Null
`;
  const res = spawnSync("powershell", ["-NoProfile", "-Command", psScript], {
    encoding: "utf-8",
    windowsHide: true,
  });
  if (res.status !== 0) {
    throw new Error(`PowerPoint export failed:\n${res.stderr || res.stdout}`);
  }
  console.log("  [Slides] Exported 28 slides successfully.");
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildFrameHtml(opts: {
  slideDataUri: string;
  scene: PptxSlideScene;
  subtitleText: string;
  totalSlides: number;
  durationSec: number;
}): string {
  const { slideDataUri, scene, subtitleText, totalSlides, durationSec } = opts;
  const pct = Math.round((scene.slideNo / totalSlides) * 100);
  return `<!DOCTYPE html>
<html lang="lo">
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1920px;
    height: 1080px;
    overflow: hidden;
    background: #0b1220;
    font-family: "Noto Sans Lao", "Phetsarath OT", system-ui, sans-serif;
    position: relative;
  }
  .bg-frame {
    position: absolute;
    inset: 0;
    background: linear-gradient(180deg, #0f172a 0%, #111827 100%);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-between;
    padding: 16px 28px 18px;
  }
  .top-hud {
    width: 100%;
    height: 54px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }
  .tip-pill {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px 20px;
    border-radius: 12px;
    background: rgba(245, 158, 11, 0.14);
    border: 1.5px solid rgba(245, 158, 11, 0.6);
    color: #fef3c7;
    font-size: 19px;
    font-weight: 600;
    max-width: 1320px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .tip-badge {
    background: #d97706;
    color: #ffffff;
    font-size: 15px;
    font-weight: 700;
    padding: 3px 12px;
    border-radius: 999px;
    flex-shrink: 0;
  }
  .meta-pills {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-shrink: 0;
  }
  .chapter-pill {
    background: rgba(15, 118, 110, 0.9);
    border: 1px solid rgba(20, 184, 166, 0.7);
    color: #ffffff;
    font-size: 17px;
    font-weight: 700;
    padding: 7px 16px;
    border-radius: 999px;
  }
  .slide-pill {
    background: rgba(30, 41, 59, 0.95);
    border: 1px solid rgba(148, 163, 184, 0.35);
    color: #e2e8f0;
    font-size: 17px;
    font-weight: 700;
    padding: 7px 16px;
    border-radius: 999px;
  }
  .stage {
    width: 1560px;
    height: 878px;
    border-radius: 14px;
    overflow: hidden;
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.55), 0 0 0 2px rgba(20, 184, 166, 0.35);
    background: #ffffff;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .stage img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    display: block;
  }
  .bottom-hud {
    width: 100%;
    min-height: 92px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
  }
  .subtitle-box {
    background: rgba(15, 23, 42, 0.95);
    color: #ffffff;
    font-size: 25px;
    font-weight: 600;
    line-height: 1.45;
    padding: 12px 32px;
    border-radius: 14px;
    border-left: 6px solid #14b8a6;
    border-top: 1px solid rgba(255, 255, 255, 0.14);
    border-right: 1px solid rgba(255, 255, 255, 0.14);
    border-bottom: 1px solid rgba(255, 255, 255, 0.14);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
    text-align: center;
    max-width: 1680px;
  }
  .progress-track {
    width: 1560px;
    height: 5px;
    border-radius: 999px;
    background: rgba(148, 163, 184, 0.22);
    overflow: hidden;
  }
  .progress-fill {
    width: ${pct}%;
    height: 100%;
    background: linear-gradient(90deg, #14b8a6, #f59e0b);
    border-radius: 999px;
  }
</style>
</head>
<body>
  <div class="bg-frame">
    <div class="top-hud">
      <div class="tip-pill">
        <span class="tip-badge">ວິທີ Present</span>
        <span>${escapeHtml(scene.tipLo)}</span>
      </div>
      <div class="meta-pills">
        <span class="chapter-pill">${escapeHtml(scene.chapter)}</span>
        <span class="slide-pill">Slide ${scene.slideNo} / ${totalSlides} · ~${Math.round(durationSec)}s</span>
      </div>
    </div>
    <div class="stage">
      <img src="${slideDataUri}" alt="Slide ${scene.slideNo}" />
    </div>
    <div class="bottom-hud">
      <div class="subtitle-box">${escapeHtml(subtitleText)}</div>
      <div class="progress-track"><div class="progress-fill"></div></div>
    </div>
  </div>
</body>
</html>`;
}

async function renderSceneFrames(
  browser: Browser,
  scene: PptxSlideScene,
  audio: GeneratedAudio
): Promise<Array<{ framePath: string; durationSec: number }>> {
  const slidePng = join(SLIDES_DIR, `slide-${String(scene.slideNo).padStart(2, "0")}.png`);
  if (!existsSync(slidePng)) {
    throw new Error(`Missing exported slide PNG: ${slidePng}`);
  }
  const slideDataUri = `data:image/png;base64,${readFileSync(slidePng).toString("base64")}`;

  const totalSec = (audio.durationMs + 850) / 1000; // 250ms lead-in + narration + 600ms breath
  const totalWeight = scene.subtitles.reduce((s, c) => s + c.weight, 0) || 1;

  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  const frames: Array<{ framePath: string; durationSec: number }> = [];

  try {
    let allocated = 0;
    for (let i = 0; i < scene.subtitles.length; i++) {
      const cue = scene.subtitles[i];
      const isLast = i === scene.subtitles.length - 1;
      const cueSec = isLast
        ? Math.max(0.5, totalSec - allocated)
        : (cue.weight / totalWeight) * (audio.durationMs / 1000) + (i === 0 ? 0.25 : 0);
      allocated += cueSec;

      const html = buildFrameHtml({
        slideDataUri,
        scene,
        subtitleText: cue.text,
        totalSlides: PPTX_SCENES.length,
        durationSec: totalSec,
      });

      await page.setContent(html, { waitUntil: "load" });
      const framePath = join(FRAMES_DIR, `${scene.id}-cue-${i + 1}.png`);
      await page.screenshot({ path: framePath, type: "png" });
      frames.push({ framePath, durationSec: cueSec });
    }
  } finally {
    await page.close();
  }

  return frames;
}

function encodeSlideSegment(
  scene: PptxSlideScene,
  audio: GeneratedAudio,
  frames: Array<{ framePath: string; durationSec: number }>
): { segPath: string; durationSec: number } {
  const segPath = join(SEG_DIR, `${scene.id}.mp4`);
  const listPath = join(TMP_DIR, `${scene.id}-frames.txt`);

  // ffmpeg concat demuxer format for still images
  const lines: string[] = [];
  for (const f of frames) {
    lines.push(`file '${f.framePath.replace(/\\/g, "/").replace(/'/g, "'\\''")}'`);
    lines.push(`duration ${f.durationSec.toFixed(3)}`);
  }
  // Repeat last frame per ffmpeg concat demuxer requirement
  const last = frames[frames.length - 1];
  lines.push(`file '${last.framePath.replace(/\\/g, "/").replace(/'/g, "'\\''")}'`);
  writeFileSync(listPath, lines.join("\n"), "utf-8");

  const targetSec = (audio.durationMs + 850) / 1000;
  const fadeOutStart = Math.max(0.2, targetSec - 0.35);

  const args = [
    "-y",
    "-f",
    "concat",
    "-safe",
    "0",
    "-i",
    listPath,
    "-i",
    audio.filePath,
    "-filter_complex",
    `[0:v]fps=30,fade=t=in:st=0:d=0.3,fade=t=out:st=${fadeOutStart.toFixed(3)}:d=0.35,format=yuv420p[v];` +
      `[1:a]adelay=250|250,apad=pad_dur=0.7,aresample=48000,aformat=channel_layouts=stereo[a]`,
    "-map",
    "[v]",
    "-map",
    "[a]",
    "-t",
    targetSec.toFixed(3),
    "-c:v",
    "libx264",
    "-preset",
    "medium",
    "-crf",
    "20",
    "-c:a",
    "aac",
    "-b:a",
    "160k",
    "-movflags",
    "+faststart",
    segPath,
  ];

  const res = spawnSync(getFfmpeg(), args, { encoding: "utf-8", windowsHide: true });
  if (res.status !== 0) {
    throw new Error(`FFmpeg segment encode failed for ${scene.id}:\n${res.stderr.slice(-800)}`);
  }

  const actualSec = probeDurationMs(segPath) / 1000;
  console.log(`  [Encoded] ${scene.id}.mp4 (${actualSec.toFixed(2)}s, ${frames.length} cues)`);
  return { segPath, durationSec: actualSec };
}

function concatSegments(segPaths: string[], outPath: string) {
  const listPath = join(TMP_DIR, "concat-list.txt");
  const listContent = segPaths
    .map((p) => `file '${p.replace(/\\/g, "/").replace(/'/g, "'\\''")}'`)
    .join("\n");
  writeFileSync(listPath, listContent, "utf-8");

  const args = [
    "-y",
    "-f",
    "concat",
    "-safe",
    "0",
    "-i",
    listPath,
    "-c",
    "copy",
    "-movflags",
    "+faststart",
    outPath,
  ];

  const res = spawnSync(getFfmpeg(), args, { encoding: "utf-8", windowsHide: true });
  if (res.status !== 0) {
    throw new Error(`FFmpeg concat failed:\n${res.stderr.slice(-800)}`);
  }
}

function writeSrtAndScript(
  segments: Array<{ scene: PptxSlideScene; audio: GeneratedAudio; durationSec: number }>
) {
  let srtIndex = 1;
  let cursorMs = 0;
  const srtLines: string[] = [];
  const scriptLines: string[] = [
    "======================================================================",
    "ຄູ່ມື & ບົດເວົ້າການນຳສະເໜີບົດໂຄງການຈົບຊັ້ນ (PPTX Presentation Script)",
    "ລະບົບຈັດການຖານຂໍ້ມູນ ຮ້ານຂາຍເຄື່ອງສົ່ງ-ຍ່ອຍ ສຸກສະໄໝ (28 Slides)",
    "======================================================================",
    "",
  ];

  for (const seg of segments) {
    scriptLines.push(
      `[${formatSrtTime(cursorMs).slice(0, 8)}] Slide ${String(seg.scene.slideNo).padStart(2, "0")}/28 | ${seg.scene.chapter} — ${seg.scene.titleLo}`
    );
    scriptLines.push(`  💡 ວິທີ Present: ${seg.scene.tipLo}`);
    scriptLines.push(`  🎤 ບົດເວົ້າ: ${seg.scene.narration}`);
    scriptLines.push("");

    const totalWeight = seg.scene.subtitles.reduce((s, c) => s + c.weight, 0) || 1;
    let cueCursor = cursorMs + 250;
    for (const cue of seg.scene.subtitles) {
      const cueDur = Math.round((cue.weight / totalWeight) * seg.audio.durationMs);
      srtLines.push(String(srtIndex++));
      srtLines.push(`${formatSrtTime(cueCursor)} --> ${formatSrtTime(cueCursor + cueDur)}`);
      srtLines.push(cue.text);
      srtLines.push("");
      cueCursor += cueDur;
    }

    cursorMs += Math.round(seg.durationSec * 1000);
  }

  writeFileSync(FINAL_SRT, srtLines.join("\n"), "utf-8");
  writeFileSync(FINAL_SCRIPT, scriptLines.join("\n"), "utf-8");
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const forceExport = args.has("--re-export");

  mkdirSync(SLIDES_DIR, { recursive: true });
  mkdirSync(AUDIO_DIR, { recursive: true });
  mkdirSync(FRAMES_DIR, { recursive: true });
  mkdirSync(SEG_DIR, { recursive: true });
  mkdirSync(EXPORT_DIR, { recursive: true });

  console.log("=== Step 1: Exporting PPTX Slides (28 Slides @ 1920x1080) ===");
  exportPptxSlidesIfNeeded(forceExport);

  console.log("\n=== Step 2: Generating Lao Neural TTS Presentation Voiceover (lo-LA-KeomanyNeural) ===");
  const audioMap = await generateAllNarration(PPTX_SCENES, AUDIO_DIR);
  const totalNarrationSec = Array.from(audioMap.values()).reduce((s, a) => s + a.durationMs, 0) / 1000;
  console.log(`Total narration duration: ${totalNarrationSec.toFixed(1)}s (~${(totalNarrationSec / 60).toFixed(1)} min)`);

  console.log("\n=== Step 3: Rendering Full HD 1080p Presenter Frames & Encoding Segments ===");
  const browser = await chromium.launch({
    executablePath: findBrowser(),
    headless: true,
    args: ["--no-sandbox", "--font-render-hinting=none"],
  });

  const encodedSegments: Array<{
    scene: PptxSlideScene;
    audio: GeneratedAudio;
    segPath: string;
    durationSec: number;
  }> = [];

  try {
    for (const scene of PPTX_SCENES) {
      const audio = audioMap.get(scene.id)!;
      const frames = await renderSceneFrames(browser, scene, audio);
      const { segPath, durationSec } = encodeSlideSegment(scene, audio, frames);
      encodedSegments.push({ scene, audio, segPath, durationSec });
    }
  } finally {
    await browser.close();
  }

  console.log("\n=== Step 4: Assembling Final PPTX Presentation Guide MP4, SRT & Script ===");
  concatSegments(
    encodedSegments.map((s) => s.segPath),
    FINAL_VIDEO
  );
  writeSrtAndScript(encodedSegments);

  const finalDurSec = probeDurationMs(FINAL_VIDEO) / 1000;
  console.log("\n=================================================================");
  console.log(`✓ Final Video : ${FINAL_VIDEO} (${Math.floor(finalDurSec / 60)}m ${(finalDurSec % 60).toFixed(1)}s)`);
  console.log(`✓ Lao SRT     : ${FINAL_SRT}`);
  console.log(`✓ Script TXT  : ${FINAL_SCRIPT}`);
  console.log("=================================================================");
}

main().catch((err) => {
  console.error("PPTX video generation failed:", err);
  process.exit(1);
});
