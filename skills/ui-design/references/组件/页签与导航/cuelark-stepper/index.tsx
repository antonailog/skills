// Source: https://ui.cuelark.com/components/stepper | License: MIT (cuelark/ui)
// Ported: scoped Cuelark theme tokens (--cuelark-stepper-signal, --cuelark-stepper-shade, --cuelark-stepper-motion) and CustomEase names in cuelark-stepper.css / motion.ts; added VariantTabs to toggle horizontal and vertical orientations.
"use client";

import * as React from "react";
import { Button } from "@/ui/button";
import { VariantTabs } from "@/lib/variant-tabs";
import { Stepper } from "./stepper";
import "./cuelark-stepper.css";

const STEPS = [
  { title: "Account", description: "Name and email" },
  { title: "Workspace", description: "Team and URL" },
  { title: "Billing", description: "Plan and card" },
  { title: "Done", description: "Invite your team" },
];

const VARIANTS = [
  { key: "horizontal", label: "横向 (horizontal)" },
  { key: "vertical", label: "纵向 (vertical)" },
] as const;

type Orientation = (typeof VARIANTS)[number]["key"];

export default function CuelarkStepperDemo() {
  const [orientation, setOrientation] =
    React.useState<Orientation>("horizontal");
  const [current, setCurrent] = React.useState(1);

  return (
    <div className="cuelark-stepper-scope mx-auto flex w-full max-w-[540px] flex-col items-center gap-5">
      <VariantTabs
        items={VARIANTS}
        value={orientation}
        onChange={setOrientation}
      />

      <div className="w-full rounded-xl border bg-background p-6 shadow-xs">
        <div className="grid w-full gap-8">
          <div
            className={
              orientation === "vertical" ? "mx-auto w-full max-w-xs" : "w-full"
            }
          >
            <Stepper
              key={orientation}
              steps={STEPS}
              current={current}
              orientation={orientation}
              onStepClick={setCurrent}
            />
          </div>

          <div className="flex items-center justify-between border-t pt-4">
            <Button
              variant="ghost"
              size="sm"
              className="cursor-pointer"
              disabled={current === 0}
              onClick={() => setCurrent((c) => Math.max(0, c - 1))}
            >
              Back
            </Button>
            <span className="text-xs text-muted-foreground">
              {current > 0
                ? "点击已完成勾选圆标可回退"
                : "点击 Continue 观察墨线推进"}
            </span>
            <Button
              size="sm"
              className="cursor-pointer"
              disabled={current === STEPS.length - 1}
              onClick={() =>
                setCurrent((c) => Math.min(STEPS.length - 1, c + 1))
              }
            >
              Continue
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
