import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import YAML from "yaml";
import {
  AlignmentType,
  Bookmark,
  BorderStyle,
  convertMillimetersToTwip,
  Document,
  Footer,
  HeadingLevel,
  ImageRun,
  LeaderType,
  NumberFormat,
  Packer,
  PageBreak,
  PageNumber,
  PageReference,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TabStopPosition,
  TabStopType,
  TextRun,
  WidthType,
} from "docx";
import type { BriefData, DocBlock } from "./thesis/types";
import { buildChapter1 } from "./thesis/content/ch1-intro";
import { buildChapter2 } from "./thesis/content/ch2-theory";
import { buildChapter3 } from "./thesis/content/ch3-system";
import { buildChapter4 } from "./thesis/content/ch4-manual";
import { buildChapter5 } from "./thesis/content/ch5-back";
import { ABBREVIATIONS, extractFrontMatterLists } from "./thesis/content/front-matter";
import { buildEditableWordDiagram } from "./thesis/docx-diagrams";

const ROOT = process.cwd();
const ASSETS_DIR = join(ROOT, "docs", "thesis", "assets");
const EXPORT_DIR = join(ROOT, "docs", "thesis", "export");
const BRIEF_PATH = join(ROOT, "PROJECT_BRIEF_TEMPLATE.yaml");

const brief = YAML.parse(readFileSync(BRIEF_PATH, "utf8")) as BriefData;

const FONT_LAO = "Phetsarath OT";
const FONT_EN = "Times New Roman";

const PAGE_MARGINS = {
  top: convertMillimetersToTwip(25),
  right: convertMillimetersToTwip(25),
  bottom: convertMillimetersToTwip(25),
  left: convertMillimetersToTwip(35),
};

const PAGE_SIZE_A4 = {
  width: convertMillimetersToTwip(210),
  height: convertMillimetersToTwip(297),
};

function smartRuns(
  text: string,
  opts?: { size?: number; bold?: boolean; italics?: boolean; color?: string; mono?: boolean }
): TextRun[] {
  const size = opts?.size ?? 24;
  const segments = text.match(/[\u0E80-\u0EFF]+|[^\u0E80-\u0EFF]+/g) ?? [text];

  return segments.map((seg) => {
    const isLao = /[\u0E80-\u0EFF]/.test(seg);
    return new TextRun({
      text: seg,
      size,
      bold: opts?.bold,
      italics: opts?.italics,
      color: opts?.color,
      font: isLao
        ? { name: FONT_LAO, ascii: FONT_LAO, hAnsi: FONT_LAO, cs: FONT_LAO, eastAsia: FONT_LAO }
        : {
            name: opts?.mono ? "Consolas" : FONT_EN,
            ascii: opts?.mono ? "Consolas" : FONT_EN,
            hAnsi: opts?.mono ? "Consolas" : FONT_EN,
            cs: FONT_LAO,
          },
    });
  });
}

function p(
  text: string,
  opts?: {
    size?: number;
    bold?: boolean;
    italics?: boolean;
    align?: (typeof AlignmentType)[keyof typeof AlignmentType];
    indentFirstLineMm?: number;
    indentLeftMm?: number;
    spaceBefore?: number;
    spaceAfter?: number;
    pageBreakBefore?: boolean;
    heading?: (typeof HeadingLevel)[keyof typeof HeadingLevel];
  }
): Paragraph {
  return new Paragraph({
    children: smartRuns(text, { size: opts?.size, bold: opts?.bold, italics: opts?.italics }),
    alignment: opts?.align ?? AlignmentType.JUSTIFIED,
    heading: opts?.heading,
    pageBreakBefore: opts?.pageBreakBefore,
    indent:
      opts?.indentFirstLineMm || opts?.indentLeftMm
        ? {
            firstLine: opts?.indentFirstLineMm
              ? convertMillimetersToTwip(opts.indentFirstLineMm)
              : undefined,
            left: opts?.indentLeftMm ? convertMillimetersToTwip(opts.indentLeftMm) : undefined,
          }
        : undefined,
    spacing: { before: opts?.spaceBefore ?? 0, after: opts?.spaceAfter ?? 110, line: 312 },
  });
}

function readPngDimensions(buf: Buffer): { width: number; height: number } {
  if (buf.length > 24 && buf[0] === 0x89 && buf[1] === 0x50) {
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  }
  return { width: 1200, height: 750 };
}

function styledTable(headers: string[], rows: string[][], colWidthsPct?: number[]): Table {
  const border = { style: BorderStyle.SINGLE, size: 6, color: "334155" };
  const borders = { top: border, bottom: border, left: border, right: border };

  const headerRow = new TableRow({
    tableHeader: true,
    children: headers.map(
      (h, idx) =>
        new TableCell({
          borders,
          width: colWidthsPct ? { size: colWidthsPct[idx], type: WidthType.PERCENTAGE } : undefined,
          shading: { type: ShadingType.CLEAR, fill: "E2E8F0" },
          margins: { top: 80, bottom: 80, left: 90, right: 90 },
          children: [p(h, { size: 21, bold: true, align: AlignmentType.CENTER, spaceAfter: 0 })],
        })
    ),
  });

  const bodyRows = rows.map(
    (row) =>
      new TableRow({
        children: row.map(
          (cell, idx) =>
            new TableCell({
              borders,
              width: colWidthsPct ? { size: colWidthsPct[idx], type: WidthType.PERCENTAGE } : undefined,
              margins: { top: 60, bottom: 60, left: 90, right: 90 },
              children: [
                p(cell, {
                  size: 20,
                  align: idx === 0 && cell.length <= 4 ? AlignmentType.CENTER : AlignmentType.LEFT,
                  spaceAfter: 0,
                }),
              ],
            })
        ),
      })
  );

  return new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: [headerRow, ...bodyRows] });
}

function buildGanttTable(): Table {
  const months = ["ກ.ຍ", "ຕ.ລ", "ພ.ຈ", "ທ.ວ", "ມ.ກ", "ກ.ພ", "ມ.ນ", "ເມ.ສ", "ພ.ພ", "ມິ.ຖ"];
  const activities: Array<{ no: string; name: string; active: number[] }> = [
    { no: "1", name: "ເລືອກຫົວຂໍ້ບົດໂຄງການ", active: [0] },
    { no: "2", name: "ລົງເກັບກຳຂໍ້ມູນ ແລະ ສຶກສາລະບົບປັດຈຸບັນ", active: [1] },
    { no: "3", name: "ວິເຄາະບັນຫາ, ສາເຫດ ແລະ ຄວາມຕ້ອງການ", active: [1, 2] },
    { no: "4", name: "ກຳນົດຂອບເຂດ ແລະ ປັບປຸງເອກະສານ", active: [2] },
    { no: "5", name: "ສ້າງ Context Diagram & Process Hierarchy Chart", active: [2, 3] },
    { no: "6", name: "ສ້າງ Data Flow Diagram (Level 0 & Level 1)", active: [3] },
    { no: "7", name: "ອອກແບບ E-R Diagram, Table Mapping & Data Dictionary", active: [3, 4] },
    { no: "8", name: "ປ້ອງກັນບົດສະເໜີໂຄງການ (Proposal)", active: [4] },
    { no: "9", name: "ພັດທະນາຖານຂໍ້ມູນ & ໂມດູນ Master Data (1.0)", active: [5, 6] },
    { no: "10", name: "ພັດທະນາໂມດູນການຂາຍ/ຊຳລະ/ສັ່ງຊື້/ນຳເຂົ້າ (2.0)", active: [6, 7] },
    { no: "11", name: "ພັດທະນາລະບົບລາຍງານ & ພິມໃບບິນທາງການລາວ (3.0)", active: [7, 8] },
    { no: "12", name: "ຕິດຕັ້ງ, ທົດສອບລະບົບ (Typecheck, Unit Test, UAT)", active: [8] },
    { no: "13", name: "ຂຽນເລັ່ມບົດໂຄງການຈົບຊັ້ນ ແລະ ຄູ່ມືຜູ້ໃຊ້", active: [8, 9] },
    { no: "14", name: "ປ້ອງກັນບົດໂຄງການຈົບຊັ້ນ (Final Defense)", active: [9] },
  ];

  const border = { style: BorderStyle.SINGLE, size: 6, color: "334155" };
  const borders = { top: border, bottom: border, left: border, right: border };

  const headerRow = new TableRow({
    tableHeader: true,
    children: [
      new TableCell({
        borders,
        width: { size: 7, type: WidthType.PERCENTAGE },
        shading: { type: ShadingType.CLEAR, fill: "E2E8F0" },
        children: [p("ລ/ດ", { size: 19, bold: true, align: AlignmentType.CENTER, spaceAfter: 0 })],
      }),
      new TableCell({
        borders,
        width: { size: 43, type: WidthType.PERCENTAGE },
        shading: { type: ShadingType.CLEAR, fill: "E2E8F0" },
        children: [p("ກິດຈະກຳການດຳເນີນງານ", { size: 19, bold: true, align: AlignmentType.CENTER, spaceAfter: 0 })],
      }),
      ...months.map(
        (m) =>
          new TableCell({
            borders,
            width: { size: 5, type: WidthType.PERCENTAGE },
            shading: { type: ShadingType.CLEAR, fill: "E2E8F0" },
            children: [p(m, { size: 18, bold: true, align: AlignmentType.CENTER, spaceAfter: 0 })],
          })
      ),
    ],
  });

  const bodyRows = activities.map(
    (act) =>
      new TableRow({
        children: [
          new TableCell({ borders, children: [p(act.no, { size: 19, align: AlignmentType.CENTER, spaceAfter: 0 })] }),
          new TableCell({
            borders,
            margins: { left: 60, right: 60 },
            children: [p(act.name, { size: 19, align: AlignmentType.LEFT, spaceAfter: 0 })],
          }),
          ...months.map(
            (_, idx) =>
              new TableCell({
                borders,
                shading: act.active.includes(idx) ? { type: ShadingType.CLEAR, fill: "F59E0B" } : undefined,
                children: [p("", { size: 18, spaceAfter: 0 })],
              })
          ),
        ],
      })
  );

  return new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: [headerRow, ...bodyRows] });
}

function renderBlocks(blocks: DocBlock[]): Array<Paragraph | Table> {
  const out: Array<Paragraph | Table> = [];
  let tocIdx = 0;
  let tblIdx = 0;
  let figIdx = 0;

  const bookmarkedP = (
    bmId: string,
    text: string,
    opts?: Parameters<typeof p>[1]
  ): Paragraph =>
    new Paragraph({
      children: [
        new Bookmark({
          id: bmId,
          children: smartRuns(text, { size: opts?.size, bold: opts?.bold, italics: opts?.italics }),
        }),
      ],
      alignment: opts?.align ?? AlignmentType.JUSTIFIED,
      heading: opts?.heading,
      pageBreakBefore: opts?.pageBreakBefore,
      indent:
        opts?.indentFirstLineMm || opts?.indentLeftMm
          ? {
              firstLine: opts?.indentFirstLineMm
                ? convertMillimetersToTwip(opts.indentFirstLineMm)
                : undefined,
              left: opts?.indentLeftMm ? convertMillimetersToTwip(opts.indentLeftMm) : undefined,
            }
          : undefined,
      spacing: { before: opts?.spaceBefore ?? 0, after: opts?.spaceAfter ?? 110, line: 312 },
    });

  for (const b of blocks) {
    switch (b.type) {
      case "chapter":
        tocIdx++;
        out.push(
          bookmarkedP(`toc_${tocIdx}`, b.no, {
            size: 32,
            bold: true,
            align: AlignmentType.CENTER,
            spaceBefore: 120,
            spaceAfter: 80,
            pageBreakBefore: !b.first,
            heading: HeadingLevel.HEADING_1,
          }),
          p(b.title, { size: 30, bold: true, align: AlignmentType.CENTER, spaceAfter: 240 })
        );
        break;
      case "h2":
        tocIdx++;
        out.push(
          bookmarkedP(`toc_${tocIdx}`, b.text, {
            size: 26,
            bold: true,
            align: AlignmentType.LEFT,
            spaceBefore: 220,
            spaceAfter: 100,
            heading: HeadingLevel.HEADING_2,
          })
        );
        break;
      case "h3":
        tocIdx++;
        out.push(
          bookmarkedP(`toc_${tocIdx}`, b.text, {
            size: 24,
            bold: true,
            align: AlignmentType.LEFT,
            spaceBefore: 180,
            spaceAfter: 80,
            heading: HeadingLevel.HEADING_3,
          })
        );
        break;
      case "para":
        if (b.bold && b.text.startsWith("ຕາຕະລາງທີ ")) {
          tblIdx++;
          out.push(bookmarkedP(`tbl_${tblIdx}`, b.text, { size: 22, bold: true, align: AlignmentType.LEFT, spaceBefore: 120, spaceAfter: 80 }));
        } else {
          out.push(
            p(b.text, {
              size: 24,
              bold: b.bold,
              align: b.bold ? AlignmentType.LEFT : AlignmentType.JUSTIFIED,
              indentFirstLineMm: b.indent ? 12 : undefined,
              spaceAfter: 110,
            })
          );
        }
        break;
      case "bullet":
        out.push(
          p(`- ${b.text}`, {
            size: 24,
            align: AlignmentType.JUSTIFIED,
            indentLeftMm: 10 + (b.level ?? 0) * 6,
            spaceAfter: 70,
          })
        );
        break;
      case "numbered":
        out.push(
          p(`${b.prefix} ${b.text}`, {
            size: 24,
            align: AlignmentType.JUSTIFIED,
            indentLeftMm: 10 + (b.level ?? 0) * 6,
            spaceAfter: 70,
          })
        );
        break;
      case "code":
        out.push(
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    shading: { type: ShadingType.CLEAR, fill: "F1F5F9" },
                    margins: { top: 100, bottom: 100, left: 140, right: 140 },
                    borders: {
                      top: { style: BorderStyle.SINGLE, size: 4, color: "CBD5E1" },
                      bottom: { style: BorderStyle.SINGLE, size: 4, color: "CBD5E1" },
                      left: { style: BorderStyle.SINGLE, size: 12, color: "0F766E" },
                      right: { style: BorderStyle.SINGLE, size: 4, color: "CBD5E1" },
                    },
                    children: b.lines.map(
                      (line) =>
                        new Paragraph({
                          children: smartRuns(line, { size: 20, mono: true }),
                          spacing: { after: 40, line: 260 },
                        })
                    ),
                  }),
                ],
              }),
            ],
          })
        );
        out.push(p("", { spaceAfter: 80 }));
        break;
      case "table":
        if (b.caption) {
          tblIdx++;
          out.push(bookmarkedP(`tbl_${tblIdx}`, b.caption, { size: 22, bold: true, align: AlignmentType.LEFT, spaceBefore: 140, spaceAfter: 60 }));
        }
        out.push(styledTable(b.headers, b.rows, b.colWidths));
        out.push(p("", { spaceAfter: 100 }));
        break;
      case "gantt":
        tblIdx++;
        out.push(bookmarkedP(`tbl_${tblIdx}`, b.caption, { size: 22, bold: true, align: AlignmentType.LEFT, spaceBefore: 120, spaceAfter: 80 }));
        out.push(buildGanttTable());
        break;
      case "figure": {
        figIdx++;
        const editableDiagram = buildEditableWordDiagram(b.file);
        if (editableDiagram) {
          out.push(...editableDiagram);
        } else {
          const fullPath = join(ASSETS_DIR, b.file);
          if (existsSync(fullPath)) {
            const data = readFileSync(fullPath);
            const { width, height } = readPngDimensions(data);
            const scale = Math.min((b.maxW ?? 540) / width, (b.maxH ?? 350) / height, 1);
            out.push(
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 120, after: 80 },
                children: [
                  new ImageRun({
                    data,
                    type: "png",
                    transformation: {
                      width: Math.max(120, Math.round(width * scale)),
                      height: Math.max(80, Math.round(height * scale)),
                    },
                  }),
                ],
              })
            );
          }
        }
        out.push(bookmarkedP(`fig_${figIdx}`, b.caption, { size: 22, bold: true, align: AlignmentType.CENTER, spaceAfter: 200 }));
        break;
      }
      case "pageBreak":
        out.push(new Paragraph({ children: [new PageBreak()] }));
        break;
    }
  }
  return out;
}

function buildCoversSection(): Array<Paragraph | Table> {
  const out: Array<Paragraph | Table> = [];
  const logoPath = join(ROOT, brief.university.logo);

  // Page 1: Outer Cover
  if (existsSync(logoPath)) {
    out.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 280, after: 280 },
        children: [new ImageRun({ data: readFileSync(logoPath), type: "jpg", transformation: { width: 135, height: 135 } })],
      })
    );
  }
  out.push(p(brief.university.name_lo, { size: 28, bold: true, align: AlignmentType.CENTER, spaceAfter: 80 }));
  out.push(p(brief.university.degree_lo, { size: 28, bold: true, align: AlignmentType.CENTER, spaceAfter: 60 }));
  out.push(p(brief.university.major_lo, { size: 26, bold: true, align: AlignmentType.CENTER, spaceAfter: 360 }));
  out.push(p(brief.project.title_lo, { size: 32, bold: true, align: AlignmentType.CENTER, spaceAfter: 120 }));
  out.push(p(brief.project.title_en, { size: 28, bold: true, align: AlignmentType.CENTER, spaceAfter: 600 }));
  for (const s of brief.students) {
    out.push(p(s.name_lo, { size: 26, align: AlignmentType.CENTER, spaceAfter: 80 }));
  }
  out.push(p("", { spaceAfter: 860 }));
  out.push(p(brief.university.faculty_lo, { size: 24, bold: true, align: AlignmentType.CENTER, spaceAfter: 60 }));
  out.push(p(`ສົກສຶກສາ ${brief.project.academic_year}`, { size: 24, bold: true, align: AlignmentType.CENTER, spaceAfter: 0 }));

  // Page 2: Inner Cover Lao
  out.push(new Paragraph({ children: [new PageBreak()] }));
  out.push(p(brief.university.degree_lo, { size: 28, bold: true, align: AlignmentType.CENTER, spaceBefore: 280, spaceAfter: 60 }));
  out.push(p(brief.university.major_lo, { size: 26, bold: true, align: AlignmentType.CENTER, spaceAfter: 380 }));
  out.push(p(brief.project.title_lo, { size: 32, bold: true, align: AlignmentType.CENTER, spaceAfter: 120 }));
  out.push(p(brief.project.title_en, { size: 28, bold: true, align: AlignmentType.CENTER, spaceAfter: 480 }));
  out.push(p("ນັກສຶກສາ:", { size: 24, bold: true, align: AlignmentType.LEFT, indentLeftMm: 20, spaceAfter: 80 }));
  for (const s of brief.students) {
    out.push(p(s.name_lo, { size: 24, align: AlignmentType.LEFT, indentLeftMm: 35, spaceAfter: 60 }));
  }
  out.push(p("ອາຈານຜູ້ນຳພາ:", { size: 24, bold: true, align: AlignmentType.LEFT, indentLeftMm: 20, spaceBefore: 220, spaceAfter: 80 }));
  out.push(p(brief.advisor.name_lo, { size: 24, align: AlignmentType.LEFT, indentLeftMm: 35, spaceAfter: 680 }));
  out.push(p(brief.university.faculty_lo, { size: 24, bold: true, align: AlignmentType.CENTER, spaceAfter: 60 }));
  out.push(p(brief.university.department_lo, { size: 24, bold: true, align: AlignmentType.CENTER, spaceAfter: 60 }));
  out.push(p(`ສົກສຶກສາ ${brief.project.academic_year}`, { size: 24, bold: true, align: AlignmentType.CENTER, spaceAfter: 0 }));

  // Page 3: Inner Cover English
  out.push(new Paragraph({ children: [new PageBreak()] }));
  out.push(p(brief.university.degree_en, { size: 28, bold: true, align: AlignmentType.CENTER, spaceBefore: 280, spaceAfter: 60 }));
  out.push(p(brief.university.name_en, { size: 26, bold: true, align: AlignmentType.CENTER, spaceAfter: 380 }));
  out.push(p(brief.project.title_lo, { size: 30, bold: true, align: AlignmentType.CENTER, spaceAfter: 120 }));
  out.push(p(brief.project.title_en, { size: 28, bold: true, align: AlignmentType.CENTER, spaceAfter: 480 }));
  out.push(p("Students:", { size: 24, bold: true, align: AlignmentType.LEFT, indentLeftMm: 20, spaceAfter: 80 }));
  for (const s of brief.students) {
    out.push(p(s.name_en, { size: 24, bold: true, align: AlignmentType.LEFT, indentLeftMm: 35, spaceAfter: 60 }));
  }
  out.push(p("Advisor:", { size: 24, bold: true, align: AlignmentType.LEFT, indentLeftMm: 20, spaceBefore: 220, spaceAfter: 80 }));
  out.push(p(brief.advisor.name_en, { size: 24, bold: true, align: AlignmentType.LEFT, indentLeftMm: 35, spaceAfter: 680 }));
  out.push(p(brief.university.faculty_en, { size: 24, align: AlignmentType.CENTER, spaceAfter: 60 }));
  out.push(p(brief.university.department_en, { size: 24, align: AlignmentType.CENTER, spaceAfter: 60 }));
  out.push(p(`Academic Year ${brief.project.academic_year}`, { size: 24, align: AlignmentType.CENTER, spaceAfter: 0 }));

  // Page 4: Approval Sheet
  out.push(new Paragraph({ children: [new PageBreak()] }));
  out.push(p("ສາທາລະນະລັດ ປະຊາທິປະໄຕ ປະຊາຊົນລາວ", { size: 24, bold: true, align: AlignmentType.CENTER, spaceAfter: 40 }));
  out.push(p("ສັນຕິພາບ ເອກະລາດ ປະຊາທິປະໄຕ ເອກະພາບ ວັດທະນະຖາວອນ", { size: 22, bold: true, align: AlignmentType.CENTER, spaceAfter: 200 }));
  out.push(p(`${brief.university.name_lo}                                     ເລກທີ..................../.............`, { size: 22, align: AlignmentType.LEFT, spaceAfter: 40 }));
  out.push(p(`${brief.university.faculty_lo}                                     ${brief.university.city_lo}, ວັນທີ...............................`, { size: 22, align: AlignmentType.LEFT, spaceAfter: 200 }));
  out.push(p("ໃບຮັບຮອງບົດໂຄງການຈົບຊັ້ນ", { size: 30, bold: true, align: AlignmentType.CENTER, spaceAfter: 120 }));
  out.push(p(brief.project.title_lo, { size: 26, bold: true, align: AlignmentType.CENTER, spaceAfter: 60 }));
  out.push(p(brief.project.title_en, { size: 24, bold: true, align: AlignmentType.CENTER, spaceAfter: 200 }));
  out.push(p("ນັກສຶກສາ:", { size: 24, bold: true, align: AlignmentType.LEFT, spaceAfter: 60 }));
  for (const s of brief.students) {
    out.push(p(`${s.name_lo}                    ລະຫັດນັກສຶກສາ ${s.student_id}`, { size: 24, align: AlignmentType.LEFT, indentLeftMm: 10, spaceAfter: 60 }));
  }
  out.push(p("ອາຈານຜູ້ນຳພາ:", { size: 24, bold: true, align: AlignmentType.LEFT, spaceBefore: 120, spaceAfter: 60 }));
  out.push(p(`${brief.advisor.name_lo}                    .............................................`, { size: 24, align: AlignmentType.LEFT, indentLeftMm: 10, spaceAfter: 180 }));
  out.push(
    p(
      `ສະພາວິຊາການຂອງ${brief.university.faculty_lo} ອະນຸມັດໃຫ້ບົດໂຄງການຈົບຊັ້ນສະບັບນີ້ ເປັນສ່ວນໜຶ່ງຂອງການສຶກສາຕາມຫຼັກສູດ${brief.university.degree_lo} ${brief.university.major_lo}.`,
      { indentFirstLineMm: 12, spaceAfter: 140 }
    )
  );
  out.push(p("ຄະນະກຳມະການປ້ອງກັນບົດໂຄງການຈົບຊັ້ນ", { size: 24, bold: true, align: AlignmentType.CENTER, spaceAfter: 40 }));
  out.push(p(`ຄັ້ງວັນທີ ${brief.project.defense_date_lo}`, { size: 24, align: AlignmentType.CENTER, spaceAfter: 140 }));
  brief.committee.forEach((c, idx) => {
    out.push(p(`${idx + 1}. ${c.name_lo} ................................................................ ${c.role_lo}`, { size: 23, align: AlignmentType.LEFT, spaceAfter: 80 }));
  });
  out.push(p("", { spaceAfter: 240 }));
  out.push(p(`ຄະນະບໍດີ                                                                 ຫົວໜ້າ${brief.university.department_lo}`, { size: 22, bold: true, align: AlignmentType.LEFT, spaceAfter: 0 }));

  return out;
}

function tocDotLine(
  label: string,
  opts: { indentMm?: number; bold?: boolean; staticPage?: string; bookmarkId?: string }
): Paragraph {
  const children: Array<TextRun | PageReference> = [
    ...smartRuns(label, { size: 23, bold: opts.bold }),
  ];

  if (opts.bookmarkId) {
    children.push(new TextRun({ text: "\t", font: FONT_EN, size: 22 }));
    children.push(new PageReference(opts.bookmarkId));
  } else if (opts.staticPage) {
    children.push(new TextRun({ text: "\t", font: FONT_EN, size: 22 }));
    children.push(new TextRun({ text: opts.staticPage, font: FONT_EN, size: 22 }));
  }

  return new Paragraph({
    children,
    indent: opts.indentMm ? { left: convertMillimetersToTwip(opts.indentMm) } : undefined,
    tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX, leader: LeaderType.DOT }],
    spacing: { after: 70, line: 288 },
  });
}

function buildFrontMatterSection(mainBlocks: DocBlock[]): Array<Paragraph | Table> {
  const out: Array<Paragraph | Table> = [];
  const lists = extractFrontMatterLists(mainBlocks);

  // i. Abstract LO
  out.push(p("ບົດຄັດຫຍໍ້", { size: 30, bold: true, align: AlignmentType.CENTER, spaceBefore: 140, spaceAfter: 220 }));
  out.push(
    p(
      `ໃນບົດໂຄງການຈົບຊັ້ນສະບັບນີ້ມີຈຸດປະສົງເພື່ອວິເຄາະ, ອອກແບບ ແລະ ພັດທະນາ ${brief.project.title_lo} ທີ່ຕັ້ງຢູ່ ${brief.organization.address_lo} ເພື່ອການຈັດເກັບຂໍ້ມູນພື້ນຖານ, ການອອກໃບບິນໃຫ້ລູກຄ້າ, ການສະຫຼຸບຈຳນວນສິນຄ້າຄົງເຫຼືອ, ການຕິດຕາມລູກຄ້າຕິດໜີ້ ແລະ ການສະຫຼຸບລາຍຮັບ-ລາຍຈ່າຍປະຈຳວັນ ແລະ ປະຈຳເດືອນ ເຊິ່ງໃນປັດຈຸບັນຍັງໃຊ້ເຈ້ຍ ແລະ ປຶ້ມບັນທຶກ ເຮັດໃຫ້ເກີດຄວາມຊັກຊ້າ ແລະ ຄວາມຜິດພາດໄດ້ງ່າຍ.`,
      { indentFirstLineMm: 12, spaceAfter: 120 }
    )
  );
  out.push(
    p(
      `ດັ່ງນັ້ນ, ຜູ້ສຶກສາຈຶ່ງໄດ້ສຶກສາຄົ້ນຄວ້າ, ວິເຄາະ ແລະ ພັດທະນາລະບົບຈັດການຖານຂໍ້ມູນໃນຮູບແບບເວັບແອັບພລິເຄຊັນທີ່ສາມາດເພີ່ມ, ແກ້ໄຂ, ລຶບ, ຄົ້ນຫາ, ຕັດ-ເພີ່ມສະຕັອກອັດຕະໂນມັດ, ຮັບຊຳລະໜີ້ ແລະ ພິມລາຍງານທາງການລາວຄົບທັງ 8 ລາຍການ.`,
      { indentFirstLineMm: 12, spaceAfter: 120 }
    )
  );
  out.push(
    p(
      `ລະບົບພັດທະນາຂຶ້ນໂດຍໃຊ້ Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Auth.js v5 (RBAC), Prisma ORM, ຖານຂໍ້ມູນ PostgreSQL ແລະ Bun ພ້ອມຮອງຮັບ 4 ພາສາ (lo, th, en, zh) ແລະ ຜ່ານການທົດສອບສາມາດນຳໄປໃຊ້ງານໄດ້ຈິງ.`,
      { indentFirstLineMm: 12, spaceAfter: 120 }
    )
  );

  // ii. Abstract EN
  out.push(new Paragraph({ children: [new PageBreak()] }));
  out.push(p("Abstract", { size: 30, bold: true, align: AlignmentType.CENTER, spaceBefore: 140, spaceAfter: 220 }));
  out.push(
    p(
      `This final project aims to analyze, design, and develop the ${brief.project.title_en} located in Veun Village, Thakhek District, Khammouane Province. The system addresses the limitations of paper-based bookkeeping, including slow invoice calculation, lack of real-time stock visibility, and difficulties tracking customer credit balances and daily/monthly financial summaries.`,
      { indentFirstLineMm: 12, spaceAfter: 120 }
    )
  );
  out.push(
    p(
      `Therefore, we designed and implemented a full-stack web application supporting complete CRUD master data management (employees, customers, categories, products, suppliers), wholesale and retail sales with automatic inventory deduction, credit payment tracking, purchase orders, stock imports with automatic inventory replenishment, and 8 official printable Lao reports and receipts.`,
      { indentFirstLineMm: 12, spaceAfter: 120 }
    )
  );
  out.push(
    p(
      `The system is built using Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Auth.js v5 with Role-Based Access Control (ADMIN and USER), Prisma ORM, PostgreSQL, and Bun, with 4-language support (lo, th, en, zh). Verification and testing confirm that the system operates accurately and reliably.`,
      { indentFirstLineMm: 12, spaceAfter: 120 }
    )
  );

  // iii. Acknowledgements
  out.push(new Paragraph({ children: [new PageBreak()] }));
  out.push(p("ຄຳສະແດງຄວາມຂອບໃຈ", { size: 30, bold: true, align: AlignmentType.CENTER, spaceBefore: 140, spaceAfter: 220 }));
  out.push(
    p(
      `ບົດໂຄງການຈົບຊັ້ນສະບັບນີ້ໄດ້ສຳເລັດລົງດ້ວຍດີ ກໍຍ້ອນໄດ້ຮັບຄຳປຶກສາ ແລະ ຄວາມຊ່ວຍເຫຼືອຈາກຫຼາຍພາກສ່ວນ. ຂ້າພະເຈົ້າຂໍຂອບໃຈເປັນຢ່າງສູງມາຍັງ ${brief.advisor.name_lo} ອາຈານຜູ້ນຳພາ ທີ່ຄອຍໃຫ້ຄຳປຶກສາ, ຊີ້ນຳ ແລະ ກວດແກ້ຕະຫຼອດໄລຍະການຂຽນບົດໂຄງການຈົບຊັ້ນຈົນສຳເລັດສົມບູນ.`,
      { indentFirstLineMm: 12, spaceAfter: 120 }
    )
  );
  out.push(
    p(
      `ຂໍຂອບໃຈມາຍັງຄະນະນຳ ແລະ ບັນດາຄູອາຈານ ${brief.university.faculty_lo}, ${brief.university.name_lo} ທີ່ໄດ້ທຸ່ມເທສະຕິປັນຍາສິດສອນຄວາມຮູ້ທາງວິຊາການຕະຫຼອດໄລຍະການສຶກສາ.`,
      { indentFirstLineMm: 12, spaceAfter: 120 }
    )
  );
  out.push(
    p(
      `ຂໍຂອບໃຈມາຍັງ ${brief.organization.name_lo} ທີ່ໃຫ້ຄວາມຮ່ວມມືໃນການສະໜອງຂໍ້ມູນຕົວຈິງເພື່ອນຳມາວິເຄາະ ແລະ ພັດທະນາລະບົບ. ສຸດທ້າຍນີ້, ຂໍອວຍພອນໃຫ້ບັນດາຄູອາຈານທຸກທ່ານ ພ້ອມດ້ວຍຄອບຄົວ ຈົ່ງມີສຸຂະພາບແຂງແຮງ ແລະ ປະສົບຜົນສຳເລັດໃນໜ້າທີ່ວຽກງານຕະຫຼອດໄປ.`,
      { indentFirstLineMm: 12, spaceAfter: 300 }
    )
  );
  for (const s of brief.students) {
    out.push(p(s.name_lo, { size: 24, align: AlignmentType.RIGHT, spaceAfter: 60 }));
  }

  // iv. Table of Contents (Dot-leader style matching reference PDF pages 8-10)
  out.push(new Paragraph({ children: [new PageBreak()] }));
  out.push(p("ສາລະບານ", { size: 30, bold: true, align: AlignmentType.CENTER, spaceAfter: 60 }));
  out.push(p("ໜ້າທີ", { size: 23, bold: true, align: AlignmentType.RIGHT, spaceAfter: 100 }));
  let bodyHeadingCounter = 0;
  for (const item of lists.toc) {
    if (item.page !== undefined) {
      out.push(tocDotLine(item.label, { indentMm: 0, staticPage: item.page }));
    } else if (item.label === "ເອກະສານອ້າງອີງ") {
      out.push(tocDotLine(item.label, { indentMm: 0, bold: true, bookmarkId: "bm_refs" }));
    } else if (item.label === "ປະຫວັດຫຍໍ້ຜູ້ຂຽນ") {
      out.push(tocDotLine(item.label, { indentMm: 0, bold: true, bookmarkId: "bm_cv" }));
    } else {
      bodyHeadingCounter++;
      out.push(
        tocDotLine(item.label, {
          indentMm: item.level === 0 ? 0 : item.level === 1 ? 8 : 16,
          bold: item.level === 0,
          bookmarkId: `toc_${bodyHeadingCounter}`,
        })
      );
    }
  }

  // List of Tables (matching reference PDF page 11)
  out.push(new Paragraph({ children: [new PageBreak()] }));
  out.push(p("ສາລະບານຕາຕະລາງ", { size: 30, bold: true, align: AlignmentType.CENTER, spaceAfter: 60 }));
  out.push(p("ໜ້າທີ", { size: 23, bold: true, align: AlignmentType.RIGHT, spaceAfter: 100 }));
  lists.tables.forEach((tb, idx) => {
    out.push(tocDotLine(`${tb.code}  ${tb.title}`, { bookmarkId: `tbl_${idx + 1}` }));
  });

  // List of Figures (matching reference PDF pages 12-13)
  out.push(new Paragraph({ children: [new PageBreak()] }));
  out.push(p("ສາລະບານຮູບພາບ", { size: 30, bold: true, align: AlignmentType.CENTER, spaceAfter: 60 }));
  out.push(p("ໜ້າທີ", { size: 23, bold: true, align: AlignmentType.RIGHT, spaceAfter: 100 }));
  lists.figures.forEach((fg, idx) => {
    out.push(tocDotLine(`${fg.code}  ${fg.title}`, { bookmarkId: `fig_${idx + 1}` }));
  });

  // Abbreviations (clean borderless style matching reference PDF page 14)
  out.push(new Paragraph({ children: [new PageBreak()] }));
  out.push(p("Abbreviations", { size: 30, bold: true, align: AlignmentType.CENTER, spaceAfter: 200 }));
  const noBorder = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
  const noBorders = { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder };
  out.push(
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: ABBREVIATIONS.map(
        ([abbr, full]) =>
          new TableRow({
            children: [
              new TableCell({
                borders: noBorders,
                width: { size: 24, type: WidthType.PERCENTAGE },
                children: [p(abbr, { size: 23, align: AlignmentType.LEFT, spaceAfter: 60 })],
              }),
              new TableCell({
                borders: noBorders,
                width: { size: 8, type: WidthType.PERCENTAGE },
                children: [p("=", { size: 23, align: AlignmentType.CENTER, spaceAfter: 60 })],
              }),
              new TableCell({
                borders: noBorders,
                width: { size: 68, type: WidthType.PERCENTAGE },
                children: [p(full, { size: 23, align: AlignmentType.LEFT, spaceAfter: 60 })],
              }),
            ],
          })
      ),
    })
  );

  return out;
}

function buildBackMatter(): Array<Paragraph | Table> {
  const out: Array<Paragraph | Table> = [];
  out.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      pageBreakBefore: true,
      spacing: { after: 240, line: 312 },
      children: [new Bookmark({ id: "bm_refs", children: smartRuns("ເອກະສານອ້າງອີງ", { size: 30, bold: true }) })],
    })
  );
  const refs = [
    "Dennis, A., Wixom, B. H., & Roth, R. M. (2021). Systems Analysis and Design (8th ed.). Wiley.",
    "Elmasri, R., & Navathe, S. B. (2016). Fundamentals of Database Systems (7th ed.). Pearson.",
    "Vercel Inc. (2025). Next.js 15 Documentation — App Router & Server Actions. https://nextjs.org/docs",
    "Meta Platforms, Inc. (2025). React 19 Official Documentation. https://react.dev",
    "Prisma Data, Inc. (2025). Prisma ORM Documentation. https://www.prisma.io/docs",
    "The PostgreSQL Global Development Group. (2025). PostgreSQL 16 Official Documentation. https://www.postgresql.org/docs",
    "Auth.js Contributors. (2025). Auth.js v5 Documentation. https://authjs.dev",
    "Tailwind Labs Inc. (2025). Tailwind CSS v4 Documentation. https://tailwindcss.com/docs",
  ];
  refs.forEach((r, idx) => {
    out.push(p(`${idx + 1}. ${r}`, { size: 23, align: AlignmentType.LEFT, indentLeftMm: 6, spaceAfter: 120 }));
  });

  return out;
}

async function main() {
  mkdirSync(EXPORT_DIR, { recursive: true });

  const mainBodyBlocks: DocBlock[] = [
    ...buildChapter1(brief),
    ...buildChapter2(),
    ...buildChapter3(brief),
    ...buildChapter4(),
    ...buildChapter5(brief),
  ];

  const doc = new Document({
    creator: brief.students.map((s) => s.name_en).join(", "),
    title: brief.project.title_en,
    description: brief.project.title_lo,
    features: { updateFields: true },
    styles: {
      default: {
        document: {
          run: {
            font: { name: FONT_EN, ascii: FONT_EN, hAnsi: FONT_EN, cs: FONT_LAO, eastAsia: FONT_LAO },
            size: 24,
          },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            size: PAGE_SIZE_A4,
            margin: PAGE_MARGINS,
            pageNumbers: { start: 1, formatType: NumberFormat.LOWER_ROMAN },
          },
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ children: [PageNumber.CURRENT], font: FONT_EN, size: 22 })],
              }),
            ],
          }),
        },
        children: buildFrontMatterSection(mainBodyBlocks),
      },
      {
        properties: {
          page: {
            size: PAGE_SIZE_A4,
            margin: PAGE_MARGINS,
            pageNumbers: { start: 1, formatType: NumberFormat.DECIMAL },
          },
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ children: [PageNumber.CURRENT], font: FONT_EN, size: 22 })],
              }),
            ],
          }),
        },
        children: [...renderBlocks(mainBodyBlocks), ...buildBackMatter()],
      },
    ],
  });

  const outPath = join(EXPORT_DIR, `${brief.project.slug}-thesis.docx`);
  const buffer = await Packer.toBuffer(doc);
  writeFileSync(outPath, buffer);
  console.log(`✓ Exported full DOCX: ${outPath} (${(buffer.length / 1024 / 1024).toFixed(2)} MB)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
