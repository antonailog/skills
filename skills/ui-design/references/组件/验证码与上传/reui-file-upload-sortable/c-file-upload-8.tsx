"use client";

import { useCallback, useEffect, useImperativeHandle, useRef, useState, type RefObject } from "react";
import { CircleAlert, CircleX, CloudUpload, GripVertical, Image as ImageIcon, X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import { Alert, AlertDescription, AlertTitle, Card, CardContent, Progress } from "./primitives";
import { Sortable, SortableItem, SortableItemHandle } from "./sortable";

interface ImageFile {
  id: string;
  file: File;
  preview: string;
  progress: number;
  status: "uploading" | "completed" | "error";
  error?: string;
}

type SortableImage = {
  id: string;
  src: string;
  alt: string;
  type: "default" | "uploaded";
};

export interface SortableGalleryHandle {
  addImages: (files: File[]) => void;
  reset: () => void;
}

interface ImageUploadProps {
  maxFiles?: number;
  maxSize?: number;
  accept?: string;
  className?: string;
  onImagesChange?: (images: ImageFile[]) => void;
  onUploadComplete?: (images: ImageFile[]) => void;
  onOrderChange?: (ids: string[]) => void;
  actionsRef?: RefObject<SortableGalleryHandle | null>;
}

function makeMonochromePhoto(label: string, tone1: string, tone2: string, shape: "arch" | "prism" | "ring" | "ridge" | "grid") {
  const art =
    shape === "arch"
      ? `<rect x="58" y="34" width="84" height="114" rx="42" fill="white" fill-opacity="0.22"/><circle cx="100" cy="82" r="22" fill="white" fill-opacity="0.3"/>`
      : shape === "prism"
        ? `<polygon points="100,28 162,144 38,144" fill="white" fill-opacity="0.22"/><polygon points="100,58 140,144 60,144" fill="white" fill-opacity="0.24"/>`
        : shape === "ring"
          ? `<circle cx="100" cy="92" r="46" fill="none" stroke="white" stroke-opacity="0.34" stroke-width="13"/><circle cx="100" cy="92" r="19" fill="white" fill-opacity="0.22"/>`
          : shape === "ridge"
            ? `<path d="M0 144 L56 80 L102 122 L144 66 L200 144 L200 200 L0 200 Z" fill="white" fill-opacity="0.24"/>`
            : `<g stroke="white" stroke-opacity="0.24" stroke-width="2"><line x1="56" y1="24" x2="56" y2="160"/><line x1="100" y1="24" x2="100" y2="160"/><line x1="144" y1="24" x2="144" y2="160"/><line x1="24" y1="68" x2="176" y2="68"/><line x1="24" y1="114" x2="176" y2="114"/></g>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${tone1}"/><stop offset="100%" stop-color="${tone2}"/></linearGradient></defs><rect width="200" height="200" fill="url(#g)"/>${art}<text x="100" y="182" text-anchor="middle" fill="white" fill-opacity="0.88" font-family="ui-monospace,monospace" font-size="14" font-weight="600">${label}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const DEFAULT_IMAGES: SortableImage[] = [
  { id: "default-1", src: makeMonochromePhoto("VIEW 01", "#27272a", "#52525b", "arch"), alt: "Product view 1", type: "default" },
  { id: "default-2", src: makeMonochromePhoto("VIEW 02", "#3f3f46", "#71717a", "prism"), alt: "Product view 2", type: "default" },
  { id: "default-3", src: makeMonochromePhoto("VIEW 03", "#18181b", "#52525b", "ring"), alt: "Product view 3", type: "default" },
  { id: "default-4", src: makeMonochromePhoto("VIEW 04", "#52525b", "#a1a1aa", "ridge"), alt: "Product view 4", type: "default" },
  { id: "default-5", src: makeMonochromePhoto("VIEW 05", "#27272a", "#71717a", "grid"), alt: "Product view 5", type: "default" },
];

export function SortableImageUpload({
  maxFiles = 5,
  maxSize = 10 * 1024 * 1024,
  accept = "image/*",
  className,
  onImagesChange,
  onUploadComplete,
  onOrderChange,
  actionsRef,
}: ImageUploadProps) {
  const [images, setImages] = useState<ImageFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [allImages, setAllImages] = useState<SortableImage[]>(DEFAULT_IMAGES);
  const intervalsRef = useRef<Set<ReturnType<typeof setInterval>>>(new Set());

  useEffect(() => {
    const intervals = intervalsRef.current;
    return () => {
      intervals.forEach((id) => clearInterval(id));
      intervals.clear();
    };
  }, []);

  const createSortableImage = useCallback(
    (imageFile: ImageFile): SortableImage => ({
      id: imageFile.id,
      src: imageFile.preview,
      alt: imageFile.file.name,
      type: "uploaded",
    }),
    [],
  );

  const simulateUpload = useCallback(
    (imageFile: ImageFile) => {
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.random() * 20 + 8;
        if (progress >= 100) {
          progress = 100;
          clearInterval(interval);
          intervalsRef.current.delete(interval);

          setImages((prev) => {
            const updated = prev.map((img) =>
              img.id === imageFile.id ? { ...img, progress: 100, status: "completed" as const } : img,
            );
            if (updated.every((img) => img.status === "completed")) {
              onUploadComplete?.(updated);
            }
            return updated;
          });
        } else {
          setImages((prev) => prev.map((img) => (img.id === imageFile.id ? { ...img, progress } : img)));
        }
      }, 120);
      intervalsRef.current.add(interval);
    },
    [onUploadComplete],
  );

  const addImages = useCallback(
    (files: FileList | File[]) => {
      const newImages: ImageFile[] = [];
      const newErrors: string[] = [];

      Array.from(files).forEach((file) => {
        if (!file.type.startsWith("image/")) {
          newErrors.push(`${file.name}: File must be an image`);
          return;
        }
        if (file.size > maxSize) {
          newErrors.push(`${file.name}: File size must be less than ${(maxSize / 1024 / 1024).toFixed(1)}MB`);
          return;
        }
        if (images.length + newImages.length >= maxFiles) {
          newErrors.push(`${file.name}: Maximum ${maxFiles} files allowed`);
          return;
        }

        newImages.push({
          id: `${Date.now()}-${Math.random()}`,
          file,
          preview: URL.createObjectURL(file),
          progress: 0,
          status: "uploading",
        });
      });

      if (newErrors.length > 0) {
        setErrors((prev) => [...prev, ...newErrors]);
      }

      if (newImages.length > 0) {
        const updatedImages = [...images, ...newImages];
        setImages(updatedImages);
        onImagesChange?.(updatedImages);

        const newSortableImages = newImages.map(createSortableImage);
        setAllImages((prev) => [...prev, ...newSortableImages]);

        newImages.forEach((imageFile) => {
          simulateUpload(imageFile);
        });
      }
    },
    [images, maxSize, maxFiles, onImagesChange, createSortableImage, simulateUpload],
  );

  const reset = useCallback(() => {
    intervalsRef.current.forEach((id) => clearInterval(id));
    intervalsRef.current.clear();
    images.forEach((img) => URL.revokeObjectURL(img.preview));
    setImages([]);
    setErrors([]);
    setAllImages(DEFAULT_IMAGES);
  }, [images]);

  useImperativeHandle(actionsRef, () => ({ addImages, reset }), [addImages, reset]);

  const removeImage = useCallback(
    (id: string) => {
      setAllImages((prev) => prev.filter((img) => img.id !== id));
      const uploadedImage = images.find((img) => img.id === id);
      if (uploadedImage) {
        URL.revokeObjectURL(uploadedImage.preview);
        setImages((prev) => prev.filter((img) => img.id !== id));
      }
    },
    [images],
  );

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
      const files = e.dataTransfer.files;
      if (files.length > 0) {
        addImages(files);
      }
    },
    [addImages],
  );

  const openFileDialog = useCallback(() => {
    const input = document.createElement("input");
    input.type = "file";
    input.multiple = true;
    input.accept = accept;
    input.onchange = (e) => {
      const target = e.target as HTMLInputElement;
      if (target.files) {
        addImages(target.files);
      }
    };
    input.click();
  }, [accept, addImages]);

  const formatBytesLocal = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  return (
    <div className={cn("w-full max-w-2xl", className)}>
      <div className="mb-4 text-center">
        <p className="text-sm text-muted-foreground">
          Upload up to {maxFiles} images (JPG, PNG, GIF, WebP, max {formatBytesLocal(maxSize)} each). <br />
          Drag and drop images to reorder.
          {images.length > 0 && ` ${images.length}/${maxFiles} uploaded.`}
        </p>
      </div>

      <div className="mb-5">
        <Sortable
          value={allImages.map((item) => item.id)}
          onValueChange={(newItemIds) => {
            const newAllImages = newItemIds
              .map((itemId) => {
                const existingImage = allImages.find((img) => img.id === itemId);
                if (existingImage) return existingImage;
                const uploadedImage = images.find((img) => img.id === itemId);
                if (uploadedImage) return createSortableImage(uploadedImage);
                return null;
              })
              .filter((item): item is SortableImage => item !== null);

            setAllImages(newAllImages);
            onOrderChange?.(newAllImages.map((img) => img.alt));
            toast.success("Images reordered successfully!", { duration: 2500 });
          }}
          getItemValue={(item) => item}
          strategy="grid"
          className="grid auto-rows-fr grid-cols-5 gap-2.5"
        >
          {allImages.map((item) => (
            <SortableItem key={item.id} value={item.id}>
              <div className="group/item relative flex shrink-0 items-center justify-center rounded-md border border-border bg-accent/50 shadow-none transition-all duration-200 hover:z-10 hover:bg-accent/70 data-[dragging=true]:z-50">
                <img
                  src={item.src}
                  className="pointer-events-none h-[108px] w-full rounded-md object-cover"
                  alt={item.alt}
                />

                <SortableItemHandle className="absolute start-1.5 top-1.5 cursor-grab opacity-0 transition-opacity group-hover/item:opacity-100 active:cursor-grabbing">
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label={`Reorder ${item.alt}`}
                    className="size-6 rounded-full bg-background/90 dark:bg-zinc-800 hover:dark:bg-zinc-700"
                  >
                    <GripVertical className="size-3.5" />
                  </Button>
                </SortableItemHandle>

                <Button
                  onClick={() => removeImage(item.id)}
                  variant="outline"
                  size="icon"
                  aria-label={`Remove ${item.alt}`}
                  className="absolute end-1.5 top-1.5 size-6 rounded-full bg-background/90 opacity-0 shadow-sm transition-opacity group-hover/item:opacity-100 dark:bg-zinc-800 hover:dark:bg-zinc-700"
                >
                  <X className="size-3.5" />
                </Button>
              </div>
            </SortableItem>
          ))}
        </Sortable>
      </div>

      <Card
        className={cn(
          "rounded-md border-dashed shadow-none transition-colors",
          isDragging ? "border-primary bg-primary/5" : "border-muted-foreground/25 hover:border-muted-foreground/50",
        )}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <CardContent className="py-5 text-center">
          <div className="mx-auto mb-3 flex size-[32px] items-center justify-center rounded-full border border-border">
            <CloudUpload className="size-4" />
          </div>
          <h3 className="mb-0.5 text-sm font-medium text-foreground">Choose a file or drag &amp; drop here.</h3>
          <span className="mb-3 block text-xs font-normal text-muted-foreground">
            JPEG, PNG, up to {formatBytesLocal(maxSize)}.
          </span>
          <Button size="sm" onClick={openFileDialog}>
            Browse File
          </Button>
        </CardContent>
      </Card>

      {images.length > 0 && (
        <div className="mt-5 space-y-2.5">
          {images.map((imageFile) => (
            <Card key={imageFile.id} className="rounded-md shadow-none">
              <CardContent className="flex items-center gap-2.5 p-2.5">
                <div className="flex size-[32px] shrink-0 items-center justify-center rounded-md border border-border">
                  <ImageIcon className="size-4 text-muted-foreground" />
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <div className="flex w-full items-center justify-between gap-2.5">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="truncate text-xs leading-none font-medium text-foreground">
                        {imageFile.file.name}
                      </span>
                      <span className="shrink-0 text-xs leading-none font-normal text-muted-foreground">
                        {formatBytesLocal(imageFile.file.size)}
                      </span>
                      {imageFile.status === "uploading" && (
                        <p className="shrink-0 text-xs text-muted-foreground">
                          Uploading... {Math.round(imageFile.progress)}%
                        </p>
                      )}
                    </div>
                    <Button
                      onClick={() => removeImage(imageFile.id)}
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove ${imageFile.file.name}`}
                      className="size-6 shrink-0"
                    >
                      <CircleX className="size-3.5" />
                    </Button>
                  </div>

                  <Progress
                    value={imageFile.progress}
                    className="h-1 transition-all duration-300 [&>div]:bg-zinc-950 dark:[&>div]:bg-zinc-50"
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {errors.length > 0 && (
        <Alert variant="destructive" className="mt-4">
          <CircleAlert />
          <AlertTitle>File upload error(s)</AlertTitle>
          <AlertDescription>
            {errors.map((error, index) => (
              <p key={index} className="last:mb-0">
                {error}
              </p>
            ))}
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
