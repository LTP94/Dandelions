import path from "path";
import { launch, newPage, login, service, BASE, FIXTURES, pathname } from "./lib/harness.mjs";

const browser = await launch();
const page = await newPage(browser);
const bigPosts = [];
page.on("request", (req) => {
  if (req.method() === "POST") {
    const buf = req.postDataBuffer();
    if (buf && buf.length > 500 * 1024) bigPosts.push({ url: req.url(), size: buf.length });
  }
});

await login(page, "uploader");
console.log("URL tras login:", pathname(page));

for (const name of ["brandId", "locationId", "costCenterId", "categoryId"]) {
  await page.selectOption(`#${name}`, { index: 1 });
}
await page.fill("#date", "2026-07-10");
await page.fill("#amount", "1234.56");
await page.fill("#provider", "Proveedor QA");
await page.fill("#documentNumber", "FAC-2MB-001");
await page.fill("#description", "Factura de prueba 2MB");
await page.setInputFiles("#file", path.join(FIXTURES, "factura-2mb.pdf"));
await page.getByRole("button", { name: /Cargar factura/i }).click();
await page.waitForSelector('[role="status"]', { timeout: 30000 });
console.log("Resultado UI:", (await page.locator('[role="status"]').innerText()).replace(/\n/g, " "));
await page.waitForTimeout(1500);

const { count: invCount } = await service.from("invoice_uploads").select("id", { count: "exact", head: true });
const { data: txs } = await service.from("financial_transactions").select("id,source,amount,status").eq("source", "invoice_upload");
console.log("invoice_uploads:", invCount, "| tx source=invoice_upload:", txs?.length, "amount:", txs?.[0]?.amount, "status:", txs?.[0]?.status);

const iu = await service.from("invoice_uploads").select("file_path,transaction_id").limit(1).single();
let fileExists = false;
if (iu.data) {
  const folder = iu.data.file_path.split("/").slice(0, -1).join("/");
  const name = iu.data.file_path.split("/").pop();
  const { data: list } = await service.storage.from("invoices").list(folder);
  fileExists = !!list?.find((o) => o.name === name);
}
console.log("archivo en storage privado:", fileExists, "| tx enlazada:", !!iu.data?.transaction_id);

const toStorage = bigPosts.filter((p) => p.url.includes(":54321"));
const toApp = bigPosts.filter((p) => p.url.includes(":3000"));
console.log("POST grandes → Storage(:54321):", toStorage.length, "| → App/ServerAction(:3000):", toApp.length);
console.log("errores consola:", page.__errors.length ? page.__errors.slice(0, 3) : "none");
await browser.close();
