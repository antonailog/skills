// 来源：https://ui.watermelon.sh/block/auth-03（WatermelonCorp/watermelon-platform），许可证 MIT
// 移植：将外层 min-h-screen 适配进 560px 迷你应用框并支持内容滚动；接通本地提交/社交登录/忘记密码反馈条，保留原作方角卡片、双模页签、密码显隐与图标。
import * as React from "react"
import { FaGithub, FaGoogle } from "react-icons/fa"
import {
  MdArrowForward,
  MdCheckCircle,
  MdEmail,
  MdLock,
  MdPerson,
  MdVisibility,
  MdVisibilityOff,
} from "react-icons/md"

import { Button } from "@/ui/button"
import { Input } from "@/ui/input"
import { Label } from "@/ui/label"
import { Separator } from "@/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs"

interface Auth3SocialProvider {
  id: string
  label: string
  icon: React.ReactNode
}

const DEFAULT_SOCIAL_PROVIDERS: Auth3SocialProvider[] = [
  {
    id: "google",
    label: "Google",
    icon: <FaGoogle className="h-4 w-4" />,
  },
  {
    id: "github",
    label: "GitHub",
    icon: <FaGithub className="h-4 w-4" />,
  },
]

interface PasswordInputProps {
  id: string
  placeholder: string
  value: string
  onChange: (v: string) => void
  autoComplete?: string
}

function PasswordInput({
  id,
  placeholder,
  value,
  onChange,
  autoComplete,
}: PasswordInputProps) {
  const [visible, setVisible] = React.useState(false)

  return (
    <div className="relative">
      <MdLock className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        id={id}
        type={visible ? "text" : "password"}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        className="h-10 rounded-none border-transparent bg-muted pr-10 pl-10 shadow-none focus-visible:border-primary/50 focus-visible:ring-primary/20"
        required
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
        aria-label={visible ? "Hide password" : "Show password"}
      >
        {visible ? (
          <MdVisibilityOff className="h-4 w-4" />
        ) : (
          <MdVisibility className="h-4 w-4" />
        )}
      </button>
    </div>
  )
}

export default function WatermelonAuthTabsDemo() {
  const [siEmail, setSiEmail] = React.useState("")
  const [siPassword, setSiPassword] = React.useState("")

  const [suName, setSuName] = React.useState("")
  const [suEmail, setSuEmail] = React.useState("")
  const [suPassword, setSuPassword] = React.useState("")

  const [statusMessage, setStatusMessage] = React.useState<string | null>(null)
  const timerRef = React.useRef<number | null>(null)

  const notify = (msg: string) => {
    setStatusMessage(msg)
    if (timerRef.current) window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => setStatusMessage(null), 3200)
  }

  React.useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current)
    }
  }, [])

  const handleSignIn = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    notify(`Signed in as ${siEmail || "demo@company.com"}`)
  }

  const handleSignUp = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    notify(`Account created for ${suName || suEmail || "new user"}`)
  }

  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
      <div className="flex h-full w-full items-start justify-center overflow-y-auto px-4 py-8 sm:items-center">
        <div className="w-full max-w-md space-y-4">
          <div className="rounded-none border border-border bg-card shadow-sm">
            <Tabs defaultValue="signin" className="w-full gap-0">
              <TabsList className="grid h-12! w-full grid-cols-2 rounded-none border-b border-border bg-muted p-1">
                <TabsTrigger
                  value="signin"
                  className="rounded-none text-sm font-medium data-[state=active]:bg-background data-[state=active]:shadow-sm"
                >
                  Sign in
                </TabsTrigger>
                <TabsTrigger
                  value="signup"
                  className="rounded-none text-sm font-medium data-[state=active]:bg-background data-[state=active]:shadow-sm"
                >
                  Create account
                </TabsTrigger>
              </TabsList>

              <TabsContent value="signin" className="p-4">
                <form onSubmit={handleSignIn} className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    {DEFAULT_SOCIAL_PROVIDERS.map((provider) => (
                      <Button
                        key={provider.id}
                        variant="outline"
                        type="button"
                        className="h-10 gap-2 rounded-none border-0 bg-muted text-sm font-medium shadow-none"
                        onClick={() =>
                          notify(`Continuing with ${provider.label} OAuth…`)
                        }
                      >
                        {provider.icon}
                        {provider.label}
                      </Button>
                    ))}
                  </div>
                  <div className="flex items-center gap-3">
                    <Separator className="flex-1" />
                    <span className="shrink-0 text-xs text-muted-foreground">
                      or
                    </span>
                    <Separator className="flex-1" />
                  </div>
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="auth3-si-email"
                      className="text-sm font-medium"
                    >
                      Email address
                    </Label>
                    <div className="relative">
                      <MdEmail className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="auth3-si-email"
                        type="email"
                        placeholder="you@company.com"
                        value={siEmail}
                        onChange={(e) => setSiEmail(e.target.value)}
                        autoComplete="email"
                        className="h-10 rounded-none border-transparent bg-muted pl-10 shadow-none focus-visible:border-primary/50 focus-visible:ring-primary/20"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <Label
                        htmlFor="auth3-si-password"
                        className="text-sm font-medium"
                      >
                        Password
                      </Label>
                      <button
                        type="button"
                        onClick={() =>
                          notify("Password reset link sent (demo)")
                        }
                        className="rounded-none text-xs text-primary underline-offset-4 transition-all hover:underline"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <PasswordInput
                      id="auth3-si-password"
                      placeholder="••••••••••"
                      value={siPassword}
                      onChange={setSiPassword}
                      autoComplete="current-password"
                    />
                  </div>

                  <Button
                    type="submit"
                    className="h-10 w-full gap-2 rounded-none font-semibold shadow-[0px_0px_4px_1px_rgba(0,0,0,0.05),inset_0_0px_4px_1px_rgba(255,255,255,0.45),inset_0_1px_0px_0px_rgba(255,255,255,0.35)]"
                  >
                    Sign in
                    <MdArrowForward className="h-4 w-4" />
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="signup" className="space-y-4 p-5">
                <div className="grid grid-cols-2 gap-3">
                  {DEFAULT_SOCIAL_PROVIDERS.map((provider) => (
                    <Button
                      key={provider.id}
                      variant="outline"
                      type="button"
                      className="h-10 gap-2 rounded-none border-0 bg-muted text-sm font-medium shadow-none"
                      onClick={() =>
                        notify(`Continuing with ${provider.label} OAuth…`)
                      }
                    >
                      {provider.icon}
                      {provider.label}
                    </Button>
                  ))}
                </div>

                <div className="flex items-center gap-3">
                  <Separator className="flex-1" />
                  <span className="shrink-0 text-xs text-muted-foreground">
                    or
                  </span>
                  <Separator className="flex-1" />
                </div>

                <form onSubmit={handleSignUp} className="space-y-3.5">
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="auth3-su-name"
                      className="text-sm font-medium"
                    >
                      Full name
                    </Label>
                    <div className="relative">
                      <MdPerson className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="auth3-su-name"
                        type="text"
                        placeholder="Jane Smith"
                        value={suName}
                        onChange={(e) => setSuName(e.target.value)}
                        autoComplete="name"
                        className="h-10 rounded-none border-0 border-transparent bg-muted pl-10 shadow-none focus-visible:border-primary/50 focus-visible:ring-primary/20"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label
                      htmlFor="auth3-su-email"
                      className="text-sm font-medium"
                    >
                      Work email
                    </Label>
                    <div className="relative">
                      <MdEmail className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="auth3-su-email"
                        type="email"
                        placeholder="jane@company.com"
                        value={suEmail}
                        onChange={(e) => setSuEmail(e.target.value)}
                        className="h-10 rounded-none border-0 border-transparent bg-muted pl-10 shadow-none focus-visible:border-primary/50 focus-visible:ring-primary/20"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label
                      htmlFor="auth3-su-password"
                      className="text-sm font-medium"
                    >
                      Password
                    </Label>
                    <PasswordInput
                      id="auth3-su-password"
                      placeholder="At least 8 characters"
                      value={suPassword}
                      onChange={setSuPassword}
                    />
                  </div>

                  <Button
                    type="submit"
                    className="mt-1 h-10 w-full gap-2 rounded-none font-semibold shadow-[0px_0px_4px_1px_rgba(0,0,0,0.05),inset_0_0px_4px_1px_rgba(255,255,255,0.45),inset_0_1px_0px_0px_rgba(255,255,255,0.35)]"
                  >
                    Create account
                    <MdArrowForward className="h-4 w-4" />
                  </Button>

                  <p className="text-center text-xs leading-relaxed text-muted-foreground">
                    By creating an account you agree to our{" "}
                    <button
                      type="button"
                      onClick={() => notify("Terms of Service (demo)")}
                      className="text-primary underline-offset-4 hover:underline"
                    >
                      Terms of Service
                    </button>{" "}
                    and{" "}
                    <button
                      type="button"
                      onClick={() => notify("Privacy Policy (demo)")}
                      className="text-primary underline-offset-4 hover:underline"
                    >
                      Privacy Policy
                    </button>
                    .
                  </p>
                </form>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>

      {statusMessage && (
        <div
          role="status"
          className="absolute right-4 bottom-4 z-20 flex items-center gap-2 border border-border bg-card px-3.5 py-2 text-xs font-medium text-card-foreground shadow-md"
        >
          <MdCheckCircle className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{statusMessage}</span>
        </div>
      )}
    </div>
  )
}
