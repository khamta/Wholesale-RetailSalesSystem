# ບົດທີ 3 ການພັດທະນາລະບົບ

## 3.1 ການວິເຄາະລະບົບ

### 3.1.1 ລະບົບການເຮັດວຽກປັດຈຸບັນ
ໃນປັດຈຸບັນ ຮ້ານຂາຍເຄື່ອງສົ່ງ-ຍ່ອຍ ສຸກສະໄໝ ດຳເນີນການຂາຍ, ຈົດບັນທຶກລູກຄ້າຕິດໜີ້, ກວດສອບສິນຄ້າຄົງເຫຼືອ ແລະ ສະຫຼຸບລາຍຮັບ-ລາຍຈ່າຍ ໂດຍໃຊ້ປຶ້ມບັນທຶກ ແລະ ເຄື່ອງຄິດເລກ ດັ່ງສະແດງໃນ **ຮູບທີ 3.1** (`docs/thesis/assets/fig-3-1-old-system.mmd`).

### 3.1.2 ບັນຫາ, ສາເຫດ ແລະ ແນວທາງແກ້ໄຂ
**ຕາຕະລາງທີ 3.1**: ສະຫຼຸບບັນຫາ, ສາເຫດ ແລະ ວິທີແກ້ໄຂ

| ລ/ດ | ບັນຫາ | ສາເຫດ | ວິທີແກ້ໄຂດ້ວຍລະບົບໃໝ່ |
| :---: | :--- | :--- | :--- |
| 1 | ການບັນທຶກຂໍ້ມູນສິນຄ້າ ແລະ ການຂາຍຊັກຊ້າ, ຂໍ້ມູນອາດສູນຫາຍ | ບັນທຶກດ້ວຍເຈ້ຍ ແລະ ເກັບຮັກສາໃນປຶ້ມບັນຊີ | ເກັບຂໍ້ມູນທັງໝົດລົງຖານຂໍ້ມູນ PostgreSQL ທີ່ປອດໄພ ແລະ ຄົ້ນຫາໄດ້ທັນທີ |
| 2 | ການຄິດໄລ່ໃບບິນ ແລະ ສະຫຼຸບລາຍຮັບ-ລາຍຈ່າຍມັກຜິດພາດ | ຄິດໄລ່ດ້ວຍມື ແລະ ເຄື່ອງຄິດເລກ | ລະບົບຄິດໄລ່ຍອດລວມ, ຍອດຊຳລະ, ຍອດໜີ້ ແລະ ສະຫຼຸບລາຍງານອັດຕະໂນມັດ |
| 3 | ບໍ່ສາມາດກວດສອບສິນຄ້າຄົງເຫຼືອໄດ້ທັນທີ | ຕ້ອງນັບສິນຄ້າຕົວຈິງໃນສາງ | ຕັດສະຕັອກອັດຕະໂນມັດເມື່ອຂາຍ ແລະ ເພີ່ມສະຕັອກອັດຕະໂນມັດເມື່ອນຳເຂົ້າ ພ້ອມແຈ້ງເຕືອນສະຕັອກຕ່ຳ |
| 4 | ການຕິດຕາມລູກຄ້າຕິດໜີ້ ແລະ ການຊຳລະເງິນຫຍຸ້ງຍາກ | ບັນທຶກໜີ້ແຍກຫຼາຍປຶ້ມ ຍາກຕໍ່ການກວດສອບ | ມີໂມດູນ `payments` ສະແດງລາຍການບິນຄ້າງຊຳລະ, ຮອງຮັບຊຳລະບາງສ່ວນ/ຄົບຈຳນວນ ແລະ ພິມໃບຮັບເງິນ |

### 3.1.3 ຄວາມຕ້ອງການຂອງລະບົບໃໝ່ (ແຍກຕາມສິດຜູ້ໃຊ້)
- **ເຈົ້າຂອງຮ້ານ / ຜູ້ບໍລິຫານ (`ADMIN`)**: ຈັດການຂໍ້ມູນພື້ນຖານທັງໝົດ 5 ໂມດູນ, ສັ່ງຊື້ສິນຄ້າ, ນຳເຂົ້າສິນຄ້າ, ຂາຍສິນຄ້າ, ຮັບຊຳລະໜີ້, ເບິ່ງ & ພິມລາຍງານທັງໝົດ 8 ລາຍການ ແລະ ກວດສອບ Audit Logs.
- **ພະນັກງານ (`USER`)**: ຂາຍສິນຄ້າ (ສົ່ງ/ຍ່ອຍ), ອອກໃບບິນ, ຮັບຊຳລະເງິນ/ໜີ້, ກວດສອບສິນຄ້າຄົງເຫຼືອ & ລູກຄ້າ, ເບິ່ງລາຍງານການຂາຍ ແລະ ການຊຳລະເງິນ.

---

## 3.2 ການອອກແບບລະບົບ

### 3.2.1 ພາບລວມການເຮັດວຽກຂອງລະບົບໃໝ່
ສະແດງໃນ **ຮູບທີ 3.2** (`docs/thesis/assets/fig-3-2-new-system.mmd`).

### 3.2.2 ຂອບເຂດລະບົບ (Boundaries, Data Stores, Reports)
- **List of Boundaries**: `1.0 Master Data`, `2.0 Core Operations`, `3.0 Reports & Printable Bills`
- **List of Data Stores**: `D1 employees`, `D2 customers`, `D3 categories`, `D4 products`, `D5 suppliers`, `D6 sales & sale_items`, `D7 payments`, `D8 purchase_orders & purchase_order_items`, `D9 stock_imports & stock_import_items`
- **List of Reports (8 ລາຍການ)**: (1) ລາຍງານຂໍ້ມູນສິນຄ້າ, (2) ລາຍງານຂໍ້ມູນພະນັກງານ, (3) ລາຍງານຂໍ້ມູນການຂາຍ, (4) ລາຍງານຂໍ້ມູນຊຳລະ/ຕິດໜີ້, (5) ລາຍງານຂໍ້ມູນການສັ່ງຊື້, (6) ລາຍງານຂໍ້ມູນລາຍຮັບ, (7) ລາຍງານຂໍ້ມູນລາຍຈ່າຍ, (8) ໃບບິນຊຳລະ/ຕິດໜີ້.

### 3.2.3 ຊັບພະຍາກອນ Hardware ແລະ Software
- **Hardware**: ຄອມພິວເຕີ CPU Core i5 ຂຶ້ນໄປ, RAM 8GB+, SSD 256GB+, ເຄື່ອງພິມ A4/80mm.
- **Software**: Next.js 15, React 19, TypeScript 5, Prisma ORM 6, PostgreSQL 16, Auth.js v5, Tailwind CSS v4, Bun 1.3.

### 3.2.4 Context Diagram
ສະແດງໃນ **ຮູບທີ 3.3** (`docs/thesis/assets/fig-3-3-context-diagram.mmd`).

### 3.2.5 Process Hierarchy Chart (PHC)
ສະແດງໃນ **ຮູບທີ 3.4** (`docs/thesis/assets/fig-3-4-phc.mmd`).

### 3.2.6 Data Flow Diagram (DFD Level 0 & Level 1)
- **ຮູບທີ 3.5**: DFD Level 0 (`docs/thesis/assets/fig-3-5-dfd-level0.mmd`)
- **ຮູບທີ 3.6**: DFD Level 1 ຂອງ Process 1.0 (`docs/thesis/assets/fig-3-6-dfd-l1-p1.mmd`)
- **ຮູບທີ 3.7**: DFD Level 1 ຂອງ Process 2.0 (`docs/thesis/assets/fig-3-7-dfd-l1-p2.mmd`)
- **ຮູບທີ 3.8**: DFD Level 1 ຂອງ Process 3.0 (`docs/thesis/assets/fig-3-8-dfd-l1-p3.mmd`)

### 3.2.7 Entity-Relationship Diagram (E-R Diagram)
ສະແດງໃນ **ຮູບທີ 3.9** (`docs/thesis/assets/fig-3-9-er-diagram.mmd`).

### 3.2.8 Table Mapping Diagram
ສະແດງໃນ **ຮູບທີ 3.10** (`docs/thesis/assets/fig-3-10-table-mapping.mmd`).

### 3.2.9 ວັດຈະນານຸກົມຂໍ້ມູນ (Data Dictionary)

> ສະກັດກົງຈາກ `prisma/schema.prisma` ຄົບທັງ 12 ຕາຕະລາງທຸລະກິດ:

#### ຕາຕະລາງທີ 3.2: `employees` (ຂໍ້ມູນພະນັກງານ)
| ຊື່ແອດທິບິວ | ປະເພດ | ຂະໜາດ | ຄວາມໝາຍ | ຄ່າວ່າງ | ຄີ | ອ້າງອີງ |
| :--- | :--- | :---: | :--- | :---: | :---: | :--- |
| `id` | String (cuid) | 30 | ລະຫັດອ້າງອີງພາຍໃນ | NOT NULL | PK | - |
| `code` | String | 50 | ລະຫັດພະນັກງານ | NOT NULL | UK | - |
| `name` | String | 255 | ຊື່-ນາມສະກຸນພະນັກງານ | NOT NULL | - | - |
| `position` | String | 100 | ຕຳແໜ່ງງານ | NOT NULL | - | - |
| `phone` | String | 50 | ເບີໂທລະສັບ | NOT NULL | - | - |
| `address` | String | 500 | ທີ່ຢູ່ປັດຈຸບັນ | NULL | - | - |
| `userId` | String | 30 | ບັນຊີເຂົ້າລະບົບ | NULL | FK, UK | `users.id` |

#### ຕາຕະລາງທີ 3.3: `customers` (ຂໍ້ມູນລູກຄ້າ)
| ຊື່ແອດທິບິວ | ປະເພດ | ຂະໜາດ | ຄວາມໝາຍ | ຄ່າວ່າງ | ຄີ | ອ້າງອີງ |
| :--- | :--- | :---: | :--- | :---: | :---: | :--- |
| `id` | String (cuid) | 30 | ລະຫັດອ້າງອີງພາຍໃນ | NOT NULL | PK | - |
| `code` | String | 50 | ລະຫັດລູກຄ້າ | NOT NULL | UK | - |
| `name` | String | 255 | ຊື່ລູກຄ້າ / ຊື່ຮ້ານ | NOT NULL | - | - |
| `phone` | String | 50 | ເບີໂທລະສັບ | NOT NULL | - | - |
| `address` | String | 500 | ທີ່ຢູ່ລູກຄ້າ | NULL | - | - |

#### ຕາຕະລາງທີ 3.4: `categories` (ຂໍ້ມູນປະເພດສິນຄ້າ)
| ຊື່ແອດທິບິວ | ປະເພດ | ຂະໜາດ | ຄວາມໝາຍ | ຄ່າວ່າງ | ຄີ | ອ້າງອີງ |
| :--- | :--- | :---: | :--- | :---: | :---: | :--- |
| `id` | String (cuid) | 30 | ລະຫັດອ້າງອີງພາຍໃນ | NOT NULL | PK | - |
| `code` | String | 50 | ລະຫັດປະເພດສິນຄ້າ | NOT NULL | UK | - |
| `name` | String | 255 | ຊື່ປະເພດສິນຄ້າ | NOT NULL | UK | - |

#### ຕາຕະລາງທີ 3.5: `products` (ຂໍ້ມູນສິນຄ້າ)
| ຊື່ແອດທິບິວ | ປະເພດ | ຂະໜາດ | ຄວາມໝາຍ | ຄ່າວ່າງ | ຄີ | ອ້າງອີງ |
| :--- | :--- | :---: | :--- | :---: | :---: | :--- |
| `id` | String (cuid) | 30 | ລະຫັດອ້າງອີງພາຍໃນ | NOT NULL | PK | - |
| `code` | String | 50 | ລະຫັດສິນຄ້າ | NOT NULL | UK | - |
| `barcode` | String | 100 | ລະຫັດບາໂຄ້ດ | NULL | UK | - |
| `name` | String | 255 | ຊື່ສິນຄ້າ | NOT NULL | - | - |
| `categoryId` | String | 30 | ລະຫັດປະເພດສິນຄ້າ | NOT NULL | FK | `categories.id` |
| `costPrice` | Decimal | 14,2 | ລາຄາຕົ້ນທຶນ (ກີບ) | NOT NULL | - | - |
| `wholesalePrice` | Decimal | 14,2 | ລາຄາຂາຍສົ່ງ (ກີບ) | NOT NULL | - | - |
| `retailPrice` | Decimal | 14,2 | ລາຄາຂາຍຍ່ອຍ (ກີບ) | NOT NULL | - | - |
| `stock` | Int | 11 | ຈຳນວນສິນຄ້າຄົງເຫຼືອ | NOT NULL | - | - |
| `unit` | String | 50 | ຫົວໜ່ວຍນັບ | NOT NULL | - | - |
| `description` | String | 500 | ລາຍລະອຽດເພີ່ມເຕີມ | NULL | - | - |

#### ຕາຕະລາງທີ 3.6: `suppliers` (ຂໍ້ມູນຜູ້ສະໜອງ)
| ຊື່ແອດທິບິວ | ປະເພດ | ຂະໜາດ | ຄວາມໝາຍ | ຄ່າວ່າງ | ຄີ | ອ້າງອີງ |
| :--- | :--- | :---: | :--- | :---: | :---: | :--- |
| `id` | String (cuid) | 30 | ລະຫັດອ້າງອີງພາຍໃນ | NOT NULL | PK | - |
| `code` | String | 50 | ລະຫັດຜູ້ສະໜອງ | NOT NULL | UK | - |
| `name` | String | 255 | ຊື່ຜູ້ສະໜອງ / ບໍລິສັດ | NOT NULL | - | - |
| `phone` | String | 50 | ເບີໂທລະສັບ | NOT NULL | - | - |
| `address` | String | 500 | ທີ່ຢູ່ຜູ້ສະໜອງ | NULL | - | - |

#### ຕາຕະລາງທີ 3.7: `sales` (ຂໍ້ມູນການຂາຍສິນຄ້າ)
| ຊື່ແອດທິບິວ | ປະເພດ | ຂະໜາດ | ຄວາມໝາຍ | ຄ່າວ່າງ | ຄີ | ອ້າງອີງ |
| :--- | :--- | :---: | :--- | :---: | :---: | :--- |
| `id` | String (cuid) | 30 | ລະຫັດອ້າງອີງພາຍໃນ | NOT NULL | PK | - |
| `invoiceNo` | String | 50 | ເລກທີໃບບິນຂາຍ | NOT NULL | UK | - |
| `saleDate` | DateTime | - | ວັນເວລາທີ່ຂາຍ | NOT NULL | - | - |
| `saleType` | Enum (`SaleType`) | 20 | ປະເພດຂາຍ (`RETAIL`/`WHOLESALE`) | NOT NULL | - | - |
| `paymentStatus` | Enum (`PaymentStatus`) | 20 | ສະຖານະ (`PAID`/`PARTIAL`/`CREDIT`) | NOT NULL | - | - |
| `customerId` | String | 30 | ລະຫັດລູກຄ້າ | NULL | FK | `customers.id` |
| `employeeId` | String | 30 | ລະຫັດພະນັກງານຜູ້ຂາຍ | NULL | FK | `employees.id` |
| `totalAmount` | Decimal | 14,2 | ຍອດເງິນລວມທັງໝົດ | NOT NULL | - | - |
| `paidAmount` | Decimal | 14,2 | ຍອດເງິນທີ່ຊຳລະແລ້ວ | NOT NULL | - | - |
| `debtAmount` | Decimal | 14,2 | ຍອດເງິນຄ້າງຊຳລະ | NOT NULL | - | - |
| `note` | String | 500 | ໝາຍເຫດ | NULL | - | - |

#### ຕາຕະລາງທີ 3.8: `sale_items` (ລາຍລະອຽດການຂາຍສິນຄ້າ)
| ຊື່ແອດທິບິວ | ປະເພດ | ຂະໜາດ | ຄວາມໝາຍ | ຄ່າວ່າງ | ຄີ | ອ້າງອີງ |
| :--- | :--- | :---: | :--- | :---: | :---: | :--- |
| `id` | String (cuid) | 30 | ລະຫັດອ້າງອີງພາຍໃນ | NOT NULL | PK | - |
| `saleId` | String | 30 | ລະຫັດໃບບິນຂາຍ | NOT NULL | FK | `sales.id` |
| `productId` | String | 30 | ລະຫັດສິນຄ້າ | NOT NULL | FK | `products.id` |
| `quantity` | Int | 11 | ຈຳນວນທີ່ຂາຍ | NOT NULL | - | - |
| `unitPrice` | Decimal | 14,2 | ລາຄາຂາຍຕໍ່ໜ່ວຍ | NOT NULL | - | - |
| `subtotal` | Decimal | 14,2 | ລາຄາລວມຍ່ອຍ | NOT NULL | - | - |

#### ຕາຕະລາງທີ 3.9: `payments` (ຂໍ້ມູນການຊຳລະເງິນ / ຊຳລະໜີ້)
| ຊື່ແອດທິບິວ | ປະເພດ | ຂະໜາດ | ຄວາມໝາຍ | ຄ່າວ່າງ | ຄີ | ອ້າງອີງ |
| :--- | :--- | :---: | :--- | :---: | :---: | :--- |
| `id` | String (cuid) | 30 | ລະຫັດອ້າງອີງພາຍໃນ | NOT NULL | PK | - |
| `receiptNo` | String | 50 | ເລກທີໃບຮັບເງິນ | NOT NULL | UK | - |
| `paymentDate` | DateTime | - | ວັນເວລາທີ່ຊຳລະ | NOT NULL | - | - |
| `saleId` | String | 30 | ລະຫັດໃບບິນຂາຍ | NOT NULL | FK | `sales.id` |
| `customerId` | String | 30 | ລະຫັດລູກຄ້າ | NULL | FK | `customers.id` |
| `employeeId` | String | 30 | ລະຫັດພະນັກງານຜູ້ຮັບ | NULL | FK | `employees.id` |
| `amount` | Decimal | 14,2 | ຈຳນວນເງິນທີ່ຊຳລະ | NOT NULL | - | - |
| `method` | Enum (`PaymentMethod`) | 20 | ຊ່ອງທາງ (`CASH`/`TRANSFER`) | NOT NULL | - | - |
| `note` | String | 500 | ໝາຍເຫດ | NULL | - | - |

#### ຕາຕະລາງທີ 3.10: `purchase_orders` (ຂໍ້ມູນການສັ່ງຊື້ສິນຄ້າ)
| ຊື່ແອດທິບິວ | ປະເພດ | ຂະໜາດ | ຄວາມໝາຍ | ຄ່າວ່າງ | ຄີ | ອ້າງອີງ |
| :--- | :--- | :---: | :--- | :---: | :---: | :--- |
| `id` | String (cuid) | 30 | ລະຫັດອ້າງອີງພາຍໃນ | NOT NULL | PK | - |
| `poNo` | String | 50 | ເລກທີໃບສັ່ງຊື້ | NOT NULL | UK | - |
| `orderDate` | DateTime | - | ວັນທີສັ່ງຊື້ | NOT NULL | - | - |
| `supplierId` | String | 30 | ລະຫັດຜູ້ສະໜອງ | NOT NULL | FK | `suppliers.id` |
| `employeeId` | String | 30 | ລະຫັດພະນັກງານຜູ້ສັ່ງ | NULL | FK | `employees.id` |
| `status` | Enum (`POStatus`) | 20 | ສະຖານະ (`ORDERED`/`RECEIVED`/`CANCELLED`) | NOT NULL | - | - |
| `totalAmount` | Decimal | 14,2 | ຍອດເງິນສັ່ງຊື້ລວມ | NOT NULL | - | - |
| `note` | String | 500 | ໝາຍເຫດ | NULL | - | - |

#### ຕາຕະລາງທີ 3.11: `purchase_order_items` (ລາຍລະອຽດການສັ່ງຊື້)
| ຊື່ແອດທິບິວ | ປະເພດ | ຂະໜາດ | ຄວາມໝາຍ | ຄ່າວ່າງ | ຄີ | ອ້າງອີງ |
| :--- | :--- | :---: | :--- | :---: | :---: | :--- |
| `id` | String (cuid) | 30 | ລະຫັດອ້າງອີງພາຍໃນ | NOT NULL | PK | - |
| `purchaseOrderId` | String | 30 | ລະຫັດໃບສັ່ງຊື້ | NOT NULL | FK | `purchase_orders.id` |
| `productId` | String | 30 | ລະຫັດສິນຄ້າ | NOT NULL | FK | `products.id` |
| `quantity` | Int | 11 | ຈຳນວນທີ່ສັ່ງຊື້ | NOT NULL | - | - |
| `unitCost` | Decimal | 14,2 | ລາຄາທຶນຕໍ່ໜ່ວຍ | NOT NULL | - | - |
| `subtotal` | Decimal | 14,2 | ລາຄາລວມຍ່ອຍ | NOT NULL | - | - |

#### ຕາຕະລາງທີ 3.12: `stock_imports` (ຂໍ້ມູນການນຳເຂົ້າສິນຄ້າ)
| ຊື່ແອດທິບິວ | ປະເພດ | ຂະໜາດ | ຄວາມໝາຍ | ຄ່າວ່າງ | ຄີ | ອ້າງອີງ |
| :--- | :--- | :---: | :--- | :---: | :---: | :--- |
| `id` | String (cuid) | 30 | ລະຫັດອ້າງອີງພາຍໃນ | NOT NULL | PK | - |
| `importNo` | String | 50 | ເລກທີໃບນຳເຂົ້າ | NOT NULL | UK | - |
| `importDate` | DateTime | - | ວັນທີນຳເຂົ້າສິນຄ້າ | NOT NULL | - | - |
| `purchaseOrderId` | String | 30 | ອ້າງອີງໃບສັ່ງຊື້ | NULL | FK | `purchase_orders.id` |
| `supplierId` | String | 30 | ລະຫັດຜູ້ສະໜອງ | NOT NULL | FK | `suppliers.id` |
| `employeeId` | String | 30 | ລະຫັດພະນັກງານຜູ້ຮັບ | NULL | FK | `employees.id` |
| `totalAmount` | Decimal | 14,2 | ຍອດເງິນນຳເຂົ້າລວມ | NOT NULL | - | - |
| `note` | String | 500 | ໝາຍເຫດ | NULL | - | - |

#### ຕາຕະລາງທີ 3.13: `stock_import_items` (ລາຍລະອຽດການນຳເຂົ້າສິນຄ້າ)
| ຊື່ແອດທິບິວ | ປະເພດ | ຂະໜາດ | ຄວາມໝາຍ | ຄ່າວ່າງ | ຄີ | ອ້າງອີງ |
| :--- | :--- | :---: | :--- | :---: | :---: | :--- |
| `id` | String (cuid) | 30 | ລະຫັດອ້າງອີງພາຍໃນ | NOT NULL | PK | - |
| `stockImportId` | String | 30 | ລະຫັດໃບນຳເຂົ້າ | NOT NULL | FK | `stock_imports.id` |
| `productId` | String | 30 | ລະຫັດສິນຄ້າ | NOT NULL | FK | `products.id` |
| `quantity` | Int | 11 | ຈຳນວນທີ່ນຳເຂົ້າຈິງ | NOT NULL | - | - |
| `unitCost` | Decimal | 14,2 | ລາຄາຕົ້ນທຶນຕໍ່ໜ່ວຍ | NOT NULL | - | - |
| `subtotal` | Decimal | 14,2 | ລາຄາລວມຍ່ອຍ | NOT NULL | - | - |
