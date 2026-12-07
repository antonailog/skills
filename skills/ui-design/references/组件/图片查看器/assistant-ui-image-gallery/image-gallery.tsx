"use client";

import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ExternalLinkIcon,
  ImageOffIcon,
  XIcon,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";
import { safeHref } from "./href";
import { clamp } from "./range";
import { field, ghostButton, mono } from "./surfaces";

export interface GalleryImage {
  id: string;
  src: string;
  alt: string;
  caption?: string | undefined;
  source?: { label?: string | undefined; url?: string | undefined } | undefined;
}

export interface ImageGalleryProps extends Omit<
  ComponentProps<"div">,
  "children"
> {
  images: readonly GalleryImage[];
  maxVisible?: number | undefined;
  onOpen?: ((id: string) => void) | undefined;
  /** Optional stage container so the shared lightbox renders inside the card frame. */
  portalContainer?: HTMLElement | null;
}

const keyForImage = (image: GalleryImage) => `${image.id}\u0000${image.src}`;

export function ImageGallery({
  images,
  maxVisible = 6,
  onOpen,
  portalContainer,
  className,
  ...props
}: ImageGalleryProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const previousRef = useRef<HTMLButtonElement | null>(null);
  const nextRef = useRef<HTMLButtonElement | null>(null);
  const index = images.findIndex((image) => image.id === activeId);
  if (activeId !== null && index === -1) setActiveId(null);
  const activeImage = index === -1 ? undefined : images[index];
  const sourceHref = safeHref(activeImage?.source?.url);
  const visibleCount = Math.floor(clamp(maxVisible, 1, images.length));
  const visibleImages = images.slice(0, visibleCount);

  const close = useCallback(() => {
    setActiveId(null);
    triggerRef.current?.focus();
  }, []);

  const show = useCallback(
    (nextIndex: number) => {
      const image = images[nextIndex];
      if (!image) return;
      const focused = document.activeElement;
      if (nextIndex === 0 && focused === previousRef.current) {
        nextRef.current?.focus();
      } else if (
        nextIndex === images.length - 1 &&
        focused === nextRef.current
      ) {
        previousRef.current?.focus();
      }
      setActiveId(image.id);
    },
    [images],
  );

  // Focus the dialog once opened by user click so scoped keyboard shortcuts work immediately.
  useEffect(() => {
    if (activeImage !== undefined) {
      dialogRef.current?.focus({ preventScroll: true });
    }
  }, [activeImage !== undefined]);

  const handleDialogKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
    } else if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      show(index - 1);
    } else if (event.key === "ArrowRight" && index < images.length - 1) {
      event.preventDefault();
      show(index + 1);
    }
  };

  const open = (nextIndex: number, trigger: HTMLButtonElement) => {
    const image = images[nextIndex];
    if (!image) return;
    triggerRef.current = trigger;
    setActiveId(image.id);
    onOpen?.(image.id);
  };

  const markFailed = (image: GalleryImage) => {
    const key = keyForImage(image);
    setFailedImages((current) =>
      current.has(key) ? current : new Set(current).add(key),
    );
  };

  if (images.length === 0) return null;

  const dialogNode = activeImage ? (
    <div
      className={cn(
        "inset-0 z-50 flex items-center justify-center p-3 sm:p-4",
        portalContainer ? "absolute" : "fixed",
      )}
    >
      <div
        aria-hidden="true"
        onClick={close}
        className="absolute inset-0 bg-black/50 backdrop-blur-[1px]"
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={`Image ${index + 1} of ${images.length}`}
        tabIndex={-1}
        onKeyDown={handleDialogKeyDown}
        className="relative z-10 grid w-full max-w-[min(56rem,calc(100%-0.5rem))] gap-3 rounded-lg border bg-background p-3 shadow-lg outline-none duration-150 motion-reduce:animate-none"
      >
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="absolute top-3 right-3 z-10 cursor-pointer rounded-xs opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:outline-hidden"
        >
          <XIcon className="size-4" />
          <span className="sr-only">Close</span>
        </button>

        <div className="flex min-h-0 items-center justify-center px-8 pt-1">
          {failedImages.has(keyForImage(activeImage)) ? (
            <div className="flex h-[240px] w-full items-center justify-center rounded-md bg-muted/40 text-muted-foreground">
              <ImageOffIcon aria-hidden className="size-8" />
            </div>
          ) : (
            <picture className="contents">
              <img
                src={activeImage.src}
                alt={activeImage.alt}
                className="max-h-[290px] max-w-full rounded-md object-contain"
                onError={() => markFailed(activeImage)}
              />
            </picture>
          )}
        </div>

        <div className="flex min-w-0 items-center gap-2">
          <button
            ref={previousRef}
            type="button"
            aria-label="Previous image"
            disabled={index === 0}
            onClick={() => show(index - 1)}
            className={cn(
              ghostButton,
              "size-8 shrink-0 disabled:pointer-events-none disabled:opacity-30",
            )}
          >
            <ChevronLeftIcon aria-hidden className="size-4" />
          </button>
          <div className="flex min-w-0 flex-1 items-center gap-2 text-sm">
            {activeImage.caption ? (
              <p className="truncate text-foreground/75">
                {activeImage.caption}
              </p>
            ) : null}
            {activeImage.source?.label ? (
              sourceHref ? (
                <a
                  href={sourceHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-w-0 items-center gap-1 truncate text-muted-foreground transition-colors hover:text-foreground/80"
                >
                  <span className="truncate">{activeImage.source.label}</span>
                  <ExternalLinkIcon aria-hidden className="size-3 shrink-0" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              ) : (
                <span className="truncate text-muted-foreground">
                  {activeImage.source.label}
                </span>
              )
            ) : null}
          </div>
          <span className={cn(mono, "shrink-0 text-muted-foreground")}>
            {index + 1} / {images.length}
          </span>
          <button
            ref={nextRef}
            type="button"
            aria-label="Next image"
            disabled={index === images.length - 1}
            onClick={() => show(index + 1)}
            className={cn(
              ghostButton,
              "size-8 shrink-0 disabled:pointer-events-none disabled:opacity-30",
            )}
          >
            <ChevronRightIcon aria-hidden className="size-4" />
          </button>
        </div>
      </div>
    </div>
  ) : null;

  return (
    <div
      data-slot="image-gallery"
      className={cn("@container w-full max-w-md", className)}
      {...props}
    >
      <div className="grid grid-cols-2 gap-2 @sm:grid-cols-3">
        {visibleImages.map((image, imageIndex) => {
          const failed = failedImages.has(keyForImage(image));
          const overflow =
            imageIndex === visibleCount - 1 && images.length > visibleCount;

          return (
            <button
              key={image.id}
              type="button"
              aria-label={`Open image: ${image.alt}`}
              onClick={(event) => open(imageIndex, event.currentTarget)}
              className={cn(
                field,
                "relative aspect-square cursor-pointer overflow-hidden rounded-xl transition-[transform,background-color] duration-150 outline-none hover:scale-[1.01] focus-visible:ring-1 focus-visible:ring-foreground/30 active:scale-[0.98] motion-reduce:transition-none",
              )}
            >
              {failed ? (
                <span className="flex size-full items-center justify-center text-muted-foreground">
                  <ImageOffIcon aria-hidden className="size-6" />
                </span>
              ) : (
                <picture className="contents">
                  <img
                    src={image.src}
                    alt={image.alt}
                    loading="lazy"
                    className="size-full object-cover"
                    onError={() => markFailed(image)}
                  />
                </picture>
              )}
              {overflow ? (
                <span className="absolute inset-0 flex items-center justify-center bg-foreground/65 text-lg font-medium text-background">
                  +{images.length - visibleCount}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
      {dialogNode
        ? portalContainer
          ? createPortal(dialogNode, portalContainer)
          : dialogNode
        : null}
    </div>
  );
}
