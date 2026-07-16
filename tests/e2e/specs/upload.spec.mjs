import path from "path";
import { newPage, login, service, FIXTURES, assert, pathname } from "../lib/harness.mjs";

async function uploaderContext() {
  const { data: profile } = await service
    .from("profiles")
    .select("id,organization_id")
    .eq("email", "facturas@dandelions.local")
    .single();
  const { data: loc } = await service
    .from("user_locations")
    .select("location_id")
    .eq("profile_id", profile.id)
    .limit(1)
    .single();
  return { profile, prefix: `${profile.organization_id}/${loc.location_id}/${profile.id}` };
}

async function listFiles(prefix) {
  // one folder level per token; count files inside
  const { data: tokens } = await service.storage.from("invoices").list(prefix);
  let n = 0;
  for (const t of tokens ?? []) {
    const { data: files } = await service.storage.from("invoices").list(`${prefix}/${t.name}`);
    n += (files ?? []).filter((f) => f.id).length;
  }
  return n;
}

async function cleanInvoiceData(prefix) {
  await service.from("invoice_uploads").delete().neq("id", "00000000-0000-0000-0000-000000000000");
  await service.from("financial_transactions").delete().eq("source", "invoice_upload");
  const { data: tokens } = await service.storage.from("invoices").list(prefix);
  for (const t of tokens ?? []) {
    const { data: files } = await service.storage.from("invoices").list(`${prefix}/${t.name}`);
    if (files?.length) await service.storage.from("invoices").remove(files.map((f) => `${prefix}/${t.name}/${f.name}`));
  }
}

async function fillForm(page, { file, amount = "500.00", provider = "Proveedor QA", doc = "FAC-1", desc = "Factura QA" }) {
  for (const name of ["brandId", "locationId", "costCenterId", "categoryId"]) {
    await page.selectOption(`#${name}`, { index: 1 });
  }
  await page.fill("#date", "2026-07-10");
  await page.fill("#amount", amount);
  await page.fill("#provider", provider);
  await page.fill("#documentNumber", doc);
  await page.fill("#description", desc);
  if (file) await page.setInputFiles("#file", path.join(FIXTURES, file));
}

async function submitAndRead(page) {
  await page.getByRole("button", { name: /Cargar factura/i }).click();
  await page.waitForSelector('[role="status"]', { timeout: 30000 }).catch(() => {});
  const el = page.locator('[role="status"]');
  return (await el.count()) ? (await el.innerText()).replace(/\n/g, " ") : "";
}

async function invoiceCount() {
  const { count } = await service.from("invoice_uploads").select("id", { count: "exact", head: true });
  return count ?? 0;
}

export function register(suite) {
  suite("F. Carga de facturas (portal cargador)", async (test, ctx) => {
    const { page, uploaderCtx } = ctx;

    test("F.1 PDF pequeño válido → éxito", async () => {
      await cleanInvoiceData(uploaderCtx.prefix);
      await page.reload({ waitUntil: "networkidle" });
      await fillForm(page, { file: "factura.pdf", doc: "FAC-SMALL" });
      const msg = await submitAndRead(page);
      assert(/correctamente/i.test(msg), `esperaba éxito, obtuvo: ${msg}`);
      assert((await invoiceCount()) === 1, "debe existir 1 factura");
    });

    test("F.1b JPG válido → éxito", async () => {
      await page.reload({ waitUntil: "networkidle" });
      await fillForm(page, { file: "factura.jpg", doc: "FAC-JPG" });
      const msg = await submitAndRead(page);
      assert(/correctamente/i.test(msg), `esperaba éxito, obtuvo: ${msg}`);
    });

    test("F.2 PDF 2MB → éxito, invariantes y archivo privado", async () => {
      await cleanInvoiceData(uploaderCtx.prefix);
      await page.reload({ waitUntil: "networkidle" });
      const bigToApp = [];
      const handler = (req) => {
        const b = req.postDataBuffer && req.postDataBuffer();
        if (b && b.length > 500 * 1024 && req.url().includes(":3000")) bigToApp.push(b.length);
      };
      page.on("request", handler);
      await fillForm(page, { file: "factura-2mb.pdf", amount: "1234.56", doc: "FAC-2MB" });
      const msg = await submitAndRead(page);
      page.off("request", handler);
      assert(/correctamente/i.test(msg), `esperaba éxito, obtuvo: ${msg}`);
      assert(bigToApp.length === 0, "el archivo de 2MB no debe viajar por la Server Action");
      const { data: tx } = await service.from("financial_transactions").select("id,amount").eq("source", "invoice_upload");
      assert(tx?.length === 1 && Number(tx[0].amount) === 1234.56, "1 movimiento con el monto correcto");
      const { data: iu } = await service.from("invoice_uploads").select("transaction_id,file_path").single();
      assert(iu?.transaction_id, "la factura enlaza con el movimiento");
      const folder = iu.file_path.split("/").slice(0, -1).join("/");
      const fname = iu.file_path.split("/").pop();
      const { data: list } = await service.storage.from("invoices").list(folder);
      assert(list?.some((o) => o.name === fname), "el archivo existe en el bucket privado");
      const { data: pub } = await service.storage.from("invoices").getPublicUrl(iu.file_path);
      const pubRes = await fetch(pub.publicUrl);
      assert(pubRes.status !== 200, "el bucket no debe servir URL pública");
    });

    test("F.4 PDF >10MB → error, sin registro", async () => {
      await cleanInvoiceData(uploaderCtx.prefix);
      const before = await invoiceCount();
      await page.reload({ waitUntil: "networkidle" });
      await fillForm(page, { file: "grande.pdf", doc: "FAC-BIG" });
      const msg = await submitAndRead(page);
      assert(/10 MB|no se pudo subir|límite/i.test(msg), `esperaba error de tamaño, obtuvo: ${msg}`);
      assert((await invoiceCount()) === before, "no debe crear registro");
    });

    test("F.5 magic-bytes inválidos → error y limpieza de Storage", async () => {
      await cleanInvoiceData(uploaderCtx.prefix);
      const beforeRows = await invoiceCount();
      const beforeFiles = await listFiles(uploaderCtx.prefix);
      await page.reload({ waitUntil: "networkidle" });
      await fillForm(page, { file: "falso.pdf", doc: "FAC-FAKE" });
      const msg = await submitAndRead(page);
      assert(/no corresponde|válido/i.test(msg), `esperaba error de contenido, obtuvo: ${msg}`);
      assert((await invoiceCount()) === beforeRows, "no debe crear registro (sin huérfano en DB)");
      const afterFiles = await listFiles(uploaderCtx.prefix);
      assert(afterFiles === beforeFiles, "el archivo subido debe limpiarse (sin huérfano en Storage)");
    });

    test("F.6 sin archivo → error, sin registro", async () => {
      const before = await invoiceCount();
      await page.reload({ waitUntil: "networkidle" });
      await fillForm(page, { file: null, doc: "FAC-NOFILE" });
      // el input file es required; forzamos submit quitando required para probar el guard
      await page.evaluate(() => document.querySelector("#file")?.removeAttribute("required"));
      const msg = await submitAndRead(page);
      assert(/no vacío|selecciona un archivo/i.test(msg), `esperaba error de archivo, obtuvo: ${msg}`);
      assert((await invoiceCount()) === before, "no debe crear registro");
    });

    test("F.7 validación de servidor (monto ≤ 0) → error, sin registro", async () => {
      const before = await invoiceCount();
      await page.reload({ waitUntil: "networkidle" });
      await fillForm(page, { file: "factura.pdf", amount: "0", doc: "FAC-ZERO" });
      // quitamos min/required para llegar al servidor
      await page.evaluate(() => document.querySelectorAll("input").forEach((i) => { i.removeAttribute("min"); i.removeAttribute("required"); }));
      const msg = await submitAndRead(page);
      assert(msg && !/correctamente/i.test(msg), `esperaba error de validación, obtuvo: ${msg}`);
      assert((await invoiceCount()) === before, "no debe crear registro");
    });

    test("F.9 el selector de centro solo muestra centros asignados", async () => {
      await page.reload({ waitUntil: "networkidle" });
      const options = await page.locator("#locationId option").allInnerTexts();
      const real = options.filter((o) => !/selecciona/i.test(o));
      assert(real.length === 1 && /Centro Principal/.test(real[0]), `esperaba solo el centro asignado, obtuvo: ${real.join(", ")}`);
    });

    test("Invariantes: sin factura submitted/approved sin movimiento; sin movimiento de factura sin factura", async () => {
      await cleanInvoiceData(uploaderCtx.prefix);
      await page.reload({ waitUntil: "networkidle" });
      await fillForm(page, { file: "factura.pdf", doc: "FAC-INV" });
      await submitAndRead(page);
      const { data: orphanInvoices } = await service.from("invoice_uploads").select("id").in("status", ["submitted", "approved"]).is("transaction_id", null);
      assert((orphanInvoices?.length ?? 0) === 0, "no debe haber factura submitted/approved sin movimiento");
      const { data: txAll } = await service.from("financial_transactions").select("id").eq("source", "invoice_upload");
      const { data: iuAll } = await service.from("invoice_uploads").select("transaction_id");
      const linked = new Set((iuAll ?? []).map((r) => r.transaction_id));
      const orphanTx = (txAll ?? []).filter((t) => !linked.has(t.id));
      assert(orphanTx.length === 0, "no debe haber movimiento de factura sin factura asociada");
    });
  });
}

// Standalone runner for this spec
if (import.meta.url === `file://${process.argv[1]}`) {
  const browser = await (await import("../lib/harness.mjs")).launch();
  const page = await newPage(browser);
  await login(page, "uploader");
  assert(pathname(page) === "/cargar-factura", "el cargador debe aterrizar en /cargar-factura");
  const uploaderCtx = await uploaderContext();
  const cases = [];
  const test = (name, fn) => cases.push({ name, fn });
  await register((_name, fn) => fn(test, { page, uploaderCtx }));
  let passed = 0, failed = 0;
  console.log("\n▶ upload.spec");
  for (const c of cases) {
    try { await c.fn(); console.log(`  ✓ ${c.name}`); passed++; }
    catch (e) { console.log(`  ✗ ${c.name}\n     ${e.message}`); failed++; }
  }
  console.log(`\n${failed ? "✗" : "✓"} ${passed} passed, ${failed} failed`);
  await browser.close();
  process.exit(failed ? 1 : 0);
}
