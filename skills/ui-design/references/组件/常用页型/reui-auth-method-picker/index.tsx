// 自建仿制：参考 https://reui.io/blocks/application/auth/auth-17，不是原作代码
// 布局类迷你应用框（1500×560）：Linear 式首屏零输入框多入口选择器，点击 Email 原地平滑展开邮箱步骤，并补齐 SAML SSO / Passkey / 备用恢复码 / 注册的同风格原地流转。
import * as React from "react"
import { AnimatePresence, motion } from "motion/react"
import { CheckCircle2, Fingerprint, KeyRound, Loader2, ShieldCheck } from "lucide-react"

type AuthView =
  | "picker"
  | "email"
  | "email-sent"
  | "sso"
  | "passkey"
  | "backup"
  | "signup"
  | "learn-more"
  | "signed-in"

function ReuiMark() {
  return (
    <div className="mx-auto flex size-10 items-center justify-center rounded-[10px] bg-zinc-950 text-white shadow-xs dark:bg-zinc-100 dark:text-zinc-950">
      <svg viewBox="0 0 24 24" className="size-5" fill="none" aria-hidden="true">
        <path
          d="M6.5 7.5V13.2C6.5 15.85 8.5 17.5 11.1 17.5C13.7 17.5 15.6 15.85 15.6 13.2V7.5"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="18.2" cy="8.2" r="1.25" fill="currentColor" />
        <path
          d="M18.2 11.4V17"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </svg>
    </div>
  )
}

export default function ReuiAuthMethodPickerDemo() {
  const [view, setView] = React.useState<AuthView>("picker")
  const [email, setEmail] = React.useState("")
  const [ssoEmail, setSsoEmail] = React.useState("")
  const [backupCode, setBackupCode] = React.useState("")
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [signedInMethod, setSignedInMethod] = React.useState<string>("")

  const go = (next: AuthView) => {
    setError(null)
    setLoading(false)
    setView(next)
  }

  const handleGoogle = () => {
    setLoading(true)
    window.setTimeout(() => {
      setLoading(false)
      setSignedInMethod("Google (alex@reui.io)")
      setView("signed-in")
    }, 450)
  }

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid email address.")
      return
    }
    setError(null)
    setLoading(true)
    window.setTimeout(() => {
      setLoading(false)
      setView("email-sent")
    }, 450)
  }

  const handleSsoSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!ssoEmail.trim()) {
      setError("Enter your work email or workspace domain.")
      return
    }
    setError(null)
    setLoading(true)
    window.setTimeout(() => {
      setLoading(false)
      setSignedInMethod(`SAML SSO (${ssoEmail.trim()})`)
      setView("signed-in")
    }, 550)
  }

  const handlePasskeyAuth = () => {
    setLoading(true)
    window.setTimeout(() => {
      setLoading(false)
      setSignedInMethod("Passkey (MacBook Touch ID)")
      setView("signed-in")
    }, 650)
  }

  const handleBackupSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (backupCode.trim().length < 6) {
      setError("Enter your 8-character recovery code (e.g. 8492-3017).")
      return
    }
    setError(null)
    setLoading(true)
    window.setTimeout(() => {
      setLoading(false)
      setSignedInMethod("Backup recovery code")
      setView("signed-in")
    }, 450)
  }

  return (
    <div className="relative flex h-[560px] w-full flex-col items-center justify-center overflow-hidden rounded-xl border bg-background px-4 text-foreground">
      <div className="w-full max-w-[304px]">
        <ReuiMark />

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5"
          >
            {/* MAIN METHOD PICKER */}
            {view === "picker" && (
              <div>
                <h2 className="text-center text-[18.5px] font-semibold tracking-tight text-foreground">
                  Log in to ReUI
                </h2>

                <div className="mt-6 space-y-2.5">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleGoogle}
                    className="flex h-[38px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-zinc-900 text-[13px] font-medium text-white transition-colors hover:bg-zinc-800 disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
                  >
                    {loading && <Loader2 className="size-3.5 animate-spin" />}
                    <span>Continue with Google</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => go("email")}
                    className="flex h-[38px] w-full cursor-pointer items-center justify-center rounded-lg border border-border bg-background text-[13px] font-medium text-foreground shadow-2xs transition-colors hover:bg-muted/60"
                  >
                    Continue with email
                  </button>

                  <button
                    type="button"
                    onClick={() => go("sso")}
                    className="flex h-[38px] w-full cursor-pointer items-center justify-center rounded-lg border border-border bg-background text-[13px] font-medium text-foreground shadow-2xs transition-colors hover:bg-muted/60"
                  >
                    Continue with SAML SSO
                  </button>

                  <button
                    type="button"
                    onClick={() => go("passkey")}
                    className="flex h-[38px] w-full cursor-pointer items-center justify-center rounded-lg border border-border bg-background text-[13px] font-medium text-foreground shadow-2xs transition-colors hover:bg-muted/60"
                  >
                    Log in with passkey
                  </button>

                  <button
                    type="button"
                    onClick={() => go("backup")}
                    className="flex h-[38px] w-full cursor-pointer items-center justify-center rounded-lg border border-border bg-background text-[13px] font-medium text-foreground shadow-2xs transition-colors hover:bg-muted/60"
                  >
                    Use backup code
                  </button>
                </div>

                <p className="mt-5 text-center text-[12.5px] text-muted-foreground">
                  Don&apos;t have an account?{" "}
                  <button
                    type="button"
                    onClick={() => go("signup")}
                    className="cursor-pointer font-medium text-foreground underline underline-offset-4 hover:text-foreground/80"
                  >
                    Sign up
                  </button>{" "}
                  or{" "}
                  <button
                    type="button"
                    onClick={() => go("learn-more")}
                    className="cursor-pointer font-medium text-foreground underline underline-offset-4 hover:text-foreground/80"
                  >
                    learn more
                  </button>
                </p>
              </div>
            )}

            {/* EMAIL REVEAL STEP (matches official ReUI preview) */}
            {view === "email" && (
              <div>
                <h2 className="text-center text-[18.5px] font-semibold tracking-tight text-foreground">
                  What&apos;s your email address?
                </h2>

                <form onSubmit={handleEmailSubmit} className="mt-6 space-y-3">
                  <div>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value)
                        setError(null)
                      }}
                      placeholder="Enter your email address..."
                      aria-label="Email address"
                      className="h-[38px] w-full rounded-lg border border-border bg-background px-3 text-[13px] text-foreground placeholder:text-muted-foreground shadow-2xs focus:border-foreground/40 focus:outline-none focus:ring-2 focus:ring-ring/20"
                    />
                    {error && (
                      <p className="mt-1.5 text-[12px] text-red-600 dark:text-red-400">{error}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="flex h-[38px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-zinc-800 text-[13px] font-medium text-white transition-colors hover:bg-zinc-900 disabled:opacity-60 dark:bg-zinc-200 dark:text-zinc-950 dark:hover:bg-white"
                  >
                    {loading && <Loader2 className="size-3.5 animate-spin" />}
                    <span>Continue with email</span>
                  </button>
                </form>

                <div className="mt-5 text-center">
                  <button
                    type="button"
                    onClick={() => go("picker")}
                    className="cursor-pointer text-[13px] font-medium text-foreground/85 transition-colors hover:text-foreground"
                  >
                    Back to login
                  </button>
                </div>
              </div>
            )}

            {/* EMAIL SENT */}
            {view === "email-sent" && (
              <div className="text-center">
                <h2 className="text-[18.5px] font-semibold tracking-tight text-foreground">
                  Check your email
                </h2>
                <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                  We sent a one-time login link to{" "}
                  <span className="font-medium text-foreground">{email.trim()}</span>.
                </p>

                <div className="mt-6 space-y-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSignedInMethod(`Email (${email.trim()})`)
                      setView("signed-in")
                    }}
                    className="flex h-[38px] w-full cursor-pointer items-center justify-center rounded-lg bg-zinc-900 text-[13px] font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950"
                  >
                    Simulate magic link click
                  </button>
                  <button
                    type="button"
                    onClick={() => go("picker")}
                    className="flex h-[36px] w-full cursor-pointer items-center justify-center rounded-lg text-[13px] font-medium text-muted-foreground hover:text-foreground"
                  >
                    Back to login
                  </button>
                </div>
              </div>
            )}

            {/* SAML SSO */}
            {view === "sso" && (
              <div>
                <h2 className="text-center text-[18.5px] font-semibold tracking-tight text-foreground">
                  Continue with SAML SSO
                </h2>
                <p className="mt-1.5 text-center text-[12.5px] text-muted-foreground">
                  Enter your work email or company domain.
                </p>

                <form onSubmit={handleSsoSubmit} className="mt-5 space-y-3">
                  <div>
                    <input
                      type="text"
                      value={ssoEmail}
                      onChange={(e) => {
                        setSsoEmail(e.target.value)
                        setError(null)
                      }}
                      placeholder="name@company.com"
                      aria-label="Work email or SSO domain"
                      className="h-[38px] w-full rounded-lg border border-border bg-background px-3 text-[13px] text-foreground placeholder:text-muted-foreground shadow-2xs focus:border-foreground/40 focus:outline-none focus:ring-2 focus:ring-ring/20"
                    />
                    {error && (
                      <p className="mt-1.5 text-[12px] text-red-600 dark:text-red-400">{error}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="flex h-[38px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-zinc-900 text-[13px] font-medium text-white transition-colors hover:bg-zinc-800 disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-950"
                  >
                    {loading && <Loader2 className="size-3.5 animate-spin" />}
                    <span>Continue with SSO</span>
                  </button>
                </form>

                <div className="mt-5 text-center">
                  <button
                    type="button"
                    onClick={() => go("picker")}
                    className="cursor-pointer text-[13px] font-medium text-foreground/85 hover:text-foreground"
                  >
                    Back to login
                  </button>
                </div>
              </div>
            )}

            {/* PASSKEY */}
            {view === "passkey" && (
              <div className="text-center">
                <h2 className="text-[18.5px] font-semibold tracking-tight text-foreground">
                  Log in with passkey
                </h2>
                <p className="mt-1.5 text-[12.5px] text-muted-foreground">
                  Use Touch ID, Face ID or a hardware security key.
                </p>

                <div className="my-5 flex justify-center">
                  <div className="flex size-14 items-center justify-center rounded-2xl border border-border bg-muted/40">
                    <Fingerprint className="size-7 text-foreground/80" />
                  </div>
                </div>

                <button
                  type="button"
                  disabled={loading}
                  onClick={handlePasskeyAuth}
                  className="flex h-[38px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-zinc-900 text-[13px] font-medium text-white transition-colors hover:bg-zinc-800 disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-950"
                >
                  {loading && <Loader2 className="size-3.5 animate-spin" />}
                  <span>{loading ? "Waiting for device…" : "Verify with passkey"}</span>
                </button>

                <div className="mt-5">
                  <button
                    type="button"
                    onClick={() => go("picker")}
                    className="cursor-pointer text-[13px] font-medium text-foreground/85 hover:text-foreground"
                  >
                    Back to login
                  </button>
                </div>
              </div>
            )}

            {/* BACKUP CODE */}
            {view === "backup" && (
              <div>
                <h2 className="text-center text-[18.5px] font-semibold tracking-tight text-foreground">
                  Use a backup code
                </h2>
                <p className="mt-1.5 text-center text-[12.5px] text-muted-foreground">
                  Enter one of your single-use recovery codes.
                </p>

                <form onSubmit={handleBackupSubmit} className="mt-5 space-y-3">
                  <div>
                    <div className="relative">
                      <KeyRound className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                      <input
                        type="text"
                        value={backupCode}
                        onChange={(e) => {
                          setBackupCode(e.target.value)
                          setError(null)
                        }}
                        placeholder="8492-3017"
                        aria-label="Backup code"
                        className="h-[38px] w-full rounded-lg border border-border bg-background pl-8.5 pr-3 font-mono text-[13px] text-foreground placeholder:text-muted-foreground shadow-2xs focus:border-foreground/40 focus:outline-none focus:ring-2 focus:ring-ring/20"
                      />
                    </div>
                    {error && (
                      <p className="mt-1.5 text-[12px] text-red-600 dark:text-red-400">{error}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="flex h-[38px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-zinc-900 text-[13px] font-medium text-white transition-colors hover:bg-zinc-800 disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-950"
                  >
                    {loading && <Loader2 className="size-3.5 animate-spin" />}
                    <span>Verify backup code</span>
                  </button>
                </form>

                <div className="mt-5 text-center">
                  <button
                    type="button"
                    onClick={() => go("picker")}
                    className="cursor-pointer text-[13px] font-medium text-foreground/85 hover:text-foreground"
                  >
                    Back to login
                  </button>
                </div>
              </div>
            )}

            {/* SIGN UP */}
            {view === "signup" && (
              <div>
                <h2 className="text-center text-[18.5px] font-semibold tracking-tight text-foreground">
                  Create your ReUI account
                </h2>
                <div className="mt-6 space-y-2.5">
                  <button
                    type="button"
                    onClick={handleGoogle}
                    className="flex h-[38px] w-full cursor-pointer items-center justify-center rounded-lg bg-zinc-900 text-[13px] font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950"
                  >
                    Sign up with Google
                  </button>
                  <button
                    type="button"
                    onClick={() => go("email")}
                    className="flex h-[38px] w-full cursor-pointer items-center justify-center rounded-lg border border-border bg-background text-[13px] font-medium text-foreground shadow-2xs transition-colors hover:bg-muted/60"
                  >
                    Sign up with email
                  </button>
                </div>
                <p className="mt-5 text-center text-[12.5px] text-muted-foreground">
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={() => go("picker")}
                    className="cursor-pointer font-medium text-foreground underline underline-offset-4"
                  >
                    Log in
                  </button>
                </p>
              </div>
            )}

            {/* LEARN MORE */}
            {view === "learn-more" && (
              <div className="text-center">
                <div className="mx-auto mb-3 flex size-10 items-center justify-center rounded-xl border border-border bg-muted/50">
                  <ShieldCheck className="size-5 text-foreground/80" />
                </div>
                <h2 className="text-[17px] font-semibold tracking-tight text-foreground">
                  Passwordless by default
                </h2>
                <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">
                  ReUI supports Google OAuth, magic email links, enterprise SAML 2.0 SSO, WebAuthn
                  passkeys and offline recovery codes.
                </p>
                <div className="mt-5">
                  <button
                    type="button"
                    onClick={() => go("picker")}
                    className="flex h-[36px] w-full cursor-pointer items-center justify-center rounded-lg border border-border bg-background text-[13px] font-medium text-foreground hover:bg-muted/60"
                  >
                    Back to login
                  </button>
                </div>
              </div>
            )}

            {/* SIGNED IN FEEDBACK */}
            {view === "signed-in" && (
              <div className="text-center">
                <div className="mx-auto mb-3 flex size-11 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
                  <CheckCircle2 className="size-5" />
                </div>
                <h2 className="text-[18px] font-semibold tracking-tight text-foreground">
                  Signed in to ReUI
                </h2>
                <p className="mt-1.5 text-[12.5px] text-muted-foreground">
                  Authenticated via <span className="font-medium text-foreground">{signedInMethod}</span>
                </p>
                <div className="mt-6">
                  <button
                    type="button"
                    onClick={() => go("picker")}
                    className="flex h-[36px] w-full cursor-pointer items-center justify-center rounded-lg border border-border bg-background text-[13px] font-medium text-foreground hover:bg-muted/60"
                  >
                    Switch account
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
