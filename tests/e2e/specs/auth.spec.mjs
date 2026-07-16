import { launch, newPage, login, service, BASE, assert, pathname } from "../lib/harness.mjs";

const ADMIN_URLS = [
  "/dashboard", "/income", "/expenses", "/transactions",
  "/profitability/brands", "/profitability/locations", "/reports",
  "/invoices", "/settings", "/settings/organization", "/settings/brands",
  "/settings/users", "/settings/demo-data", "/settings/audit",
];
const PORTAL_URLS = ["/cargar-factura", "/mis-facturas"];

async function goto(page, url) {
  await page.goto(`${BASE}${url}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(150);
  return pathname(page);
}

const browser = await launch();
const cases = [];
const test = (name, fn) => cases.push({ name, fn });

// --- Sin sesión: toda ruta protegida → /login ---
test("Sin sesión, cada ruta protegida redirige a /login", async () => {
  const page = await newPage(browser);
  for (const url of [...ADMIN_URLS, ...PORTAL_URLS]) {
    const at = await goto(page, url);
    assert(at === "/login", `${url} sin sesión debería ir a /login, fue ${at}`);
  }
  await page.context().close();
});

// --- Admin ---
test("Login admin → /dashboard y ve toda la navegación", async () => {
  const page = await newPage(browser);
  await login(page, "admin");
  assert(pathname(page) === "/dashboard", `admin debería aterrizar en /dashboard, fue ${pathname(page)}`);
  assert((await page.getByText("Configuración").count()) > 0, "el admin ve Configuración");
  await page.context().close();
});

test("Admin puede entrar a rutas admin y al portal", async () => {
  const page = await newPage(browser);
  await login(page, "admin");
  for (const url of ["/settings/users", "/invoices", "/reports", "/cargar-factura"]) {
    const at = await goto(page, url);
    assert(at === url, `admin debería acceder a ${url}, fue ${at}`);
  }
  await page.context().close();
});

test("La sesión persiste al navegar varias páginas (regresión middleware)", async () => {
  const page = await newPage(browser);
  await login(page, "admin");
  for (const url of ["/income", "/expenses", "/transactions", "/dashboard"]) {
    const at = await goto(page, url);
    assert(at === url, `la sesión debería persistir en ${url}, fue ${at}`);
  }
  await page.context().close();
});

// --- Uploader ---
test("Login cargador → /cargar-factura", async () => {
  const page = await newPage(browser);
  await login(page, "uploader");
  assert(pathname(page) === "/cargar-factura", `cargador debería ir a /cargar-factura, fue ${pathname(page)}`);
  assert((await page.getByText("Configuración").count()) === 0, "el cargador NO ve Configuración");
  await page.context().close();
});

test("Cargador es bloqueado en rutas admin (por URL directa) → /cargar-factura", async () => {
  const page = await newPage(browser);
  await login(page, "uploader");
  for (const url of ["/dashboard", "/settings", "/settings/users", "/invoices", "/reports", "/transactions"]) {
    const at = await goto(page, url);
    assert(at === "/cargar-factura", `cargador en ${url} debería ir a /cargar-factura, fue ${at}`);
  }
  await page.context().close();
});

test("Cargador sí accede a su portal", async () => {
  const page = await newPage(browser);
  await login(page, "uploader");
  for (const url of PORTAL_URLS) {
    const at = await goto(page, url);
    assert(at === url, `cargador debería acceder a ${url}, fue ${at}`);
  }
  await page.context().close();
});

// --- Credenciales y logout ---
test("Credenciales inválidas muestran error", async () => {
  const page = await newPage(browser);
  await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
  await page.fill("#email", "admin@dandelions.local");
  await page.fill("#password", "wrong-password");
  await page.getByRole("button", { name: "Ingresar" }).click();
  await page.waitForTimeout(1500);
  assert(pathname(page) === "/login", "credenciales inválidas no deben autenticar");
  assert((await page.getByText(/inválidas/i).count()) > 0, "debe mostrar mensaje de error");
  await page.context().close();
});

test("Logout regresa a /login", async () => {
  const page = await newPage(browser);
  await login(page, "admin");
  await page.getByRole("button", { name: /Cerrar sesión/i }).click();
  await page.waitForURL(/login/, { timeout: 10000 }).catch(() => {});
  assert(pathname(page) === "/login", `logout debería ir a /login, fue ${pathname(page)}`);
  await page.context().close();
});

// --- must_change_password ---
test("Usuario con must_change_password → /cambiar-contrasena", async () => {
  await service.from("profiles").update({ must_change_password: true }).eq("email", "facturas@dandelions.local");
  const page = await newPage(browser);
  await login(page, "uploader");
  const at = pathname(page);
  await service.from("profiles").update({ must_change_password: false }).eq("email", "facturas@dandelions.local");
  assert(at === "/cambiar-contrasena", `debería forzar cambio de contraseña, fue ${at}`);
  await page.context().close();
});

console.log("\n▶ auth.spec");
let passed = 0, failed = 0;
for (const c of cases) {
  try { await c.fn(); console.log(`  ✓ ${c.name}`); passed++; }
  catch (e) { console.log(`  ✗ ${c.name}\n     ${e.message}`); failed++; }
}
console.log(`\n${failed ? "✗" : "✓"} ${passed} passed, ${failed} failed`);
await browser.close();
process.exit(failed ? 1 : 0);
