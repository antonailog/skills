// Lightweight valid PDF 1.4 generator for offline multi-page PDF demos (zero network dependency).
// Generates real Helvetica-encoded PDF bytes that pdfjs-dist renders and extracts text from natively.

interface PdfPageSpec {
  heading: string;
  subtitle: string;
  meta: [string, string][];
  paragraphs: string[];
  footer: string;
}

const SAMPLE_PAGES: PdfPageSpec[] = [
  {
    heading: "MASTER SERVICES AGREEMENT",
    subtitle: "Agreement No. MSA-2026-0418  |  Effective Date: March 15, 2026",
    meta: [
      ["Customer:", "Northwind Systems Inc."],
      ["Agreement No.:", "MSA-2026-0418"],
      ["Jurisdiction:", "State of Delaware, USA"],
      ["Payment Terms:", "Net 30 days from invoice receipt"],
    ],
    paragraphs: [
      "1. Scope of Services. Provider shall deliver cloud platform engineering, design systems",
      "consulting, and technical review services as described in each executed Statement of Work.",
      "Deliverables are subject to a ten (10) business day acceptance review window.",
      "",
      "2. Fees and Payment Window. Customer shall pay undisputed invoices within Net 30 days.",
      "Late payment balances accrue interest at 1.5% per month or the maximum rate permitted by law.",
      "All fees are stated in US Dollars and exclude applicable sales or value-added taxes.",
      "",
      "3. Confidentiality. Each party agrees to protect Confidential Information using at least",
      "the same degree of care it uses to protect its own proprietary materials.",
    ],
    footer: "Master Services Agreement  -  Confidential  -  Page 1 of 3",
  },
  {
    heading: "SECTION 4 - INTELLECTUAL PROPERTY & SECURITY",
    subtitle: "Ownership of Deliverables, Pre-Existing IP, and Data Protection",
    meta: [
      ["Data Standard:", "SOC 2 Type II & ISO 27001"],
      ["Incident SLA:", "Written notice within 48 hours"],
    ],
    paragraphs: [
      "4.1 Work Product Ownership. Upon full payment of applicable fees, all custom source code,",
      "component specifications, and documentation created solely for Customer become Customer IP.",
      "",
      "4.2 Background Technology. Provider retains all right, title, and interest in pre-existing",
      "frameworks, build scripts, and reusable utilities, granting Customer a perpetual license.",
      "",
      "4.3 Security Safeguards. Provider maintains encryption in transit (TLS 1.3) and at rest",
      "(AES-256), role-based access control, and automated vulnerability scanning on all pipelines.",
      "",
      "4.4 Audit Rights. Once per twelve-month period upon thirty (30) days advance notice,",
      "Customer may review Provider third-party compliance attestations and penetration summaries.",
    ],
    footer: "Master Services Agreement  -  Confidential  -  Page 2 of 3",
  },
  {
    heading: "SECTION 5 - TERM, LIABILITY & SIGNATURES",
    subtitle: "Initial Term, Limitation of Liability, and Authorized Execution",
    meta: [
      ["Initial Term:", "24 months with annual renewal"],
      ["Liability Cap:", "12 months of preceding fees"],
    ],
    paragraphs: [
      "5.1 Term and Termination. Either party may terminate for material breach if uncured",
      "within thirty (30) days of written notice, or for convenience with sixty (60) days notice.",
      "",
      "5.2 Limitation of Liability. Except for confidentiality breaches or indemnification,",
      "neither party is liable for indirect, incidental, or consequential damages.",
      "",
      "IN WITNESS WHEREOF, the authorized representatives have executed this Agreement:",
      "",
      "Provider:  Studio Meridian LLC                  Customer:  Northwind Systems Inc.",
      "Signed:    /s/ Elena Vance, Managing Partner    Signed:    /s/ Marcus Chen, VP Operations",
      "Date:      March 15, 2026                       Date:      March 15, 2026",
    ],
    footer: "Master Services Agreement  -  Confidential  -  Page 3 of 3",
  },
];

function pdfEscape(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function buildPageStream(spec: PdfPageSpec, pageIndex: number): string {
  const ops: string[] = [];

  // Subtle top accent bar
  ops.push("0.14 0.16 0.22 rg 48 738 516 4 re f");

  // Header
  ops.push("0.09 0.10 0.14 rg");
  ops.push("BT /F2 15 Tf 48 712 Td (" + pdfEscape(spec.heading) + ") Tj ET");
  ops.push("0.42 0.45 0.50 rg");
  ops.push("BT /F1 9.5 Tf 48 694 Td (" + pdfEscape(spec.subtitle) + ") Tj ET");

  // Divider line
  ops.push("0.84 0.86 0.89 RG 0.75 w 48 680 m 564 680 l S");

  // Metadata box
  const boxH = spec.meta.length * 18 + 18;
  const boxY = 666 - boxH;
  ops.push(`0.96 0.97 0.98 rg 48 ${boxY} 516 ${boxH} re f`);
  ops.push(`0.88 0.90 0.93 RG 0.5 w 48 ${boxY} 516 ${boxH} re S`);

  let y = 666 - 18;
  for (const [label, value] of spec.meta) {
    ops.push("0.38 0.41 0.47 rg");
    ops.push(`BT /F2 9.5 Tf 60 ${y} Td (` + pdfEscape(label) + ") Tj ET");
    ops.push("0.10 0.12 0.16 rg");
    ops.push(`BT /F1 9.5 Tf 172 ${y} Td (` + pdfEscape(value) + ") Tj ET");
    y -= 18;
  }

  // Body paragraphs
  y = boxY - 28;
  ops.push("0.14 0.16 0.20 rg");
  for (const line of spec.paragraphs) {
    if (line === "") {
      y -= 9;
      continue;
    }
    const isLead = /^\d+\.|^IN WITNESS/.test(line);
    ops.push(
      `BT ${isLead ? "/F2" : "/F1"} 10.2 Tf 48 ${y} Td (` +
        pdfEscape(line) +
        ") Tj ET",
    );
    y -= 16;
  }

  // Signature rule on final page
  if (pageIndex === SAMPLE_PAGES.length - 1) {
    ops.push("0.75 0.78 0.82 RG 0.6 w 48 160 m 260 160 l S");
    ops.push("0.75 0.78 0.82 RG 0.6 w 310 160 m 564 160 l S");
  }

  // Footer
  ops.push("0.86 0.88 0.91 RG 0.5 w 48 68 m 564 68 l S");
  ops.push("0.45 0.48 0.54 rg");
  ops.push("BT /F1 8.5 Tf 48 50 Td (" + pdfEscape(spec.footer) + ") Tj ET");

  return ops.join("\n");
}

let cachedPdf: Uint8Array | null = null;

export function getSamplePdfBytes(): Uint8Array {
  if (cachedPdf) return cachedPdf.slice();

  const objects: string[] = [];
  // 1: Catalog, 2: Pages, 3: Helvetica, 4: Helvetica-Bold
  const pageCount = SAMPLE_PAGES.length;
  const pageObjIds: number[] = [];

  objects.push("<< /Type /Catalog /Pages 2 0 R >>");
  objects.push(""); // placeholder for Pages object (id 2)
  objects.push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
  objects.push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>");

  for (let i = 0; i < pageCount; i++) {
    const stream = buildPageStream(SAMPLE_PAGES[i], i);
    const contentId = objects.length + 1;
    objects.push(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
    const pageId = objects.length + 1;
    pageObjIds.push(pageId);
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R >>`,
    );
  }

  objects[1] = `<< /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageCount} >>`;

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];

  for (let i = 0; i < objects.length; i++) {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  const bytes = new Uint8Array(pdf.length);
  for (let i = 0; i < pdf.length; i++) {
    bytes[i] = pdf.charCodeAt(i);
  }
  cachedPdf = bytes;
  return bytes.slice();
}
