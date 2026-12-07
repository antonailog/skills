// 来源：https://motion-primitives.com/docs/morphing-popover（ibelick/motion-primitives）| 许可证：MIT
// 移植说明：完整保留流内无 Portal 的 MorphingPopover 源码与 useClickOutside hook；还原官方 Add Note 原地变身备注框与 Custom Variants 自定义过渡两个演示，支持提交备注并展示已保存条数。

import { useId, useState, type FormEvent } from "react";
import { ArrowLeft } from "lucide-react";
import { motion } from "motion/react";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  MorphingPopover,
  MorphingPopoverContent,
  MorphingPopoverTrigger,
} from "./morphing-popover";

const VARIANTS = [
  { key: "textarea", label: "Add Note 备注框" },
  { key: "custom", label: "Custom Variants" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

function AddNoteDemo() {
  const uniqueId = useId();
  const [note, setNote] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [savedNotes, setSavedNotes] = useState<string[]>([]);

  const closeMenu = () => {
    setNote("");
    setIsOpen(false);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = note.trim();
    if (trimmed) {
      setSavedNotes((prev) => [trimmed, ...prev].slice(0, 3));
    }
    closeMenu();
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <MorphingPopover
        transition={{
          type: "spring",
          bounce: 0.05,
          duration: 0.3,
        }}
        open={isOpen}
        onOpenChange={setIsOpen}
      >
        <MorphingPopoverTrigger className="flex h-9 items-center rounded-lg border border-zinc-950/10 bg-white px-3 text-sm font-medium text-zinc-950 shadow-xs transition-colors hover:bg-zinc-50 dark:border-zinc-50/10 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700">
          <motion.span
            layoutId={`popover-label-${uniqueId}`}
            className="text-sm"
          >
            Add Note
          </motion.span>
        </MorphingPopoverTrigger>
        <MorphingPopoverContent className="h-[200px] w-[364px] rounded-xl border border-zinc-950/10 bg-white p-0 shadow-lg dark:border-zinc-50/10 dark:bg-zinc-800">
          <form className="flex h-full flex-col" onSubmit={handleSubmit}>
            <motion.span
              layoutId={`popover-label-${uniqueId}`}
              aria-hidden="true"
              style={{
                opacity: note ? 0 : 1,
              }}
              className="pointer-events-none absolute top-3 left-4 text-sm text-zinc-500 select-none dark:text-zinc-400"
            >
              Add Note
            </motion.span>
            <textarea
              className="h-full w-full resize-none rounded-md bg-transparent px-4 py-3 text-sm text-zinc-900 outline-hidden dark:text-zinc-50"
              autoFocus
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            <div className="flex justify-between px-4 py-3">
              <button
                type="button"
                className="flex cursor-pointer items-center text-zinc-700 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-zinc-50"
                onClick={closeMenu}
                aria-label="Close popover"
              >
                <ArrowLeft size={16} />
              </button>
              <button
                className="relative ml-1 flex h-8 shrink-0 scale-100 cursor-pointer appearance-none items-center justify-center rounded-lg border border-zinc-950/10 bg-transparent px-2.5 text-sm font-medium text-zinc-600 transition-colors select-none hover:bg-zinc-950/5 hover:text-zinc-900 focus-visible:ring-2 active:scale-[0.98] dark:border-zinc-50/10 dark:text-zinc-200 dark:hover:bg-zinc-50/10 dark:hover:text-zinc-50"
                type="submit"
                aria-label="Submit note"
              >
                Submit Note
              </button>
            </div>
          </form>
        </MorphingPopoverContent>
      </MorphingPopover>

      {savedNotes.length > 0 && (
        <div className="flex max-w-sm flex-wrap justify-center gap-1.5">
          {savedNotes.map((item, i) => (
            <span
              key={`${item}-${i}`}
              className="max-w-[200px] truncate rounded-full border border-border bg-background px-2.5 py-0.5 text-xs text-muted-foreground"
            >
              {item}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function CustomVariantsDemo() {
  const [dims, setDims] = useState({
    width: "100%",
    maxWidth: "300px",
    height: "25px",
    maxHeight: "none",
  });

  return (
    <MorphingPopover
      variants={{
        initial: { opacity: 0, filter: "blur(10px)" },
        animate: { opacity: 1, filter: "blur(0px)" },
        exit: { opacity: 0, filter: "blur(10px)" },
      }}
      transition={{
        duration: 0.25,
        ease: "easeOut",
      }}
    >
      <MorphingPopoverTrigger asChild>
        <Button variant="outline">
          <motion.span
            layoutId="mp-custom-variants-label"
            layout="position"
            className="inline-block"
          >
            Update dimensions
          </motion.span>
        </Button>
      </MorphingPopoverTrigger>
      <MorphingPopoverContent className="w-80 p-4 shadow-lg">
        <div className="grid gap-4">
          <div className="space-y-1.5">
            <motion.h4
              layoutId="mp-custom-variants-label"
              layout="position"
              className="leading-none font-medium"
            >
              Dimensions
            </motion.h4>
            <p className="text-xs text-muted-foreground">
              Set the dimensions for the layer.
            </p>
          </div>
          <div className="grid gap-2">
            <div className="grid grid-cols-3 items-center gap-4">
              <Label htmlFor="mp-width">Width</Label>
              <Input
                id="mp-width"
                value={dims.width}
                onChange={(e) =>
                  setDims((d) => ({ ...d, width: e.target.value }))
                }
                className="col-span-2 h-8"
              />
            </div>
            <div className="grid grid-cols-3 items-center gap-4">
              <Label htmlFor="mp-maxWidth">Max. width</Label>
              <Input
                id="mp-maxWidth"
                value={dims.maxWidth}
                onChange={(e) =>
                  setDims((d) => ({ ...d, maxWidth: e.target.value }))
                }
                className="col-span-2 h-8"
              />
            </div>
            <div className="grid grid-cols-3 items-center gap-4">
              <Label htmlFor="mp-height">Height</Label>
              <Input
                id="mp-height"
                value={dims.height}
                onChange={(e) =>
                  setDims((d) => ({ ...d, height: e.target.value }))
                }
                className="col-span-2 h-8"
              />
            </div>
            <div className="grid grid-cols-3 items-center gap-4">
              <Label htmlFor="mp-maxHeight">Max. height</Label>
              <Input
                id="mp-maxHeight"
                value={dims.maxHeight}
                onChange={(e) =>
                  setDims((d) => ({ ...d, maxHeight: e.target.value }))
                }
                className="col-span-2 h-8"
              />
            </div>
          </div>
        </div>
      </MorphingPopoverContent>
    </MorphingPopover>
  );
}

export default function MorphingPopoverDemo() {
  const [variant, setVariant] = useState<Variant>("textarea");

  return (
    <div className="flex w-full flex-col gap-3">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      <div className="relative flex h-[310px] w-full items-center justify-center rounded-xl border border-border bg-background/60 p-6">
        {variant === "textarea" ? <AddNoteDemo /> : <CustomVariantsDemo />}
      </div>
    </div>
  );
}
