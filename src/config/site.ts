export const siteConfig = {
  slug: "souksamai-store",
  name: {
    lo: "ຮ້ານຂາຍເຄື່ອງສົ່ງ-ຍ່ອຍ ສຸກສະໄໝ",
    th: "ร้านขายส่ง-ปลีก สุขสมัย",
    en: "Souksamai Store",
    zh: "苏萨迈批发零售店",
  },
  title: {
    lo: "ລະບົບຈັດການຖານຂໍ້ມູນຮ້ານຂາຍເຄື່ອງສົ່ງ-ຍ່ອຍ ສຸກສະໄໝ",
    th: "ระบบจัดการฐานข้อมูลร้านขายส่ง-ปลีก สุขสมัย",
    en: "Management System of Souksamai Store",
    zh: "苏萨迈批发零售店管理系统",
  },
  store: {
    nameLo: "ຮ້ານຂາຍເຄື່ອງສົ່ງ-ຍ່ອຍ ສຸກສະໄໝ",
    addressLo: "ບ້ານເວີນ ເມືອງທ່າແຂກ ແຂວງຄຳມ່ວນ",
    phone: "071 810030",
    currency: "LAK",
    currencySymbolLo: "ກີບ",
  },
  laoHeader: {
    republic: "ສາທາລະນະລັດ ປະຊາທິປະໄຕ ປະຊາຊົນລາວ",
    motto: "ສັນຕິພາບ ເອກະລາດ ປະຊາທິປະໄຕ ເອກະພາບ ວັດທະນະຖາວອນ",
  },
  defaultLocale: "lo" as const,
  locales: ["lo", "th", "en", "zh"] as const,
  brandColor: "#0f766e",
};

export type Locale = (typeof siteConfig.locales)[number];
