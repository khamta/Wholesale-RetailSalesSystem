import { PrismaClient, Role, SaleType, PaymentStatus, PaymentMethod, POStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Souksamai Store database...");

  // 1. Users (Admin + Staff)
  const adminPassword = await bcrypt.hash("admin1234", 10);
  const staffPassword = await bcrypt.hash("staff1234", 10);

  const adminUser = await prisma.user.upsert({
    where: { email: "admin@souksamai.la" },
    update: { name: "ທ້າວ ສຸກສະໄໝ ບຸນດາລາ" },
    create: {
      email: "admin@souksamai.la",
      name: "ທ້າວ ສຸກສະໄໝ ບຸນດາລາ",
      password: adminPassword,
      role: Role.ADMIN,
    },
  });

  const staffUser = await prisma.user.upsert({
    where: { email: "staff@souksamai.la" },
    update: { name: "ທ້າວ ກະຕ່າຍທອງ ພູດາວົງ" },
    create: {
      email: "staff@souksamai.la",
      name: "ທ້າວ ກະຕ່າຍທອງ ພູດາວົງ",
      password: staffPassword,
      role: Role.USER,
    },
  });

  // 2. Employees
  const emp1 = await prisma.employee.upsert({
    where: { code: "EMP-001" },
    update: { name: "ທ້າວ ສຸກສະໄໝ ບຸນດາລາ" },
    create: {
      code: "EMP-001",
      name: "ທ້າວ ສຸກສະໄໝ ບຸນດາລາ",
      position: "ເຈົ້າຂອງຮ້ານ / ຜູ້ບໍລິຫານ",
      phone: "020 5511 2233",
      address: "ບ້ານເວີນ ເມືອງທ່າແຂກ ແຂວງຄຳມ່ວນ",
      userId: adminUser.id,
    },
  });

  const emp2 = await prisma.employee.upsert({
    where: { code: "EMP-002" },
    update: { name: "ທ້າວ ກະຕ່າຍທອງ ພູດາວົງ" },
    create: {
      code: "EMP-002",
      name: "ທ້າວ ກະຕ່າຍທອງ ພູດາວົງ",
      position: "ພະນັກງານຂາຍ",
      phone: "020 5544 6677",
      address: "ບ້ານເວີນ ເມືອງທ່າແຂກ ແຂວງຄຳມ່ວນ",
      userId: staffUser.id,
    },
  });

  await prisma.employee.upsert({
    where: { code: "EMP-003" },
    update: {},
    create: {
      code: "EMP-003",
      name: "ທ້າວ ບຸນມີ ແສງຈັນ",
      position: "ພະນັກງານສາງສິນຄ້າ",
      phone: "020 5588 9900",
      address: "ບ້ານຫາດສາ ເມືອງງອຍ ແຂວງຫຼວງພະບາງ",
    },
  });

  // 3. Categories
  const categoriesData = [
    { code: "CAT-001", name: "ເຄື່ອງດື່ມ" },
    { code: "CAT-002", name: "ອາຫານແຫ້ງ ແລະ ເຄື່ອງປຸງ" },
    { code: "CAT-003", name: "ເຂົ້າໜົມ ແລະ ຂອງວ່າງ" },
    { code: "CAT-004", name: "ເຄື່ອງໃຊ້ໃນຄົວເຮືອນ" },
    { code: "CAT-005", name: "ຜະລິດຕະພັນອະນາໄມສ່ວນຕົວ" },
  ];

  const categories: Record<string, string> = {};
  for (const cat of categoriesData) {
    const record = await prisma.category.upsert({
      where: { code: cat.code },
      update: {},
      create: cat,
    });
    categories[cat.code] = record.id;
  }

  // 4. Products (Lao Kip realistic prices)
  const productsData = [
    {
      code: "PRD-001",
      barcode: "8850123400011",
      name: "ນ້ຳດື່ມຫົວເສືອ 600ml (ແພັກ 12 ຕຸກ)",
      categoryId: categories["CAT-001"],
      costPrice: 22000,
      wholesalePrice: 26000,
      retailPrice: 30000,
      stock: 120,
      unit: "ແພັກ",
      description: "ນ້ຳດື່ມບໍລິສຸດ ຂະໜາດ 600ml ບັນຈຸ 12 ຕຸກ/ແພັກ",
    },
    {
      code: "PRD-002",
      barcode: "8850123400028",
      name: "ເບຍລາວ ແກ້ວໃຫຍ່ (ແກັດ 12 ແກ້ວ)",
      categoryId: categories["CAT-001"],
      costPrice: 175000,
      wholesalePrice: 190000,
      retailPrice: 205000,
      stock: 65,
      unit: "ແກັດ",
      description: "ເບຍລາວ 640ml ບັນຈຸ 12 ແກ້ວ/ແກັດ",
    },
    {
      code: "PRD-003",
      barcode: "8850123400035",
      name: "ເຄື່ອງດື່ມຊູກຳລັງ M-150 (ແພັກ 10 ແກ້ວ)",
      categoryId: categories["CAT-001"],
      costPrice: 68000,
      wholesalePrice: 75000,
      retailPrice: 82000,
      stock: 80,
      unit: "ແພັກ",
      description: "ເຄື່ອງດື່ມຊູກຳລັງ 150ml ບັນຈຸ 10 ແກ້ວ/ແພັກ",
    },
    {
      code: "PRD-004",
      barcode: "8850123400042",
      name: "ໝີ່ໄວໄວ ລົດຕົ້ມຍຳກຸ້ງ (ແກັດ 30 ຊອງ)",
      categoryId: categories["CAT-002"],
      costPrice: 115000,
      wholesalePrice: 128000,
      retailPrice: 140000,
      stock: 48,
      unit: "ແກັດ",
      description: "ໝີ່ສຳເລັດຮູບ 30 ຊອງ/ແກັດ",
    },
    {
      code: "PRD-005",
      barcode: "8850123400059",
      name: "ນ້ຳປາທິບພະລົດ 700ml",
      categoryId: categories["CAT-002"],
      costPrice: 24000,
      wholesalePrice: 28000,
      retailPrice: 32000,
      stock: 95,
      unit: "ແກ້ວ",
      description: "ນ້ຳປາແທ້ ຂະໜາດ 700ml",
    },
    {
      code: "PRD-006",
      barcode: "8850123400066",
      name: "ນ້ຳມັນພືດ 1 ລິດ",
      categoryId: categories["CAT-002"],
      costPrice: 34000,
      wholesalePrice: 38000,
      retailPrice: 43000,
      stock: 74,
      unit: "ຕຸກ",
      description: "ນ້ຳມັນປາມບໍລິສຸດ ຂະໜາດ 1 ລິດ",
    },
    {
      code: "PRD-007",
      barcode: "8850123400073",
      name: "ແປ້ງນົວ ອາຍິໂນະໂມະໂຕະ 500g",
      categoryId: categories["CAT-002"],
      costPrice: 36000,
      wholesalePrice: 41000,
      retailPrice: 46000,
      stock: 60,
      unit: "ຖົງ",
      description: "ແປ້ງນົວແທ້ ຂະໜາດ 500 ກຣາມ",
    },
    {
      code: "PRD-008",
      barcode: "8850123400080",
      name: "ເຂົ້າໜົມເລ ລົດດັ້ງເດີມ (ແພັກ 6 ຖົງ)",
      categoryId: categories["CAT-003"],
      costPrice: 48000,
      wholesalePrice: 54000,
      retailPrice: 60000,
      stock: 42,
      unit: "ແພັກ",
      description: "ມັນຝຣັ່ງທອດກອບ ບັນຈຸ 6 ຖົງ/ແພັກ",
    },
    {
      code: "PRD-009",
      barcode: "8850123400097",
      name: "ແຟັບ ໂອໂມ ພລັສ 900g",
      categoryId: categories["CAT-004"],
      costPrice: 42000,
      wholesalePrice: 48000,
      retailPrice: 55000,
      stock: 35,
      unit: "ຖົງ",
      description: "ຜົງຊັກຟອກສູດເຂັ້ມຂຸ້ນ 900g",
    },
    {
      code: "PRD-010",
      barcode: "8850123400103",
      name: "ຢາຖູແຂ້ວ ຄອນເກດ 150g",
      categoryId: categories["CAT-005"],
      costPrice: 21000,
      wholesalePrice: 25000,
      retailPrice: 29000,
      stock: 8,
      unit: "ກ່ອງ",
      description: "ຢາຖູແຂ້ວປ້ອງກັນແຂ້ວແມງ 150g (ສະຕັອກໃກ້ໝົດ)",
    },
  ];

  const products: Record<string, { id: string; wholesalePrice: number; retailPrice: number; costPrice: number }> = {};
  for (const prod of productsData) {
    const record = await prisma.product.upsert({
      where: { code: prod.code },
      update: {},
      create: prod,
    });
    products[prod.code] = {
      id: record.id,
      wholesalePrice: prod.wholesalePrice,
      retailPrice: prod.retailPrice,
      costPrice: prod.costPrice,
    };
  }

  // 5. Customers
  const customersData = [
    {
      code: "CUS-001",
      name: "ຮ້ານຄ້າຍ່ອຍ ນາງ ວັນດີ",
      phone: "020 5522 1100",
      address: "ບ້ານເວີນ ເມືອງທ່າແຂກ ແຂວງຄຳມ່ວນ",
    },
    {
      code: "CUS-002",
      name: "ຮ້ານອາຫານ ແຄມນ້ຳອູ",
      phone: "020 5533 2211",
      address: "ບ້ານສົບຮຸນ ເມືອງງອຍ ແຂວງຫຼວງພະບາງ",
    },
    {
      code: "CUS-003",
      name: "ທ້າວ ສົມພອນ ພັນທະວົງ",
      phone: "020 5566 7788",
      address: "ບ້ານຫາດສາ ເມືອງງອຍ ແຂວງຫຼວງພະບາງ",
    },
    {
      code: "CUS-004",
      name: "ເຮືອນພັກ ວິວງາມ ໜອງຂຽວ",
      phone: "020 5599 4455",
      address: "ບ້ານເວີນ ເມືອງທ່າແຂກ ແຂວງຄຳມ່ວນ",
    },
  ];

  const customers: Record<string, string> = {};
  for (const cus of customersData) {
    const record = await prisma.customer.upsert({
      where: { code: cus.code },
      update: {},
      create: cus,
    });
    customers[cus.code] = record.id;
  }

  // 6. Suppliers
  const suppliersData = [
    {
      code: "SUP-001",
      name: "ບໍລິສັດ ຈຳໜ່າຍສິນຄ້າອຸປະໂພກ ຫຼວງພະບາງ ຈຳກັດ",
      phone: "071 212 345",
      address: "ບ້ານນາຫຼວງ ນະຄອນຫຼວງພະບາງ ແຂວງຫຼວງພະບາງ",
    },
    {
      code: "SUP-002",
      name: "ຕົວແທນຈຳໜ່າຍເຄື່ອງດື່ມ ພາກເໜືອ",
      phone: "071 254 678",
      address: "ບ້ານໂພນແພງ ນະຄອນຫຼວງພະບາງ ແຂວງຫຼວງພະບາງ",
    },
    {
      code: "SUP-003",
      name: "ຮ້ານຂາຍສົ່ງໃຫຍ່ ອຸດົມໄຊ ເທຣດດິ້ງ",
      phone: "081 312 890",
      address: "ບ້ານນາເສົາ ເມືອງໄຊ ແຂວງອຸດົມໄຊ",
    },
  ];

  const suppliers: Record<string, string> = {};
  for (const sup of suppliersData) {
    const record = await prisma.supplier.upsert({
      where: { code: sup.code },
      update: {},
      create: sup,
    });
    suppliers[sup.code] = record.id;
  }

  // 7. Sample Purchase Orders & Stock Imports
  const existingPo = await prisma.purchaseOrder.findUnique({ where: { poNo: "PO-202606-0001" } });
  if (!existingPo) {
    const po1 = await prisma.purchaseOrder.create({
      data: {
        poNo: "PO-202606-0001",
        orderDate: new Date("2026-06-01T08:30:00Z"),
        supplierId: suppliers["SUP-002"],
        employeeId: emp1.id,
        status: POStatus.RECEIVED,
        totalAmount: 4600000,
        note: "ສັ່ງຊື້ເຄື່ອງດື່ມປະຈຳອາທິດ",
        items: {
          create: [
            { productId: products["PRD-001"].id, quantity: 50, unitCost: 22000, subtotal: 1100000 },
            { productId: products["PRD-002"].id, quantity: 20, unitCost: 175000, subtotal: 3500000 },
          ],
        },
      },
    });

    await prisma.stockImport.create({
      data: {
        importNo: "IMP-202606-0001",
        importDate: new Date("2026-06-02T10:00:00Z"),
        purchaseOrderId: po1.id,
        supplierId: suppliers["SUP-002"],
        employeeId: emp1.id,
        totalAmount: 4600000,
        note: "ຮັບສິນຄ້າຄົບຕາມໃບສັ່ງຊື້ PO-202606-0001",
        items: {
          create: [
            { productId: products["PRD-001"].id, quantity: 50, unitCost: 22000, subtotal: 1100000 },
            { productId: products["PRD-002"].id, quantity: 20, unitCost: 175000, subtotal: 3500000 },
          ],
        },
      },
    });

    await prisma.purchaseOrder.create({
      data: {
        poNo: "PO-202606-0002",
        orderDate: new Date("2026-06-05T09:15:00Z"),
        supplierId: suppliers["SUP-001"],
        employeeId: emp1.id,
        status: POStatus.ORDERED,
        totalAmount: 2920000,
        note: "ສັ່ງຊື້ອາຫານແຫ້ງ ແລະ ເຄື່ອງໃຊ້ເພີ່ມເຕີມ",
        items: {
          create: [
            { productId: products["PRD-004"].id, quantity: 15, unitCost: 115000, subtotal: 1725000 },
            { productId: products["PRD-006"].id, quantity: 20, unitCost: 34000, subtotal: 680000 },
            { productId: products["PRD-010"].id, quantity: 25, unitCost: 21000, subtotal: 525000 },
          ],
        },
      },
    });
  }

  // 8. Sample Sales & Payments (Paid, Partial, Credit)
  const existingSale = await prisma.sale.findUnique({ where: { invoiceNo: "INV-202606-0001" } });
  if (!existingSale) {
    // Sale 1: Wholesale PAID
    const sale1 = await prisma.sale.create({
      data: {
        invoiceNo: "INV-202606-0001",
        saleDate: new Date("2026-06-03T09:30:00Z"),
        saleType: SaleType.WHOLESALE,
        paymentStatus: PaymentStatus.PAID,
        customerId: customers["CUS-001"],
        employeeId: emp2.id,
        totalAmount: 1470000,
        paidAmount: 1470000,
        debtAmount: 0,
        note: "ຂາຍສົ່ງ ຊຳລະເງິນສົດຄົບ",
        items: {
          create: [
            { productId: products["PRD-001"].id, quantity: 10, unitPrice: 26000, subtotal: 260000 },
            { productId: products["PRD-002"].id, quantity: 5, unitPrice: 190000, subtotal: 950000 },
            { productId: products["PRD-004"].id, quantity: 2, unitPrice: 128000, subtotal: 256000 },
          ],
        },
      },
    });

    await prisma.payment.create({
      data: {
        receiptNo: "PAY-202606-0001",
        paymentDate: new Date("2026-06-03T09:30:00Z"),
        saleId: sale1.id,
        customerId: customers["CUS-001"],
        employeeId: emp2.id,
        amount: 1470000,
        method: PaymentMethod.CASH,
        note: "ຊຳລະເງິນສົດຄົບຕາມບິນ INV-202606-0001",
      },
    });

    // Sale 2: Wholesale PARTIAL (Debt remaining)
    const sale2 = await prisma.sale.create({
      data: {
        invoiceNo: "INV-202606-0002",
        saleDate: new Date("2026-06-04T14:20:00Z"),
        saleType: SaleType.WHOLESALE,
        paymentStatus: PaymentStatus.PARTIAL,
        customerId: customers["CUS-002"],
        employeeId: emp2.id,
        totalAmount: 2420000,
        paidAmount: 1000000,
        debtAmount: 1420000,
        note: "ຈ່າຍກ່ອນ 1,000,000 ກີບ ທີ່ເຫຼືອຕິດໜີ້",
        items: {
          create: [
            { productId: products["PRD-002"].id, quantity: 10, unitPrice: 190000, subtotal: 1900000 },
            { productId: products["PRD-001"].id, quantity: 20, unitPrice: 26000, subtotal: 520000 },
          ],
        },
      },
    });

    await prisma.payment.create({
      data: {
        receiptNo: "PAY-202606-0002",
        paymentDate: new Date("2026-06-04T14:25:00Z"),
        saleId: sale2.id,
        customerId: customers["CUS-002"],
        employeeId: emp2.id,
        amount: 1000000,
        method: PaymentMethod.TRANSFER,
        note: "ໂອນຊຳລະບາງສ່ວນຜ່ານ BCEL One",
      },
    });

    // Sale 3: Wholesale CREDIT (Full debt)
    await prisma.sale.create({
      data: {
        invoiceNo: "INV-202606-0003",
        saleDate: new Date("2026-06-05T11:00:00Z"),
        saleType: SaleType.WHOLESALE,
        paymentStatus: PaymentStatus.CREDIT,
        customerId: customers["CUS-004"],
        employeeId: emp1.id,
        totalAmount: 1040000,
        paidAmount: 0,
        debtAmount: 1040000,
        note: "ລູກຄ້າປະຈຳ ຕິດໜີ້ 7 ວັນ",
        items: {
          create: [
            { productId: products["PRD-001"].id, quantity: 20, unitPrice: 26000, subtotal: 520000 },
            { productId: products["PRD-009"].id, quantity: 5, unitPrice: 48000, subtotal: 240000 },
            { productId: products["PRD-005"].id, quantity: 10, unitPrice: 28000, subtotal: 280000 },
          ],
        },
      },
    });

    // Sale 4: Retail PAID
    const sale4 = await prisma.sale.create({
      data: {
        invoiceNo: "INV-202606-0004",
        saleDate: new Date("2026-06-05T16:10:00Z"),
        saleType: SaleType.RETAIL,
        paymentStatus: PaymentStatus.PAID,
        customerId: customers["CUS-003"],
        employeeId: emp2.id,
        totalAmount: 363000,
        paidAmount: 363000,
        debtAmount: 0,
        note: "ຂາຍຍ່ອຍໜ້າຮ້ານ",
        items: {
          create: [
            { productId: products["PRD-002"].id, quantity: 1, unitPrice: 205000, subtotal: 205000 },
            { productId: products["PRD-006"].id, quantity: 2, unitPrice: 43000, subtotal: 86000 },
            { productId: products["PRD-005"].id, quantity: 1, unitPrice: 32000, subtotal: 32000 },
            { productId: products["PRD-001"].id, quantity: 1, unitPrice: 30000, subtotal: 30000 },
          ],
        },
      },
    });

    await prisma.payment.create({
      data: {
        receiptNo: "PAY-202606-0003",
        paymentDate: new Date("2026-06-05T16:10:00Z"),
        saleId: sale4.id,
        customerId: customers["CUS-003"],
        employeeId: emp2.id,
        amount: 363000,
        method: PaymentMethod.CASH,
        note: "ຊຳລະເງິນສົດໜ້າຮ້ານ",
      },
    });
  }

  // 9. Initial Audit Log
  const logCount = await prisma.auditLog.count();
  if (logCount === 0) {
    await prisma.auditLog.create({
      data: {
        userId: adminUser.id,
        action: "SEED_INIT",
        entity: "System",
        details: { message: "Initial database seeded for Souksamai Store" },
      },
    });
  }

  console.log("Seeding completed successfully!");
  console.log("Admin login: admin@souksamai.la / admin1234");
  console.log("Staff login: staff@souksamai.la / staff1234");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
