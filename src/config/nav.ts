import type { Role } from "@prisma/client";

export interface NavItem {
  key: string;
  href: string;
  icon:
    | "LayoutDashboard"
    | "Users"
    | "UserCheck"
    | "Tags"
    | "Package"
    | "Truck"
    | "ShoppingCart"
    | "CreditCard"
    | "ClipboardList"
    | "PackagePlus"
    | "FileBarChart"
    | "TrendingUp"
    | "TrendingDown"
    | "Receipt"
    | "UserCog"
    | "ShieldCheck";
  roles: Role[];
}

export interface NavGroup {
  groupKey: string;
  items: NavItem[];
}

/**
 * Navigation structure aligned 100% with:
 * - Process Hierarchy Chart (3.2.5)
 * - DFD Level 0 / Level 1 (3.2.6)
 * - Chapter 4 Screen List (4.1.x)
 */
export const navGroups: NavGroup[] = [
  {
    groupKey: "nav.overview",
    items: [
      {
        key: "nav.dashboard",
        href: "/",
        icon: "LayoutDashboard",
        roles: ["ADMIN", "USER"],
      },
    ],
  },
  {
    // Process 1.0: Master Data CRUD
    groupKey: "nav.groupMaster",
    items: [
      { key: "nav.employees", href: "/employees", icon: "Users", roles: ["ADMIN"] },
      { key: "nav.customers", href: "/customers", icon: "UserCheck", roles: ["ADMIN", "USER"] },
      { key: "nav.categories", href: "/categories", icon: "Tags", roles: ["ADMIN", "USER"] },
      { key: "nav.products", href: "/products", icon: "Package", roles: ["ADMIN", "USER"] },
      { key: "nav.suppliers", href: "/suppliers", icon: "Truck", roles: ["ADMIN"] },
    ],
  },
  {
    // Process 2.0: Core Transactions
    groupKey: "nav.groupTransactions",
    items: [
      { key: "nav.sales", href: "/sales", icon: "ShoppingCart", roles: ["ADMIN", "USER"] },
      { key: "nav.payments", href: "/payments", icon: "CreditCard", roles: ["ADMIN", "USER"] },
      { key: "nav.purchaseOrders", href: "/purchase-orders", icon: "ClipboardList", roles: ["ADMIN"] },
      { key: "nav.stockImports", href: "/stock-imports", icon: "PackagePlus", roles: ["ADMIN"] },
    ],
  },
  {
    // Process 3.0: Reports & Printable Bills
    groupKey: "nav.groupReports",
    items: [
      { key: "nav.reportProducts", href: "/reports/products", icon: "FileBarChart", roles: ["ADMIN"] },
      { key: "nav.reportEmployees", href: "/reports/employees", icon: "FileBarChart", roles: ["ADMIN"] },
      { key: "nav.reportSales", href: "/reports/sales", icon: "FileBarChart", roles: ["ADMIN", "USER"] },
      { key: "nav.reportPayments", href: "/reports/payments", icon: "Receipt", roles: ["ADMIN", "USER"] },
      { key: "nav.reportPurchaseOrders", href: "/reports/purchase-orders", icon: "FileBarChart", roles: ["ADMIN"] },
      { key: "nav.reportIncome", href: "/reports/income", icon: "TrendingUp", roles: ["ADMIN"] },
      { key: "nav.reportExpenses", href: "/reports/expenses", icon: "TrendingDown", roles: ["ADMIN"] },
    ],
  },
  {
    groupKey: "nav.groupSystem",
    items: [
      { key: "nav.users", href: "/users", icon: "UserCog", roles: ["ADMIN"] },
      { key: "nav.auditLogs", href: "/audit-logs", icon: "ShieldCheck", roles: ["ADMIN"] },
    ],
  },
];
