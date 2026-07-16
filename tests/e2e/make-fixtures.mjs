// Generates deterministic upload fixtures under tests/e2e/fixtures/.
import fs from "fs";
import path from "path";

const dir = path.join(process.cwd(), "tests/e2e/fixtures");
fs.mkdirSync(dir, { recursive: true });

const MINIMAL_PDF = `%PDF-1.4
1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj
2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj
3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 200]>>endobj
trailer<</Size 4/Root 1 0 R>>
startxref
0
%%EOF
`;

function pdfOfSize(bytes) {
  const base = Buffer.from(MINIMAL_PDF, "latin1");
  if (bytes <= base.length) return base;
  // Pad as a trailing PDF comment; header (%PDF) stays at offset 0.
  const pad = Buffer.alloc(bytes - base.length - 2, 0x41); // 'A'
  return Buffer.concat([base, Buffer.from("\n%", "latin1"), pad]);
}

// Small valid PDF
fs.writeFileSync(path.join(dir, "factura.pdf"), pdfOfSize(0));
// Valid PDF ~2 MB (between 1 and 10 MB) — the Server Action 1 MB regression case
fs.writeFileSync(path.join(dir, "factura-2mb.pdf"), pdfOfSize(2 * 1024 * 1024));
// >10 MB — must be rejected by Storage before finalize
fs.writeFileSync(path.join(dir, "grande.pdf"), pdfOfSize(11 * 1024 * 1024));
// Wrong magic bytes but .pdf name — must fail magic-byte validation
fs.writeFileSync(path.join(dir, "falso.pdf"), Buffer.from("Esto no es un PDF real\n", "utf8"));
// Minimal valid 1x1 JPEG
const JPEG_B64 =
  "/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAABAAEDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD3+iiigD//2Q==";
fs.writeFileSync(path.join(dir, "factura.jpg"), Buffer.from(JPEG_B64, "base64"));

for (const f of ["factura.pdf", "factura-2mb.pdf", "grande.pdf", "falso.pdf", "factura.jpg"]) {
  console.log(f, fs.statSync(path.join(dir, f)).size, "bytes");
}
