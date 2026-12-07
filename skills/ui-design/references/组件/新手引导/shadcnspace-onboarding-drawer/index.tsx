// 来源: https://shadcnspace.com/components/drawer (drawer-01.json) | 许可证: MIT (shadcnspace/shadcnspace)
// 移植说明: 原作使用全屏 fixed Drawer Portal，在候选页中改为容器内 absolute 右侧滑出抽屉与遮罩（避免溢出卡片及抢占全局 Esc/焦点），并补充本地 shadcn Progress 组件与完成态提示。

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, RotateCcw, XIcon } from "lucide-react";
import { Button } from "@/ui/button";
import { Checkbox } from "@/ui/checkbox";
import { Label } from "@/ui/label";
import { cn } from "@/lib/utils";
import { Progress } from "./progress";

type Task = {
  id: string;
  title: string;
  description: string;
  completed: boolean;
};

const initialTasks: Task[] = [
  {
    id: "create-account",
    title: "Create Account",
    description: "Set up your Shadcnspace profile",
    completed: true,
  },
  {
    id: "install-component",
    title: "Install Your First Component",
    description: "Copy and use a component in your project",
    completed: false,
  },
  {
    id: "explore-blocks",
    title: "Explore Block Library",
    description: "Browse marketing and dashboard blocks",
    completed: false,
  },
  {
    id: "preview-templates",
    title: "Preview Templates",
    description: "See complete production-ready designs",
    completed: false,
  },
  {
    id: "save-favorites",
    title: "Save Favorites",
    description: "Build your personal component collection",
    completed: false,
  },
  {
    id: "join-community",
    title: "Join the Community",
    description: "Stay updated with new releases and updates",
    completed: false,
  },
];

export default function ShadcnspaceOnboardingDrawerDemo() {
  const [open, setOpen] = useState(true);
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const completedCount = tasks.filter((task) => task.completed).length;
  const allCompleted = completedCount === tasks.length;
  const progressValue = (completedCount / tasks.length) * 100;

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task,
      ),
    );
  };

  const resetTasks = () => {
    setTasks(initialTasks);
  };

  return (
    <div className="relative h-[520px] w-full overflow-hidden rounded-xl border bg-background">
      {/* Contained app canvas behind the drawer */}
      <div className="flex h-full w-full flex-col justify-between p-5">
        <div className="flex items-center justify-between border-b pb-3">
          <div className="flex items-center gap-2">
            <span className="size-2.5 rounded-full bg-foreground/80" />
            <span className="text-sm font-semibold tracking-tight">
              Shadcnspace Workspace
            </span>
          </div>
          <span className="text-xs text-muted-foreground tabular-nums">
            {completedCount} / {tasks.length} Completed
          </span>
        </div>

        <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
          <p className="text-sm text-muted-foreground max-w-[260px]">
            点击按钮从右侧滑出上手清单抽屉，不遮挡主画布布局结构。
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              className="capitalize cursor-pointer"
              onClick={() => setOpen(true)}
            >
              explore shadcnspace
            </Button>
            {completedCount !== 1 && (
              <Button
                variant="ghost"
                size="sm"
                className="cursor-pointer text-muted-foreground"
                onClick={resetTasks}
              >
                <RotateCcw className="size-3.5" />
                Reset
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 opacity-50 pointer-events-none">
          <div className="h-12 rounded-lg border bg-muted/40" />
          <div className="h-12 rounded-lg border bg-muted/40" />
          <div className="h-12 rounded-lg border bg-muted/40" />
        </div>
      </div>

      {/* Contained slide-over drawer overlay + right panel */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setOpen(false)}
              className="absolute inset-0 z-10 bg-black/40"
              aria-hidden="true"
            />
            <motion.aside
              key="drawer-panel"
              role="dialog"
              aria-label="Get Started"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 36 }}
              className="absolute inset-y-0 right-0 z-20 flex w-[88%] max-w-[390px] flex-col border-l bg-background shadow-xl"
            >
              <div className="flex flex-col gap-3 border-b p-5 text-left">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold leading-none tracking-tight">
                    Get Started
                  </h3>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="cursor-pointer"
                    onClick={() => setOpen(false)}
                    aria-label="Close drawer"
                  >
                    <XIcon className="size-5" />
                  </Button>
                </div>
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span className="tabular-nums">
                      {completedCount} / {tasks.length} Completed
                    </span>
                    {allCompleted && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="size-3.5" />
                        All set!
                      </span>
                    )}
                  </div>
                  <Progress
                    value={progressValue}
                    className="h-1.5 w-full bg-primary/10"
                  />
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-5">
                <div className="flex flex-col rounded-lg border overflow-hidden">
                  {tasks.map((task, index) => {
                    const inputId = `shadcnspace-drawer-task-${task.id}`;
                    return (
                      <Label
                        key={task.id}
                        htmlFor={inputId}
                        className={cn(
                          "flex items-start gap-3 p-4 text-left cursor-pointer hover:bg-muted/50 transition-colors text-foreground font-normal leading-normal",
                          index !== tasks.length - 1 && "border-b",
                        )}
                      >
                        <Checkbox
                          id={inputId}
                          checked={task.completed}
                          onCheckedChange={() => toggleTask(task.id)}
                          className="mt-0.5"
                        />
                        <div className="flex flex-col gap-1 select-none">
                          <p
                            className={cn(
                              "text-sm font-medium transition-colors",
                              task.completed && "line-through text-muted-foreground",
                            )}
                          >
                            {task.title}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {task.description}
                          </p>
                        </div>
                      </Label>
                    );
                  })}
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
