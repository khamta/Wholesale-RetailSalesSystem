import { describe, expect, test } from "bun:test";
import { paginate, parseListParams } from "@/lib/pagination";
import { formatDate, formatLAK, toNumber } from "@/lib/format";
import { generateDocNo } from "@/lib/utils";
import { getDictionary, translate } from "@/i18n";
import { siteConfig } from "@/config/site";

describe("Core utilities", () => {
  test("parseListParams parses query, page, pageSize, and defaults safely", () => {
    const parsed = parseListParams({ q: "  beer ", page: "2", pageSize: "20", order: "asc" });
    expect(parsed.q).toBe("beer");
    expect(parsed.page).toBe(2);
    expect(parsed.pageSize).toBe(20);
    expect(parsed.order).toBe("asc");

    const fallback = parseListParams({ page: "-5", pageSize: "999" });
    expect(fallback.page).toBe(1);
    expect(fallback.pageSize).toBe(100);
  });

  test("paginate calculates totalPages and clamps page", () => {
    const res = paginate(["a", "b"], 25, 2, 10);
    expect(res.totalPages).toBe(3);
    expect(res.page).toBe(2);
    expect(res.items.length).toBe(2);
  });

  test("formatLAK and toNumber format Lao Kip cleanly", () => {
    expect(formatLAK(190000)).toBe("190,000 ກີບ");
    expect(formatLAK(0)).toBe("0 ກີບ");
    expect(toNumber("42000")).toBe(42000);
    expect(toNumber(null)).toBe(0);
  });

  test("generateDocNo produces sequential YYYYMM document numbers", () => {
    const d = new Date("2026-06-17T00:00:00Z");
    expect(generateDocNo("INV", 1, d)).toBe("INV-202606-0001");
    expect(generateDocNo("PAY", 42, d)).toBe("PAY-202606-0042");
  });

  test("formatDate formats DD/MM/YYYY", () => {
    expect(formatDate(new Date("2026-06-17T08:00:00Z"))).toMatch(/^17\/06\/2026$/);
  });
});

describe("i18n completeness (4 languages: lo, th, en, zh)", () => {
  test("every key in lo exists in th, en, and zh", () => {
    const loKeys = Object.keys(getDictionary("lo"));
    expect(loKeys.length).toBeGreaterThan(50);

    for (const locale of siteConfig.locales) {
      const dict = getDictionary(locale);
      for (const key of loKeys) {
        expect(dict[key]).toBeDefined();
        expect(dict[key].length).toBeGreaterThan(0);
      }
    }
  });

  test("translate returns localized strings", () => {
    expect(translate("lo", "sales.wholesale")).toBe("ຂາຍສົ່ງ");
    expect(translate("en", "sales.wholesale")).toBe("Wholesale");
  });
});
