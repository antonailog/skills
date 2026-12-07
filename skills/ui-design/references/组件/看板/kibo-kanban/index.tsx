// Source: https://www.kibo-ui.com/components/kanban | License: MIT (shadcnblocks/kibo)
// Replaced missing `tunnel-rat` with a local per-provider overlay tunnel; seeded faker deterministically and used local AvatarFallback colors to avoid offline image errors.

import { faker } from "@faker-js/faker";
import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Avatar, AvatarFallback } from "@/ui/avatar";
import { Button } from "@/ui/button";
import {
  type DragEndEvent,
  KanbanBoard,
  KanbanCard,
  KanbanCards,
  KanbanHeader,
  KanbanProvider,
} from "./kanban";

const capitalize = (str: string) => str.charAt(0).toUpperCase() + str.slice(1);

const AVATAR_TONES = [
  "bg-blue-500/15 text-blue-700 dark:text-blue-300",
  "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  "bg-violet-500/15 text-violet-700 dark:text-violet-300",
];

function buildInitialData() {
  faker.seed(2026);
  const cols = [
    { id: "planned", name: "Planned", color: "#6B7280" },
    { id: "in-progress", name: "In Progress", color: "#F59E0B" },
    { id: "done", name: "Done", color: "#10B981" },
  ];

  const users = Array.from({ length: 4 }, (_, idx) => {
    const name = faker.person.fullName();
    return {
      id: faker.string.uuid(),
      name,
      initials: name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase(),
      tone: AVATAR_TONES[idx % AVATAR_TONES.length],
    };
  });

  const refDate = new Date("2026-11-24T00:00:00Z");
  const items = Array.from({ length: 18 }, (_, i) => ({
    id: `kibo-item-${i + 1}`,
    name: capitalize(faker.company.buzzPhrase()),
    // faker 10 的 past/future 不认小数 years（0.4 年会算出起点晚于终点而抛错），按天数取等价的 146 天
    startAt: faker.date.recent({ days: 146, refDate }),
    endAt: faker.date.soon({ days: 146, refDate }),
    column: cols[i % cols.length].id,
    owner: users[i % users.length],
  }));

  return { cols, items };
}

const { cols: INITIAL_COLUMNS, items: INITIAL_FEATURES } = buildInitialData();

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

const shortDateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

const VARIANTS = [
  { key: "rich", label: "Rich Cards" },
  { key: "simple", label: "Simple" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function KiboKanbanDemo() {
  const [variant, setVariant] = useState<Variant>("rich");
  const [features, setFeatures] = useState(INITIAL_FEATURES);

  const handleReset = () => {
    setFeatures(INITIAL_FEATURES.map((f) => ({ ...f })));
  };

  const handleSimpleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;
    const overCard = features.find((f) => f.id === over.id);
    const targetColumnId =
      overCard?.column ??
      INITIAL_COLUMNS.find(({ id }) => id === over.id)?.id;
    if (!targetColumnId) return;

    setFeatures((prev) =>
      prev.map((feature) =>
        feature.id === active.id
          ? { ...feature, column: targetColumnId }
          : feature,
      ),
    );
  };

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background">
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b bg-muted/30 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold tracking-tight">
            Product Roadmap
          </span>
          <span className="text-xs text-muted-foreground">
            Per-column ScrollArea + DragOverlay relay
          </span>
        </div>
        <div className="flex items-center gap-2">
          <VariantTabs
            items={VARIANTS}
            value={variant}
            onChange={setVariant}
            ariaLabel="Kibo Kanban variant"
          />
          <Button
            variant="outline"
            size="sm"
            className="h-7 gap-1.5 px-2.5 text-xs"
            onClick={handleReset}
          >
            <RotateCcw className="size-3" />
            Reset
          </Button>
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-hidden p-4">
        {variant === "rich" ? (
          <KanbanProvider
            columns={INITIAL_COLUMNS}
            data={features}
            onDataChange={setFeatures}
          >
            {(column) => (
              <KanbanBoard id={column.id} key={column.id}>
                <KanbanHeader>
                  <div className="flex items-center gap-2">
                    <div
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: column.color }}
                    />
                    <span>{column.name}</span>
                    <span className="ml-auto text-xs font-normal text-muted-foreground tabular-nums">
                      {features.filter((f) => f.column === column.id).length}
                    </span>
                  </div>
                </KanbanHeader>
                <KanbanCards id={column.id}>
                  {(feature: (typeof features)[number]) => (
                    <KanbanCard
                      column={column.id}
                      id={feature.id}
                      key={feature.id}
                      name={feature.name}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-col gap-1">
                          <p className="m-0 flex-1 text-sm font-medium">
                            {feature.name}
                          </p>
                        </div>
                        {feature.owner && (
                          <Avatar className="h-5 w-5 shrink-0">
                            <AvatarFallback
                              className={`text-[10px] font-semibold ${feature.owner.tone}`}
                            >
                              {feature.owner.initials}
                            </AvatarFallback>
                          </Avatar>
                        )}
                      </div>
                      <p className="m-0 text-xs text-muted-foreground">
                        {shortDateFormatter.format(feature.startAt)} -{" "}
                        {dateFormatter.format(feature.endAt)}
                      </p>
                    </KanbanCard>
                  )}
                </KanbanCards>
              </KanbanBoard>
            )}
          </KanbanProvider>
        ) : (
          <KanbanProvider
            columns={INITIAL_COLUMNS}
            data={features}
            onDataChange={setFeatures}
            onDragEnd={handleSimpleDragEnd}
          >
            {(column) => (
              <KanbanBoard id={column.id} key={column.id}>
                <KanbanHeader>{column.name}</KanbanHeader>
                <KanbanCards id={column.id}>
                  {(feature: (typeof features)[number]) => (
                    <KanbanCard
                      column={column.id}
                      id={feature.id}
                      key={feature.id}
                      name={feature.name}
                    />
                  )}
                </KanbanCards>
              </KanbanBoard>
            )}
          </KanbanProvider>
        )}
      </div>
    </div>
  );
}
