// 来源: https://elements.ai-sdk.dev/components/attachments | 许可证: Apache-2.0 (vercel/ai-elements)
// 移植说明: 内联声明 Vercel AI SDK 的 FileUIPart / SourceDocumentUIPart 类型；演示 grid / inline(+HoverCard) / list 三布局与全部 6 类 MIME 归类。

import { useState } from "react";
import { RotateCcw, Trash2 } from "lucide-react";

import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";

import {
  Attachment,
  AttachmentEmpty,
  AttachmentHoverCard,
  AttachmentHoverCardContent,
  AttachmentHoverCardTrigger,
  AttachmentInfo,
  AttachmentPreview,
  AttachmentRemove,
  Attachments,
  getAttachmentLabel,
  getMediaCategory,
  type AttachmentData,
  type AttachmentVariant,
} from "./attachments";

const VARIANTS = [
  { key: "grid", label: "Grid 缩略图格" },
  { key: "inline", label: "Inline 胶囊 + HoverCard" },
  { key: "list", label: "List 详情列表" },
] as const;

function makePreviewSvg(from: string, to: string, accent: string, title: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="240" height="160" fill="url(#g)"/><circle cx="182" cy="44" r="22" fill="${accent}" opacity="0.9"/><path d="M0 118 Q64 76 128 106 T240 94 V160 H0Z" fill="#0f172a" opacity="0.32"/><path d="M0 134 Q82 104 156 126 T240 118 V160 H0Z" fill="#0f172a" opacity="0.52"/><text x="16" y="30" fill="#ffffff" fill-opacity="0.9" font-family="ui-sans-serif,system-ui" font-size="13" font-weight="600">${title}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const INITIAL_ATTACHMENTS: AttachmentData[] = [
  {
    id: "att-1",
    type: "file",
    filename: "mountain-sunrise.png",
    mediaType: "image/png",
    url: makePreviewSvg("#0ea5e9", "#1e3a8a", "#fde047", "Sunrise"),
  },
  {
    id: "att-2",
    type: "file",
    filename: "design-tokens-preview.webp",
    mediaType: "image/webp",
    url: makePreviewSvg("#8b5cf6", "#3b0764", "#f472b6", "Tokens"),
  },
  {
    id: "att-3",
    type: "file",
    filename: "quarterly-report.pdf",
    mediaType: "application/pdf",
    url: "",
  },
  {
    id: "att-4",
    type: "file",
    filename: "product-demo.mp4",
    mediaType: "video/mp4",
    url: "",
  },
  {
    id: "att-5",
    type: "file",
    filename: "interview-clip.mp3",
    mediaType: "audio/mpeg",
    url: "",
  },
  {
    id: "att-6",
    type: "source-document",
    sourceId: "src-1",
    title: "AI SDK v5 Release Notes",
    filename: "release-notes.html",
    mediaType: "text/html",
  },
  {
    id: "att-7",
    type: "file",
    filename: "weights-v2.bin",
    mediaType: "application/octet-stream".replace("application/", "binary/"),
    url: "",
  },
];

export default function VercelAiAttachmentsDemo() {
  const [variant, setVariant] = useState<AttachmentVariant>("inline");
  const [items, setItems] = useState<AttachmentData[]>(INITIAL_ATTACHMENTS);

  const handleRemove = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="mx-auto flex w-full max-w-[600px] flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        <div className="flex items-center gap-1.5">
          {items.length > 0 && (
            <Button
              size="xs"
              variant="outline"
              onClick={() => setItems([])}
            >
              <Trash2 className="size-3" />
              清空看空态
            </Button>
          )}
          {items.length < INITIAL_ATTACHMENTS.length && (
            <Button
              size="xs"
              variant="outline"
              onClick={() => setItems(INITIAL_ATTACHMENTS)}
            >
              <RotateCcw className="size-3" />
              恢复
            </Button>
          )}
        </div>
      </div>

      <div className="rounded-xl border bg-background p-4">
        {items.length === 0 ? (
          <AttachmentEmpty className="flex-col gap-2 py-8">
            <span>No attachments</span>
            <Button
              size="xs"
              variant="secondary"
              onClick={() => setItems(INITIAL_ATTACHMENTS)}
            >
              Restore 7 sample attachments
            </Button>
          </AttachmentEmpty>
        ) : (
          <>
            {variant === "inline" && (
              <p className="mb-3 text-xs text-muted-foreground">
                悬停任意胶囊触发 AttachmentHoverCard 大图 / 元信息预览，悬停后点击右侧 × 移除
              </p>
            )}
            <Attachments
              variant={variant}
              className={variant === "grid" ? "ml-0" : undefined}
            >
              {items.map((item) => {
                const category = getMediaCategory(item);
                const label = getAttachmentLabel(item);

                if (variant === "inline") {
                  return (
                    <AttachmentHoverCard key={item.id}>
                      <AttachmentHoverCardTrigger asChild>
                        <Attachment
                          data={item}
                          onRemove={() => handleRemove(item.id)}
                        >
                          <AttachmentPreview />
                          <AttachmentInfo />
                          <AttachmentRemove />
                        </Attachment>
                      </AttachmentHoverCardTrigger>
                      <AttachmentHoverCardContent className="max-w-xs">
                        <div className="space-y-2">
                          {category === "image" &&
                            item.type === "file" &&
                            item.url && (
                              <div className="overflow-hidden rounded-md border">
                                <img
                                  alt={label}
                                  className="max-h-44 w-60 object-cover"
                                  src={item.url}
                                />
                              </div>
                            )}
                          <div className="space-y-0.5 px-0.5">
                            <p className="truncate font-medium text-sm">{label}</p>
                            <p className="font-mono text-muted-foreground text-xs">
                              {category} · {item.mediaType || "unknown"}
                            </p>
                          </div>
                        </div>
                      </AttachmentHoverCardContent>
                    </AttachmentHoverCard>
                  );
                }

                return (
                  <Attachment
                    key={item.id}
                    data={item}
                    onRemove={() => handleRemove(item.id)}
                  >
                    <AttachmentPreview />
                    <AttachmentInfo showMediaType={variant === "list"} />
                    <AttachmentRemove />
                  </Attachment>
                );
              })}
            </Attachments>
          </>
        )}
      </div>
    </div>
  );
}
