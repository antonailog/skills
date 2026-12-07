"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type PanInfo,
} from "motion/react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { MacOsDock } from "./mac-os-dock";

export type MediaItemType = {
  id: number;
  type: "image" | "ambient" | "video";
  title: string;
  desc: string;
  url: string;
  span: string;
  poster?: string;
};

const EASE = [0.16, 1, 0.3, 1] as const;
const ENTER = { duration: 0.3, ease: EASE } as const;
const LEAVE = { duration: 0.15, ease: EASE } as const;
const pad2 = (n: number) => String(n).padStart(2, "0");

function nudge<T>(list: T[], from: number, offset: number): T[] {
  if (Math.abs(offset) <= 50) return list;
  const to = Math.min(list.length - 1, Math.max(0, from + Math.sign(offset)));
  if (to === from) return list;
  const next = list.slice();
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

function Media({
  item,
  className,
  onClick,
  paused = false,
}: {
  item: MediaItemType;
  className?: string;
  onClick?: () => void;
  paused?: boolean;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [waiting, setWaiting] = useState(true);
  const seen = useRef(false);
  const hold = useRef(paused);

  useEffect(() => {
    hold.current = paused;
    const el = video.current;
    if (!el) return;
    if (paused) el.pause();
    else if (seen.current) el.play().catch(() => undefined);
  }, [paused]);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        seen.current = e.isIntersecting;
        if (e.isIntersecting && !hold.current) el.play().catch(() => undefined);
        else el.pause();
      },
      { rootMargin: "50px", threshold: 0.1 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      el.pause();
    };
  }, [item.url]);

  if (item.type === "ambient") {
    return (
      <img
        src={item.poster || item.url}
        alt=""
        aria-hidden
        loading="lazy"
        decoding="async"
        className={cn(
          className,
          "scale-150 object-cover blur-[44px] saturate-[1.4] brightness-90",
        )}
      />
    );
  }

  if (item.type === "image") {
    return (
      <img
        src={item.poster || item.url}
        alt={item.title}
        draggable={false}
        loading="lazy"
        decoding="async"
        className={cn(className, "object-cover select-none")}
      />
    );
  }

  return (
    <div className={cn(className, "relative overflow-hidden")}>
      <video
        ref={video}
        src={item.url}
        muted
        loop
        playsInline
        preload="auto"
        onClick={onClick}
        onWaiting={() => setWaiting(true)}
        onPlaying={() => setWaiting(false)}
        onCanPlay={() => setWaiting(false)}
        className={cn(
          "h-full w-full object-cover transition-opacity duration-200",
          waiting && "opacity-80",
        )}
      />
      {waiting && (
        <span className="absolute inset-0 grid place-items-center bg-black/10">
          <span className="h-6 w-6 animate-spin rounded-full border-2 border-white/30 border-t-white motion-reduce:animate-none" />
        </span>
      )}
    </div>
  );
}

export const GalleryModal = ({
  selectedItem,
  isOpen,
  onClose,
  setSelectedItem,
  mediaItems,
}: {
  selectedItem: MediaItemType;
  isOpen: boolean;
  onClose: () => void;
  setSelectedItem: (item: MediaItemType | null) => void;
  mediaItems: MediaItemType[];
}) => {
  const reduced = useReducedMotion();
  if (!isOpen) return null;
  const t = (motionful: object) => (reduced ? { duration: 0 } : motionful);
  const at = mediaItems.findIndex((m) => m.id === selectedItem.id) + 1;
  const lift = {
    opacity: 0,
    transform: reduced
      ? "translateY(0px) scale(1)"
      : "translateY(12px) scale(0.96)",
  };

  return (
    <>
      <motion.div
        className="absolute inset-0 z-40 bg-black/70 backdrop-blur-xl"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: t({ duration: 0.2, ease: EASE }) }}
        exit={{ opacity: 0, transition: t(LEAVE) }}
        onClick={onClose}
      />

      <motion.div
        className="absolute bottom-3.5 left-1/2 z-[60] -translate-x-1/2"
        initial={{ opacity: 0, transform: `translateY(${reduced ? 0 : 16}px)` }}
        animate={{
          opacity: 1,
          transform: "translateY(0px)",
          transition: t({ ...ENTER, delay: 0.05 }),
        }}
        exit={{
          opacity: 0,
          transform: `translateY(${reduced ? 0 : 8}px)`,
          transition: t(LEAVE),
        }}
      >
        <MacOsDock
          activeIds={[String(selectedItem.id)]}
          items={mediaItems.map((m) => ({
            id: String(m.id),
            label: m.title,
            icon: (
              <img
                src={m.poster || m.url}
                alt=""
                draggable={false}
                className="h-full w-full rounded-[7.5px] object-cover"
              />
            ),
          }))}
          onSelect={(app) =>
            setSelectedItem(
              mediaItems.find((m) => String(m.id) === app.id) ?? selectedItem,
            )
          }
        />
      </motion.div>

      <div className="pointer-events-none absolute inset-x-0 top-0 bottom-20 z-50 grid place-items-center p-4">
        <motion.article
          aria-label={selectedItem.title}
          className="pointer-events-auto relative w-full max-w-2xl overflow-hidden rounded-[12px] border border-border bg-card shadow-2xl"
          initial={lift}
          animate={{
            opacity: 1,
            transform: "translateY(0px) scale(1)",
            transition: t(ENTER),
          }}
          exit={{ ...lift, transition: t(LEAVE) }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="absolute top-3 right-3 z-10 grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-white/15 bg-black/45 text-white backdrop-blur transition-[background-color,scale] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-black/75 focus-visible:bg-black/75 active:scale-[0.96] motion-reduce:active:scale-100"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="relative h-[250px] w-full bg-black">
            <AnimatePresence initial={false}>
              <motion.div
                key={selectedItem.id}
                className="absolute inset-0"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={t({ duration: 0.2, ease: EASE })}
              >
                <Media item={selectedItem} className="h-full w-full" />
              </motion.div>
            </AnimatePresence>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={selectedItem.id}
              className="px-5 py-4"
              initial={{ opacity: 0, y: reduced ? 0 : 8 }}
              animate={{
                opacity: 1,
                y: 0,
                transition: t({ duration: 0.2, ease: EASE }),
              }}
              exit={{
                opacity: 0,
                y: reduced ? 0 : -4,
                transition: t({ duration: 0.12, ease: EASE }),
              }}
            >
              <p className="text-[11px] font-medium tracking-wider text-muted-foreground tabular-nums">
                {pad2(at)} / {pad2(mediaItems.length)}
              </p>
              <h3 className="mt-1 text-xl font-semibold text-card-foreground">
                {selectedItem.title}
              </h3>
              <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-muted-foreground">
                {selectedItem.desc}
              </p>
            </motion.div>
          </AnimatePresence>
        </motion.article>
      </div>
    </>
  );
};

export function InteractiveBentoGallery({
  mediaItems = [],
  title = "",
  description = "",
}: {
  mediaItems: MediaItemType[];
  title: string;
  description: string;
}) {
  const reduced = useReducedMotion();
  const [open, setOpen] = useState<MediaItemType | null>(null);
  const [order, setOrder] = useState(mediaItems);
  const [arrived, setArrived] = useState(false);
  const lastStep = Math.min(order.length - 1, 7);
  const dragging = useRef(false);

  useEffect(() => {
    setOrder(mediaItems);
    setOpen(null);
  }, [mediaItems]);

  const pick = (item: MediaItemType) => {
    if (!dragging.current) setOpen(item);
  };
  const drop = (i: number) => (_: unknown, info: PanInfo) => {
    setOrder((list) => nudge(list, i, info.offset.x + info.offset.y));
    requestAnimationFrame(() => (dragging.current = false));
  };

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden">
      <div className="h-full overflow-y-auto px-6 py-5">
        <div className="mx-auto max-w-5xl">
          {(title || description) && (
            <header className="mb-5 text-center">
              {title && (
                <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                  {title}
                </h2>
              )}
              {description && (
                <p className="mt-1 text-[13px] text-muted-foreground">
                  {description}
                </p>
              )}
            </header>
          )}
          <motion.ul
            className="grid auto-rows-[96px] grid-cols-1 gap-3.5 sm:grid-cols-3 md:grid-cols-4"
            initial="out"
            animate="in"
          >
            {order.map((item, i) => (
              <motion.li
                key={item.id}
                layoutId={`ssych-bento-media-${item.id}`}
                className={cn(
                  "relative cursor-grab overflow-hidden rounded-[10px] border border-border/50 active:cursor-grabbing",
                  item.span,
                )}
                variants={{
                  out: reduced
                    ? { opacity: 0 }
                    : { opacity: 0, y: 16, scale: 0.97 },
                  in: {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    transition: reduced
                      ? { duration: 0 }
                      : {
                          duration: 0.4,
                          ease: EASE,
                          delay: arrived ? 0 : Math.min(i, 7) * 0.05,
                        },
                  },
                }}
                whileHover={
                  reduced
                    ? undefined
                    : { scale: 1.02, transition: { duration: 0.2, ease: EASE } }
                }
                transition={
                  reduced
                    ? { duration: 0 }
                    : { layout: { type: "spring", stiffness: 400, damping: 32 } }
                }
                drag
                dragElastic={1}
                dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
                onDragStart={() => (dragging.current = true)}
                onDragEnd={drop(i)}
                onClick={() => pick(item)}
                onAnimationComplete={(def) =>
                  !arrived && def === "in" && i === lastStep && setArrived(true)
                }
              >
                <Media
                  item={item}
                  className="absolute inset-0 h-full w-full"
                  onClick={() => pick(item)}
                  paused={!!open}
                />
                <motion.div
                  className="absolute inset-0 flex flex-col justify-end p-3 md:p-4 [@media(hover:none)]:opacity-100!"
                  initial={{ opacity: 0 }}
                  whileHover={{ opacity: 1 }}
                  transition={
                    reduced ? { duration: 0 } : { duration: 0.2, ease: EASE }
                  }
                >
                  <span
                    aria-hidden
                    className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent"
                  />
                  <h3 className="relative line-clamp-1 text-[14px] font-medium text-white md:text-[15px]">
                    {item.title}
                  </h3>
                  <p className="relative mt-0.5 line-clamp-2 text-[11px] text-white/75 md:text-[12px]">
                    {item.desc}
                  </p>
                </motion.div>
              </motion.li>
            ))}
          </motion.ul>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <GalleryModal
            key="open"
            isOpen
            mediaItems={order}
            selectedItem={open}
            setSelectedItem={setOpen}
            onClose={() => setOpen(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
