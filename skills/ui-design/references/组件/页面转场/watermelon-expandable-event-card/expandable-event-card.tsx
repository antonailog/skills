"use client";

import { useId, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";

export interface ExpandableEventCardProps {
  imageSrc: string;
  title: string;
  description: string;
  dates?: string;
  location?: string;
  ageNote?: string;
  summary?: string;
  content?: ReactNode;
  portalContainer?: HTMLElement | null;
}

export function ExpandableEventCard({
  imageSrc,
  title,
  description,
  dates = "August 15-17, 2026",
  location = "Downtown Arena",
  ageNote = "18+ only",
  summary = "Join us for three unforgettable nights of pulsating beats and breathtaking light shows. The Neon Nights Festival brings together the best electronic music artists from around the globe.",
  content,
  portalContainer,
}: ExpandableEventCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [reserved, setReserved] = useState(false);
  const uid = useId();
  const layoutId = `wm-event-card-${uid}`;

  const modalLayer = (
    <AnimatePresence>
      {isOpen && (
        <div className="absolute inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="absolute inset-0 cursor-pointer bg-background/80 backdrop-blur-md"
          />
          <motion.div
            layoutId={layoutId}
            className="relative z-10 flex max-h-[calc(100%-16px)] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xl"
          >
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close event details"
              className="absolute top-4 right-4 z-20 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-border bg-background/60 text-foreground backdrop-blur-sm transition-colors hover:bg-accent"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>

            <motion.div
              layoutId={`image-container-${layoutId}`}
              className="relative h-40 w-full shrink-0 overflow-hidden sm:h-44"
            >
              <motion.img
                layoutId={`image-${layoutId}`}
                src={imageSrc}
                alt={title}
                className="h-full w-full object-cover"
              />
            </motion.div>

            <div className="overflow-y-auto p-5">
              <motion.h3
                layoutId={`title-${layoutId}`}
                className="mb-1 text-xl font-semibold tracking-tight text-foreground sm:text-2xl"
              >
                {title}
              </motion.h3>
              <motion.p
                layoutId={`desc-${layoutId}`}
                className="mb-3 text-xs font-medium tracking-wide text-primary uppercase"
              >
                {description}
              </motion.p>
              <motion.div
                initial={{ opacity: 0, y: 20, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: 10, filter: "blur(4px)" }}
                transition={{ type: "spring", duration: 0.3, bounce: 0, delay: 0.1 }}
                className="text-sm leading-relaxed text-foreground/80"
              >
                {content || (
                  <div className="space-y-2.5">
                    <p>{summary}</p>
                    <h4 className="mt-3 mb-1 font-semibold tracking-tight text-foreground">
                      Event Details:
                    </h4>
                    <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
                      <li>Dates: {dates}</li>
                      <li>Location: {location}</li>
                      <li>Age Restriction: {ageNote}</li>
                    </ul>
                    <button
                      type="button"
                      onClick={() => setReserved((r) => !r)}
                      className="mt-3 w-full cursor-pointer rounded-lg bg-primary px-5 py-2 font-medium text-primary-foreground shadow-sm transition-opacity hover:opacity-90 sm:w-auto"
                    >
                      {reserved ? "Tickets Reserved ✓" : "Get Tickets"}
                    </button>
                  </div>
                )}
              </motion.div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );

  return (
    <>
      <motion.div
        layoutId={layoutId}
        onClick={() => setIsOpen(true)}
        className="group cursor-pointer overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-colors hover:border-primary/30"
      >
        <motion.div
          layoutId={`image-container-${layoutId}`}
          className="relative h-48 w-full overflow-hidden"
        >
          <motion.img
            layoutId={`image-${layoutId}`}
            src={imageSrc}
            alt={title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </motion.div>
        <div className="p-4 sm:p-5">
          <motion.h3
            layoutId={`title-${layoutId}`}
            className="mb-1 text-base font-medium tracking-tight text-foreground"
          >
            {title}
          </motion.h3>
          <motion.p
            layoutId={`desc-${layoutId}`}
            className="line-clamp-2 text-xs tracking-wide text-muted-foreground"
          >
            {description}
          </motion.p>
        </div>
      </motion.div>

      {portalContainer ? createPortal(modalLayer, portalContainer) : modalLayer}
    </>
  );
}
