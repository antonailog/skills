// 自建仿制：参考 https://uibrik.com/components/auth-forms，不是原作代码
// 布局类迷你应用框（1500×560）：单卡四态平滑变形（登录 / 注册 / 6 位验证码 / 重置密码），含高度自适应弹簧过渡、社交登录、密码显隐与顶部快捷态切换。
import * as React from "react"
import { AnimatePresence, motion } from "motion/react"
import useMeasure from "react-use-measure"
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react"
import { IconBrandGithubFilled } from "@tabler/icons-react"

import { cn } from "@/lib/utils"
import { VariantTabs } from "@/lib/variant-tabs"

type AuthMode = "signin" | "signup" | "verify" | "forgot"

const MODE_TABS = [
  { key: "signin", label: "Sign in" },
  { key: "signup", label: "Create account" },
  { key: "verify", label: "Verify code" },
  { key: "forgot", label: "Reset password" },
] as const

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  )
}

function AcmeLogo() {
  return (
    <div className="mx-auto flex size-10 items-center justify-center rounded-[11px] bg-zinc-950 text-white shadow-[0_3px_10px_rgba(0,0,0,0.16)] dark:bg-zinc-100 dark:text-zinc-950">
      <svg viewBox="0 0 24 24" className="size-5" fill="none" aria-hidden="true">
        <path
          d="M12 4.5L5.25 18.5H8.55L12 11.1L15.45 18.5H18.75L12 4.5Z"
          fill="currentColor"
        />
        <path d="M12 14.3L10.35 18.5H13.65L12 14.3Z" fill="currentColor" opacity="0.5" />
      </svg>
    </div>
  )
}

export default function UibrikAuthMorphDemo() {
  const [mode, setMode] = React.useState<AuthMode>("signin")
  const [name, setName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [showPassword, setShowPassword] = React.useState(false)
  const [otp, setOtp] = React.useState<string[]>(["", "", "", "", "", ""])
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [statusBanner, setStatusBanner] = React.useState<string | null>(null)
  const [resendCooldown, setResendCooldown] = React.useState(0)
  const otpRefs = React.useRef<Array<HTMLInputElement | null>>([])
  const [measureRef, bounds] = useMeasure()

  React.useEffect(() => {
    if (resendCooldown <= 0) return
    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [resendCooldown])

  const switchMode = (next: AuthMode) => {
    setError(null)
    setStatusBanner(null)
    setLoading(false)
    setMode(next)
  }

  const handleOAuth = (provider: "Google" | "GitHub") => {
    setError(null)
    setLoading(true)
    window.setTimeout(() => {
      setLoading(false)
      setStatusBanner(`Signed in with ${provider} as ${email || "alex@company.com"}`)
    }, 550)
  }

  const handleSignInSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid work email.")
      return
    }
    if (password.length < 4) {
      setError("Please enter your password.")
      return
    }
    setError(null)
    setLoading(true)
    window.setTimeout(() => {
      setLoading(false)
      setStatusBanner(`Welcome back, ${email.trim()}`)
    }, 550)
  }

  const handleSignUpSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      setError("Please enter your name.")
      return
    }
    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid email address.")
      return
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.")
      return
    }
    setError(null)
    setLoading(true)
    window.setTimeout(() => {
      setLoading(false)
      setOtp(["", "", "", "", "", ""])
      setMode("verify")
    }, 500)
  }

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim() || !email.includes("@")) {
      setError("Enter the email associated with your account.")
      return
    }
    setError(null)
    setLoading(true)
    window.setTimeout(() => {
      setLoading(false)
      setStatusBanner(`Reset link sent to ${email.trim()}`)
    }, 500)
  }

  const handleVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const code = otp.join("")
    if (code.length < 6) {
      setError("Enter all 6 digits to verify.")
      return
    }
    setError(null)
    setLoading(true)
    window.setTimeout(() => {
      setLoading(false)
      if (code === "123456") {
        setStatusBanner("Email verified. Your Acme workspace is ready.")
      } else {
        setError("Invalid code. Use 123456 in this preview.")
      }
    }, 450)
  }

  const handleOtpChange = (idx: number, raw: string) => {
    const digits = raw.replace(/\D/g, "")
    setError(null)
    if (digits.length > 1) {
      const next = [...otp]
      for (let i = 0; i < 6 && idx + i < 6; i++) {
        next[idx + i] = digits[i] ?? ""
      }
      setOtp(next)
      const target = Math.min(idx + digits.length, 5)
      otpRefs.current[target]?.focus()
      return
    }
    const next = [...otp]
    next[idx] = digits
    setOtp(next)
    if (digits && idx < 5) {
      otpRefs.current[idx + 1]?.focus()
    }
  }

  const handleOtpKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otp[idx] && idx > 0) {
      otpRefs.current[idx - 1]?.focus()
    }
    if (e.key === "ArrowLeft" && idx > 0) {
      otpRefs.current[idx - 1]?.focus()
    }
    if (e.key === "ArrowRight" && idx < 5) {
      otpRefs.current[idx + 1]?.focus()
    }
  }

  const displayEmail = email.trim() || "alex@company.com"

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <VariantTabs
          items={MODE_TABS}
          value={mode}
          onChange={(k) => switchMode(k as AuthMode)}
        />
        <span className="text-xs text-muted-foreground">
          点卡片内链接或上方页签观察平滑变形
        </span>
      </div>

      <div className="relative flex h-[560px] w-full flex-col items-center justify-center overflow-hidden rounded-xl border bg-[#f5f5f5] px-4 py-3 dark:bg-zinc-950">
        <motion.div
          animate={{ height: bounds.height > 0 ? bounds.height : "auto" }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-[388px] overflow-hidden rounded-2xl border border-black/[0.08] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.03)] dark:border-white/10 dark:bg-zinc-900"
        >
          <div ref={measureRef}>
          <div className="px-7 py-5">
            <AcmeLogo />

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={mode}
                initial={{ opacity: 0, y: 6, filter: "blur(2px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -6, filter: "blur(2px)" }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              >
                {/* SIGN IN */}
                {mode === "signin" && (
                  <div className="mt-3.5">
                    <div className="text-center">
                      <h2 className="text-[19px] font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                        Sign in to Acme
                      </h2>
                      <p className="mt-1 text-[13px] text-zinc-500 dark:text-zinc-400">
                        Welcome back. Pick up where you left off.
                      </p>
                    </div>

                    <div className="mt-4 space-y-2">
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => handleOAuth("Google")}
                        className="flex h-[38px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-lg border border-zinc-300/90 bg-white text-[13.5px] font-medium text-zinc-900 transition-colors hover:bg-zinc-50 disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-800/70 dark:text-zinc-100 dark:hover:bg-zinc-800"
                      >
                        <GoogleIcon className="size-4" />
                        <span>Continue with Google</span>
                      </button>
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => handleOAuth("GitHub")}
                        className="flex h-[38px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-lg bg-[#23292f] text-[13.5px] font-medium text-white transition-colors hover:bg-[#2d353d] disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
                      >
                        <IconBrandGithubFilled className="size-4" />
                        <span>Continue with GitHub</span>
                      </button>
                    </div>

                    <div className="my-3.5 flex items-center gap-3">
                      <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
                      <span className="text-[12px] text-zinc-400">or</span>
                      <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
                    </div>

                    <form onSubmit={handleSignInSubmit} className="space-y-3">
                      <div>
                        <label className="mb-1.5 block text-[12.5px] font-medium text-zinc-800 dark:text-zinc-200">
                          Email
                        </label>
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value)
                            setError(null)
                          }}
                          placeholder="you@company.com"
                          className="h-[38px] w-full rounded-lg border border-zinc-200 bg-zinc-50/90 px-3 text-[13.5px] text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-800/60 dark:text-zinc-100"
                        />
                      </div>

                      <div>
                        <div className="mb-1.5 flex items-center justify-between">
                          <label className="text-[12.5px] font-medium text-zinc-800 dark:text-zinc-200">
                            Password
                          </label>
                          <button
                            type="button"
                            onClick={() => switchMode("forgot")}
                            className="cursor-pointer text-[12px] text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                          >
                            Forgot password?
                          </button>
                        </div>
                        <div className="relative">
                          <input
                            type={showPassword ? "text" : "password"}
                            value={password}
                            onChange={(e) => {
                              setPassword(e.target.value)
                              setError(null)
                            }}
                            className="h-[38px] w-full rounded-lg border border-zinc-200 bg-zinc-50/90 pl-3 pr-9 text-[13.5px] text-zinc-900 focus:border-zinc-400 focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-800/60 dark:text-zinc-100"
                          />
                          <button
                            type="button"
                            aria-label={showPassword ? "Hide password" : "Show password"}
                            onClick={() => setShowPassword((v) => !v)}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                          >
                            {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                          </button>
                        </div>
                      </div>

                      {error && <p className="text-[12px] text-red-600 dark:text-red-400">{error}</p>}
                      {statusBanner && (
                        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-[12px] text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
                          <CheckCircle2 className="size-3.5 shrink-0" />
                          <span>{statusBanner}</span>
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={loading}
                        className="mt-1 flex h-[38px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-zinc-950 text-[13.5px] font-medium text-white transition-colors hover:bg-zinc-800 disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
                      >
                        {loading && <Loader2 className="size-3.5 animate-spin" />}
                        <span>Sign in</span>
                      </button>
                    </form>

                    <p className="mt-4 text-center text-[12.5px] text-zinc-500 dark:text-zinc-400">
                      New to Acme?{" "}
                      <button
                        type="button"
                        onClick={() => switchMode("signup")}
                        className="cursor-pointer font-semibold text-zinc-900 hover:underline dark:text-zinc-100"
                      >
                        Create an account
                      </button>
                    </p>
                  </div>
                )}

                {/* SIGN UP */}
                {mode === "signup" && (
                  <div className="mt-3">
                    <div className="text-center">
                      <h2 className="text-[18.5px] font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                        Create your Acme account
                      </h2>
                      <p className="mt-0.5 text-[12.5px] text-zinc-500 dark:text-zinc-400">
                        Free for 14 days. No card needed.
                      </p>
                    </div>

                    <div className="mt-3 space-y-1.5">
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => handleOAuth("Google")}
                        className="flex h-[35px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-lg border border-zinc-300/90 bg-white text-[13px] font-medium text-zinc-900 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800/70 dark:text-zinc-100"
                      >
                        <GoogleIcon className="size-3.5" />
                        <span>Continue with Google</span>
                      </button>
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => handleOAuth("GitHub")}
                        className="flex h-[35px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-lg bg-[#23292f] text-[13px] font-medium text-white transition-colors hover:bg-[#2d353d] dark:bg-zinc-100 dark:text-zinc-950"
                      >
                        <IconBrandGithubFilled className="size-3.5" />
                        <span>Continue with GitHub</span>
                      </button>
                    </div>

                    <div className="my-2.5 flex items-center gap-3">
                      <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
                      <span className="text-[11.5px] text-zinc-400">or</span>
                      <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
                    </div>

                    <form onSubmit={handleSignUpSubmit} className="space-y-2">
                      <div>
                        <label className="mb-1 block text-[12px] font-medium text-zinc-800 dark:text-zinc-200">
                          Name
                        </label>
                        <input
                          type="text"
                          value={name}
                          onChange={(e) => {
                            setName(e.target.value)
                            setError(null)
                          }}
                          className="h-[34px] w-full rounded-lg border border-zinc-200 bg-zinc-50/90 px-3 text-[13px] text-zinc-900 focus:border-zinc-400 focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-800/60 dark:text-zinc-100"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-[12px] font-medium text-zinc-800 dark:text-zinc-200">
                          Email
                        </label>
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value)
                            setError(null)
                          }}
                          placeholder="you@company.com"
                          className="h-[34px] w-full rounded-lg border border-zinc-200 bg-zinc-50/90 px-3 text-[13px] text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-800/60 dark:text-zinc-100"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-[12px] font-medium text-zinc-800 dark:text-zinc-200">
                          Password
                        </label>
                        <div className="relative">
                          <input
                            type={showPassword ? "text" : "password"}
                            value={password}
                            onChange={(e) => {
                              setPassword(e.target.value)
                              setError(null)
                            }}
                            className="h-[34px] w-full rounded-lg border border-zinc-200 bg-zinc-50/90 pl-3 pr-9 text-[13px] text-zinc-900 focus:border-zinc-400 focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-800/60 dark:text-zinc-100"
                          />
                          <button
                            type="button"
                            aria-label={showPassword ? "Hide password" : "Show password"}
                            onClick={() => setShowPassword((v) => !v)}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-zinc-400 hover:text-zinc-700"
                          >
                            {showPassword ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                          </button>
                        </div>
                        <p className="mt-1 text-[11.5px] text-zinc-500">At least 8 characters.</p>
                      </div>

                      {error && <p className="text-[12px] text-red-600 dark:text-red-400">{error}</p>}

                      <button
                        type="submit"
                        disabled={loading}
                        className="mt-1 flex h-[36px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-zinc-950 text-[13px] font-medium text-white transition-colors hover:bg-zinc-800 disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-950"
                      >
                        {loading && <Loader2 className="size-3.5 animate-spin" />}
                        <span>Create account</span>
                      </button>
                    </form>

                    <p className="mt-3 text-center text-[12px] text-zinc-500 dark:text-zinc-400">
                      Already have an account?{" "}
                      <button
                        type="button"
                        onClick={() => switchMode("signin")}
                        className="cursor-pointer font-semibold text-zinc-900 hover:underline dark:text-zinc-100"
                      >
                        Sign in
                      </button>
                    </p>
                  </div>
                )}

                {/* VERIFY CODE */}
                {mode === "verify" && (
                  <div className="mt-3.5">
                    <div className="text-center">
                      <h2 className="text-[19px] font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                        Check your email
                      </h2>
                      <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                        We sent a 6-digit code to{" "}
                        <span className="font-medium text-zinc-900 dark:text-zinc-100">
                          {displayEmail}
                        </span>
                        .{" "}
                        <button
                          type="button"
                          onClick={() => switchMode("signup")}
                          className="cursor-pointer font-medium text-zinc-900 hover:underline dark:text-zinc-100"
                        >
                          Change
                        </button>
                      </p>
                    </div>

                    <form onSubmit={handleVerifySubmit} className="mt-5">
                      <label className="mb-2 block text-[12.5px] font-medium text-zinc-800 dark:text-zinc-200">
                        Verification code
                      </label>
                      <div className="grid grid-cols-6 gap-2">
                        {otp.map((digit, idx) => (
                          <input
                            key={idx}
                            ref={(el) => {
                              otpRefs.current[idx] = el
                            }}
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            value={digit}
                            aria-label={`Digit ${idx + 1}`}
                            onChange={(e) => handleOtpChange(idx, e.target.value)}
                            onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                            className="h-11 w-full rounded-xl border border-zinc-200 bg-white text-center text-[16px] font-semibold text-zinc-950 transition-colors focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 dark:border-zinc-700 dark:bg-zinc-800/60 dark:text-zinc-50 dark:focus:border-zinc-300"
                          />
                        ))}
                      </div>
                      <p className="mt-2 text-[12px] text-zinc-500">
                        Use 123456 in this preview.
                      </p>

                      {error && <p className="mt-2 text-[12px] text-red-600 dark:text-red-400">{error}</p>}
                      {statusBanner && (
                        <div className="mt-3 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-[12px] text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
                          <CheckCircle2 className="size-3.5 shrink-0" />
                          <span>{statusBanner}</span>
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={loading}
                        className="mt-4 flex h-[38px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-zinc-950 text-[13.5px] font-medium text-white transition-colors hover:bg-zinc-800 disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-950"
                      >
                        {loading && <Loader2 className="size-3.5 animate-spin" />}
                        <span>Verify</span>
                      </button>
                    </form>

                    <p className="mt-4 text-center text-[12.5px] text-zinc-500 dark:text-zinc-400">
                      Didn&apos;t get it?{" "}
                      <button
                        type="button"
                        disabled={resendCooldown > 0}
                        onClick={() => {
                          setResendCooldown(30)
                          setStatusBanner(`Fresh code sent to ${displayEmail}`)
                        }}
                        className="cursor-pointer font-semibold text-zinc-900 hover:underline disabled:cursor-default disabled:opacity-50 dark:text-zinc-100"
                      >
                        {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend code"}
                      </button>
                    </p>
                  </div>
                )}

                {/* FORGOT PASSWORD */}
                {mode === "forgot" && (
                  <div className="mt-3.5">
                    <div className="text-center">
                      <h2 className="text-[19px] font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                        Reset your password
                      </h2>
                      <p className="mt-1 text-[13px] text-zinc-500 dark:text-zinc-400">
                        We&apos;ll email you a link to choose a new one.
                      </p>
                    </div>

                    <form onSubmit={handleForgotSubmit} className="mt-5 space-y-3.5">
                      <div>
                        <label className="mb-1.5 block text-[12.5px] font-medium text-zinc-800 dark:text-zinc-200">
                          Email
                        </label>
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value)
                            setError(null)
                          }}
                          placeholder="you@company.com"
                          className="h-[38px] w-full rounded-lg border border-zinc-200 bg-zinc-50/90 px-3 text-[13.5px] text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-800/60 dark:text-zinc-100"
                        />
                      </div>

                      {error && <p className="text-[12px] text-red-600 dark:text-red-400">{error}</p>}
                      {statusBanner && (
                        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-[12px] text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
                          <CheckCircle2 className="size-3.5 shrink-0" />
                          <span>{statusBanner}</span>
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={loading}
                        className="flex h-[38px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-zinc-950 text-[13.5px] font-medium text-white transition-colors hover:bg-zinc-800 disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-950"
                      >
                        {loading && <Loader2 className="size-3.5 animate-spin" />}
                        <span>Send reset link</span>
                      </button>
                    </form>

                    <div className="mt-4 text-center">
                      <button
                        type="button"
                        onClick={() => switchMode("signin")}
                        className="inline-flex cursor-pointer items-center gap-1.5 text-[12.5px] font-medium text-zinc-800 hover:underline dark:text-zinc-200"
                      >
                        <ArrowLeft className="size-3.5" />
                        <span>Back to sign in</span>
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
          </div>
        </motion.div>

        <p className="mt-3 text-center text-[11.5px] text-zinc-500 dark:text-zinc-400">
          By continuing you agree to the{" "}
          <span className="cursor-pointer hover:underline">Terms</span> and{" "}
          <span className="cursor-pointer hover:underline">Privacy Policy</span>.
        </p>
      </div>
    </div>
  )
}
