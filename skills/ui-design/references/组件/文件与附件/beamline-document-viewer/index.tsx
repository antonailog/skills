// https://beamline.io/components/document-viewer | License: MIT (Beamline UI Free Sample, dprvda/beamline)
// 完整保留 Beamline DocumentViewer 原作源码、pdfjs-dist 渲染与文字层选区高亮、框选区域批注、缩略图轨、全文搜索与跳转、密码解锁、骨架屏/空态/错态与保存批注副本（onCommit）闭环；
// 补齐缺失的 look-prism 作用域令牌与 runtime 适配，并将 @radix-ui/* 统一映射到已安装的 radix-ui、移除 CSS Modules composes 与全局 / 快捷键。

import { useCallback, useMemo, useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { AppearanceProvider } from "./beamline/runtime/appearance";
import {
  DocumentViewer,
  type DocumentAnnotation,
  type DocumentImagePage,
} from "./beamline/components/document-viewer/document-viewer";
import { getSamplePdfBytes } from "./sample-pdf";
import "./beamline-tokens.css";

const VARIANTS = [
  { key: "pdf", label: "PDF 批注工作台" },
  { key: "images", label: "多图页面模式" },
  { key: "locked", label: "密码解锁态" },
  { key: "loading", label: "骨架加载" },
  { key: "empty", label: "空文档" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

const INITIAL_ANNOTATIONS: DocumentAnnotation[] = [
  {
    id: "ann-1",
    page: 1,
    kind: "text",
    quote: "Net 30 days",
    comment: "Confirm whether finance approved Net 30 or requested Net 45.",
    author: { name: "Elena Vance" },
    createdAt: "2h ago",
    tone: "accent",
  },
  {
    id: "ann-2",
    page: 1,
    kind: "area",
    rects: [{ x: 0.08, y: 0.16, width: 0.84, height: 0.115 }],
    comment: "Verify legal entity address and agreement number before signing.",
    author: { name: "Marcus Chen" },
    createdAt: "1h ago",
    tone: "warning",
  },
  {
    id: "ann-3",
    page: 2,
    kind: "text",
    quote: "SOC 2 Type II",
    comment: "Attestation report already shared in the security portal.",
    author: { name: "You" },
    createdAt: "35m ago",
    tone: "success",
    resolved: true,
  },
];

function makeSvgSlide(title: string, subtitle: string, accent: string, pageNum: number): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="440" viewBox="0 0 640 440">
    <rect width="640" height="440" fill="#ffffff"/>
    <rect width="640" height="8" fill="${accent}"/>
    <text x="44" y="64" font-family="system-ui,sans-serif" font-size="13" font-weight="600" fill="${accent}">DESIGN REVIEW DECK · SLIDE ${pageNum}</text>
    <text x="44" y="108" font-family="system-ui,sans-serif" font-size="28" font-weight="700" fill="#111318">${title}</text>
    <text x="44" y="138" font-family="system-ui,sans-serif" font-size="15" fill="#525866">${subtitle}</text>
    <rect x="44" y="172" width="260" height="190" rx="12" fill="#f4f5f8" stroke="#e2e5ec"/>
    <rect x="336" y="172" width="260" height="190" rx="12" fill="#f8f9fc" stroke="#e2e5ec"/>
    <rect x="64" y="198" width="120" height="14" rx="4" fill="${accent}" opacity="0.22"/>
    <rect x="64" y="226" width="210" height="10" rx="4" fill="#cbd1dc"/>
    <rect x="64" y="248" width="178" height="10" rx="4" fill="#d9dde6"/>
    <rect x="64" y="270" width="194" height="10" rx="4" fill="#d9dde6"/>
    <rect x="356" y="198" width="140" height="14" rx="4" fill="#111318" opacity="0.14"/>
    <rect x="356" y="228" width="216" height="110" rx="8" fill="${accent}" opacity="0.1"/>
    <text x="44" y="408" font-family="monospace" font-size="11" fill="#8b92a2">Confidential · Beamline Image Page Mode · ${pageNum} / 2</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const IMAGE_PAGES: DocumentImagePage[] = [
  {
    src: makeSvgSlide("Q2 Architecture Proposal", "Multi-region document rendering & annotation pipeline", "#4f46e5", 1),
    width: 640,
    height: 440,
    alt: "Slide 1: Q2 Architecture Proposal",
  },
  {
    src: makeSvgSlide("Performance Budget", "Lazy canvas rendering, sharp zoom swaps & text search", "#0ea5e9", 2),
    width: 640,
    height: 440,
    alt: "Slide 2: Performance Budget",
  },
];

export default function Demo() {
  const [variant, setVariant] = useState<Variant>("pdf");
  const [scopeEl, setScopeEl] = useState<HTMLDivElement | null>(null);
  const [annotations, setAnnotations] = useState<DocumentAnnotation[]>(INITIAL_ANNOTATIONS);
  const [commitFailNext, setCommitFailNext] = useState(false);

  const pdfBytes = useMemo(() => getSamplePdfBytes(), []);

  const handleCommit = useCallback(
    async (
      _marks: DocumentAnnotation[],
      phase: (p: "rendering" | "attaching") => void,
    ) => {
      phase("rendering");
      await new Promise((r) => setTimeout(r, 550));
      phase("attaching");
      await new Promise((r) => setTimeout(r, 450));
      if (commitFailNext) {
        setCommitFailNext(false);
        throw new Error("storage quota reached");
      }
      return { name: "MSA-2026-0418-marked.pdf" };
    },
    [commitFailNext],
  );

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        {variant === "locked" && (
          <span className="rounded-md bg-muted px-2 py-1 font-mono text-[11px] text-muted-foreground">
            解锁密码：beamline
          </span>
        )}
      </div>

      <div ref={setScopeEl} className="beamline-dv-scope w-full">
        <AppearanceProvider portalContainer={scopeEl} root={scopeEl}>
          {variant === "pdf" && (
            <DocumentViewer
              key="pdf"
              src={pdfBytes}
              title="Master Services Agreement.pdf"
              height={540}
              defaultThumbnails={true}
              defaultPanel={false}
              annotations={annotations}
              onAnnotationsChange={(next) => setAnnotations(next)}
              onCommit={handleCommit}
            />
          )}

          {variant === "images" && (
            <DocumentViewer
              key="images"
              pages={IMAGE_PAGES}
              title="Q2 Architecture Deck"
              height={500}
              defaultThumbnails={true}
              defaultPanel={false}
              defaultAnnotations={[
                {
                  id: "img-ann-1",
                  page: 1,
                  kind: "area",
                  rects: [{ x: 0.52, y: 0.39, width: 0.41, height: 0.43 }],
                  comment: "Update latency chart with production p95 numbers.",
                  author: { name: "You" },
                  createdAt: "Just now",
                  tone: "info",
                },
              ]}
            />
          )}

          {variant === "locked" && (
            <DocumentViewer
              key="locked"
              src="demo:locked"
              title="Board-Minutes-Q1.pdf"
              height={460}
              defaultThumbnails={false}
              defaultPanel={false}
            />
          )}

          {variant === "loading" && (
            <DocumentViewer
              key="loading"
              loading
              title="Annual-Report.pdf"
              height={420}
              defaultThumbnails={false}
              defaultPanel={false}
            />
          )}

          {variant === "empty" && (
            <DocumentViewer
              key="empty"
              src={null}
              height={360}
              defaultThumbnails={false}
              defaultPanel={false}
            />
          )}
        </AppearanceProvider>
      </div>
    </div>
  );
}
