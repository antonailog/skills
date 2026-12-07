// Source: https://www.cult-ui.com/docs/components/wizard-expandable | License: MIT (nolly-studio/cult-ui)
// Ported: replaced @radix-ui/react-use-controllable-state with a local equivalent hook (package not installed), scoped scrollbar-hide utility in cult-wizard-expandable.css, added defaultExpanded/defaultActiveStep and VariantTabs (validated expanded vs. free collapsed) plus quick sample-fill/reset controls.
"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import {
  Building2,
  CheckCircle2,
  Layers,
  RotateCcwIcon,
  SparklesIcon,
  User,
  UserCircle,
} from "lucide-react";

import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import { Textarea } from "@/ui/textarea";
import { VariantTabs } from "@/lib/variant-tabs";
import WizardExpandable, {
  type WizardNavigateContext,
} from "./wizard-expandable";
import "./cult-wizard-expandable.css";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const WHITESPACE_SPLIT = /\s+/;

const VARIANTS = [
  { key: "validated", label: "校验门禁 (已展开)" },
  { key: "free", label: "自由浏览 (初始收起)" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function CultWizardExpandableDemo() {
  const [variant, setVariant] = useState<Variant>("validated");
  const [submitted, setSubmitted] = useState(false);
  const [blockedHint, setBlockedHint] = useState<string | null>(null);
  const [resetKey, setResetKey] = useState(0);

  const [accountName, setAccountName] = useState("");
  const [accountEmail, setAccountEmail] = useState("");
  const [headline, setHeadline] = useState("");
  const [bio, setBio] = useState("");
  const [organization, setOrganization] = useState("");
  const [planTier, setPlanTier] = useState("");

  const accountNameRef = useRef<HTMLInputElement>(null);
  const accountEmailRef = useRef<HTMLInputElement>(null);
  const headlineRef = useRef<HTMLInputElement>(null);
  const bioRef = useRef<HTMLTextAreaElement>(null);
  const organizationRef = useRef<HTMLInputElement>(null);
  const planSelectRef = useRef<HTMLSelectElement>(null);

  const canNavigateToStep = useCallback(
    (ctx: WizardNavigateContext) => {
      if (ctx.fromStepId === "account") {
        const nameOk = accountName.trim().length > 0;
        const emailOk = EMAIL_PATTERN.test(accountEmail.trim());
        return nameOk && emailOk;
      }
      if (ctx.fromStepId === "profile") {
        return (
          headline.trim().length > 0 &&
          bio.trim().split(WHITESPACE_SPLIT).filter(Boolean).length >= 3
        );
      }
      if (ctx.fromStepId === "organization") {
        return organization.trim().length > 0;
      }
      if (ctx.fromStepId === "plan") {
        return planTier.length > 0;
      }
      return true;
    },
    [accountEmail, accountName, bio, headline, organization, planTier],
  );

  const onNavigateBlocked = useCallback(
    (ctx: WizardNavigateContext) => {
      if (ctx.fromStepId === "account") {
        setBlockedHint("请先填写姓名与有效邮箱，再继续下一步。");
        if (!accountName.trim()) {
          accountNameRef.current?.focus();
          return;
        }
        if (!EMAIL_PATTERN.test(accountEmail.trim())) {
          accountEmailRef.current?.focus();
        }
        return;
      }
      if (ctx.fromStepId === "profile") {
        setBlockedHint("请填写头衔与至少 3 个词的简介。");
        if (!headline.trim()) {
          headlineRef.current?.focus();
          return;
        }
        bioRef.current?.focus();
        return;
      }
      if (ctx.fromStepId === "organization") {
        setBlockedHint("请填写公司或团队名称。");
        organizationRef.current?.focus();
        return;
      }
      if (ctx.fromStepId === "plan") {
        setBlockedHint("请先选择一个方案层级。");
        planSelectRef.current?.focus();
      }
    },
    [accountEmail, accountName, headline],
  );

  const fillSample = () => {
    setAccountName("Jordan Gilliam");
    setAccountEmail("jordan@acme.design");
    setHeadline("Design engineer");
    setBio("Building tactile design systems and interactive prototypes.");
    setOrganization("Acme Design Co.");
    setPlanTier("pro");
    setBlockedHint(null);
  };

  const resetAll = () => {
    setAccountName("");
    setAccountEmail("");
    setHeadline("");
    setBio("");
    setOrganization("");
    setPlanTier("");
    setSubmitted(false);
    setBlockedHint(null);
    setResetKey((k) => k + 1);
  };

  const steps = useMemo(
    () => [
      {
        id: "account",
        title: "Account",
        description:
          "Your sign-in details. Forward navigation requires a name and valid email.",
        icon: User,
        content: (
          <div className="space-y-3.5">
            {blockedHint ? (
              <p className="rounded-md bg-destructive/10 px-2.5 py-1.5 text-xs text-destructive">
                {blockedHint}
              </p>
            ) : (
              <p className="text-xs text-muted-foreground">
                Try clicking Step 2 without filling fields — focus returns to
                the first invalid input.
              </p>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="cult-wizard-account-name">Full name</Label>
              <Input
                autoComplete="name"
                id="cult-wizard-account-name"
                onChange={(e) => {
                  setAccountName(e.target.value);
                  setBlockedHint(null);
                }}
                placeholder="Jordan Gilliam"
                ref={accountNameRef}
                value={accountName}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cult-wizard-account-email">Email</Label>
              <Input
                autoComplete="email"
                id="cult-wizard-account-email"
                onChange={(e) => {
                  setAccountEmail(e.target.value);
                  setBlockedHint(null);
                }}
                placeholder="you@example.com"
                ref={accountEmailRef}
                type="email"
                value={accountEmail}
              />
            </div>
          </div>
        ),
      },
      {
        id: "profile",
        title: "Profile",
        description:
          "A short public profile. Requires a headline and at least three words in the bio.",
        icon: UserCircle,
        content: (
          <div className="space-y-3.5">
            {blockedHint && (
              <p className="rounded-md bg-destructive/10 px-2.5 py-1.5 text-xs text-destructive">
                {blockedHint}
              </p>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="cult-wizard-headline">Headline</Label>
              <Input
                id="cult-wizard-headline"
                onChange={(e) => {
                  setHeadline(e.target.value);
                  setBlockedHint(null);
                }}
                placeholder="Design engineer"
                ref={headlineRef}
                value={headline}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cult-wizard-bio">Bio</Label>
              <Textarea
                className="min-h-[84px] resize-y"
                id="cult-wizard-bio"
                onChange={(e) => {
                  setBio(e.target.value);
                  setBlockedHint(null);
                }}
                placeholder="Write at least three words about what you do."
                ref={bioRef}
                rows={3}
                value={bio}
              />
            </div>
          </div>
        ),
      },
      {
        id: "organization",
        title: "Organization",
        description:
          "Where you work. Pick a name your team will recognize on invoices and invites.",
        icon: Building2,
        content: (
          <div className="space-y-3.5">
            {blockedHint && (
              <p className="rounded-md bg-destructive/10 px-2.5 py-1.5 text-xs text-destructive">
                {blockedHint}
              </p>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="cult-wizard-org-name">Company or team name</Label>
              <Input
                id="cult-wizard-org-name"
                onChange={(e) => {
                  setOrganization(e.target.value);
                  setBlockedHint(null);
                }}
                placeholder="Acme Design Co."
                ref={organizationRef}
                value={organization}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Required before Plan and Review — earlier steps stay clickable to
              backtrack.
            </p>
          </div>
        ),
      },
      {
        id: "plan",
        title: "Plan",
        description:
          "Choose a starting tier. You can change this anytime after signup.",
        icon: Layers,
        content: (
          <div className="space-y-3.5">
            {blockedHint && (
              <p className="rounded-md bg-destructive/10 px-2.5 py-1.5 text-xs text-destructive">
                {blockedHint}
              </p>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="cult-wizard-plan">Product tier</Label>
              <select
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
                id="cult-wizard-plan"
                onChange={(e) => {
                  setPlanTier(e.target.value);
                  setBlockedHint(null);
                }}
                ref={planSelectRef}
                value={planTier}
              >
                <option value="">Select a plan…</option>
                <option value="starter">Starter — individuals</option>
                <option value="pro">Pro — small teams</option>
                <option value="business">Business — orgs &amp; SSO</option>
              </select>
            </div>
          </div>
        ),
      },
      {
        id: "review",
        title: "Review",
        description: "Confirm your answers before finishing.",
        icon: CheckCircle2,
        content: (
          <div className="space-y-2.5 text-sm">
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-lg border bg-background/60 p-2.5">
                <div className="text-xs text-muted-foreground">Name</div>
                <div className="truncate font-medium text-foreground">
                  {accountName.trim() || "—"}
                </div>
              </div>
              <div className="rounded-lg border bg-background/60 p-2.5">
                <div className="text-xs text-muted-foreground">Email</div>
                <div className="truncate font-medium text-foreground">
                  {accountEmail.trim() || "—"}
                </div>
              </div>
              <div className="rounded-lg border bg-background/60 p-2.5">
                <div className="text-xs text-muted-foreground">Organization</div>
                <div className="truncate font-medium text-foreground">
                  {organization.trim() || "—"}
                </div>
              </div>
              <div className="rounded-lg border bg-background/60 p-2.5">
                <div className="text-xs text-muted-foreground">Plan</div>
                <div className="font-medium text-foreground">
                  {planTier === "starter" && "Starter"}
                  {planTier === "pro" && "Pro"}
                  {planTier === "business" && "Business"}
                  {!planTier && "—"}
                </div>
              </div>
            </div>
            <div className="rounded-lg border bg-background/60 p-2.5">
              <div className="text-xs text-muted-foreground">
                Headline &amp; Bio
              </div>
              <div className="font-medium text-foreground">
                {headline.trim() || "—"}
              </div>
              <div className="text-xs leading-relaxed text-pretty text-muted-foreground">
                {bio.trim() || "—"}
              </div>
            </div>
            {submitted ? (
              <p className="pt-1 text-center text-sm font-medium text-emerald-600 dark:text-emerald-400">
                onComplete 已触发！点击上方重置可重新体验。
              </p>
            ) : (
              <p className="pt-1 text-center text-xs text-muted-foreground">
                点击底部 <strong>Finish</strong> 触发完成回调，或点顶部步骤回退修改。
              </p>
            )}
          </div>
        ),
      },
    ],
    [
      accountEmail,
      accountName,
      bio,
      blockedHint,
      headline,
      organization,
      planTier,
      submitted,
    ],
  );

  return (
    <div className="mx-auto flex w-full max-w-[540px] flex-col items-center gap-4">
      <div
        className="flex flex-wrap items-center justify-center gap-2"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <VariantTabs
          items={VARIANTS}
          value={variant}
          onChange={(v) => {
            setVariant(v);
            setBlockedHint(null);
            setSubmitted(false);
          }}
        />
        <button
          type="button"
          onClick={fillSample}
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-accent"
        >
          <SparklesIcon className="size-3.5" />
          填入示例
        </button>
        <button
          type="button"
          onClick={resetAll}
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border bg-background px-2.5 py-1.5 text-xs font-medium text-muted-foreground shadow-xs transition-colors hover:bg-accent hover:text-foreground"
        >
          <RotateCcwIcon className="size-3.5" />
          重置
        </button>
      </div>

      <WizardExpandable
        key={`${variant}-${resetKey}`}
        badgeText="SIGN UP"
        defaultExpanded={variant === "validated"}
        defaultActiveStep={variant === "validated" ? "account" : null}
        canNavigateToStep={variant === "validated" ? canNavigateToStep : undefined}
        onNavigateBlocked={variant === "validated" ? onNavigateBlocked : undefined}
        onComplete={() => setSubmitted(true)}
        steps={steps}
      />
    </div>
  );
}
