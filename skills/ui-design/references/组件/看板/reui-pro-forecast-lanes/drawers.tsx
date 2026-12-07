import * as React from "react";
import {
  Check,
  Copy,
  Lock,
  Trash2,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import {
  DEAL_STAGES,
  FORECAST_LANES,
  LANE_MAP,
  REP_MAP,
  SALES_REPS,
  formatExactCurrency,
  type DealStage,
  type ForecastDeal,
  type ForecastLaneId,
} from "./data";
import { AccountGlyph, stageDotClass } from "./table-view";

export function DealInspectorDrawer({
  deal,
  onClose,
  onUpdate,
  onDelete,
  onDuplicate,
}: {
  deal: ForecastDeal;
  onClose: () => void;
  onUpdate: (id: string, patch: Partial<ForecastDeal>) => void;
  onDelete: (id: string) => void;
  onDuplicate: (deal: ForecastDeal) => void;
}) {
  const rep = REP_MAP[deal.ownerId] ?? SALES_REPS[SALES_REPS.length - 1];
  const lane = LANE_MAP[deal.forecast];
  const weighted = Math.round((deal.amount * deal.confidence) / 100);

  return (
    <div className="absolute inset-0 z-30 flex justify-end bg-black/20 backdrop-blur-[1.5px]">
      <div className="flex-1" onClick={onClose} />
      <aside className="flex h-full w-[380px] max-w-full flex-col border-l bg-background shadow-2xl">
        {/* Header */}
        <div className="border-b px-4 py-3.5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground tabular-nums">
              {deal.code}
              {deal.locked && (
                <span className="inline-flex items-center gap-1 rounded bg-muted px-1.5 py-0.5 text-[10px]">
                  <Lock className="size-2.5" /> Locked by finance
                </span>
              )}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          </div>

          <div className="mt-1.5 flex items-center gap-2">
            <h3 className="text-[15px] font-semibold text-foreground">
              {deal.title}
            </h3>
            <span className="inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[11px] font-medium">
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  stageDotClass(deal.stage)
                )}
              />
              {deal.stage}
            </span>
          </div>

          <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
            <AccountGlyph type={deal.accountIcon} className="size-3.5" />
            <span>{deal.account}</span>
            <span>·</span>
            <span>{deal.contactName}</span>
          </div>

          {!deal.locked && (
            <div className="mt-3 flex items-center gap-2">
              <Button
                size="xs"
                className="h-7 rounded-md bg-foreground px-2.5 text-xs text-background hover:bg-foreground/90"
                onClick={() =>
                  onUpdate(deal.id, {
                    forecast: "closed-won",
                    stage: "Closed won",
                    confidence: 100,
                    closeDateLabel: "Won Jul 13",
                    nextStepText: "Order form countersigned",
                    nextStepDate: undefined,
                    nextStepIcon: "check",
                    slipped: false,
                    rotting: false,
                    noNextStep: false,
                    overdueActivity: false,
                  })
                }
              >
                <Check className="size-3" />
                Mark won
              </Button>
              <Button
                variant="outline"
                size="xs"
                className="h-7 rounded-md px-2.5 text-xs"
                onClick={() =>
                  onUpdate(deal.id, {
                    forecast: "closed-lost",
                    stage: "Closed lost",
                    confidence: 0,
                    closeDateLabel: "Lost Jul 13",
                    nextStepText: "Closed lost",
                    nextStepDate: undefined,
                    nextStepIcon: "x",
                    slipped: false,
                    rotting: false,
                    noNextStep: false,
                    overdueActivity: false,
                  })
                }
              >
                Mark lost
              </Button>
            </div>
          )}
        </div>

        {/* Scrollable body */}
        <div className="reui-pro-forecast-lanes-scroll flex-1 space-y-4 overflow-y-auto px-4 py-3.5 text-xs">
          {/* CLOSE */}
          <div>
            <div className="mb-1.5 text-[10px] font-semibold tracking-wider text-muted-foreground">
              CLOSE
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Close date</span>
                <span className="font-medium text-foreground">
                  {deal.closeDateLabel}
                  {deal.daysUntilLabel ? (
                    <span className="ml-1.5 text-muted-foreground">
                      · {deal.daysUntilLabel}
                    </span>
                  ) : null}
                </span>
              </div>
              {deal.slipDetail && (
                <div className="flex items-center justify-between text-amber-700 dark:text-amber-400">
                  <span>Slippage</span>
                  <span className="font-medium">{deal.slipDetail}</span>
                </div>
              )}
              {deal.rottingDetail && (
                <div className="flex items-center justify-between text-amber-700 dark:text-amber-400">
                  <span>Activity health</span>
                  <span className="font-medium">{deal.rottingDetail}</span>
                </div>
              )}
            </div>
          </div>

          {/* NEXT STEP */}
          <div className="border-t pt-3">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-[10px] font-semibold tracking-wider text-muted-foreground">
                NEXT STEP
              </span>
              {!deal.locked && (
                <button
                  type="button"
                  onClick={() =>
                    onUpdate(deal.id, {
                      nextStepText: "Follow-up logged",
                      nextStepDate: "Jul 24",
                      noNextStep: false,
                      overdueActivity: false,
                      rotting: false,
                    })
                  }
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-foreground"
                >
                  <Check className="size-3" />
                  Mark done
                </button>
              )}
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Activity</span>
                <span className="font-medium text-foreground">
                  {deal.nextStepText}
                </span>
              </div>
              {deal.nextStepDate && (
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">When</span>
                  <span
                    className={cn(
                      "font-medium",
                      deal.overdueActivity
                        ? "text-rose-600 dark:text-rose-400"
                        : "text-foreground"
                    )}
                  >
                    {deal.nextStepDate}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* DEAL */}
          <div className="border-t pt-3">
            <div className="mb-2 text-[10px] font-semibold tracking-wider text-muted-foreground">
              DEAL
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Owner</span>
                <div className="flex items-center gap-1.5">
                  <span
                    className={cn(
                      "inline-flex size-4 items-center justify-center rounded-full text-[8px] font-semibold",
                      rep.avatarBg
                    )}
                  >
                    {rep.initials}
                  </span>
                  <select
                    disabled={deal.locked}
                    value={deal.ownerId}
                    onChange={(e) =>
                      onUpdate(deal.id, { ownerId: e.target.value })
                    }
                    className="h-6 rounded border bg-background px-1.5 text-xs font-medium disabled:opacity-60"
                  >
                    {SALES_REPS.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Forecast</span>
                <select
                  disabled={deal.locked}
                  value={deal.forecast}
                  onChange={(e) =>
                    onUpdate(deal.id, {
                      forecast: e.target.value as ForecastLaneId,
                    })
                  }
                  className="h-6 rounded border bg-background px-1.5 text-xs font-medium disabled:opacity-60"
                >
                  {FORECAST_LANES.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Stage</span>
                <select
                  disabled={deal.locked}
                  value={deal.stage}
                  onChange={(e) =>
                    onUpdate(deal.id, { stage: e.target.value as DealStage })
                  }
                  className="h-6 rounded border bg-background px-1.5 text-xs font-medium disabled:opacity-60"
                >
                  {DEAL_STAGES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Plan</span>
                <span className="font-medium text-foreground">{deal.plan}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Category</span>
                <span className="inline-flex items-center gap-1.5 rounded border px-1.5 py-0.5 text-[11px] font-medium">
                  <span className={cn("size-1.5 rounded-full", lane.dotClass)} />
                  {lane.title}
                </span>
              </div>
            </div>
          </div>

          {/* FINANCIALS */}
          <div className="border-t pt-3">
            <div className="mb-1.5 text-[10px] font-semibold tracking-wider text-muted-foreground">
              FINANCIALS
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Amount</span>
                <span className="font-semibold tabular-nums text-foreground">
                  {formatExactCurrency(deal.amount)} ARR
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Confidence</span>
                <span className="font-medium tabular-nums text-foreground">
                  {deal.confidence}%
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Weighted</span>
                <span className="font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                  {formatExactCurrency(weighted)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t px-4 py-2.5">
          {!deal.locked ? (
            <Button
              variant="ghost"
              size="xs"
              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={() => onDelete(deal.id)}
            >
              <Trash2 className="size-3.5" />
              Delete
            </Button>
          ) : (
            <span className="text-[11px] text-muted-foreground">
              {deal.lockNote}
            </span>
          )}
          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="xs"
              onClick={() => onDuplicate(deal)}
            >
              <Copy className="size-3" />
              Duplicate
            </Button>
            <Button size="xs" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </aside>
    </div>
  );
}

export function NewDealDrawer({
  defaultLane,
  onClose,
  onCreate,
}: {
  defaultLane: ForecastLaneId;
  onClose: () => void;
  onCreate: (deal: Omit<ForecastDeal, "id" | "code">) => void;
}) {
  const [title, setTitle] = React.useState("");
  const [account, setAccount] = React.useState("Brightwave Media");
  const [amount, setAmount] = React.useState("48000");
  const [stage, setStage] = React.useState<DealStage>("Qualified");
  const [forecast, setForecast] = React.useState<ForecastLaneId>(defaultLane);
  const [ownerId, setOwnerId] = React.useState("mira");
  const [nextStep, setNextStep] = React.useState("Discovery call");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    const numericAmount = Math.max(1000, Number.parseInt(amount, 10) || 24000);
    const ticker = account
      .split(/\s+/)
      .map((w) => w[0])
      .join("")
      .slice(0, 3)
      .toUpperCase();
    const confidence =
      stage === "Closed won"
        ? 100
        : stage === "Negotiation"
          ? 75
          : stage === "Proposal"
            ? 55
            : stage === "Discovery"
              ? 35
              : 20;

    onCreate({
      title: trimmed,
      account: account.trim() || "Northstar Bio",
      accountTicker: ticker || "NEW",
      accountIcon: "briefcase",
      contactName: "Jordan Ellis",
      contactRole: "VP Operations",
      plan: "Pro Annual",
      amount: numericAmount,
      stage,
      forecast,
      confidence,
      closeDateLabel: "Closes Sep 30",
      closeShortDate: "Sep 30",
      ownerId,
      noNextStep: nextStep.trim().length === 0,
      nextStepText: nextStep.trim() || "No next step booked",
      nextStepDate: nextStep.trim() ? "Jul 25" : undefined,
      nextStepIcon: nextStep.trim() ? "call" : "none",
      priority: "Warm",
      dealType: "New logo",
      source: "Inbound",
    });
  };

  return (
    <div className="absolute inset-0 z-30 flex justify-end bg-black/20 backdrop-blur-[1.5px]">
      <div className="flex-1" onClick={onClose} />
      <form
        onSubmit={handleSubmit}
        className="flex h-full w-[380px] max-w-full flex-col border-l bg-background shadow-2xl"
      >
        <div className="flex items-center justify-between border-b px-4 py-3">
          <div>
            <h3 className="text-sm font-semibold">New Deal</h3>
            <p className="text-[11px] text-muted-foreground">
              Add opportunity directly to Q3 forecast call
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="flex-1 space-y-3.5 overflow-y-auto p-4 text-xs">
          <div className="space-y-1">
            <label className="font-medium">Title</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Growth Plan, 60 seats"
              className="h-8 text-xs"
              required
            />
          </div>

          <div className="space-y-1">
            <label className="font-medium">Account</label>
            <Input
              value={account}
              onChange={(e) => setAccount(e.target.value)}
              placeholder="Company name"
              className="h-8 text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1">
              <label className="font-medium">Stage</label>
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value as DealStage)}
                className="h-8 w-full rounded-md border bg-background px-2 text-xs"
              >
                {DEAL_STAGES.filter((s) => s !== "Closed lost").map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="font-medium">Owner</label>
              <select
                value={ownerId}
                onChange={(e) => setOwnerId(e.target.value)}
                className="h-8 w-full rounded-md border bg-background px-2 text-xs"
              >
                {SALES_REPS.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1">
              <label className="font-medium">Amount (USD)</label>
              <Input
                type="number"
                min={500}
                step={500}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="h-8 text-xs tabular-nums"
              />
            </div>
            <div className="space-y-1">
              <label className="font-medium">Forecast lane</label>
              <select
                value={forecast}
                onChange={(e) => setForecast(e.target.value as ForecastLaneId)}
                className="h-8 w-full rounded-md border bg-background px-2 text-xs"
              >
                {FORECAST_LANES.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-medium">Next step (leave blank to flag risk)</label>
            <Input
              value={nextStep}
              onChange={(e) => setNextStep(e.target.value)}
              placeholder="e.g. Executive sponsor call"
              className="h-8 text-xs"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t px-4 py-2.5">
          <Button type="button" variant="outline" size="xs" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" size="xs">
            Create deal
          </Button>
        </div>
      </form>
    </div>
  );
}
