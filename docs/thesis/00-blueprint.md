# พิมพ์เขียวระบบและข้อกำหนด (System Blueprint & Specification)
# ລະບົບຈັດການຖານຂໍ້ມູນຮ້ານຂາຍເຄື່ອງສົ່ງ-ຍ່ອຍ ສຸກສະໄໝ

> **Single Source of Truth**: เอกสารฉบับนี้เป็นข้อกำหนดกลางสำหรับทั้ง **ระบบเว็บแอปพลิเคชันจริง (NextTemplate)** และ **เล่มรายงาน ບົດໂຄງການຈົບຊັ້ນ (5 บท)** ชื่อโมดูล, เส้นทาง URL, ตารางฐานข้อมูล, ฟิลด์ และรายงานทั้งหมดต้องตรงกับเอกสารนี้ 100%

---

## 1. ຂໍ້ມູນເມຕາຂອງເລັ່ມລາຍງານ (Thesis & Project Metadata)

| ລາຍການ | ລາຍລະອຽດ |
| :--- | :--- |
| **Project Slug** | `souksamai-store` |
| **ຊື່ເລື່ອງ (ພາສາລາວ)** | ລະບົບຈັດການຖານຂໍ້ມູນຮ້ານຂາຍເຄື່ອງສົ່ງ-ຍ່ອຍ ສຸກສະໄໝ |
| **ຊື່ເລື່ອງ (ພາສາອັງກິດ)** | Management System of Souksamai Store |
| **ສະຖາບັນ (ລາວ / ອັງກິດ)** | ວິທະຍາໄລ ຄຳສີສຸກ ບໍລິຫານທຸລະກິດ / Khamsisouk Business Administration College |
| **ໂລໂກ້ສະຖາບັນ** | `assets/kbac-logo.jpg` |
| **ຄະນະ** | ຄະນະວິສະວະກຳສາດ (Faculty of Engineering) |
| **ພາກວິຊາ** | ພາກວິຊາ ວິສະວະກຳຄອມພິວເຕີ ແລະ ເຕັກໂນໂລຊີຂໍ້ມູນຂ່າວສານ (Department of Computer Engineering and Information Technology) |
| **ສາຂາ / ລະດັບ** | ສາຂາ ວິສະວະກຳຄອມພິວເຕີ — ບົດໂຄງການຈົບຊັ້ນລະດັບຊັ້ນສູງ (Final Project of Higher Diploma) |
| **ທີ່ຕັ້ງສະຖາບັນ** | ແຂວງ ຄຳມ່ວນ |
| **ສົກສຶກສາ / ວັນປ້ອງກັນບົດ** | 2025-2026 / 17 ມິຖຸນາ 2026 |
| **ອົງກອນ / ຮ້ານເປົ້າໝາຍ** | ຮ້ານຂາຍເຄື່ອງສົ່ງ-ຍ່ອຍ ສຸກສະໄໝ (Wholesale & Retail Store) |
| **ທີ່ຢູ່ & ເບີໂທຮ້ານ** | ບ້ານເວີນ ເມືອງທ່າແຂກ ແຂວງຄຳມ່ວນ · ໂທ: `071 810030` |
| **ສີຫຼັກຂອງແບຣນ (Brand Color)** | `#0f766e` (Teal 700) |
| **ພາສາເລີ່ມຕົ້ນ / ພາສາລາຍງານ** | `lo` (ຮອງຮັບ 4 ພາສາ: `lo`, `th`, `en`, `zh`) / ລາຍງານພາສາລາວ (`lo`) |
| **Tech Stack** | Next.js 15 (App Router), React 19, TypeScript, Prisma ORM, PostgreSQL, Auth.js v5, Tailwind CSS v4 + shadcn/ui, Bun |

### ລາຍຊື່ນັກສຶກສາ, ອາຈານທີ່ປຶກສາ ແລະ ຄະນະກຳມະການ
> *ໝາຍເຫດ: ຂໍ້ມູນນັກສຶກສາ, ອາຈານທີ່ປຶກສາ ແລະ ຄະນະກຳມະການຂ້າງລຸ່ມນີ້ແມ່ນຄ່າຕົວຢ່າງຈາກ `PROJECT_BRIEF_TEMPLATE.yaml` — ສາມາດອັບເດດເປັນຊື່ຈິງໄດ້ກ່ອນເລີ່ມ Phase 4*

- **ນັກສຶກສາ**: ທ້າວ ຕົວຢ່າງ ໜຶ່ງ (`Mr. Example ONE`) — ລະຫັດ `FNEN 0001/22`
- **ອາຈານທີ່ປຶກສາ**: ຮສ. ປທ. ຊື່ອາຈານ ນາມສະກຸນ (`Assoc.Prof. Advisor NAME, M.Eng`)
- **ຄະນະກຳມະການ**:
  1. ປອ. ປະທານ ກຳມະການ (ປະທານ)
  2. ປທ. ກຳມະການ ໜຶ່ງ (ກຳມະການ)
  3. ປອ. ກຳມະການ ສອງ (ກຳມະການ)

---

## 2. ແຜນຜັງສິດຜູ້ໃຊ້ (RBAC Roles & Permissions)

ລະບົບໃຊ້ Auth.js v5 ຮ່ວມກັບ `requireUser()` ແລະ `requireRole()` ແບ່ງສິດອອກເປັນ 2 ບົດບາດຫຼັກ:

| ໂມດູນ / ຟັງຊັນ | `ADMIN` (ເຈົ້າຂອງຮ້ານ / ຜູ້ບໍລິຫານ) | `USER` (ພະນັກງານ) |
| :--- | :---: | :---: |
| ໜ້າຫຼັກ (Dashboard ສະຫຼຸບຍອດຂາຍ/ສະຕັອກ/ໜີ້) | ເບິ່ງໄດ້ທັງໝົດ | ເບິ່ງສະຫຼຸບພື້ນຖານ |
| `1.1` ຈັດການຂໍ້ມູນພະນັກງານ (`employees`) | CRUD ຄົບ | ບໍ່ມີສິດ |
| `1.2` ຈັດການຂໍ້ມູນລູກຄ້າ (`customers`) | CRUD ຄົບ | ເບິ່ງ / ເພີ່ມ / ແກ້ໄຂ |
| `1.3` ຈັດການຂໍ້ມູນປະເພດສິນຄ້າ (`categories`) | CRUD ຄົບ | ເບິ່ງເທົ່ານັ້ນ |
| `1.4` ຈັດການຂໍ້ມູນສິນຄ້າ (`products`) | CRUD ຄົບ | ເບິ່ງ ແລະ ກວດສອບສະຕັອກ |
| `1.5` ຈັດການຂໍ້ມູນຜູ້ສະໜອງ (`suppliers`) | CRUD ຄົບ | ບໍ່ມີສິດ |
| `2.1` ການຂາຍສິນຄ້າ ສົ່ງ/ຍ່ອຍ (`sales`) | ສ້າງ / ເບິ່ງ / ພິມໃບບິນ / ຍົກເລີກ | ສ້າງ / ເບິ່ງ / ພິມໃບບິນ |
| `2.2` ການຊຳລະເງິນ / ຕິດໜີ້ (`payments`) | ຮັບຊຳລະ / ເບິ່ງ / ພິມໃບບິນ | ຮັບຊຳລະ / ເບິ່ງ / ພິມໃບບິນ |
| `2.3` ການສັ່ງຊື້ສິນຄ້າ (`purchase-orders`) | CRUD / ພິມໃບສັ່ງຊື້ | ບໍ່ມີສິດ |
| `2.4` ການນຳເຂົ້າສິນຄ້າ (`stock-imports`) | ບັນທຶກນຳເຂົ້າ / ອັບເດດສະຕັອກ | ບໍ່ມີສິດ |
| `3.x` ລາຍງານທັງໝົດ 8 ລາຍການ (`/reports/**`) | ເບິ່ງ & ພິມໄດ້ທຸກລາຍງານ | ສະເພາະລາຍງານການຂາຍ & ຊຳລະເງິນ |
| ປະຫວັດການໃຊ້ງານ (`Audit Logs`) | ເບິ່ງໄດ້ | ບໍ່ມີສິດ |

---

## 3. ລາຍການໂມດູນທັງໝົດ (Process 1.0, 2.0, 3.0)

ໂຄງສ້າງເມນູໃນ `src/config/nav.ts` ຈະຕົງກັບ **Process Hierarchy Chart (3.2.5)** ແລະ **DFD Level 0/1 (3.2.6)** 100%:

### ກຸ່ມ 1.0: ການຈັດການຂໍ້ມູນພື້ນຖານ (Master Data CRUD)
> ສ້າງດ້ວຍ `bun run new:module <name>` ທຸກໂມດູນ, ໃຊ້ `parseListParams()`, `paginate()`, `<DataTable />`, `useOptimisticList()`, `<ConfirmDialog />`, `createAction()`, `logAudit()`

| ລະຫັດ | ຊື່ໂມດູນ | Route | ຊື່ພາສາລາວ | ຟິວຫຼັກ |
| :---: | :--- | :--- | :--- | :--- |
| `1.1` | `employees` | `/employees` | ຈັດການຂໍ້ມູນພະນັກງານ | `code`, `name`, `position`, `phone`, `address` |
| `1.2` | `customers` | `/customers` | ຈັດການຂໍ້ມູນລູກຄ້າ | `code`, `name`, `phone`, `address` |
| `1.3` | `categories` | `/categories` | ຈັດການຂໍ້ມູນປະເພດສິນຄ້າ | `code`, `name` |
| `1.4` | `products` | `/products` | ຈັດການຂໍ້ມູນສິນຄ້າ | `code`, `barcode`, `name`, `categoryId`, `costPrice`, `wholesalePrice`, `retailPrice`, `stock`, `unit`, `description` |
| `1.5` | `suppliers` | `/suppliers` | ຈັດການຂໍ້ມູນຜູ້ສະໜອງ | `code`, `name`, `phone`, `address` |

### ກຸ່ມ 2.0: ການດຳເນີນງານຫຼັກ (Core Transactions / Workflows)
> ທຸກທຸລະກຳທີ່ກະທົບສະຕັອກ ຫຼື ຍອດເງິນ ໃຊ້ `prisma.$transaction()` + `logAudit()` ສະເໝີ

| ລະຫັດ | ຊື່ໂມດູນ | Route | ຊື່ພາສາລາວ | ຂັ້ນຕອນການເຮັດວຽກ (Workflow) |
| :---: | :--- | :--- | :--- | :--- |
| `2.1` | `sales` | `/sales` | ການຂາຍສິນຄ້າ (ຂາຍສົ່ງ / ຂາຍຍ່ອຍ) | ເລືອກປະເພດຂາຍ (`RETAIL`/`WHOLESALE`), ເລືອກລູກຄ້າ, ສະແກນບາໂຄ້ດ/ຄົ້ນຫາສິນຄ້າ, ເພີ່ມລົງກະຕ່າ, ເລືອກສະຖານະ `PAID` ຫຼື `CREDIT`, ຕັດສະຕັອກອັດຕະໂນມັດ, ບັນທຶກໃບບິນ ແລະ ພິມໃບບິນ |
| `2.2` | `payments` | `/payments` | ການຊຳລະເງິນ / ຕິດໜີ້ | ສະແດງລາຍການບິນຕິດໜີ້ (`CREDIT` / `PARTIAL`), ຄົ້ນຫາຕາມເລກບິນ/ລູກຄ້າ, ຮັບຊຳລະບາງສ່ວນ ຫຼື ຄົບຈຳນວນ (`CASH`/`TRANSFER`), ອັບເດດ `paidAmount`/`debtAmount`/`paymentStatus` ອັດຕະໂນມັດ, ພິມໃບບິນຊຳລະ |
| `2.3` | `purchase-orders` | `/purchase-orders` | ການສັ່ງຊື້ສິນຄ້າ | ເລືອກຜູ້ສະໜອງ, ເພີ່ມລາຍການສິນຄ້າ & ຈຳນວນສັ່ງຊື້, ຄິດໄລ່ຍອດລວມ, ບັນທຶກສະຖານະ `ORDERED`, ພິມໃບສັ່ງຊື້ |
| `2.4` | `stock-imports` | `/stock-imports` | ການນຳເຂົ້າສິນຄ້າ | ເລືອກອ້າງອີງໃບສັ່ງຊື້ (`ORDERED`) ຫຼື ນຳເຂົ້າໂດຍກົງ, ກວດສອບຈຳນວນຮັບຈິງ ແລະ ລາຄາຕົ້ນທຶນ, ເພີ່ມສະຕັອກສິນຄ້າ + ອັບເດດ `costPrice` + ປ່ຽນສະຖານະໃບສັ່ງຊື້ເປັນ `RECEIVED` ອັດຕະໂນມັດ |

### ກຸ່ມ 3.0: ການສ້າງລາຍງານ ແລະ ພິມເອກະສານ (Reports & Printable Bills)
> ທຸກລາຍງານມີຕົວກອງຊ່ວງວັນທີ/ສະຖານະ, ປຸ່ມ **ພິມລາຍງານ (Print)** ພ້ອມ `@media print`, ຫົວເອກະສານທາງການລາວ (`ສາທາລະນະລັດ ປະຊາທິປະໄຕ ປະຊາຊົນລາວ / ສັນຕິພາບ ເອກະລາດ ປະຊາທິປະໄຕ ເອກະພາບ ວັດທະນະຖາວອນ`), ຂໍ້ມູນຮ້ານ, ຕາຕະລາງສະຫຼຸບ, ຍອດລວມ, ຊ່ອງ `ລົງວັນທີ` ແລະ `ລາຍເຊັນຜູ້ຮັບຜິດຊອບ`

| ລະຫັດ | Route | ຊື່ລາຍງານ (ພາສາລາວ) | ຂໍ້ມູນຫຼັກທີ່ສະແດງ |
| :---: | :--- | :--- | :--- |
| `3.1` | `/reports/products` | ລາຍງານຂໍ້ມູນສິນຄ້າ | ລະຫັດ, ບາໂຄ້ດ, ຊື່ສິນຄ້າ, ປະເພດ, ລາຄາທຶນ/ສົ່ງ/ຍ່ອຍ, ຈຳນວນຄົງເຫຼືອ, ມູນຄ່າສະຕັອກລວມ (ກອງຕາມປະເພດ/ສະຕັອກໃກ້ໝົດ) |
| `3.2` | `/reports/employees` | ລາຍງານຂໍ້ມູນພະນັກງານ | ລະຫັດ, ຊື່-ນາມສະກຸນ, ຕຳແໜ່ງ, ເບີໂທ, ທີ່ຢູ່, ຈຳນວນພະນັກງານທັງໝົດ |
| `3.3` | `/reports/sales` | ລາຍງານຂໍ້ມູນການຂາຍ | ເລກບິນ, ວັນທີຂາຍ, ລູກຄ້າ, ປະເພດຂາຍ (ສົ່ງ/ຍ່ອຍ), ສະຖານະ, ຍອດລວມ (ກອງຕາມຊ່ວງວັນທີ/ປະເພດ/ສະຖານະ) |
| `3.4` | `/reports/payments` | ລາຍງານຂໍ້ມູນຊຳລະ/ຕິດໜີ້ | ລາຍການບິນຕິດໜີ້ & ປະຫວັດການຊຳລະ, ຍອດໜີ້ທັງໝົດ, ຍອດຊຳລະແລ້ວ, ຍອດຄ້າງຊຳລະ |
| `3.5` | `/reports/purchase-orders` | ລາຍງານຂໍ້ມູນການສັ່ງຊື້ | ເລກໃບສັ່ງຊື້, ວັນທີສັ່ງ, ຜູ້ສະໜອງ, ພະນັກງານ, ສະຖານະ, ຍອດລວມ (ກອງຕາມຊ່ວງວັນທີ/ສະຖານະ) |
| `3.6` | `/reports/income` | ລາຍງານຂໍ້ມູນລາຍຮັບ | ສະຫຼຸບລາຍຮັບຈາກການຂາຍສົດ + ການຮັບຊຳລະໜີ້ ຕາມຊ່ວງວັນທີ (ລາຍວັນ/ລາຍເດືອນ) ແລະ ຍອດລາຍຮັບລວມ |
| `3.7` | `/reports/expenses` | ລາຍງານຂໍ້ມູນລາຍຈ່າຍ | ສະຫຼຸບລາຍຈ່າຍຈາກການນຳເຂົ້າສິນຄ້າ (`StockImport`) ຕາມຊ່ວງວັນທີ ແລະ ຍອດລາຍຈ່າຍລວມ |
| `3.8` | `/reports/receipts/[id]` | ໃບບິນຊຳລະ/ຕິດໜີ້ | ໃບບິນຂາຍສິນຄ້າ ແລະ ໃບບິນຮັບຊຳລະໜີ້ ພ້ອມພິມ (A4 / 80mm) |

---

## 4. ໂຄງສ້າງຖານຂໍ້ມູນ (`prisma/schema.prisma`)

> **Core Models ທີ່ຄົງໄວ້ຈາກ NextTemplate**: `User`, `Account`, `Session`, `VerificationToken`, `AuditLog`
> **Domain Models ໃໝ່ (12 ຕາຕະລາງ)**: ໃຊ້ສຳລັບ ER Diagram (3.2.7), Table Mapping (3.2.8) ແລະ Data Dictionary (3.2.9)

### 4.1 ຄວາມສຳພັນລະຫວ່າງຕາຕະລາງ (Entity Relationships)
- `User` **1 : 0..1** `Employee` (ຜູ້ໃຊ້ລະບົບຜູກກັບຂໍ້ມູນພະນັກງານໄດ້)
- `Category` **1 : M** `Product` (1 ປະເພດສິນຄ້າມີໄດ້ຫຼາຍສິນຄ້າ)
- `Customer` **1 : M** `Sale` (1 ລູກຄ້າຊື້ໄດ້ຫຼາຍບິນ)
- `Employee` **1 : M** `Sale` (1 ພະນັກງານຂາຍໄດ້ຫຼາຍບິນ)
- `Sale` **1 : M** `SaleItem` (1 ໃບບິນຂາຍມີຫຼາຍລາຍການສິນຄ້າ)
- `Product` **1 : M** `SaleItem` (1 ສິນຄ້າປະກົດໃນຫຼາຍລາຍການຂາຍ)
- `Sale` **1 : M** `Payment` (1 ໃບບິນຕິດໜີ້ສາມາດຊຳລະໄດ້ຫຼາຍຄັ້ງ)
- `Customer` **1 : M** `Payment` (1 ລູກຄ້າມີປະຫວັດຊຳລະຫຼາຍຄັ້ງ)
- `Employee` **1 : M** `Payment` (1 ພະນັກງານຮັບຊຳລະໄດ້ຫຼາຍຄັ້ງ)
- `Supplier` **1 : M** `PurchaseOrder` (1 ຜູ້ສະໜອງຮັບໃບສັ່ງຊື້ໄດ້ຫຼາຍໃບ)
- `Employee` **1 : M** `PurchaseOrder` (1 ພະນັກງານສ້າງໃບສັ່ງຊື້ໄດ້ຫຼາຍໃບ)
- `PurchaseOrder` **1 : M** `PurchaseOrderItem` (1 ໃບສັ່ງຊື້ມີຫຼາຍລາຍການສິນຄ້າ)
- `Product` **1 : M** `PurchaseOrderItem`
- `PurchaseOrder` **1 : 0..M** `StockImport` (ໃບນຳເຂົ້າອ້າງອີງໃບສັ່ງຊື້ໄດ້)
- `Supplier` **1 : M** `StockImport`
- `Employee` **1 : M** `StockImport`
- `StockImport` **1 : M** `StockImportItem`
- `Product` **1 : M** `StockImportItem`

### 4.2 ລາຍລະອຽດຕາຕະລາງ ແລະ ຄວາມໝາຍພາສາລາວຂອງທຸກຟິວ

#### 1) `Employee` (`employees` — ຂໍ້ມູນພະນັກງານ)
| ຟິວ | ປະເພດ Prisma | ຄີ / ຂໍ້ກຳນົດ | ຄວາມໝາຍພາສາລາວ |
| :--- | :--- | :--- | :--- |
| `id` | `String @id @default(cuid())` | PK | ລະຫັດອ້າງອີງພາຍໃນ |
| `code` | `String @unique` | UK | ລະຫັດພະນັກງານ (ເຊັ່ນ `EMP-001`) |
| `name` | `String` | NOT NULL | ຊື່ ແລະ ນາມສະກຸນພະນັກງານ |
| `position` | `String` | NOT NULL | ຕຳແໜ່ງງານ |
| `phone` | `String` | NOT NULL | ເບີໂທລະສັບ |
| `address` | `String?` | NULLABLE | ທີ່ຢູ່ປັດຈຸບັນ |
| `userId` | `String? @unique` | FK → `User.id` | ບັນຊີເຂົ້າໃຊ້ລະບົບ (ຖ້າມີ) |
| `createdAt` | `DateTime @default(now())` | NOT NULL | ວັນເວລາທີ່ບັນທຶກ |
| `updatedAt` | `DateTime @updatedAt` | NOT NULL | ວັນເວລາທີ່ແກ້ໄຂລ່າສຸດ |

#### 2) `Customer` (`customers` — ຂໍ້ມູນລູກຄ້າ)
| ຟິວ | ປະເພດ Prisma | ຄີ / ຂໍ້ກຳນົດ | ຄວາມໝາຍພາສາລາວ |
| :--- | :--- | :--- | :--- |
| `id` | `String @id @default(cuid())` | PK | ລະຫັດອ້າງອີງພາຍໃນ |
| `code` | `String @unique` | UK | ລະຫັດລູກຄ້າ (ເຊັ່ນ `CUS-001`) |
| `name` | `String` | NOT NULL | ຊື່ ແລະ ນາມສະກຸນລູກຄ້າ ຫຼື ຊື່ຮ້ານ |
| `phone` | `String` | NOT NULL | ເບີໂທລະສັບ |
| `address` | `String?` | NULLABLE | ທີ່ຢູ່ລູກຄ້າ |
| `createdAt` | `DateTime @default(now())` | NOT NULL | ວັນເວລາທີ່ບັນທຶກ |
| `updatedAt` | `DateTime @updatedAt` | NOT NULL | ວັນເວລາທີ່ແກ້ໄຂລ່າສຸດ |

#### 3) `Category` (`categories` — ຂໍ້ມູນປະເພດສິນຄ້າ)
| ຟິວ | ປະເພດ Prisma | ຄີ / ຂໍ້ກຳນົດ | ຄວາມໝາຍພາສາລາວ |
| :--- | :--- | :--- | :--- |
| `id` | `String @id @default(cuid())` | PK | ລະຫັດອ້າງອີງພາຍໃນ |
| `code` | `String @unique` | UK | ລະຫັດປະເພດສິນຄ້າ (ເຊັ່ນ `CAT-001`) |
| `name` | `String @unique` | UK | ຊື່ປະເພດສິນຄ້າ |
| `createdAt` | `DateTime @default(now())` | NOT NULL | ວັນເວລາທີ່ບັນທຶກ |
| `updatedAt` | `DateTime @updatedAt` | NOT NULL | ວັນເວລາທີ່ແກ້ໄຂລ່າສຸດ |

#### 4) `Product` (`products` — ຂໍ້ມູນສິນຄ້າ)
| ຟິວ | ປະເພດ Prisma | ຄີ / ຂໍ້ກຳນົດ | ຄວາມໝາຍພາສາລາວ |
| :--- | :--- | :--- | :--- |
| `id` | `String @id @default(cuid())` | PK | ລະຫັດອ້າງອີງພາຍໃນ |
| `code` | `String @unique` | UK | ລະຫັດສິນຄ້າ (ເຊັ່ນ `PRD-001`) |
| `barcode` | `String? @unique` | UK, NULLABLE | ລະຫັດບາໂຄ້ດສິນຄ້າ |
| `name` | `String` | NOT NULL | ຊື່ສິນຄ້າ |
| `categoryId` | `String` | FK → `Category.id` | ລະຫັດປະເພດສິນຄ້າ |
| `costPrice` | `Decimal @db.Decimal(14, 2)` | NOT NULL | ລາຄາຕົ້ນທຶນ (ກີບ) |
| `wholesalePrice` | `Decimal @db.Decimal(14, 2)` | NOT NULL | ລາຄາຂາຍສົ່ງ (ກີບ) |
| `retailPrice` | `Decimal @db.Decimal(14, 2)` | NOT NULL | ລາຄາຂາຍຍ່ອຍ (ກີບ) |
| `stock` | `Int @default(0)` | NOT NULL | ຈຳນວນສິນຄ້າຄົງເຫຼືອ |
| `unit` | `String` | NOT NULL | ຫົວໜ່ວຍນັບ (ເຊັ່ນ: ແກັດ, ແພັກ, ກ່ອງ, ອັນ) |
| `description` | `String?` | NULLABLE | ລາຍລະອຽດເພີ່ມເຕີມ |
| `createdAt` | `DateTime @default(now())` | NOT NULL | ວັນເວລາທີ່ບັນທຶກ |
| `updatedAt` | `DateTime @updatedAt` | NOT NULL | ວັນເວລາທີ່ແກ້ໄຂລ່າສຸດ |

#### 5) `Supplier` (`suppliers` — ຂໍ້ມູນຜູ້ສະໜອງ)
| ຟິວ | ປະເພດ Prisma | ຄີ / ຂໍ້ກຳນົດ | ຄວາມໝາຍພາສາລາວ |
| :--- | :--- | :--- | :--- |
| `id` | `String @id @default(cuid())` | PK | ລະຫັດອ້າງອີງພາຍໃນ |
| `code` | `String @unique` | UK | ລະຫັດຜູ້ສະໜອງ (ເຊັ່ນ `SUP-001`) |
| `name` | `String` | NOT NULL | ຊື່ຜູ້ສະໜອງ / ບໍລິສັດ |
| `phone` | `String` | NOT NULL | ເບີໂທລະສັບ |
| `address` | `String?` | NULLABLE | ທີ່ຢູ່ຜູ້ສະໜອງ |
| `createdAt` | `DateTime @default(now())` | NOT NULL | ວັນເວລາທີ່ບັນທຶກ |
| `updatedAt` | `DateTime @updatedAt` | NOT NULL | ວັນເວລາທີ່ແກ້ໄຂລ່າສຸດ |

#### 6) `Sale` (`sales` — ຂໍ້ມູນການຂາຍສິນຄ້າ)
| ຟິວ | ປະເພດ Prisma | ຄີ / ຂໍ້ກຳນົດ | ຄວາມໝາຍພາສາລາວ |
| :--- | :--- | :--- | :--- |
| `id` | `String @id @default(cuid())` | PK | ລະຫັດອ້າງອີງພາຍໃນ |
| `invoiceNo` | `String @unique` | UK | ເລກທີໃບບິນຂາຍ (ເຊັ່ນ `INV-202606-0001`) |
| `saleDate` | `DateTime @default(now())` | NOT NULL | ວັນເວລາທີ່ຂາຍ |
| `saleType` | `SaleType` (`RETAIL` \| `WHOLESALE`) | NOT NULL | ປະເພດການຂາຍ (ຂາຍຍ່ອຍ / ຂາຍສົ່ງ) |
| `paymentStatus` | `PaymentStatus` (`PAID` \| `PARTIAL` \| `CREDIT`) | NOT NULL | ສະຖານະການຊຳລະ (ຊຳລະແລ້ວ / ຊຳລະບາງສ່ວນ / ຕິດໜີ້) |
| `customerId` | `String?` | FK → `Customer.id` | ລະຫັດລູກຄ້າ (ບັງຄັບຖ້າຕິດໜີ້) |
| `employeeId` | `String?` | FK → `Employee.id` | ລະຫັດພະນັກງານຜູ້ຂາຍ |
| `totalAmount` | `Decimal @db.Decimal(14, 2)` | NOT NULL | ຍອດເງິນລວມທັງໝົດ (ກີບ) |
| `paidAmount` | `Decimal @db.Decimal(14, 2) @default(0)` | NOT NULL | ຍອດເງິນທີ່ຊຳລະແລ້ວ (ກີບ) |
| `debtAmount` | `Decimal @db.Decimal(14, 2) @default(0)` | NOT NULL | ຍອດເງິນຄ້າງຊຳລະ / ຕິດໜີ້ (ກີບ) |
| `note` | `String?` | NULLABLE | ໝາຍເຫດ |
| `createdAt` | `DateTime @default(now())` | NOT NULL | ວັນເວລາທີ່ບັນທຶກ |
| `updatedAt` | `DateTime @updatedAt` | NOT NULL | ວັນເວລາທີ່ແກ້ໄຂລ່າສຸດ |

#### 7) `SaleItem` (`sale_items` — ລາຍລະອຽດການຂາຍສິນຄ້າ)
| ຟິວ | ປະເພດ Prisma | ຄີ / ຂໍ້ກຳນົດ | ຄວາມໝາຍພາສາລາວ |
| :--- | :--- | :--- | :--- |
| `id` | `String @id @default(cuid())` | PK | ລະຫັດອ້າງອີງພາຍໃນ |
| `saleId` | `String` | FK → `Sale.id` | ລະຫັດໃບບິນຂາຍ |
| `productId` | `String` | FK → `Product.id` | ລະຫັດສິນຄ້າ |
| `quantity` | `Int` | NOT NULL | ຈຳນວນທີ່ຂາຍ |
| `unitPrice` | `Decimal @db.Decimal(14, 2)` | NOT NULL | ລາຄາຂາຍຕໍ່ໜ່ວຍ ນະ ເວລາຂາຍ |
| `subtotal` | `Decimal @db.Decimal(14, 2)` | NOT NULL | ລາຄາລວມຍ່ອຍ (`quantity * unitPrice`) |

#### 8) `Payment` (`payments` — ຂໍ້ມູນການຊຳລະເງິນ / ຊຳລະໜີ້)
| ຟິວ | ປະເພດ Prisma | ຄີ / ຂໍ້ກຳນົດ | ຄວາມໝາຍພາສາລາວ |
| :--- | :--- | :--- | :--- |
| `id` | `String @id @default(cuid())` | PK | ລະຫັດອ້າງອີງພາຍໃນ |
| `receiptNo` | `String @unique` | UK | ເລກທີໃບບິນຮັບຊຳລະ (ເຊັ່ນ `PAY-202606-0001`) |
| `paymentDate` | `DateTime @default(now())` | NOT NULL | ວັນເວລາທີ່ຊຳລະ |
| `saleId` | `String` | FK → `Sale.id` | ລະຫັດໃບບິນຂາຍທີ່ຊຳລະ |
| `customerId` | `String?` | FK → `Customer.id` | ລະຫັດລູກຄ້າ |
| `employeeId` | `String?` | FK → `Employee.id` | ລະຫັດພະນັກງານຜູ້ຮັບເງິນ |
| `amount` | `Decimal @db.Decimal(14, 2)` | NOT NULL | ຈຳນວນເງິນທີ່ຊຳລະ (ກີບ) |
| `method` | `PaymentMethod` (`CASH` \| `TRANSFER`) | NOT NULL | ຊ່ອງທາງການຊຳລະ (ເງິນສົດ / ໂອນເງິນ) |
| `note` | `String?` | NULLABLE | ໝາຍເຫດ |
| `createdAt` | `DateTime @default(now())` | NOT NULL | ວັນເວລາທີ່ບັນທຶກ |

#### 9) `PurchaseOrder` (`purchase_orders` — ຂໍ້ມູນການສັ່ງຊື້ສິນຄ້າ)
| ຟິວ | ປະເພດ Prisma | ຄີ / ຂໍ້ກຳນົດ | ຄວາມໝາຍພາສາລາວ |
| :--- | :--- | :--- | :--- |
| `id` | `String @id @default(cuid())` | PK | ລະຫັດອ້າງອີງພາຍໃນ |
| `poNo` | `String @unique` | UK | ເລກທີໃບສັ່ງຊື້ (ເຊັ່ນ `PO-202606-0001`) |
| `orderDate` | `DateTime @default(now())` | NOT NULL | ວັນທີສັ່ງຊື້ |
| `supplierId` | `String` | FK → `Supplier.id` | ລະຫັດຜູ້ສະໜອງ |
| `employeeId` | `String?` | FK → `Employee.id` | ລະຫັດພະນັກງານຜູ້ສັ່ງຊື້ |
| `status` | `POStatus` (`ORDERED` \| `RECEIVED` \| `CANCELLED`) | NOT NULL | ສະຖານະໃບສັ່ງຊື້ |
| `totalAmount` | `Decimal @db.Decimal(14, 2)` | NOT NULL | ຍອດເງິນສັ່ງຊື້ລວມ (ກີບ) |
| `note` | `String?` | NULLABLE | ໝາຍເຫດ |
| `createdAt` | `DateTime @default(now())` | NOT NULL | ວັນເວລາທີ່ບັນທຶກ |
| `updatedAt` | `DateTime @updatedAt` | NOT NULL | ວັນເວລາທີ່ແກ້ໄຂລ່າສຸດ |

#### 10) `PurchaseOrderItem` (`purchase_order_items` — ລາຍລະອຽດການສັ່ງຊື້ສິນຄ້າ)
| ຟິວ | ປະເພດ Prisma | ຄີ / ຂໍ້ກຳນົດ | ຄວາມໝາຍພາສາລາວ |
| :--- | :--- | :--- | :--- |
| `id` | `String @id @default(cuid())` | PK | ລະຫັດອ້າງອີງພາຍໃນ |
| `purchaseOrderId` | `String` | FK → `PurchaseOrder.id` | ລະຫັດໃບສັ່ງຊື້ |
| `productId` | `String` | FK → `Product.id` | ລະຫັດສິນຄ້າ |
| `quantity` | `Int` | NOT NULL | ຈຳນວນທີ່ສັ່ງຊື້ |
| `unitCost` | `Decimal @db.Decimal(14, 2)` | NOT NULL | ລາຄາທຶນຕໍ່ໜ່ວຍ |
| `subtotal` | `Decimal @db.Decimal(14, 2)` | NOT NULL | ລາຄາລວມຍ່ອຍ |

#### 11) `StockImport` (`stock_imports` — ຂໍ້ມູນການນຳເຂົ້າສິນຄ້າ)
| ຟິວ | ປະເພດ Prisma | ຄີ / ຂໍ້ກຳນົດ | ຄວາມໝາຍພາສາລາວ |
| :--- | :--- | :--- | :--- |
| `id` | `String @id @default(cuid())` | PK | ລະຫັດອ້າງອີງພາຍໃນ |
| `importNo` | `String @unique` | UK | ເລກທີໃບນຳເຂົ້າ (ເຊັ່ນ `IMP-202606-0001`) |
| `importDate` | `DateTime @default(now())` | NOT NULL | ວັນທີນຳເຂົ້າສິນຄ້າ |
| `purchaseOrderId` | `String?` | FK → `PurchaseOrder.id` | ລະຫັດໃບສັ່ງຊື້ທີ່ອ້າງອີງ (ຖ້າມີ) |
| `supplierId` | `String` | FK → `Supplier.id` | ລະຫັດຜູ້ສະໜອງ |
| `employeeId` | `String?` | FK → `Employee.id` | ລະຫັດພະນັກງານຜູ້ຮັບສິນຄ້າ |
| `totalAmount` | `Decimal @db.Decimal(14, 2)` | NOT NULL | ຍອດເງິນນຳເຂົ້າລວມ (ກີບ) |
| `note` | `String?` | NULLABLE | ໝາຍເຫດ |
| `createdAt` | `DateTime @default(now())` | NOT NULL | ວັນເວລາທີ່ບັນທຶກ |

#### 12) `StockImportItem` (`stock_import_items` — ລາຍລະອຽດການນຳເຂົ້າສິນຄ້າ)
| ຟິວ | ປະເພດ Prisma | ຄີ / ຂໍ້ກຳນົດ | ຄວາມໝາຍພາສາລາວ |
| :--- | :--- | :--- | :--- |
| `id` | `String @id @default(cuid())` | PK | ລະຫັດອ້າງອີງພາຍໃນ |
| `stockImportId` | `String` | FK → `StockImport.id` | ລະຫັດໃບນຳເຂົ້າ |
| `productId` | `String` | FK → `Product.id` | ລະຫັດສິນຄ້າ |
| `quantity` | `Int` | NOT NULL | ຈຳນວນທີ່ນຳເຂົ້າຈິງ |
| `unitCost` | `Decimal @db.Decimal(14, 2)` | NOT NULL | ລາຄາຕົ້ນທຶນຕໍ່ໜ່ວຍ |
| `subtotal` | `Decimal @db.Decimal(14, 2)` | NOT NULL | ລາຄາລວມຍ່ອຍ |

---

## 5. ລາຍການໜ້າຈໍ (Screen List) ແລະ ລາຍການລາຍງານ (Report List) ສຳລັບບົດທີ 4

| ຫົວຂໍ້ບົດທີ 4 | ໄຟລ໌ພາບໜ້າຈໍ | Route | ລາຍລະອຽດໜ້າຈໍ |
| :---: | :--- | :--- | :--- |
| `4.1.1` | `fig-4-1-login.png` | `/login` | ໜ້າຟອມເຂົ້າສູ່ລະບົບ (Login) |
| `4.1.2` | `fig-4-2-dashboard.png` | `/` | ໜ້າຫຼັກ / Dashboard ສະຫຼຸບຍອດຂາຍ, ສະຕັອກ, ໜີ້ຄ້າງຊຳລະ |
| `4.1.3` | `fig-4-3-employees.png` | `/employees` | ໜ້າຈັດການຂໍ້ມູນພະນັກງານ (+ Modal ເພີ່ມ/ແກ້ໄຂ) |
| `4.1.4` | `fig-4-4-customers.png` | `/customers` | ໜ້າຈັດການຂໍ້ມູນລູກຄ້າ |
| `4.1.5` | `fig-4-5-categories.png` | `/categories` | ໜ້າຈັດການຂໍ້ມູນປະເພດສິນຄ້າ |
| `4.1.6` | `fig-4-6-products.png` | `/products` | ໜ້າຈັດການຂໍ້ມູນສິນຄ້າ |
| `4.1.7` | `fig-4-7-suppliers.png` | `/suppliers` | ໜ້າຈັດການຂໍ້ມູນຜູ້ສະໜອງ |
| `4.1.8` | `fig-4-8-sales.png` | `/sales` | ໜ້າການຂາຍສິນຄ້າ (ຂາຍສົ່ງ / ຂາຍຍ່ອຍ) |
| `4.1.9` | `fig-4-9-payments.png` | `/payments` | ໜ້າການຊຳລະເງິນ / ຕິດໜີ້ |
| `4.1.10` | `fig-4-10-purchase-orders.png` | `/purchase-orders` | ໜ້າການສັ່ງຊື້ສິນຄ້າ |
| `4.1.11` | `fig-4-11-stock-imports.png` | `/stock-imports` | ໜ້າການນຳເຂົ້າສິນຄ້າ |
| `4.1.12` | `fig-4-12-report-products.png` | `/reports/products` | ລາຍງານຂໍ້ມູນສິນຄ້າ (Print Preview) |
| `4.1.13` | `fig-4-13-report-employees.png` | `/reports/employees` | ລາຍງານຂໍ້ມູນພະນັກງານ (Print Preview) |
| `4.1.14` | `fig-4-14-report-sales.png` | `/reports/sales` | ລາຍງານຂໍ້ມູນການຂາຍ (Print Preview) |
| `4.1.15` | `fig-4-15-report-payments.png` | `/reports/payments` | ລາຍງານຂໍ້ມູນຊຳລະ/ຕິດໜີ້ (Print Preview) |
| `4.1.16` | `fig-4-16-report-purchase-orders.png` | `/reports/purchase-orders` | ລາຍງານຂໍ້ມູນການສັ່ງຊື້ (Print Preview) |
| `4.1.17` | `fig-4-17-report-income.png` | `/reports/income` | ລາຍງານຂໍ້ມູນລາຍຮັບ (Print Preview) |
| `4.1.18` | `fig-4-18-report-expenses.png` | `/reports/expenses` | ລາຍງານຂໍ້ມູນລາຍຈ່າຍ (Print Preview) |
| `4.1.19` | `fig-4-19-receipt.png` | `/reports/receipts/[id]` | ໃບບິນຂາຍ / ໃບບິນຊຳລະໜີ້ (Printable Bill) |
