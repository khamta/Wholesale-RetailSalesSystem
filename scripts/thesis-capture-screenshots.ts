import { existsSync } from "node:fs";
import { join } from "node:path";
import { spawn } from "node:child_process";
import { chromium } from "playwright-core";
import { PrismaClient } from "@prisma/client";

const ASSETS_DIR = join(process.cwd(), "docs", "thesis", "assets");
const PORT = 3099;
const BASE_URL = `http://localhost:${PORT}`;

const CHROME_PATHS = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
];

function findBrowser(): string {
  for (const p of CHROME_PATHS) {
    if (existsSync(p)) return p;
  }
  throw new Error("Chrome or Edge executable not found.");
}

async function waitForServer(url: string, timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.status < 500) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`Server did not start within ${timeoutMs}ms`);
}

async function main() {
  const prisma = new PrismaClient();
  const firstSale = await prisma.sale.findFirst({ orderBy: { invoiceNo: "asc" } });
  await prisma.$disconnect();

  let baseUrl = BASE_URL;
  let server: ReturnType<typeof spawn> | null = null;

  // Reuse already-running dev server on 3000 if available
  try {
    const probe = await fetch("http://localhost:3000/login");
    if (probe.status < 500) {
      baseUrl = "http://localhost:3000";
      console.log("Reusing running server at http://localhost:3000");
    }
  } catch {
    // not running on 3000
  }

  if (!server && baseUrl === BASE_URL) {
    console.log(`Starting Next.js dev server on port ${PORT}...`);
    const nextJsBin = join(process.cwd(), "node_modules", "next", "dist", "bin", "next");
    server = spawn(process.execPath, [nextJsBin, "dev", "-p", String(PORT)], {
      cwd: process.cwd(),
      stdio: ["ignore", "pipe", "pipe"],
      env: { ...process.env, PORT: String(PORT) },
    });
    server.stderr?.on("data", (d) => process.stderr.write(d));
  }

  let browser: Awaited<ReturnType<typeof chromium.launch>> | null = null;

  try {
    await waitForServer(`${baseUrl}/login`, 45000);
    console.log("Server is ready. Launching browser...");

    browser = await chromium.launch({
      executablePath: findBrowser(),
      headless: true,
      args: ["--no-sandbox"],
    });

    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 2,
    });
    await context.addCookies([
      { name: "locale", value: "lo", domain: "localhost", path: "/" },
    ]);

    const page = await context.newPage();

    // 1. Login Page
    await page.goto(`${baseUrl}/login`, { waitUntil: "networkidle" });
    await page.waitForTimeout(500);
    await page.screenshot({ path: join(ASSETS_DIR, "fig-4-1-login.png") });
    console.log("  ✓ fig-4-1-login.png");

    // Sign in as Admin
    await page.fill("#email", "admin@souksamai.la");
    await page.fill("#password", "admin1234");
    await Promise.all([
      page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 25000 }),
      page.click('button[type="submit"]'),
    ]);
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(600);

    const routes: Array<{ file: string; path: string; fullPage?: boolean }> = [
      { file: "fig-4-2-dashboard.png", path: "/" },
      { file: "fig-4-3-employees.png", path: "/employees" },
      { file: "fig-4-4-customers.png", path: "/customers" },
      { file: "fig-4-5-categories.png", path: "/categories" },
      { file: "fig-4-6-products.png", path: "/products" },
      { file: "fig-4-7-suppliers.png", path: "/suppliers" },
      { file: "fig-4-8-sales.png", path: "/sales" },
      { file: "fig-4-9-payments.png", path: "/payments" },
      { file: "fig-4-10-purchase-orders.png", path: "/purchase-orders" },
      { file: "fig-4-11-stock-imports.png", path: "/stock-imports" },
      { file: "fig-4-12-report-products.png", path: "/reports/products", fullPage: true },
      { file: "fig-4-13-report-employees.png", path: "/reports/employees", fullPage: true },
      { file: "fig-4-14-report-sales.png", path: "/reports/sales", fullPage: true },
      { file: "fig-4-15-report-payments.png", path: "/reports/payments", fullPage: true },
      { file: "fig-4-16-report-purchase-orders.png", path: "/reports/purchase-orders", fullPage: true },
      { file: "fig-4-17-report-income.png", path: "/reports/income", fullPage: true },
      { file: "fig-4-18-report-expenses.png", path: "/reports/expenses", fullPage: true },
      ...(firstSale
        ? [{ file: "fig-4-19-receipt.png", path: `/reports/receipts/${firstSale.id}`, fullPage: true }]
        : []),
    ];

    for (const r of routes) {
      await page.goto(`${baseUrl}${r.path}`, { waitUntil: "networkidle" });
      await page.waitForTimeout(450);
      await page.screenshot({
        path: join(ASSETS_DIR, r.file),
        fullPage: r.fullPage ?? false,
      });
      console.log(`  ✓ ${r.file}`);
    }

    console.log("All 19 screenshots captured successfully!");
  } finally {
    if (browser) await browser.close();
    if (server) {
      server.kill("SIGTERM");
      if (server.pid) {
        spawn("taskkill", ["/pid", String(server.pid), "/f", "/t"], { stdio: "ignore" });
      }
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
