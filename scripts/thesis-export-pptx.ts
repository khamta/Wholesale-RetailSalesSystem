import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import YAML from "yaml";
import PptxGenJS from "pptxgenjs";
import type { BriefData } from "./thesis/types";
import {
  drawContextDiagramSlide,
  drawDfdLevel0Slide,
  drawErDiagramSlide,
  drawOldVsNewSlide,
  drawPhcSlide,
  drawTableMappingSlide,
} from "./thesis/pptx-diagrams";

const ROOT = process.cwd();
const ASSETS_DIR = join(ROOT, "docs", "thesis", "assets");
const EXPORT_DIR = join(ROOT, "docs", "thesis", "export");
const BRIEF_PATH = join(ROOT, "PROJECT_BRIEF_TEMPLATE.yaml");

const brief = YAML.parse(readFileSync(BRIEF_PATH, "utf8")) as BriefData;

// Brand Palette — Souksamai Store Teal Theme
const C = {
  tealDark: "0F766E",
  tealDeep: "115E59",
  tealLight: "CCFBF1",
  tealSoft: "F0FDFA",
  tealAccent: "14B8A6",
  navy: "0F172A",
  slate700: "334155",
  slate500: "64748B",
  slate200: "E2E8F0",
  bgLight: "F8FAFC",
  white: "FFFFFF",
  amber: "F59E0B",
  amberLight: "FEF3C7",
  rose: "E11D48",
  roseLight: "FFE4E6",
  emerald: "059669",
  emeraldLight: "D1FAE5",
};

const FONT_LAO = "Phetsarath OT";
const FONT_EN = "Times New Roman";

function pngRatio(path: string): { w: number; h: number } {
  const buf = readFileSync(path);
  if (buf.length > 24 && buf[0] === 0x89 && buf[1] === 0x50) {
    return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
  }
  return { w: 16, h: 10 };
}

function addFittedImage(
  slide: PptxGenJS.Slide,
  filename: string,
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number,
  withFrame = true
) {
  const fullPath = join(ASSETS_DIR, filename);
  if (!existsSync(fullPath)) return;

  if (withFrame) {
    slide.addShape("roundRect", {
      x: boxX - 0.06,
      y: boxY - 0.06,
      w: boxW + 0.12,
      h: boxH + 0.12,
      fill: { color: C.white },
      line: { color: C.slate200, width: 1 },
      rectRadius: 0.08,
    });
  }

  const { w, h } = pngRatio(fullPath);
  const imgRatio = w / h;
  const boxRatio = boxW / boxH;

  let drawW = boxW;
  let drawH = boxH;
  if (imgRatio > boxRatio) {
    drawH = boxW / imgRatio;
  } else {
    drawW = boxH * imgRatio;
  }
  const offsetX = boxX + (boxW - drawW) / 2;
  const offsetY = boxY + (boxH - drawH) / 2;

  slide.addImage({
    path: fullPath,
    x: offsetX,
    y: offsetY,
    w: drawW,
    h: drawH,
  });
}

function addContentHeader(
  slide: PptxGenJS.Slide,
  title: string,
  subtitle: string,
  slideNo: number,
  totalSlides: number
) {
  slide.background = { color: C.bgLight };

  // Top accent bar
  slide.addShape("rect", { x: 0, y: 0, w: 13.333, h: 0.1, fill: { color: C.tealDark } });

  // Title & Subtitle
  slide.addText(title, {
    x: 0.6,
    y: 0.25,
    w: 11.2,
    h: 0.52,
    fontFace: FONT_LAO,
    fontSize: 22,
    bold: true,
    color: C.navy,
  });
  slide.addText(subtitle, {
    x: 0.6,
    y: 0.76,
    w: 11.2,
    h: 0.32,
    fontFace: FONT_LAO,
    fontSize: 12,
    color: C.tealDark,
  });

  // Subtle divider line
  slide.addShape("rect", { x: 0.6, y: 1.14, w: 12.133, h: 0.02, fill: { color: C.slate200 } });

  // Footer
  slide.addText(`${brief.organization.name_lo}  |  ${brief.project.title_en}`, {
    x: 0.6,
    y: 7.05,
    w: 9.5,
    h: 0.3,
    fontFace: FONT_LAO,
    fontSize: 9.5,
    color: C.slate500,
  });
  slide.addText(`${slideNo} / ${totalSlides}`, {
    x: 11.5,
    y: 7.05,
    w: 1.233,
    h: 0.3,
    align: "right",
    fontFace: FONT_EN,
    fontSize: 10,
    bold: true,
    color: C.tealDark,
  });
}

function addSectionSlide(
  pptx: PptxGenJS,
  sectionNo: string,
  title: string,
  subtitle: string
) {
  const slide = pptx.addSlide();
  slide.background = { color: C.navy };

  // Decorative right teal accent panel
  slide.addShape("rect", { x: 9.8, y: 0, w: 3.533, h: 7.5, fill: { color: C.tealDark } });
  slide.addShape("rect", { x: 9.55, y: 0, w: 0.25, h: 7.5, fill: { color: C.tealAccent } });

  // Section badge
  slide.addShape("roundRect", {
    x: 0.9,
    y: 2.1,
    w: 2.4,
    h: 0.55,
    fill: { color: C.tealDark },
    rectRadius: 0.1,
  });
  slide.addText(sectionNo, {
    x: 0.9,
    y: 2.1,
    w: 2.4,
    h: 0.55,
    align: "center",
    valign: "middle",
    fontFace: FONT_LAO,
    fontSize: 15,
    bold: true,
    color: C.white,
  });

  slide.addText(title, {
    x: 0.9,
    y: 2.85,
    w: 8.3,
    h: 1.4,
    fontFace: FONT_LAO,
    fontSize: 34,
    bold: true,
    color: C.white,
  });

  slide.addText(subtitle, {
    x: 0.9,
    y: 4.35,
    w: 8.3,
    h: 0.7,
    fontFace: FONT_LAO,
    fontSize: 16,
    color: C.tealLight,
  });
}

function addCard(
  slide: PptxGenJS.Slide,
  x: number,
  y: number,
  w: number,
  h: number,
  title: string,
  body: string,
  accentColor = C.tealDark,
  bodyFontSize = 11.5
) {
  slide.addShape("roundRect", {
    x,
    y,
    w,
    h,
    fill: { color: C.white },
    line: { color: C.slate200, width: 1 },
    rectRadius: 0.08,
  });
  slide.addShape("rect", { x, y: y + 0.12, w: 0.08, h: h - 0.24, fill: { color: accentColor } });
  slide.addText(title, {
    x: x + 0.22,
    y: y + 0.12,
    w: w - 0.34,
    h: 0.38,
    fontFace: FONT_LAO,
    fontSize: 13.5,
    bold: true,
    color: C.navy,
  });
  slide.addText(body, {
    x: x + 0.22,
    y: y + 0.52,
    w: w - 0.34,
    h: h - 0.62,
    fontFace: FONT_LAO,
    fontSize: bodyFontSize,
    color: C.slate700,
    valign: "top",
  });
}

async function main() {
  mkdirSync(EXPORT_DIR, { recursive: true });
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_WIDE";
  pptx.author = brief.students.map((s) => s.name_en).join(", ");
  pptx.title = brief.project.title_en;
  pptx.subject = brief.project.title_lo;

  const TOTAL = 28;
  let slideNo = 0;
  const nextSlide = () => {
    slideNo++;
    return pptx.addSlide();
  };

  // =========================================================================
  // SLIDE 1: COVER SLIDE (MOES + KBAC DUAL-LOGO LAYOUT)
  // =========================================================================
  {
    const s = nextSlide();
    s.background = { color: C.white };

    // Top & bottom subtle accent bars
    s.addShape("rect", { x: 0, y: 0, w: 13.333, h: 0.12, fill: { color: C.tealDark } });
    s.addShape("rect", { x: 0, y: 0.12, w: 13.333, h: 0.05, fill: { color: C.amber } });
    s.addShape("rect", { x: 0, y: 7.33, w: 13.333, h: 0.05, fill: { color: C.amber } });
    s.addShape("rect", { x: 0, y: 7.38, w: 13.333, h: 0.12, fill: { color: C.tealDark } });

    // Opposite logos: Left = Ministry of Education & Sports, Right = KBAC
    const moesLogoPath = join(ROOT, "assets", "moes-logo.png");
    const kbacLogoPath = join(ROOT, brief.university.logo);
    if (existsSync(moesLogoPath)) {
      s.addImage({ path: moesLogoPath, x: 0.65, y: 0.42, w: 1.65, h: 1.65 });
    }
    if (existsSync(kbacLogoPath)) {
      s.addImage({ path: kbacLogoPath, x: 10.78, y: 0.44, w: 1.9, h: 1.61 });
    }

    // Center institutional header
    s.addText(
      [
        { text: "ກະຊວງສຶກສາ ແລະ ກິລາ", options: { bold: true, align: "center", breakLine: true } },
        { text: "ພະແນກສຶກສາທິການ ແລະ ກິລາແຂວງຄຳມ່ວນ", options: { bold: false, align: "center", breakLine: true } },
        { text: brief.university.name_lo, options: { bold: true, align: "center", breakLine: true } },
        { text: "ພາກວິຊາ : ເທັກໂນໂລຢີ ຂໍ້ມູນຂ່າວສານ (ໄອທີ)", options: { bold: false, align: "center", breakLine: true } },
        { text: "ລະດັບຊັ້ນສູງ", options: { bold: false, align: "center" } },
      ],
      {
        x: 2.55,
        y: 0.36,
        w: 8.23,
        h: 2.15,
        fontFace: FONT_LAO,
        fontSize: 16,
        color: C.navy,
        align: "center",
        valign: "top",
        paraSpaceAfter: 4,
      }
    );

    // Subtle divider line
    s.addShape("rect", { x: 3.2, y: 2.66, w: 6.93, h: 0.03, fill: { color: C.amber } });

    // Project titles (Lao + English)
    s.addText(brief.project.title_lo, {
      x: 0.75,
      y: 2.86,
      w: 11.83,
      h: 0.95,
      fontFace: FONT_LAO,
      fontSize: 25,
      bold: true,
      color: C.tealDark,
      align: "center",
      valign: "middle",
    });
    s.addText(brief.project.title_en.toUpperCase(), {
      x: 0.75,
      y: 3.84,
      w: 11.83,
      h: 0.65,
      fontFace: FONT_EN,
      fontSize: 19,
      bold: true,
      color: C.navy,
      align: "center",
      valign: "middle",
    });

    // Presenters (left) & Advisor (right)
    const studentRuns = [
      { text: "ນຳສະເໜີໂດຍ :", options: { bold: true, color: C.tealDark, breakLine: true } },
      ...brief.students.map((st, idx) => ({
        text: `${st.name_lo}`,
        options: {
          color: C.navy,
          breakLine: idx < brief.students.length - 1,
        },
      })),
    ];
    s.addText(studentRuns, {
      x: 1.5,
      y: 4.82,
      w: 4.8,
      h: 1.5,
      fontFace: FONT_LAO,
      fontSize: 15.5,
      align: "left",
      valign: "top",
      paraSpaceAfter: 8,
    });
    s.addText(
      [
        { text: "ອາຈານນຳພາ :", options: { bold: true, color: C.tealDark, breakLine: true } },
        { text: brief.advisor.name_lo, options: { color: C.navy } },
      ],
      {
        x: 7.5,
        y: 4.82,
        w: 4.6,
        h: 1.5,
        fontFace: FONT_LAO,
        fontSize: 15.5,
        align: "left",
        valign: "top",
        paraSpaceAfter: 8,
      }
    );

    // Academic year at bottom center
    s.addText(`ສົກຮຽນ ${brief.project.academic_year}`, {
      x: 2.0,
      y: 6.55,
      w: 9.33,
      h: 0.48,
      fontFace: FONT_LAO,
      fontSize: 16,
      bold: true,
      color: C.navy,
      align: "center",
      valign: "middle",
    });
  }

  // =========================================================================
  // SLIDE 2: AGENDA
  // =========================================================================
  {
    const s = nextSlide();
    addContentHeader(s, "ຫົວຂໍ້ການນຳສະເໜີ (Presentation Agenda)", "ໂຄງສ້າງການນຳສະເໜີບົດໂຄງການຈົບຊັ້ນ 5 ພາກສ່ວນຫຼັກ", slideNo, TOTAL);
    const items = [
      ["01", "ບົດນຳສະເໜີ", "ຄວາມເປັນມາ, ບັນຫາ, ຈຸດປະສົງ, ຂອບເຂດ ແລະ ແຜນງານ"],
      ["02", "ເທັກໂນໂລຊີ & ທິດສະດີ", "Next.js 15, React 19, TypeScript, Prisma, PostgreSQL & RBAC"],
      ["03", "ການວິເຄາະ & ອອກແບບລະບົບ", "ລະບົບເກົ່າ-ໃໝ່, Context, PHC, DFD, ER Diagram & Table Mapping"],
      ["04", "ຜົນການພັດທະນາ & ສາທິດລະບົບ", "ໜ້າຈໍຈິງ 19 ໜ້າຈໍ: Master Data, ຂາຍສົ່ງ-ຍ່ອຍ, ຕິດໜີ້ & 8 ລາຍງານ"],
      ["05", "ສະຫຼຸບ & ແນວທາງອະນາຄົດ", "ຜົນການທົດສອບ QA, ຈຸດດີ, ຈຸດອ່ອນ ແລະ ການພັດທະນາຕໍ່ຍອດ"],
    ];
    items.forEach(([num, t, desc], idx) => {
      const y = 1.45 + idx * 1.05;
      s.addShape("roundRect", { x: 0.8, y, w: 1.0, h: 0.82, fill: { color: C.tealDark }, rectRadius: 0.1 });
      s.addText(num, { x: 0.8, y, w: 1.0, h: 0.82, align: "center", valign: "middle", fontFace: FONT_EN, fontSize: 20, bold: true, color: C.white });
      s.addShape("roundRect", { x: 1.95, y, w: 10.6, h: 0.82, fill: { color: C.white }, line: { color: C.slate200, width: 1 }, rectRadius: 0.1 });
      s.addText(t, { x: 2.2, y: y + 0.08, w: 10.1, h: 0.34, fontFace: FONT_LAO, fontSize: 15, bold: true, color: C.navy });
      s.addText(desc, { x: 2.2, y: y + 0.44, w: 10.1, h: 0.32, fontFace: FONT_LAO, fontSize: 11.5, color: C.slate500 });
    });
  }

  // =========================================================================
  // SLIDE 3: SECTION 1 DIVIDER
  // =========================================================================
  slideNo++;
  addSectionSlide(pptx, "ບົດທີ 1", "ບົດນຳສະເໜີ", "ຄວາມເປັນມາ, ບັນຫາປັດຈຸບັນ, ຈຸດປະສົງ, ຂອບເຂດ ແລະ ປະໂຫຍດ");

  // =========================================================================
  // SLIDE 4: BACKGROUND & CURRENT PROBLEMS
  // =========================================================================
  {
    const s = nextSlide();
    addContentHeader(s, "1.1 ຄວາມເປັນມາ ແລະ ບັນຫາຂອງລະບົບປັດຈຸບັນ", `${brief.organization.name_lo} · ${brief.organization.address_lo}`, slideNo, TOTAL);
    addCard(
      s,
      0.6,
      1.32,
      12.13,
      1.68,
      "ຄວາມເປັນມາຂອງລະບົບ (Background)",
      [
        "• ການຂະຫຍາຍຕົວທາງດ້ານເສດຖະກິດ-ການຄ້າ ແລະ ການແຂ່ງຂັນຂອງທຸລະກິດຮ້ານຂາຍເຄື່ອງສົ່ງ-ຍ່ອຍ ເຮັດໃຫ້ຕ້ອງນຳເຕັກໂນໂລຊີຄອມພິວເຕີເຂົ້າມາຊ່ວຍບໍລິຫານຂໍ້ມູນໃຫ້ສະດວກ, ວ່ອງໄວ ແລະ ຊັດເຈນ.",
        `• ${brief.organization.name_lo} (${brief.organization.address_lo}) ມີລູກຄ້າຊື້-ຂາຍທຸກມື້ ແຕ່ລະບົບເກົ່າຍັງຈົດບັນທຶກໃສ່ປຶ້ມ-ເຈ້ຍ ຈຶ່ງພັດທະນາລະບົບຈັດການຖານຂໍ້ມູນຂຶ້ນເພື່ອແກ້ໄຂບັນຫາ.`,
      ].join("\n"),
      C.tealDark,
      10.5
    );
    addCard(s, 0.6, 3.16, 5.9, 1.76, "1. ບັນທຶກຂໍ້ມູນດ້ວຍເຈ້ຍ ຊັກຊ້າ ແລະ ອາດສູນຫາຍ", "ການຈົດບັນທຶກສິນຄ້າ ແລະ ການຂາຍໃສ່ປຶ້ມບັນຊີເຮັດໃຫ້ຄົ້ນຫາຂໍ້ມູນຍາກ, ໃຊ້ເວລາດົນ ແລະ ສ່ຽງຕໍ່ການສູນຫາຍຂອງເອກະສານ.", C.rose, 10.5);
    addCard(s, 6.83, 3.16, 5.9, 1.76, "2. ຄິດໄລ່ໃບບິນ & ລາຍຮັບ-ລາຍຈ່າຍ ມັກຜິດພາດ", "ຕ້ອງບວກໃບບິນດ້ວຍເຄື່ອງຄິດເລກເທື່ອລະໃບ ທັງລາຄາຂາຍສົ່ງ ແລະ ຂາຍຍ່ອຍ ເຮັດໃຫ້ການສະຫຼຸບປະຈຳວັນ/ເດືອນຜິດພາດໄດ້ງ່າຍ.", C.amber, 10.5);
    addCard(s, 0.6, 5.08, 5.9, 1.76, "3. ບໍ່ສາມາດກວດສອບສະຕັອກຄົງເຫຼືອໄດ້ທັນທີ", "ຕ້ອງນັບສິນຄ້າຕົວຈິງໃນສາງເທື່ອລະລາຍການ ບໍ່ຮູ້ທັນທີວ່າສິນຄ້າໃດໃກ້ໝົດ ເຮັດໃຫ້ສັ່ງຊື້ບໍ່ທັນຄວາມຕ້ອງການ.", C.tealDark, 10.5);
    addCard(s, 6.83, 5.08, 5.9, 1.76, "4. ການຕິດຕາມລູກຄ້າຕິດໜີ້ມີຄວາມຫຍຸ້ງຍາກ", "ລູກຄ້າຊື້ແບບຕິດໜີ້ ແລະ ຊຳລະຫຼາຍງວດ ຕ້ອງຄົ້ນຫາຊື່ຕາມປຶ້ມເກົ່າ ເຮັດໃຫ້ອັບເດດຍອດໜີ້ຊ້າ ແລະ ອາດຫຼົງລືມ.", C.navy, 10.5);
  }

  // =========================================================================
  // SLIDE 5: OBJECTIVES & SCOPE
  // =========================================================================
  {
    const s = nextSlide();
    addContentHeader(s, "1.2 ຈຸດປະສົງ ແລະ 1.3 ຂອບເຂດຂອງການສຶກສາ", "ເປົ້າໝາຍ ແລະ ໂຄງສ້າງຫຼັກຂອງລະບົບໃໝ່", slideNo, TOTAL);
    addCard(
      s,
      0.6,
      1.45,
      5.8,
      5.2,
      "ຈຸດປະສົງຂອງການສຶກສາ",
      "• ສຶກສາ ແລະ ວິເຄາະຂະບວນການເຮັດວຽກຂອງຮ້ານຂາຍເຄື່ອງສົ່ງ-ຍ່ອຍ ສຸກສະໄໝ.\n\n• ອອກແບບຖານຂໍ້ມູນແບບສຳພັນ 12 ຕາຕະລາງທຸລະກິດ + 5 ຕາຕະລາງພື້ນຖານ.\n\n• ພັດທະນາເວັບແອັບພລິເຄຊັນທີ່ຮອງຮັບການຂາຍສົ່ງ-ຍ່ອຍ, ຕັດ-ເພີ່ມສະຕັອກອັດຕະໂນມັດ, ຮັບຊຳລະໜີ້ ແລະ ພິມລາຍງານທາງການລາວ.\n\n• ທົດສອບລະບົບໃຫ້ພ້ອມນຳໃຊ້ຕົວຈິງ.",
      C.tealDark
    );
    addCard(
      s,
      6.7,
      1.45,
      6.0,
      5.2,
      "ຂອບເຂດຂອງລະບົບ (2 Roles · 17 ຕາຕະລາງ)",
      "• ກຸ່ມ 1.0 ຂໍ້ມູນພື້ນຖານ (5 ໂມດູນ):\n  ພະນັກງານ, ລູກຄ້າ, ປະເພດສິນຄ້າ, ສິນຄ້າ, ຜູ້ສະໜອງ\n\n• ກຸ່ມ 2.0 ການດຳເນີນງານຫຼັກ (4 ໂມດູນ):\n  ການຂາຍສົ່ງ/ຍ່ອຍ, ຊຳລະເງິນ/ຕິດໜີ້, ສັ່ງຊື້, ນຳເຂົ້າສິນຄ້າ\n\n• ກຸ່ມ 3.0 ລາຍງານພ້ອມພິມ (8 ລາຍການ):\n  ສິນຄ້າ, ພະນັກງານ, ການຂາຍ, ຊຳລະ/ຕິດໜີ້, ສັ່ງຊື້, ລາຍຮັບ, ລາຍຈ່າຍ, ໃບບິນ\n\n• ຮອງຮັບ 4 ພາສາ (lo / th / en / zh) + Audit Logs",
      C.amber
    );
  }

  // =========================================================================
  // SLIDE 6: BENEFITS & TIMELINE
  // =========================================================================
  {
    const s = nextSlide();
    addContentHeader(s, "1.4 ປະໂຫຍດທີ່ຄາດວ່າຈະໄດ້ຮັບ ແລະ 1.5 ແຜນການດຳເນີນງານ", "ຜົນປະໂຫຍດຕໍ່ນັກສຶກສາ, ອົງກອນ ແລະ ໄລຍະເວລາດຳເນີນໂຄງການ", slideNo, TOTAL);
    addCard(s, 0.6, 1.45, 5.9, 2.5, "ປະໂຫຍດຕໍ່ນັກສຶກສາ", "• ຝຶກທັກສະການວິເຄາະ-ອອກແບບລະບົບ (SA/SD) ຈາກໂຈດທຸລະກິດຈິງ.\n• ພັດທະນາຄວາມຊຳນານ Full-Stack Web (Next.js 15 + Prisma + PostgreSQL).\n• ຮຽນຮູ້ການຂຽນ Unit Test ແລະ ການຈັດທຳເອກະສານມາດຕະຖານ.", C.tealDark);
    addCard(s, 6.8, 1.45, 5.9, 2.5, "ປະໂຫຍດຕໍ່ອົງກອນ (ຮ້ານ ສຸກສະໄໝ)", "• ອອກໃບບິນວ່ອງໄວ, ຫຼຸດຄວາມຜິດພາດໃນການຄິດໄລ່ລາຄາສົ່ງ-ຍ່ອຍ.\n• ກວດສອບສະຕັອກຄົງເຫຼືອ ແລະ ລູກຄ້າຕິດໜີ້ໄດ້ແບບ Real-time.\n• ພິມລາຍງານລາຍຮັບ-ລາຍຈ່າຍທາງການລາວໄດ້ທັນທີ.", C.emerald);

    // Visual timeline bar
    const phases = [
      ["ກ.ຍ – ຕ.ລ", "ເກັບກຳຂໍ້ມູນ & ວິເຄາະ", C.tealDark],
      ["ພ.ຈ – ມ.ກ", "ອອກແບບ DFD/ER & Proposal", C.tealDeep],
      ["ກ.ພ – ເມ.ສ", "ພັດທະນາລະບົບ & ຖານຂໍ້ມູນ", C.amber],
      ["ພ.ພ – ມິ.ຖ", "ທົດສອບ, ຂຽນບົດ & ປ້ອງກັນ", C.navy],
    ];
    s.addText("ແຜນການດຳເນີນງານໂດຍຫຍໍ້ (ສົກສຶກສາ 2025–2026)", { x: 0.6, y: 4.3, w: 12, h: 0.4, fontFace: FONT_LAO, fontSize: 14, bold: true, color: C.navy });
    phases.forEach(([date, label, col], idx) => {
      const x = 0.6 + idx * 3.08;
      s.addShape("roundRect", { x, y: 4.85, w: 2.9, h: 1.65, fill: { color: col }, rectRadius: 0.1 });
      s.addText(date, { x: x + 0.15, y: 5.0, w: 2.6, h: 0.4, fontFace: FONT_LAO, fontSize: 13, bold: true, color: C.tealLight });
      s.addText(label, { x: x + 0.15, y: 5.45, w: 2.6, h: 0.85, fontFace: FONT_LAO, fontSize: 13, bold: true, color: C.white });
    });
  }

  // =========================================================================
  // SLIDE 7: SECTION 2 DIVIDER
  // =========================================================================
  slideNo++;
  addSectionSlide(pptx, "ບົດທີ 2", "ທິດສະດີ ແລະ ເທັກໂນໂລຊີ", "ສະຖາປັດຕະຍະກຳເວັບ, Tech Stack, ຖານຂໍ້ມູນ PostgreSQL & ຄວາມປອດໄພ");

  // =========================================================================
  // SLIDE 8: TECH STACK GRID
  // =========================================================================
  {
    const s = nextSlide();
    addContentHeader(s, "2.2 ເທັກໂນໂລຊີ ແລະ ເຄື່ອງມືທີ່ໃຊ້ພັດທະນາ (Tech Stack)", "Full-Stack Modern Web Architecture ທີ່ໝັ້ນຄົງ, ປອດໄພ ແລະ ວ່ອງໄວ", slideNo, TOTAL);
    const stack = [
      ["Next.js 15 (App Router)", "Full-Stack React Framework ຮອງຮັບ Server Components & Server Actions", C.navy],
      ["React 19 + TypeScript", "ສ້າງ UI ຕອບສະໜອງໄວ (Optimistic UI) ພ້ອມ Static Type Safety", C.tealDark],
      ["Tailwind CSS v4", "ອອກແບບໜ້າຈໍສະອາດຕາ ພ້ອມ @media print ສຳລັບໃບບິນທາງການລາວ", C.tealAccent],
      ["Auth.js v5 (RBAC)", "ຢືນຢັນຕົວຕົນດ້ວຍ JWT + bcryptjs ແຍກສິດ ADMIN ແລະ USER", C.amber],
      ["PostgreSQL 16 + Docker", "ຖານຂໍ້ມູນ RDBMS ມາດຕະຖານ ຮອງຮັບ ACID Transaction & Backup/Restore", C.tealDeep],
      ["Prisma ORM + Bun", "Schema-first ORM ປ້ອງກັນ SQL Injection ພ້ອມ Bun Test Runner ຄວາມໄວສູງ", C.emerald],
    ];
    stack.forEach(([title, desc, col], idx) => {
      const colIdx = idx % 3;
      const rowIdx = Math.floor(idx / 3);
      addCard(s, 0.6 + colIdx * 4.12, 1.45 + rowIdx * 2.65, 3.9, 2.35, title, desc, col);
    });
  }

  // =========================================================================
  // SLIDE 9: RBAC, I18N & AUDIT LOGS
  // =========================================================================
  {
    const s = nextSlide();
    addContentHeader(s, "2.3 ການກຳນົດສິດ RBAC, ລະບົບ 4 ພາສາ ແລະ Audit Logs", "ມາດຕະຖານຄວາມປອດໄພ ແລະ ຄວາມໂປ່ງໃສໃນການນຳໃຊ້ລະບົບ", slideNo, TOTAL);
    addCard(
      s,
      0.6,
      1.45,
      5.9,
      3.5,
      "ADMIN — ເຈົ້າຂອງຮ້ານ / ຜູ້ບໍລິຫານ",
      "• ຈັດການຂໍ້ມູນພື້ນຖານທັງໝົດ 5 ໂມດູນ (CRUD ຄົບ)\n• ສັ່ງຊື້ສິນຄ້າ (PO) & ນຳເຂົ້າສິນຄ້າ (Stock Import)\n• ຂາຍສິນຄ້າ & ຮັບຊຳລະໜີ້\n• ເບິ່ງ & ພິມລາຍງານທັງໝົດ 8 ລາຍການ\n• ກວດສອບປະຫວັດການໃຊ້ງານ (Audit Logs)",
      C.tealDark
    );
    addCard(
      s,
      6.8,
      1.45,
      5.9,
      3.5,
      "USER — ພະນັກງານຂາຍ",
      "• ຂາຍສິນຄ້າ (ຂາຍສົ່ງ / ຂາຍຍ່ອຍ) & ພິມໃບບິນ\n• ຮັບຊຳລະໜີ້ຈາກລູກຄ້າຕິດໜີ້\n• ກວດສອບສະຕັອກສິນຄ້າ & ຈັດການຂໍ້ມູນລູກຄ້າ\n• ເບິ່ງລາຍງານການຂາຍ & ລາຍງານຊຳລະ/ຕິດໜີ້\n• ບໍ່ສາມາດລຶບຂໍ້ມູນສຳຄັນ ຫຼື ແກ້ໄຂລາຄາທຶນໄດ້",
      C.amber
    );
    addCard(
      s,
      0.6,
      5.2,
      12.1,
      1.5,
      "ລະບົບຫຼາຍພາສາ (i18n 4 ພາສາ) & ACID Transaction",
      "ຮອງຮັບການປ່ຽນພາສາທັນທີ 4 ພາສາ: ພາສາລາວ (lo) · ພາສາໄທ (th) · ພາສາອັງກິດ (en) · ພາສາຈີນ (zh)  |  ທຸກການຕັດ-ເພີ່ມສະຕັອກ ແລະ ຮັບຊຳລະໜີ້ ເຮັດວຽກພາຍໃນ prisma.$transaction() ພ້ອມບັນທຶກ Audit Log ອັດຕະໂນມັດ.",
      C.navy
    );
  }

  // =========================================================================
  // SLIDE 10: SECTION 3 DIVIDER
  // =========================================================================
  slideNo++;
  addSectionSlide(pptx, "ບົດທີ 3", "ການວິເຄາະ & ອອກແບບລະບົບ", "ລະບົບເກົ່າ-ໃໝ່, Context Diagram, PHC, DFD, E-R Diagram & Table Mapping");

  // =========================================================================
  // SLIDE 11: OLD VS NEW SYSTEM (NATIVE EDITABLE SHAPES)
  // =========================================================================
  {
    const s = nextSlide();
    addContentHeader(s, "3.1 ປຽບທຽບການເຮັດວຽກ: ລະບົບເກົ່າ vs ລະບົບໃໝ່", "ປ່ຽນຈາກການບັນທຶກດ້ວຍເຈ້ຍ ສູ່ລະບົບເວັບແອັບພລິເຄຊັນແບບ Real-time (ແກ້ໄຂໄດ້ໃນ PowerPoint)", slideNo, TOTAL);
    drawOldVsNewSlide(s);
  }

  // =========================================================================
  // SLIDE 12: CONTEXT DIAGRAM (NATIVE EDITABLE SHAPES)
  // =========================================================================
  {
    const s = nextSlide();
    addContentHeader(s, "3.2.4 ແຜນພາບລວມຂອງລະບົບ (Context Diagram)", "ສະແດງການຕິດຕໍ່ລະຫວ່າງລະບົບກັບ 4 ໜ່ວຍງານພາຍນອກ (ADMIN, USER, Customer, Supplier)", slideNo, TOTAL);
    drawContextDiagramSlide(s);
  }

  // =========================================================================
  // SLIDE 13: PHC (NATIVE EDITABLE SHAPES)
  // =========================================================================
  {
    const s = nextSlide();
    addContentHeader(s, "3.2.5 ແຜນພາບ Process Hierarchy Chart (PHC)", "ໂຄງສ້າງຂະບວນການ 3 ກຸ່ມຫຼັກ: 1.0 Master Data · 2.0 Transactions · 3.0 Reports", slideNo, TOTAL);
    drawPhcSlide(s);
  }

  // =========================================================================
  // SLIDE 14: DFD LEVEL 0 (NATIVE EDITABLE SHAPES)
  // =========================================================================
  {
    const s = nextSlide();
    addContentHeader(s, "3.2.6 ແຜນພາບກະແສຂໍ້ມູນລະດັບສູນ (DFD Level 0)", "ສະແດງການໄຫຼຂອງຂໍ້ມູນລະຫວ່າງ Process 1.0, 2.0, 3.0 ກັບແຟ້ມຂໍ້ມູນ D1 – D9", slideNo, TOTAL);
    drawDfdLevel0Slide(s);
  }

  // =========================================================================
  // SLIDE 15: ER DIAGRAM (NATIVE EDITABLE SHAPES)
  // =========================================================================
  {
    const s = nextSlide();
    addContentHeader(s, "3.2.7 ແບບຈຳລອງຄວາມສຳພັນລະຫວ່າງຂໍ້ມູນ (E-R Diagram)", "ອອກແບບຕົງກັບ prisma/schema.prisma 100% — 12 ຕາຕະລາງທຸລະກິດ + 5 ຕາຕະລາງພື້ນຖານ", slideNo, TOTAL);
    drawErDiagramSlide(s);
  }

  // =========================================================================
  // SLIDE 16: TABLE MAPPING (NATIVE EDITABLE SHAPES)
  // =========================================================================
  {
    const s = nextSlide();
    addContentHeader(s, "3.2.8 Table Mapping Entity-Relation Diagram", "ລາຍລະອຽດ Primary Key (PK), Unique Key (UK) ແລະ Foreign Key (FK) ຂອງທຸກຕາຕະລາງ", slideNo, TOTAL);
    drawTableMappingSlide(s);
  }

  // =========================================================================
  // SLIDE 17: SECTION 4 DIVIDER
  // =========================================================================
  slideNo++;
  addSectionSlide(pptx, "ບົດທີ 4", "ຜົນການພັດທະນາ & ສາທິດລະບົບ", "ພາບໜ້າຈໍຕົວຈິງທັງ 19 ໜ້າຈໍ ພ້ອມຂໍ້ມູນຕົວຢ່າງພາສາລາວ");

  // =========================================================================
  // SLIDE 18: LOGIN & DASHBOARD
  // =========================================================================
  {
    const s = nextSlide();
    addContentHeader(s, "4.1.1 ໜ້າເຂົ້າສູ່ລະບົບ (Login) & 4.1.2 ໜ້າຫຼັກ (Dashboard)", "ຢືນຢັນຕົວຕົນ RBAC ແລະ ສະແດງ KPI ຍອດຂາຍ, ໜີ້ຄ້າງຊຳລະ, ສິນຄ້າໃກ້ໝົດແບບ Real-time", slideNo, TOTAL);
    addFittedImage(s, "fig-4-1-login.png", 0.6, 1.45, 5.9, 4.75);
    addFittedImage(s, "fig-4-2-dashboard.png", 6.8, 1.45, 5.9, 4.75);
    s.addText("ໜ້າຟອມ Login (/login) — Auth.js v5", { x: 0.6, y: 6.32, w: 5.9, h: 0.35, align: "center", fontFace: FONT_LAO, fontSize: 11.5, bold: true, color: C.navy });
    s.addText("ໜ້າຫຼັກ Dashboard (/) — 4 KPI + ລາຍການຂາຍຫຼ້າສຸດ + ສະຕັອກຕ່ຳ", { x: 6.8, y: 6.32, w: 5.9, h: 0.35, align: "center", fontFace: FONT_LAO, fontSize: 11.5, bold: true, color: C.navy });
  }

  // =========================================================================
  // SLIDE 19: MASTER DATA (EMPLOYEES & CUSTOMERS)
  // =========================================================================
  {
    const s = nextSlide();
    addContentHeader(s, "4.1.3 – 4.1.4 ຈັດການຂໍ້ມູນພະນັກງານ ແລະ ຂໍ້ມູນລູກຄ້າ", "ລະບົບ CRUD ຄົບຖ້ວນ (ເພີ່ມ, ແກ້ໄຂ, ລຶບ, ຄົ້ນຫາ, ແບ່ງໜ້າ) ພ້ອມ Confirm Dialog", slideNo, TOTAL);
    addFittedImage(s, "fig-4-3-employees.png", 0.6, 1.45, 5.9, 4.75);
    addFittedImage(s, "fig-4-4-customers.png", 6.8, 1.45, 5.9, 4.75);
    s.addText("ຈັດການຂໍ້ມູນພະນັກງານ (/employees)", { x: 0.6, y: 6.32, w: 5.9, h: 0.35, align: "center", fontFace: FONT_LAO, fontSize: 11.5, bold: true, color: C.navy });
    s.addText("ຈັດການຂໍ້ມູນລູກຄ້າ (/customers)", { x: 6.8, y: 6.32, w: 5.9, h: 0.35, align: "center", fontFace: FONT_LAO, fontSize: 11.5, bold: true, color: C.navy });
  }

  // =========================================================================
  // SLIDE 20: MASTER DATA (PRODUCTS & SUPPLIERS)
  // =========================================================================
  {
    const s = nextSlide();
    addContentHeader(s, "4.1.5 – 4.1.7 ຈັດການສິນຄ້າ, ປະເພດສິນຄ້າ ແລະ ຜູ້ສະໜອງ", "ກຳນົດ 3 ລະດັບລາຄາ (ທຶນ / ຂາຍສົ່ງ / ຂາຍຍ່ອຍ) ພ້ອມປ້າຍສີແຈ້ງເຕືອນສະຕັອກ", slideNo, TOTAL);
    addFittedImage(s, "fig-4-6-products.png", 0.6, 1.45, 5.9, 4.75);
    addFittedImage(s, "fig-4-7-suppliers.png", 6.8, 1.45, 5.9, 4.75);
    s.addText("ຈັດການຂໍ້ມູນສິນຄ້າ (/products) — ບາໂຄ້ດ + 3 ລາຄາ + ສະຕັອກ", { x: 0.6, y: 6.32, w: 5.9, h: 0.35, align: "center", fontFace: FONT_LAO, fontSize: 11.5, bold: true, color: C.navy });
    s.addText("ຈັດການຂໍ້ມູນຜູ້ສະໜອງ (/suppliers)", { x: 6.8, y: 6.32, w: 5.9, h: 0.35, align: "center", fontFace: FONT_LAO, fontSize: 11.5, bold: true, color: C.navy });
  }

  // =========================================================================
  // SLIDE 21: CORE TRANSACTION — SALES
  // =========================================================================
  {
    const s = nextSlide();
    addContentHeader(s, "4.1.8 ການຂາຍສິນຄ້າ — ຂາຍສົ່ງ / ຂາຍຍ່ອຍ (/sales)", "ລະບົບຂາຍຫຼັກພ້ອມຕັດສະຕັອກອັດຕະໂນມັດ ແລະ ອອກໃບບິນທັນທີ", slideNo, TOTAL);
    addFittedImage(s, "fig-4-8-sales.png", 0.6, 1.4, 8.3, 5.3);
    addCard(
      s,
      9.15,
      1.4,
      3.6,
      5.3,
      "ຈຸດເດັ່ນໂມດູນການຂາຍ",
      "• ສະຫຼັບລາຄາ ຂາຍຍ່ອຍ / ຂາຍສົ່ງ ອັດຕະໂນມັດ.\n\n• ກວດສອບສະຕັອກກ່ອນຂາຍ ປ້ອງກັນການຂາຍເກີນຈຳນວນ.\n\n• ຮອງຮັບສະຖານະ:\n  - ຊຳລະແລ້ວ (PAID)\n  - ຊຳລະບາງສ່ວນ (PARTIAL)\n  - ຕິດໜີ້ (CREDIT)\n\n• ຕັດສະຕັອກອັດຕະໂນມັດໃນ prisma.$transaction()\n\n• ກົດ ພິມໃບບິນ ໄດ້ທັນທີ.",
      C.tealDark
    );
  }

  // =========================================================================
  // SLIDE 22: CORE TRANSACTION — PAYMENTS & CREDIT
  // =========================================================================
  {
    const s = nextSlide();
    addContentHeader(s, "4.1.9 ການຊຳລະເງິນ / ຕິດໜີ້ (/payments)", "ຕິດຕາມບິນຄ້າງຊຳລະ ແລະ ບັນທຶກການຮັບຊຳລະໜີ້ແບບ Real-time", slideNo, TOTAL);
    addFittedImage(s, "fig-4-9-payments.png", 0.6, 1.4, 8.3, 5.3);
    addCard(
      s,
      9.15,
      1.4,
      3.6,
      5.3,
      "ຂັ້ນຕອນການຮັບຊຳລະໜີ້",
      "• ສະແດງລາຍການບິນຕິດໜີ້ທັງໝົດແຍກຊັດເຈນ.\n\n• ຮອງຮັບການຊຳລະບາງສ່ວນ (ຫຼາຍງວດ) ຫຼື ຊຳລະຄົບຈຳນວນ.\n\n• ຮອງຮັບທັງ ເງິນສົດ (CASH) ແລະ ໂອນເງິນ (TRANSFER).\n\n• ອັບເດດຍອດໜີ້ & ສະຖານະບິນເປັນ PAID ອັດຕະໂນມັດ.\n\n• ອອກເລກໃບຮັບເງິນ PAY-xxxx & ພິມໃບບິນ.",
      C.amber
    );
  }

  // =========================================================================
  // SLIDE 23: PURCHASE ORDERS & STOCK IMPORTS
  // =========================================================================
  {
    const s = nextSlide();
    addContentHeader(s, "4.1.10 ການສັ່ງຊື້ສິນຄ້າ & 4.1.11 ການນຳເຂົ້າສິນຄ້າ", "ເຊື່ອມໂຍງໃບສັ່ງຊື້ (PO) → ໃບນຳເຂົ້າ (IMP) → ເພີ່ມສະຕັອກອັດຕະໂນມັດ", slideNo, TOTAL);
    addFittedImage(s, "fig-4-10-purchase-orders.png", 0.6, 1.45, 5.9, 4.75);
    addFittedImage(s, "fig-4-11-stock-imports.png", 6.8, 1.45, 5.9, 4.75);
    s.addText("ການສັ່ງຊື້ສິນຄ້າ (/purchase-orders) — ສະຖານະ ORDERED / RECEIVED", { x: 0.6, y: 6.32, w: 5.9, h: 0.35, align: "center", fontFace: FONT_LAO, fontSize: 11, bold: true, color: C.navy });
    s.addText("ການນຳເຂົ້າສິນຄ້າ (/stock-imports) — ດຶງ PO & ເພີ່ມສະຕັອກອັດຕະໂນມັດ", { x: 6.8, y: 6.32, w: 5.9, h: 0.35, align: "center", fontFace: FONT_LAO, fontSize: 11, bold: true, color: C.navy });
  }

  // =========================================================================
  // SLIDE 24: PRINTABLE REPORTS (PART 1)
  // =========================================================================
  {
    const s = nextSlide();
    addContentHeader(s, "4.1.12 – 4.1.16 ລາຍງານພ້ອມພິມທາງການລາວ (ສ່ວນທີ 1)", "ຫົວເອກະສານທາງການລາວ + ຕົວກອງຊ່ວງວັນທີ/ສະຖານະ + @media print A4", slideNo, TOTAL);
    addFittedImage(s, "fig-4-12-report-products.png", 0.6, 1.45, 5.9, 4.75);
    addFittedImage(s, "fig-4-14-report-sales.png", 6.8, 1.45, 5.9, 4.75);
    s.addText("ລາຍງານຂໍ້ມູນສິນຄ້າ & ມູນຄ່າສະຕັອກລວມ", { x: 0.6, y: 6.32, w: 5.9, h: 0.35, align: "center", fontFace: FONT_LAO, fontSize: 11.5, bold: true, color: C.navy });
    s.addText("ລາຍງານຂໍ້ມູນການຂາຍ (ກອງຕາມວັນທີ & ສະຖານະ)", { x: 6.8, y: 6.32, w: 5.9, h: 0.35, align: "center", fontFace: FONT_LAO, fontSize: 11.5, bold: true, color: C.navy });
  }

  // =========================================================================
  // SLIDE 25: PRINTABLE REPORTS (PART 2) & RECEIPT
  // =========================================================================
  {
    const s = nextSlide();
    addContentHeader(s, "4.1.17 – 4.1.19 ລາຍງານລາຍຮັບ-ລາຍຈ່າຍ & ໃບບິນພ້ອມພິມ", "ສະຫຼຸບລາຍຮັບ-ລາຍຈ່າຍຕາມຊ່ວງວັນທີ ແລະ ໃບບິນຂາຍ/ຊຳລະໜີ້ມອບໃຫ້ລູກຄ້າ", slideNo, TOTAL);
    addFittedImage(s, "fig-4-17-report-income.png", 0.6, 1.45, 5.9, 4.75);
    addFittedImage(s, "fig-4-19-receipt.png", 6.8, 1.45, 5.9, 4.75);
    s.addText("ລາຍງານລາຍຮັບ (/reports/income) & ລາຍຈ່າຍ (/reports/expenses)", { x: 0.6, y: 6.32, w: 5.9, h: 0.35, align: "center", fontFace: FONT_LAO, fontSize: 11, bold: true, color: C.navy });
    s.addText("ໃບບິນຂາຍ / ຊຳລະໜີ້ (/reports/receipts/[id]) ພ້ອມຊ່ອງລາຍເຊັນ", { x: 6.8, y: 6.32, w: 5.9, h: 0.35, align: "center", fontFace: FONT_LAO, fontSize: 11, bold: true, color: C.navy });
  }

  // =========================================================================
  // SLIDE 26: QA & VERIFICATION
  // =========================================================================
  {
    const s = nextSlide();
    addContentHeader(s, "ຜົນການທົດສອບຄຸນນະພາບລະບົບ (QA & Verification)", "ຜ່ານການກວດສອບທາງເຕັກນິກຄົບທຸກຂັ້ນຕອນ 100%", slideNo, TOTAL);
    const kpis = [
      ["0 Errors", "TypeScript Typecheck", "bun run typecheck ຜ່ານ 100%", C.tealDark],
      ["9 / 9 Pass", "Automated Unit Tests", "1,198 Assertions (bun test)", C.emerald],
      ["21 Routes", "Production Build", "Next.js 15 Build ສຳເລັດສົມບູນ", C.navy],
      ["17 Tables", "PostgreSQL Sync", "Prisma db:push & Seed ສຳເລັດ", C.amber],
    ];
    kpis.forEach(([big, title, sub, col], idx) => {
      const x = 0.6 + idx * 3.08;
      s.addShape("roundRect", { x, y: 1.6, w: 2.88, h: 2.35, fill: { color: C.white }, line: { color: C.slate200, width: 1 }, rectRadius: 0.12 });
      s.addShape("rect", { x, y: 1.6, w: 2.88, h: 0.12, fill: { color: col } });
      s.addText(big, { x, y: 1.95, w: 2.88, h: 0.75, align: "center", fontFace: FONT_EN, fontSize: 28, bold: true, color: col });
      s.addText(title, { x: x + 0.1, y: 2.75, w: 2.68, h: 0.4, align: "center", fontFace: FONT_EN, fontSize: 13, bold: true, color: C.navy });
      s.addText(sub, { x: x + 0.1, y: 3.2, w: 2.68, h: 0.55, align: "center", fontFace: FONT_LAO, fontSize: 11, color: C.slate500 });
    });

    addCard(
      s,
      0.6,
      4.35,
      12.13,
      2.3,
      "ການກວດສອບ Single Source of Truth",
      "• ໂຄງສ້າງຖານຂໍ້ມູນ 12 Domain Models ຕົງກັບ ER Diagram, Table Mapping ແລະ Data Dictionary 100%.\n• ທຸກຄຳແປ i18n ຄົບທັງ 4 ພາສາ (lo, th, en, zh) ຜ່ານການກວດສອບອັດຕະໂນມັດໃນ tests/core.test.ts.\n• ທຸກໜ້າຈໍທັງ 19 ໜ້າຈໍທົດສອບການລັນຈິງກັບຖານຂໍ້ມູນ PostgreSQL ໃນ Docker ສຳເລັດສົມບູນ.",
      C.tealDark
    );
  }

  // =========================================================================
  // SLIDE 27: CHAPTER 5 — CONCLUSION, PROS, CONS & FUTURE
  // =========================================================================
  {
    const s = nextSlide();
    addContentHeader(s, "ບົດທີ 5 ສະຫຼຸບ, ຈຸດດີ, ຈຸດອ່ອນ ແລະ ແນວທາງອະນາຄົດ", "ສະຫຼຸບຜົນສຳເລັດຂອງໂຄງການ ແລະ ແຜນການພັດທະນາຕໍ່ຍອດ", slideNo, TOTAL);
    addCard(
      s,
      0.6,
      1.45,
      3.85,
      5.2,
      "ຈຸດດີຂອງລະບົບ",
      "• ເຮັດວຽກຜ່ານເວັບບຣາວເຊີ, ຮອງຮັບ 4 ພາສາ (lo/th/en/zh).\n\n• ຕັດ-ເພີ່ມສະຕັອກ ແລະ ອັບເດດຍອດໜີ້ອັດຕະໂນມັດໃນ ACID Transaction.\n\n• ມີ RBAC (ADMIN/USER) & Audit Logs ກວດສອບຍ້ອນຫຼັງໄດ້.\n\n• ພິມໃບບິນ & ລາຍງານທາງການລາວຄົບ 8 ລາຍການ.",
      C.emerald
    );
    addCard(
      s,
      4.74,
      1.45,
      3.85,
      5.2,
      "ຈຸດອ່ອນ / ຂໍ້ຈຳກັດ",
      "• ຍັງບໍ່ທັນຮອງຮັບການເຮັດວຽກແບບ Offline ເມື່ອບໍ່ສາມາດເຊື່ອມຕໍ່ເຊີເວີຖານຂໍ້ມູນ.\n\n• ຍັງບໍ່ທັນມີລະບົບແຈ້ງເຕືອນອັດຕະໂນມັດຜ່ານມືຖືເມື່ອສິນຄ້າໃກ້ໝົດ.\n\n• ໄລຍະເວລາທົດລອງພາກສະໜາມໃນຮ້ານຕົວຈິງຍັງມີຈຳກັດ.",
      C.rose
    );
    addCard(
      s,
      8.88,
      1.45,
      3.85,
      5.2,
      "ແນວທາງໃນອະນາຄົດ",
      "• ເພີ່ມການສົ່ງອອກລາຍງານເປັນໄຟລ໌ Excel (.xlsx).\n\n• ເຊື່ອມຕໍ່ເຄື່ອງສະແກນບາໂຄ້ດ ແລະ ເຄື່ອງພິມໃບບິນຄວາມຮ້ອນ 80mm.\n\n• ເພີ່ມການແຈ້ງເຕືອນຜ່ານ WhatsApp / LINE.\n\n• ເພີ່ມກຣາຟວິເຄາະກຳໄລ-ຂາດທຶນ ແລະ ຮອງຮັບຫຼາຍສາຂາ.",
      C.tealDark
    );
  }

  // =========================================================================
  // SLIDE 28: THANK YOU / Q&A
  // =========================================================================
  {
    const s = nextSlide();
    s.background = { color: C.navy };
    s.addShape("rect", { x: 0, y: 0, w: 13.333, h: 0.2, fill: { color: C.tealAccent } });
    s.addShape("rect", { x: 0, y: 7.3, w: 13.333, h: 0.2, fill: { color: C.tealDark } });

    s.addText("ຂໍຂອບໃຈ", {
      x: 0.8,
      y: 1.8,
      w: 11.733,
      h: 1.2,
      align: "center",
      fontFace: FONT_LAO,
      fontSize: 48,
      bold: true,
      color: C.white,
    });
    s.addText("Thank You  |  Q & A", {
      x: 0.8,
      y: 3.05,
      w: 11.733,
      h: 0.7,
      align: "center",
      fontFace: FONT_EN,
      fontSize: 24,
      bold: true,
      color: C.tealAccent,
    });
    s.addShape("rect", { x: 5.4, y: 4.0, w: 2.533, h: 0.06, fill: { color: C.amber } });
    s.addText("ຍິນດີຮັບຟັງຄຳຖາມ ແລະ ຄຳແນະນຳຈາກຄະນະກຳມະການ", {
      x: 0.8,
      y: 4.35,
      w: 11.733,
      h: 0.6,
      align: "center",
      fontFace: FONT_LAO,
      fontSize: 18,
      color: C.tealLight,
    });
    s.addText(
      `${brief.project.title_lo}\n${brief.students.map((st) => st.name_lo).join("  ·  ")}  |  ${brief.university.name_lo}`,
      {
        x: 0.8,
        y: 5.45,
        w: 11.733,
        h: 0.9,
        align: "center",
        fontFace: FONT_LAO,
        fontSize: 13,
        color: C.slate200,
      }
    );
  }

  const outPath = join(EXPORT_DIR, `${brief.project.slug}-presentation.pptx`);
  try {
    await pptx.writeFile({ fileName: outPath });
    console.log(`✓ Exported PowerPoint (${slideNo} slides): ${outPath}`);
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code;
    if (code === "EBUSY" || code === "EPERM") {
      const fallbackPath = join(EXPORT_DIR, `${brief.project.slug}-presentation-editable.pptx`);
      await pptx.writeFile({ fileName: fallbackPath });
      console.log(`✓ Primary PPTX is open; exported to: ${fallbackPath} (${slideNo} slides)`);
    } else {
      throw err;
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
