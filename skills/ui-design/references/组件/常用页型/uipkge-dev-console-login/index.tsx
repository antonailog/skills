// 来源：https://uipkge.dev/blocks/login-01 (MIT)
// 移植说明：min-h-screen 适配 1500x560 迷你应用框，success/warning 语义色改用 emerald/amber，增加提交与 OAuth 框内反馈及企业域一键跳转 SSO。

import * as React from "react";
import {
  ArrowRight,
  CheckCircle2,
  Fingerprint,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
  Terminal,
  Zap,
} from "lucide-react";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import { Separator } from "@/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import { cn } from "@/lib/utils";

function GithubIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5C5.7.5.5 5.7.5 12c0 5.1 3.3 9.4 7.9 10.9.6.1.8-.3.8-.6v-2c-3.2.7-3.9-1.5-3.9-1.5-.5-1.4-1.3-1.7-1.3-1.7-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.7 1.3 3.4 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.8 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.3 1.2a11.4 11.4 0 016 0C17 4.7 18 5 18 5c.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.5-2.7 5.5-5.3 5.8.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6 4.6-1.5 7.9-5.8 7.9-10.9C23.5 5.7 18.3.5 12 .5z" />
    </svg>
  );
}

interface Login01Props {
  className?: string;
  onSubmit?: (payload: { method: string; email: string; password?: string; domain?: string }) => void;
  onForgotPassword?: () => void;
  onSignUp?: () => void;
  onOAuth?: (provider: "github" | "google") => void;
}

export function Login01({
  className,
  onSubmit,
  onForgotPassword,
  onSignUp,
  onOAuth,
}: Login01Props) {
  const [authMethod, setAuthMethod] = React.useState<"password" | "passkey" | "sso">("password");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [ssoDomain, setSsoDomain] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);

  const enterpriseDomain = React.useMemo(() => {
    const parts = email.split("@");
    if (parts.length < 2) return "";
    const domain = parts[1].toLowerCase().trim();
    if (
      domain &&
      !["gmail.com", "yahoo.com", "hotmail.com", "outlook.com", "icloud.com"].includes(domain) &&
      domain.includes(".")
    ) {
      return domain;
    }
    return "";
  }, [email]);

  const isEnterpriseEmail = Boolean(enterpriseDomain);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isLoading) return;
    setIsLoading(true);
    window.setTimeout(() => {
      setIsLoading(false);
      onSubmit?.({
        method: authMethod,
        email,
        password,
        domain: ssoDomain,
      });
    }, 800);
  }

  return (
    <div
      data-slot="login-01"
      className={cn(
        "bg-background grid h-full w-full grid-cols-1 overflow-y-auto lg:grid-cols-12",
        className,
      )}
    >
      {/* Left Hero Brand & Proof Pane (Desktop) */}
      <div className="border-border bg-muted/30 relative hidden flex-col justify-between gap-4 overflow-hidden border-r p-6 lg:col-span-6 lg:flex lg:p-7 xl:col-span-7 xl:p-8">
        <div className="relative z-10 flex items-center gap-2.5">
          <div className="bg-primary text-primary-foreground flex size-8 items-center justify-center rounded-lg font-bold shadow-xs">
            <Zap className="size-4 fill-current" />
          </div>
          <span className="text-foreground text-base font-bold tracking-tight">UIPKGE Studio</span>
        </div>

        {/* Live Code/Terminal Showcase Widget */}
        <div className="relative z-10 my-auto max-w-xl space-y-3.5">
          <div className="space-y-1.5">
            <div className="border-primary/20 bg-primary/10 text-primary inline-flex items-center gap-2 rounded-full border px-3 py-0.5 font-mono text-xs font-semibold">
              <Terminal className="size-3.5" />
              <span>Developer Cloud Console v4.8</span>
            </div>
            <h2 className="text-foreground text-2xl leading-tight font-bold tracking-tight xl:text-[28px]">
              The dual-framework UI registry for mission-critical software.
            </h2>
            <p className="text-muted-foreground text-xs leading-relaxed">
              Own your source code without runtime dependency lock-in. Built with Tailwind CSS v4, OKLCH color spaces,
              and headless accessibility primitives.
            </p>
          </div>

          {/* Terminal Widget */}
          <div className="border-border bg-card overflow-hidden rounded-xl border shadow-lg">
            <div className="border-border bg-muted/40 flex items-center justify-between border-b px-4 py-1.5">
              <div className="flex items-center gap-2">
                <span className="bg-destructive/70 size-2.5 rounded-full" />
                <span className="size-2.5 rounded-full bg-amber-500/70" />
                <span className="size-2.5 rounded-full bg-emerald-500/70" />
                <span className="text-muted-foreground ml-2 font-mono text-xs">auth-session-init.ts</span>
              </div>
              <Badge variant="outline" className="font-mono text-[11px]">
                mTLS Encrypted
              </Badge>
            </div>
            <div className="bg-card/90 space-y-0.5 p-3 font-mono text-xs leading-relaxed">
              <p className="text-muted-foreground">// Validating SAML 2.0 / WebAuthn identity assertion</p>
              <p className="text-foreground">
                <span className="text-primary font-bold">const</span> session ={" "}
                <span className="text-primary font-bold">await</span> auth.
                <span className="text-foreground font-semibold">verifyCredentials</span>({"{"}
              </p>
              <p className="text-foreground pl-4">
                tenant: <span className="text-emerald-600 dark:text-emerald-400">&apos;cyberdyne-systems.internal&apos;</span>,
              </p>
              <p className="text-foreground pl-4">
                protocols: [<span className="text-emerald-600 dark:text-emerald-400">&apos;webauthn-fido2&apos;</span>,{" "}
                <span className="text-emerald-600 dark:text-emerald-400">&apos;saml2-okta&apos;</span>]
              </p>
              <p className="text-foreground">{"}"});</p>
              <p className="flex items-center gap-1.5 pt-1 font-medium text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="size-3.5" />
                <span>✓ Cryptographic identity handshaking verified (0.8ms)</span>
              </p>
            </div>
          </div>

          {/* Metric Badges */}
          <div className="border-border grid grid-cols-3 gap-4 border-t pt-3 text-xs">
            <div>
              <p className="text-foreground font-mono text-base font-bold">99.95%</p>
              <p className="text-muted-foreground">Auth Uptime SLA</p>
            </div>
            <div>
              <p className="text-foreground font-mono text-base font-bold">FIDO2</p>
              <p className="text-muted-foreground">Passkey Standard</p>
            </div>
            <div>
              <p className="text-foreground font-mono text-base font-bold">SOC 2 Type II</p>
              <p className="text-muted-foreground">Certified Cloud</p>
            </div>
          </div>
        </div>

        <div className="text-muted-foreground relative z-10 flex items-center justify-between text-xs">
          <span>© 2026 UIPKGE Inc.</span>
          <div className="flex gap-4">
            <a href="#privacy" onClick={(e) => e.preventDefault()} className="hover:text-foreground transition-colors">
              Privacy Policy
            </a>
            <a href="#terms" onClick={(e) => e.preventDefault()} className="hover:text-foreground transition-colors">
              Terms of Service
            </a>
            <a href="#trust" onClick={(e) => e.preventDefault()} className="hover:text-foreground transition-colors">
              Trust Center
            </a>
          </div>
        </div>
      </div>

      {/* Right Login Workbench Pane */}
      <div className="flex flex-col items-center justify-center p-6 sm:p-8 lg:col-span-6 xl:col-span-5">
        <div className="w-full max-w-md space-y-4">
          {/* Brand on mobile */}
          <div className="mb-2 flex items-center gap-2 lg:hidden">
            <div className="bg-primary text-primary-foreground flex size-8 items-center justify-center rounded-lg font-bold shadow-xs">
              <Zap className="size-4 fill-current" />
            </div>
            <span className="text-foreground font-bold tracking-tight">UIPKGE Studio</span>
          </div>

          <div className="space-y-1">
            <h2 className="text-foreground text-2xl font-bold tracking-tight">Sign in to console</h2>
            <p className="text-muted-foreground text-xs">
              Enter your credentials, passkey or company Single Sign-On.
            </p>
          </div>

          {/* Social / Fast Auth Buttons */}
          <div className="grid grid-cols-2 gap-3">
            <Button
              variant="outline"
              type="button"
              className="border-border hover:bg-muted h-9 gap-2 text-xs font-semibold"
              onClick={() => onOAuth?.("github")}
            >
              <GithubIcon className="size-4" />
              <span>GitHub</span>
            </Button>
            <Button
              variant="outline"
              type="button"
              className="border-border hover:bg-muted h-9 gap-2 text-xs font-semibold"
              onClick={() => onOAuth?.("google")}
            >
              <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M22.5 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.32z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.99.66-2.25 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Google</span>
            </Button>
          </div>

          <div className="relative py-1">
            <Separator />
            <span className="bg-background text-muted-foreground absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 px-3 font-mono text-[11px] tracking-wider uppercase">
              Or continue with
            </span>
          </div>

          {/* Auth Method Tabs */}
          <Tabs
            value={authMethod}
            onValueChange={(v) => setAuthMethod(v as "password" | "passkey" | "sso")}
            className="w-full"
          >
            <TabsList className="grid h-9 w-full grid-cols-3">
              <TabsTrigger value="password" className="text-xs font-medium">
                Password
              </TabsTrigger>
              <TabsTrigger value="passkey" className="text-xs font-medium">
                Passkey
              </TabsTrigger>
              <TabsTrigger value="sso" className="text-xs font-medium">
                SAML SSO
              </TabsTrigger>
            </TabsList>

            {/* Password Tab */}
            <TabsContent value="password" className="mt-3 space-y-3">
              <form className="space-y-3" onSubmit={handleSubmit}>
                <div className="space-y-1.5">
                  <Label htmlFor="uipkge-login01-email" className="text-xs font-medium">
                    Work Email
                  </Label>
                  <div className="relative">
                    <Mail className="text-muted-foreground absolute top-2.5 left-3 size-4" />
                    <Input
                      id="uipkge-login01-email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      type="email"
                      placeholder="alex@company.com"
                      autoComplete="email"
                      required
                      className="h-9 pl-9 text-xs"
                    />
                  </div>
                  {isEnterpriseEmail && (
                    <button
                      type="button"
                      onClick={() => {
                        setSsoDomain(enterpriseDomain);
                        setAuthMethod("sso");
                      }}
                      className="text-primary mt-1 flex cursor-pointer items-center gap-1.5 text-xs font-medium hover:underline"
                    >
                      <ShieldCheck className="size-3.5" />
                      <span>Enterprise domain detected. Single Sign-On available.</span>
                    </button>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="uipkge-login01-pass" className="text-xs font-medium">
                      Password
                    </Label>
                    <button
                      type="button"
                      className="text-muted-foreground hover:text-foreground cursor-pointer text-xs transition-colors"
                      onClick={onForgotPassword}
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="text-muted-foreground absolute top-2.5 left-3 size-4" />
                    <Input
                      id="uipkge-login01-pass"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      type="password"
                      placeholder="••••••••••••"
                      autoComplete="current-password"
                      required
                      className="h-9 pl-9 text-xs"
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  className="h-9 w-full gap-2 text-xs font-semibold shadow-xs"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <span className="border-primary-foreground size-3.5 animate-spin rounded-full border-2 border-t-transparent" />
                  ) : (
                    <span>Continue with Password</span>
                  )}
                  <ArrowRight className="size-3.5" />
                </Button>
              </form>
            </TabsContent>

            {/* Passkey Tab */}
            <TabsContent value="passkey" className="mt-3 space-y-3">
              <div className="border-border bg-card space-y-3.5 rounded-xl border p-5 text-center">
                <div className="bg-primary/10 text-primary mx-auto flex size-11 items-center justify-center rounded-full">
                  <Fingerprint className="size-5" />
                </div>
                <div className="space-y-1">
                  <p className="text-foreground text-sm font-semibold">Passwordless Biometric Login</p>
                  <p className="text-muted-foreground text-xs">
                    Use Touch ID, Face ID, or a FIDO2 hardware security key for zero-friction sign in.
                  </p>
                </div>
                <Button
                  type="button"
                  className="h-9 w-full gap-2 text-xs font-semibold shadow-xs"
                  disabled={isLoading}
                  onClick={(e) => handleSubmit(e)}
                >
                  <Fingerprint className="size-4" />
                  <span>{isLoading ? "Authenticating..." : "Sign in with Passkey"}</span>
                </Button>
              </div>
            </TabsContent>

            {/* SSO Tab */}
            <TabsContent value="sso" className="mt-3 space-y-3">
              <form className="space-y-3" onSubmit={handleSubmit}>
                <div className="space-y-1.5">
                  <Label htmlFor="uipkge-login01-sso" className="text-xs font-medium">
                    Enterprise Domain
                  </Label>
                  <Input
                    id="uipkge-login01-sso"
                    value={ssoDomain}
                    onChange={(e) => setSsoDomain(e.target.value)}
                    type="text"
                    placeholder="company.okta.com or domain.com"
                    required
                    className="h-9 font-mono text-xs"
                  />
                  <p className="text-muted-foreground text-xs">
                    Redirects to your corporate Identity Provider (Okta, Azure AD, Ping Identity).
                  </p>
                </div>

                <Button
                  type="submit"
                  className="h-9 w-full gap-2 text-xs font-semibold shadow-xs"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <span className="border-primary-foreground size-3.5 animate-spin rounded-full border-2 border-t-transparent" />
                  ) : (
                    <KeyRound className="size-3.5" />
                  )}
                  <span>{isLoading ? "Redirecting to IdP..." : "Continue with SAML SSO"}</span>
                  <ArrowRight className="size-3.5" />
                </Button>
              </form>
            </TabsContent>
          </Tabs>

          <div className="text-muted-foreground text-center text-xs">
            Don&apos;t have a workspace account?
            <button
              type="button"
              className="text-primary ml-1 cursor-pointer font-semibold hover:underline"
              onClick={onSignUp}
            >
              Create free trial
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function UipkgeDevConsoleLoginDemo() {
  const [notice, setNotice] = React.useState<string | null>(null);

  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
      {notice ? (
        <div className="absolute top-3 right-3 z-20 flex items-center gap-2 rounded-lg border border-border bg-card/95 px-3 py-1.5 text-xs font-medium text-foreground shadow-md backdrop-blur">
          <span className="size-2 rounded-full bg-emerald-500" />
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="ml-1 cursor-pointer text-muted-foreground hover:text-foreground"
          >
            ×
          </button>
        </div>
      ) : null}

      <Login01
        onSubmit={({ method, email, domain }) => {
          if (method === "passkey") setNotice("Passkey 生物认证通过，正在进入控制台");
          else if (method === "sso") setNotice(`已发起 ${domain || "企业"} SAML SSO 跳转`);
          else setNotice(`已使用 ${email || "工作邮箱"} 登录控制台`);
        }}
        onOAuth={(provider) => setNotice(`已触发 ${provider === "github" ? "GitHub" : "Google"} OAuth 授权`)}
        onForgotPassword={() => setNotice("已发送控制台密码重置邮件")}
        onSignUp={() => setNotice("已打开工作区免费试用创建流程")}
      />
    </div>
  );
}
