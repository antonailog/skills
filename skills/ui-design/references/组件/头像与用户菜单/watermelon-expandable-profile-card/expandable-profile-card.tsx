import { useEffect, useId, useState, type ReactNode } from "react";
import { motion, AnimatePresence, LayoutGroup } from "motion/react";

export interface ExpandableCardProps {
  imageSrc?: string;
  title?: string;
  subtitle?: string;
  content?: ReactNode;
}

const DEFAULT_PORTRAIT_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 640">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#1e293b"/>
        <stop offset="48%" stop-color="#312e81"/>
        <stop offset="100%" stop-color="#0f172a"/>
      </linearGradient>
      <radialGradient id="glow1" cx="0.28" cy="0.26" r="0.58">
        <stop offset="0%" stop-color="#f472b6" stop-opacity="0.55"/>
        <stop offset="55%" stop-color="#818cf8" stop-opacity="0.25"/>
        <stop offset="100%" stop-color="#0f172a" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="glow2" cx="0.78" cy="0.72" r="0.5">
        <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.4"/>
        <stop offset="100%" stop-color="#0f172a" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="coat" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#f8fafc"/>
        <stop offset="100%" stop-color="#cbd5e1"/>
      </linearGradient>
      <linearGradient id="hair" x1="0.2" y1="0" x2="0.8" y2="1">
        <stop offset="0%" stop-color="#1e1b4b"/>
        <stop offset="100%" stop-color="#09090b"/>
      </linearGradient>
      <linearGradient id="skin" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#fde2cc"/>
        <stop offset="100%" stop-color="#ecc0a2"/>
      </linearGradient>
    </defs>
    <rect width="800" height="640" fill="url(#bg)"/>
    <rect width="800" height="640" fill="url(#glow1)"/>
    <rect width="800" height="640" fill="url(#glow2)"/>
    <circle cx="400" cy="245" r="190" fill="none" stroke="#ffffff" stroke-opacity="0.1" stroke-width="1.5"/>
    <circle cx="400" cy="245" r="260" fill="none" stroke="#ffffff" stroke-opacity="0.06" stroke-width="1"/>
    <path d="M275 245c0-86 52-144 125-144s125 58 125 144v115c0 34-24 62-56 66l-138 0c-32-4-56-32-56-66Z" fill="url(#hair)"/>
    <path d="M196 640c18-114 96-176 204-176s186 62 204 176Z" fill="url(#coat)"/>
    <path d="M352 464h96l-48 76Z" fill="#312e81" fill-opacity="0.14"/>
    <rect x="366" y="346" width="68" height="128" rx="34" fill="url(#skin)"/>
    <ellipse cx="400" cy="264" rx="88" ry="104" fill="url(#skin)"/>
    <path d="M312 246c10-66 44-106 92-106 54 0 84 40 88 106-22-34-54-52-94-52-34 0-64 16-86 52Z" fill="url(#hair)"/>
    <circle cx="366" cy="268" r="7.5" fill="#18181b"/>
    <circle cx="434" cy="268" r="7.5" fill="#18181b"/>
    <circle cx="368.5" cy="265.5" r="2.2" fill="#ffffff"/>
    <circle cx="436.5" cy="265.5" r="2.2" fill="#ffffff"/>
    <path d="M376 314q24 18 48 0" fill="none" stroke="#9a5b4a" stroke-width="5.5" stroke-linecap="round"/>
    <ellipse cx="344" cy="296" rx="16" ry="8" fill="#f472b6" fill-opacity="0.22"/>
    <ellipse cx="456" cy="296" rx="16" ry="8" fill="#f472b6" fill-opacity="0.22"/>
  </svg>`
)}`;

export default function ExpandableProfileCard({
  imageSrc = DEFAULT_PORTRAIT_SVG,
  title = "Jane Doe",
  subtitle = "Senior UX Designer",
  content,
}: ExpandableCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [connected, setConnected] = useState(false);
  const uid = useId().replace(/:/g, "");
  const layoutId = `watermelon-expandable-profile-card-${uid}-${title}`;

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  return (
    <LayoutGroup id={`watermelon-expandable-profile-card-group-${uid}`}>
      <motion.div
        layoutId={layoutId}
        role="button"
        tabIndex={0}
        aria-expanded={isOpen}
        aria-label={`Expand profile card for ${title}`}
        onClick={() => setIsOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setIsOpen(true);
          }
        }}
        className="group relative h-64 w-full max-w-[360px] cursor-pointer overflow-hidden rounded-xl border border-border shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
        whileHover="hover"
      >
        <motion.img
          layoutId={`image-${layoutId}`}
          src={imageSrc}
          alt={title}
          className="absolute inset-0 h-full w-full object-cover"
          variants={{
            hover: { scale: 1.05 },
          }}
        />
        <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/25 to-transparent opacity-85 transition-opacity group-hover:opacity-100" />

        <div className="absolute bottom-0 left-0 w-full translate-y-2 p-5 transition-transform duration-300 group-hover:translate-y-0 sm:p-6">
          <motion.p
            layoutId={`subtitle-${layoutId}`}
            className="mb-1.5 text-xs font-medium tracking-wide text-white/80 uppercase"
          >
            {subtitle}
          </motion.p>
          <motion.h3
            layoutId={`title-${layoutId}`}
            className="text-lg font-semibold tracking-tight text-white sm:text-xl"
          >
            {title}
          </motion.h3>
        </div>
      </motion.div>

      <AnimatePresence>
        {isOpen && (
          <div className="absolute inset-0 z-30 flex items-center justify-center p-3 sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="absolute inset-0 bg-background/80 backdrop-blur-md"
            />
            <motion.div
              layoutId={layoutId}
              className="relative z-10 flex h-full max-h-[448px] w-full max-w-[580px] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xl sm:flex-row"
            >
              <button
                type="button"
                aria-label="Close profile card"
                onClick={() => setIsOpen(false)}
                className="absolute top-3 right-3 z-20 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-border bg-background/70 text-foreground backdrop-blur-sm transition-colors hover:bg-accent"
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

              <div className="relative h-40 w-full shrink-0 overflow-hidden sm:h-full sm:w-[44%]">
                <motion.img
                  layoutId={`image-${layoutId}`}
                  src={imageSrc}
                  alt={title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent sm:hidden" />
              </div>

              <div className="flex h-full w-full flex-col overflow-y-auto p-5 sm:w-[56%] sm:p-6">
                <motion.p
                  layoutId={`subtitle-${layoutId}`}
                  className="mb-1.5 text-xs font-medium tracking-wide text-primary uppercase"
                >
                  {subtitle}
                </motion.p>
                <motion.h3
                  layoutId={`title-${layoutId}`}
                  className="mb-3.5 border-b border-border pb-2.5 text-xl font-semibold tracking-tight text-foreground sm:text-2xl"
                >
                  {title}
                </motion.h3>

                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0, transition: { duration: 0.22, delay: 0.16 } }}
                  exit={{ opacity: 0, x: 10, transition: { duration: 0.12, delay: 0 } }}
                  className="grow text-xs leading-relaxed text-foreground/80"
                >
                  {content || (
                    <div className="flex flex-col gap-3">
                      <p>
                        A passionate UX/UI designer with over 8 years of experience creating
                        intuitive digital products. I specialize in bridging the gap between complex
                        systems and user-friendly interfaces.
                      </p>

                      <div>
                        <h4 className="mb-1 font-semibold tracking-tight text-foreground">
                          Background
                        </h4>
                        <p className="text-muted-foreground">
                          Previously led design teams at top fintech startups, focusing on
                          accessibility, seamless transactions, and inclusive design.
                        </p>
                      </div>

                      <div>
                        <h4 className="mb-1 font-semibold tracking-tight text-foreground">
                          Current Focus
                        </h4>
                        <p className="text-muted-foreground">
                          Currently exploring the intersection of AI and user experience, building
                          tools that empower creators and simplify daily workflows.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setConnected((c) => !c)}
                        className="mt-1 cursor-pointer self-start rounded-lg bg-primary px-4 py-2 text-xs font-medium text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
                      >
                        {connected ? "Connected ✓" : `Connect with ${title.split(" ")[0]}`}
                      </button>
                    </div>
                  )}
                </motion.div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </LayoutGroup>
  );
}
