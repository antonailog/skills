"use client";
/**
 * Card-to-detail shared layout, adapted from 000h by Cojeev Linear Modal (UI Layout).
 * MIT License — Copyright (c) 2024 UI LAYOUT / luv-jeri/cojeev-ui
 */
import * as React from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, LayoutGroup, motion, type Transition } from "motion/react";
import { Plus, X } from "lucide-react";
import { Button } from "@/ui/button";
import { cn } from "@/lib/utils";
import "./linear-modal.css";

const DEFAULT_SPRING: Transition = {
  type: "spring",
  stiffness: 320,
  damping: 32,
  mass: 0.95,
};

export type LinearModalProps = Omit<React.ComponentProps<"div">, "title"> & {
  title: string;
  description: string;
  src: string;
  alt: string;
  eyebrow?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  variant?: "card" | "compact" | "centered";
  quiet?: boolean;
  portalContainer?: HTMLElement | null;
};

export function LinearModal({
  title,
  description,
  src,
  alt,
  eyebrow,
  open,
  defaultOpen = false,
  onOpenChange,
  variant = "card",
  quiet = false,
  portalContainer,
  children,
  className,
  ...props
}: LinearModalProps) {
  const [localOpen, setLocalOpen] = React.useState(defaultOpen);
  const id = React.useId();
  const isOpen = open ?? localOpen;

  const change = (value: boolean) => {
    if (open === undefined) setLocalOpen(value);
    onOpenChange?.(value);
  };

  const shared = (part: string) => (quiet ? undefined : `cojeev-lm-${id}-${part}`);
  const timing: Transition = quiet ? { duration: 0, delay: 0 } : DEFAULT_SPRING;

  const overlayContent = (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key={`${id}-overlay`}
            className="cojeev-lm-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={quiet ? { duration: 0 } : { duration: 0.2 }}
            onClick={() => change(false)}
            aria-hidden="true"
          />
          <motion.section
            key={`${id}-detail`}
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${id}-title`}
            aria-describedby={`${id}-description`}
            className="cojeev-lm-detail"
            data-variant={variant}
            layoutId={shared("surface")}
            transition={timing}
            style={{ borderRadius: 28 }}
          >
            <div className="cojeev-lm-scroll" aria-label="Study detail">
              <motion.img
                layoutId={shared("image")}
                transition={timing}
                className="cojeev-lm-hero"
                src={src}
                alt={alt}
              />
              <div className="cojeev-lm-content">
                <motion.h2
                  id={`${id}-title`}
                  layoutId={shared("title")}
                  transition={timing}
                >
                  {title}
                </motion.h2>
                <motion.div
                  initial={quiet ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: quiet ? 0 : 8 }}
                  transition={
                    quiet ? { duration: 0 } : { duration: 0.25, delay: 0.1 }
                  }
                >
                  <p id={`${id}-description`} className="cojeev-lm-desc">
                    {description}
                  </p>
                  <div className="cojeev-lm-story">{children}</div>
                </motion.div>
              </div>
            </div>
            <Button
              type="button"
              className="cojeev-lm-close"
              variant="secondary"
              size="icon"
              aria-label="Close detail"
              onClick={() => change(false)}
            >
              <X className="size-4" />
            </Button>
          </motion.section>
        </>
      )}
    </AnimatePresence>
  );

  return (
    <div
      {...props}
      className={cn("cojeev-lm-wrap", className)}
      data-slot="linear-modal"
      data-variant={variant}
      data-quiet={quiet || undefined}
    >
      <LayoutGroup id={`cojeev-lm-group-${id}`}>
        <motion.button
          type="button"
          layoutId={shared("surface")}
          className="cojeev-lm-card"
          transition={timing}
          style={{ borderRadius: 24, opacity: isOpen ? 0 : 1 }}
          aria-label={`Read ${title}`}
          aria-expanded={isOpen}
          onClick={() => change(true)}
        >
          <motion.img
            layoutId={shared("image")}
            transition={timing}
            className="cojeev-lm-image"
            src={src}
            alt={alt}
          />
          <span className="cojeev-lm-summary">
            {eyebrow && <span className="cojeev-lm-edition">{eyebrow}</span>}
            <motion.strong layoutId={shared("title")} transition={timing}>
              {title}
            </motion.strong>
            <span>{description}</span>
            <span className="cojeev-lm-read" aria-hidden="true">
              Take a closer look
              <span className="cojeev-lm-read-icon">
                <Plus className="size-4" strokeWidth={2.25} />
              </span>
            </span>
          </span>
        </motion.button>

        {portalContainer
          ? createPortal(overlayContent, portalContainer)
          : overlayContent}
      </LayoutGroup>
    </div>
  );
}
