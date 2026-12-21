import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join, basename } from "node:path";
import { chromium } from "playwright-core";

const ASSETS_DIR = join(process.cwd(), "docs", "thesis", "assets");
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

async function main() {
  const mmdFiles = readdirSync(ASSETS_DIR)
    .filter((f) => f.endsWith(".mmd"))
    .sort();

  console.log(`Rendering ${mmdFiles.length} Mermaid diagrams to PNG...`);
  const browser = await chromium.launch({
    executablePath: findBrowser(),
    headless: true,
    args: ["--no-sandbox"],
  });

  try {
    const context = await browser.newContext({
      viewport: { width: 1400, height: 1000 },
      deviceScaleFactor: 2,
    });
    const page = await context.newPage();

    for (const file of mmdFiles) {
      const mmdPath = join(ASSETS_DIR, file);
      const pngPath = join(ASSETS_DIR, `${basename(file, ".mmd")}.png`);
      const code = readFileSync(mmdPath, "utf8");

      const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Lao:wght@400;600;700&display=swap" rel="stylesheet" />
<style>
  html, body {
    margin: 0;
    padding: 0;
    background: #ffffff;
    font-family: "Phetsarath OT", "Noto Sans Lao", "Times New Roman", sans-serif;
  }
  #wrap {
    display: inline-block;
    padding: 24px 32px;
    background: #ffffff;
  }
  .mermaid svg {
    font-family: "Phetsarath OT", "Noto Sans Lao", "Times New Roman", sans-serif !important;
  }
</style>
<script src="https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.min.js"></script>
</head>
<body>
  <div id="wrap"><div class="mermaid">${code.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</div></div>
  <script>
    mermaid.initialize({
      startOnLoad: true,
      theme: "default",
      themeVariables: {
        fontFamily: '"Phetsarath OT", "Noto Sans Lao", "Times New Roman", sans-serif',
        fontSize: "15px",
        primaryColor: "#f0fdfa",
        primaryBorderColor: "#0f766e",
        primaryTextColor: "#0f172a",
        lineColor: "#334155"
      },
      flowchart: { htmlLabels: true, curve: "basis" },
      er: { useMaxWidth: false }
    });
  </script>
</body>
</html>`;

      await page.setContent(html, { waitUntil: "networkidle" });
      await page.waitForSelector("#wrap svg", { timeout: 15000 });
      await page.waitForTimeout(300);

      const el = page.locator("#wrap");
      await el.screenshot({ path: pngPath, type: "png" });
      console.log(`  ✓ ${basename(pngPath)}`);
    }
  } finally {
    await browser.close();
  }
  console.log("All diagrams rendered successfully!");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
