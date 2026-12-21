import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import YAML from "yaml";
import { chromium } from "playwright-core";
import {
  PDFArray,
  PDFDict,
  PDFDocument,
  PDFName,
  PDFRef,
  PDFString,
  StandardFonts,
  rgb,
} from "pdf-lib";
import type { BriefData, DocBlock } from "./thesis/types.ts";
import { buildChapter1 } from "./thesis/content/ch1-intro.ts";
import { buildChapter2 } from "./thesis/content/ch2-theory.ts";
import { buildChapter3 } from "./thesis/content/ch3-system.ts";
import { buildChapter4 } from "./thesis/content/ch4-manual.ts";
import { buildChapter5 } from "./thesis/content/ch5-back.ts";
import { ABBREVIATIONS, extractFrontMatterLists } from "./thesis/content/front-matter.ts";
import { buildHtmlDiagram, DIAGRAM_CSS } from "./thesis/html-diagrams.ts";

const ROOT = process.cwd();
const ASSETS_DIR = join(ROOT, "docs", "thesis", "assets");
const EXPORT_DIR = join(ROOT, "docs", "thesis", "export");
const BRIEF_PATH = join(ROOT, "PROJECT_BRIEF_TEMPLATE.yaml");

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

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function smartHtml(text: string): string {
  const segments = text.match(/[\u0E80-\u0EFF]+|[^\u0E80-\u0EFF]+/g) ?? [text];
  return segments
    .map((seg) =>
      /[\u0E80-\u0EFF]/.test(seg)
        ? `<span class="lo">${esc(seg)}</span>`
        : `<span class="en">${esc(seg)}</span>`
    )
    .join("");
}

function imgDataUri(absPath: string): string {
  if (!existsSync(absPath)) return "";
  const ext = absPath.toLowerCase().endsWith(".jpg") ? "jpeg" : "png";
  return `data:image/${ext};base64,${readFileSync(absPath).toString("base64")}`;
}

function toRoman(num: number): string {
  const map: Array<[number, string]> = [
    [1000, "m"],
    [900, "cm"],
    [500, "d"],
    [400, "cd"],
    [100, "c"],
    [90, "xc"],
    [50, "l"],
    [40, "xl"],
    [10, "x"],
    [9, "ix"],
    [5, "v"],
    [4, "iv"],
    [1, "i"],
  ];
  let n = num;
  let out = "";
  for (const [val, sym] of map) {
    while (n >= val) {
      out += sym;
      n -= val;
    }
  }
  return out;
}

const SHARED_CSS = `
  @page { size: A4 portrait; margin: 25mm 25mm 25mm 35mm; }
  body { font-family: "Phetsarath OT", "Noto Sans Lao", "Times New Roman", serif; font-size: 12pt; line-height: 1.55; color: #000; margin: 0; }
  .lo { font-family: "Phetsarath OT", "Noto Sans Lao", sans-serif; }
  .en { font-family: "Times New Roman", Times, serif; }
  .bold { font-weight: 700; }
  .center { text-align: center; }
  .right { text-align: right; }
  .indent { text-indent: 12mm; text-align: justify; }
  .list-item { margin: 0 0 2mm 10mm; text-align: justify; }
  .page-break { page-break-before: always; }
  .cover { display: flex; flex-direction: column; min-height: 242mm; justify-content: space-between; text-align: center; }
  .cover img.logo { width: 38mm; height: 38mm; object-fit: contain; margin: 0 auto 6mm; }
  h1 { font-size: 16pt; text-align: center; margin: 2mm 0 8mm; }
  h2 { font-size: 13.5pt; margin: 6mm 0 3mm; page-break-after: avoid; }
  h3 { font-size: 12pt; margin: 5mm 0 2mm; page-break-after: avoid; }
  p { margin: 0 0 2.8mm; }
  table { width: 100%; border-collapse: collapse; margin: 2mm 0 5mm; font-size: 10pt; page-break-inside: auto; }
  tr { page-break-inside: avoid; }
  th, td { border: 1px solid #334155; padding: 4px 6px; vertical-align: top; }
  th { background: #e2e8f0; text-align: center; font-weight: 700; }
  .figure { text-align: center; margin: 3mm 0 6mm; page-break-inside: avoid; }
  .figure img { max-width: 100%; border: 1px solid #cbd5e1; }
  .caption { font-size: 11pt; font-weight: 700; text-align: center; margin-top: 2mm; }
  .amber { background: #f59e0b; }
  .code-block { background: #f1f5f9; border: 1px solid #cbd5e1; border-left: 3px solid #0f766e; padding: 8px 12px; font-family: Consolas, monospace; font-size: 9.5pt; white-space: pre-wrap; margin: 2mm 0 4mm; }
  .toc-row { display: flex; align-items: baseline; margin-bottom: 1.8mm; font-size: 11.5pt; }
  .toc-row.lvl-0 { font-weight: 600; }
  .toc-row.lvl-1 { padding-left: 8mm; }
  .toc-row.lvl-2 { padding-left: 16mm; }
  .toc-label { flex-shrink: 0; max-width: 85%; }
  .toc-dots { flex: 1; overflow: hidden; white-space: nowrap; margin: 0 2mm; min-width: 8mm; font-family: "Times New Roman", Times, serif; letter-spacing: 1px; color: #000; }
  .toc-dots::after { content: "................................................................................................................................................"; }
  .toc-page { flex-shrink: 0; min-width: 8mm; text-align: right; }
  .abbr-table, .abbr-table td { border: none !important; padding: 3px 4px; font-size: 11.5pt; }
  ${DIAGRAM_CSS}
`;

function wrapHtml(bodyHtml: string): string {
  return `<!DOCTYPE html>
<html lang="lo">
<head>
<meta charset="utf-8" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Lao:wght@400;600;700&display=swap" rel="stylesheet" />
<style>${SHARED_CSS}</style>
</head>
<body>${bodyHtml}</body>
</html>`;
}

function renderGanttHtml(): string {
  const months = ["ກ.ຍ", "ຕ.ລ", "ພ.ຈ", "ທ.ວ", "ມ.ກ", "ກ.ພ", "ມ.ນ", "ເມ.ສ", "ພ.ພ", "ມິ.ຖ"];
  const rows: Array<[string, string, number[]]> = [
    ["1", "ເລືອກຫົວຂໍ້ບົດໂຄງການ", [0]],
    ["2", "ລົງເກັບກຳຂໍ້ມູນ ແລະ ສຶກສາລະບົບປັດຈຸບັນ", [1]],
    ["3", "ວິເຄາະບັນຫາ, ສາເຫດ ແລະ ຄວາມຕ້ອງການ", [1, 2]],
    ["4", "ກຳນົດຂອບເຂດ ແລະ ປັບປຸງເອກະສານ", [2]],
    ["5", "ສ້າງ Context Diagram & Process Hierarchy Chart", [2, 3]],
    ["6", "ສ້າງ Data Flow Diagram (Level 0 & Level 1)", [3]],
    ["7", "ອອກແບບ E-R Diagram, Table Mapping & Data Dictionary", [3, 4]],
    ["8", "ປ້ອງກັນບົດສະເໜີໂຄງການ (Proposal)", [4]],
    ["9", "ພັດທະນາຖານຂໍ້ມູນ & ໂມດູນ Master Data (1.0)", [5, 6]],
    ["10", "ພັດທະນາໂມດູນການຂາຍ/ຊຳລະ/ສັ່ງຊື້/ນຳເຂົ້າ (2.0)", [6, 7]],
    ["11", "ພັດທະນາລະບົບລາຍງານ & ພິມໃບບິນທາງການລາວ (3.0)", [7, 8]],
    ["12", "ຕິດຕັ້ງ, ທົດສອບລະບົບ (Typecheck, Unit Test, UAT)", [8]],
    ["13", "ຂຽນເລັ່ມບົດໂຄງການຈົບຊັ້ນ ແລະ ຄູ່ມືຜູ້ໃຊ້", [8, 9]],
    ["14", "ປ້ອງກັນບົດໂຄງການຈົບຊັ້ນ (Final Defense)", [9]],
  ];

  return `
    <table>
      <thead>
        <tr>
          <th style="width:7%;">ລ/ດ</th>
          <th style="width:43%;">ກິດຈະກຳການດຳເນີນງານ</th>
          ${months.map((m) => `<th style="width:5%;">${m}</th>`).join("")}
        </tr>
      </thead>
      <tbody>
        ${rows
          .map(
            ([no, name, cols]) =>
              `<tr><td class="center en">${no}</td><td>${smartHtml(name)}</td>${months
                .map((_, i) => `<td class="${cols.includes(i) ? "amber" : ""}"></td>`)
                .join("")}</tr>`
          )
          .join("")}
      </tbody>
    </table>
  `;
}

function renderBlocksWithAnchors(blocks: DocBlock[]): { html: string; anchorIds: string[] } {
  const anchorIds: string[] = [];
  let tocIdx = 0;
  let tblIdx = 0;
  let figIdx = 0;

  const html = blocks
    .map((b) => {
      switch (b.type) {
        case "chapter": {
          tocIdx++;
          const id = `toc_${tocIdx}`;
          anchorIds.push(id);
          return `<div id="${id}" class="${b.first ? "" : "page-break"}"><h1>${smartHtml(b.no)}<br/>${smartHtml(b.title)}</h1></div>`;
        }
        case "h2": {
          tocIdx++;
          const id = `toc_${tocIdx}`;
          anchorIds.push(id);
          return `<h2 id="${id}">${smartHtml(b.text)}</h2>`;
        }
        case "h3": {
          tocIdx++;
          const id = `toc_${tocIdx}`;
          anchorIds.push(id);
          return `<h3 id="${id}">${smartHtml(b.text)}</h3>`;
        }
        case "para":
          if (b.bold && b.text.startsWith("ຕາຕະລາງທີ ")) {
            tblIdx++;
            const id = `tbl_${tblIdx}`;
            anchorIds.push(id);
            return `<p id="${id}" class="bold">${smartHtml(b.text)}</p>`;
          }
          return `<p class="${b.indent ? "indent" : ""} ${b.bold ? "bold" : ""}">${smartHtml(b.text)}</p>`;
        case "bullet":
          return `<p class="list-item">- ${smartHtml(b.text)}</p>`;
        case "numbered":
          return `<p class="list-item">${smartHtml(b.prefix)} ${smartHtml(b.text)}</p>`;
        case "code":
          return `<pre class="code-block">${b.lines.map((l) => esc(l)).join("\n")}</pre>`;
        case "gantt": {
          tblIdx++;
          const id = `tbl_${tblIdx}`;
          anchorIds.push(id);
          return `<p id="${id}" class="bold" style="margin-top:4mm;">${smartHtml(b.caption)}</p>${renderGanttHtml()}`;
        }
        case "table": {
          let capHtml = "";
          if (b.caption) {
            tblIdx++;
            const id = `tbl_${tblIdx}`;
            anchorIds.push(id);
            capHtml = `<p id="${id}" class="bold" style="margin-top:4mm;">${smartHtml(b.caption)}</p>`;
          }
          return `
            ${capHtml}
            <table>
              <thead><tr>${b.headers.map((h) => `<th>${smartHtml(h)}</th>`).join("")}</tr></thead>
              <tbody>
                ${b.rows
                  .map(
                    (row) =>
                      `<tr>${row
                        .map(
                          (cell, i) =>
                            `<td class="${i === 0 && cell.length <= 4 ? "center" : ""}">${smartHtml(cell)}</td>`
                        )
                        .join("")}</tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          `;
        }
        case "figure": {
          figIdx++;
          const id = `fig_${figIdx}`;
          anchorIds.push(id);
          const vectorHtml = buildHtmlDiagram(b.file);
          if (vectorHtml) {
            return `
            <div id="${id}" class="figure">
              ${vectorHtml}
              <p class="caption">${smartHtml(b.caption)}</p>
            </div>
          `;
          }
          const src = imgDataUri(join(ASSETS_DIR, b.file));
          const maxHmm = Math.round((b.maxH ?? 340) * 0.32);
          return `
            <div id="${id}" class="figure">
              ${src ? `<img src="${src}" style="max-height:${maxHmm}mm;" />` : ""}
              <p class="caption">${smartHtml(b.caption)}</p>
            </div>
          `;
        }
        case "pageBreak":
          return `<div class="page-break"></div>`;
      }
    })
    .join("\n");

  return { html, anchorIds };
}

/**
 * Extracts exact 1-based PDF page numbers for every named destination generated by Chrome
 * when internal #anchor links exist in the PDF.
 */
function extractNamedDestPages(pdfDoc: PDFDocument): Record<string, number> {
  const result: Record<string, number> = {};
  const pages = pdfDoc.getPages();
  const pageRefToNum = new Map<string, number>();
  pages.forEach((pg, idx) => {
    pageRefToNum.set(pg.ref.toString(), idx + 1);
  });

  const resolvePageNum = (destObj: unknown): number | undefined => {
    const looked = destObj instanceof PDFRef ? pdfDoc.context.lookup(destObj) : destObj;
    if (looked instanceof PDFArray && looked.size() > 0) {
      const first = looked.get(0);
      if (first instanceof PDFRef) return pageRefToNum.get(first.toString());
    }
    if (looked instanceof PDFDict) {
      const d = looked.get(PDFName.of("D"));
      return resolvePageNum(d);
    }
    return undefined;
  };

  // Walk /Catalog -> /Names -> /Dests name tree
  const walkNameTree = (node: unknown) => {
    const dict = node instanceof PDFRef ? pdfDoc.context.lookup(node) : node;
    if (!(dict instanceof PDFDict)) return;
    const names = dict.lookupMaybe(PDFName.of("Names"), PDFArray);
    if (names) {
      for (let i = 0; i < names.size(); i += 2) {
        const keyObj = names.get(i);
        const valObj = names.get(i + 1);
        const key = keyObj instanceof PDFString ? keyObj.decodeText() : String(keyObj);
        const pageNum = resolvePageNum(valObj);
        if (pageNum) result[key] = pageNum;
      }
    }
    const kids = dict.lookupMaybe(PDFName.of("Kids"), PDFArray);
    if (kids) {
      for (let i = 0; i < kids.size(); i++) {
        walkNameTree(kids.get(i));
      }
    }
  };

  const namesDict = pdfDoc.catalog.lookupMaybe(PDFName.of("Names"), PDFDict);
  if (namesDict) {
    const dests = namesDict.get(PDFName.of("Dests"));
    if (dests) walkNameTree(dests);
  }

  // Also check legacy /Catalog -> /Dests dict
  const legacyDests = pdfDoc.catalog.lookupMaybe(PDFName.of("Dests"), PDFDict);
  if (legacyDests) {
    for (const [k, v] of legacyDests.entries()) {
      const pageNum = resolvePageNum(v);
      if (pageNum) result[k.decodeText()] = pageNum;
    }
  }

  return result;
}

function buildCoversHtml(brief: BriefData, logoSrc: string): string {
  return `
    <!-- Page 1: Outer Cover -->
    <div class="cover">
      <div>
        ${logoSrc ? `<img class="logo" src="${logoSrc}" />` : ""}
        <p class="bold" style="font-size:14pt;">${smartHtml(brief.university.name_lo)}</p>
        <p class="bold" style="font-size:14pt;">${smartHtml(brief.university.degree_lo)}</p>
        <p class="bold" style="font-size:13pt;">${smartHtml(brief.university.major_lo)}</p>
      </div>
      <div>
        <p class="bold" style="font-size:16pt;">${smartHtml(brief.project.title_lo)}</p>
        <p class="bold en" style="font-size:14pt;">${esc(brief.project.title_en)}</p>
      </div>
      <div>${brief.students.map((s) => `<p class="center">${smartHtml(s.name_lo)}</p>`).join("")}</div>
      <div>
        <p class="bold">${smartHtml(brief.university.faculty_lo)}</p>
        <p class="bold">${smartHtml(`ສົກສຶກສາ ${brief.project.academic_year}`)}</p>
      </div>
    </div>

    <!-- Page 2: Inner Cover Lao -->
    <div class="cover page-break">
      <div>
        <p class="bold" style="font-size:14pt;">${smartHtml(brief.university.degree_lo)}</p>
        <p class="bold" style="font-size:13pt;">${smartHtml(brief.university.major_lo)}</p>
      </div>
      <div>
        <p class="bold" style="font-size:16pt;">${smartHtml(brief.project.title_lo)}</p>
        <p class="bold en" style="font-size:14pt;">${esc(brief.project.title_en)}</p>
      </div>
      <div style="text-align:left; padding-left:15mm;">
        <p class="bold">ນັກສຶກສາ:</p>
        ${brief.students.map((s) => `<p style="padding-left:12mm;">${smartHtml(s.name_lo)}</p>`).join("")}
        <p class="bold" style="margin-top:6mm;">ອາຈານຜູ້ນຳພາ:</p>
        <p style="padding-left:12mm;">${smartHtml(brief.advisor.name_lo)}</p>
      </div>
      <div>
        <p class="bold">${smartHtml(brief.university.faculty_lo)}</p>
        <p class="bold">${smartHtml(brief.university.department_lo)}</p>
        <p class="bold">${smartHtml(`ສົກສຶກສາ ${brief.project.academic_year}`)}</p>
      </div>
    </div>

    <!-- Page 3: Inner Cover English -->
    <div class="cover page-break">
      <div>
        <p class="bold en" style="font-size:14pt;">${esc(brief.university.degree_en)}</p>
        <p class="bold en" style="font-size:13pt;">${esc(brief.university.name_en)}</p>
      </div>
      <div>
        <p class="bold" style="font-size:15pt;">${smartHtml(brief.project.title_lo)}</p>
        <p class="bold en" style="font-size:14pt;">${esc(brief.project.title_en)}</p>
      </div>
      <div style="text-align:left; padding-left:15mm;">
        <p class="bold en">Students:</p>
        ${brief.students.map((s) => `<p class="bold en" style="padding-left:12mm;">${esc(s.name_en)}</p>`).join("")}
        <p class="bold en" style="margin-top:6mm;">Advisor:</p>
        <p class="bold en" style="padding-left:12mm;">${esc(brief.advisor.name_en)}</p>
      </div>
      <div class="en">
        <p>${esc(brief.university.faculty_en)}</p>
        <p>${esc(brief.university.department_en)}</p>
        <p>Academic Year ${esc(brief.project.academic_year)}</p>
      </div>
    </div>

    <!-- Page 4: Approval Sheet -->
    <div class="page-break">
      <p class="center bold">ສາທາລະນະລັດ ປະຊາທິປະໄຕ ປະຊາຊົນລາວ</p>
      <p class="center bold" style="font-size:11pt; margin-bottom:8mm;">ສັນຕິພາບ ເອກະລາດ ປະຊາທິປະໄຕ ເອກະພາບ ວັດທະນະຖາວອນ</p>
      <p>${smartHtml(brief.university.name_lo)} <span style="float:right;">ເລກທີ..................../.............</span></p>
      <p style="margin-bottom:8mm;">${smartHtml(brief.university.faculty_lo)} <span style="float:right;">${smartHtml(brief.university.city_lo)}, ວັນທີ...............................</span></p>
      <h1>ໃບຮັບຮອງບົດໂຄງການຈົບຊັ້ນ</h1>
      <p class="center bold">${smartHtml(brief.project.title_lo)}</p>
      <p class="center bold en" style="margin-bottom:8mm;">${esc(brief.project.title_en)}</p>
      <p class="bold">ນັກສຶກສາ:</p>
      ${brief.students.map((s) => `<p style="padding-left:10mm;">${smartHtml(s.name_lo)} <span style="float:right;">ລະຫັດນັກສຶກສາ <span class="en">${esc(s.student_id)}</span></span></p>`).join("")}
      <p class="bold" style="margin-top:4mm;">ອາຈານຜູ້ນຳພາ:</p>
      <p style="padding-left:10mm; margin-bottom:6mm;">${smartHtml(brief.advisor.name_lo)} <span style="float:right;">........................................</span></p>
      <p class="indent">${smartHtml(`ສະພາວິຊາການຂອງ${brief.university.faculty_lo} ອະນຸມັດໃຫ້ບົດໂຄງການຈົບຊັ້ນສະບັບນີ້ ເປັນສ່ວນໜຶ່ງຂອງການສຶກສາຕາມຫຼັກສູດ${brief.university.degree_lo} ${brief.university.major_lo}.`)}</p>
      <p class="center bold" style="margin-top:6mm;">ຄະນະກຳມະການປ້ອງກັນບົດໂຄງການຈົບຊັ້ນ</p>
      <p class="center" style="margin-bottom:5mm;">${smartHtml(`ຄັ້ງວັນທີ ${brief.project.defense_date_lo}`)}</p>
      ${brief.committee.map((c, i) => `<p>${i + 1}. ${smartHtml(c.name_lo)} <span style="float:right;">..................................... ${smartHtml(c.role_lo)}</span></p>`).join("")}
      <div style="margin-top:18mm; display:flex; justify-content:space-between; font-weight:700;">
        <span>ຄະນະບໍດີ</span>
        <span>${smartHtml(`ຫົວໜ້າ${brief.university.department_lo}`)}</span>
      </div>
    </div>
  `;
}

function buildFrontMatterHtml(
  brief: BriefData,
  mainBlocks: DocBlock[],
  bodyPages: Record<string, number>,
  frontPages: Record<string, number>,
  includeProbeLinks = false
): string {
  const lists = extractFrontMatterLists(mainBlocks);

  const frontPageMap: Record<string, string> = {
    "ໜ້າປົກໃນ": "",
    "ໃບຮັບຮອງບົດໂຄງການຈົບຊັ້ນ": "",
    "ບົດຄັດຫຍໍ້ພາສາລາວ": toRoman(frontPages["fm_abs_lo"] ?? 1),
    "ບົດຄັດຫຍໍ້ພາສາອັງກິດ (Abstract)": toRoman(frontPages["fm_abs_en"] ?? 2),
    "ຄຳສະແດງຄວາມຂອບໃຈ": toRoman(frontPages["fm_ack"] ?? 3),
    "ສາລະບານ": toRoman(frontPages["fm_toc"] ?? 4),
    "ສາລະບານຕາຕະລາງ": toRoman(frontPages["fm_lot"] ?? 6),
    "ສາລະບານຮູບພາບ": toRoman(frontPages["fm_lof"] ?? 7),
    "ສາລະບານຄຳຫຍໍ້ (Abbreviations)": toRoman(frontPages["fm_abbr"] ?? 9),
  };

  let bodyCounter = 0;
  const tocRowsHtml = lists.toc
    .map((item) => {
      let pageStr = "";
      if (item.label in frontPageMap) {
        pageStr = frontPageMap[item.label];
      } else if (item.label === "ເອກະສານອ້າງອີງ") {
        pageStr = String(bodyPages["bm_refs"] ?? "");
      } else if (item.label === "ປະຫວັດຫຍໍ້ຜູ້ຂຽນ") {
        pageStr = String(bodyPages["bm_cv"] ?? "");
      } else {
        bodyCounter++;
        pageStr = String(bodyPages[`toc_${bodyCounter}`] ?? "");
      }
      const noDots = pageStr === "";
      return `<div class="toc-row lvl-${item.level}"><span class="toc-label">${smartHtml(item.label)}</span>${
        noDots ? "" : `<span class="toc-dots"></span><span class="toc-page en">${esc(pageStr)}</span>`
      }</div>`;
    })
    .join("");

  const lotRowsHtml = lists.tables
    .map((tb, idx) => {
      const pageStr = String(bodyPages[`tbl_${idx + 1}`] ?? "");
      return `<div class="toc-row lvl-0"><span class="toc-label">${smartHtml(`${tb.code}  ${tb.title}`)}</span><span class="toc-dots"></span><span class="toc-page en">${esc(pageStr)}</span></div>`;
    })
    .join("");

  const lofRowsHtml = lists.figures
    .map((fg, idx) => {
      const pageStr = String(bodyPages[`fig_${idx + 1}`] ?? "");
      return `<div class="toc-row lvl-0"><span class="toc-label">${smartHtml(`${fg.code}  ${fg.title}`)}</span><span class="toc-dots"></span><span class="toc-page en">${esc(pageStr)}</span></div>`;
    })
    .join("");

  const probeHtml = includeProbeLinks
    ? `<div class="page-break">${["fm_abs_lo", "fm_abs_en", "fm_ack", "fm_toc", "fm_lot", "fm_lof", "fm_abbr"]
        .map((id) => `<a href="#${id}">${id}</a> `)
        .join("")}</div>`
    : "";

  return `
    <div id="fm_abs_lo">
      <h1>ບົດຄັດຫຍໍ້</h1>
      <p class="indent">${smartHtml(`ໃນບົດໂຄງການຈົບຊັ້ນສະບັບນີ້ມີຈຸດປະສົງເພື່ອວິເຄາະ, ອອກແບບ ແລະ ພັດທະນາ ${brief.project.title_lo} ທີ່ຕັ້ງຢູ່ ${brief.organization.address_lo} ເພື່ອການຈັດເກັບຂໍ້ມູນພື້ນຖານ, ການອອກໃບບິນໃຫ້ລູກຄ້າ, ການສະຫຼຸບຈຳນວນສິນຄ້າຄົງເຫຼືອ, ການຕິດຕາມລູກຄ້າຕິດໜີ້ ແລະ ການສະຫຼຸບລາຍຮັບ-ລາຍຈ່າຍປະຈຳວັນ ແລະ ປະຈຳເດືອນ.`)}</p>
      <p class="indent">${smartHtml(`ດັ່ງນັ້ນ, ຜູ້ສຶກສາຈຶ່ງໄດ້ສຶກສາຄົ້ນຄວ້າ, ວິເຄາະ ແລະ ພັດທະນາລະບົບຈັດການຖານຂໍ້ມູນໃນຮູບແບບເວັບແອັບພລິເຄຊັນທີ່ສາມາດເພີ່ມ, ແກ້ໄຂ, ລຶບ, ຄົ້ນຫາ, ຕັດ-ເພີ່ມສະຕັອກອັດຕະໂນມັດ, ຮັບຊຳລະໜີ້ ແລະ ພິມລາຍງານທາງການລາວຄົບທັງ 8 ລາຍການ.`)}</p>
      <p class="indent">${smartHtml(`ລະບົບພັດທະນາຂຶ້ນໂດຍໃຊ້ Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Auth.js v5 (RBAC), Prisma ORM, ຖານຂໍ້ມູນ PostgreSQL ແລະ Bun ພ້ອມຮອງຮັບ 4 ພາສາ (lo, th, en, zh).`)}</p>
    </div>

    <div id="fm_abs_en" class="page-break en">
      <h1>Abstract</h1>
      <p class="indent">This final project aims to analyze, design, and develop the ${esc(brief.project.title_en)} to modernize wholesale and retail store operations, replacing manual paper bookkeeping with a real-time full-stack web application.</p>
      <p class="indent">Therefore, we designed and implemented a full-stack web application supporting complete CRUD master data management, wholesale and retail sales with automatic inventory deduction, credit payment tracking, purchase orders, stock imports with automatic inventory replenishment, and 8 official printable Lao reports and receipts.</p>
      <p class="indent">Built with Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Auth.js v5 (RBAC), Prisma ORM, PostgreSQL, and Bun, the system supports 4 languages (lo, th, en, zh).</p>
    </div>

    <div id="fm_ack" class="page-break">
      <h1>ຄຳສະແດງຄວາມຂອບໃຈ</h1>
      <p class="indent">${smartHtml(`ບົດໂຄງການຈົບຊັ້ນສະບັບນີ້ໄດ້ສຳເລັດລົງດ້ວຍດີ ກໍຍ້ອນໄດ້ຮັບຄຳປຶກສາ ແລະ ຄວາມຊ່ວຍເຫຼືອຈາກຫຼາຍພາກສ່ວນ. ຂ້າພະເຈົ້າຂໍຂອບໃຈເປັນຢ່າງສູງມາຍັງ ${brief.advisor.name_lo} ອາຈານຜູ້ນຳພາ ທີ່ຄອຍໃຫ້ຄຳປຶກສາ, ຊີ້ນຳ ແລະ ກວດແກ້ຕະຫຼອດໄລຍະການຂຽນບົດໂຄງການຈົບຊັ້ນຈົນສຳເລັດສົມບູນ.`)}</p>
      <p class="indent">${smartHtml(`ຂໍຂອບໃຈມາຍັງຄະນະນຳ, ຄູອາຈານ ${brief.university.faculty_lo}, ${brief.university.name_lo} ແລະ ${brief.organization.name_lo} ທີ່ໃຫ້ຄວາມຮ່ວມມືໃນການສະໜອງຂໍ້ມູນຕົວຈິງ.`)}</p>
      <div style="margin-top:16mm;">${brief.students.map((s) => `<p class="right">${smartHtml(s.name_lo)}</p>`).join("")}</div>
    </div>

    <div id="fm_toc" class="page-break">
      <h1>ສາລະບານ</h1>
      <p class="right bold" style="margin-bottom:3mm;">ໜ້າທີ</p>
      ${tocRowsHtml}
    </div>

    <div id="fm_lot" class="page-break">
      <h1>ສາລະບານຕາຕະລາງ</h1>
      <p class="right bold" style="margin-bottom:3mm;">ໜ້າທີ</p>
      ${lotRowsHtml}
    </div>

    <div id="fm_lof" class="page-break">
      <h1>ສາລະບານຮູບພາບ</h1>
      <p class="right bold" style="margin-bottom:3mm;">ໜ້າທີ</p>
      ${lofRowsHtml}
    </div>

    <div id="fm_abbr" class="page-break">
      <h1 class="en">Abbreviations</h1>
      <table class="abbr-table">
        <tbody>
          ${ABBREVIATIONS.map(([abbr, full]) => `<tr><td class="en" style="width:24%;">${esc(abbr)}</td><td class="center en" style="width:8%;">=</td><td class="en" style="width:68%;">${esc(full)}</td></tr>`).join("")}
        </tbody>
      </table>
    </div>
    ${probeHtml}
  `;
}

async function renderPdfBuffer(page: Awaited<ReturnType<Awaited<ReturnType<typeof chromium.launch>>["newPage"]>>, html: string): Promise<Buffer> {
  await page.setContent(wrapHtml(html), { waitUntil: "networkidle" });
  await page.waitForTimeout(350);
  return Buffer.from(
    await page.pdf({
      format: "A4",
      printBackground: true,
      displayHeaderFooter: false,
      margin: { top: "25mm", right: "25mm", bottom: "25mm", left: "35mm" },
    })
  );
}

async function main() {
  mkdirSync(EXPORT_DIR, { recursive: true });
  const brief = YAML.parse(readFileSync(BRIEF_PATH, "utf8")) as BriefData;
  const logoSrc = imgDataUri(join(ROOT, brief.university.logo));

  const mainBlocks: DocBlock[] = [
    ...buildChapter1(brief),
    ...buildChapter2(),
    ...buildChapter3(brief),
    ...buildChapter4(),
    ...buildChapter5(brief),
  ];

  const { html: chaptersHtml, anchorIds } = renderBlocksWithAnchors(mainBlocks);
  const allBodyAnchors = [...anchorIds, "bm_refs"];

  const backMatterHtml = `
    <div id="bm_refs" class="page-break">
      <h1>ເອກະສານອ້າງອີງ</h1>
      <ol class="en">
        <li>Dennis, A., Wixom, B. H., &amp; Roth, R. M. (2021). <em>Systems Analysis and Design</em> (8th ed.). Wiley.</li>
        <li>Elmasri, R., &amp; Navathe, S. B. (2016). <em>Fundamentals of Database Systems</em> (7th ed.). Pearson.</li>
        <li>Vercel Inc. (2025). <em>Next.js 15 Documentation — App Router &amp; Server Actions</em>. https://nextjs.org/docs</li>
        <li>Meta Platforms, Inc. (2025). <em>React 19 Official Documentation</em>. https://react.dev</li>
        <li>Prisma Data, Inc. (2025). <em>Prisma ORM Documentation</em>. https://www.prisma.io/docs</li>
        <li>The PostgreSQL Global Development Group. (2025). <em>PostgreSQL 16 Official Documentation</em>. https://www.postgresql.org/docs</li>
        <li>Auth.js Contributors. (2025). <em>Auth.js v5 Documentation</em>. https://authjs.dev</li>
        <li>Tailwind Labs Inc. (2025). <em>Tailwind CSS v4 Documentation</em>. https://tailwindcss.com/docs</li>
      </ol>
    </div>
  `;

  const bodyProbeLinks = `<div class="page-break">${allBodyAnchors.map((id) => `<a href="#${id}">${id}</a> `).join("")}</div>`;

  const browser = await chromium.launch({
    executablePath: findBrowser(),
    headless: true,
    args: ["--no-sandbox"],
  });

  try {
    const page = await browser.newPage();

    // 1. Render Body with probe links to extract 100% exact Arabic page numbers
    const bodyProbeBuf = await renderPdfBuffer(page, `${chaptersHtml}\n${backMatterHtml}\n${bodyProbeLinks}`);
    const bodyDoc = await PDFDocument.load(bodyProbeBuf);
    const bodyPages = extractNamedDestPages(bodyDoc);
    // Remove the trailing temporary probe page
    bodyDoc.removePage(bodyDoc.getPageCount() - 1);

    // 2. Render Front Matter Pass 1 (probe Roman page numbers)
    const frontProbeBuf = await renderPdfBuffer(
      page,
      buildFrontMatterHtml(brief, mainBlocks, bodyPages, {}, true)
    );
    const frontProbeDoc = await PDFDocument.load(frontProbeBuf);
    const frontPages = extractNamedDestPages(frontProbeDoc);

    // 3. Render Front Matter Pass 2 (final with exact Roman + Arabic page numbers!)
    const frontFinalBuf = await renderPdfBuffer(
      page,
      buildFrontMatterHtml(brief, mainBlocks, bodyPages, frontPages, false)
    );
    const frontDoc = await PDFDocument.load(frontFinalBuf);

    // 4. Merge Front Matter (Roman i, ii, iii...) + Main Body (Arabic 1, 2, 3...) only
    const finalPdf = await PDFDocument.create();
    const timesFont = await finalPdf.embedFont(StandardFonts.TimesRoman);

    // Section 1: Front Matter (Roman numerals i, ii, iii... centered at bottom)
    const fmPages = await finalPdf.copyPages(frontDoc, frontDoc.getPageIndices());
    fmPages.forEach((pg, idx) => {
      const label = toRoman(idx + 1);
      const { width } = pg.getSize();
      const textWidth = timesFont.widthOfTextAtSize(label, 11);
      pg.drawText(label, {
        x: (width - textWidth) / 2,
        y: 34,
        size: 11,
        font: timesFont,
        color: rgb(0, 0, 0),
      });
      finalPdf.addPage(pg);
    });

    // Section 2: Main Body (Arabic numerals 1, 2, 3... centered at bottom)
    const mainPages = await finalPdf.copyPages(bodyDoc, bodyDoc.getPageIndices());
    mainPages.forEach((pg, idx) => {
      const label = String(idx + 1);
      const { width } = pg.getSize();
      const textWidth = timesFont.widthOfTextAtSize(label, 11);
      pg.drawText(label, {
        x: (width - textWidth) / 2,
        y: 34,
        size: 11,
        font: timesFont,
        color: rgb(0, 0, 0),
      });
      finalPdf.addPage(pg);
    });

    const outPath = join(EXPORT_DIR, `${brief.project.slug}-thesis.pdf`);
    const bytes = await finalPdf.save();
    writeFileSync(outPath, bytes);
    console.log(
      `✓ Exported PDF (Abstract → References): ${outPath} (${(bytes.length / 1024 / 1024).toFixed(2)} MB | Front: i–${toRoman(fmPages.length)}, Body: 1–${mainPages.length})`
    );
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
