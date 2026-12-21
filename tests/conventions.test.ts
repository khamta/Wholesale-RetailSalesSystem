import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { navGroups } from "@/config/nav";

describe("Single Source of Truth conventions", () => {
  test("prisma/schema.prisma defines all 5 core models and 12 domain models", () => {
    const schema = readFileSync(join(process.cwd(), "prisma/schema.prisma"), "utf8");
    const requiredModels = [
      // Core models
      "User",
      "Account",
      "Session",
      "VerificationToken",
      "AuditLog",
      // Domain models
      "Employee",
      "Customer",
      "Category",
      "Product",
      "Supplier",
      "Sale",
      "SaleItem",
      "Payment",
      "PurchaseOrder",
      "PurchaseOrderItem",
      "StockImport",
      "StockImportItem",
    ];

    for (const model of requiredModels) {
      expect(schema).toContain(`model ${model} {`);
    }
  });

  test("nav.ts contains all Master Data (5), Transactions (4), and Reports (7+)", () => {
    const hrefs = navGroups.flatMap((g) => g.items.map((i) => i.href));
    const requiredRoutes = [
      "/",
      "/employees",
      "/customers",
      "/categories",
      "/products",
      "/suppliers",
      "/sales",
      "/payments",
      "/purchase-orders",
      "/stock-imports",
      "/reports/products",
      "/reports/employees",
      "/reports/sales",
      "/reports/payments",
      "/reports/purchase-orders",
      "/reports/income",
      "/reports/expenses",
      "/users",
      "/audit-logs",
    ];

    for (const route of requiredRoutes) {
      expect(hrefs).toContain(route);
    }
  });
});
