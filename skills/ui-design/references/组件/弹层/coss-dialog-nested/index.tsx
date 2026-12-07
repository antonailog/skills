// 来源：https://coss.com/ui/docs/components/dialog | 许可证：MIT（cosscom/ui 仓库 LICENSE）
// 移植说明：完整移植 Coss UI 的 Dialog、AlertDialog 及 4 个官方示例（嵌套叠压 p-dialog-3、脏表单关闭确认 p-dialog-4、表单 p-dialog-1、长文滚动 p-dialog-5）；通过 portalProps 挂载进预览卡片并将 Backdrop/Viewport 改为 absolute；嵌套父层使用 Base UI --nested-dialogs 驱动缩小、上移露出顶边与轻度降透明以便直观观察叠压层级。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import { Textarea } from "@/ui/textarea";
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPopup,
  AlertDialogTitle,
} from "./alert-dialog";
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogPopup,
  DialogTitle,
  DialogTrigger,
} from "./dialog";

const VARIANTS = [
  { key: "nested", label: "嵌套叠压" },
  { key: "close-confirm", label: "关闭二次确认" },
  { key: "form", label: "表单" },
  { key: "scrollable", label: "长滚动" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function CossDialogNestedDemo() {
  const [variant, setVariant] = useState<Variant>("nested");
  const [container, setContainer] = useState<HTMLDivElement | null>(null);

  // Nested dialog state (p-dialog-3)
  const [member, setMember] = useState({
    name: "Bora Baloglu",
    email: "bora@example.com",
  });
  const [memberDraft, setMemberDraft] = useState(member);
  const [childOpen, setChildOpen] = useState(false);

  // Close confirmation state (p-dialog-4)
  const [composeOpen, setComposeOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [message, setMessage] = useState("");

  // Form dialog state (p-dialog-1)
  const [formOpen, setFormOpen] = useState(false);
  const [profile, setProfile] = useState({
    name: "Margaret Welsh",
    username: "@maggie.welsh",
  });

  // Terms state (p-dialog-5)
  const [termsOpen, setTermsOpen] = useState(false);

  const [status, setStatus] = useState(
    "点击 Open parent，再点 Edit details 观察父弹窗缩退露出顶边",
  );

  const portalProps = { container };

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <VariantTabs
        items={VARIANTS}
        value={variant}
        onChange={(next) => {
          setVariant(next);
          setChildOpen(false);
          setComposeOpen(false);
          setConfirmOpen(false);
          setFormOpen(false);
          setTermsOpen(false);
          setStatus(
            next === "nested"
              ? "点击 Open parent，再点 Edit details 观察父弹窗缩退露出顶边"
              : next === "close-confirm"
                ? "点击 Compose，输入任意文字后点 Cancel / 遮罩会触发关闭确认"
                : next === "form"
                  ? "标准表单弹窗，带柔和底栏（DialogFooter）"
                  : "长文内容自动出现顶部与底部滚出渐隐（scrollFade）",
          );
        }}
      />

      <div
        ref={setContainer}
        className="relative flex h-[450px] w-full flex-col items-center justify-center gap-4 overflow-hidden rounded-xl border bg-background p-6"
      >
        {variant === "nested" && (
          <Dialog>
            <DialogTrigger render={<Button variant="outline" />}>
              Open parent
            </DialogTrigger>
            <DialogPopup
              showCloseButton={false}
              portalProps={portalProps}
              className="max-w-[380px]"
            >
              <DialogHeader>
                <DialogTitle>Manage team member</DialogTitle>
                <DialogDescription>
                  View and manage a user in your team.
                </DialogDescription>
              </DialogHeader>
              <DialogPanel className="grid gap-3">
                <div className="grid gap-0.5">
                  <p className="text-xs text-muted-foreground">Name</p>
                  <p className="text-sm font-medium">{member.name}</p>
                </div>
                <div className="grid gap-0.5">
                  <p className="text-xs text-muted-foreground">Email</p>
                  <p className="text-sm font-medium">{member.email}</p>
                </div>
              </DialogPanel>
              <DialogFooter>
                <DialogClose render={<Button variant="ghost" />}>
                  Close
                </DialogClose>
                <Dialog
                  open={childOpen}
                  onOpenChange={(o) => {
                    if (o) setMemberDraft(member);
                    setChildOpen(o);
                  }}
                >
                  <DialogTrigger render={<Button variant="outline" />}>
                    Edit details
                  </DialogTrigger>
                  <DialogPopup
                    showCloseButton={false}
                    portalProps={portalProps}
                    backdropClassName="bg-black/15 backdrop-blur-none"
                    className="max-w-[380px]"
                  >
                    <DialogHeader>
                      <DialogTitle>Edit details</DialogTitle>
                      <DialogDescription>
                        Make changes to the member&apos;s information.
                      </DialogDescription>
                    </DialogHeader>
                    <form
                      className="contents"
                      onSubmit={(e) => {
                        e.preventDefault();
                        setMember(memberDraft);
                        setChildOpen(false);
                        setStatus(
                          `已更新成员：${memberDraft.name} (${memberDraft.email})`,
                        );
                      }}
                    >
                      <DialogPanel className="grid gap-3">
                        <div className="grid gap-1.5">
                          <Label htmlFor="coss-member-name">Name</Label>
                          <Input
                            id="coss-member-name"
                            value={memberDraft.name}
                            onChange={(e) =>
                              setMemberDraft((prev) => ({
                                ...prev,
                                name: e.target.value,
                              }))
                            }
                            type="text"
                          />
                        </div>
                        <div className="grid gap-1.5">
                          <Label htmlFor="coss-member-email">Email</Label>
                          <Input
                            id="coss-member-email"
                            value={memberDraft.email}
                            onChange={(e) =>
                              setMemberDraft((prev) => ({
                                ...prev,
                                email: e.target.value,
                              }))
                            }
                            type="email"
                          />
                        </div>
                      </DialogPanel>
                      <DialogFooter>
                        <DialogClose render={<Button variant="ghost" />}>
                          Cancel
                        </DialogClose>
                        <Button type="submit">Save changes</Button>
                      </DialogFooter>
                    </form>
                  </DialogPopup>
                </Dialog>
              </DialogFooter>
            </DialogPopup>
          </Dialog>
        )}

        {variant === "close-confirm" && (
          <Dialog
            open={composeOpen}
            onOpenChange={(o) => {
              if (!o && message.trim()) {
                setConfirmOpen(true);
              } else {
                setComposeOpen(o);
              }
            }}
          >
            <DialogTrigger render={<Button variant="outline" />}>
              Compose
            </DialogTrigger>
            <DialogPopup
              showCloseButton={false}
              portalProps={portalProps}
              className="max-w-[380px]"
            >
              <DialogHeader>
                <DialogTitle>New message</DialogTitle>
                <DialogDescription>
                  Type something and try closing.
                </DialogDescription>
              </DialogHeader>
              <form
                className="contents"
                onSubmit={(e) => {
                  e.preventDefault();
                  setStatus(`已发送消息：${message || "(空)"}`);
                  setMessage("");
                  setComposeOpen(false);
                }}
              >
                <DialogPanel>
                  <Textarea
                    aria-label="Message"
                    placeholder="Write a message, then click Cancel or backdrop..."
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                </DialogPanel>
                <DialogFooter>
                  <DialogClose render={<Button variant="ghost" />}>
                    Cancel
                  </DialogClose>
                  <Button type="submit">Send</Button>
                </DialogFooter>
              </form>
            </DialogPopup>

            <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
              <AlertDialogPopup
                portalProps={portalProps}
                backdropClassName="bg-black/20 backdrop-blur-none"
              >
                <AlertDialogHeader>
                  <AlertDialogTitle>Discard changes?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Your message will be lost.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogClose render={<Button variant="ghost" />}>
                    Go back
                  </AlertDialogClose>
                  <Button
                    variant="destructive"
                    onClick={() => {
                      setConfirmOpen(false);
                      setMessage("");
                      setComposeOpen(false);
                      setStatus("已确认丢弃未保存的草稿");
                    }}
                  >
                    Discard
                  </Button>
                </AlertDialogFooter>
              </AlertDialogPopup>
            </AlertDialog>
          </Dialog>
        )}

        {variant === "form" && (
          <Dialog open={formOpen} onOpenChange={setFormOpen}>
            <DialogTrigger render={<Button variant="outline" />}>
              Open Dialog
            </DialogTrigger>
            <DialogPopup portalProps={portalProps} className="max-w-sm">
              <DialogHeader>
                <DialogTitle>Edit profile</DialogTitle>
                <DialogDescription>
                  Make changes to your profile here. Click save when you&apos;re
                  done.
                </DialogDescription>
              </DialogHeader>
              <form
                className="contents"
                onSubmit={(e) => {
                  e.preventDefault();
                  setFormOpen(false);
                  setStatus(`已保存资料：${profile.name} (${profile.username})`);
                }}
              >
                <DialogPanel className="grid gap-3.5">
                  <div className="grid gap-1.5">
                    <Label htmlFor="coss-profile-name">Name</Label>
                    <Input
                      id="coss-profile-name"
                      value={profile.name}
                      onChange={(e) =>
                        setProfile((prev) => ({
                          ...prev,
                          name: e.target.value,
                        }))
                      }
                      type="text"
                    />
                  </div>
                  <div className="grid gap-1.5">
                    <Label htmlFor="coss-profile-user">Username</Label>
                    <Input
                      id="coss-profile-user"
                      value={profile.username}
                      onChange={(e) =>
                        setProfile((prev) => ({
                          ...prev,
                          username: e.target.value,
                        }))
                      }
                      type="text"
                    />
                  </div>
                </DialogPanel>
                <DialogFooter>
                  <DialogClose render={<Button variant="ghost" />}>
                    Cancel
                  </DialogClose>
                  <Button type="submit">Save</Button>
                </DialogFooter>
              </form>
            </DialogPopup>
          </Dialog>
        )}

        {variant === "scrollable" && (
          <Dialog open={termsOpen} onOpenChange={setTermsOpen}>
            <DialogTrigger render={<Button variant="outline" />}>
              Terms &amp; Conditions
            </DialogTrigger>
            <DialogPopup
              showCloseButton={false}
              portalProps={portalProps}
              className="max-h-[380px] max-w-md"
            >
              <DialogHeader>
                <DialogTitle>Terms &amp; Conditions</DialogTitle>
              </DialogHeader>
              <DialogPanel>
                <div className="flex flex-col gap-4 text-sm text-muted-foreground [&_strong]:font-semibold [&_strong]:text-foreground">
                  <div className="flex flex-col gap-1">
                    <p>
                      <strong>Acceptance of Terms</strong>
                    </p>
                    <p>
                      By accessing and using this website, users agree to comply
                      with and be bound by these Terms of Service. Users who do
                      not agree with these terms should discontinue use
                      immediately.
                    </p>
                  </div>
                  <div className="flex flex-col gap-1">
                    <p>
                      <strong>User Account Responsibilities</strong>
                    </p>
                    <p>
                      Users are responsible for maintaining the confidentiality
                      of their account credentials. Any activities occurring
                      under a user&apos;s account are the sole responsibility of
                      the account holder.
                    </p>
                  </div>
                  <div className="flex flex-col gap-1">
                    <p>
                      <strong>Content Usage and Restrictions</strong>
                    </p>
                    <p>
                      The website and its original content are protected by
                      intellectual property laws. Users may not reproduce,
                      distribute, modify, or commercially exploit any content
                      without explicit written permission.
                    </p>
                  </div>
                  <div className="flex flex-col gap-1">
                    <p>
                      <strong>Limitation of Liability</strong>
                    </p>
                    <p>
                      The website provides content &ldquo;as is&rdquo; without
                      any warranties. The website owners shall not be liable for
                      direct, indirect, incidental, consequential, or punitive
                      damages arising from user interactions.
                    </p>
                  </div>
                  <div className="flex flex-col gap-1">
                    <p>
                      <strong>User Conduct Guidelines</strong>
                    </p>
                    <ul className="list-disc pl-6">
                      <li>Not upload harmful or malicious content</li>
                      <li>Respect the rights of other users</li>
                      <li>
                        Avoid activities that could disrupt website
                        functionality
                      </li>
                      <li>
                        Comply with applicable local and international laws
                      </li>
                    </ul>
                  </div>
                  <div className="flex flex-col gap-1">
                    <p>
                      <strong>Governing Law</strong>
                    </p>
                    <p>
                      These terms are governed by the laws of the jurisdiction
                      where the website is primarily operated, without regard to
                      conflict of law principles.
                    </p>
                  </div>
                </div>
              </DialogPanel>
              <DialogFooter>
                <DialogClose render={<Button variant="ghost" />}>
                  Cancel
                </DialogClose>
                <Button
                  type="button"
                  onClick={() => {
                    setTermsOpen(false);
                    setStatus("已同意 Terms & Conditions");
                  }}
                >
                  I agree
                </Button>
              </DialogFooter>
            </DialogPopup>
          </Dialog>
        )}

        <p className="text-center text-xs text-muted-foreground">{status}</p>
      </div>
    </div>
  );
}
