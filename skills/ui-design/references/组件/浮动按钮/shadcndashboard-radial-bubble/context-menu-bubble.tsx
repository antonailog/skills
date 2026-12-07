import { type MouseEvent, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { type LucideIcon, MoreVertical } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ContextMenuBubbleItem {
  icon: LucideIcon;
  label: string;
  onClick?: () => void;
}

export interface ContextMenuBubbleProps {
  items: ContextMenuBubbleItem[];
  className?: string;
}

export const ContextMenuBubble = ({
  items,
  className,
}: ContextMenuBubbleProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const updatePosition = () => {
    if (triggerRef.current && containerRef.current) {
      const buttonRect = triggerRef.current.getBoundingClientRect();
      const containerRect = containerRef.current.getBoundingClientRect();
      setPosition({
        x: buttonRect.left + buttonRect.width / 2 - containerRect.left,
        y: buttonRect.top + buttonRect.height / 2 - containerRect.top,
      });
    }
  };

  const handleContextMenu = (e: MouseEvent) => {
    e.preventDefault();
    updatePosition();
    setIsOpen(true);
  };

  const handleClick = () => {
    updatePosition();
    setIsOpen(!isOpen);
  };

  const closeMenu = () => setIsOpen(false);

  const itemCount = items.length;
  const radius = 80;
  const angleStep = (2 * Math.PI) / itemCount;

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative flex h-72 w-full items-center justify-center overflow-hidden rounded-2xl border bg-background",
        className,
      )}
    >
      <motion.button
        ref={triggerRef}
        type="button"
        aria-label="Open radial menu"
        aria-expanded={isOpen}
        onContextMenu={handleContextMenu}
        onClick={handleClick}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md"
      >
        <MoreVertical className="h-5 w-5" />
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeMenu}
              className="absolute inset-0 z-40"
            />

            <motion.div
              initial={{ scale: 0.3, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0, transition: { duration: 0.18 } }}
              transition={{ type: "spring", stiffness: 380, damping: 20 }}
              className="absolute z-50 flex h-40 w-40 items-center justify-center"
              style={{
                left: position.x - 80,
                top: position.y - 80,
              }}
            >
              {items.map((item, index) => {
                const Icon = item.icon;
                const angle = index * angleStep - Math.PI / 2;

                const origin = -Math.PI / 2;
                const sweep =
                  angle >= origin
                    ? angle - origin
                    : angle + 2 * Math.PI - origin;
                const steps = [0, 0.25, 0.5, 0.75, 1];
                const xFrames = steps.map((t) =>
                  t === 0 ? 0 : Math.cos(origin + t * sweep) * (t * radius),
                );
                const yFrames = steps.map((t) =>
                  t === 0 ? 0 : Math.sin(origin + t * sweep) * (t * radius),
                );

                return (
                  <motion.button
                    key={item.label}
                    type="button"
                    initial={{ scale: 0, opacity: 0, x: 0, y: 0 }}
                    animate={{
                      scale: [0, 0.6, 0.8, 0.95, 1],
                      opacity: [0, 1, 1, 1, 1],
                      x: xFrames,
                      y: yFrames,
                    }}
                    exit={{
                      scale: 0,
                      opacity: 0,
                      x: 0,
                      y: 0,
                      transition: { duration: 0.18, ease: "easeIn" },
                    }}
                    transition={{
                      duration: 0.7,
                      delay: index * 0.06,
                      times: [0, 0.25, 0.5, 0.75, 1],
                      ease: ["linear", "linear", "linear", "easeOut"],
                    }}
                    title={item.label}
                    aria-label={item.label}
                    onClick={() => {
                      item.onClick?.();
                      closeMenu();
                    }}
                    className={cn(
                      "absolute flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border bg-background text-foreground shadow-xs transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground",
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </motion.button>
                );
              })}

              <motion.button
                type="button"
                aria-label="Close radial menu"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={closeMenu}
                className="absolute flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md"
              >
                <MoreVertical className="h-4 w-4" />
              </motion.button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
