import type { DocBlock } from "../types";

export function buildChapter2(): DocBlock[] {
  return [
    { type: "chapter", no: "ບົດທີ 2", title: "ທິດສະດີພື້ນຖານທີ່ກ່ຽວຂ້ອງ" },

    { type: "h2", text: "2.1 ຄວາມຮູ້ກ່ຽວກັບການວິເຄາະລະບົບ" },

    { type: "h3", text: "2.1.1 ລະບົບແມ່ນຫຍັງ?" },
    {
      type: "para",
      indent: true,
      text: "ລະບົບ (System) ແມ່ນກຸ່ມຂອງອົງປະກອບທີ່ມີຄວາມສຳພັນກັນ, ເຮັດວຽກຮ່ວມກັນເພື່ອຈຸດປະສົງອັນດຽວກັນພາຍໃຕ້ສະພາບແວດລ້ອມສະເພາະຢ່າງ ເຊັ່ນ: ລະບົບການຮຽນການສອນມີຈຸດປະສົງໃຫ້ນັກສຶກສາມີຄວາມຮູ້ໃນວິຊາທີ່ສອນ. ລະບົບປະກອບມີ ບຸກຄະລາກອນ, ເຄື່ອງມື, ວັດສະດຸ, ວິທີການ ແລະ ການຈັດການ. ລະບົບໜຶ່ງຈະປະກອບດ້ວຍລະບົບຍ່ອຍ (Subsystem) ໂດຍແຕ່ລະສ່ວນມີໜ້າທີ່ສະເພາະ ແລະ ເຮັດວຽກປະສານກັນເພື່ອບັນລຸເປົ້າໝາຍລວມ.",
    },
    { type: "para", text: "1) ສິ່ງທີ່ຄວນຮູ້ເມື່ອອອກແບບລະບົບ:", bold: true },
    { type: "bullet", text: "(What) ລະບົບມີວັດຖຸປະສົງແນວໃດ, ມີແຜນງານຂັ້ນຕອນແນວໃດ ເພື່ອນຳໄປສູ່ຄວາມສຳເລັດ." },
    { type: "bullet", text: "(How) ມີວິທີການແນວໃດ, ຕ້ອງໃຊ້ເຄື່ອງມື ແລະ ເຕັກໂນໂລຊີໃດເພື່ອໃຫ້ວຽກງານສຳເລັດວ່ອງໄວ." },
    { type: "bullet", text: "(When) ການເລີ່ມດຳເນີນງານ ແລະ ຜົນສຳເລັດຂອງງານຈະສຳເລັດເມື່ອໃດ ມີການຈັດຕາຕະລາງການເຮັດວຽກຢ່າງມີລະບົບ." },
    { type: "bullet", text: "(Who) ບຸກຄົນໃດຮັບຜິດຊອບ ໝາຍເຖິງການກຳນົດໜ້າທີ່ ແລະ ສິດການເຂົ້າເຖິງຂອງແຕ່ລະຕຳແໜ່ງໃນລະບົບ." },

    { type: "h3", text: "2.1.2 ຂໍ້ມູນທີ່ຜ່ານການປ່ຽນແປງໃຫ້ເປັນຂໍ້ມູນຂ່າວສານ" },
    {
      type: "para",
      indent: true,
      text: "ລະບົບຂໍ້ມູນຂ່າວສານໝາຍເຖິງການລວບລວມອົງປະກອບຕ່າງໆ ຄື: ຂໍ້ມູນດິບ, ການປະມວນຜົນ ແລະ ການເຊື່ອມໂຍງເຄືອຂ່າຍ ເພື່ອນຳເຂົ້າ (Input) ສູ່ລະບົບແລ້ວນຳມາຜ່ານຂະບວນການບາງຢ່າງ (Process) ທີ່ອາດໃຊ້ຄອມພິວເຕີຊ່ວຍເພື່ອຮຽບຮຽງ, ປ່ຽນແປງ, ຄິດໄລ່ ແລະ ຈັດເກັບ ເພື່ອໃຫ້ໄດ້ຜົນຮັບ (Output) ທີ່ສາມາດໃຊ້ສະໜັບສະໜູນການຕັດສິນໃຈທາງທຸລະກິດໄດ້.",
    },
    { type: "figure", file: "fig-2-1-info-system.png", caption: "ຮູບທີ 2.1 ສະແດງລະບົບຂໍ້ມູນຂ່າວສານ", maxW: 460, maxH: 140 },

    { type: "h3", text: "2.1.3 ຂໍ້ມູນຂ່າວສານ (Information)" },
    {
      type: "para",
      indent: true,
      text: "ເຕັກໂນໂລຊີຂໍ້ມູນຂ່າວສານ ຄືການປະສົມປະສານການໃຊ້ງານລະຫວ່າງເຕັກໂນໂລຊີທາງຄອມພິວເຕີ (ຮາດແວ ແລະ ຊອບແວ) ກັບເຕັກໂນໂລຊີທາງການສື່ສານ (ຂໍ້ມູນ, ຮູບພາບ, ສຽງ ແລະ ເຄືອຂ່າຍ) ເພື່ອຊ່ວຍໃຫ້ການຕິດຕໍ່ສື່ສານ ແລະ ການສົ່ງຂໍ້ມູນມີຄວາມສະດວກ, ຖືກຕ້ອງ ແລະ ວ່ອງໄວຂຶ້ນ.",
    },

    { type: "h3", text: "2.1.4 ນັກວິເຄາະລະບົບ (System Analyst: SA)" },
    {
      type: "para",
      indent: true,
      text: "ນັກວິເຄາະລະບົບເປັນຄົນກາງໃນການຕິດຕໍ່ລະຫວ່າງລະບົບຂໍ້ມູນຂ່າວສານກັບກຸ່ມຜູ້ທີ່ກ່ຽວຂ້ອງ ເຊິ່ງໄດ້ແກ່ ເຈົ້າຂອງລະບົບ (System Owner), ຜູ້ໃຊ້ລະບົບ (System User) ແລະ ຜູ້ສ້າງລະບົບ (System Builders) ເພື່ອພັດທະນາລະບົບຂໍ້ມູນຂ່າວສານຂອງອົງກອນຂຶ້ນມາ. ໜ້າທີ່ຂອງນັກວິເຄາະລະບົບແບ່ງອອກເປັນ 2 ສ່ວນ ຄື: ວິເຄາະລະບົບ ແລະ ອອກແບບລະບົບ.",
    },

    { type: "h3", text: "2.1.5 ໜ້າທີ່ຫຼັກຂອງນັກວິເຄາະລະບົບ" },
    { type: "numbered", prefix: "1)", text: "ວິເຄາະລະບົບ (System Analysis): ເປັນການສຶກສາ, ວິເຄາະ ແລະ ໄຈ້ແຍກບັນຫາທີ່ເກີດຂຶ້ນໃນລະບົບ ພ້ອມທັງສະເໜີແນວທາງແກ້ໄຂຕາມຄວາມຕ້ອງການຂອງຜູ້ໃຊ້ງານ ແລະ ຄວາມເໝາະສົມຕໍ່ສະຖານະການເງິນຂອງອົງກອນ." },
    { type: "numbered", prefix: "2)", text: "ອອກແບບລະບົບ (System Design): ເປັນການອອກແບບ ແລະ ກຳນົດຄຸນສົມບັດທາງເຕັກນິກໂດຍນຳເອົາລະບົບຄອມພິວເຕີມາປະຍຸກໃຊ້ ເພື່ອແກ້ໄຂບັນຫາທີ່ໄດ້ເຮັດການວິເຄາະມາແລ້ວນັ້ນ." },

    { type: "h3", text: "2.1.6 ຄຸນສົມບັດຂອງນັກວິເຄາະລະບົບທີ່ດີ" },
    { type: "numbered", prefix: "1)", text: "ມີຄວາມສາມາດຊຳນານທາງດ້ານຄອມພິວເຕີ ເຊັ່ນ: ຮາດແວ, ຊອບແວ ແລະ ເຕັກໂນໂລຊີຂໍ້ມູນຂ່າວສານເປັນຕົ້ນ." },
    { type: "numbered", prefix: "2)", text: "ມີຄວາມຮູ້ທາງດ້ານລະບົບທຸລະກິດ, ລະບົບການເງິນ ແລະ ລະບົບການຕະຫຼາດເປັນຢ່າງດີ." },
    { type: "numbered", prefix: "3)", text: "ມີຄວາມເຂົ້າໃຈໃນຄວາມຕ້ອງການຂອງຜູ້ໃຊ້ລະບົບເປັນຢ່າງດີ." },
    { type: "numbered", prefix: "4)", text: "ຕ້ອງເປັນຄົນມັກສຳຫຼວດທີ່ສັງເກດໃນລາຍລະອຽດຕ່າງໆຂອງລະບົບລວມເຖິງອົງປະກອບທາງພາຍນອກຂອງລະບົບ ເພື່ອນຳມາເປັນຂໍ້ມູນປະກອບການພັດທະນາລະບົບ." },
    { type: "numbered", prefix: "5)", text: "ມີຈະລິຍະທຳຕໍ່ອົງປະກອບທີ່ພັດທະນາລະບົບ ບໍ່ນຳເອົາຂໍ້ມູນທີ່ເປັນຄວາມລັບຂອງອົງກອນໄປເຜີຍແຜ່." },
    { type: "numbered", prefix: "6)", text: "ຕ້ອງເຮັດວຽກເປັນທີມງານໄດ້ຢ່າງດີ." },
    { type: "numbered", prefix: "7)", text: "ມີມະນຸດສຳພັນທີ່ດີ." },
    { type: "numbered", prefix: "8)", text: "ສາມາດຮຽນຮູ້ສິ່ງໃໝ່ໆດ້ວຍຕົນເອງເປັນຢ່າງດີ." },
    { type: "numbered", prefix: "9)", text: "ມີຄວາມສາມາດສູງໃນການນຳສະເໜີຂໍ້ມູນໃຫ້ເຈົ້າຂອງຮ້ານ ແລະ ຜູ້ໃຊ້ລະບົບ." },
    { type: "numbered", prefix: "10)", text: "ມີຄວາມສາມາດໃນການຕິດຕໍ່ສື່ສານເປັນພາສາອັງກິດໄດ້ດີ." },
    { type: "numbered", prefix: "11)", text: "ສາມາດເຮັດວຽກໃນສະພາວະກົດດັນໄດ້." },
    { type: "numbered", prefix: "12)", text: "ມີທັກສະໃນການສຳພາດ ແລະ ປະສານງານກັບບຸກຄົນຫຼາຍກຸ່ມ ເພື່ອໃຫ້ໄດ້ຂໍ້ມູນຢ່າງລະອຽດ ແລະ ຖືກຕ້ອງ." },

    { type: "h3", text: "2.1.7 ຈຸດປະສົງຂອງເຄື່ອງມືກະແສການໄຫຼຂອງຂໍ້ມູນ" },
    {
      type: "para",
      indent: true,
      text: "ການພັດທະນາລະບົບຂໍ້ມູນຂ່າວສານ ເປັນການສ້າງລະບົບໃໝ່ ຫຼື ປັບປ່ຽນລະບົບງານເກົ່າທີ່ມີຢູ່ແລ້ວໃຫ້ສາມາດທຳງານໄດ້ຢ່າງມີປະສິດທິພາບ ເພື່ອແກ້ບັນຫາການດຳເນີນງານທາງທຸລະກິດໄດ້ຕາມຄວາມຕ້ອງການຂອງຜູ້ໃຊ້ງານ.",
    },
    { type: "para", text: "1) ວົງຈອນການພັດທະນາລະບົບ (SDLC 7 ໄລຍະ):", bold: true },
    {
      type: "para",
      indent: true,
      text: "ວົງຈອນການພັດທະນາລະບົບ ຄືຂະບວນການທາງຄວາມຄິດ (Logical Process) ໃນການພັດທະນາລະບົບຂໍ້ມູນຂ່າວສານ ແບ່ງອອກເປັນ 7 ໄລຍະ (Phase) ໄດ້ແກ່:",
    },
    { type: "numbered", prefix: "ກ.", text: "ໄລຍະການກຳນົດບັນຫາ (Problem Definition Phase)." },
    { type: "numbered", prefix: "ຂ.", text: "ໄລຍະການວິເຄາະ (Analysis Phase)." },
    { type: "numbered", prefix: "ຄ.", text: "ໄລຍະການອອກແບບ (Design Phase)." },
    { type: "numbered", prefix: "ງ.", text: "ໄລຍະການພັດທະນາ (Development Phase)." },
    { type: "numbered", prefix: "ຈ.", text: "ໄລຍະການທົດລອງ (Testing Phase)." },
    { type: "numbered", prefix: "ສ.", text: "ໄລຍະການຕິດຕັ້ງ (Implementation Phase)." },
    { type: "numbered", prefix: "ຊ.", text: "ໄລຍະການບຳລຸງຮັກສາ (Maintenance Phase)." },

    { type: "para", text: "2) ການກຳນົດບັນຫາ (Problem Definition) ແລະ ການວິເຄາະຄວາມຕ້ອງການ (Requirement Analysis):", bold: true },
    {
      type: "para",
      indent: true,
      text: "ເລີ່ມຈາກການກຳນົດຂອບເຂດບັນຫາ, ວິເຄາະສາເຫດຂອງບັນຫາ, ສຶກສາຄວາມເປັນໄປໄດ້ (Feasibility Study) ແລະ ລວບລວມຂໍ້ມູນດ້ວຍຫຼາຍວິທີ ເຊັ່ນ: ສຶກສາເອກະສານປະກອບລະບົບ, ການສຳພາດ, ແບບສອບຖາມ ແລະ ການສັງເກດການ ແລ້ວສະຫຼຸບອອກມາເປັນ Requirement Specification ເພື່ອກຳນົດຄຸນສົມບັດຂອງລະບົບໃໝ່.",
    },

    { type: "para", text: "3) Data Flow Diagram (DFD) ແລະ ວັດຖຸປະສົງ:", bold: true },
    {
      type: "para",
      indent: true,
      text: "Data Flow Diagram ຄືເຄື່ອງມືທີ່ໃຊ້ໃນການພັດທະນາລະບົບງານ ເຊິ່ງສະແດງເຖິງຄວາມສຳພັນລະຫວ່າງ Process ກັບຂໍ້ມູນທີ່ກ່ຽວຂ້ອງ ໂດຍຊ່ວຍໃຫ້ຮູ້ວ່າ: ຂໍ້ມູນມາຈາກໃສ, ຂໍ້ມູນໄປໃສ, ຂໍ້ມູນເກັບໄວ້ໃສ ແລະ ເກີດເຫດການໃດກັບຂໍ້ມູນລະຫວ່າງທາງ. DFD ແບ່ງອອກເປັນ Context Diagram (ລະດັບສູງສຸດ), DFD Level 0 (ສະແດງຂະບວນການຫຼັກທັງໝົດ) ແລະ DFD Level 1 (ແຕກ Process ຍ່ອຍຂອງແຕ່ລະກຸ່ມ).",
    },
    {
      type: "table",
      caption: "ຕາຕະລາງທີ 2.1 ສະແດງສັນຍາລັກຂອງ DFD",
      headers: ["ຊື່", "ສັນຍາລັກ", "ລາຍລະອຽດ"],
      colWidths: [25, 25, 50],
      rows: [
        ["Source / Destination (External Entity)", "ກ່ອງສີ່ຫຼ່ຽມ", "ບຸກຄົນ, ອົງກອນ ຫຼື ໜ່ວຍງານພາຍນອກທີ່ຕິດຕໍ່ກັບລະບົບ"],
        ["Process", "ວົງມົນ / ສີ່ຫຼ່ຽມມຸມມົນ", "ສັນຍາລັກຂອງການປະມວນຜົນຂໍ້ມູນ"],
        ["Data Store", "ສີ່ຫຼ່ຽມເປີດຂ້າງ", "ສັນຍາລັກການເກັບຂໍ້ມູນ (ແຟ້ມຂໍ້ມູນ / ຕາຕະລາງຖານຂໍ້ມູນ)"],
        ["Data Flow", "ເສັ້ນລູກສອນ", "ສັນຍາລັກເສັ້ນທາງການໄຫຼຂອງຂໍ້ມູນ"],
      ],
    },

    { type: "para", text: "4) ແບບຈຳລອງຄວາມສຳພັນລະຫວ່າງຂໍ້ມູນ (E-R Model):", bold: true },
    {
      type: "para",
      indent: true,
      text: "Entity-Relationship Model (E-R Model) ເປັນແບບຈຳລອງຂໍ້ມູນທີ່ພັດທະນາໂດຍ Peter Pin Chen ໃນປີ ຄ.ສ 1976 ໃຊ້ເພື່ອອອກແບບຖານຂໍ້ມູນໃນລະດັບແນວຄິດທີ່ເປັນອິດສະຫຼະຈາກ Software ໂດຍປະກອບດ້ວຍ Entity, Attribute ແລະ ຄວາມສຳພັນ (Relationship) 3 ແບບ ຄື:",
    },
    { type: "bullet", text: "One-to-One Relationship (1:1): ແຕ່ລະລາຍການຂອງ Entity X ສຳພັນກັບ Entity Y ພຽງໜຶ່ງລາຍການ ເຊັ່ນ: 1 ບັນຊີຜູ້ໃຊ້ (User) ຜູກກັບ 1 ພະນັກງານ (Employee)." },
    { type: "figure", file: "fig-2-2-er-1-1.png", caption: "ຮູບທີ 2.2 ສະແດງການພົວພັນ 1 ຕໍ່ 1", maxW: 440, maxH: 120 },
    { type: "bullet", text: "One-to-Many Relationship (1:M): ແຕ່ລະລາຍການຂອງ Entity X ສຳພັນກັບ Entity Y ໄດ້ຫຼາຍລາຍການ ເຊັ່ນ: 1 ປະເພດສິນຄ້າ (Category) ມີໄດ້ຫຼາຍສິນຄ້າ (Product)." },
    { type: "figure", file: "fig-2-3-er-1-m.png", caption: "ຮູບທີ 2.3 ສະແດງການພົວພັນ 1 ຕໍ່ M", maxW: 440, maxH: 120 },
    { type: "bullet", text: "Many-to-Many Relationship (M:M): ແຕ່ລະລາຍການຂອງ Entity X ສຳພັນກັບ Y ຫຼາຍລາຍການ ແລະ Y ກໍສຳພັນກັບ X ຫຼາຍລາຍການ ເຊັ່ນ: ໃບບິນຂາຍ (Sale) ກັບ ສິນຄ້າ (Product) ເຊິ່ງແປງເປັນ 1:M ຜ່ານຕາຕະລາງກາງ sale_items." },
    { type: "figure", file: "fig-2-4-er-m-m.png", caption: "ຮູບທີ 2.4 ສະແດງການພົວພັນ M ຕໍ່ M", maxW: 440, maxH: 120 },

    {
      type: "table",
      caption: "ຕາຕະລາງທີ 2.2 ສະແດງສັນຍາລັກທີ່ໃຊ້ໃນການຈຳລອງ ER",
      headers: ["ສັນຍາລັກ", "ຄວາມໝາຍ"],
      colWidths: [35, 65],
      rows: [
        ["Entity (ສີ່ຫຼ່ຽມ)", "ກຸ່ມຂໍ້ມູນຫຼັກ ເຊັ່ນ Employee, Customer, Product, Sale"],
        ["Weak Entity (ສີ່ຫຼ່ຽມຂອບຄູ່)", "Entity ທີ່ຕ້ອງອາໄສ Entity ຫຼັກຈຶ່ງຈະມີຄວາມໝາຍ"],
        ["Relationship (ເຂົ້າຫຼາມຕັດ)", "ຄວາມສຳພັນລະຫວ່າງ Entity"],
        ["Associative Entity (ແປງ M:N → 1:M)", "ຕາຕະລາງກາງ ເຊັ່ນ sale_items, purchase_order_items, stock_import_items"],
        ["Attribute (ວົງຣີ)", "ຄຸນລັກສະນະ ຫຼື ຟິວຂໍ້ມູນຂອງ Entity"],
        ["Primary Key (ຂີດກ້ອງ PK)", "Attribute ທີ່ເປັນຄີຫຼັກລະບຸເອກະລັກບໍ່ຊ້ຳກັນ"],
        ["Foreign Key (FK)", "Attribute ທີ່ອ້າງອີງໄປຫາ Primary Key ຂອງອີກຕາຕະລາງໜຶ່ງ"],
      ],
    },

    { type: "para", text: "5) ຂັ້ນຕອນໃນການອອກແບບຖານຂໍ້ມູນໂດຍໃຊ້ E-R Model:", bold: true },
    { type: "bullet", text: "ສຶກສາລັກສະນະໜ້າທີ່ຂອງລະບົບ ແລະ ຂໍ້ມູນທັງໝົດທີ່ກ່ຽວຂ້ອງ." },
    { type: "bullet", text: "ກຳນົດ Entity ທັງໝົດທີ່ຄວນມີໃນຖານຂໍ້ມູນ (ເຊັ່ນ: Employee, Customer, Category, Product, Supplier, Sale, Payment, PurchaseOrder, StockImport)." },
    { type: "bullet", text: "ກຳນົດປະເພດຄວາມສຳພັນລະຫວ່າງ Entity (1:1, 1:M, M:M)." },
    { type: "bullet", text: "ກຳນົດ Attribute, ປະເພດຂໍ້ມູນ, ຄີຫຼັກ (PK) ແລະ ຄີນອກ (FK) ຂອງແຕ່ລະ Entity ແລ້ວແຕ້ມ E-R Diagram ແລະ Table Mapping." },

    // =========================================================================
    // 2.2 PROGRAMMING LANGUAGES & FRAMEWORKS (ORIGIN, MEANING, FEATURES)
    // =========================================================================
    { type: "h2", text: "2.2 ຄວາມຮູ້ກ່ຽວກັບພາສາ ແລະ ເຟຣມເວີກທີ່ໃຊ້ໃນການພັດທະນາລະບົບ" },
    {
      type: "para",
      indent: true,
      text: "ເພື່ອໃຫ້ລະບົບຈັດການຖານຂໍ້ມູນຮ້ານຂາຍເຄື່ອງສົ່ງ-ຍ່ອຍ ສຸກສະໄໝ ມີຄວາມທັນສະໄໝ, ໃຊ້ງານໄດ້ຜ່ານເວັບບຣາວເຊີໂດຍບໍ່ຕ້ອງຕິດຕັ້ງໂປຣແກຣມລົງເຄື່ອງລູກຂ່າຍ, ປອດໄພ ແລະ ງ່າຍຕໍ່ການບຳລຸງຮັກສາ ຜູ້ສຶກສາຈຶ່ງເລືອກໃຊ້ພາສາ ແລະ ເຟຣມເວີກທີ່ເປັນມາດຕະຖານອຸດສາຫະກຳດັ່ງນີ້:",
    },

    { type: "h3", text: "2.2.1 ພາສາ TypeScript (ທີ່ມາ, ຄວາມໝາຍ ແລະ ຈຸດເດັ່ນ)" },
    {
      type: "para",
      indent: true,
      text: "TypeScript ແມ່ນພາສາໂປຣແກຣມແບບ Open-Source ທີ່ພັດທະນາໂດຍບໍລິສັດ Microsoft ແລະ ເປີດໂຕຄັ້ງທຳອິດໃນປີ ຄ.ສ 2012. TypeScript ເປັນພາສາທີ່ຕໍ່ຍອດມາຈາກ JavaScript (Superset of JavaScript) ໂດຍເພີ່ມລະບົບການກຳນົດຊະນິດຂໍ້ມູນແບບຄົງທີ່ (Static Type Checking) ເຂົ້າມາ ເຮັດໃຫ້ສາມາດກວດຈັບຂໍ້ຜິດພາດໄດ້ຕັ້ງແຕ່ຂັ້ນຕອນການຂຽນໂຄ້ດ ກ່ອນທີ່ຈະນຳໄປລັນຈິງ.",
    },
    { type: "bullet", text: "ປ້ອງກັນຂໍ້ຜິດພາດດ້ານຊະນິດຂໍ້ມູນ (Type Safety): ເຊັ່ນ ການຄິດໄລ່ລາຄາສິນຄ້າ, ຍອດຊຳລະ ແລະ ຍອດໜີ້ ຈະຖືກກວດສອບໃຫ້ເປັນຕົວເລກ (number/Decimal) ສະເໝີ." },
    { type: "bullet", text: "ຮອງຮັບການແນະນຳໂຄ້ດອັດຕະໂນມັດ (IntelliSense): ຊ່ວຍໃຫ້ນັກພັດທະນາຂຽນໂຄ້ດໄດ້ໄວ ແລະ ຫຼຸດຄວາມຜິດພາດຈາກການພິມຊື່ຟິວຜິດ." },
    { type: "bullet", text: "ເຊື່ອມຕໍ່ກັບ Prisma ORM ໄດ້ຢ່າງສົມບູນ: ຊື່ຕາຕະລາງ ແລະ ຟິວໃນຖານຂໍ້ມູນ PostgreSQL ຈະຖືກແປງເປັນ TypeScript Type ອັດຕະໂນມັດ." },
    {
      type: "code",
      lines: [
        "// ຕົວຢ່າງການກຳນົດໂຄງສ້າງຂໍ້ມູນສິນຄ້າດ້ວຍ TypeScript",
        "interface ProductItem {",
        "  code: string;",
        "  name: string;",
        "  wholesalePrice: number;",
        "  retailPrice: number;",
        "  stock: number;",
        "}",
      ],
    },

    { type: "h3", text: "2.2.2 ໄລບຣາຣີ React 19 (ທີ່ມາ, ຄວາມໝາຍ ແລະ ການເຮັດວຽກ)" },
    {
      type: "para",
      indent: true,
      text: "React ແມ່ນໄລບຣາຣີ JavaScript/TypeScript ສຳລັບສ້າງສ່ວນຕິດຕໍ່ຜູ້ໃຊ້ (User Interface: UI) ທີ່ພັດທະນາໂດຍທີມວິສະວະກອນຂອງບໍລິສັດ Meta (Facebook) ແລະ ເປີດໃຫ້ໃຊ້ງານແບບ Open-Source ໃນປີ ຄ.ສ 2013. ຫຼັກການຫຼັກຂອງ React ຄືການແບ່ງໜ້າຈໍອອກເປັນອົງປະກອບຍ່ອຍໆທີ່ນຳກັບມາໃຊ້ຊ້ຳໄດ້ (Component-Based Architecture) ເຊັ່ນ: ຕາຕະລາງຂໍ້ມູນ (<DataTable />), ປຸ່ມກົດ (<Button />), ຊ່ອງປ້ອນຈຳນວນເງິນ (<AmountInput />) ແລະ ກ່ອງຢືນຢັນການລຶບ (<ConfirmDialog />).",
    },
    {
      type: "para",
      indent: true,
      text: "ໃນເວີຊັນ React 19 ໄດ້ເພີ່ມຄວາມສາມາດດ້ານ Server Components, Actions ແລະ Optimistic UI ເຮັດໃຫ້ການເພີ່ມ, ແກ້ໄຂ ແລະ ລຶບຂໍ້ມູນໃນຕາຕະລາງຕອບສະໜອງໄດ້ຢ່າງວ່ອງໄວທັນທີໂດຍບໍ່ຕ້ອງໂຫຼດໜ້າເວັບໃໝ່ທັງໝົດ.",
    },

    { type: "h3", text: "2.2.3 ເຟຣມເວີກ Next.js 15 (ທີ່ມາ, ຄວາມໝາຍ ແລະ ໂຄງສ້າງ App Router)" },
    {
      type: "para",
      indent: true,
      text: "Next.js ແມ່ນເຟຣມເວີກ Full-Stack Web ທີ່ພັດທະນາຕໍ່ຍອດຈາກ React ໂດຍບໍລິສັດ Vercel ໃນປີ ຄ.ສ 2016. Next.js 15 ນຳໃຊ້ໂຄງສ້າງ App Router ທີ່ລວມທັງສ່ວນ Frontend (ໜ້າຈໍຜູ້ໃຊ້) ແລະ Backend (Server Actions & API Routes) ໄວ້ໃນໂປຣເຈັກດຽວກັນ.",
    },
    { type: "bullet", text: "File-based Routing: ການສ້າງໂຟນເດີໃນ src/app/(dashboard)/ ເຊັ່ນ /products, /sales, /reports/income ຈະກາຍເປັນເສັ້ນທາງ URL ໂດຍອັດຕະໂນມັດ." },
    { type: "bullet", text: "Server Components (RSC): ດຶງຂໍ້ມູນຈາກ PostgreSQL ຢູ່ຝັ່ງເຊີເວີໂດຍກົງ ເຮັດໃຫ້ປອດໄພ ແລະ ໂຫຼດໜ້າເວັບໄວ." },
    { type: "bullet", text: "Server Actions + Zod Validation: ທຸກຄຳສັ່ງບັນທຶກ/ແກ້ໄຂ/ລຶບ ຖືກກວດສອບຄວາມຖືກຕ້ອງຂອງຂໍ້ມູນດ້ວຍ Zod Schema ຝັ່ງເຊີເວີກ່ອນບັນທຶກລົງຖານຂໍ້ມູນ." },

    { type: "h3", text: "2.2.4 Tailwind CSS v4, Auth.js v5 ແລະ ລະບົບຫຼາຍພາສາ (i18n)" },
    { type: "bullet", text: "Tailwind CSS v4 (ພັດທະນາໂດຍ Tailwind Labs ປີ 2017): ເຟຣມເວີກ CSS ແບບ Utility-First ຊ່ວຍອອກແບບໜ້າຈໍໃຫ້ສະອາດຕາ, ຮອງຮັບໜ້າຈໍທຸກຂະໜາດ ແລະ ຮອງຮັບ @media print ສຳລັບການພິມລາຍງານ ແລະ ໃບບິນທາງການລາວ." },
    { type: "bullet", text: "Auth.js v5 (NextAuth): ລະບົບຢືນຢັນຕົວຕົນດ້ວຍອີເມວ/ລະຫັດຜ່ານ ທີ່ເຂົ້າລະຫັດຜ່ານດ້ວຍ bcryptjs ແລະ ກຳນົດສິດແບບ RBAC (ADMIN / USER)." },
    { type: "bullet", text: "ລະບົບຫຼາຍພາສາ (i18n): ຮອງຮັບ 4 ພາສາ ຄື ພາສາລາວ (lo — ຄ່າເລີ່ມຕົ້ນ), ພາສາໄທ (th), ພາສາອັງກິດ (en) ແລະ ພາສາຈີນ (zh)." },

    // =========================================================================
    // 2.3 DEVELOPMENT TOOLS & STEP-BY-STEP INSTALLATION
    // =========================================================================
    { type: "h2", text: "2.3 ເຄື່ອງມືທີ່ໃຊ້ໃນການພັດທະນາ ແລະ ຂັ້ນຕອນການຕິດຕັ້ງ" },
    {
      type: "para",
      indent: true,
      text: "ໃນການພັດທະນາ ແລະ ຕິດຕັ້ງລະບົບຈັດການຖານຂໍ້ມູນຮ້ານຂາຍເຄື່ອງສົ່ງ-ຍ່ອຍ ສຸກສະໄໝ ມີເຄື່ອງມືຫຼັກ 3 ຢ່າງທີ່ຈຳເປັນຕ້ອງຕິດຕັ້ງລົງໃນເຄື່ອງຄອມພິວເຕີ ຄື: Visual Studio Code, Bun Runtime & Node.js ແລະ Docker Desktop ໂດຍມີລາຍລະອຽດ ແລະ ຂັ້ນຕອນການຕິດຕັ້ງດັ່ງນີ້:",
    },

    { type: "h3", text: "2.3.1 Visual Studio Code (VS Code) — ທີ່ມາ, ການຕິດຕັ້ງ ແລະ ອົງປະກອບ" },
    {
      type: "para",
      indent: true,
      text: "Visual Studio Code (VS Code) ແມ່ນໂປຣແກຣມຂຽນໂຄ້ດ (Source-Code Editor) ແບບຟຣີ ແລະ Open-Source ທີ່ພັດທະນາໂດຍບໍລິສັດ Microsoft ໃນປີ ຄ.ສ 2015. ຮອງຮັບການພັດທະນາ TypeScript, React, Next.js ແລະ Prisma ໄດ້ຢ່າງດີເຢີ່ມ.",
    },
    { type: "para", text: "1) ຂັ້ນຕອນການຕິດຕັ້ງ Visual Studio Code:", bold: true },
    { type: "numbered", prefix: "ກ.", text: "ເຂົ້າໄປທີ່ເວັບໄຊ https://code.visualstudio.com ແລ້ວກົດດາວໂຫຼດຕົວຕິດຕັ້ງສຳລັບ Windows (User Installer 64-bit)." },
    { type: "numbered", prefix: "ຂ.", text: "ເປີດໄຟລ໌ VSCodeUserSetup-x64.exe → ເລືອກ I accept the agreement → ກົດ Next." },
    { type: "numbered", prefix: "ຄ.", text: "ຕິກເລືອກ Add to PATH ແລະ Create a desktop icon → ກົດ Install ແລ້ວລໍຖ້າຈົນສຳເລັດ." },
    { type: "numbered", prefix: "ງ.", text: "ຕິດຕັ້ງສ່ວນເສີມ (Extensions) ທີ່ຈຳເປັນ ຄື: Prisma, Tailwind CSS IntelliSense ແລະ ESLint." },
    { type: "para", text: "2) ອົງປະກອບຫຼັກຂອງ VS Code ທີ່ໃຊ້ງານ:", bold: true },
    { type: "bullet", text: "Explorer Panel (ດ້ານຊ້າຍ): ສະແດງໂຄງສ້າງໂຟນເດີໂປຣເຈັກ (src/, prisma/, tests/, docs/)." },
    { type: "bullet", text: "Code Editor (ຕົງກາງ): ພື້ນທີ່ຂຽນ ແລະ ແກ້ໄຂໂຄ້ດພ້ອມລະບົບກວດຈັບຂໍ້ຜິດພາດ TypeScript ທັນທີ." },
    { type: "bullet", text: "Integrated Terminal (ດ້ານລຸ່ມ, ກົດ Ctrl + `): ໃຊ້ລັນຄຳສັ່ງ bun, prisma ແລະ docker ໂດຍກົງພາຍໃນໂປຣແກຣມ." },

    { type: "h3", text: "2.3.2 Bun Runtime & Node.js — ທີ່ມາ, ຄວາມໝາຍ ແລະ ການຕິດຕັ້ງ" },
    {
      type: "para",
      indent: true,
      text: "Bun ແມ່ນ JavaScript/TypeScript Runtime, Package Manager, Bundler ແລະ Test Runner ຄວາມໄວສູງ ທີ່ພັດທະນາໂດຍ Jarred Sumner (ບໍລິສັດ Oven) ແລະ ເປີດໂຕໃນປີ ຄ.ສ 2022 ໂດຍຂຽນດ້ວຍພາສາ Zig ເຮັດໃຫ້ຕິດຕັ້ງແພັກເກັດ ແລະ ລັນໂປຣແກຣມໄດ້ໄວກວ່າເຄື່ອງມືແບບເກົ່າຫຼາຍເທົ່າ.",
    },
    { type: "para", text: "1) ຄວາມຕ້ອງການຂອງລະບົບ:", bold: true },
    { type: "bullet", text: "ລະບົບປະຕິບັດການ: Windows 10/11 (64-bit), macOS ຫຼື Linux." },
    { type: "bullet", text: "CPU: 1.6 GHz ຂຶ້ນໄປ (ແນະນຳ Core i5 ຂຶ້ນໄປ), RAM 8 GB ຂຶ້ນໄປ, ພື້ນທີ່ວ່າງ Disk 5 GB ຂຶ້ນໄປ." },
    { type: "para", text: "2) ຂັ້ນຕອນການຕິດຕັ້ງ Bun ໃນ Windows PowerShell:", bold: true },
    {
      type: "code",
      lines: [
        "# ຕິດຕັ້ງ Bun ຜ່ານ PowerShell",
        "powershell -c \"irm bun.sh/install.ps1 | iex\"",
        "# ກວດສອບເວີຊັນຫຼັງຕິດຕັ້ງສຳເລັດ",
        "bun --version",
        "# ຕິດຕັ້ງແພັກເກັດທັງໝົດຂອງໂປຣເຈັກ",
        "bun install",
      ],
    },

    { type: "h3", text: "2.3.3 Docker Desktop — ທີ່ມາ, ຄວາມໝາຍ ແລະ ການຕິດຕັ້ງ" },
    {
      type: "para",
      indent: true,
      text: "Docker ແມ່ນແພລດຟອມ Containerization ທີ່ພັດທະນາໂດຍບໍລິສັດ Docker Inc. ໃນປີ ຄ.ສ 2013 ໃຊ້ສຳລັບຈຳລອງ ແລະ ລັນຊອບແວ (ເຊັ່ນ ຖານຂໍ້ມູນ PostgreSQL) ໃນຮູບແບບ Container ທີ່ແຍກອອກຈາກລະບົບຫຼັກຢ່າງເປັນອິດສະຫຼະ ເຮັດໃຫ້ການຕິດຕັ້ງຖານຂໍ້ມູນເປັນມາດຕະຖານດຽວກັນທຸກເຄື່ອງ ແລະ ບໍ່ຂັດແຍ້ງກັບໂປຣແກຣມອື່ນ.",
    },
    { type: "para", text: "1) ຂັ້ນຕອນການຕິດຕັ້ງ Docker Desktop:", bold: true },
    { type: "numbered", prefix: "ກ.", text: "ເຂົ້າໄປທີ່ https://www.docker.com/products/docker-desktop ແລ້ວດາວໂຫຼດ Docker Desktop for Windows." },
    { type: "numbered", prefix: "ຂ.", text: "ເປີດໄຟລ໌ຕິດຕັ້ງ → ເລືອກ Use WSL 2 instead of Hyper-V → ກົດ OK ແລ້ວ Restart ເຄື່ອງຄອມພິວເຕີ." },
    { type: "numbered", prefix: "ຄ.", text: "ເປີດ Docker Desktop ໃຫ້ສະຖານະເປັນ Engine Running ແລ້ວລັນຄຳສັ່ງເປີດຖານຂໍ້ມູນຂອງໂປຣເຈັກ:" },
    {
      type: "code",
      lines: [
        "# ເປີດ Container ຖານຂໍ້ມູນ PostgreSQL 16 (ພອດ 5433)",
        "bun run db:up",
        "# ກວດສອບສະຖານະ Container (ຕ້ອງເປັນ Healthy)",
        "docker compose ps",
      ],
    },

    // =========================================================================
    // 2.4 DATABASE (POSTGRESQL + PRISMA ORM)
    // =========================================================================
    { type: "h2", text: "2.4 ຄວາມຮູ້ ແລະ ການຕິດຕັ້ງລະບົບຖານຂໍ້ມູນ PostgreSQL ແລະ Prisma ORM" },

    { type: "h3", text: "2.4.1 ທີ່ມາ, ຄວາມໝາຍ ແລະ ຈຸດເດັ່ນຂອງ PostgreSQL" },
    {
      type: "para",
      indent: true,
      text: "PostgreSQL ມີຕົ້ນກຳເນີດມາຈາກໂຄງການ POSTGRES ທີ່ມະຫາວິທະຍາໄລ California, Berkeley ໃນປີ ຄ.ສ 1986 ແລະ ພັດທະນາເປັນ PostgreSQL ໃນປີ 1996. PostgreSQL ແມ່ນລະບົບຈັດການຖານຂໍ້ມູນແບບສຳພັນ-ອັອບເຈັກ (ORDBMS / RDBMS) ແບບ Open-Source ທີ່ມີຄວາມໝັ້ນຄົງສູງ, ຮອງຮັບພາສາ SQL ມາດຕະຖານ, ຮອງຮັບຂໍ້ມູນພາສາລາວ (UTF-8) 100% ແລະ ຮອງຮັບ ACID Transaction ສຳລັບວຽກການເງິນ ແລະ ສະຕັອກສິນຄ້າ.",
    },
    { type: "bullet", text: "ທຳງານແບບ Client-Server: ແອັບພລິເຄຊັນ Next.js (Client) ເຊື່ອມຕໍ່ຫາ PostgreSQL Server ຜ່ານ DATABASE_URL." },
    { type: "bullet", text: "ACID Compliance: ຮັບປະກັນຄວາມຖືກຕ້ອງຂອງທຸລະກຳ (ເຊັ່ນ ການຂາຍສິນຄ້າຕ້ອງບັນທຶກບິນ ແລະ ຕັດສະຕັອກສຳເລັດພ້ອມກັນ)." },
    { type: "bullet", text: "ຄວາມປອດໄພສູງ: ຮອງຮັບການກຳນົດຊື່ຜູ້ໃຊ້, ລະຫັດຜ່ານ ແລະ ສິດການເຂົ້າເຖິງຖານຂໍ້ມູນ." },

    { type: "h3", text: "2.4.2 ທີ່ມາ, ຄວາມໝາຍ ແລະ ການຕັ້ງຄ່າ Prisma ORM" },
    {
      type: "para",
      indent: true,
      text: "Prisma ORM (ພັດທະນາໂດຍ Prisma Data Inc. ໃນປີ ຄ.ສ 2019) ແມ່ນເຄື່ອງມື Object-Relational Mapping (ORM) ຍຸກໃໝ່ສຳລັບ TypeScript ທີ່ຊ່ວຍເຊື່ອມຕໍ່ໂຄ້ດກັບຖານຂໍ້ມູນ PostgreSQL ໂດຍກຳນົດໂຄງສ້າງຕາຕະລາງທັງໝົດໄວ້ໃນໄຟລ໌ prisma/schema.prisma.",
    },
    { type: "para", text: "ຂັ້ນຕອນການສ້າງຖານຂໍ້ມູນ ແລະ ເພີ່ມຂໍ້ມູນຕົວຢ່າງ (Seed):", bold: true },
    {
      type: "code",
      lines: [
        "# 1. ກຳນົດຄ່າເຊື່ອມຕໍ່ໃນໄຟລ໌ .env",
        "DATABASE_URL=\"postgresql://postgres:postgres@localhost:5433/souksamai_store?schema=public\"",
        "# 2. ສ້າງຕາຕະລາງທັງ 17 ຕາຕະລາງລົງຖານຂໍ້ມູນ PostgreSQL",
        "bun run db:push",
        "# 3. ເພີ່ມຂໍ້ມູນຕົວຢ່າງພາສາລາວ (Admin, Staff, ສິນຄ້າ, ລູກຄ້າ, ໃບບິນ)",
        "bun run db:seed",
        "# 4. ເປີດໜ້າຈໍຈັດການຖານຂໍ້ມູນແບບ GUI (Prisma Studio)",
        "bun run db:studio",
      ],
    },

    { type: "h3", text: "2.4.3 ການນຳໃຊ້ SQL, ການສຳຮອງຂໍ້ມູນ (Backup), ການກູ້ຄືນ (Restore) ແລະ Audit Logs" },
    {
      type: "para",
      indent: true,
      text: "ນອກຈາກການໃຊ້ງານຜ່ານ Prisma ORM ແລ້ວ ຜູ້ດູແລລະບົບສາມາດໃຊ້ຄຳສັ່ງ SQL ມາດຕະຖານເພື່ອກວດສອບຂໍ້ມູນ, ສຳຮອງຂໍ້ມູນ (Backup) ເກັບໄວ້ເປັນໄຟລ໌ .sql ແລະ ກູ້ຄືນ (Restore) ໄດ້ທຸກເວລາຜ່ານ Docker:",
    },
    {
      type: "code",
      lines: [
        "-- ຕົວຢ່າງຄຳສັ່ງ SQL ດຶງຂໍ້ມູນສິນຄ້າທີ່ສະຕັອກຕ່ຳກວ່າ 15",
        "SELECT code, name, stock, unit FROM products WHERE stock <= 15 ORDER BY stock ASC;",
        "",
        "# ການສຳຮອງຂໍ້ມູນ (Backup) ຖານຂໍ້ມູນ souksamai_store ເປັນໄຟລ໌ SQL",
        "docker exec souksamai-postgres pg_dump -U postgres souksamai_store > backup_souksamai.sql",
        "",
        "# ການກູ້ຄືນຂໍ້ມູນ (Restore) ຈາກໄຟລ໌ສຳຮອງ",
        "docker exec -i souksamai-postgres psql -U postgres souksamai_store < backup_souksamai.sql",
      ],
    },
    {
      type: "para",
      indent: true,
      text: "ດ້ານການຄວບຄຸມສິດ ແລະ ຄວາມປອດໄພ: ລະບົບແບ່ງສິດຜູ້ໃຊ້ເປັນ ADMIN (ເຈົ້າຂອງຮ້ານ — ເຂົ້າເຖິງໄດ້ທຸກໂມດູນ) ແລະ USER (ພະນັກງານ — ຂາຍສິນຄ້າ, ຮັບຊຳລະໜີ້, ກວດສອບສະຕັອກ) ພ້ອມບັນທຶກປະຫວັດທຸກການເຄື່ອນໄຫວລົງຕາຕະລາງ audit_logs ເພື່ອໃຫ້ກວດສອບຍ້ອນຫຼັງໄດ້ຕະຫຼອດເວລາ.",
    },
  ];
}
