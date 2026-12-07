"use client";

import { cn } from "@/lib/utils";
import {
  Children,
  cloneElement,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";

type FileUploadContextValue = {
  isDragging: boolean;
  inputRef: React.RefObject<HTMLInputElement | null>;
  portalContainer?: HTMLElement | null;
  multiple?: boolean;
  disabled?: boolean;
};

const FileUploadContext = createContext<FileUploadContextValue | null>(null);

export type FileUploadProps = {
  onFilesAdded: (files: File[]) => void;
  children: React.ReactNode;
  multiple?: boolean;
  accept?: string;
  disabled?: boolean;
  /** 候选页隔离用：把原本挂在 window 上的拖拽监听与 document.body Portal 限定到卡片容器内 */
  containerRef?: React.RefObject<HTMLElement | null>;
  /** 演示用：手动切换拖拽浮层显隐，方便无需系统拖文件即可预览 Portal 浮层 */
  forceDragging?: boolean;
};

function FileUpload({
  onFilesAdded,
  children,
  multiple = true,
  accept,
  disabled = false,
  containerRef,
  forceDragging = false,
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [portalContainer, setPortalContainer] = useState<HTMLElement | null>(null);
  const dragCounter = useRef(0);

  const handleFiles = useCallback(
    (files: FileList) => {
      const newFiles = Array.from(files);
      if (multiple) {
        onFilesAdded(newFiles);
      } else {
        onFilesAdded(newFiles.slice(0, 1));
      }
    },
    [multiple, onFilesAdded],
  );

  useEffect(() => {
    const target = containerRef?.current;
    setPortalContainer(target ?? null);
    if (!target) return;

    const handleDrag = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
    };

    const handleDragIn = (e: DragEvent) => {
      handleDrag(e);
      dragCounter.current++;
      if (e.dataTransfer?.items.length) setIsDragging(true);
    };

    const handleDragOut = (e: DragEvent) => {
      handleDrag(e);
      dragCounter.current--;
      if (dragCounter.current <= 0) {
        dragCounter.current = 0;
        setIsDragging(false);
      }
    };

    const handleDrop = (e: DragEvent) => {
      handleDrag(e);
      setIsDragging(false);
      dragCounter.current = 0;
      if (e.dataTransfer?.files.length) {
        handleFiles(e.dataTransfer.files);
      }
    };

    target.addEventListener("dragenter", handleDragIn);
    target.addEventListener("dragleave", handleDragOut);
    target.addEventListener("dragover", handleDrag);
    target.addEventListener("drop", handleDrop);

    return () => {
      target.removeEventListener("dragenter", handleDragIn);
      target.removeEventListener("dragleave", handleDragOut);
      target.removeEventListener("dragover", handleDrag);
      target.removeEventListener("drop", handleDrop);
    };
  }, [handleFiles, containerRef]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.length) {
      handleFiles(e.target.files);
      e.target.value = "";
    }
  };

  return (
    <FileUploadContext.Provider
      value={{
        isDragging: isDragging || forceDragging,
        inputRef,
        portalContainer,
        multiple,
        disabled,
      }}
    >
      <input
        type="file"
        ref={inputRef}
        onChange={handleFileSelect}
        className="hidden"
        multiple={multiple}
        accept={accept}
        aria-hidden
        disabled={disabled}
      />
      {children}
    </FileUploadContext.Provider>
  );
}

export type FileUploadTriggerProps = React.ComponentPropsWithoutRef<"button"> & {
  asChild?: boolean;
};

function FileUploadTrigger({
  asChild = false,
  className,
  children,
  ...props
}: FileUploadTriggerProps) {
  const context = useContext(FileUploadContext);
  const handleClick = () => context?.inputRef.current?.click();

  if (asChild) {
    const child = Children.only(children) as React.ReactElement<
      React.HTMLAttributes<HTMLElement>
    >;
    return cloneElement(child, {
      ...props,
      role: "button",
      className: cn(className, child.props.className),
      onClick: (e: React.MouseEvent) => {
        e.stopPropagation();
        handleClick();
        child.props.onClick?.(e as React.MouseEvent<HTMLElement>);
      },
    });
  }

  return (
    <button type="button" className={className} onClick={handleClick} {...props}>
      {children}
    </button>
  );
}

type FileUploadContentProps = React.HTMLAttributes<HTMLDivElement>;

function FileUploadContent({ className, ...props }: FileUploadContentProps) {
  const context = useContext(FileUploadContext);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  if (!context?.isDragging || !mounted || context?.disabled) {
    return null;
  }

  const target = context.portalContainer ?? document.body;
  const isScoped = Boolean(context.portalContainer);

  const content = (
    <div
      className={cn(
        "bg-background/80 z-30 flex items-center justify-center backdrop-blur-sm",
        isScoped ? "absolute inset-0" : "fixed inset-0 z-50",
        "animate-in fade-in-0 slide-in-from-bottom-10 zoom-in-90 duration-150",
        className,
      )}
      {...props}
    />
  );

  return createPortal(content, target);
}

export { FileUpload, FileUploadTrigger, FileUploadContent };
