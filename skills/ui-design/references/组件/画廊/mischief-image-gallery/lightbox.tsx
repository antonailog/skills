"use client";

import * as React from "react";
import { Dialog } from "@base-ui/react/dialog";
import { ChevronLeft, ChevronRight, Download, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { GalleryImage } from "./image-grid";

export type { GalleryImage };

export interface LightboxProps {
  images: readonly GalleryImage[];
  openId: string | null;
  onOpenIdChange: (id: string | null) => void;
  renderImage?: (image: GalleryImage) => React.ReactNode;
  finalFocus?: React.RefObject<HTMLElement | null>;
  closeLabel?: string;
  portalContainer?: HTMLElement | null;
  className?: string;
}

const ICON_BUTTON =
  "cursor-pointer focus-visible:ring-ring inline-flex size-10 items-center justify-center rounded-full border border-white/15 bg-black/55 text-white shadow-sm backdrop-blur-sm transition-colors duration-150 hover:bg-black/75 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-black focus-visible:outline-none";

export function Lightbox({
  images,
  openId,
  onOpenIdChange,
  renderImage,
  finalFocus,
  closeLabel = "Close",
  portalContainer,
  className,
}: LightboxProps) {
  const index = images.findIndex((image) => image.id === openId);
  const image = index >= 0 ? images[index] : null;
  const scoped = Boolean(portalContainer);

  function move(direction: -1 | 1) {
    if (images.length < 2 || index < 0) return;
    const next = images[(index + direction + images.length) % images.length];
    if (next) onOpenIdChange(next.id);
  }

  return (
    <Dialog.Root
      open={image !== null}
      modal={!scoped}
      onOpenChange={(open) => {
        if (!open) onOpenIdChange(null);
      }}
    >
      <Dialog.Portal container={portalContainer ?? undefined}>
        <Dialog.Backdrop
          data-slot="lightbox-backdrop"
          className={cn(
            "bg-foreground/85 z-[100] transition-opacity duration-200 data-[closed]:pointer-events-none data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 motion-reduce:transition-none",
            scoped ? "absolute inset-0" : "fixed inset-0",
          )}
          onClick={scoped ? () => onOpenIdChange(null) : undefined}
        />
        <Dialog.Viewport
          data-slot="lightbox-viewport"
          className={cn(
            "z-[101] flex items-center justify-center p-3 data-[closed]:pointer-events-none md:p-5",
            scoped ? "absolute inset-0" : "fixed inset-0",
          )}
        >
          {image && (
            <Dialog.Popup
              data-slot="lightbox"
              finalFocus={finalFocus}
              className={cn(
                "bg-neutral-950 text-white relative flex h-full w-full max-w-4xl items-center justify-center overflow-hidden rounded-[var(--radius)] border border-white/10 shadow-2xl transition-[opacity,transform] duration-200 data-[ending-style]:scale-[0.98] data-[ending-style]:opacity-0 data-[starting-style]:scale-[0.98] data-[starting-style]:opacity-0 motion-reduce:transition-none",
                scoped
                  ? "max-h-[calc(100%-0.5rem)]"
                  : "max-h-[calc(100svh-1.5rem)] md:max-h-[calc(100svh-3rem)]",
                className,
              )}
              onKeyDown={(event) => {
                if (event.key === "ArrowLeft") {
                  event.preventDefault();
                  move(-1);
                }
                if (event.key === "ArrowRight") {
                  event.preventDefault();
                  move(1);
                }
                if (event.key === "Escape") {
                  event.preventDefault();
                  onOpenIdChange(null);
                }
              }}
            >
              <Dialog.Title className="sr-only">{image.alt}</Dialog.Title>
              <Dialog.Description className="sr-only">
                Image {index + 1} of {images.length}
              </Dialog.Description>

              <span data-slot="lightbox-image" className="contents">
                {renderImage?.(image) ?? (
                  <img
                    src={image.src}
                    alt={image.alt}
                    width={image.width}
                    height={image.height}
                    decoding="async"
                    className="max-h-full max-w-full object-contain"
                  />
                )}
              </span>

              <div className="absolute top-3 right-3 flex items-center gap-2">
                {image.downloadUrl && (
                  <a
                    href={image.downloadUrl}
                    download={`${image.id}.svg`}
                    aria-label={`Download ${image.alt}`}
                    className={ICON_BUTTON}
                  >
                    <Download aria-hidden="true" size={18} />
                  </a>
                )}
                <Dialog.Close aria-label={closeLabel} className={ICON_BUTTON}>
                  <X aria-hidden="true" size={19} />
                </Dialog.Close>
              </div>

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous image"
                    className={cn(
                      ICON_BUTTON,
                      "absolute top-1/2 left-3 -translate-y-1/2",
                    )}
                    onClick={() => move(-1)}
                  >
                    <ChevronLeft aria-hidden="true" size={20} />
                  </button>
                  <button
                    type="button"
                    aria-label="Next image"
                    className={cn(
                      ICON_BUTTON,
                      "absolute top-1/2 right-3 -translate-y-1/2",
                    )}
                    onClick={() => move(1)}
                  >
                    <ChevronRight aria-hidden="true" size={20} />
                  </button>
                </>
              )}

              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-gradient-to-t from-black/80 to-transparent px-4 pt-14 pb-4 text-white md:px-6 md:pb-5">
                <div className="min-w-0">
                  <p className="truncate font-semibold">
                    {image.caption ?? image.alt}
                  </p>
                  {image.description && (
                    <div className="mt-0.5 text-sm text-white/70">
                      {image.description}
                    </div>
                  )}
                </div>
                <span className="shrink-0 text-sm font-semibold text-white/70 tabular-nums">
                  {index + 1} / {images.length}
                </span>
              </div>
            </Dialog.Popup>
          )}
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
