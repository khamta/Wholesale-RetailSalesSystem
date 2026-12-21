import { existsSync, mkdirSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { spawn, spawnSync } from "node:child_process";
import ffmpegPath from "ffmpeg-static";
import { chromium, type Browser, type BrowserContext, type Page } from "playwright-core";
import { PrismaClient } from "@prisma/client";
import { VIDEO_SCENES, type VideoScene } from "./video/storyboard.ts";
import { generateAllNarration, probeDurationMs, type GeneratedAudio } from "./video/tts.ts";
import {
  clearHighlight,
  clickWithEffect,
  highlightSelector,
  installVideoOverlay,
  renderBrandedCardHtml,
  startSubtitleSchedule,
} from "./video/overlay.ts";

const TMP_DIR = join(process.cwd(), "docs", "thesis", "video-tmp");
const AUDIO_DIR = join(TMP_DIR, "audio");
const RAW_DIR = join(TMP_DIR, "raw");
const SEG_DIR = join(TMP_DIR, "segments");
const EXPORT_DIR = join(process.cwd(), "docs", "thesis", "export");
const FINAL_VIDEO = join(EXPORT_DIR, "souksamai-store-manual.mp4");
const FINAL_SRT = join(EXPORT_DIR, "souksamai-store-manual.srt");
const FINAL_SCRIPT = join(EXPORT_DIR, "souksamai-store-manual-script.txt");

const VIEWPORT = { width: 1440, height: 810 };
const PORT = 3098;
const FALLBACK_BASE_URL = `http://localhost:${PORT}`;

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

async function waitForServer(url: string, timeoutMs = 45000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.status < 500) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`Next.js server did not respond at ${url} within ${timeoutMs}ms`);
}

function formatSrtTime(ms: number): string {
  const clamped = Math.max(0, Math.round(ms));
  const h = Math.floor(clamped / 3600000);
  const m = Math.floor((clamped % 3600000) / 60000);
  const s = Math.floor((clamped % 60000) / 1000);
  const millis = clamped % 1000;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")},${String(millis).padStart(3, "0")}`;
}

interface RecordedClip {
  scene: VideoScene;
  rawWebm: string;
  activeMs: number;
  audio: GeneratedAudio;
}

async function waitUntilElapsed(startMs: number, targetMs: number, page: Page) {
  const remaining = targetMs - (Date.now() - startMs);
  if (remaining > 50) {
    await page.waitForTimeout(remaining);
  }
}

async function smoothScroll(page: Page, deltaY: number, steps = 12, intervalMs = 65) {
  const perStep = deltaY / steps;
  for (let i = 0; i < steps; i++) {
    await page.evaluate((dy) => window.scrollBy(0, dy), perStep);
    await page.waitForTimeout(intervalMs);
  }
}

async function recordScene(opts: {
  browser: Browser;
  scene: VideoScene;
  audio: GeneratedAudio;
  storageState?: Awaited<ReturnType<BrowserContext["storageState"]>>;
  run: (page: Page, targetMs: number, markReady: () => number) => Promise<void>;
}): Promise<{ clip: RecordedClip; nextState?: Awaited<ReturnType<BrowserContext["storageState"]>> }> {
  const { browser, scene, audio, storageState, run } = opts;
  const targetMs = audio.durationMs + 750; // 250ms lead-in + narration + 500ms breath

  const context = await browser.newContext({
    viewport: VIEWPORT,
    storageState,
    recordVideo: {
      dir: RAW_DIR,
      size: VIEWPORT,
    },
  });

  await context.addCookies([
    { name: "locale", value: "lo", domain: "localhost", path: "/" },
  ]);

  const page = await context.newPage();
  const video = page.video();
  let readyTime = Date.now();
  const markReady = () => {
    readyTime = Date.now();
    return readyTime;
  };

  let stopSubs: (() => void) | null = null;
  let nextState: Awaited<ReturnType<BrowserContext["storageState"]>> | undefined;
  let runError: unknown = null;

  try {
    await run(page, targetMs, () => {
      const t = markReady();
      stopSubs = startSubtitleSchedule(page, scene.subtitles, audio.durationMs);
      return t;
    });
    await waitUntilElapsed(readyTime, targetMs, page);
    if (scene.id === "02-login" || scene.id === "20-staff-rbac") {
      nextState = await context.storageState();
    }
  } catch (err) {
    runError = err;
  } finally {
    if (stopSubs) stopSubs();
  }

  const activeMs = Math.max(targetMs, Date.now() - readyTime);
  await page.close();
  const rawPath = await video?.path();
  await context.close();

  if (runError) {
    throw new Error(`Scene ${scene.id} failed: ${runError instanceof Error ? runError.message : String(runError)}`);
  }

  if (!rawPath || !existsSync(rawPath)) {
    throw new Error(`Failed to record video for scene ${scene.id}`);
  }

  const finalRaw = join(RAW_DIR, `${scene.id}.webm`);
  if (existsSync(finalRaw)) unlinkSync(finalRaw);
  const fs = await import("node:fs");
  fs.renameSync(rawPath, finalRaw);

  console.log(
    `  [Recorded] ${scene.id} | active ${(activeMs / 1000).toFixed(2)}s | audio ${(audio.durationMs / 1000).toFixed(2)}s`
  );

  return {
    clip: { scene, rawWebm: finalRaw, activeMs, audio },
    nextState,
  };
}

async function recordCardScene(
  browser: Browser,
  scene: VideoScene,
  audio: GeneratedAudio,
  variant: "intro" | "chapter" | "outro"
): Promise<RecordedClip> {
  const { clip } = await recordScene({
    browser,
    scene,
    audio,
    run: async (page, targetMs, markReady) => {
      await page.setContent(
        renderBrandedCardHtml({
          variant,
          chapter: scene.chapter,
          titleLo: scene.titleLo,
          subtitle: scene.cardSubtitle,
          badges: scene.cardBadges,
        }),
        { waitUntil: "load" }
      );
      await installVideoOverlay(page, scene.chapter, scene.titleLo);
      // Hide top pill on title/chapter cards since card already has large hero title
      await page.evaluate(() => {
        const pill = document.getElementById("__manual-chapter-pill");
        if (pill) pill.style.display = "none";
      });
      await page.waitForTimeout(250);
      const t0 = markReady();
      await waitUntilElapsed(t0, targetMs, page);
    },
  });
  return clip;
}

function encodeSegment(clip: RecordedClip): { segPath: string; durationSec: number } {
  const segPath = join(SEG_DIR, `${clip.scene.id}.mp4`);
  const webmMs = probeDurationMs(clip.rawWebm);
  const targetSec = (clip.audio.durationMs + 750) / 1000;
  // Trim page-load frames before markReady() while ensuring enough footage remains
  const estimatedTrim = Math.max(0, (webmMs - clip.activeMs) / 1000);
  const maxSafeTrim = Math.max(0, webmMs / 1000 - targetSec + 0.15);
  const trimStartSec = Math.min(estimatedTrim, maxSafeTrim);

  // Use tpad=stop_mode=clone:stop_duration=4 so if WebM ended slightly early on static frame,
  // the last frame holds smoothly until audio finishes cleanly!
  const args = [
    "-y",
    "-ss",
    trimStartSec.toFixed(3),
    "-i",
    clip.rawWebm,
    "-i",
    clip.audio.filePath,
    "-filter_complex",
    `[0:v]scale=1920:1080:flags=lanczos,fps=30,tpad=stop_mode=clone:stop_duration=4,format=yuv420p[v];` +
      `[1:a]adelay=250|250,apad=pad_dur=0.6,aresample=48000,aformat=channel_layouts=stereo[a]`,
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
    throw new Error(`FFmpeg segment encode failed for ${clip.scene.id}:\n${res.stderr.slice(-800)}`);
  }

  const actualSec = probeDurationMs(segPath) / 1000;
  console.log(`  [Encoded ] ${clip.scene.id}.mp4 (${actualSec.toFixed(2)}s, trimmed ${trimStartSec.toFixed(2)}s)`);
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

function writeSrtAndScript(segments: Array<{ scene: VideoScene; audio: GeneratedAudio; durationSec: number }>) {
  let srtIndex = 1;
  let cursorMs = 0;
  const srtLines: string[] = [];
  const scriptLines: string[] = [
    "======================================================================",
    "ບົດບັນຍາຍວີດີໂອຄູ່ມືການນຳໃຊ້ລະບົບ (Lao Narration Script)",
    "ລະບົບຈັດການຖານຂໍ້ມູນ ຮ້ານຂາຍເຄື່ອງສົ່ງ-ຍ່ອຍ ສຸກສະໄໝ",
    "Admin: ທ້າວ ສຸກສະໄໝ ບຸນດາລາ | ພະນັກງານ: ທ້າວ ກະຕ່າຍທອງ ພູດາວົງ",
    "======================================================================",
    "",
  ];

  for (const seg of segments) {
    const startSec = cursorMs / 1000;
    scriptLines.push(`[${formatSrtTime(cursorMs).slice(0, 8)}] ${seg.scene.chapter} — ${seg.scene.titleLo}`);
    scriptLines.push(seg.scene.narration);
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
    void startSec;
  }

  writeFileSync(FINAL_SRT, srtLines.join("\n"), "utf-8");
  writeFileSync(FINAL_SCRIPT, scriptLines.join("\n"), "utf-8");
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const ttsOnly = args.has("--tts-only");
  const assembleOnly = args.has("--assemble-only");

  mkdirSync(AUDIO_DIR, { recursive: true });
  mkdirSync(RAW_DIR, { recursive: true });
  mkdirSync(SEG_DIR, { recursive: true });
  mkdirSync(EXPORT_DIR, { recursive: true });

  console.log("=== Step 1: Generating Lao Neural TTS Narration (lo-LA-KeomanyNeural) ===");
  const audioMap = await generateAllNarration(VIDEO_SCENES, AUDIO_DIR);
  const totalNarrationSec = Array.from(audioMap.values()).reduce((s, a) => s + a.durationMs, 0) / 1000;
  console.log(`Total narration duration: ${totalNarrationSec.toFixed(1)}s (~${(totalNarrationSec / 60).toFixed(1)} min)`);

  if (ttsOnly) {
    console.log("TTS-only mode complete.");
    return;
  }

  const sceneById = new Map(VIDEO_SCENES.map((s) => [s.id, s]));
  const clips: RecordedClip[] = [];

  if (!assembleOnly) {
    console.log("\n=== Step 2: Preparing Database Snapshot & Demo Names ===");
    const prisma = new PrismaClient();

    // Ensure requested user & employee names are present in DB
    await prisma.user.updateMany({
      where: { email: "admin@souksamai.la" },
      data: { name: "ທ້າວ ສຸກສະໄໝ ບຸນດາລາ" },
    });
    await prisma.user.updateMany({
      where: { email: "staff@souksamai.la" },
      data: { name: "ທ້າວ ກະຕ່າຍທອງ ພູດາວົງ" },
    });
    await prisma.employee.updateMany({
      where: { code: "EMP-001" },
      data: { name: "ທ້າວ ສຸກສະໄໝ ບຸນດາລາ" },
    });
    await prisma.employee.updateMany({
      where: { code: "EMP-002" },
      data: { name: "ທ້າວ ກະຕ່າຍທອງ ພູດາວົງ" },
    });

    // Snapshot existing IDs & product stocks so live demo mutations can be restored cleanly
    const existingSaleIds = new Set((await prisma.sale.findMany({ select: { id: true } })).map((x) => x.id));
    const existingPaymentIds = new Set((await prisma.payment.findMany({ select: { id: true } })).map((x) => x.id));
    const existingPoIds = new Set((await prisma.purchaseOrder.findMany({ select: { id: true } })).map((x) => x.id));
    const existingImportIds = new Set((await prisma.stockImport.findMany({ select: { id: true } })).map((x) => x.id));
    const existingAuditIds = new Set((await prisma.auditLog.findMany({ select: { id: true } })).map((x) => x.id));
    const origProducts = await prisma.product.findMany({ select: { id: true, stock: true, costPrice: true } });
    const origSalesDebt = await prisma.sale.findMany({
      select: { id: true, paidAmount: true, debtAmount: true, paymentStatus: true },
    });
    const origPoStatuses = await prisma.purchaseOrder.findMany({ select: { id: true, status: true } });

    let baseUrl = FALLBACK_BASE_URL;
    let server: ReturnType<typeof spawn> | null = null;
    const hasBuild = existsSync(join(process.cwd(), ".next", "BUILD_ID"));

    if (!hasBuild) {
      try {
        const probe = await fetch("http://localhost:3000/login");
        if (probe.status < 500) {
          baseUrl = "http://localhost:3000";
          console.log("Reusing running Next.js server at http://localhost:3000");
        }
      } catch {
        // start our own server
      }
    }

    if (!server && baseUrl === FALLBACK_BASE_URL) {
      console.log(`Starting Next.js ${hasBuild ? "production" : "dev"} server on port ${PORT}...`);
      const nextJsBin = join(process.cwd(), "node_modules", "next", "dist", "bin", "next");
      server = spawn(process.execPath, [nextJsBin, hasBuild ? "start" : "dev", "-p", String(PORT)], {
        cwd: process.cwd(),
        stdio: ["ignore", "pipe", "pipe"],
        env: { ...process.env, PORT: String(PORT), AUTH_TRUST_HOST: "true" },
      });
      server.stderr?.on("data", (d) => {
        const msg = d.toString();
        if (!msg.includes("ExperimentalWarning")) process.stderr.write(msg);
      });
    }

    let browser: Browser | null = null;

    try {
      await waitForServer(`${baseUrl}/login`, 60000);
      console.log("\n=== Step 3: Recording 21 Interactive Walkthrough Scenes ===");

      browser = await chromium.launch({
        executablePath: findBrowser(),
        headless: true,
        args: ["--no-sandbox", "--font-render-hinting=none"],
      });

      // Helper to get scene & audio
      const getSA = (id: string) => ({
        scene: sceneById.get(id)!,
        audio: audioMap.get(id)!,
      });

      // 01: Intro Card
      {
        const { scene, audio } = getSA("01-intro");
        clips.push(await recordCardScene(browser, scene, audio, "intro"));
      }

      // 02: Login as Admin (ທ້າວ ສຸກສະໄໝ ບຸນດາລາ)
      let adminState: Awaited<ReturnType<BrowserContext["storageState"]>> | undefined;
      {
        const { scene, audio } = getSA("02-login");
        const res = await recordScene({
          browser,
          scene,
          audio,
          run: async (page, targetMs, markReady) => {
            await page.goto(`${baseUrl}/login`, { waitUntil: "networkidle" });
            await page.fill("#email", "");
            await page.fill("#password", "");
            await installVideoOverlay(page, scene.chapter, scene.titleLo);
            await page.waitForTimeout(300);
            const t0 = markReady();

            await page.waitForTimeout(700);
            await highlightSelector(page, "#email", "ອີເມວຜູ້ບໍລິຫານ");
            await page.locator("#email").pressSequentially("admin@souksamai.la", { delay: 65 });
            await page.waitForTimeout(450);

            await highlightSelector(page, "#password", "ລະຫັດຜ່ານ");
            await page.locator("#password").pressSequentially("admin1234", { delay: 75 });
            await page.waitForTimeout(550);

            await clickWithEffect(page, 'button[type="submit"]', "ເຂົ້າສູ່ລະບົບ");
            await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 25000 });
            await page.waitForLoadState("networkidle");
            await installVideoOverlay(page, scene.chapter, scene.titleLo);
            await waitUntilElapsed(t0, targetMs, page);
          },
        });
        clips.push(res.clip);
        adminState = res.nextState;
        if (!adminState?.cookies.some((c) => c.name.includes("session-token"))) {
          throw new Error("Admin login did not produce a NextAuth session-token cookie!");
        }
      }

      // 03: Dashboard & 4-Language Switcher
      {
        const { scene, audio } = getSA("03-dashboard");
        const res = await recordScene({
          browser,
          scene,
          audio,
          storageState: adminState,
          run: async (page, targetMs, markReady) => {
            await page.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
            await installVideoOverlay(page, scene.chapter, scene.titleLo);
            await page.waitForTimeout(250);
            const t0 = markReady();

            // Highlight Admin user name in sidebar bottom-left
            await page.waitForTimeout(600);
            await highlightSelector(page, "aside > div:last-child", "ທ້າວ ສຸກສະໄໝ ບຸນດາລາ (ຜູ້ບໍລິຫານ)");
            await page.waitForTimeout(2600);

            // Highlight 4 KPI Cards
            await highlightSelector(page, "main .grid.gap-4", "KPI 4 ລາຍການແບບ Real-time");
            await page.waitForTimeout(2800);

            // Highlight Recent Sales & Low Stock cards
            await highlightSelector(page, "main .grid.gap-6", "ການຂາຍຫຼ້າສຸດ & ແຈ້ງເຕືອນສະຕັອກຕ່ຳ");
            await page.waitForTimeout(2600);

            // Demo language switcher (EN -> ລາວ)
            await clickWithEffect(page, 'header button:has-text("EN")', "ປ່ຽນພາສາ 4 ພາສາ");
            await page.waitForTimeout(1600);
            await clickWithEffect(page, 'header button:has-text("ລາວ")', "ກັບຄືນພາສາລາວ");
            await clearHighlight(page);
            await waitUntilElapsed(t0, targetMs, page);
          },
        });
        clips.push(res.clip);
      }

      // 04: Chapter 1 Card
      {
        const { scene, audio } = getSA("04-ch1-master");
        clips.push(await recordCardScene(browser, scene, audio, "chapter"));
      }

      // 05: Employees (/employees)
      {
        const { scene, audio } = getSA("05-employees");
        const res = await recordScene({
          browser,
          scene,
          audio,
          storageState: adminState,
          run: async (page, targetMs, markReady) => {
            await page.goto(`${baseUrl}/employees`, { waitUntil: "networkidle" });
            await installVideoOverlay(page, scene.chapter, scene.titleLo);
            await page.waitForTimeout(250);
            const t0 = markReady();

            await page.waitForTimeout(600);
            await highlightSelector(page, 'aside a[href="/employees"]', "1.0 ຂໍ້ມູນພະນັກງານ");
            await page.waitForTimeout(1800);

            await highlightSelector(page, "main table", "ທ້າວ ສຸກສະໄໝ ບຸນດາລາ & ທ້າວ ກະຕ່າຍທອງ ພູດາວົງ");
            await page.waitForTimeout(3200);

            // Open Add Employee modal briefly to demonstrate form
            await clickWithEffect(page, 'main button:has-text("ເພີ່ມໃໝ່")', "ເພີ່ມພະນັກງານໃໝ່");
            await page.waitForTimeout(2600);
            await page.keyboard.press("Escape");
            await clearHighlight(page);
            await waitUntilElapsed(t0, targetMs, page);
          },
        });
        clips.push(res.clip);
      }

      // 06: Customers (/customers)
      {
        const { scene, audio } = getSA("06-customers");
        const res = await recordScene({
          browser,
          scene,
          audio,
          storageState: adminState,
          run: async (page, targetMs, markReady) => {
            await page.goto(`${baseUrl}/customers`, { waitUntil: "networkidle" });
            await installVideoOverlay(page, scene.chapter, scene.titleLo);
            await page.waitForTimeout(250);
            const t0 = markReady();

            await page.waitForTimeout(600);
            await highlightSelector(page, 'aside a[href="/customers"]', "ຂໍ້ມູນລູກຄ້າ");
            await page.waitForTimeout(1600);
            await highlightSelector(page, "main table", "ຖານຂໍ້ມູນລູກຄ້າປະຈຳ & ຮ້ານຄ້າຍ່ອຍ");
            await page.waitForTimeout(3000);
            await clickWithEffect(page, 'main button:has-text("ເພີ່ມໃໝ່")', "ເພີ່ມລູກຄ້າໃໝ່");
            await page.waitForTimeout(2000);
            await page.keyboard.press("Escape");
            await clearHighlight(page);
            await waitUntilElapsed(t0, targetMs, page);
          },
        });
        clips.push(res.clip);
      }

      // 07: Categories (/categories)
      {
        const { scene, audio } = getSA("07-categories");
        const res = await recordScene({
          browser,
          scene,
          audio,
          storageState: adminState,
          run: async (page, targetMs, markReady) => {
            await page.goto(`${baseUrl}/categories`, { waitUntil: "networkidle" });
            await installVideoOverlay(page, scene.chapter, scene.titleLo);
            await page.waitForTimeout(250);
            const t0 = markReady();

            await page.waitForTimeout(600);
            await highlightSelector(page, 'aside a[href="/categories"]', "ປະເພດສິນຄ້າ");
            await page.waitForTimeout(1800);
            await highlightSelector(page, "main table", "ໝວດໝູ່ສິນຄ້າ ແລະ ຈຳນວນລາຍການ");
            await waitUntilElapsed(t0, targetMs, page);
          },
        });
        clips.push(res.clip);
      }

      // 08: Products (/products)
      {
        const { scene, audio } = getSA("08-products");
        const res = await recordScene({
          browser,
          scene,
          audio,
          storageState: adminState,
          run: async (page, targetMs, markReady) => {
            await page.goto(`${baseUrl}/products`, { waitUntil: "networkidle" });
            await installVideoOverlay(page, scene.chapter, scene.titleLo);
            await page.waitForTimeout(250);
            const t0 = markReady();

            await page.waitForTimeout(500);
            await highlightSelector(page, "main table", "ລາຄາທຶນ, ລາຄາສົ່ງ-ຍ່ອຍ & ປ້າຍແຈ້ງເຕືອນສະຕັອກ");
            await page.waitForTimeout(2600);
            await smoothScroll(page, 260, 10, 80);
            await page.waitForTimeout(1600);
            await smoothScroll(page, -260, 8, 60);

            await clickWithEffect(page, 'main button:has-text("ເພີ່ມໃໝ່")', "ຟອມເພີ່ມສິນຄ້າໃໝ່");
            await page.waitForTimeout(2600);
            await page.keyboard.press("Escape");
            await clearHighlight(page);
            await waitUntilElapsed(t0, targetMs, page);
          },
        });
        clips.push(res.clip);
      }

      // 09: Suppliers (/suppliers)
      {
        const { scene, audio } = getSA("09-suppliers");
        const res = await recordScene({
          browser,
          scene,
          audio,
          storageState: adminState,
          run: async (page, targetMs, markReady) => {
            await page.goto(`${baseUrl}/suppliers`, { waitUntil: "networkidle" });
            await installVideoOverlay(page, scene.chapter, scene.titleLo);
            await page.waitForTimeout(250);
            const t0 = markReady();

            await page.waitForTimeout(600);
            await highlightSelector(page, 'aside a[href="/suppliers"]', "ຂໍ້ມູນຜູ້ສະໜອງ");
            await page.waitForTimeout(1800);
            await highlightSelector(page, "main table", "ບໍລິສັດ ແລະ ຕົວແທນຈຳໜ່າຍ");
            await waitUntilElapsed(t0, targetMs, page);
          },
        });
        clips.push(res.clip);
      }

      // 10: Chapter 2 Card
      {
        const { scene, audio } = getSA("10-ch2-transactions");
        clips.push(await recordCardScene(browser, scene, audio, "chapter"));
      }

      // 11: Live Sale Demo (/sales)
      let demoSaleId: string | null = null;
      {
        const { scene, audio } = getSA("11-sales-demo");
        const res = await recordScene({
          browser,
          scene,
          audio,
          storageState: adminState,
          run: async (page, targetMs, markReady) => {
            await page.goto(`${baseUrl}/sales`, { waitUntil: "networkidle" });
            await installVideoOverlay(page, scene.chapter, scene.titleLo);
            await page.waitForTimeout(250);
            const t0 = markReady();

            await page.waitForTimeout(700);
            await clickWithEffect(page, 'main button:has-text("ສ້າງລາຍການຂາຍໃໝ່")', "1. ສ້າງລາຍການຂາຍໃໝ່");
            await page.waitForTimeout(600);

            // Select WHOLESALE
            const modalSelects = page.locator("form select");
            await highlightSelector(page, "form select:nth-of-type(1)", "2. ເລືອກ ຂາຍສົ່ງ");
            await modalSelects.nth(0).selectOption("WHOLESALE");
            await page.waitForTimeout(700);

            // Select customer (first real customer)
            const customerVal = await modalSelects.nth(1).locator("option").nth(1).getAttribute("value");
            if (customerVal) {
              await modalSelects.nth(1).selectOption(customerVal);
            }
            await page.waitForTimeout(700);

            // Add 1st product
            await clickWithEffect(page, 'form button:has-text("ເພີ່ມໃໝ່")', "3. ເພີ່ມສິນຄ້າໃສ່ກະຕ່າ");
            await page.waitForTimeout(600);

            // Select 2nd product & add
            const prod2Val = await modalSelects.nth(2).locator("option").nth(1).getAttribute("value");
            if (prod2Val) {
              await modalSelects.nth(2).selectOption(prod2Val);
              await page.waitForTimeout(450);
              await clickWithEffect(page, 'form button:has-text("ເພີ່ມໃໝ່")', "ເພີ່ມສິນຄ້າລາຍການທີ 2");
            }
            await page.waitForTimeout(900);

            // Highlight cart table & totals
            await highlightSelector(page, "form table", "ລະບົບຄິດໄລ່ລາຄາ ແລະ ຍອດລວມອັດຕະໂນມັດ");
            await page.waitForTimeout(1600);

            // Set note
            await page.locator("form textarea").fill("ຕົວຢ່າງການຂາຍສົ່ງຈາກຄູ່ມືວີດີໂອ");
            await page.waitForTimeout(500);

            // Submit real sale!
            await clickWithEffect(page, 'form button[type="submit"]', "4. ບັນທຶກການຂາຍ & ຕັດສະຕັອກ");
            await page.waitForSelector('form button[type="submit"]', { state: "detached", timeout: 15000 }).catch(() => {});
            await page.waitForTimeout(1000);

            await highlightSelector(page, "main tbody tr:first-child", "ອອກເລກບິນໃໝ່ສຳເລັດ!");
            await waitUntilElapsed(t0, targetMs, page);
          },
        });
        clips.push(res.clip);

        const newestSale = await prisma.sale.findFirst({ orderBy: { createdAt: "desc" } });
        demoSaleId = newestSale?.id ?? null;
      }

      // 12: Live Debt Payment Demo (/payments)
      {
        const { scene, audio } = getSA("12-payments-demo");
        const res = await recordScene({
          browser,
          scene,
          audio,
          storageState: adminState,
          run: async (page, targetMs, markReady) => {
            await page.goto(`${baseUrl}/payments`, { waitUntil: "networkidle" });
            await installVideoOverlay(page, scene.chapter, scene.titleLo);
            await page.waitForTimeout(250);
            const t0 = markReady();

            await page.waitForTimeout(800);
            await highlightSelector(page, "main table:first-of-type", "ລາຍການບິນລູກຄ້າຕິດໜີ້");
            await page.waitForTimeout(2200);

            // Click Receive Payment on first debt invoice
            const receiveBtn = page.locator('main button:has-text("ຮັບຊຳລະໜີ້")').first();
            if ((await receiveBtn.count()) > 0) {
              await clickWithEffect(page, 'main button:has-text("ຮັບຊຳລະໜີ້")', "1. ກົດ ຮັບຊຳລະໜີ້");
              await page.waitForTimeout(900);

              // Enter partial payment 500,000 LAK
              const amtInput = page.locator("form input").first();
              await amtInput.click();
              await amtInput.fill("500000");
              await page.waitForTimeout(800);

              // Choose TRANSFER
              await page.locator("form select").first().selectOption("TRANSFER");
              await page.waitForTimeout(700);
              await page.locator("form textarea").fill("ໂອນຊຳລະໜີ້ບາງສ່ວນຜ່ານ BCEL One");
              await page.waitForTimeout(700);

              await clickWithEffect(page, 'form button[type="submit"]', "2. ບັນທຶກການຮັບຊຳລະໜີ້");
              await page.waitForSelector('form button[type="submit"]', { state: "detached", timeout: 15000 }).catch(() => {});
              await page.waitForTimeout(900);
            }

            await smoothScroll(page, 260, 10, 75);
            await highlightSelector(page, "main .space-y-6 > div:last-child", "ປະຫວັດໃບຮັບເງິນອັບເດດອັດຕະໂນມັດ");
            await waitUntilElapsed(t0, targetMs, page);
          },
        });
        clips.push(res.clip);
      }

      // 13: Live Purchase Order Demo (/purchase-orders)
      {
        const { scene, audio } = getSA("13-po-demo");
        const res = await recordScene({
          browser,
          scene,
          audio,
          storageState: adminState,
          run: async (page, targetMs, markReady) => {
            await page.goto(`${baseUrl}/purchase-orders`, { waitUntil: "networkidle" });
            await installVideoOverlay(page, scene.chapter, scene.titleLo);
            await page.waitForTimeout(250);
            const t0 = markReady();

            await page.waitForTimeout(800);
            await clickWithEffect(page, 'main button:has-text("ສ້າງໃບສັ່ງຊື້")', "1. ສ້າງໃບສັ່ງຊື້");
            await page.waitForTimeout(700);

            await highlightSelector(page, "form select:first-of-type", "2. ເລືອກຜູ້ສະໜອງ");
            await page.waitForTimeout(800);

            // Add product item
            await clickWithEffect(page, 'form button:has-text("ເພີ່ມໃໝ່")', "3. ເພີ່ມສິນຄ້າທີ່ຕ້ອງການສັ່ງ");
            await page.waitForTimeout(900);

            await page.locator("form textarea").fill("ສັ່ງຊື້ສິນຄ້າເພີ່ມສະຕັອກປະຈຳອາທິດ");
            await page.waitForTimeout(700);

            await clickWithEffect(page, 'form button[type="submit"]', "4. ບັນທຶກໃບສັ່ງຊື້");
            await page.waitForSelector('form button[type="submit"]', { state: "detached", timeout: 15000 }).catch(() => {});
            await page.waitForTimeout(1000);

            await highlightSelector(page, "main tbody tr:first-child", "ສ້າງ PO ໃໝ່ໃນສະຖານະ ສັ່ງຊື້ແລ້ວ");
            await waitUntilElapsed(t0, targetMs, page);
          },
        });
        clips.push(res.clip);
      }

      // 14: Live Stock Import Demo (/stock-imports)
      {
        const { scene, audio } = getSA("14-imports-demo");
        const res = await recordScene({
          browser,
          scene,
          audio,
          storageState: adminState,
          run: async (page, targetMs, markReady) => {
            await page.goto(`${baseUrl}/stock-imports`, { waitUntil: "networkidle" });
            await installVideoOverlay(page, scene.chapter, scene.titleLo);
            await page.waitForTimeout(250);
            const t0 = markReady();

            await page.waitForTimeout(800);
            await clickWithEffect(page, 'main button:has-text("ບັນທຶກການນຳເຂົ້າ")', "1. ບັນທຶກການນຳເຂົ້າ");
            await page.waitForTimeout(800);

            // Select the latest pending PO (index 1 in dropdown)
            const poSelect = page.locator("form select").first();
            const poVal = await poSelect.locator("option").nth(1).getAttribute("value");
            if (poVal) {
              await highlightSelector(page, "form select:first-of-type", "2. ເລືອກອ້າງອີງ PO — ດຶງລາຍການອັດຕະໂນມັດ");
              await poSelect.selectOption(poVal);
              await page.waitForTimeout(1400);
            }

            await highlightSelector(page, "form table", "ລາຍການສິນຄ້າຖືກດຶງຈາກ PO ອັດຕະໂນມັດ");
            await page.waitForTimeout(1400);

            await clickWithEffect(page, 'form button[type="submit"]', "3. ບັນທຶກ & ເພີ່ມສະຕັອກທັນທີ");
            await page.waitForSelector('form button[type="submit"]', { state: "detached", timeout: 15000 }).catch(() => {});
            await page.waitForTimeout(1000);

            await highlightSelector(page, "main tbody tr:first-child", "ນຳເຂົ້າສິນຄ້າສຳເລັດ!");
            await waitUntilElapsed(t0, targetMs, page);
          },
        });
        clips.push(res.clip);
      }

      // 15: Chapter 3 Card
      {
        const { scene, audio } = getSA("15-ch3-reports");
        clips.push(await recordCardScene(browser, scene, audio, "chapter"));
      }

      // 16: Reports — Products & Employees
      {
        const { scene, audio } = getSA("16-reports-master");
        const res = await recordScene({
          browser,
          scene,
          audio,
          storageState: adminState,
          run: async (page, targetMs, markReady) => {
            await page.goto(`${baseUrl}/reports/products`, { waitUntil: "networkidle" });
            await installVideoOverlay(page, scene.chapter, scene.titleLo);
            await page.waitForTimeout(250);
            const t0 = markReady();

            await page.waitForTimeout(800);
            await highlightSelector(page, 'main button:has-text("ພິມເອກະສານ")', "ພິມເອກະສານຂະໜາດ A4");
            await page.waitForTimeout(1400);
            await clearHighlight(page);
            await smoothScroll(page, 460, 14, 90);
            await page.waitForTimeout(1800);

            // Switch to Employee report
            await page.goto(`${baseUrl}/reports/employees`, { waitUntil: "networkidle" });
            await installVideoOverlay(page, scene.chapter, "4.1.13 ລາຍງານຂໍ້ມູນພະນັກງານ");
            await page.waitForTimeout(600);
            await highlightSelector(page, "main table", "ທ້າວ ສຸກສະໄໝ ບຸນດາລາ & ທ້າວ ກະຕ່າຍທອງ ພູດາວົງ");
            await waitUntilElapsed(t0, targetMs, page);
          },
        });
        clips.push(res.clip);
      }

      // 17: Reports — Sales & Payments
      {
        const { scene, audio } = getSA("17-reports-sales-payments");
        const res = await recordScene({
          browser,
          scene,
          audio,
          storageState: adminState,
          run: async (page, targetMs, markReady) => {
            await page.goto(`${baseUrl}/reports/sales`, { waitUntil: "networkidle" });
            await installVideoOverlay(page, scene.chapter, scene.titleLo);
            await page.waitForTimeout(250);
            const t0 = markReady();

            await page.waitForTimeout(700);
            await highlightSelector(page, "main form", "ກອງຕາມຊ່ວງວັນທີ & ສະຖານະ");
            await page.waitForTimeout(1800);
            await clearHighlight(page);
            await smoothScroll(page, 280, 10, 80);
            await page.waitForTimeout(1600);

            await page.goto(`${baseUrl}/reports/payments`, { waitUntil: "networkidle" });
            await installVideoOverlay(page, scene.chapter, "4.1.15 ລາຍງານຊຳລະ/ຕິດໜີ້");
            await page.waitForTimeout(700);
            await smoothScroll(page, 420, 14, 95);
            await waitUntilElapsed(t0, targetMs, page);
          },
        });
        clips.push(res.clip);
      }

      // 18: Reports — PO, Income & Expenses
      {
        const { scene, audio } = getSA("18-reports-po-finance");
        const res = await recordScene({
          browser,
          scene,
          audio,
          storageState: adminState,
          run: async (page, targetMs, markReady) => {
            await page.goto(`${baseUrl}/reports/purchase-orders`, { waitUntil: "networkidle" });
            await installVideoOverlay(page, scene.chapter, "4.1.16 ລາຍງານການສັ່ງຊື້ສິນຄ້າ");
            await page.waitForTimeout(250);
            const t0 = markReady();
            await page.waitForTimeout(2600);

            await page.goto(`${baseUrl}/reports/income`, { waitUntil: "networkidle" });
            await installVideoOverlay(page, scene.chapter, "4.1.17 ລາຍງານຂໍ້ມູນລາຍຮັບ");
            await page.waitForTimeout(1200);
            await smoothScroll(page, 220, 8, 70);
            await page.waitForTimeout(1800);

            await page.goto(`${baseUrl}/reports/expenses`, { waitUntil: "networkidle" });
            await installVideoOverlay(page, scene.chapter, "4.1.18 ລາຍງານຂໍ້ມູນລາຍຈ່າຍ");
            await page.waitForTimeout(1200);
            await smoothScroll(page, 220, 8, 70);
            await waitUntilElapsed(t0, targetMs, page);
          },
        });
        clips.push(res.clip);
      }

      // 19: Printable Receipt & Audit Logs
      {
        const { scene, audio } = getSA("19-receipt-audit");
        const targetSaleId =
          demoSaleId ?? (await prisma.sale.findFirst({ orderBy: { saleDate: "desc" } }))?.id;
        const res = await recordScene({
          browser,
          scene,
          audio,
          storageState: adminState,
          run: async (page, targetMs, markReady) => {
            await page.goto(`${baseUrl}/reports/receipts/${targetSaleId}`, { waitUntil: "networkidle" });
            await installVideoOverlay(page, scene.chapter, "4.1.19 ໃບບິນຂາຍສິນຄ້າ / ຊຳລະໜີ້");
            await page.waitForTimeout(250);
            const t0 = markReady();

            await page.waitForTimeout(800);
            await highlightSelector(page, 'main button:has-text("ພິມເອກະສານ")', "ພິມໃບບິນມອບໃຫ້ລູກຄ້າ");
            await page.waitForTimeout(1800);
            await clearHighlight(page);
            await smoothScroll(page, 380, 12, 85);
            await page.waitForTimeout(2400);

            await page.goto(`${baseUrl}/audit-logs`, { waitUntil: "networkidle" });
            await installVideoOverlay(page, scene.chapter, "ປະຫວັດການໃຊ້ງານລະບົບ (Audit Logs)");
            await page.waitForTimeout(700);
            await highlightSelector(page, "main table", "ບັນທຶກທຸກກິດຈະກຳໃນລະບົບອັດຕະໂນມັດ");
            await waitUntilElapsed(t0, targetMs, page);
          },
        });
        clips.push(res.clip);
      }

      // 20: RBAC — Sign Out & Login as Staff (ທ້າວ ກະຕ່າຍທອງ ພູດາວົງ)
      {
        const { scene, audio } = getSA("20-staff-rbac");
        const res = await recordScene({
          browser,
          scene,
          audio,
          storageState: adminState,
          run: async (page, targetMs, markReady) => {
            await page.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
            await installVideoOverlay(page, scene.chapter, scene.titleLo);
            await page.waitForTimeout(250);
            const t0 = markReady();

            await page.waitForTimeout(600);
            await clickWithEffect(page, 'aside button:has-text("ອອກຈາກລະບົບ")', "1. ອອກຈາກລະບົບ");
            await page.waitForURL((u) => u.pathname.startsWith("/login"), { timeout: 25000 });
            await page.waitForLoadState("networkidle");
            await installVideoOverlay(page, scene.chapter, scene.titleLo);

            await page.fill("#email", "");
            await page.fill("#password", "");
            await highlightSelector(page, "#email", "ບັນຊີພະນັກງານ: staff@souksamai.la");
            await page.locator("#email").pressSequentially("staff@souksamai.la", { delay: 55 });
            await page.waitForTimeout(350);
            await highlightSelector(page, "#password", "ລະຫັດຜ່ານພະນັກງານ");
            await page.locator("#password").pressSequentially("staff1234", { delay: 65 });
            await page.waitForTimeout(450);

            await clickWithEffect(page, 'button[type="submit"]', "2. ເຂົ້າສູ່ລະບົບໃນສິດພະນັກງານ");
            await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 25000 });
            await page.waitForLoadState("networkidle");
            await installVideoOverlay(page, scene.chapter, scene.titleLo);

            await page.waitForTimeout(600);
            await highlightSelector(page, "aside > div:last-child", "ທ້າວ ກະຕ່າຍທອງ ພູດາວົງ (ພະນັກງານ)");
            await page.waitForTimeout(2600);
            await highlightSelector(page, "aside nav", "ເມນູຖືກຈຳກັດຕາມສິດພະນັກງານ (RBAC)");
            await waitUntilElapsed(t0, targetMs, page);
          },
        });
        clips.push(res.clip);
      }

      // 21: Outro Card
      {
        const { scene, audio } = getSA("21-outro");
        clips.push(await recordCardScene(browser, scene, audio, "outro"));
      }
    } finally {
      if (browser) await browser.close();
      if (server) {
        server.kill("SIGTERM");
        if (server.pid) {
          spawn("taskkill", ["/pid", String(server.pid), "/f", "/t"], { stdio: "ignore" });
        }
      }

      // Restore database cleanly (remove only temporary demo records created during recording)
      console.log("\n=== Step 4: Restoring Clean Database State ===");
      try {
        const allImports = await prisma.stockImport.findMany({ select: { id: true } });
        for (const imp of allImports) {
          if (!existingImportIds.has(imp.id)) {
            await prisma.stockImport.delete({ where: { id: imp.id } });
          }
        }
        const allPos = await prisma.purchaseOrder.findMany({ select: { id: true } });
        for (const po of allPos) {
          if (!existingPoIds.has(po.id)) {
            await prisma.purchaseOrder.delete({ where: { id: po.id } });
          }
        }
        for (const origPo of origPoStatuses) {
          await prisma.purchaseOrder.update({
            where: { id: origPo.id },
            data: { status: origPo.status },
          });
        }
        const allPayments = await prisma.payment.findMany({ select: { id: true } });
        for (const pay of allPayments) {
          if (!existingPaymentIds.has(pay.id)) {
            await prisma.payment.delete({ where: { id: pay.id } });
          }
        }
        const allSales = await prisma.sale.findMany({ select: { id: true } });
        for (const s of allSales) {
          if (!existingSaleIds.has(s.id)) {
            await prisma.sale.delete({ where: { id: s.id } });
          }
        }
        for (const origS of origSalesDebt) {
          await prisma.sale.update({
            where: { id: origS.id },
            data: {
              paidAmount: origS.paidAmount,
              debtAmount: origS.debtAmount,
              paymentStatus: origS.paymentStatus,
            },
          });
        }
        for (const origP of origProducts) {
          await prisma.product.update({
            where: { id: origP.id },
            data: { stock: origP.stock, costPrice: origP.costPrice },
          });
        }
        const allAudits = await prisma.auditLog.findMany({ select: { id: true } });
        for (const a of allAudits) {
          if (!existingAuditIds.has(a.id)) {
            await prisma.auditLog.delete({ where: { id: a.id } });
          }
        }
        console.log("  ✓ Temporary demo transactions cleaned up; updated user names preserved.");
      } catch (cleanupErr) {
        console.warn("  ! Cleanup warning:", cleanupErr);
      }

      await prisma.$disconnect();
    }
  } else {
    for (const scene of VIDEO_SCENES) {
      const rawWebm = join(RAW_DIR, `${scene.id}.webm`);
      const audio = audioMap.get(scene.id)!;
      clips.push({ scene, rawWebm, activeMs: audio.durationMs + 750, audio });
    }
  }

  console.log("\n=== Step 5: Encoding Full HD 1080p Segments & Assembling Final MP4 ===");
  const encodedSegments: Array<{
    scene: VideoScene;
    audio: GeneratedAudio;
    segPath: string;
    durationSec: number;
  }> = [];

  for (const clip of clips) {
    const { segPath, durationSec } = encodeSegment(clip);
    encodedSegments.push({ scene: clip.scene, audio: clip.audio, segPath, durationSec });
  }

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
  console.error("Video generation failed:", err);
  process.exit(1);
});
