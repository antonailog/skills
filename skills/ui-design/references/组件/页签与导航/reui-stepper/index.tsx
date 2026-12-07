// Source: https://reui.io/components/stepper | License: MIT (keenthemes/reui)
// Ported: replaced IconPlaceholder with lucide-react icons, scoped --reui-stepper-success token in reui-stepper.css for completed step highlights, and grouped c-stepper-15 (vertical clickable + all-done), c-stepper-12 (horizontal segmented bar), and horizontal node stepper behind VariantTabs.
"use client";

import { useRef, useState } from "react";
import { ArrowLeftIcon, CheckIcon, LoaderCircleIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  Stepper,
  StepperContent,
  StepperIndicator,
  StepperItem,
  StepperNav,
  StepperPanel,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from "./stepper";
import "./reui-stepper.css";

const VARIANTS = [
  { key: "vertical", label: "纵向标题 (c-stepper-15)" },
  { key: "segmented", label: "横向分段条 (c-stepper-12)" },
  { key: "horizontal", label: "横向节点步骤" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

const VERTICAL_STEPS = [
  { title: "Account" },
  { title: "Profile" },
  { title: "Review" },
];

const SEGMENTED_STEPS = [1, 2, 3, 4];

const HORIZONTAL_STEPS = [
  { title: "Details" },
  { title: "Team" },
  { title: "Billing" },
  { title: "Confirm" },
];

function VerticalStepperPattern() {
  const [current, setCurrent] = useState(2);
  const [simulatingLoad, setSimulatingLoad] = useState(false);
  const prevRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const allDone = current > VERTICAL_STEPS.length;

  function goTo(step: number) {
    setCurrent(step);
    if (step === 1) nextRef.current?.focus();
    if (step > VERTICAL_STEPS.length) prevRef.current?.focus();
  }

  return (
    <div className="flex flex-col items-center justify-center gap-4">
      <Stepper
        className="flex flex-col items-center justify-center gap-8"
        value={current}
        onValueChange={setCurrent}
        orientation="vertical"
        indicators={{
          completed: <CheckIcon className="size-3.5" />,
          loading: <LoaderCircleIcon className="size-3.5 animate-spin" />,
        }}
      >
        <StepperNav>
          {VERTICAL_STEPS.map((step, index) => (
            <StepperItem
              key={step.title}
              step={index + 1}
              loading={simulatingLoad}
              className="relative items-start not-last:flex-1"
            >
              <StepperTrigger
                tabIndex={
                  allDone && index === VERTICAL_STEPS.length - 1 ? 0 : undefined
                }
                className="items-start gap-2.5 pb-10 last:pb-0"
              >
                <StepperIndicator className="data-[state=completed]:bg-(--reui-stepper-success) data-[state=completed]:text-white">
                  {index + 1}
                </StepperIndicator>
                <div className="mt-0.5 text-left">
                  <StepperTitle>{step.title}</StepperTitle>
                </div>
              </StepperTrigger>
              {index < VERTICAL_STEPS.length - 1 && (
                <StepperSeparator className="absolute inset-y-0 top-7 left-3 -order-1 m-0 -translate-x-1/2 group-data-[orientation=vertical]/stepper-nav:h-[calc(100%-2rem)] group-data-[state=completed]/step:bg-(--reui-stepper-success)" />
              )}
            </StepperItem>
          ))}
        </StepperNav>

        <StepperPanel className="w-64 text-center text-sm">
          {VERTICAL_STEPS.map((step, index) => (
            <StepperContent key={step.title} value={index + 1}>
              {step.title} content
            </StepperContent>
          ))}
          <StepperContent value={VERTICAL_STEPS.length + 1}>
            All steps complete
          </StepperContent>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <Button
              ref={prevRef}
              variant="outline"
              size="sm"
              className="cursor-pointer"
              disabled={current === 1}
              onClick={() => goTo(current - 1)}
            >
              Previous
            </Button>
            <Button
              ref={nextRef}
              variant="outline"
              size="sm"
              className="cursor-pointer"
              disabled={allDone}
              onClick={() => goTo(current + 1)}
            >
              Next
            </Button>
            <Button
              variant={simulatingLoad ? "secondary" : "ghost"}
              size="sm"
              className="cursor-pointer"
              disabled={allDone}
              onClick={() => setSimulatingLoad((v) => !v)}
            >
              {simulatingLoad ? "停止加载态" : "模拟加载态"}
            </Button>
          </div>
        </StepperPanel>
      </Stepper>
    </div>
  );
}

function SegmentedStepperPattern() {
  const [currentStep, setCurrentStep] = useState(1);

  return (
    <div className="mx-auto w-full max-w-md">
      <Stepper value={currentStep} onValueChange={setCurrentStep}>
        <StepperNav>
          {SEGMENTED_STEPS.map((step) => (
            <StepperItem
              key={step}
              step={step}
              className="flex-1 overflow-hidden transition-all duration-300 first:rounded-s-full last:rounded-e-full"
            >
              <StepperTrigger className="w-full flex-col items-start gap-2 rounded-none">
                <StepperIndicator className="h-2 w-full rounded-none! bg-border">
                  <span className="sr-only">{step}</span>
                </StepperIndicator>
              </StepperTrigger>
            </StepperItem>
          ))}
        </StepperNav>

        <div className="flex items-center justify-between gap-2.5 py-1">
          <Button
            variant="link"
            onClick={() => setCurrentStep((prev) => prev - 1)}
            className={cn(
              "cursor-pointer px-0",
              currentStep === 1 && "pointer-events-none opacity-0",
            )}
          >
            <ArrowLeftIcon className="size-4" />
            Back
          </Button>

          <div className="text-sm font-medium tabular-nums">
            <span className="text-foreground">{currentStep}</span>{" "}
            <span className="text-muted-foreground/60">
              / {SEGMENTED_STEPS.length}
            </span>
          </div>
        </div>

        <StepperPanel className="py-6 text-sm">
          {SEGMENTED_STEPS.map((step) => (
            <StepperContent
              className="flex w-full items-center justify-center"
              key={step}
              value={step}
            >
              Step {step} content
            </StepperContent>
          ))}
        </StepperPanel>

        <div className="flex items-center justify-end gap-2.5">
          <Button
            variant="outline"
            className="cursor-pointer"
            onClick={() => setCurrentStep((prev) => prev + 1)}
            disabled={currentStep === SEGMENTED_STEPS.length}
          >
            Next
          </Button>
        </div>
      </Stepper>
    </div>
  );
}

function HorizontalNodeStepperPattern() {
  const [current, setCurrent] = useState(2);

  return (
    <div className="mx-auto w-full max-w-md">
      <Stepper
        value={current}
        onValueChange={setCurrent}
        orientation="horizontal"
        indicators={{
          completed: <CheckIcon className="size-3.5" />,
        }}
      >
        <StepperNav className="gap-1">
          {HORIZONTAL_STEPS.map((step, index) => (
            <StepperItem key={step.title} step={index + 1} className="gap-2">
              <StepperTrigger className="flex-col gap-1.5 rounded-md px-1 py-0.5">
                <StepperIndicator className="data-[state=completed]:bg-(--reui-stepper-success) data-[state=completed]:text-white">
                  {index + 1}
                </StepperIndicator>
                <StepperTitle className="text-xs">{step.title}</StepperTitle>
              </StepperTrigger>
              {index < HORIZONTAL_STEPS.length - 1 && (
                <StepperSeparator className="mb-4 group-data-[state=completed]/step:bg-(--reui-stepper-success)" />
              )}
            </StepperItem>
          ))}
        </StepperNav>

        <StepperPanel className="py-6 text-center text-sm text-muted-foreground">
          {HORIZONTAL_STEPS.map((step, index) => (
            <StepperContent key={step.title} value={index + 1}>
              {step.title} step — 点击任意节点或使用方向键切换
            </StepperContent>
          ))}
        </StepperPanel>

        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            size="sm"
            className="cursor-pointer"
            disabled={current === 1}
            onClick={() => setCurrent((c) => Math.max(1, c - 1))}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="cursor-pointer"
            disabled={current === HORIZONTAL_STEPS.length}
            onClick={() =>
              setCurrent((c) => Math.min(HORIZONTAL_STEPS.length, c + 1))
            }
          >
            Next
          </Button>
        </div>
      </Stepper>
    </div>
  );
}

export default function ReuiStepperDemo() {
  const [variant, setVariant] = useState<Variant>("vertical");

  return (
    <div className="reui-stepper-scope mx-auto flex w-full max-w-[540px] flex-col items-center gap-5">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      <div className="w-full rounded-xl border bg-background p-6 shadow-xs">
        {variant === "vertical" && <VerticalStepperPattern />}
        {variant === "segmented" && <SegmentedStepperPattern />}
        {variant === "horizontal" && <HorizontalNodeStepperPattern />}
      </div>
    </div>
  );
}
