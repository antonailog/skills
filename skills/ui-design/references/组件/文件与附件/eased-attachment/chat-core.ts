"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type AttachmentStatus = "uploading" | "done" | "error";

export type Attachment = {
  id: string;
  name: string;
  kind: "image" | "file";
  mediaType?: string;
  size?: number;
  url?: string;
  previewUrl?: string;
  status?: AttachmentStatus;
  /** 0..1 while uploading; omit for indeterminate spinner ring. */
  progress?: number;
  error?: string;
  file?: File;
};

export type UploadFn = (
  file: File,
  opts: { onProgress: (progress: number) => void; signal: AbortSignal },
) => Promise<{ url?: string }>;

export function fileTypeLabel(a: Pick<Attachment, "name" | "mediaType" | "kind">): string {
  const dot = a.name.lastIndexOf(".");
  if (dot > 0 && dot < a.name.length - 1) {
    const ext = a.name.slice(dot + 1).toUpperCase();
    if (ext.length <= 5) return ext;
  }
  if (a.mediaType) {
    const sub = a.mediaType.split("/")[1]?.split("+")[0]?.toUpperCase();
    if (sub && sub.length <= 5) return sub;
  }
  return a.kind === "image" ? "IMG" : "FILE";
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(bytes < 10_240 ? 1 : 0)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}

export function useAttachments({
  upload,
  defaultValue = [],
  maxSize = 20_000_000,
}: {
  upload?: UploadFn;
  defaultValue?: Attachment[];
  maxSize?: number;
}) {
  const [attachments, setAttachments] = useState<Attachment[]>(defaultValue);
  const controllers = useRef(new Map<string, AbortController>());
  const objectUrls = useRef(new Map<string, string>());

  const update = useCallback((id: string, patch: Partial<Attachment>) => {
    setAttachments((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }, []);

  const runUpload = useCallback(
    (id: string, file: File) => {
      if (!upload) {
        update(id, { status: "done", progress: 1 });
        return;
      }
      controllers.current.get(id)?.abort();
      const ctrl = new AbortController();
      controllers.current.set(id, ctrl);
      update(id, { status: "uploading", progress: 0, error: undefined });

      upload(file, {
        signal: ctrl.signal,
        onProgress: (p) => {
          if (!ctrl.signal.aborted) {
            update(id, { progress: Math.max(0, Math.min(1, p)) });
          }
        },
      })
        .then((res) => {
          if (ctrl.signal.aborted) return;
          controllers.current.delete(id);
          update(id, { status: "done", progress: 1, url: res.url });
        })
        .catch((err: unknown) => {
          if (ctrl.signal.aborted) return;
          controllers.current.delete(id);
          const message = err instanceof Error ? err.message : "Upload failed";
          update(id, { status: "error", error: message });
        });
    },
    [upload, update],
  );

  const add = useCallback(
    (files: File[]) => {
      const created: { id: string; file: File; tooLarge: boolean }[] = [];
      const nextItems: Attachment[] = files.map((file) => {
        const id = `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        const isImg = file.type.startsWith("image/");
        const tooLarge = file.size > maxSize;
        let previewUrl: string | undefined;
        if (isImg) {
          previewUrl = URL.createObjectURL(file);
          objectUrls.current.set(id, previewUrl);
        }
        created.push({ id, file, tooLarge });
        return {
          id,
          name: file.name,
          kind: isImg ? "image" : "file",
          mediaType: file.type || undefined,
          size: file.size,
          previewUrl,
          file,
          status: tooLarge ? "error" : "uploading",
          progress: tooLarge ? undefined : 0,
          error: tooLarge ? `Exceeds ${formatBytes(maxSize)}` : undefined,
        };
      });

      setAttachments((prev) => [...prev, ...nextItems]);
      for (const entry of created) {
        if (!entry.tooLarge) runUpload(entry.id, entry.file);
      }
    },
    [maxSize, runUpload],
  );

  const addCustom = useCallback((item: Attachment) => {
    setAttachments((prev) => [...prev, item]);
  }, []);

  const remove = useCallback((id: string) => {
    controllers.current.get(id)?.abort();
    controllers.current.delete(id);
    const url = objectUrls.current.get(id);
    if (url) {
      URL.revokeObjectURL(url);
      objectUrls.current.delete(id);
    }
    setAttachments((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const retry = useCallback(
    (id: string) => {
      const found = attachments.find((a) => a.id === id);
      if (found?.file) {
        runUpload(id, found.file);
      }
    },
    [attachments, runUpload],
  );

  const reset = useCallback(
    (items: Attachment[]) => {
      controllers.current.forEach((c) => c.abort());
      controllers.current.clear();
      setAttachments(items);
    },
    [],
  );

  useEffect(() => {
    const ctrls = controllers.current;
    const urls = objectUrls.current;
    return () => {
      ctrls.forEach((c) => c.abort());
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  return { attachments, add, addCustom, remove, retry, update, reset };
}
