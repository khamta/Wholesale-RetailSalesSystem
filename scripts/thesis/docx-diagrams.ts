import {
  AlignmentType,
  BorderStyle,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
} from "docx";

const FONT_LAO = "Phetsarath OT";
const FONT_EN = "Times New Roman";

const NO_BORDER = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const NO_BORDERS = { top: NO_BORDER, bottom: NO_BORDER, left: NO_BORDER, right: NO_BORDER };

function boxBorders(color = "0F766E", size = 8) {
  const b = { style: BorderStyle.SINGLE, size, color };
  return { top: b, bottom: b, left: b, right: b };
}

function smartRuns(text: string, opts?: { size?: number; bold?: boolean; color?: string }): TextRun[] {
  const size = opts?.size ?? 20;
  const segments = text.match(/[\u0E80-\u0EFF]+|[^\u0E80-\u0EFF]+/g) ?? [text];
  return segments.map((seg) => {
    const isLao = /[\u0E80-\u0EFF]/.test(seg);
    return new TextRun({
      text: seg,
      size,
      bold: opts?.bold,
      color: opts?.color,
      font: isLao
        ? { name: FONT_LAO, ascii: FONT_LAO, hAnsi: FONT_LAO, cs: FONT_LAO, eastAsia: FONT_LAO }
        : { name: FONT_EN, ascii: FONT_EN, hAnsi: FONT_EN, cs: FONT_LAO },
    });
  });
}

function cellP(text: string, opts?: { size?: number; bold?: boolean; color?: string; align?: (typeof AlignmentType)[keyof typeof AlignmentType] }): Paragraph {
  return new Paragraph({
    alignment: opts?.align ?? AlignmentType.CENTER,
    spacing: { before: 20, after: 20, line: 260 },
    children: smartRuns(text, opts),
  });
}

function boxCell(
  lines: string[],
  opts?: { widthPct?: number; fill?: string; borderColor?: string; color?: string; bold?: boolean; size?: number; align?: (typeof AlignmentType)[keyof typeof AlignmentType] }
): TableCell {
  return new TableCell({
    width: opts?.widthPct ? { size: opts.widthPct, type: WidthType.PERCENTAGE } : undefined,
    borders: boxBorders(opts?.borderColor ?? "0F766E"),
    shading: { type: ShadingType.CLEAR, fill: opts?.fill ?? "F0FDFA" },
    verticalAlign: VerticalAlign.CENTER,
    margins: { top: 80, bottom: 80, left: 100, right: 100 },
    children: lines.map((l, idx) =>
      cellP(l, {
        size: opts?.size ?? 20,
        bold: opts?.bold ?? idx === 0,
        color: opts?.color ?? "0F172A",
        align: opts?.align ?? AlignmentType.CENTER,
      })
    ),
  });
}

function arrowCell(symbol: string, widthPct = 8, label?: string): TableCell {
  const children: Paragraph[] = [cellP(symbol, { size: 22, bold: true, color: "334155" })];
  if (label) children.push(cellP(label, { size: 17, color: "475569" }));
  return new TableCell({
    width: { size: widthPct, type: WidthType.PERCENTAGE },
    borders: NO_BORDERS,
    verticalAlign: VerticalAlign.CENTER,
    children,
  });
}

function spacerCell(widthPct: number): TableCell {
  return new TableCell({
    width: { size: widthPct, type: WidthType.PERCENTAGE },
    borders: NO_BORDERS,
    children: [cellP("")],
  });
}

function flowRow(items: Array<{ lines: string[]; fill?: string; border?: string; color?: string; widthPct: number }>, arrowSymbol = "→"): Table {
  const cells: TableCell[] = [];
  items.forEach((it, idx) => {
    cells.push(
      boxCell(it.lines, {
        widthPct: it.widthPct,
        fill: it.fill,
        borderColor: it.border,
        color: it.color,
      })
    );
    if (idx < items.length - 1) cells.push(arrowCell(arrowSymbol, 8));
  });
  return new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: [new TableRow({ children: cells })] });
}

function verticalFlow(steps: Array<{ text: string; fill?: string; border?: string; color?: string }>): Table {
  const rows: TableRow[] = [];
  steps.forEach((st, idx) => {
    rows.push(
      new TableRow({
        children: [
          spacerCell(12),
          boxCell([st.text], {
            widthPct: 76,
            fill: st.fill ?? "F0FDFA",
            borderColor: st.border ?? "0F766E",
            color: st.color ?? "0F172A",
          }),
          spacerCell(12),
        ],
      })
    );
    if (idx < steps.length - 1) {
      rows.push(new TableRow({ children: [spacerCell(12), arrowCell("↓", 76), spacerCell(12)] }));
    }
  });
  return new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows });
}

function erRelationDiagram(left: string, cardL: string, rel: string, cardR: string, right: string): Table {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          boxCell([left], { widthPct: 30, fill: "F0FDFA", borderColor: "0F766E" }),
          arrowCell(`── ${cardL} ──`, 12),
          boxCell([`◆ ${rel} ◆`], { widthPct: 16, fill: "FEF3C7", borderColor: "D97706" }),
          arrowCell(`── ${cardR} ──`, 12),
          boxCell([right], { widthPct: 30, fill: "F0FDFA", borderColor: "0F766E" }),
        ],
      }),
    ],
  });
}

function dfdTripletTable(
  rowsData: Array<{ entity: string; process: string; stores: string; fill?: string; border?: string }>
): Table {
  const rows: TableRow[] = [];
  for (const r of rowsData) {
    rows.push(
      new TableRow({
        children: [
          boxCell([r.entity], { widthPct: 24, fill: "F1F5F9", borderColor: "334155", size: 19 }),
          arrowCell("↔", 7),
          boxCell([r.process], { widthPct: 32, fill: r.fill ?? "F0FDFA", borderColor: r.border ?? "0F766E", size: 19 }),
          arrowCell("↔", 7),
          boxCell([r.stores], { widthPct: 30, fill: "FEF3C7", borderColor: "D97706", size: 18, bold: false }),
        ],
      })
    );
  }
  return new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows });
}

/**
 * Returns native editable Word diagram elements (Table / Paragraph) for all 14 diagrams,
 * or null if the filename is a real app screenshot (fig-4-*) that should remain an image.
 */
export function buildEditableWordDiagram(filename: string): Array<Table | Paragraph> | null {
  switch (filename) {
    case "fig-2-1-info-system.png":
      return [
        flowRow([
          { lines: ["ຂໍ້ມູນ", "(Data / Input)"], widthPct: 28, fill: "E0F2FE", border: "0284C7" },
          { lines: ["ຂະບວນການ", "(Process)"], widthPct: 28, fill: "FEF3C7", border: "D97706" },
          { lines: ["ຂໍ້ມູນຂ່າວສານ", "(Information / Output)"], widthPct: 28, fill: "F0FDFA", border: "0F766E" },
        ]),
      ];

    case "fig-2-2-er-1-1.png":
      return [erRelationDiagram("ຜູ້ໃຊ້ (User)", "1", "ມີ", "1", "ພະນັກງານ (Employee)")];

    case "fig-2-3-er-1-m.png":
      return [erRelationDiagram("ປະເພດສິນຄ້າ (Category)", "1", "ມີ", "M", "ສິນຄ້າ (Product)")];

    case "fig-2-4-er-m-m.png":
      return [erRelationDiagram("ໃບບິນຂາຍ (Sale)", "M", "ປະກອບມີ", "M", "ສິນຄ້າ (Product)")];

    case "fig-3-1-old-system.png":
      return [
        verticalFlow([
          { text: "1. ລູກຄ້າເຂົ້າມາຊື້ສິນຄ້າ (ຂາຍສົ່ງ / ຂາຍຍ່ອຍ)", fill: "FFE4E6", border: "E11D48" },
          { text: "2. ພະນັກງານກວດລາຄາ ແລະ ສະຕັອກດ້ວຍຕາເປົ່າ", fill: "FFE4E6", border: "E11D48" },
          { text: "3. ຂຽນໃບບິນຂາຍດ້ວຍມື + ຄິດໄລ່ດ້ວຍເຄື່ອງຄິດເລກ", fill: "FFE4E6", border: "E11D48" },
          { text: "4. ຊຳລະສົດ ຫຼື ຈົດຊື່ລູກຄ້າຕິດໜີ້ໃສ່ປຶ້ມບັນຊີ", fill: "FEF3C7", border: "D97706" },
          { text: "5. ທ້າຍເດືອນບວກໃບບິນສະຫຼຸບລາຍຮັບ-ລາຍຈ່າຍ (ຊັກຊ້າ & ມັກຜິດພາດ)", fill: "FFE4E6", border: "E11D48" },
        ]),
      ];

    case "fig-3-2-new-system.png":
      return [
        verticalFlow([
          { text: "ຜູ້ໃຊ້ງານ: ເຈົ້າຂອງຮ້ານ (ADMIN)  &  ພະນັກງານ (USER)", fill: "E0F2FE", border: "0284C7" },
          { text: "ເວັບແອັບພລິເຄຊັນ Next.js 15 + React 19 + Auth.js v5 (ກວດສິດ RBAC + 4 ພາສາ)", fill: "0F172A", border: "0F172A", color: "FFFFFF" },
          { text: "1.0 Master Data (5)  |  2.0 ຂາຍ/ຊຳລະໜີ້/ສັ່ງຊື້/ນຳເຂົ້າ (4)  |  3.0 ລາຍງານ & ໃບບິນ (8)", fill: "F0FDFA", border: "0F766E" },
          { text: "ຖານຂໍ້ມູນ PostgreSQL 16 + Prisma ORM (17 ຕາຕະລາງ · ACID Transaction · Audit Logs)", fill: "0F766E", border: "0F766E", color: "FFFFFF" },
        ]),
      ];

    case "fig-3-3-context-diagram.png":
      return [
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              children: [
                boxCell(["ເຈົ້າຂອງຮ້ານ (ADMIN)", "ຂໍ້ມູນພື້ນຖານ, ສັ່ງຊື້, ນຳເຂົ້າ"], { widthPct: 30, fill: "F1F5F9", borderColor: "0F172A", size: 18 }),
                arrowCell("↔", 8),
                boxCell(["0", "ລະບົບຈັດການຖານຂໍ້ມູນ", "ຮ້ານຂາຍເຄື່ອງສົ່ງ-ຍ່ອຍ ສຸກສະໄໝ"], { widthPct: 24, fill: "0F766E", borderColor: "0F172A", color: "FFFFFF", size: 19 }),
                arrowCell("↔", 8),
                boxCell(["ລູກຄ້າ (Customer)", "ລາຍການຊື້, ຊຳລະ ↔ ໃບບິນ"], { widthPct: 30, fill: "E0F2FE", borderColor: "0284C7", size: 18 }),
              ],
            }),
            new TableRow({
              children: [
                boxCell(["ພະນັກງານ (USER)", "ຂາຍສິນຄ້າ, ຮັບຊຳລະໜີ້"], { widthPct: 30, fill: "FEF3C7", borderColor: "D97706", size: 18 }),
                arrowCell("↔", 8),
                boxCell(["8 ລາຍງານທາງການລາວ", "& Audit Logs"], { widthPct: 24, fill: "F0FDFA", borderColor: "0F766E", size: 18 }),
                arrowCell("↔", 8),
                boxCell(["ຜູ້ສະໜອງ (Supplier)", "ໃບສັ່ງຊື້ (PO) ↔ ສິນຄ້າ"], { widthPct: 30, fill: "F0FDFA", borderColor: "0F766E", size: 18 }),
              ],
            }),
          ],
        }),
      ];

    case "fig-3-4-phc.png":
      return [
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              children: [
                new TableCell({
                  columnSpan: 3,
                  borders: boxBorders("0F172A", 10),
                  shading: { type: ShadingType.CLEAR, fill: "0F172A" },
                  margins: { top: 90, bottom: 90, left: 100, right: 100 },
                  children: [cellP("0.0 ລະບົບຈັດການຖານຂໍ້ມູນຮ້ານຂາຍເຄື່ອງສົ່ງ-ຍ່ອຍ ສຸກສະໄໝ", { size: 22, bold: true, color: "FFFFFF" })],
                }),
              ],
            }),
            new TableRow({
              children: [arrowCell("↓", 33), arrowCell("↓", 33), arrowCell("↓", 34)],
            }),
            new TableRow({
              children: [
                boxCell(["1.0 ການຈັດການຂໍ້ມູນພື້ນຖານ"], { widthPct: 33, fill: "0F766E", borderColor: "0F766E", color: "FFFFFF", size: 19 }),
                boxCell(["2.0 ການດຳເນີນງານຫຼັກ"], { widthPct: 33, fill: "D97706", borderColor: "D97706", color: "FFFFFF", size: 19 }),
                boxCell(["3.0 ລາຍງານ & ພິມເອກະສານ"], { widthPct: 34, fill: "0284C7", borderColor: "0284C7", color: "FFFFFF", size: 19 }),
              ],
            }),
            new TableRow({
              children: [
                boxCell(
                  [
                    "1.1 ຈັດການຂໍ້ມູນພະນັກງານ",
                    "1.2 ຈັດການຂໍ້ມູນລູກຄ້າ",
                    "1.3 ຈັດການປະເພດສິນຄ້າ",
                    "1.4 ຈັດການຂໍ້ມູນສິນຄ້າ",
                    "1.5 ຈັດການຂໍ້ມູນຜູ້ສະໜອງ",
                  ],
                  { widthPct: 33, fill: "F0FDFA", borderColor: "0F766E", bold: false, size: 18, align: AlignmentType.LEFT }
                ),
                boxCell(
                  [
                    "2.1 ການຂາຍສິນຄ້າ (ສົ່ງ/ຍ່ອຍ)",
                    "2.2 ການຊຳລະເງິນ / ຕິດໜີ້",
                    "2.3 ການສັ່ງຊື້ສິນຄ້າ (PO)",
                    "2.4 ການນຳເຂົ້າສິນຄ້າ (Import)",
                  ],
                  { widthPct: 33, fill: "FEF3C7", borderColor: "D97706", bold: false, size: 18, align: AlignmentType.LEFT }
                ),
                boxCell(
                  [
                    "3.1 ລາຍງານສິນຄ້າ",
                    "3.2 ລາຍງານພະນັກງານ",
                    "3.3 ລາຍງານການຂາຍ",
                    "3.4 ລາຍງານຊຳລະ/ຕິດໜີ້",
                    "3.5 ລາຍງານການສັ່ງຊື້",
                    "3.6 ລາຍງານລາຍຮັບ",
                    "3.7 ລາຍງານລາຍຈ່າຍ",
                    "3.8 ພິມໃບບິນຊຳລະ/ຕິດໜີ້",
                  ],
                  { widthPct: 34, fill: "E0F2FE", borderColor: "0284C7", bold: false, size: 18, align: AlignmentType.LEFT }
                ),
              ],
            }),
          ],
        }),
      ];

    case "fig-3-5-dfd-level0.png":
      return [
        dfdTripletTable([
          { entity: "ເຈົ້າຂອງຮ້ານ (ADMIN)", process: "1.0 ຈັດການຂໍ້ມູນພື້ນຖານ", stores: "D1 employees, D2 customers, D3 categories, D4 products, D5 suppliers" },
          { entity: "ພະນັກງານ, ລູກຄ້າ, ຜູ້ສະໜອງ", process: "2.0 ການດຳເນີນງານຫຼັກ", stores: "D4 products, D6 sales/items, D7 payments, D8 purchase_orders, D9 stock_imports", fill: "FEF3C7", border: "D97706" },
          { entity: "ເຈົ້າຂອງຮ້ານ, ພະນັກງານ, ລູກຄ້າ", process: "3.0 ສ້າງລາຍງານ & ພິມໃບບິນ", stores: "ອ່ານຂໍ້ມູນຈາກ D1 – D9 → ອອກລາຍງານ 8 ລາຍການ", fill: "E0F2FE", border: "0284C7" },
        ]),
      ];

    case "fig-3-6-dfd-l1-p1.png":
      return [
        dfdTripletTable([
          { entity: "ADMIN", process: "1.1 ຈັດການພະນັກງານ", stores: "D1 employees" },
          { entity: "ADMIN / USER", process: "1.2 ຈັດການລູກຄ້າ", stores: "D2 customers" },
          { entity: "ADMIN", process: "1.3 ຈັດການປະເພດສິນຄ້າ", stores: "D3 categories" },
          { entity: "ADMIN", process: "1.4 ຈັດການສິນຄ້າ", stores: "D3 categories, D4 products" },
          { entity: "ADMIN", process: "1.5 ຈັດການຜູ້ສະໜອງ", stores: "D5 suppliers" },
        ]),
      ];

    case "fig-3-7-dfd-l1-p2.png":
      return [
        dfdTripletTable([
          { entity: "ພະນັກງານ & ລູກຄ້າ", process: "2.1 ການຂາຍສິນຄ້າ (ສົ່ງ/ຍ່ອຍ)", stores: "D2 customers, D4 products (ຕັດສະຕັອກ), D6 sales, D7 payments", fill: "FEF3C7", border: "D97706" },
          { entity: "ພະນັກງານ & ລູກຄ້າ", process: "2.2 ການຊຳລະເງິນ / ຕິດໜີ້", stores: "D6 sales (ອັບເດດໜີ້), D7 payments", fill: "FEF3C7", border: "D97706" },
          { entity: "ADMIN & ຜູ້ສະໜອງ", process: "2.3 ການສັ່ງຊື້ສິນຄ້າ (PO)", stores: "D4 products, D5 suppliers, D8 purchase_orders", fill: "FEF3C7", border: "D97706" },
          { entity: "ADMIN & ຜູ້ສະໜອງ", process: "2.4 ການນຳເຂົ້າສິນຄ້າ", stores: "D4 products (ເພີ່ມສະຕັອກ), D8 purchase_orders, D9 stock_imports", fill: "FEF3C7", border: "D97706" },
        ]),
      ];

    case "fig-3-8-dfd-l1-p3.png":
      return [
        dfdTripletTable([
          { entity: "ADMIN", process: "3.1 ລາຍງານສິນຄ້າ & 3.2 ພະນັກງານ", stores: "D4 products, D1 employees", fill: "E0F2FE", border: "0284C7" },
          { entity: "ADMIN / USER", process: "3.3 ລາຍງານການຂາຍ & 3.4 ຊຳລະ/ຕິດໜີ້", stores: "D6 sales, D7 payments", fill: "E0F2FE", border: "0284C7" },
          { entity: "ADMIN", process: "3.5 ການສັ່ງຊື້ · 3.6 ລາຍຮັບ · 3.7 ລາຍຈ່າຍ", stores: "D8 purchase_orders, D7 payments, D9 stock_imports", fill: "E0F2FE", border: "0284C7" },
          { entity: "ພະນັກງານ & ລູກຄ້າ", process: "3.8 ພິມໃບບິນຂາຍ / ຊຳລະໜີ້", stores: "D6 sales, D7 payments", fill: "E0F2FE", border: "0284C7" },
        ]),
      ];

    case "fig-3-9-er-diagram.png":
      return [
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              children: [
                boxCell(["Entity ຫຼັກ (1)", "User", "Category", "Customer", "Employee", "Sale", "Sale", "Supplier", "PurchaseOrder", "StockImport"], { widthPct: 28, fill: "F0FDFA", borderColor: "0F766E", size: 18 }),
                boxCell(["ຄວາມສຳພັນ", "1 : 0..1", "1 : M", "1 : M", "1 : M", "1 : M", "1 : M", "1 : M", "1 : M", "1 : M"], { widthPct: 22, fill: "FEF3C7", borderColor: "D97706", size: 18 }),
                boxCell(["Entity ປາຍທາງ (M)", "Employee (userId)", "Product (categoryId)", "Sale & Payment (customerId)", "Sale, Payment, PO, Import", "SaleItem (saleId)", "Payment (saleId)", "PurchaseOrder & StockImport", "PurchaseOrderItem & StockImport", "StockImportItem (stockImportId)"], { widthPct: 50, fill: "E0F2FE", borderColor: "0284C7", size: 18 }),
              ],
            }),
          ],
        }),
      ];

    case "fig-3-10-table-mapping.png":
      return [
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              children: [
                boxCell(["employees", "PK: id | UK: code | FK: userId\nname, position, phone, address"], { widthPct: 50, fill: "F0FDFA", borderColor: "0F766E", size: 18, align: AlignmentType.LEFT }),
                boxCell(["customers", "PK: id | UK: code\nname, phone, address"], { widthPct: 50, fill: "F0FDFA", borderColor: "0F766E", size: 18, align: AlignmentType.LEFT }),
              ],
            }),
            new TableRow({
              children: [
                boxCell(["categories", "PK: id | UK: code, name"], { widthPct: 50, fill: "F0FDFA", borderColor: "0F766E", size: 18, align: AlignmentType.LEFT }),
                boxCell(["products", "PK: id | UK: code, barcode | FK: categoryId\ncostPrice, wholesalePrice, retailPrice, stock, unit"], { widthPct: 50, fill: "F0FDFA", borderColor: "0F766E", size: 18, align: AlignmentType.LEFT }),
              ],
            }),
            new TableRow({
              children: [
                boxCell(["suppliers", "PK: id | UK: code\nname, phone, address"], { widthPct: 50, fill: "F0FDFA", borderColor: "0F766E", size: 18, align: AlignmentType.LEFT }),
                boxCell(["sales", "PK: id | UK: invoiceNo | FK: customerId, employeeId\nsaleType, paymentStatus, total, paid, debt"], { widthPct: 50, fill: "FEF3C7", borderColor: "D97706", size: 18, align: AlignmentType.LEFT }),
              ],
            }),
            new TableRow({
              children: [
                boxCell(["sale_items", "PK: id | FK: saleId, productId\nquantity, unitPrice, subtotal"], { widthPct: 50, fill: "FEF3C7", borderColor: "D97706", size: 18, align: AlignmentType.LEFT }),
                boxCell(["payments", "PK: id | UK: receiptNo | FK: saleId, customerId\namount, method, paymentDate"], { widthPct: 50, fill: "FEF3C7", borderColor: "D97706", size: 18, align: AlignmentType.LEFT }),
              ],
            }),
            new TableRow({
              children: [
                boxCell(["purchase_orders", "PK: id | UK: poNo | FK: supplierId, employeeId\nstatus, totalAmount, orderDate"], { widthPct: 50, fill: "E0F2FE", borderColor: "0284C7", size: 18, align: AlignmentType.LEFT }),
                boxCell(["purchase_order_items", "PK: id | FK: purchaseOrderId, productId\nquantity, unitCost, subtotal"], { widthPct: 50, fill: "E0F2FE", borderColor: "0284C7", size: 18, align: AlignmentType.LEFT }),
              ],
            }),
            new TableRow({
              children: [
                boxCell(["stock_imports", "PK: id | UK: importNo | FK: purchaseOrderId, supplierId\nimportDate, totalAmount"], { widthPct: 50, fill: "E0F2FE", borderColor: "0284C7", size: 18, align: AlignmentType.LEFT }),
                boxCell(["stock_import_items", "PK: id | FK: stockImportId, productId\nquantity, unitCost, subtotal"], { widthPct: 50, fill: "E0F2FE", borderColor: "0284C7", size: 18, align: AlignmentType.LEFT }),
              ],
            }),
          ],
        }),
      ];

    default:
      return null;
  }
}
