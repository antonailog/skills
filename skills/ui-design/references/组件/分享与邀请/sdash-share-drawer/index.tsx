// 来源：https://shadcndashboard.dev/components/drawer（drawer-02） | 许可证：MIT（shadcndashboard/shadcndashboard）
// 移植说明：完整还原原作底部滑出分享抽屉（手势拖拽条、5 枚彩色圆形分享渠道、只读等宽链接输入框、Copy→Copied 2 秒确认反馈与 Done 关闭钮）；按候选页规范将整屏固定抽屉封装为卡片内 absolute 底部滑出层，并支持下拉拖拽关闭与默认展开预览。

"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, type PanInfo } from "motion/react";
import {
  Check,
  Code,
  Copy,
  Download,
  Mail,
  MessageSquare,
  QrCode,
  Share2,
} from "lucide-react";

import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";

const SHARE_URL = "https://shadcndashboard.dev/share/dashboard-v2";

const targets = [
  { label: "Email", icon: Mail, color: "bg-blue-500/15 text-blue-500" },
  {
    label: "Message",
    icon: MessageSquare,
    color: "bg-teal-400/15 text-teal-400",
  },
  {
    label: "Embed",
    icon: Code,
    color: "bg-orange-400/15 text-orange-400",
  },
  { label: "QR code", icon: QrCode, color: "bg-sky-400/15 text-sky-400" },
  {
    label: "Download",
    icon: Download,
    color: "bg-amber-300/25 text-gray-950 dark:text-amber-300",
  },
] as const;

export default function SdashShareDrawerDemo() {
  const [open, setOpen] = useState(true);
  const [copied, setCopied] = useState(false);
  const [activeTarget, setActiveTarget] = useState<string | null>(null);
  const inputId = useId();
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const targetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      if (targetTimerRef.current) clearTimeout(targetTimerRef.current);
    },
    []
  );

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SHARE_URL);
    } catch {
      // 无剪贴板权限或非 HTTPS 环境下照常展示本地复制反馈
    }
    setCopied(true);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
  };

  const handleTargetClick = (label: string) => {
    setActiveTarget(label);
    if (targetTimerRef.current) clearTimeout(targetTimerRef.current);
    targetTimerRef.current = setTimeout(() => setActiveTarget(null), 1800);
  };

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (info.offset.y > 70 || info.velocity.y > 350) {
      setOpen(false);
    }
  };

  return (
    <div className="relative flex h-[450px] w-full max-w-[520px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-border bg-background shadow-xs">
      {/* 底层页面占位与触发按钮 */}
      <div className="flex flex-col items-center gap-3 px-6 text-center">
        <p className="text-xs text-muted-foreground">
          点击按钮呼出底部滑出分享抽屉（支持点击遮罩、点 Done 或向下拖拽关闭）
        </p>
        <Button
          onClick={() => setOpen(true)}
          type="button"
          variant="outline"
        >
          <Share2 />
          Share
        </Button>
      </div>

      {/* 卡片内底部滑出抽屉（替代整屏 fixed vaul Drawer，不抢占全局焦点/Esc） */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              aria-hidden="true"
              className="absolute inset-0 z-20 bg-black/45"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setOpen(false)}
            />

            <motion.div
              role="dialog"
              aria-modal="false"
              aria-label="Share dashboard"
              className="absolute inset-x-0 bottom-0 z-30 flex flex-col rounded-t-[16px] border-t border-border bg-background shadow-2xl"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 380, damping: 36 }}
              drag="y"
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0.06, bottom: 0.5 }}
              onDragEnd={handleDragEnd}
            >
              {/* Swipe handle */}
              <div className="mx-auto mt-3 h-1.5 w-12 shrink-0 cursor-grab rounded-full bg-muted active:cursor-grabbing" />

              <div className="mx-auto flex w-full max-w-md flex-col">
                {/* DrawerHeader */}
                <div className="flex flex-col gap-1 p-4 pb-2 text-center sm:text-left">
                  <h3 className="text-base font-semibold leading-none tracking-tight text-foreground">
                    Share dashboard
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Anyone with the link can view this dashboard.
                  </p>
                </div>

                {/* Body */}
                <div className="flex flex-col gap-5 p-4">
                  <ul className="grid grid-cols-5 gap-2">
                    {targets.map((target) => {
                      const isSelected = activeTarget === target.label;
                      return (
                        <li key={target.label}>
                          <button
                            type="button"
                            onClick={() => handleTargetClick(target.label)}
                            className="group flex w-full cursor-pointer flex-col items-center gap-2 rounded-lg p-1 text-xs text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <span
                              className={`flex size-12 items-center justify-center rounded-full transition-transform group-hover:scale-105 motion-reduce:transition-none ${target.color} ${
                                isSelected
                                  ? "ring-2 ring-ring ring-offset-2 ring-offset-background"
                                  : ""
                              }`}
                            >
                              <target.icon className="size-5" />
                            </span>
                            <span className="truncate">{target.label}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>

                  {activeTarget && (
                    <p className=" -mt-2 text-center text-xs text-muted-foreground">
                      已选择分享渠道：
                      <span className="font-medium text-foreground">
                        {activeTarget}
                      </span>
                    </p>
                  )}

                  <div className="flex flex-col gap-2">
                    <Label htmlFor={inputId}>Link</Label>
                    <div className="flex gap-2">
                      <Input
                        id={inputId}
                        readOnly
                        value={SHARE_URL}
                        onFocus={(event) => event.target.select()}
                        className="font-mono text-xs"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={copy}
                        aria-label={copied ? "Link copied" : "Copy link"}
                        className="w-24 shrink-0"
                      >
                        {copied ? (
                          <Check className="text-teal-400" />
                        ) : (
                          <Copy />
                        )}
                        {copied ? "Copied" : "Copy"}
                      </Button>
                    </div>
                  </div>
                </div>

                {/* DrawerFooter */}
                <div className="flex flex-col gap-2 p-4 pt-1">
                  <Button
                    type="button"
                    variant="ghost"
                    className="w-full"
                    onClick={() => setOpen(false)}
                  >
                    Done
                  </Button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
