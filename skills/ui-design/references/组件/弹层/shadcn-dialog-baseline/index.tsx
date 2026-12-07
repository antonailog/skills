// 来源：https://ui.shadcn.com/docs/components/dialog | 许可证：MIT（shadcn-ui/ui 仓库 LICENSE.md）
// 移植说明：完整保留 shadcn new-york-v4 Dialog 与 AlertDialog（含 size="sm" 与 AlertDialogMedia），将 Portal 挂载进预览卡片并改 Overlay/Content 为 absolute 定位。

import { useState } from "react";
import { Trash2Icon } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "./dialog-contained";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./dialog-contained";

const VARIANTS = [
  { key: "dialog", label: "Dialog 表单" },
  { key: "alert", label: "AlertDialog 确认" },
  { key: "alert-media", label: "AlertDialog 小尺寸+图标" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function ShadcnDialogBaselineDemo() {
  const [variant, setVariant] = useState<Variant>("dialog");
  const [container, setContainer] = useState<HTMLDivElement | null>(null);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [profile, setProfile] = useState({
    name: "Pedro Duarte",
    username: "@peduarte",
  });
  const [draft, setDraft] = useState(profile);
  const [status, setStatus] = useState<string>("点击下方按钮打开对应弹窗");

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <VariantTabs
        items={VARIANTS}
        value={variant}
        onChange={(next) => {
          setVariant(next);
          setDialogOpen(false);
          setStatus(
            next === "dialog"
              ? "点遮罩、右上角叉号或按 Esc 均可关闭"
              : "AlertDialog 强制表态：点遮罩不会关闭，须点按钮或 Esc",
          );
        }}
      />

      <div
        ref={setContainer}
        className="relative flex h-[430px] w-full flex-col items-center justify-center gap-4 overflow-hidden rounded-xl border bg-background p-6"
      >
        {variant === "dialog" && (
          <>
            <div className="rounded-lg border bg-muted/40 px-4 py-3 text-center text-sm">
              <div className="font-medium text-foreground">{profile.name}</div>
              <div className="text-xs text-muted-foreground">
                {profile.username}
              </div>
            </div>

            <Dialog
              open={dialogOpen}
              onOpenChange={(open) => {
                if (open) setDraft(profile);
                setDialogOpen(open);
              }}
            >
              <DialogTrigger asChild>
                <Button variant="outline">Open Dialog</Button>
              </DialogTrigger>
              <DialogContent
                container={container}
                className="sm:max-w-[425px]"
              >
                <form
                  className="grid gap-4"
                  onSubmit={(e) => {
                    e.preventDefault();
                    setProfile(draft);
                    setDialogOpen(false);
                    setStatus(`已保存资料：${draft.name} (${draft.username})`);
                  }}
                >
                  <DialogHeader>
                    <DialogTitle>Edit profile</DialogTitle>
                    <DialogDescription>
                      Make changes to your profile here. Click save when
                      you&apos;re done.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4">
                    <div className="grid gap-3">
                      <Label htmlFor="shadcn-dialog-name">Name</Label>
                      <Input
                        id="shadcn-dialog-name"
                        name="name"
                        value={draft.name}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            name: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div className="grid gap-3">
                      <Label htmlFor="shadcn-dialog-username">Username</Label>
                      <Input
                        id="shadcn-dialog-username"
                        name="username"
                        value={draft.username}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            username: e.target.value,
                          }))
                        }
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button type="button" variant="outline">
                        Cancel
                      </Button>
                    </DialogClose>
                    <Button type="submit">Save changes</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </>
        )}

        {variant === "alert" && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline">Show Dialog</Button>
            </AlertDialogTrigger>
            <AlertDialogContent container={container}>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete
                  your account and remove your data from our servers.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel
                  onClick={() => setStatus("已取消账户删除操作")}
                >
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => setStatus("已确认执行 Continue 操作")}
                >
                  Continue
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}

        {variant === "alert-media" && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive">Delete chat</Button>
            </AlertDialogTrigger>
            <AlertDialogContent container={container} size="sm">
              <AlertDialogHeader>
                <AlertDialogMedia className="bg-destructive/10 text-destructive">
                  <Trash2Icon />
                </AlertDialogMedia>
                <AlertDialogTitle>Delete chat?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently delete this chat conversation. View
                  Settings delete any memories saved during this chat.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel
                  variant="outline"
                  onClick={() => setStatus("已取消删除对话")}
                >
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction
                  variant="destructive"
                  onClick={() => setStatus("已确认删除对话")}
                >
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}

        <p className="text-center text-xs text-muted-foreground">{status}</p>
      </div>
    </div>
  );
}
