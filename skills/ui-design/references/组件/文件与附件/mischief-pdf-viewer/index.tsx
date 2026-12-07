// https://ui.tinkererslabs.com/docs/components/pdf-viewer/ | License: MIT (Tinkerers-Labs/mischief-ui)
// 保留原作 PdfViewer（pdfjs-dist 按需动态加载 + Canvas 逐页渲染 + 120ms 防闪烁延迟 + 翻页与缩放栏 + 错误告警态）；
// 离线内嵌真实 3 页 PDF 1.4 字节流（Master Services Agreement），通过 pdfjs-dist 原生解析渲染，并提供加载态与错误态切换。

import { useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { PdfViewer, type PdfLoader } from "./pdf-viewer";
import { getSamplePdfBytes } from "./sample-pdf";

const VARIANTS = [
  { key: "ready", label: "PDF 阅读（3 页）" },
  { key: "loading", label: "延迟加载态" },
  { key: "error", label: "解析错误态" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function Demo() {
  const [variant, setVariant] = useState<Variant>("ready");
  const [replayKey, setReplayKey] = useState(0);

  const sampleBuffer = useMemo(() => {
    const bytes = getSamplePdfBytes();
    return bytes.buffer.slice(
      bytes.byteOffset,
      bytes.byteOffset + bytes.byteLength,
    ) as ArrayBuffer;
  }, []);

  const slowLoader = useMemo<PdfLoader>(() => {
    return async () => {
      await new Promise((resolve) => setTimeout(resolve, 1100));
      const pdfjs = await import("pdfjs-dist");
      // @ts-expect-error -- side-effect worker registration
      await import("pdfjs-dist/build/pdf.worker.min.mjs");
      const task = pdfjs.getDocument({
        data: getSamplePdfBytes(),
        verbosity: 0,
      });
      const pdf = await task.promise;
      return {
        pageCount: pdf.numPages,
        destroy: () => void task.destroy(),
        async getPage(pageNumber) {
          const page = await pdf.getPage(pageNumber);
          const viewport = page.getViewport({ scale: 1 });
          return {
            width: viewport.width,
            height: viewport.height,
            async render(canvas, scale) {
              const scaled = page.getViewport({ scale });
              const context = canvas.getContext("2d");
              if (!context) return;
              canvas.width = scaled.width;
              canvas.height = scaled.height;
              await page.render({
                canvas,
                canvasContext: context,
                viewport: scaled,
              }).promise;
            },
          };
        },
      };
    };
  }, []);

  const failingLoader = useMemo<PdfLoader>(() => {
    return async () => {
      throw new Error(
        "Invalid PDF structure: unable to read cross-reference table.",
      );
    };
  }, []);

  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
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
        <PdfViewer
          key="ready"
          className="w-full"
          source={sampleBuffer}
          defaultScale={0.85}
          label="Master Services Agreement"
        />
      )}

      {variant === "loading" && (
        <PdfViewer
          key={`loading-${replayKey}`}
          className="w-full"
          source="delayed-demo.pdf"
          loader={slowLoader}
          defaultScale={0.85}
          label="Master Services Agreement"
          loadingLabel="Opening the document…"
        />
      )}

      {variant === "error" && (
        <PdfViewer
          key="error"
          className="w-full"
          source="corrupted.pdf"
          loader={failingLoader}
          label="Corrupted PDF"
        />
      )}
    </div>
  );
}
