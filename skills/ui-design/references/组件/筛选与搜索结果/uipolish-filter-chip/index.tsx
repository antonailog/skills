// Source: https://uipolish.com/components/chip | License: MIT (cortez/uipolish)
// Ported: scoped --ui-* tokens to container class with html.dark support, replaced CSS Modules `composes` (incompatible with @layer in Vite build) with explicit class composition in TSX.

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { Chip, ChipGroup, RemovableChip } from "./chip";
import "./tokens.css";

const DIETARY_FILTERS = [
  { id: "vegetarian", label: "Vegetarian" },
  { id: "gluten-free", label: "Gluten-free" },
  { id: "dairy-free", label: "Dairy-free" },
  { id: "high-protein", label: "High protein" },
  { id: "spicy", label: "Spicy" },
  { id: "seasonal", label: "Seasonal", disabled: true },
];

const INITIAL_ACTIVE_TAGS = [
  "Status: Open",
  "Priority: High",
  "Assignee: Maya Lin",
  "Label: Frontend",
  "Label: Accessibility",
  "Cycle: Q4 Sprint 3",
];

export default function UiPolishFilterChipDemo() {
  const [selected, setSelected] = useState<string[]>(["vegetarian", "high-protein"]);
  const [tags, setTags] = useState<string[]>(INITIAL_ACTIVE_TAGS);

  const toggleFilter = (id: string, pressed: boolean) => {
    setSelected((prev) =>
      pressed ? [...prev, id] : prev.filter((item) => item !== id)
    );
  };

  return (
    <div className="uipolish-filter-chip-root flex w-full max-w-lg flex-col gap-5">
      {/* Toggle filter chips */}
      <div className="rounded-xl border bg-card p-4 shadow-xs">
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-muted-foreground">
            Toggle filter chips (+ → ✓ zero-shift morph)
          </span>
          <span className="text-xs text-muted-foreground tabular-nums">
            {selected.length} selected
          </span>
        </div>
        <ChipGroup aria-label="Dietary filters">
          {DIETARY_FILTERS.map((item) => (
            <Chip
              key={item.id}
              pressed={selected.includes(item.id)}
              disabled={item.disabled}
              onPressedChange={(next) => toggleFilter(item.id, next)}
            >
              {item.label}
            </Chip>
          ))}
        </ChipGroup>
      </div>

      {/* Removable chips with FLIP slide + height glide */}
      <div className="rounded-xl border bg-card p-4 shadow-xs">
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-muted-foreground">
            Removable chips (fade-out + FLIP reflow)
          </span>
          {tags.length < INITIAL_ACTIVE_TAGS.length && (
            <button
              type="button"
              onClick={() => setTags(INITIAL_ACTIVE_TAGS)}
              className="inline-flex cursor-pointer items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              <RotateCcw className="size-3" />
              Restore all
            </button>
          )}
        </div>
        <ChipGroup aria-label="Applied filters">
          {tags.map((tag) => (
            <RemovableChip
              key={tag}
              onRemove={() => setTags((prev) => prev.filter((t) => t !== tag))}
            >
              {tag}
            </RemovableChip>
          ))}
        </ChipGroup>
        {tags.length === 0 && (
          <p className="mt-1 text-xs text-muted-foreground">
            All applied filters cleared. Click Restore all to animate them back.
          </p>
        )}
      </div>
    </div>
  );
}
