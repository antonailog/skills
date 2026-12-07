// 来源：https://www.cult-ui.com/docs/components/expandable-screen （registry expandable-screen.json + expandable-screen-demo.json），许可证 MIT（nolly-studio/cult-ui）
// 移植：保留 ExpandableScreen / Trigger / Content / Background 完整组合原语与官方 Waitlist 演示页；
// 将 fixed inset-0 改为框内 absolute inset-0、min-h-screen 改为 h-full，并去掉会锁宿主页面滚动的 document.body.style.overflow；
// 替换 next/image 占位头像为内联 SVG，补充表单提交成功态以便在候选页完整试用。
import { useId, useState, type FormEvent } from "react";
import { CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";
import { Textarea } from "@/ui/textarea";
import {
  ExpandableScreen,
  ExpandableScreenBackground,
  ExpandableScreenContent,
  ExpandableScreenTrigger,
} from "./expandable-screen";

const AVATAR_SVG = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
    <defs>
      <linearGradient id="av" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#e4e4e7"/>
        <stop offset="100%" stop-color="#a1a1aa"/>
      </linearGradient>
    </defs>
    <rect width="96" height="96" rx="48" fill="url(#av)"/>
    <circle cx="48" cy="37" r="16" fill="#27272a"/>
    <path d="M20 84 C 24 63, 72 63, 76 84" fill="#27272a"/>
  </svg>
`)}`;

const formFieldClassName =
  "w-full rounded-lg border-0 bg-primary-foreground px-4 text-primary shadow-none placeholder:text-primary/50 focus-visible:ring-2 focus-visible:ring-primary/20 transition-all text-sm";

export default function Demo() {
  const nameId = useId();
  const emailId = useId();
  const websiteId = useId();
  const companySizeId = useId();
  const messageId = useId();
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
      <ExpandableScreen
        layoutId="cta-card"
        triggerRadius="100px"
        contentRadius="20px"
        onExpandChange={(open) => {
          if (!open) setSubmitted(false);
        }}
      >
        <ExpandableScreenBackground
          className="pointer-events-none absolute inset-0"
          trigger={
            <div
              className="h-full w-full opacity-40 dark:opacity-25"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 50% 42%, color-mix(in oklab, var(--foreground) 8%, transparent), transparent 62%)",
              }}
            />
          }
        />

        <div className="relative flex h-full flex-col items-center justify-center px-6 py-10">
          <div className="relative z-10 flex flex-col items-center gap-5 text-center">
            <h1 className="max-w-2xl text-4xl leading-[94%] font-normal tracking-[-0.03em] text-foreground sm:text-5xl md:text-6xl">
              Join the waitlist
            </h1>

            <p className="max-w-xl px-2 text-base leading-[160%] text-muted-foreground sm:text-lg">
              Be among the first to experience our next-generation platform. Get
              early access to exclusive features and help shape the future of
              productivity.
            </p>

            <ExpandableScreenTrigger>
              <div className="flex h-14 items-center justify-center rounded-full px-8 text-lg font-normal tracking-[-0.01em] text-primary-foreground sm:text-xl">
                Get early access
              </div>
            </ExpandableScreenTrigger>
          </div>
        </div>

        <ExpandableScreenContent className="bg-primary">
          <div className="relative z-10 mx-auto flex h-full w-full max-w-[1080px] flex-col items-center justify-center gap-8 p-6 sm:p-8 lg:flex-row lg:gap-14 lg:px-14 lg:py-8">
            <div className="flex w-full flex-1 flex-col justify-center space-y-3">
              <h2 className="text-3xl leading-none font-medium tracking-[-0.03em] text-primary-foreground sm:text-4xl">
                Reserve your spot
              </h2>

              <div className="space-y-4 pt-3">
                <div className="flex gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-foreground/10">
                    <svg
                      className="h-5 w-5 text-primary-foreground"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <title>Priority access</title>
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </div>
                  <p className="text-sm leading-[150%] text-primary-foreground sm:text-base">
                    Get priority access to new features and updates before
                    public release.
                  </p>
                </div>

                <div className="flex gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-foreground/10">
                    <svg
                      className="h-5 w-5 text-primary-foreground"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <title>Early community</title>
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13 10V3L4 14h7v7l9-11h-7z"
                      />
                    </svg>
                  </div>
                  <p className="text-sm leading-[150%] text-primary-foreground sm:text-base">
                    Join a community of early adopters and help influence our
                    product roadmap.
                  </p>
                </div>
              </div>

              <div className="mt-4 border-t border-primary-foreground/20 pt-5">
                <p className="mb-3.5 text-base leading-[150%] text-primary-foreground sm:text-lg">
                  The waitlist has been a game-changer for our workflow. Highly
                  recommend joining early.
                </p>
                <div className="flex items-center gap-3">
                  <img
                    src={AVATAR_SVG}
                    alt="Alex Rivera"
                    width={44}
                    height={44}
                    className="h-10 w-10 rounded-full object-cover"
                  />
                  <div>
                    <p className="text-sm font-medium text-primary-foreground sm:text-base">
                      Alex Rivera
                    </p>
                    <p className="text-xs text-primary-foreground/70 sm:text-sm">
                      Early Access Member
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="w-full flex-1">
              {submitted ? (
                <div className="flex flex-col items-start gap-4 rounded-2xl bg-primary-foreground/10 p-6 text-primary-foreground">
                  <CheckCircle2 className="size-8" />
                  <div className="space-y-1">
                    <h3 className="text-xl font-medium">You&apos;re on the list</h3>
                    <p className="text-sm text-primary-foreground/80">
                      We&apos;ve reserved your early access spot and will reach out
                      shortly.
                    </p>
                  </div>
                  <Button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="rounded-full bg-primary-foreground px-6 text-primary hover:bg-primary-foreground/90"
                  >
                    Submit another response
                  </Button>
                </div>
              ) : (
                <form className="space-y-3.5" onSubmit={handleSubmit}>
                  <div>
                    <Label
                      htmlFor={nameId}
                      className="mb-1.5 block font-mono text-[10px] font-normal tracking-[0.5px] text-primary-foreground uppercase"
                    >
                      FULL NAME *
                    </Label>
                    <Input
                      type="text"
                      id={nameId}
                      name="name"
                      placeholder="Jordan Lin"
                      className={cn(formFieldClassName, "h-9 py-2")}
                    />
                  </div>

                  <div>
                    <Label
                      htmlFor={emailId}
                      className="mb-1.5 block font-mono text-[10px] font-normal tracking-[0.5px] text-primary-foreground uppercase"
                    >
                      EMAIL *
                    </Label>
                    <Input
                      type="email"
                      id={emailId}
                      name="email"
                      placeholder="jordan@studio.dev"
                      className={cn(formFieldClassName, "h-9 py-2")}
                    />
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row">
                    <div className="flex-1">
                      <Label
                        htmlFor={websiteId}
                        className="mb-1.5 block font-mono text-[10px] font-normal tracking-[0.5px] text-primary-foreground uppercase"
                      >
                        USE CASE
                      </Label>
                      <Input
                        type="text"
                        id={websiteId}
                        name="use-case"
                        placeholder="e.g., Project management, Team collaboration"
                        className={cn(formFieldClassName, "h-9 py-2")}
                      />
                    </div>
                    <div className="w-full sm:w-32">
                      <Label
                        htmlFor={companySizeId}
                        className="mb-1.5 block font-mono text-[10px] font-normal tracking-[0.5px] text-primary-foreground uppercase"
                      >
                        TEAM SIZE
                      </Label>
                      <Select name="team-size" defaultValue="6-20">
                        <SelectTrigger
                          id={companySizeId}
                          className={cn(formFieldClassName, "h-9 py-2")}
                        >
                          <SelectValue placeholder="Select" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="solo">Solo</SelectItem>
                          <SelectItem value="2-5">2-5</SelectItem>
                          <SelectItem value="6-20">6-20</SelectItem>
                          <SelectItem value="21-50">21-50</SelectItem>
                          <SelectItem value="50+">50+</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label
                      htmlFor={messageId}
                      className="mb-1.5 block font-mono text-[10px] font-normal tracking-[0.5px] text-primary-foreground uppercase"
                    >
                      WHAT ARE YOU MOST EXCITED ABOUT?
                    </Label>
                    <Textarea
                      id={messageId}
                      name="excited-about"
                      rows={2}
                      placeholder="Tell us what features you're looking forward to..."
                      className={cn(formFieldClassName, "min-h-16 resize-none py-2.5")}
                    />
                  </div>

                  <Button
                    type="submit"
                    className="h-10 w-full cursor-pointer rounded-full bg-primary-foreground px-8 py-2.5 font-medium tracking-[-0.03em] text-primary transition-colors hover:bg-primary-foreground/90"
                  >
                    Join waitlist
                  </Button>
                </form>
              )}
            </div>
          </div>
        </ExpandableScreenContent>
      </ExpandableScreen>
    </div>
  );
}
