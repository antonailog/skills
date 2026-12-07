// 来源: https://shadcnspace.com/components/popover (popover-08.json) | 许可证: MIT (shadcnspace/shadcnspace)
// 移植说明: 原作使用 Base UI Popover render 属性，移植改用项目内置 radix-ui Popover（非模态 modal={false}），并 portal 至 Demo 容器 ref、禁止自动聚焦，保留全部步骤切换与进度点弹簧动效。

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Popover as PopoverPrimitive } from "radix-ui";
import {
  KeyboardIcon,
  LayoutDashboardIcon,
  SendIcon,
  ShieldCheckIcon,
  SparklesIcon,
} from "lucide-react";
import { Button } from "@/ui/button";
import { cn } from "@/lib/utils";

const tourSteps = [
  {
    icon: KeyboardIcon,
    title: "Command Palette",
    description:
      "Press ⌘K from anywhere to jump to a page or run an action instantly.",
  },
  {
    icon: LayoutDashboardIcon,
    title: "Smart Dashboards",
    description:
      "Drag, drop, and resize widgets to build a live view of what matters.",
  },
  {
    icon: SendIcon,
    title: "Automated Reports",
    description:
      "Schedule reports to be generated and emailed on a recurring basis.",
  },
  {
    icon: ShieldCheckIcon,
    title: "Role-Based Access",
    description:
      "Fine-tune who can view, edit, or manage each project on your team.",
  },
];

export default function ShadcnspaceTourPopoverDemo() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerEl, setContainerEl] = useState<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(true);
  const [step, setStep] = useState(0);

  const isLast = step === tourSteps.length - 1;
  const current = tourSteps[step];
  const Icon = current.icon;

  const finish = () => setOpen(false);
  const advance = () => (isLast ? finish() : setStep((prev) => prev + 1));

  return (
    <div
      ref={(node) => {
        containerRef.current = node;
        setContainerEl(node);
      }}
      className="relative flex min-h-[290px] w-full flex-col items-center justify-end rounded-xl border bg-background/70 px-4 pt-48 pb-7"
    >
      <PopoverPrimitive.Root
        modal={false}
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (next) setStep(0);
        }}
      >
        <PopoverPrimitive.Trigger asChild>
          <Button variant="outline" size="icon" className="cursor-pointer">
            <SparklesIcon className="size-4" />
            <span className="sr-only">Start feature tour</span>
          </Button>
        </PopoverPrimitive.Trigger>

        <PopoverPrimitive.Portal container={containerEl ?? undefined}>
          <PopoverPrimitive.Content
            side="top"
            align="center"
            sideOffset={10}
            avoidCollisions={false}
            onOpenAutoFocus={(e) => e.preventDefault()}
            onCloseAutoFocus={(e) => e.preventDefault()}
            onInteractOutside={(e) => {
              if (
                containerRef.current &&
                !containerRef.current.contains(e.target as Node)
              ) {
                e.preventDefault();
              }
            }}
            className={cn(
              "z-30 flex w-80 max-w-[calc(100%-1.5rem)] flex-col gap-6 overflow-hidden rounded-lg border bg-popover p-4 text-popover-foreground shadow-md outline-hidden",
              "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
              "data-[side=top]:slide-in-from-bottom-2",
            )}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="flex items-start gap-3"
              >
                <motion.span
                  initial={{ scale: 0.6, rotate: -20, opacity: 0 }}
                  animate={{ scale: 1, rotate: 0, opacity: 1 }}
                  transition={{
                    type: "spring",
                    stiffness: 260,
                    damping: 18,
                    delay: 0.05,
                  }}
                  className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"
                >
                  <Icon className="size-4" />
                </motion.span>
                <div className="min-w-0 flex flex-col gap-1 pt-0.5">
                  <p className="text-sm font-medium">{current.title}</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {current.description}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                {tourSteps.map((tourStep, index) => (
                  <button
                    key={tourStep.title}
                    type="button"
                    aria-label={`Go to step ${index + 1}: ${tourStep.title}`}
                    onClick={() => setStep(index)}
                    className="flex items-center py-1 cursor-pointer"
                  >
                    <motion.span
                      className={cn(
                        "block h-1.5 rounded-full transition-colors duration-200",
                        index === step ? "bg-primary" : "bg-muted",
                      )}
                      animate={{ width: index === step ? 16 : 6 }}
                      transition={{ type: "spring", stiffness: 300, damping: 24 }}
                    />
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3">
                {!isLast && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={finish}
                    className="h-7 cursor-pointer px-2 text-xs text-muted-foreground hover:text-foreground"
                  >
                    Skip
                  </Button>
                )}
                <Button
                  type="button"
                  size="sm"
                  className="h-7 cursor-pointer px-3 text-xs"
                  onClick={advance}
                >
                  {isLast ? "Get started" : "Next"}
                </Button>
              </div>
            </div>
          </PopoverPrimitive.Content>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>

      {!open && (
        <p className="mt-2.5 text-xs text-muted-foreground">
          点击上方星标按钮重新开始 4 步气泡导览
        </p>
      )}
    </div>
  );
}
