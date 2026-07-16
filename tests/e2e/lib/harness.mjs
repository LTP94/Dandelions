// Lightweight E2E harness on playwright-core + a service Supabase client.
import { chromium } from "playwright-core";
import { createClient } from "@supabase/supabase-js";
import fs from "fs";
import path from "path";

export const BASE = process.env.E2E_BASE ?? "http://localhost:3000";
export const ROOT = process.cwd();
export const FIXTURES = path.join(ROOT, "tests/e2e/fixtures");

export const CREDENTIALS = {
  admin: { email: "admin@dandelions.local", password: "Admin1234!" },
  uploader: { email: "facturas@dandelions.local", password: "Facturas1234!" },
};

export const service = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false } },
);

function headlessShellPath() {
  const cacheDir = `${process.env.HOME}/Library/Caches/ms-playwright`;
  const shell = fs
    .readdirSync(cacheDir)
    .filter((d) => d.startsWith("chromium_headless_shell"))
    .sort()
    .pop();
  const inner = fs
    .readdirSync(`${cacheDir}/${shell}`)
    .find((d) => d.startsWith("chrome-headless-shell"));
  return `${cacheDir}/${shell}/${inner}/chrome-headless-shell`;
}

export async function launch() {
  return chromium.launch({ executablePath: headlessShellPath() });
}

export async function newPage(browser, opts = {}) {
  const ctx = await browser.newContext({
    viewport: { width: 1280, height: 1000 },
    ...opts,
  });
  const page = await ctx.newPage();
  page.__errors = [];
  page.on("pageerror", (e) => page.__errors.push(String(e)));
  page.on("console", (m) => {
    if (m.type() === "error") page.__errors.push("console: " + m.text());
  });
  return page;
}

export async function login(page, who) {
  const cred = CREDENTIALS[who] ?? who;
  await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
  await page.fill("#email", cred.email);
  await page.fill("#password", cred.password);
  await page.getByRole("button", { name: "Ingresar" }).click();
  await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(600);
}

// --- Minimal runner ---
const suites = [];
export function suite(name, fn) {
  suites.push({ name, fn });
}
export function pathname(page) {
  return new URL(page.url()).pathname;
}
export function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

export async function run() {
  let passed = 0;
  let failed = 0;
  const cases = [];
  const test = (name, fn) => cases.push({ name, fn });
  for (const s of suites) {
    console.log(`\n▶ ${s.name}`);
    cases.length = 0;
    await s.fn(test);
    for (const c of cases) {
      try {
        await c.fn();
        console.log(`  ✓ ${c.name}`);
        passed++;
      } catch (err) {
        console.log(`  ✗ ${c.name}\n     ${err.message}`);
        failed++;
      }
    }
  }
  console.log(`\n${failed ? "✗" : "✓"} ${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
}
