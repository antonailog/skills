// 来源: https://www.cult-ui.com/docs/components/onboarding | 许可证: MIT (nolly-studio/cult-ui)
// 移植说明: 移除 @radix-ui/react-use-controllable-state 与 next/image 依赖，改为内置 useControllableState 与本地代码/组件预览插图；默认在卡片内直接展示向导并保留框内弹窗模式切换，支持完整三步交互、角色与目标选择校验及完成态重放。

import type * as React from "react";
import {
  Children,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from "react";
import { cva, type VariantProps } from "class-variance-authority";
import {
  ArrowLeft,
  BookOpen,
  Building,
  Building2,
  Check,
  CheckCircle2,
  CircleDashed,
  Code2,
  Download,
  FileCode2,
  FolderOpen,
  Megaphone,
  Palette,
  Rocket,
  RotateCcw,
  Sparkles,
  Terminal,
  TrendingUp,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";

// ============================================================================
// Internal controllable state helper (replaces @radix-ui/react-use-controllable-state)
// ============================================================================

function useControllableState<T>({
  prop,
  defaultProp,
  onChange,
}: {
  prop?: T;
  defaultProp: T;
  onChange?: (state: T) => void;
}): [T, (next: T | ((prev: T) => T)) => void] {
  const [uncontrolled, setUncontrolled] = useState<T>(defaultProp);
  const isControlled = prop !== undefined;
  const value = isControlled ? prop : uncontrolled;
  const valueRef = useRef(value);
  valueRef.current = value;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const setValue = useCallback(
    (next: T | ((prev: T) => T)) => {
      const resolved =
        typeof next === "function"
          ? (next as (prev: T) => T)(valueRef.current)
          : next;
      if (!isControlled) {
        setUncontrolled(resolved);
      }
      if (resolved !== valueRef.current) {
        onChangeRef.current?.(resolved);
      }
    },
    [isControlled],
  );

  return [value, setValue];
}

// ============================================================================
// StepIndicator
// ============================================================================

const stepIndicatorVariants = cva("flex items-center justify-center gap-2", {
  variants: {
    variant: {
      dots: "",
      pills: "",
    },
  },
  defaultVariants: {
    variant: "dots",
  },
});

const stepDotVariants = cva("rounded-full transition-all duration-200", {
  variants: {
    variant: {
      dots: "data-[state=active]:bg-foreground data-[state=completed]:bg-foreground/60 data-[state=inactive]:bg-muted-foreground/30 size-2 data-[state=active]:size-2.5",
      pills:
        "data-[state=active]:bg-foreground data-[state=completed]:bg-foreground/60 data-[state=inactive]:bg-muted-foreground/30 h-1 max-w-8 flex-1 rounded-full",
    },
  },
  defaultVariants: {
    variant: "dots",
  },
});

export interface StepIndicatorProps
  extends React.ComponentPropsWithoutRef<"div">,
    VariantProps<typeof stepIndicatorVariants>,
    VariantProps<typeof stepDotVariants> {
  currentStep: number;
  totalSteps: number;
  dotClassName?: string;
}

export function StepIndicator({
  currentStep,
  totalSteps,
  variant = "dots",
  className,
  dotClassName,
  ...props
}: StepIndicatorProps) {
  return (
    <div
      aria-label={`Step ${currentStep} of ${totalSteps}`}
      aria-valuemax={totalSteps}
      aria-valuemin={1}
      aria-valuenow={currentStep}
      className={cn(stepIndicatorVariants({ variant }), className)}
      data-slot="onboarding-step-indicator"
      role="progressbar"
      {...props}
    >
      {Array.from({ length: totalSteps }, (_, i) => {
        const stepNumber = i + 1;
        const isActive = currentStep === stepNumber;
        const isCompleted = currentStep > stepNumber;
        let stepState: "active" | "completed" | "inactive" = "inactive";
        if (isActive) {
          stepState = "active";
        } else if (isCompleted) {
          stepState = "completed";
        }
        return (
          <div
            aria-current={isActive ? "step" : undefined}
            className={cn(stepDotVariants({ variant }), dotClassName)}
            data-slot="onboarding-step-dot"
            data-state={stepState}
            key={stepNumber}
          />
        );
      })}
    </div>
  );
}

// ============================================================================
// Onboarding Primitives
// ============================================================================

export interface OnboardingContextValue {
  currentStep: number;
  totalSteps: number;
  stepValue: number;
  setStep: (step: number | ((prev: number) => number)) => void;
  setStepValue: (value: number | ((prev: number) => number)) => void;
  maxStepValue: number;
  canGoNext: boolean;
  canGoBack: boolean;
  handleBack: () => void;
  handleNext: () => void;
  handleComplete: () => void;
  onComplete?: () => void;
}

const OnboardingContext = createContext<OnboardingContextValue | null>(null);

export function useOnboarding() {
  const ctx = useContext(OnboardingContext);
  if (!ctx) {
    throw new Error("Onboarding components must be used within Onboarding.Root");
  }
  return ctx;
}

export interface OnboardingRootProps
  extends PropsWithChildren,
    Omit<React.ComponentPropsWithoutRef<"div">, "children"> {
  value?: number;
  defaultValue?: number;
  onValueChange?: (step: number) => void;
  stepValue?: number;
  defaultStepValue?: number;
  onStepValueChange?: (value: number) => void;
  totalSteps: number;
  maxStepValue?: number;
  onComplete?: () => void;
  canGoNext?: (step: number, stepValue: number) => boolean;
}

function OnboardingRoot({
  value: controlledValue,
  defaultValue = 1,
  onValueChange,
  stepValue: controlledStepValue,
  defaultStepValue = 0,
  onStepValueChange,
  totalSteps,
  maxStepValue: controlledMaxStepValue = 0,
  onComplete,
  canGoNext: canGoNextFn,
  children,
  className,
  ...props
}: OnboardingRootProps) {
  const [currentStep, setCurrentStep] = useControllableState({
    prop: controlledValue,
    defaultProp: defaultValue,
    onChange: onValueChange,
  });

  const [stepValue, setStepValueState] = useControllableState({
    prop: controlledStepValue,
    defaultProp: defaultStepValue,
    onChange: onStepValueChange,
  });

  const maxStepValue = controlledMaxStepValue ?? 0;
  const canGoNext = canGoNextFn ? canGoNextFn(currentStep, stepValue) : true;
  const canGoBack = currentStep > 1 || stepValue > 0;

  const handleNext = useCallback(() => {
    if (currentStep === 1 && stepValue < maxStepValue) {
      setStepValueState((prev) => prev + 1);
    } else if (currentStep < totalSteps) {
      setStepValueState(0);
      setCurrentStep((prev) => prev + 1);
    }
  }, [
    currentStep,
    stepValue,
    maxStepValue,
    totalSteps,
    setStepValueState,
    setCurrentStep,
  ]);

  const handleBack = useCallback(() => {
    if (currentStep === 1 && stepValue > 0) {
      setStepValueState((prev) => prev - 1);
    } else if (currentStep === 2) {
      setCurrentStep(1);
      setStepValueState(maxStepValue);
    } else if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  }, [currentStep, stepValue, maxStepValue, setStepValueState, setCurrentStep]);

  const handleComplete = useCallback(() => {
    onComplete?.();
  }, [onComplete]);

  const contextValue = useMemo<OnboardingContextValue>(
    () => ({
      currentStep,
      totalSteps,
      stepValue,
      setStep: setCurrentStep,
      setStepValue: setStepValueState,
      maxStepValue,
      canGoNext,
      canGoBack,
      handleBack,
      handleNext,
      handleComplete,
      onComplete,
    }),
    [
      currentStep,
      totalSteps,
      stepValue,
      setCurrentStep,
      setStepValueState,
      maxStepValue,
      canGoNext,
      canGoBack,
      handleBack,
      handleNext,
      handleComplete,
      onComplete,
    ],
  );

  return (
    <OnboardingContext.Provider value={contextValue}>
      <div
        className={cn(
          "bg-background flex flex-col rounded-xl border p-6 shadow-sm",
          className,
        )}
        data-slot="onboarding"
        data-state={`step-${currentStep}`}
        {...props}
      >
        {children}
      </div>
    </OnboardingContext.Provider>
  );
}

export interface OnboardingStepProps
  extends React.ComponentPropsWithoutRef<"div"> {
  step: number;
}

function OnboardingStep({
  step,
  children,
  className,
  ...props
}: OnboardingStepProps) {
  const { currentStep } = useOnboarding();
  if (currentStep !== step) {
    return null;
  }

  return (
    <div
      className={cn(className)}
      data-slot="onboarding-step"
      data-state="active"
      {...props}
    >
      {children}
    </div>
  );
}

export interface OnboardingStepIndicatorProps
  extends Omit<
    React.ComponentProps<typeof StepIndicator>,
    "currentStep" | "totalSteps"
  > {}

function OnboardingStepIndicator(props: OnboardingStepIndicatorProps) {
  const { currentStep, totalSteps } = useOnboarding();
  return (
    <StepIndicator
      currentStep={currentStep}
      totalSteps={totalSteps}
      {...props}
    />
  );
}

export interface OnboardingHeaderProps
  extends React.ComponentPropsWithoutRef<"div"> {
  title?: string;
  description?: string;
  children?: React.ReactNode;
}

function OnboardingHeader({
  title,
  description,
  children,
  className,
  ...props
}: OnboardingHeaderProps) {
  if (children) {
    return (
      <div
        className={cn("text-center", className)}
        data-slot="onboarding-header"
        {...props}
      >
        {children}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex flex-col gap-1 text-center",
        "[&_[data-slot=onboarding-title]]:text-foreground [&_[data-slot=onboarding-title]]:font-serif [&_[data-slot=onboarding-title]]:text-3xl [&_[data-slot=onboarding-title]]:font-normal",
        "[&_[data-slot=onboarding-description]]:text-muted-foreground [&_[data-slot=onboarding-description]]:text-base",
        className,
      )}
      data-slot="onboarding-header"
      {...props}
    >
      {title != null && <h2 data-slot="onboarding-title">{title}</h2>}
      {description && <p data-slot="onboarding-description">{description}</p>}
    </div>
  );
}

export interface OnboardingNavigationProps
  extends React.ComponentPropsWithoutRef<"fieldset"> {
  backLabel?: string;
  nextLabel?: string;
  completeLabel?: string;
  canGoNext?: boolean;
  children?: React.ReactNode;
}

function OnboardingNavigation({
  backLabel = "Back",
  nextLabel = "Next",
  completeLabel = "Start Creating",
  canGoNext: canGoNextOverride,
  children,
  className,
  ...props
}: OnboardingNavigationProps) {
  const {
    currentStep,
    totalSteps,
    canGoNext: contextCanGoNext,
    canGoBack,
    handleBack,
    handleNext,
    handleComplete,
  } = useOnboarding();

  const canGoNext = canGoNextOverride ?? contextCanGoNext;
  const isLastStep = currentStep === totalSteps;

  if (children) {
    return (
      <fieldset
        className={cn("flex gap-3", className)}
        data-slot="onboarding-navigation"
        {...props}
      >
        {children}
      </fieldset>
    );
  }

  return (
    <fieldset
      aria-label="Onboarding navigation"
      className={cn("flex gap-3", className)}
      data-slot="onboarding-navigation"
      {...props}
    >
      <Button
        aria-label={backLabel}
        className="flex-1 rounded-xl py-5"
        data-slot="onboarding-back"
        disabled={!canGoBack}
        onClick={handleBack}
        type="button"
        variant="outline"
      >
        {backLabel}
      </Button>
      {isLastStep ? (
        <Button
          aria-label={completeLabel}
          className="bg-foreground text-background hover:bg-foreground/90 flex-1 rounded-xl py-5"
          data-slot="onboarding-complete"
          onClick={handleComplete}
          type="button"
        >
          {completeLabel}
        </Button>
      ) : (
        <Button
          aria-label={nextLabel}
          className="bg-foreground text-background hover:bg-foreground/90 flex-1 rounded-xl py-5"
          data-slot="onboarding-next"
          disabled={!canGoNext}
          onClick={handleNext}
          type="button"
        >
          {nextLabel}
        </Button>
      )}
    </fieldset>
  );
}

// ============================================================================
// ChoiceGroup
// ============================================================================

type Orientation = "horizontal" | "vertical" | "grid";

interface ChoiceGroupContextValue {
  value: string | null;
  setValue: (value: string) => void;
  name: string;
  orientation: Orientation;
}

const ChoiceGroupContext = createContext<ChoiceGroupContextValue | null>(null);

function useChoiceGroup() {
  const ctx = useContext(ChoiceGroupContext);
  if (!ctx) {
    throw new Error("ChoiceGroup.Item must be used within ChoiceGroup");
  }
  return ctx;
}

export interface ChoiceGroupProps
  extends Omit<React.ComponentPropsWithoutRef<"div">, "defaultValue"> {
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
  name: string;
  orientation?: Orientation;
}

function ChoiceGroupRoot({
  value: controlledValue,
  defaultValue = null,
  onValueChange,
  name,
  orientation = "grid",
  children,
  className,
  ...props
}: ChoiceGroupProps) {
  const [value, setValueState] = useControllableState<string | null>({
    prop: controlledValue,
    defaultProp: defaultValue ?? null,
    onChange: (v) => {
      if (v !== null) onValueChange?.(v);
    },
  });

  const setValue = useCallback(
    (v: string) => {
      setValueState(v);
    },
    [setValueState],
  );

  const contextValue = useMemo<ChoiceGroupContextValue>(
    () => ({
      value,
      setValue,
      name,
      orientation,
    }),
    [value, setValue, name, orientation],
  );

  return (
    <ChoiceGroupContext.Provider value={contextValue}>
      <div
        aria-label={name}
        className={cn(className)}
        data-orientation={orientation}
        data-slot="choice-group"
        role="radiogroup"
        {...props}
      >
        {children}
      </div>
    </ChoiceGroupContext.Provider>
  );
}

export interface ChoiceGroupItemProps
  extends React.ComponentPropsWithoutRef<"label"> {
  value: string;
}

function ChoiceGroupItemComponent({
  value: itemValue,
  children,
  className,
  ...props
}: ChoiceGroupItemProps) {
  const { value, setValue, name } = useChoiceGroup();
  const isSelected = value === itemValue;

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.currentTarget.checked) {
        setValue(itemValue);
      }
    },
    [itemValue, setValue],
  );

  return (
    <label
      className={cn(className)}
      data-slot="choice-group-item"
      data-state={isSelected ? "selected" : "unselected"}
      {...props}
    >
      <input
        checked={isSelected}
        className="sr-only"
        name={name}
        onChange={handleChange}
        type="radio"
        value={itemValue}
      />
      {children}
    </label>
  );
}

ChoiceGroupItemComponent.displayName = "ChoiceGroupItem";

export const ChoiceGroup = Object.assign(ChoiceGroupRoot, {
  Item: ChoiceGroupItemComponent,
});

// ============================================================================
// FeatureCarousel
// ============================================================================

interface FeatureCarouselContextValue {
  value: number;
  setValue: (value: number | ((prev: number) => number)) => void;
  totalItems: number;
  isActive: (index: number) => boolean;
}

const FeatureCarouselContext =
  createContext<FeatureCarouselContextValue | null>(null);

function useFeatureCarousel() {
  const ctx = useContext(FeatureCarouselContext);
  if (!ctx) {
    throw new Error(
      "FeatureCarousel.Item must be used within FeatureCarousel",
    );
  }
  return ctx;
}

export interface FeatureCarouselProps
  extends React.ComponentPropsWithoutRef<"div"> {
  value?: number;
  defaultValue?: number;
  onValueChange?: (index: number) => void;
  totalItems?: number;
}

function FeatureCarouselRoot({
  value: controlledValue,
  defaultValue = 0,
  onValueChange,
  totalItems: totalItemsProp,
  children,
  className,
  ...props
}: FeatureCarouselProps) {
  const [value, setValue] = useControllableState({
    prop: controlledValue,
    defaultProp: defaultValue,
    onChange: onValueChange,
  });

  const totalItems = totalItemsProp ?? Children.count(children);
  const isActive = useCallback((index: number) => value === index, [value]);

  const contextValue = useMemo<FeatureCarouselContextValue>(
    () => ({
      value,
      setValue,
      totalItems,
      isActive,
    }),
    [value, setValue, totalItems, isActive],
  );

  return (
    <FeatureCarouselContext.Provider value={contextValue}>
      <div
        aria-label="Features"
        className={cn(className)}
        data-slot="feature-carousel"
        role="tablist"
        {...props}
      >
        {children}
      </div>
    </FeatureCarouselContext.Provider>
  );
}

export interface FeatureCarouselItemProps
  extends React.ComponentPropsWithoutRef<"button"> {
  index: number;
}

function FeatureCarouselItemComponent({
  index,
  children,
  className,
  onClick,
  ...props
}: FeatureCarouselItemProps) {
  const { setValue, isActive, totalItems } = useFeatureCarousel();
  const active = isActive(index);

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      setValue(index);
      onClick?.(e);
    },
    [index, setValue, onClick],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLButtonElement>) => {
      if (totalItems <= 1) return;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        setValue((prev) => Math.min(prev + 1, totalItems - 1));
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        setValue((prev) => Math.max(prev - 1, 0));
      }
    },
    [totalItems, setValue],
  );

  return (
    <button
      aria-selected={active}
      className={cn("w-full text-left cursor-pointer", className)}
      data-slot="feature-carousel-item"
      data-state={active ? "active" : "inactive"}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      role="tab"
      tabIndex={active ? 0 : -1}
      type="button"
      {...props}
    >
      {children}
    </button>
  );
}

FeatureCarouselItemComponent.displayName = "FeatureCarouselItem";

export const FeatureCarousel = Object.assign(FeatureCarouselRoot, {
  Item: FeatureCarouselItemComponent,
});

// ============================================================================
// TipsList
// ============================================================================

export interface TipsListProps extends React.ComponentPropsWithoutRef<"div"> {
  title?: string;
}

function TipsListRoot({
  title,
  children,
  className,
  ...props
}: TipsListProps) {
  const titleId = useId();
  return (
    <div className={cn(className)} data-slot="tips-list" {...props}>
      {title && (
        <p className="sr-only" data-slot="tips-list-title" id={titleId}>
          {title}
        </p>
      )}
      <ol
        aria-label={title ? undefined : "Tips"}
        aria-labelledby={title ? titleId : undefined}
        data-slot="tips-list-items"
      >
        {children}
      </ol>
    </div>
  );
}

export interface TipsListItemProps extends React.ComponentPropsWithoutRef<"li"> {
  number?: number;
}

function TipsListItemComponent({
  number,
  children,
  className,
  ...props
}: TipsListItemProps) {
  return (
    <li
      className={cn(className)}
      data-number={number}
      data-slot="tips-list-item"
      {...props}
    >
      {number != null && (
        <span aria-hidden data-slot="tips-list-item-number">
          {number}
        </span>
      )}
      {children}
    </li>
  );
}

export const TipsList = Object.assign(TipsListRoot, {
  Item: TipsListItemComponent,
});

export const Onboarding = Object.assign(OnboardingRoot, {
  Step: OnboardingStep,
  StepIndicator: OnboardingStepIndicator,
  Header: OnboardingHeader,
  Navigation: OnboardingNavigation,
});

// ============================================================================
// Demo Data & Visual Previews (replaces missing local /component-images/*)
// ============================================================================

const STEP_CONFIG = [
  {
    title: "Welcome to AI SDK Agents",
    description: "Start shipping ai agents that actually work.",
  },
  {
    title: "Personalize your experience",
    description: "Tell us about yourself so we can tailor the experience",
  },
  {
    title: "You're ready to go!",
    description: "A few tips to get the most out of AI SDK Agents",
  },
] as const;

const FEATURES = [
  {
    id: "source-code",
    icon: Code2,
    title: "Full Stack Source Code",
    description:
      "Browse and copy the complete source code for every pattern directly from the Source Code tab.",
  },
  {
    id: "skills",
    icon: BookOpen,
    title: "Copy Skills & Critical Files",
    description:
      "Copy agent skills and critical files to supercharge your AI-powered workflows.",
  },
  {
    id: "download",
    icon: Download,
    title: "Download as Next.js App",
    description:
      "Download any pattern as a fully working Next.js application, ready to run locally.",
  },
] as const;

const ROLES = [
  { id: "designer", label: "Designer", icon: Palette },
  { id: "founder", label: "Founder", icon: Rocket },
  { id: "sales", label: "Sales", icon: TrendingUp },
  { id: "freelancer", label: "Freelancer", icon: Building2 },
  { id: "marketing", label: "Marketing", icon: Megaphone },
  { id: "developer", label: "Developer", icon: Code2 },
  { id: "agency", label: "Agency", icon: Building },
  { id: "other", label: "Other", icon: CircleDashed },
] as const;

const GOALS = [
  { id: "ai-agents", label: "Building AI agents" },
  { id: "chatbots", label: "Chatbots & assistants" },
  { id: "automation", label: "Workflow automation" },
  { id: "rag", label: "RAG & search" },
  { id: "prototyping", label: "Rapid prototyping" },
  { id: "other", label: "Something else" },
] as const;

const TIPS = [
  {
    number: 1,
    text: "Browse patterns by use case to find the right agent architecture for your project.",
  },
  {
    number: 2,
    text: "Use the Download as Next.js App button to get a fully working local project in seconds.",
  },
  {
    number: 3,
    text: "Copy skills and critical files to quickly skill up claude code and cursor.",
  },
] as const;

function FeaturePreviewArtwork({ activeIndex }: { activeIndex: number }) {
  if (activeIndex === 0) {
    return (
      <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-neutral-50 to-neutral-100 p-3 dark:from-neutral-900 dark:to-neutral-950">
        <div className="flex items-center justify-between border-b border-border/70 pb-2">
          <div className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-neutral-300 dark:bg-neutral-700" />
            <span className="size-2 rounded-full bg-neutral-300 dark:bg-neutral-700" />
            <span className="size-2 rounded-full bg-neutral-300 dark:bg-neutral-700" />
          </div>
          <span className="rounded bg-background/80 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground border">
            agent-workflow.ts
          </span>
        </div>
        <div className="my-auto space-y-0.5 py-1 font-mono text-[10.5px] leading-snug text-muted-foreground">
          <p>
            <span className="text-foreground font-semibold">export const</span>{" "}
            agent = createAgent(&#123;
          </p>
          <p className="pl-3">
            model: <span className="text-foreground">&quot;gpt-5&quot;</span>,
          </p>
          <p className="pl-3">tools: [searchDocs, runWorkflow],</p>
          <p className="pl-3">
            maxSteps: <span className="text-foreground">6</span>,
          </p>
          <p>&#125;);</p>
        </div>
        <div className="flex items-center justify-between rounded-lg border bg-background px-2.5 py-1 text-[10.5px]">
          <span className="flex items-center gap-1.5 text-foreground font-medium">
            <FileCode2 className="size-3 text-muted-foreground" />
            14 files · Ready to copy
          </span>
          <span className="rounded bg-foreground px-1.5 py-0.5 text-[9.5px] text-background">
            TSX
          </span>
        </div>
      </div>
    );
  }

  if (activeIndex === 1) {
    return (
      <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-neutral-50 to-neutral-100 p-4 dark:from-neutral-900 dark:to-neutral-950">
        <div className="flex items-center gap-2 text-xs font-medium text-foreground">
          <FolderOpen className="size-4 text-muted-foreground" />
          <span>.agents/skills/</span>
        </div>
        <div className="space-y-2 my-auto py-2">
          {[
            { name: "SKILL.md", tag: "Rules" },
            { name: "tool-schemas.ts", tag: "Typed" },
            { name: "eval-cases.json", tag: "12 tests" },
          ].map((file) => (
            <div
              key={file.name}
              className="flex items-center justify-between rounded-lg border bg-background px-3 py-2 text-xs shadow-2xs"
            >
              <span className="font-mono text-[11px] text-foreground">
                {file.name}
              </span>
              <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
                {file.tag}
              </span>
            </div>
          ))}
        </div>
        <p className="text-[11px] text-muted-foreground">
          Compatible with Claude Code &amp; Cursor
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-neutral-50 to-neutral-100 p-4 dark:from-neutral-900 dark:to-neutral-950">
      <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
        <Terminal className="size-4 text-muted-foreground" />
        <span>Local Starter</span>
      </div>
      <div className="my-auto rounded-lg border bg-neutral-950 p-3 font-mono text-[11px] leading-relaxed text-neutral-200 dark:bg-black">
        <p className="text-neutral-400">$ npx create-agent-app my-agent</p>
        <p className="mt-1 text-emerald-400">✓ Installed 42 packages</p>
        <p className="text-emerald-400">✓ Configured API routes</p>
        <p className="mt-1 text-neutral-300">Ready on localhost:3000</p>
      </div>
      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
        <span>Next.js App Router</span>
        <span className="inline-flex items-center gap-1 text-foreground font-medium">
          <Check className="size-3" /> Zero config
        </span>
      </div>
    </div>
  );
}

function TipsPreviewArtwork() {
  return (
    <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-neutral-50 to-neutral-100 p-4 dark:from-neutral-900 dark:to-neutral-950">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 rounded-full border bg-background px-2.5 py-1 text-[11px] font-medium text-foreground">
          <Sparkles className="size-3" />
          Quick Start Checklist
        </span>
        <span className="text-[11px] text-muted-foreground tabular-nums">
          3 / 3
        </span>
      </div>
      <div className="my-auto space-y-2 py-2">
        {[
          "Pick an agent architecture",
          "Customize role & goals",
          "Export runnable project",
        ].map((item) => (
          <div
            key={item}
            className="flex items-center gap-2 rounded-lg border bg-background px-3 py-2 text-xs text-foreground"
          >
            <CheckCircle2 className="size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span className="truncate">{item}</span>
          </div>
        ))}
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div className="h-full w-full rounded-full bg-foreground" />
      </div>
    </div>
  );
}

// ============================================================================
// Demo Steps
// ============================================================================

function HeadlessOnboardingHeader({
  indicatorVariant,
}: {
  indicatorVariant: "dots" | "pills";
}) {
  const { currentStep } = useOnboarding();
  const config = STEP_CONFIG[currentStep - 1] ?? STEP_CONFIG[0];

  return (
    <div className="flex flex-col gap-1.5 text-center">
      <h2 className="text-foreground text-xl font-semibold tracking-tight sm:text-2xl">
        {config.title}
      </h2>
      <p className="text-muted-foreground text-sm sm:text-base">
        {config.description}
      </p>
      <div className="pt-3">
        <Onboarding.StepIndicator variant={indicatorVariant} />
      </div>
    </div>
  );
}

function HeadlessFeatureStep() {
  const { stepValue, setStepValue } = useOnboarding();

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:gap-5">
      <FeatureCarousel
        className="order-2 flex w-full flex-col gap-2.5 sm:order-1 sm:w-1/2"
        onValueChange={setStepValue}
        totalItems={FEATURES.length}
        value={stepValue}
      >
        {FEATURES.map((feature, index) => {
          const Icon = feature.icon;
          const isActive = stepValue === index;
          return (
            <FeatureCarousel.Item index={index} key={feature.id}>
              <div
                className={cn(
                  "flex items-start gap-3 rounded-xl border p-3.5 text-left transition-all duration-200",
                  isActive
                    ? "border-primary/30 bg-primary/10"
                    : "hover:bg-muted border-transparent",
                )}
              >
                <Icon
                  className={cn(
                    "mt-0.5 size-4 shrink-0",
                    isActive ? "text-primary" : "text-muted-foreground",
                  )}
                />
                <div className="min-w-0">
                  <p className="text-foreground text-sm font-medium">
                    {feature.title}
                  </p>
                  {isActive && (
                    <p className="text-muted-foreground mt-1 text-xs leading-relaxed">
                      {feature.description}
                    </p>
                  )}
                </div>
              </div>
            </FeatureCarousel.Item>
          );
        })}
      </FeatureCarousel>
      <div className="order-1 w-full sm:order-2 sm:w-1/2">
        <div className="bg-muted relative aspect-[4/3] overflow-hidden rounded-xl border">
          <FeaturePreviewArtwork activeIndex={stepValue} />
        </div>
      </div>
    </div>
  );
}

function HeadlessRoleStep({
  selectedRole,
  onRoleSelect,
  selectedGoal,
  onGoalSelect,
}: {
  selectedRole: string | null;
  onRoleSelect: (v: string) => void;
  selectedGoal: string | null;
  onGoalSelect: (v: string) => void;
}) {
  const { handleNext } = useOnboarding();
  const [question, setQuestion] = useState(selectedGoal ? 2 : 1);
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );

  return (
    <div className="flex flex-col gap-4">
      {question === 1 ? (
        <div className="flex flex-col gap-4" key="q1">
          <div className="flex items-center gap-2">
            <span className="bg-muted text-muted-foreground inline-flex size-6 items-center justify-center rounded-lg text-sm">
              1
            </span>
            <span className="text-foreground text-base font-medium">
              What best describes you?
            </span>
          </div>
          <ChoiceGroup
            className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-2.5"
            name="Select your role"
            onValueChange={(v) => {
              onRoleSelect(v);
              if (timerRef.current !== null)
                window.clearTimeout(timerRef.current);
              timerRef.current = window.setTimeout(() => setQuestion(2), 260);
            }}
            orientation="grid"
            value={selectedRole}
          >
            {ROLES.map((role) => {
              const Icon = role.icon;
              const isSelected = selectedRole === role.id;
              return (
                <ChoiceGroup.Item
                  className={cn(
                    "flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-sm transition-all duration-200",
                    isSelected
                      ? "border-primary/30 bg-primary/10 text-foreground"
                      : "border-border bg-background text-foreground hover:bg-muted",
                  )}
                  key={role.id}
                  value={role.id}
                >
                  <Icon className="text-muted-foreground size-4 shrink-0" />
                  <span className="truncate">{role.label}</span>
                </ChoiceGroup.Item>
              );
            })}
          </ChoiceGroup>
          <p className="text-muted-foreground text-xs">Question 1 of 2</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4" key="q2">
          <div className="flex items-center gap-2">
            <span className="bg-muted text-muted-foreground inline-flex size-6 items-center justify-center rounded-lg text-sm">
              2
            </span>
            <span className="text-foreground text-base font-medium">
              What do you want to create?
            </span>
          </div>
          <ChoiceGroup
            className="grid grid-cols-2 gap-2 sm:gap-2.5"
            name="Select your goal"
            onValueChange={(v) => {
              onGoalSelect(v);
              if (timerRef.current !== null)
                window.clearTimeout(timerRef.current);
              timerRef.current = window.setTimeout(() => handleNext(), 260);
            }}
            orientation="grid"
            value={selectedGoal}
          >
            {GOALS.map((goal) => {
              const isSelected = selectedGoal === goal.id;
              return (
                <ChoiceGroup.Item
                  className={cn(
                    "flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-sm transition-all duration-200",
                    isSelected
                      ? "border-primary/30 bg-primary/10 text-foreground"
                      : "border-border bg-background text-foreground hover:bg-muted",
                  )}
                  key={goal.id}
                  value={goal.id}
                >
                  <span className="truncate">{goal.label}</span>
                </ChoiceGroup.Item>
              );
            })}
          </ChoiceGroup>
          <div className="flex items-center justify-between">
            <Button
              className="text-muted-foreground hover:text-foreground text-xs transition-colors"
              onClick={() => setQuestion(1)}
              size="sm"
              type="button"
              variant="ghost"
            >
              <ArrowLeft className="size-3.5" />
              Back to question 1
            </Button>
            <p className="text-muted-foreground text-xs">Question 2 of 2</p>
          </div>
        </div>
      )}
    </div>
  );
}

function HeadlessTipsStep() {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-stretch sm:gap-5">
      <div className="order-2 w-full sm:order-1 sm:w-1/2">
        <TipsList
          className="[&_[data-slot=tips-list-title]]:text-muted-foreground flex h-full flex-col [&_[data-slot=tips-list-items]]:flex [&_[data-slot=tips-list-items]]:h-full [&_[data-slot=tips-list-items]]:flex-col [&_[data-slot=tips-list-items]]:justify-between [&_[data-slot=tips-list-items]]:gap-3.5 [&_[data-slot=tips-list-title]]:not-sr-only [&_[data-slot=tips-list-title]]:mb-3 [&_[data-slot=tips-list-title]]:text-xs [&_[data-slot=tips-list-title]]:font-semibold [&_[data-slot=tips-list-title]]:tracking-wider [&_[data-slot=tips-list-title]]:uppercase"
          title="Tips"
        >
          {TIPS.map((tip) => (
            <TipsList.Item
              className="[&_[data-slot=tips-list-item-number]]:bg-muted [&_[data-slot=tips-list-item-number]]:text-muted-foreground flex items-start gap-2.5 [&_[data-slot=tips-list-item-number]]:inline-flex [&_[data-slot=tips-list-item-number]]:size-6 [&_[data-slot=tips-list-item-number]]:shrink-0 [&_[data-slot=tips-list-item-number]]:items-center [&_[data-slot=tips-list-item-number]]:justify-center [&_[data-slot=tips-list-item-number]]:rounded-lg [&_[data-slot=tips-list-item-number]]:text-xs"
              key={tip.number}
              number={tip.number}
            >
              <p className="text-foreground text-xs leading-relaxed sm:text-sm">
                {tip.text}
              </p>
            </TipsList.Item>
          ))}
        </TipsList>
      </div>
      <div className="order-1 w-full sm:order-2 sm:w-1/2">
        <div className="bg-background relative aspect-[4/3] w-full overflow-hidden rounded-xl border">
          <TipsPreviewArtwork />
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// Exported Demo Component
// ============================================================================

const INDICATOR_VARIANTS = [
  { key: "dots", label: "圆点进度" },
  { key: "pills", label: "胶囊进度" },
] as const;

export default function CultOnboardingWizardDemo() {
  const [indicator, setIndicator] = useState<"dots" | "pills">("dots");
  const [step, setStep] = useState(1);
  const [stepValue, setStepValue] = useState(0);
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [selectedGoal, setSelectedGoal] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);

  const reset = () => {
    setStep(1);
    setStepValue(0);
    setSelectedRole(null);
    setSelectedGoal(null);
    setCompleted(false);
  };

  const roleLabel = ROLES.find((r) => r.id === selectedRole)?.label;
  const goalLabel = GOALS.find((g) => g.id === selectedGoal)?.label;

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div className="flex w-full max-w-2xl flex-wrap items-center justify-between gap-2">
        <VariantTabs
          ariaLabel="进度条样式"
          items={INDICATOR_VARIANTS}
          onChange={setIndicator}
          value={indicator}
        />
        <Button
          className="h-8 gap-1.5 text-xs"
          onClick={reset}
          size="sm"
          type="button"
          variant="outline"
        >
          <RotateCcw className="size-3.5" />
          重放向导
        </Button>
      </div>

      <div className="bg-muted w-full max-w-2xl rounded-2xl p-1.5">
        {completed ? (
          <div className="bg-background flex min-h-[360px] flex-col items-center justify-center gap-4 rounded-xl border p-6 text-center shadow-sm">
            <div className="bg-primary/10 text-primary flex size-12 items-center justify-center rounded-2xl">
              <CheckCircle2 className="size-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-foreground text-lg font-semibold">
                Onboarding Complete
              </h3>
              <p className="text-muted-foreground text-sm">
                {roleLabel && goalLabel
                  ? `Tailored for ${roleLabel} · Goal: ${goalLabel}`
                  : "Your workspace is ready to start creating."}
              </p>
            </div>
            <Button
              className="rounded-xl"
              onClick={reset}
              type="button"
              variant="outline"
            >
              <RotateCcw className="size-4" />
              Start Over
            </Button>
          </div>
        ) : (
          <Onboarding
            canGoNext={(s) =>
              s === 1 || (s === 2 && selectedGoal !== null) || s === 3
            }
            className="relative overflow-hidden"
            maxStepValue={FEATURES.length - 1}
            onComplete={() => setCompleted(true)}
            onStepValueChange={setStepValue}
            onValueChange={setStep}
            stepValue={stepValue}
            totalSteps={3}
            value={step}
          >
            <HeadlessOnboardingHeader indicatorVariant={indicator} />
            <div className="my-6 min-h-[250px]">
              <Onboarding.Step step={1}>
                <HeadlessFeatureStep />
              </Onboarding.Step>
              <Onboarding.Step step={2}>
                <HeadlessRoleStep
                  onGoalSelect={setSelectedGoal}
                  onRoleSelect={setSelectedRole}
                  selectedGoal={selectedGoal}
                  selectedRole={selectedRole}
                />
              </Onboarding.Step>
              <Onboarding.Step step={3}>
                <HeadlessTipsStep />
              </Onboarding.Step>
            </div>
            <Onboarding.Navigation completeLabel="Start Creating" />
          </Onboarding>
        )}
      </div>
    </div>
  );
}
