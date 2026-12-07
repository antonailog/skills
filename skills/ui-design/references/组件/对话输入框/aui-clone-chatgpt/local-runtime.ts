// 代替 @assistant-ui/react 运行时的最小本地 state：线程是否在跑、输入框文字、附件、听写
import { useEffect, useRef, useState } from "react";

export type LocalAttachment = {
  id: string;
  name: string;
  type: "image" | "document" | "file";
  src?: string;
};

const TRANSCRIPT = "Summarize the review threads from this week";

function typeOf(file: File): LocalAttachment["type"] {
  if (file.type.startsWith("image/")) return "image";
  if (/pdf|text|word|document|markdown/.test(file.type)) return "document";
  return "file";
}

export function useLocalComposer() {
  const [text, setText] = useState("");
  const [isRunning, setRunning] = useState(false);
  const [dictating, setDictating] = useState(false);
  const [attachments, setAttachments] = useState<LocalAttachment[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const isEmpty = text.trim() === "" && attachments.length === 0;

  return {
    text,
    setText,
    isRunning,
    isEmpty,
    dictating,
    attachments,
    fileInput,
    /** ComposerPrimitive.Send：清空输入和附件，进入生成中约 3 秒 */
    send() {
      if (isRunning || isEmpty) return;
      attachments.forEach((a) => a.src && URL.revokeObjectURL(a.src));
      setText("");
      setAttachments([]);
      setRunning(true);
      timer.current = setTimeout(() => setRunning(false), 3000);
    },
    /** ComposerPrimitive.Cancel */
    cancel() {
      clearTimeout(timer.current);
      setRunning(false);
    },
    /** ComposerPrimitive.Dictate / StopDictation：停止时把一段示例转写填进输入框 */
    dictate() {
      setDictating(true);
    },
    stopDictation() {
      setDictating(false);
      setText((t) => (t ? `${t} ${TRANSCRIPT}` : TRANSCRIPT));
    },
    /** ComposerPrimitive.AddAttachment */
    addAttachment() {
      fileInput.current?.click();
    },
    addFiles(files: FileList | null) {
      if (!files) return;
      const next = Array.from(files).map((file) => ({
        id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 7)}`,
        name: file.name,
        type: typeOf(file),
        src: file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined,
      }));
      setAttachments((list) => [...list, ...next]);
    },
    removeAttachment(id: string) {
      setAttachments((list) => {
        const hit = list.find((a) => a.id === id);
        if (hit?.src) URL.revokeObjectURL(hit.src);
        return list.filter((a) => a.id !== id);
      });
    },
  };
}

export type LocalComposer = ReturnType<typeof useLocalComposer>;

/** AttachmentPrimitive.unstable_Thumb 显示的是扩展名 */
export function extOf(name: string) {
  const i = name.lastIndexOf(".");
  return i > 0 ? name.slice(i) : "";
}
