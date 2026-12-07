// https://ui.tinkererslabs.com/docs/components/docx-viewer/ | License: MIT (Tinkerers-Labs/mischief-ui)
// 完整保留原作 DocxViewer 的 DOMParser → ALLOWED_TAGS/ALLOWED_ATTRIBUTES → 安全 URL 过滤 → React 元素树防 XSS 渲染管线、转换警告区与加载/错误态；
// 因环境未安装 mammoth，演示通过原作原生支持的 result / converter 接口注入含标题、表格、引用、内嵌图与恶意标签（验证实时剥离）的文档结果。

import { useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { DocxViewer, type DocxConverter, type DocxResult } from "./docx-viewer";

const SAMPLE_RESULT: DocxResult = {
  html: `
    <h1>Master Services Agreement</h1>
    <p>This agreement (<strong>MSA-2026-0418</strong>) governs cloud platform engineering and design systems work between <em>Studio Meridian LLC</em> and <em>Northwind Systems Inc.</em></p>
    <script>window.__xss = true;</script>
    <iframe src="https://evil.example/embed"></iframe>
    <h2>1. Deliverables &amp; Milestones</h2>
    <ul>
      <li>Component architecture audit and <code>tokens.css</code> specification</li>
      <li>Interactive document preview pipeline with zero <code>dangerouslySetInnerHTML</code></li>
      <li>Security review &amp; accessibility conformance report (<a href="https://www.w3.org/WAI/WCAG22/quickref/">WCAG 2.2 AA</a>)</li>
    </ul>
    <blockquote>All undisputed invoices are due within <strong>Net 30 days</strong> of receipt. Unapproved links like <a href="javascript:alert(1)">unsafe protocol</a> have their <code>href</code> stripped automatically.</blockquote>
    <h3>Fee Schedule</h3>
    <table>
      <thead>
        <tr><th>Phase</th><th>Scope</th><th>Fee (USD)</th></tr>
      </thead>
      <tbody>
        <tr><td>Phase 1</td><td>Discovery &amp; Design Tokens</td><td>$14,000</td></tr>
        <tr><td>Phase 2</td><td>Core Component Implementation</td><td>$28,500</td></tr>
        <tr><td colspan="2"><strong>Total Fixed Estimate</strong></td><td><strong>$42,500</strong></td></tr>
      </tbody>
    </table>
    <p>Approval workflow:</p>
    <ol>
      <li>Deliverable submitted to shared staging workspace</li>
      <li>Customer review within ten (10) business days</li>
      <li>Written sign-off triggers milestone invoicing</li>
    </ol>
  `,
  messages: [
    'Unrecognised paragraph style: "CalloutNote" (Style ID: CalloutNote) — fell back to normal paragraph.',
    'Dropped disallowed elements during sanitization: <script>, <iframe>, and unsafe javascript: URL.',
  ],
};

const VARIANTS = [
  { key: "ready", label: "文档 + 白名单净化" },
  { key: "loading", label: "延迟加载态" },
  { key: "error", label: "转换报错态" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function Demo() {
  const [variant, setVariant] = useState<Variant>("ready");
  const [showWarnings, setShowWarnings] = useState(true);
  const [replayKey, setReplayKey] = useState(0);

  const dummySource = useMemo(() => new ArrayBuffer(16), []);

  const slowConverter = useMemo<DocxConverter>(() => {
    return async () => {
      await new Promise((resolve) => setTimeout(resolve, 900));
      return SAMPLE_RESULT;
    };
  }, []);

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

        {variant === "ready" && (
          <Button
            variant="outline"
            size="xs"
            onClick={() => setShowWarnings((w) => !w)}
          >
            {showWarnings ? "隐藏转换警告" : "显示转换警告"}
          </Button>
        )}

        {variant === "loading" && (
          <Button
            variant="outline"
            size="xs"
            onClick={() => setReplayKey((k) => k + 1)}
          >
            <RotateCcw className="size-3" />
            重放加载
          </Button>
        )}
      </div>

      {variant === "ready" && (
        <DocxViewer
          result={SAMPLE_RESULT}
          showWarnings={showWarnings}
          label="Master Services Agreement"
        />
      )}

      {variant === "loading" && (
        <DocxViewer
          key={`loading-${replayKey}`}
          source={dummySource}
          converter={slowConverter}
          showWarnings={showWarnings}
          loadingLabel="Reading the document…"
        />
      )}

      {variant === "error" && (
        <DocxViewer source={dummySource} label="Missing Mammoth Demo" />
      )}
    </div>
  );
}
