import type PptxGenJS from "pptxgenjs";

const FONT_LAO = "Phetsarath OT";
const FONT_EN = "Times New Roman";

const C = {
  tealDark: "0F766E",
  tealDeep: "115E59",
  tealLight: "CCFBF1",
  tealSoft: "F0FDFA",
  navy: "0F172A",
  slate700: "334155",
  slate500: "64748B",
  slate200: "CBD5E1",
  white: "FFFFFF",
  amber: "F59E0B",
  amberLight: "FEF3C7",
  rose: "E11D48",
  roseLight: "FFE4E6",
  sky: "0284C7",
  skyLight: "E0F2FE",
};

function box(
  s: PptxGenJS.Slide,
  x: number,
  y: number,
  w: number,
  h: number,
  text: string,
  opts?: {
    fill?: string;
    border?: string;
    color?: string;
    fontSize?: number;
    bold?: boolean;
    shape?: "roundRect" | "rect" | "ellipse";
    fontFace?: string;
  }
) {
  const shape = opts?.shape ?? "roundRect";
  s.addShape(shape, {
    x,
    y,
    w,
    h,
    fill: { color: opts?.fill ?? C.white },
    line: { color: opts?.border ?? C.tealDark, width: 1.25 },
    ...(shape === "roundRect" ? { rectRadius: 0.08 } : {}),
  });
  s.addText(text, {
    x: x + 0.05,
    y: y + 0.03,
    w: w - 0.1,
    h: h - 0.06,
    align: "center",
    valign: "middle",
    fontFace: opts?.fontFace ?? FONT_LAO,
    fontSize: opts?.fontSize ?? 10.5,
    bold: opts?.bold ?? false,
    color: opts?.color ?? C.navy,
  });
}

function arrow(
  s: PptxGenJS.Slide,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  opts?: { color?: string; both?: boolean; width?: number }
) {
  const x = Math.min(x1, x2);
  const y = Math.min(y1, y2);
  const w = Math.abs(x2 - x1);
  const h = Math.abs(y2 - y1);
  const flipH = x2 < x1;
  const flipV = y2 < y1;

  const lineOpts: PptxGenJS.ShapeLineProps = {
    color: opts?.color ?? C.slate700,
    width: opts?.width ?? 1.5,
    endArrowType: "triangle",
  };
  if (opts?.both) {
    lineOpts.beginArrowType = "triangle";
  }

  s.addShape("line", {
    x,
    y,
    w: Math.max(w, 0.001),
    h: Math.max(h, 0.001),
    ...(flipH ? { flipH: true } : {}),
    ...(flipV ? { flipV: true } : {}),
    line: lineOpts,
  });
}

/**
 * Slide 11: Editable Old System vs New System
 */
export function drawOldVsNewSlide(s: PptxGenJS.Slide) {
  // Left panel: Old System
  s.addShape("roundRect", {
    x: 0.6,
    y: 1.35,
    w: 5.85,
    h: 5.45,
    fill: { color: C.white },
    line: { color: C.rose, width: 1.2 },
    rectRadius: 0.1,
  });
  box(s, 0.9, 1.5, 5.25, 0.45, "ລະບົບເກົ່າ (Manual / ຈົດໃສ່ເຈ້ຍ)", {
    fill: C.rose,
    border: C.rose,
    color: C.white,
    bold: true,
    fontSize: 12,
  });

  const oldSteps = [
    "1. ລູກຄ້າຊື້ສິນຄ້າ → ກວດລາຄາ & ສະຕັອກດ້ວຍຕາເປົ່າ",
    "2. ຂຽນໃບບິນດ້ວຍມື + ຄິດໄລ່ດ້ວຍເຄື່ອງຄິດເລກ",
    "3. ຈົດຊື່ລູກຄ້າຕິດໜີ້ໃສ່ປຶ້ມບັນຊີ (ຄົ້ນຫາຍາກ)",
    "4. ນັບສະຕັອກໃນສາງເທື່ອລະລາຍການ (ຊັກຊ້າ)",
    "5. ທ້າຍເດືອນບວກໃບບິນສະຫຼຸບລາຍຮັບ-ລາຍຈ່າຍ (ມັກຜິດພາດ)",
  ];
  oldSteps.forEach((step, idx) => {
    const y = 2.15 + idx * 0.9;
    box(s, 0.95, y, 5.15, 0.62, step, {
      fill: C.roseLight,
      border: C.rose,
      fontSize: 10.5,
    });
    if (idx < oldSteps.length - 1) {
      arrow(s, 3.52, y + 0.63, 3.52, y + 0.89, { color: C.rose });
    }
  });

  // Right panel: New System
  s.addShape("roundRect", {
    x: 6.85,
    y: 1.35,
    w: 5.88,
    h: 5.45,
    fill: { color: C.white },
    line: { color: C.tealDark, width: 1.2 },
    rectRadius: 0.1,
  });
  box(s, 7.15, 1.5, 5.28, 0.45, "ລະບົບໃໝ່ (Web-based Next.js 15 + PostgreSQL)", {
    fill: C.tealDark,
    border: C.tealDark,
    color: C.white,
    bold: true,
    fontSize: 12,
  });

  box(s, 7.2, 2.2, 2.4, 0.65, "ADMIN\n(ເຈົ້າຂອງຮ້ານ)", { fill: C.tealSoft, border: C.tealDark, bold: true });
  box(s, 9.95, 2.2, 2.4, 0.65, "USER\n(ພະນັກງານ)", { fill: C.amberLight, border: C.amber, bold: true });
  arrow(s, 8.4, 2.86, 9.75, 3.3, { color: C.tealDark });
  arrow(s, 11.15, 2.86, 9.85, 3.3, { color: C.tealDark });

  box(s, 7.35, 3.32, 4.9, 0.65, "Auth.js v5 (ກວດສອບສິດ RBAC + 4 ພາສາ)", {
    fill: C.navy,
    border: C.navy,
    color: C.white,
    bold: true,
    fontSize: 11,
  });
  arrow(s, 9.8, 3.98, 9.8, 4.32, { color: C.tealDark });

  box(s, 7.15, 4.35, 1.65, 0.8, "1.0 Master\nData (5)", { fill: C.tealSoft, border: C.tealDark, fontSize: 10 });
  box(s, 8.95, 4.35, 1.7, 0.8, "2.0 ຂາຍ/ໜີ້\nສັ່ງຊື້/ນຳເຂົ້າ", { fill: C.tealSoft, border: C.tealDark, fontSize: 10 });
  box(s, 10.8, 4.35, 1.65, 0.8, "3.0 ລາຍງານ\n& ໃບບິນ (8)", { fill: C.tealSoft, border: C.tealDark, fontSize: 10 });

  arrow(s, 9.8, 5.17, 9.8, 5.6, { color: C.tealDark, both: true });
  box(s, 7.55, 5.62, 4.5, 0.85, "PostgreSQL 16 + Prisma ORM\n(17 ຕາຕະລາງ · ACID Transaction · Audit Logs)", {
    fill: C.tealDark,
    border: C.tealDark,
    color: C.white,
    bold: true,
    fontSize: 11,
  });
}

/**
 * Slide 12: Editable Context Diagram
 */
export function drawContextDiagramSlide(s: PptxGenJS.Slide) {
  // Center Process 0
  box(
    s,
    4.95,
    2.85,
    3.45,
    2.25,
    "0\nລະບົບຈັດການຖານຂໍ້ມູນ\nຮ້ານຂາຍເຄື່ອງສົ່ງ-ຍ່ອຍ\nສຸກສະໄໝ",
    {
      shape: "ellipse",
      fill: C.tealDark,
      border: C.navy,
      color: C.white,
      bold: true,
      fontSize: 13.5,
    }
  );

  // 4 External Entities
  box(s, 0.65, 1.55, 2.75, 1.0, "ເຈົ້າຂອງຮ້ານ / ຜູ້ບໍລິຫານ\n(ADMIN)", {
    shape: "rect",
    fill: C.navy,
    border: C.navy,
    color: C.white,
    bold: true,
    fontSize: 12,
  });
  box(s, 0.65, 5.25, 2.75, 1.0, "ພະນັກງານ\n(USER)", {
    shape: "rect",
    fill: C.amberLight,
    border: C.amber,
    color: C.navy,
    bold: true,
    fontSize: 12,
  });
  box(s, 9.95, 1.55, 2.75, 1.0, "ລູກຄ້າ\n(Customer)", {
    shape: "rect",
    fill: C.skyLight,
    border: C.sky,
    color: C.navy,
    bold: true,
    fontSize: 12,
  });
  box(s, 9.95, 5.25, 2.75, 1.0, "ຜູ້ສະໜອງສິນຄ້າ\n(Supplier)", {
    shape: "rect",
    fill: C.tealSoft,
    border: C.tealDark,
    color: C.navy,
    bold: true,
    fontSize: 12,
  });

  // Bidirectional Arrows + Labels
  arrow(s, 3.45, 2.25, 5.2, 3.25, { color: C.navy, both: true });
  s.addText("ຂໍ້ມູນພື້ນຖານ, ສັ່ງຊື້, ນຳເຂົ້າ\n← 8 ລາຍງານ & Audit Logs", {
    x: 2.85,
    y: 1.45,
    w: 2.5,
    h: 0.75,
    fontFace: FONT_LAO,
    fontSize: 9.5,
    color: C.slate700,
    align: "center",
  });

  arrow(s, 3.45, 5.55, 5.2, 4.65, { color: C.amber, both: true });
  s.addText("ການຂາຍ, ຮັບຊຳລະໜີ້\n← ສະຕັອກ, ໃບບິນ, ລາຍງານຂາຍ", {
    x: 2.75,
    y: 5.55,
    w: 2.7,
    h: 0.75,
    fontFace: FONT_LAO,
    fontSize: 9.5,
    color: C.slate700,
    align: "center",
  });

  arrow(s, 8.15, 3.25, 9.9, 2.25, { color: C.sky, both: true });
  s.addText("ລາຍການຊື້, ເງິນຊຳລະ →\n← ໃບບິນຂາຍ / ໃບຮັບເງິນ", {
    x: 7.9,
    y: 1.45,
    w: 2.5,
    h: 0.75,
    fontFace: FONT_LAO,
    fontSize: 9.5,
    color: C.slate700,
    align: "center",
  });

  arrow(s, 8.15, 4.65, 9.9, 5.55, { color: C.tealDark, both: true });
  s.addText("ໃບສັ່ງຊື້ສິນຄ້າ (PO) →\n← ສິນຄ້າ & ໃບສົ່ງສິນຄ້າ", {
    x: 7.9,
    y: 5.55,
    w: 2.5,
    h: 0.75,
    fontFace: FONT_LAO,
    fontSize: 9.5,
    color: C.slate700,
    align: "center",
  });
}

/**
 * Slide 13: Editable Process Hierarchy Chart (PHC) — Clean 3-column tree!
 */
export function drawPhcSlide(s: PptxGenJS.Slide) {
  // Root 0.0
  box(s, 3.45, 1.32, 6.43, 0.72, "0.0 ລະບົບຈັດການຖານຂໍ້ມູນຮ້ານຂາຍເຄື່ອງສົ່ງ-ຍ່ອຍ ສຸກສະໄໝ", {
    fill: C.navy,
    border: C.navy,
    color: C.white,
    bold: true,
    fontSize: 13.5,
  });

  // Trunk & branches
  s.addShape("line", { x: 6.66, y: 2.04, w: 0.001, h: 0.28, line: { color: C.slate700, width: 1.5 } });
  s.addShape("line", { x: 2.25, y: 2.32, w: 8.85, h: 0.001, line: { color: C.slate700, width: 1.5 } });
  arrow(s, 2.25, 2.32, 2.25, 2.55, { color: C.slate700 });
  arrow(s, 6.66, 2.32, 6.66, 2.55, { color: C.slate700 });
  arrow(s, 11.1, 2.32, 11.1, 2.55, { color: C.slate700 });

  // Column 1: Process 1.0
  box(s, 0.6, 2.58, 3.3, 0.62, "1.0 ຈັດການຂໍ້ມູນພື້ນຖານ (5)", {
    fill: C.tealDark,
    border: C.tealDark,
    color: C.white,
    bold: true,
    fontSize: 12,
  });
  const p1 = [
    "1.1 ຈັດການຂໍ້ມູນພະນັກງານ",
    "1.2 ຈັດການຂໍ້ມູນລູກຄ້າ",
    "1.3 ຈັດການປະເພດສິນຄ້າ",
    "1.4 ຈັດການຂໍ້ມູນສິນຄ້າ",
    "1.5 ຈັດການຂໍ້ມູນຜູ້ສະໜອງ",
  ];
  p1.forEach((label, i) => {
    box(s, 0.75, 3.4 + i * 0.66, 3.0, 0.54, label, { fill: C.tealSoft, border: C.tealDark, fontSize: 11 });
  });

  // Column 2: Process 2.0
  box(s, 4.95, 2.58, 3.42, 0.62, "2.0 ການດຳເນີນງານຫຼັກ (4)", {
    fill: C.amber,
    border: C.amber,
    color: C.navy,
    bold: true,
    fontSize: 12,
  });
  const p2 = [
    "2.1 ການຂາຍສິນຄ້າ (ສົ່ງ / ຍ່ອຍ)",
    "2.2 ການຊຳລະເງິນ / ຕິດໜີ້",
    "2.3 ການສັ່ງຊື້ສິນຄ້າ (PO)",
    "2.4 ການນຳເຂົ້າສິນຄ້າ (Import)",
  ];
  p2.forEach((label, i) => {
    box(s, 5.1, 3.4 + i * 0.78, 3.12, 0.62, label, { fill: C.amberLight, border: C.amber, fontSize: 11 });
  });

  // Column 3: Process 3.0 (2 sub-columns of 4 for crisp readability)
  box(s, 9.0, 2.58, 3.75, 0.62, "3.0 ສ້າງລາຍງານ & ໃບບິນ (8)", {
    fill: C.sky,
    border: C.sky,
    color: C.white,
    bold: true,
    fontSize: 12,
  });
  const p3 = [
    "3.1 ລາຍງານສິນຄ້າ",
    "3.2 ລາຍງານພະນັກງານ",
    "3.3 ລາຍງານການຂາຍ",
    "3.4 ລາຍງານຊຳລະ/ຕິດໜີ້",
    "3.5 ລາຍງານການສັ່ງຊື້",
    "3.6 ລາຍງານລາຍຮັບ",
    "3.7 ລາຍງານລາຍຈ່າຍ",
    "3.8 ພິມໃບບິນຊຳລະ/ຕິດໜີ້",
  ];
  p3.forEach((label, i) => {
    const col = i < 4 ? 0 : 1;
    const row = i % 4;
    box(s, 9.0 + col * 1.92, 3.4 + row * 0.78, 1.83, 0.62, label, {
      fill: C.skyLight,
      border: C.sky,
      fontSize: 9.8,
    });
  });
}

/**
 * Slide 14: Editable DFD Level 0
 */
export function drawDfdLevel0Slide(s: PptxGenJS.Slide) {
  // Left Entities
  box(s, 0.55, 1.6, 2.15, 0.85, "ADMIN\n(ເຈົ້າຂອງຮ້ານ)", { shape: "rect", fill: C.navy, border: C.navy, color: C.white, bold: true });
  box(s, 0.55, 3.45, 2.15, 0.85, "USER\n(ພະນັກງານ)", { shape: "rect", fill: C.amberLight, border: C.amber, bold: true });
  box(s, 0.55, 5.25, 2.15, 0.85, "ລູກຄ້າ & ຜູ້ສະໜອງ", { shape: "rect", fill: C.skyLight, border: C.sky, bold: true });

  // Middle Processes
  box(s, 3.7, 1.5, 2.6, 1.15, "1.0\nຈັດການຂໍ້ມູນພື້ນຖານ\n(Master Data)", {
    shape: "ellipse",
    fill: C.tealDark,
    border: C.tealDark,
    color: C.white,
    bold: true,
    fontSize: 11,
  });
  box(s, 3.7, 3.3, 2.6, 1.15, "2.0\nການດຳເນີນງານຫຼັກ\n(Sales / Pay / PO / Imp)", {
    shape: "ellipse",
    fill: C.amber,
    border: C.amber,
    color: C.navy,
    bold: true,
    fontSize: 10.5,
  });
  box(s, 3.7, 5.15, 2.6, 1.15, "3.0\nສ້າງລາຍງານ &\nພິມໃບບິນ (8)", {
    shape: "ellipse",
    fill: C.sky,
    border: C.sky,
    color: C.white,
    bold: true,
    fontSize: 11,
  });

  // Right Data Stores (D1-D9)
  const stores = [
    "D1 employees (ພະນັກງານ)",
    "D2 customers (ລູກຄ້າ)",
    "D3 categories (ປະເພດສິນຄ້າ)",
    "D4 products (ສິນຄ້າ & ສະຕັອກ)",
    "D5 suppliers (ຜູ້ສະໜອງ)",
    "D6 sales & sale_items (ການຂາຍ)",
    "D7 payments (ການຊຳລະ/ຕິດໜີ້)",
    "D8 purchase_orders (ການສັ່ງຊື້)",
    "D9 stock_imports (ການນຳເຂົ້າ)",
  ];
  stores.forEach((st, idx) => {
    box(s, 8.2, 1.38 + idx * 0.6, 4.5, 0.5, st, {
      shape: "rect",
      fill: idx < 5 ? C.tealSoft : C.amberLight,
      border: idx < 5 ? C.tealDark : C.amber,
      fontSize: 10.2,
    });
  });

  // Arrows Entities <-> Processes
  arrow(s, 2.72, 2.02, 3.68, 2.02, { both: true });
  arrow(s, 2.72, 3.88, 3.68, 3.88, { both: true });
  arrow(s, 2.72, 5.65, 3.68, 4.2, { both: true });
  arrow(s, 3.68, 5.7, 2.72, 2.3, { color: C.sky });

  // Arrows Processes <-> Data Stores
  arrow(s, 6.32, 2.05, 8.15, 2.3, { color: C.tealDark, both: true });
  arrow(s, 6.32, 3.88, 8.15, 4.55, { color: C.amber, both: true });
  arrow(s, 8.15, 5.7, 6.32, 5.7, { color: C.sky });
}

/**
 * Slide 15: Editable E-R Diagram
 */
export function drawErDiagramSlide(s: PptxGenJS.Slide) {
  // Row 1: Core Master Entities
  box(s, 0.6, 1.45, 2.1, 0.72, "User\n(1 : 0..1)", { shape: "rect", fill: C.navy, border: C.navy, color: C.white, bold: true });
  box(s, 3.25, 1.45, 2.2, 0.72, "Employee\n(employees)", { shape: "rect", fill: C.tealSoft, border: C.tealDark, bold: true });
  box(s, 6.1, 1.45, 2.2, 0.72, "Category\n(categories)", { shape: "rect", fill: C.tealSoft, border: C.tealDark, bold: true });
  box(s, 9.0, 1.45, 2.2, 0.72, "Supplier\n(suppliers)", { shape: "rect", fill: C.tealSoft, border: C.tealDark, bold: true });

  // Row 2: Product & Customer
  box(s, 0.6, 3.2, 2.2, 0.75, "Customer\n(customers)", { shape: "rect", fill: C.skyLight, border: C.sky, bold: true });
  box(s, 5.7, 3.2, 2.8, 0.85, "Product\n(products · stock · 3 prices)", { shape: "rect", fill: C.tealDark, border: C.navy, color: C.white, bold: true, fontSize: 11 });

  // Row 3: Transactions
  box(s, 0.6, 5.15, 2.2, 0.85, "Sale\n(sales · PAID/CREDIT)", { shape: "rect", fill: C.amberLight, border: C.amber, bold: true });
  box(s, 3.2, 5.15, 2.15, 0.85, "SaleItem\n(sale_items)", { shape: "rect", fill: C.white, border: C.amber });
  box(s, 5.7, 5.15, 2.15, 0.85, "Payment\n(payments)", { shape: "rect", fill: C.amberLight, border: C.amber, bold: true });
  box(s, 8.2, 5.15, 2.15, 0.85, "PurchaseOrder\n& POItem", { shape: "rect", fill: C.skyLight, border: C.sky, bold: true });
  box(s, 10.65, 5.15, 2.15, 0.85, "StockImport\n& ImportItem", { shape: "rect", fill: C.skyLight, border: C.sky, bold: true });

  // Relationship lines
  arrow(s, 2.72, 1.81, 3.23, 1.81, { color: C.navy });
  arrow(s, 7.2, 2.18, 7.2, 3.18, { color: C.tealDark });
  arrow(s, 1.7, 3.96, 1.7, 5.13, { color: C.sky });
  arrow(s, 2.82, 5.57, 3.18, 5.57, { color: C.amber });
  arrow(s, 4.25, 5.13, 6.4, 4.08, { color: C.amber });
  arrow(s, 2.82, 5.8, 5.68, 5.8, { color: C.amber });
  arrow(s, 10.1, 2.18, 9.3, 5.13, { color: C.tealDark });
  arrow(s, 10.37, 5.57, 10.63, 5.57, { color: C.sky });
  arrow(s, 11.4, 5.13, 8.5, 4.05, { color: C.sky });

  // Legend pill
  box(s, 0.6, 6.25, 12.2, 0.52, "12 Domain Tables + 5 Core Auth/Audit Tables = 17 ຕາຕະລາງໃນ PostgreSQL (Prisma ORM · 1:1 / 1:M Relationships)", {
    fill: C.navy,
    border: C.navy,
    color: C.tealLight,
    bold: true,
    fontSize: 11,
  });
}

/**
 * Slide 16: Editable Table Mapping (Clean grouped PK/FK cards)
 */
export function drawTableMappingSlide(s: PptxGenJS.Slide) {
  const tables: Array<[string, string, string]> = [
    ["employees", "PK: id | UK: code | FK: userId\nname, position, phone, address", C.tealDark],
    ["customers", "PK: id | UK: code\nname, phone, address", C.tealDark],
    ["categories", "PK: id | UK: code, name", C.tealDark],
    ["products", "PK: id | UK: code, barcode | FK: categoryId\ncostPrice, wholesalePrice, retailPrice, stock, unit", C.tealDark],
    ["suppliers", "PK: id | UK: code\nname, phone, address", C.tealDark],
    ["sales", "PK: id | UK: invoiceNo | FK: customerId, employeeId\nsaleType, paymentStatus, total, paid, debt", C.amber],
    ["sale_items", "PK: id | FK: saleId, productId\nquantity, unitPrice, subtotal", C.amber],
    ["payments", "PK: id | UK: receiptNo | FK: saleId, customerId\namount, method (CASH/TRANSFER), paymentDate", C.amber],
    ["purchase_orders", "PK: id | UK: poNo | FK: supplierId, employeeId\nstatus (ORDERED/RECEIVED/CANCELLED), totalAmount", C.sky],
    ["purchase_order_items", "PK: id | FK: purchaseOrderId, productId\nquantity, unitCost, subtotal", C.sky],
    ["stock_imports", "PK: id | UK: importNo | FK: purchaseOrderId, supplierId\nimportDate, totalAmount", C.sky],
    ["stock_import_items", "PK: id | FK: stockImportId, productId\nquantity, unitCost, subtotal", C.sky],
  ];

  tables.forEach(([name, fields, col], idx) => {
    const colIdx = idx % 3;
    const rowIdx = Math.floor(idx / 3);
    const x = 0.6 + colIdx * 4.12;
    const y = 1.38 + rowIdx * 1.36;

    s.addShape("roundRect", {
      x,
      y,
      w: 3.92,
      h: 1.22,
      fill: { color: C.white },
      line: { color: col, width: 1.1 },
      rectRadius: 0.06,
    });
    s.addShape("rect", { x, y, w: 3.92, h: 0.34, fill: { color: col } });
    s.addText(name, {
      x: x + 0.1,
      y: y + 0.02,
      w: 3.72,
      h: 0.3,
      fontFace: FONT_EN,
      fontSize: 11,
      bold: true,
      color: C.white,
    });
    s.addText(fields, {
      x: x + 0.1,
      y: y + 0.38,
      w: 3.72,
      h: 0.8,
      fontFace: FONT_EN,
      fontSize: 9.2,
      color: C.slate700,
      valign: "top",
    });
  });
}
