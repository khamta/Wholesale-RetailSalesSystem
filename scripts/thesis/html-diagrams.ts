function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function sh(text: string): string {
  const segments = text.match(/[\u0E80-\u0EFF]+|[^\u0E80-\u0EFF]+/g) ?? [text];
  return segments
    .map((seg) =>
      /[\u0E80-\u0EFF]/.test(seg)
        ? `<span class="lo">${esc(seg)}</span>`
        : `<span class="en">${esc(seg)}</span>`
    )
    .join("");
}

export const DIAGRAM_CSS = `
  .dg-wrap { margin: 2mm auto 1mm; width: 100%; box-sizing: border-box; font-size: 9.5pt; line-height: 1.4; }
  .dg-row { display: flex; align-items: center; justify-content: center; gap: 6px; }
  .dg-col { display: flex; flex-direction: column; align-items: center; gap: 4px; }
  .dg-box { border: 1.5px solid #0f766e; background: #f0fdfa; color: #0f172a; border-radius: 6px; padding: 6px 10px; text-align: center; box-sizing: border-box; }
  .dg-box.teal { border-color: #0f766e; background: #f0fdfa; }
  .dg-box.teal-solid { border-color: #0f766e; background: #0f766e; color: #ffffff; }
  .dg-box.navy { border-color: #0f172a; background: #0f172a; color: #ffffff; }
  .dg-box.sky { border-color: #0284c7; background: #e0f2fe; }
  .dg-box.sky-solid { border-color: #0284c7; background: #0284c7; color: #ffffff; }
  .dg-box.amber { border-color: #d97706; background: #fef3c7; }
  .dg-box.amber-solid { border-color: #d97706; background: #d97706; color: #ffffff; }
  .dg-box.rose { border-color: #e11d48; background: #ffe4e6; }
  .dg-box.slate { border-color: #334155; background: #f1f5f9; }
  .dg-box.left { text-align: left; }
  .dg-title { font-weight: 700; }
  .dg-arrow { font-weight: 700; color: #334155; font-size: 12pt; flex-shrink: 0; text-align: center; }
  .dg-card { font-weight: 700; color: #b45309; font-size: 10.5pt; padding: 0 4px; }
  .dg-grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; width: 100%; }
  .dg-grid-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px; width: 100%; }
  .dg-dfd-row { display: grid; grid-template-columns: 24% 6% 34% 6% 30%; align-items: center; margin-bottom: 5px; }
  .dg-list { margin: 0; padding: 0; list-style: none; }
  .dg-list li { padding: 2px 0; border-bottom: 1px dashed rgba(15,23,42,0.12); }
  .dg-list li:last-child { border-bottom: none; }
  .dg-er-table { width: 100%; border-collapse: collapse; font-size: 9pt; margin: 0; }
  .dg-er-table th { background: #0f172a; color: #fff; padding: 4px 6px; border: 1px solid #334155; }
  .dg-er-table td { padding: 4px 6px; border: 1px solid #cbd5e1; text-align: left; }
  .dg-er-table td.c { text-align: center; font-weight: 700; color: #b45309; background: #fef3c7; }
`;

function erRelationHtml(left: string, cardL: string, rel: string, cardR: string, right: string): string {
  return `
    <div class="dg-wrap">
      <div class="dg-row">
        <div class="dg-box sky" style="width:32%;"><div class="dg-title">${sh(left)}</div></div>
        <div class="dg-card en">${esc(cardL)}</div>
        <div class="dg-arrow">──</div>
        <div class="dg-box amber" style="width:20%;border-radius:16px;"><div class="dg-title">${sh(rel)}</div></div>
        <div class="dg-arrow">──</div>
        <div class="dg-card en">${esc(cardR)}</div>
        <div class="dg-box teal" style="width:32%;"><div class="dg-title">${sh(right)}</div></div>
      </div>
    </div>
  `;
}

function dfdTripletHtml(rows: Array<{ entity: string; process: string; stores: string; cls: string }>): string {
  return `
    <div class="dg-wrap">
      ${rows
        .map(
          (r) => `
        <div class="dg-dfd-row">
          <div class="dg-box slate"><div class="dg-title">${sh(r.entity)}</div></div>
          <div class="dg-arrow">↔</div>
          <div class="dg-box ${r.cls}"><div class="dg-title">${sh(r.process)}</div></div>
          <div class="dg-arrow">↔</div>
          <div class="dg-box amber left">${sh(r.stores)}</div>
        </div>
      `
        )
        .join("")}
    </div>
  `;
}

/**
 * Returns crisp vector HTML/CSS markup for all 14 schematic diagrams,
 * or null for real application screenshots (fig-4-*) which remain PNG images.
 */
export function buildHtmlDiagram(filename: string): string | null {
  switch (filename) {
    case "fig-2-1-info-system.png":
      return `
        <div class="dg-wrap">
          <div class="dg-row">
            <div class="dg-box sky" style="width:29%;"><div class="dg-title">${sh("ຂໍ້ມູນ")}</div><div>${sh("(Data / Input)")}</div></div>
            <div class="dg-arrow">→</div>
            <div class="dg-box amber" style="width:29%;"><div class="dg-title">${sh("ຂະບວນການ")}</div><div>${sh("(Process)")}</div></div>
            <div class="dg-arrow">→</div>
            <div class="dg-box teal" style="width:29%;"><div class="dg-title">${sh("ຂໍ້ມູນຂ່າວສານ")}</div><div>${sh("(Information / Output)")}</div></div>
          </div>
        </div>
      `;

    case "fig-2-2-er-1-1.png":
      return erRelationHtml("ຜູ້ໃຊ້ (User)", "1", "ມີ", "1", "ພະນັກງານ (Employee)");

    case "fig-2-3-er-1-m.png":
      return erRelationHtml("ປະເພດສິນຄ້າ (Category)", "1", "ມີ", "M", "ສິນຄ້າ (Product)");

    case "fig-2-4-er-m-m.png":
      return erRelationHtml("ໃບບິນຂາຍ (Sale)", "M", "ປະກອບມີ", "M", "ສິນຄ້າ (Product)");

    case "fig-3-1-old-system.png": {
      const steps = [
        { t: "1. ລູກຄ້າເຂົ້າມາຊື້ສິນຄ້າ (ຂາຍສົ່ງ / ຂາຍຍ່ອຍ)", c: "rose" },
        { t: "2. ພະນັກງານກວດລາຄາ ແລະ ສະຕັອກດ້ວຍຕາເປົ່າ", c: "rose" },
        { t: "3. ຂຽນໃບບິນຂາຍດ້ວຍມື + ຄິດໄລ່ດ້ວຍເຄື່ອງຄິດເລກ", c: "rose" },
        { t: "4. ຊຳລະສົດ ຫຼື ຈົດຊື່ລູກຄ້າຕິດໜີ້ໃສ່ປຶ້ມບັນຊີ", c: "amber" },
        { t: "5. ທ້າຍເດືອນບວກໃບບິນສະຫຼຸບລາຍຮັບ-ລາຍຈ່າຍ (ຊັກຊ້າ & ມັກຜິດພາດ)", c: "rose" },
      ];
      return `
        <div class="dg-wrap dg-col">
          ${steps
            .map(
              (s, i) =>
                `<div class="dg-box ${s.c}" style="width:82%;"><div class="dg-title">${sh(s.t)}</div></div>${
                  i < steps.length - 1 ? `<div class="dg-arrow">↓</div>` : ""
                }`
            )
            .join("")}
        </div>
      `;
    }

    case "fig-3-2-new-system.png": {
      const layers = [
        { t: "ຜູ້ໃຊ້ງານ: ເຈົ້າຂອງຮ້ານ (ADMIN) & ພະນັກງານ (USER)", c: "sky" },
        { t: "ເວັບແອັບພລິເຄຊັນ Next.js 15 + React 19 + Auth.js v5 (ກວດສິດ RBAC + 4 ພາສາ)", c: "navy" },
        { t: "1.0 Master Data (5)  |  2.0 ຂາຍ/ຊຳລະໜີ້/ສັ່ງຊື້/ນຳເຂົ້າ (4)  |  3.0 ລາຍງານ & ໃບບິນ (8)", c: "teal" },
        { t: "ຖານຂໍ້ມູນ PostgreSQL 16 + Prisma ORM (17 ຕາຕະລາງ · ACID Transaction · Audit Logs)", c: "teal-solid" },
      ];
      return `
        <div class="dg-wrap dg-col">
          ${layers
            .map(
              (s, i) =>
                `<div class="dg-box ${s.c}" style="width:90%;"><div class="dg-title">${sh(s.t)}</div></div>${
                  i < layers.length - 1 ? `<div class="dg-arrow">↓</div>` : ""
                }`
            )
            .join("")}
        </div>
      `;
    }

    case "fig-3-3-context-diagram.png":
      return `
        <div class="dg-wrap">
          <div class="dg-dfd-row" style="grid-template-columns:30% 6% 28% 6% 30%;">
            <div class="dg-box slate"><div class="dg-title">${sh("ເຈົ້າຂອງຮ້ານ (ADMIN)")}</div><div>${sh("ຂໍ້ມູນພື້ນຖານ, ສັ່ງຊື້, ນຳເຂົ້າ")}</div></div>
            <div class="dg-arrow">↔</div>
            <div class="dg-box teal-solid"><div class="dg-title">0</div><div class="dg-title">${sh("ລະບົບຈັດການຖານຂໍ້ມູນ")}</div><div>${sh("ຮ້ານຂາຍເຄື່ອງສົ່ງ-ຍ່ອຍ ສຸກສະໄໝ")}</div></div>
            <div class="dg-arrow">↔</div>
            <div class="dg-box sky"><div class="dg-title">${sh("ລູກຄ້າ (Customer)")}</div><div>${sh("ລາຍການຊື້, ຊຳລະ ↔ ໃບບິນ")}</div></div>
          </div>
          <div class="dg-dfd-row" style="grid-template-columns:30% 6% 28% 6% 30%;margin-top:6px;">
            <div class="dg-box amber"><div class="dg-title">${sh("ພະນັກງານ (USER)")}</div><div>${sh("ຂາຍສິນຄ້າ, ຮັບຊຳລະໜີ້")}</div></div>
            <div class="dg-arrow">↔</div>
            <div class="dg-box teal"><div class="dg-title">${sh("8 ລາຍງານທາງການລາວ")}</div><div>${sh("& Audit Logs")}</div></div>
            <div class="dg-arrow">↔</div>
            <div class="dg-box teal"><div class="dg-title">${sh("ຜູ້ສະໜອງ (Supplier)")}</div><div>${sh("ໃບສັ່ງຊື້ (PO) ↔ ສິນຄ້າ")}</div></div>
          </div>
        </div>
      `;

    case "fig-3-4-phc.png":
      return `
        <div class="dg-wrap">
          <div class="dg-box navy" style="width:100%;margin-bottom:4px;">
            <div class="dg-title">${sh("0.0 ລະບົບຈັດການຖານຂໍ້ມູນຮ້ານຂາຍເຄື່ອງສົ່ງ-ຍ່ອຍ ສຸກສະໄໝ")}</div>
          </div>
          <div class="dg-grid-3" style="margin-bottom:4px;">
            <div class="dg-arrow">↓</div>
            <div class="dg-arrow">↓</div>
            <div class="dg-arrow">↓</div>
          </div>
          <div class="dg-grid-3">
            <div>
              <div class="dg-box teal-solid" style="margin-bottom:4px;"><div class="dg-title">${sh("1.0 ຂໍ້ມູນພື້ນຖານ (5)")}</div></div>
              <div class="dg-box teal left">
                <ul class="dg-list">
                  <li>${sh("1.1 ຈັດການຂໍ້ມູນພະນັກງານ")}</li>
                  <li>${sh("1.2 ຈັດການຂໍ້ມູນລູກຄ້າ")}</li>
                  <li>${sh("1.3 ຈັດການປະເພດສິນຄ້າ")}</li>
                  <li>${sh("1.4 ຈັດການຂໍ້ມູນສິນຄ້າ")}</li>
                  <li>${sh("1.5 ຈັດການຂໍ້ມູນຜູ້ສະໜອງ")}</li>
                </ul>
              </div>
            </div>
            <div>
              <div class="dg-box amber-solid" style="margin-bottom:4px;"><div class="dg-title">${sh("2.0 ການດຳເນີນງານຫຼັກ (4)")}</div></div>
              <div class="dg-box amber left">
                <ul class="dg-list">
                  <li>${sh("2.1 ການຂາຍສິນຄ້າ (ສົ່ງ/ຍ່ອຍ)")}</li>
                  <li>${sh("2.2 ການຊຳລະເງິນ / ຕິດໜີ້")}</li>
                  <li>${sh("2.3 ການສັ່ງຊື້ສິນຄ້າ (PO)")}</li>
                  <li>${sh("2.4 ການນຳເຂົ້າສິນຄ້າ (Import)")}</li>
                </ul>
              </div>
            </div>
            <div>
              <div class="dg-box sky-solid" style="margin-bottom:4px;"><div class="dg-title">${sh("3.0 ລາຍງານ & ໃບບິນ (8)")}</div></div>
              <div class="dg-box sky left">
                <ul class="dg-list">
                  <li>${sh("3.1 ລາຍງານສິນຄ້າ")}</li>
                  <li>${sh("3.2 ລາຍງານພະນັກງານ")}</li>
                  <li>${sh("3.3 ລາຍງານການຂາຍ")}</li>
                  <li>${sh("3.4 ລາຍງານຊຳລະ/ຕິດໜີ້")}</li>
                  <li>${sh("3.5 ລາຍງານການສັ່ງຊື້")}</li>
                  <li>${sh("3.6 ລາຍງານລາຍຮັບ")}</li>
                  <li>${sh("3.7 ລາຍງານລາຍຈ່າຍ")}</li>
                  <li>${sh("3.8 ພິມໃບບິນຊຳລະ/ຕິດໜີ້")}</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      `;

    case "fig-3-5-dfd-level0.png":
      return dfdTripletHtml([
        { entity: "ເຈົ້າຂອງຮ້ານ (ADMIN)", process: "1.0 ຈັດການຂໍ້ມູນພື້ນຖານ", stores: "D1 employees, D2 customers, D3 categories, D4 products, D5 suppliers", cls: "teal" },
        { entity: "ພະນັກງານ, ລູກຄ້າ, ຜູ້ສະໜອງ", process: "2.0 ການດຳເນີນງານຫຼັກ", stores: "D4 products, D6 sales/items, D7 payments, D8 purchase_orders, D9 stock_imports", cls: "amber" },
        { entity: "ເຈົ້າຂອງຮ້ານ, ພະນັກງານ, ລູກຄ້າ", process: "3.0 ສ້າງລາຍງານ & ພິມໃບບິນ", stores: "ອ່ານຂໍ້ມູນຈາກ D1 – D9 → ອອກລາຍງານ 8 ລາຍການ", cls: "sky" },
      ]);

    case "fig-3-6-dfd-l1-p1.png":
      return dfdTripletHtml([
        { entity: "ADMIN", process: "1.1 ຈັດການພະນັກງານ", stores: "D1 employees", cls: "teal" },
        { entity: "ADMIN / USER", process: "1.2 ຈັດການລູກຄ້າ", stores: "D2 customers", cls: "teal" },
        { entity: "ADMIN", process: "1.3 ຈັດການປະເພດສິນຄ້າ", stores: "D3 categories", cls: "teal" },
        { entity: "ADMIN", process: "1.4 ຈັດການສິນຄ້າ", stores: "D3 categories, D4 products", cls: "teal" },
        { entity: "ADMIN", process: "1.5 ຈັດການຜູ້ສະໜອງ", stores: "D5 suppliers", cls: "teal" },
      ]);

    case "fig-3-7-dfd-l1-p2.png":
      return dfdTripletHtml([
        { entity: "ພະນັກງານ & ລູກຄ້າ", process: "2.1 ການຂາຍສິນຄ້າ (ສົ່ງ/ຍ່ອຍ)", stores: "D2 customers, D4 products (ຕັດສະຕັອກ), D6 sales, D7 payments", cls: "amber" },
        { entity: "ພະນັກງານ & ລູກຄ້າ", process: "2.2 ການຊຳລະເງິນ / ຕິດໜີ້", stores: "D6 sales (ອັບເດດໜີ້), D7 payments", cls: "amber" },
        { entity: "ADMIN & ຜູ້ສະໜອງ", process: "2.3 ການສັ່ງຊື້ສິນຄ້າ (PO)", stores: "D4 products, D5 suppliers, D8 purchase_orders", cls: "amber" },
        { entity: "ADMIN & ຜູ້ສະໜອງ", process: "2.4 ການນຳເຂົ້າສິນຄ້າ", stores: "D4 products (ເພີ່ມສະຕັອກ), D8 purchase_orders, D9 stock_imports", cls: "amber" },
      ]);

    case "fig-3-8-dfd-l1-p3.png":
      return dfdTripletHtml([
        { entity: "ADMIN", process: "3.1 ລາຍງານສິນຄ້າ & 3.2 ພະນັກງານ", stores: "D4 products, D1 employees", cls: "sky" },
        { entity: "ADMIN / USER", process: "3.3 ລາຍງານການຂາຍ & 3.4 ຊຳລະ/ຕິດໜີ້", stores: "D6 sales, D7 payments", cls: "sky" },
        { entity: "ADMIN", process: "3.5 ການສັ່ງຊື້ · 3.6 ລາຍຮັບ · 3.7 ລາຍຈ່າຍ", stores: "D8 purchase_orders, D7 payments, D9 stock_imports", cls: "sky" },
        { entity: "ພະນັກງານ & ລູກຄ້າ", process: "3.8 ພິມໃບບິນຂາຍ / ຊຳລະໜີ້", stores: "D6 sales, D7 payments", cls: "sky" },
      ]);

    case "fig-3-9-er-diagram.png": {
      const rels: Array<[string, string, string]> = [
        ["User (ຜູ້ໃຊ້ລະບົບ)", "1 : 0..1", "Employee (userId)"],
        ["Category (ປະເພດສິນຄ້າ)", "1 : M", "Product (categoryId)"],
        ["Customer (ລູກຄ້າ)", "1 : M", "Sale & Payment (customerId)"],
        ["Employee (ພະນັກງານ)", "1 : M", "Sale, Payment, PurchaseOrder, StockImport"],
        ["Sale (ໃບບິນຂາຍ)", "1 : M", "SaleItem (saleId)"],
        ["Sale (ໃບບິນຂາຍ)", "1 : M", "Payment (saleId)"],
        ["Supplier (ຜູ້ສະໜອງ)", "1 : M", "PurchaseOrder & StockImport (supplierId)"],
        ["PurchaseOrder (ໃບສັ່ງຊື້)", "1 : M", "PurchaseOrderItem & StockImport (purchaseOrderId)"],
        ["StockImport (ໃບນຳເຂົ້າ)", "1 : M", "StockImportItem (stockImportId)"],
      ];
      return `
        <div class="dg-wrap">
          <table class="dg-er-table">
            <thead>
              <tr>
                <th style="width:30%;">${sh("Entity ຫຼັກ (1)")}</th>
                <th style="width:18%;">${sh("ຄວາມສຳພັນ")}</th>
                <th style="width:52%;">${sh("Entity ປາຍທາງ (M) & Foreign Key")}</th>
              </tr>
            </thead>
            <tbody>
              ${rels
                .map(([l, c, r]) => `<tr><td>${sh(l)}</td><td class="c en">${esc(c)}</td><td>${sh(r)}</td></tr>`)
                .join("")}
            </tbody>
          </table>
        </div>
      `;
    }

    case "fig-3-10-table-mapping.png": {
      const tables: Array<[string, string, string]> = [
        ["employees", "PK: id | UK: code | FK: userId — name, position, phone, address", "teal"],
        ["customers", "PK: id | UK: code — name, phone, address", "teal"],
        ["categories", "PK: id | UK: code, name", "teal"],
        ["products", "PK: id | UK: code, barcode | FK: categoryId — costPrice, wholesalePrice, retailPrice, stock, unit", "teal"],
        ["suppliers", "PK: id | UK: code — name, phone, address", "teal"],
        ["sales", "PK: id | UK: invoiceNo | FK: customerId, employeeId — saleType, paymentStatus, total, paid, debt", "amber"],
        ["sale_items", "PK: id | FK: saleId, productId — quantity, unitPrice, subtotal", "amber"],
        ["payments", "PK: id | UK: receiptNo | FK: saleId, customerId — amount, method, paymentDate", "amber"],
        ["purchase_orders", "PK: id | UK: poNo | FK: supplierId, employeeId — status, totalAmount, orderDate", "sky"],
        ["purchase_order_items", "PK: id | FK: purchaseOrderId, productId — quantity, unitCost, subtotal", "sky"],
        ["stock_imports", "PK: id | UK: importNo | FK: purchaseOrderId, supplierId — importDate, totalAmount", "sky"],
        ["stock_import_items", "PK: id | FK: stockImportId, productId — quantity, unitCost, subtotal", "sky"],
      ];
      return `
        <div class="dg-wrap dg-grid-2">
          ${tables
            .map(
              ([name, cols, cls]) =>
                `<div class="dg-box ${cls} left"><div class="dg-title en">${esc(name)}</div><div class="en" style="font-size:8.5pt;">${esc(cols)}</div></div>`
            )
            .join("")}
        </div>
      `;
    }

    default:
      return null;
  }
}
