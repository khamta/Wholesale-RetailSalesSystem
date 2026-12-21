import type { Page } from "playwright-core";
import type { SubtitleCue } from "./storyboard.ts";

const activeSubtitleByPage = new WeakMap<Page, string>();

/**
 * Injects the sleek Lao Subtitle Bar, Chapter Pill, Spotlight Highlight Ring,
 * and Animated Cursor into the live Playwright page so Chromium renders
 * pixel-perfect Lao typography with Noto Sans Lao / Phetsarath OT.
 */
export async function installVideoOverlay(page: Page, chapter: string, titleLo: string) {
  const existingSub = activeSubtitleByPage.get(page) ?? "";
  await page.evaluate(
    ({ chapterText, titleText, initialSub }) => {
      if (document.getElementById("__manual-overlay-style")) return;

      const style = document.createElement("style");
      style.id = "__manual-overlay-style";
      style.textContent = `
        * {
          font-family: "Noto Sans Lao", "Phetsarath OT", system-ui, sans-serif;
        }
        #__manual-chapter-pill {
          position: fixed;
          top: 14px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 2147483640;
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 7px 18px;
          border-radius: 9999px;
          background: rgba(15, 23, 42, 0.88);
          border: 1.5px solid rgba(20, 184, 166, 0.75);
          box-shadow: 0 8px 24px rgba(15, 23, 42, 0.28);
          backdrop-filter: blur(8px);
          pointer-events: none;
          font-family: "Noto Sans Lao", "Phetsarath OT", sans-serif;
        }
        #__manual-chapter-pill .__badge {
          background: #0f766e;
          color: #ffffff;
          font-size: 12px;
          font-weight: 700;
          padding: 2px 10px;
          border-radius: 9999px;
          white-space: nowrap;
        }
        #__manual-chapter-pill .__title {
          color: #f8fafc;
          font-size: 14px;
          font-weight: 600;
          white-space: nowrap;
        }
        #__manual-subtitle-wrap {
          position: fixed;
          bottom: 22px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 2147483641;
          max-width: 1180px;
          width: max-content;
          pointer-events: none;
          transition: opacity 0.25s ease;
        }
        #__manual-subtitle-box {
          background: rgba(15, 23, 42, 0.90);
          color: #ffffff;
          font-family: "Noto Sans Lao", "Phetsarath OT", sans-serif;
          font-size: 21px;
          font-weight: 600;
          line-height: 1.55;
          padding: 12px 26px;
          border-radius: 14px;
          border-left: 5px solid #14b8a6;
          border-right: 1px solid rgba(255, 255, 255, 0.14);
          border-top: 1px solid rgba(255, 255, 255, 0.14);
          border-bottom: 1px solid rgba(255, 255, 255, 0.14);
          box-shadow: 0 12px 32px rgba(0, 0, 0, 0.42);
          text-align: center;
          text-shadow: 0 1px 2px rgba(0, 0, 0, 0.4);
          backdrop-filter: blur(8px);
        }
        #__manual-highlight {
          position: fixed;
          z-index: 2147483638;
          pointer-events: none;
          border: 3px solid #f59e0b;
          border-radius: 10px;
          box-shadow: 0 0 0 4px rgba(245, 158, 11, 0.28), 0 0 22px rgba(245, 158, 11, 0.55);
          background: rgba(245, 158, 11, 0.08);
          transition: all 0.28s cubic-bezier(0.22, 1, 0.36, 1);
          opacity: 0;
          animation: __manualPulse 1.4s ease-in-out infinite;
        }
        #__manual-highlight-tag {
          position: absolute;
          top: -32px;
          left: 0;
          background: #d97706;
          color: #ffffff;
          font-family: "Noto Sans Lao", "Phetsarath OT", sans-serif;
          font-size: 13px;
          font-weight: 700;
          padding: 3px 11px;
          border-radius: 7px;
          white-space: nowrap;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
        }
        #__manual-cursor {
          position: fixed;
          z-index: 2147483645;
          width: 22px;
          height: 22px;
          border-radius: 9999px;
          border: 3px solid #0f766e;
          background: rgba(20, 184, 166, 0.35);
          box-shadow: 0 0 12px rgba(15, 118, 110, 0.65);
          pointer-events: none;
          transform: translate(-50%, -50%);
          transition: left 0.42s cubic-bezier(0.22, 1, 0.36, 1), top 0.42s cubic-bezier(0.22, 1, 0.36, 1), transform 0.15s ease;
          left: -60px;
          top: -60px;
        }
        #__manual-cursor.clicking {
          transform: translate(-50%, -50%) scale(0.7);
          background: rgba(245, 158, 11, 0.85);
          border-color: #f59e0b;
        }
        @keyframes __manualPulse {
          0%, 100% { box-shadow: 0 0 0 4px rgba(245, 158, 11, 0.28), 0 0 18px rgba(245, 158, 11, 0.5); }
          50% { box-shadow: 0 0 0 9px rgba(245, 158, 11, 0.16), 0 0 28px rgba(245, 158, 11, 0.7); }
        }
      `;
      document.head.appendChild(style);

      const pill = document.createElement("div");
      pill.id = "__manual-chapter-pill";
      pill.innerHTML = `<span class="__badge"></span><span class="__title"></span>`;
      (pill.querySelector(".__badge") as HTMLElement).textContent = chapterText;
      (pill.querySelector(".__title") as HTMLElement).textContent = titleText;
      document.body.appendChild(pill);

      const subWrap = document.createElement("div");
      subWrap.id = "__manual-subtitle-wrap";
      subWrap.style.opacity = initialSub ? "1" : "0";
      subWrap.innerHTML = `<div id="__manual-subtitle-box"></div>`;
      if (initialSub) {
        (subWrap.querySelector("#__manual-subtitle-box") as HTMLElement).textContent = initialSub;
      }
      document.body.appendChild(subWrap);

      const hl = document.createElement("div");
      hl.id = "__manual-highlight";
      hl.innerHTML = `<div id="__manual-highlight-tag" style="display:none"></div>`;
      document.body.appendChild(hl);

      const cur = document.createElement("div");
      cur.id = "__manual-cursor";
      document.body.appendChild(cur);
    },
    { chapterText: chapter, titleText: titleLo, initialSub: existingSub }
  );
}

export async function setSubtitle(page: Page, text: string) {
  activeSubtitleByPage.set(page, text);
  await page.evaluate((txt) => {
    const wrap = document.getElementById("__manual-subtitle-wrap");
    const box = document.getElementById("__manual-subtitle-box");
    if (!wrap || !box) return;
    if (!txt) {
      wrap.style.opacity = "0";
      return;
    }
    box.textContent = txt;
    wrap.style.opacity = "1";
  }, text);
}

export async function highlightSelector(page: Page, selector: string, label?: string) {
  const box = await page.locator(selector).first().boundingBox().catch(() => null);
  if (!box || box.width === 0 || box.height === 0) return;
  await page.evaluate(
    ({ rect, lbl }) => {
      const hl = document.getElementById("__manual-highlight");
      const tag = document.getElementById("__manual-highlight-tag");
      const cur = document.getElementById("__manual-cursor");
      if (!hl) return;
      const pad = 6;
      hl.style.left = `${Math.max(2, rect.x - pad)}px`;
      hl.style.top = `${Math.max(2, rect.y - pad)}px`;
      hl.style.width = `${rect.width + pad * 2}px`;
      hl.style.height = `${rect.height + pad * 2}px`;
      hl.style.opacity = "1";

      if (tag) {
        if (lbl) {
          tag.textContent = lbl;
          tag.style.display = "block";
          tag.style.top = rect.y < 50 ? `${rect.height + pad * 2 + 6}px` : "-34px";
        } else {
          tag.style.display = "none";
        }
      }

      if (cur) {
        cur.style.left = `${rect.x + rect.width / 2}px`;
        cur.style.top = `${rect.y + rect.height / 2}px`;
      }
    },
    { rect: box, lbl: label ?? "" }
  );
}

export async function clearHighlight(page: Page) {
  await page.evaluate(() => {
    const hl = document.getElementById("__manual-highlight");
    if (hl) hl.style.opacity = "0";
  });
}

export async function clickWithEffect(page: Page, selector: string, label?: string) {
  await highlightSelector(page, selector, label);
  await page.waitForTimeout(450);
  await page.evaluate(() => {
    const cur = document.getElementById("__manual-cursor");
    if (cur) cur.classList.add("clicking");
  });
  await page.waitForTimeout(160);
  await page.locator(selector).first().click();
  await page.evaluate(() => {
    const cur = document.getElementById("__manual-cursor");
    if (cur) cur.classList.remove("clicking");
  });
  await page.waitForTimeout(250);
}

/**
 * Schedules timed Lao subtitle changes throughout a scene without blocking UI choreography.
 */
export function startSubtitleSchedule(
  page: Page,
  cues: SubtitleCue[],
  audioDurationMs: number
): () => void {
  const totalWeight = cues.reduce((s, c) => s + c.weight, 0) || 1;
  const timers: Array<ReturnType<typeof setTimeout>> = [];
  let offset = 150;

  for (const cue of cues) {
    const delay = offset;
    const t = setTimeout(() => {
      setSubtitle(page, cue.text).catch(() => {});
    }, delay);
    timers.push(t);
    offset += Math.round((cue.weight / totalWeight) * audioDurationMs);
  }

  return () => {
    for (const t of timers) clearTimeout(t);
  };
}

/**
 * Generates a full-screen 16:9 branded HTML card (Intro / Chapter Divider / Outro)
 * matching Souksamai Store's #0f766e Teal & Amber theme.
 */
export function renderBrandedCardHtml(opts: {
  variant: "intro" | "chapter" | "outro";
  chapter: string;
  titleLo: string;
  subtitle?: string;
  badges?: string[];
  subtitleBarText?: string;
}): string {
  const badgesHtml = (opts.badges ?? [])
    .map(
      (b) =>
        `<span style="display:inline-flex;align-items:center;gap:8px;padding:10px 20px;border-radius:9999px;background:rgba(255,255,255,0.12);border:1px solid rgba(255,255,255,0.24);color:#f8fafc;font-size:17px;font-weight:600;backdrop-filter:blur(6px);">${b}</span>`
    )
    .join("");

  const isChapter = opts.variant === "chapter";

  return `<!DOCTYPE html>
<html lang="lo">
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1440px;
    height: 810px;
    overflow: hidden;
    font-family: "Noto Sans Lao", "Phetsarath OT", system-ui, sans-serif;
    background: ${
      isChapter
        ? "linear-gradient(135deg, #0f766e 0%, #115e59 55%, #0f172a 100%)"
        : "linear-gradient(135deg, #0f172a 0%, #115e59 52%, #0f766e 100%)"
    };
    color: #ffffff;
  }
  .grid-bg {
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px);
    background-size: 48px 48px;
  }
  .glow-1 {
    position: absolute;
    width: 520px;
    height: 520px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(20,184,166,0.32) 0%, transparent 70%);
    top: -140px;
    right: -100px;
  }
  .glow-2 {
    position: absolute;
    width: 440px;
    height: 440px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(245,158,11,0.22) 0%, transparent 70%);
    bottom: -120px;
    left: -80px;
  }
  .content {
    position: relative;
    z-index: 2;
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    text-align: center;
    padding: 60px 100px 120px;
    animation: fadeUp 0.7s ease-out both;
  }
  .logo-badge {
    display: inline-flex;
    align-items: center;
    gap: 12px;
    padding: 10px 24px;
    border-radius: 9999px;
    background: rgba(245, 158, 11, 0.18);
    border: 1.5px solid rgba(245, 158, 11, 0.72);
    color: #fde68a;
    font-size: 18px;
    font-weight: 700;
    letter-spacing: 0.4px;
    margin-bottom: 28px;
  }
  .accent-line {
    width: 110px;
    height: 5px;
    border-radius: 9999px;
    background: linear-gradient(90deg, #14b8a6, #f59e0b);
    margin: 26px 0;
  }
  h1 {
    font-size: ${isChapter ? "56px" : "48px"};
    font-weight: 800;
    line-height: 1.35;
    max-width: 1160px;
    text-shadow: 0 4px 20px rgba(0, 0, 0, 0.35);
  }
  .subtitle {
    margin-top: 12px;
    font-size: 26px;
    font-weight: 500;
    color: #ccfbf1;
    max-width: 980px;
    line-height: 1.5;
  }
  .badges {
    margin-top: 38px;
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 14px;
    max-width: 1160px;
  }
  .store-footer {
    position: absolute;
    top: 28px;
    left: 44px;
    z-index: 3;
    display: flex;
    align-items: center;
    gap: 12px;
    font-size: 16px;
    font-weight: 700;
    color: rgba(255, 255, 255, 0.85);
  }
  .store-dot {
    width: 12px;
    height: 12px;
    border-radius: 4px;
    background: #f59e0b;
  }
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(18px); }
    to { opacity: 1; transform: translateY(0); }
  }
</style>
</head>
<body>
  <div class="grid-bg"></div>
  <div class="glow-1"></div>
  <div class="glow-2"></div>
  <div class="store-footer">
    <span class="store-dot"></span>
    <span>ຮ້ານຂາຍເຄື່ອງສົ່ງ-ຍ່ອຍ ສຸກສະໄໝ · Souksamai Store</span>
  </div>
  <div class="content">
    <div class="logo-badge">${opts.chapter}</div>
    <h1>${opts.titleLo}</h1>
    <div class="accent-line"></div>
    ${opts.subtitle ? `<p class="subtitle">${opts.subtitle}</p>` : ""}
    ${badgesHtml ? `<div class="badges">${badgesHtml}</div>` : ""}
  </div>
</body>
</html>`;
}
