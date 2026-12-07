import * as React from "react";
import {
  AlertTriangle,
  Briefcase,
  ChevronDown,
  ChevronRight,
  Code2,
  Cpu,
  Factory,
  Landmark,
  Lock,
  MoreHorizontal,
  Radio,
  Stethoscope,
  Store,
  Truck,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  LANE_MAP,
  SALES_REPS,
  formatCompactCurrency,
  formatExactCurrency,
  type AccountIconType,
  type DealStage,
  type ForecastDeal,
} from "./data";

export function AccountGlyph({
  type,
  className = "size-3.5",
}: {
  type: AccountIconType;
  className?: string;
}) {
  switch (type) {
    case "radio":
      return <Radio className={className} />;
    case "briefcase":
      return <Briefcase className={className} />;
    case "landmark":
      return <Landmark className={className} />;
    case "truck":
      return <Truck className={className} />;
    case "code":
      return <Code2 className={className} />;
    case "factory":
      return <Factory className={className} />;
    case "store":
      return <Store className={className} />;
    case "medical":
      return <Stethoscope className={className} />;
    case "zap":
      return <Zap className={className} />;
    case "cpu":
      return <Cpu className={className} />;
  }
}

export function stageDotClass(stage: DealStage): string {
  switch (stage) {
    case "Qualified":
      return "bg-zinc-400";
    case "Discovery":
      return "bg-zinc-500";
    case "Proposal":
      return "bg-zinc-700 dark:bg-zinc-300";
    case "Negotiation":
      return "bg-zinc-900 dark:bg-zinc-100";
    case "Closed won":
      return "bg-emerald-500";
    case "Closed lost":
      return "bg-rose-500";
  }
}

export function ForecastTableView({
  deals,
  onSelectDeal,
}: {
  deals: ForecastDeal[];
  onSelectDeal: (deal: ForecastDeal) => void;
}) {
  const [expandedReps, setExpandedReps] = React.useState<Record<string, boolean>>({
    mira: true,
    leo: true,
    sana: false,
    nora: false,
    alex: false,
    emma: false,
    unassigned: false,
  });

  const groups = React.useMemo(() => {
    return SALES_REPS.map((rep) => {
      const repDeals = deals.filter((d) => d.ownerId === rep.id);
      const won = repDeals
        .filter((d) => d.forecast === "closed-won")
        .reduce((s, d) => s + d.amount, 0);
      const commit = repDeals
        .filter((d) => d.forecast === "commit")
        .reduce((s, d) => s + d.amount, 0);
      const bestCase = repDeals
        .filter((d) => d.forecast === "best-case")
        .reduce((s, d) => s + d.amount, 0);
      const pipeline = repDeals
        .filter((d) => d.forecast === "pipeline")
        .reduce((s, d) => s + d.amount, 0);
      const notCalledCount = repDeals.filter(
        (d) => d.forecast === "not-called"
      ).length;
      const hasOverdue = repDeals.some((d) => d.closeOverdue);
      const primaryCloseDate = repDeals[0]?.closeShortDate ?? "—";
      return {
        rep,
        deals: repDeals,
        won,
        commit,
        bestCase,
        pipeline,
        notCalledCount,
        hasOverdue,
        primaryCloseDate,
      };
    }).filter((g) => g.deals.length > 0);
  }, [deals]);

  const totals = React.useMemo(() => {
    return {
      won: deals
        .filter((d) => d.forecast === "closed-won")
        .reduce((s, d) => s + d.amount, 0),
      commit: deals
        .filter((d) => d.forecast === "commit")
        .reduce((s, d) => s + d.amount, 0),
      bestCase: deals
        .filter((d) => d.forecast === "best-case")
        .reduce((s, d) => s + d.amount, 0),
      pipeline: deals
        .filter((d) => d.forecast === "pipeline")
        .reduce((s, d) => s + d.amount, 0),
    };
  }, [deals]);

  const toggleRep = (repId: string) =>
    setExpandedReps((prev) => ({ ...prev, [repId]: !prev[repId] }));

  return (
    <div className="reui-pro-forecast-lanes-scroll flex-1 overflow-auto bg-background">
      <table className="w-full min-w-[960px] border-collapse text-left text-xs">
        <thead className="sticky top-0 z-10 border-b bg-background text-[11px] font-medium text-muted-foreground">
          <tr>
            <th className="w-8 px-3 py-2">
              <span className="inline-block size-3.5 rounded-[3px] border border-border" />
            </th>
            <th className="px-2 py-2 font-medium">Deal</th>
            <th className="px-3 py-2 font-medium">Account</th>
            <th className="px-3 py-2 font-medium">Stage</th>
            <th className="px-3 py-2 font-medium">Forecast</th>
            <th className="px-3 py-2 text-right font-medium">Won</th>
            <th className="px-3 py-2 text-right font-medium">Commit</th>
            <th className="px-3 py-2 text-right font-medium">Best case</th>
            <th className="px-3 py-2 text-right font-medium">Pipeline</th>
            <th className="px-3 py-2 font-medium">Close date</th>
            <th className="w-8 px-2 py-2" />
          </tr>
        </thead>
        <tbody className="divide-y divide-border/70">
          {groups.map((group) => {
            const isOpen = Boolean(expandedReps[group.rep.id]);
            return (
              <React.Fragment key={group.rep.id}>
                {/* Rep Group Row */}
                <tr
                  onClick={() => toggleRep(group.rep.id)}
                  className="cursor-pointer bg-muted/35 transition-colors hover:bg-muted/60"
                >
                  <td className="px-3 py-2 text-muted-foreground">
                    {isOpen ? (
                      <ChevronDown className="size-3.5" />
                    ) : (
                      <ChevronRight className="size-3.5" />
                    )}
                  </td>
                  <td className="px-2 py-2" colSpan={3}>
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "inline-flex size-5 shrink-0 items-center justify-center rounded-full text-[9px] font-semibold",
                          group.rep.avatarBg
                        )}
                      >
                        {group.rep.initials}
                      </span>
                      <span
                        className={cn(
                          "font-semibold",
                          group.rep.isUnassigned
                            ? "text-muted-foreground"
                            : "text-foreground"
                        )}
                      >
                        {group.rep.name}
                      </span>
                      <span className="text-[11px] text-muted-foreground tabular-nums">
                        {group.deals.length}
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-2">
                    {group.notCalledCount > 0 ? (
                      <span className="text-[11px] font-medium text-amber-600 dark:text-amber-400">
                        {group.notCalledCount} not called
                      </span>
                    ) : null}
                  </td>
                  <td
                    className={cn(
                      "px-3 py-2 text-right font-semibold tabular-nums",
                      group.won === 0
                        ? "font-normal text-muted-foreground/70"
                        : "text-foreground"
                    )}
                  >
                    {formatExactCurrency(group.won)}
                  </td>
                  <td
                    className={cn(
                      "px-3 py-2 text-right font-semibold tabular-nums",
                      group.commit === 0
                        ? "font-normal text-muted-foreground/70"
                        : "text-foreground"
                    )}
                  >
                    {formatExactCurrency(group.commit)}
                  </td>
                  <td
                    className={cn(
                      "px-3 py-2 text-right font-semibold tabular-nums",
                      group.bestCase === 0
                        ? "font-normal text-muted-foreground/70"
                        : "text-foreground"
                    )}
                  >
                    {formatExactCurrency(group.bestCase)}
                  </td>
                  <td
                    className={cn(
                      "px-3 py-2 text-right font-semibold tabular-nums",
                      group.pipeline === 0
                        ? "font-normal text-muted-foreground/70"
                        : "text-foreground"
                    )}
                  >
                    {formatExactCurrency(group.pipeline)}
                  </td>
                  <td
                    className={cn(
                      "px-3 py-2 font-medium tabular-nums",
                      group.hasOverdue ? "text-rose-600 dark:text-rose-400" : "text-foreground"
                    )}
                  >
                    {group.primaryCloseDate}
                  </td>
                  <td className="px-2 py-2" />
                </tr>

                {/* Individual Deal Rows */}
                {isOpen &&
                  group.deals.map((deal) => {
                    const lane = LANE_MAP[deal.forecast];
                    return (
                      <tr
                        key={deal.id}
                        onClick={() => onSelectDeal(deal)}
                        className="cursor-pointer transition-colors hover:bg-muted/30"
                      >
                        <td className="px-3 py-2">
                          <span className="inline-block size-3.5 rounded-[3px] border border-border/80" />
                        </td>
                        <td className="px-2 py-2">
                          <div className="flex items-center gap-1.5 pl-2">
                            <span
                              className={cn(
                                "size-1.5 shrink-0 rounded-full",
                                stageDotClass(deal.stage)
                              )}
                            />
                            <span className="font-medium text-foreground">
                              {deal.title}
                            </span>
                            {deal.locked && (
                              <Lock className="size-3 text-muted-foreground" />
                            )}
                            {deal.rotting && (
                              <AlertTriangle className="size-3 text-amber-500" />
                            )}
                          </div>
                        </td>
                        <td className="px-3 py-2">
                          <div className="flex items-center gap-1.5 text-muted-foreground">
                            <AccountGlyph
                              type={deal.accountIcon}
                              className="size-3.5 text-muted-foreground"
                            />
                            <span className="text-foreground">{deal.account}</span>
                          </div>
                        </td>
                        <td className="px-3 py-2">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-md border px-1.5 py-0.5 text-[11px] font-medium",
                              deal.stage === "Closed won"
                                ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300"
                                : deal.stage === "Closed lost"
                                  ? "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
                                  : "border-border/80 bg-muted/40 text-foreground"
                            )}
                          >
                            <span
                              className={cn(
                                "size-1.5 rounded-full",
                                stageDotClass(deal.stage)
                              )}
                            />
                            {deal.stage}
                          </span>
                        </td>
                        <td className="px-3 py-2">
                          <span className="inline-flex items-center gap-1.5 rounded-md border border-border/80 bg-background px-1.5 py-0.5 text-[11px] font-medium text-foreground">
                            <span
                              className={cn(
                                "size-1.5 rounded-full",
                                lane.dotClass
                              )}
                            />
                            {lane.title}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-right font-medium tabular-nums">
                          {deal.forecast === "closed-won"
                            ? formatExactCurrency(deal.amount)
                            : ""}
                        </td>
                        <td className="px-3 py-2 text-right font-medium tabular-nums">
                          {deal.forecast === "commit"
                            ? formatExactCurrency(deal.amount)
                            : ""}
                        </td>
                        <td className="px-3 py-2 text-right font-medium tabular-nums">
                          {deal.forecast === "best-case"
                            ? formatExactCurrency(deal.amount)
                            : ""}
                        </td>
                        <td className="px-3 py-2 text-right font-medium tabular-nums">
                          {deal.forecast === "pipeline"
                            ? formatExactCurrency(deal.amount)
                            : ""}
                        </td>
                        <td className="px-3 py-2">
                          <div className="flex items-center gap-1.5 tabular-nums">
                            <span
                              className={cn(
                                deal.closeOverdue
                                  ? "font-medium text-rose-600 dark:text-rose-400"
                                  : deal.stage === "Closed won" ||
                                      deal.stage === "Closed lost"
                                    ? "text-muted-foreground"
                                    : "text-foreground"
                              )}
                            >
                              {deal.closeShortDate}
                            </span>
                            {deal.slipLabel && (
                              <span className="rounded bg-amber-100/90 px-1 py-0.5 text-[10px] font-semibold text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">
                                {deal.slipLabel}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-2 py-2 text-muted-foreground">
                          <MoreHorizontal className="size-3.5" />
                        </td>
                      </tr>
                    );
                  })}
              </React.Fragment>
            );
          })}

          {groups.length === 0 && (
            <tr>
              <td
                colSpan={11}
                className="py-10 text-center text-xs text-muted-foreground"
              >
                No deals match the current filters.
              </td>
            </tr>
          )}
        </tbody>
        <tfoot className="sticky bottom-0 border-t bg-background font-semibold">
          <tr>
            <td className="px-3 py-2.5" colSpan={5}>
              <span className="text-foreground">All deals</span>{" "}
              <span className="ml-1 font-normal text-muted-foreground tabular-nums">
                {deals.length}
              </span>
            </td>
            <td className="px-3 py-2.5 text-right tabular-nums">
              {formatCompactCurrency(totals.won)}
            </td>
            <td className="px-3 py-2.5 text-right tabular-nums">
              {formatCompactCurrency(totals.commit)}
            </td>
            <td className="px-3 py-2.5 text-right tabular-nums">
              {formatCompactCurrency(totals.bestCase)}
            </td>
            <td className="px-3 py-2.5 text-right tabular-nums">
              {formatCompactCurrency(totals.pipeline)}
            </td>
            <td colSpan={2} />
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
