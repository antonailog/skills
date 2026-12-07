// 移植：替代 "ai" 包里用到的三个类型（字段照 AI SDK v5）
export type ChatStatus = "submitted" | "streaming" | "ready" | "error"

export type FileUIPart = {
  type: "file"
  mediaType: string
  filename?: string
  url: string
}

export type SourceDocumentUIPart = {
  type: "source-document"
  sourceId: string
  mediaType: string
  title: string
  filename?: string
}
