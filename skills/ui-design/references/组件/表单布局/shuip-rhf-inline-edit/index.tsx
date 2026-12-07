// Source: https://shuip.plvo.dev/components/react-hook-form/inline-edit | License: MIT (plvo/shuip)
// Port notes: Added local Field/FieldLabel primitives matching shadcn v4; made info Popover non-modal and portaled inside the 560px mini app frame; read fresh Zod error via getFieldState(field.name) after trigger; wired up a complete React Hook Form + @hookform/lenses + Zod profile editor demonstrating ghost/boxed variants, sm/default/title sizes, textarea multiline, async saving indicator, and read-only mode.

import { useLens } from "@hookform/lenses"
import { zodResolver } from "@hookform/resolvers/zod"
import { RotateCcw } from "lucide-react"
import { useId, useRef, useState } from "react"
import { FormProvider, useForm } from "react-hook-form"
import { z } from "zod"
import { VariantTabs } from "@/lib/variant-tabs"
import { Switch } from "@/ui/switch"
import { InlineEditField } from "./inline-edit"

const profileSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Workspace title must be at least 3 characters."),
  owner: z.string().trim().min(2, "Owner name is required."),
  email: z.string().trim().email("Enter a valid work email address."),
  tagline: z.string().trim().max(60, "Tagline must be 60 characters or fewer."),
  bio: z
    .string()
    .trim()
    .min(10, "Summary must be at least 10 characters.")
    .max(240, "Summary must be 240 characters or fewer."),
  workspaceId: z.string(),
})

type ProfileForm = z.infer<typeof profileSchema>

const DEFAULTS: ProfileForm = {
  title: "Acme Design Platform",
  owner: "Clara Vance",
  email: "clara@acme.dev",
  tagline: "Design systems & internal tooling",
  bio: "Maintains shared form primitives, accessible validation flows, and production token contracts across web apps.",
  workspaceId: "ws_prod_019a8c",
}

const VARIANTS = [
  { key: "ghost", label: "Ghost" },
  { key: "boxed", label: "Boxed" },
] as const

export default function ShuipRhfInlineEditDemo() {
  const asyncSwitchId = useId()
  const frameRef = useRef<HTMLDivElement>(null)
  const [variant, setVariant] = useState<"ghost" | "boxed">("ghost")
  const [asyncDelay, setAsyncDelay] = useState(true)

  const form = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: DEFAULTS,
    mode: "onChange",
  })

  const lens = useLens({ control: form.control })
  const watched = form.watch()
  const isDirty = form.formState.isDirty

  return (
    <div
      ref={frameRef}
      className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background"
    >
      <div className="flex h-full flex-col">
        {/* Header toolbar */}
        <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b bg-background px-5 py-2.5">
          <div className="flex items-center gap-3">
            <VariantTabs
              items={VARIANTS}
              value={variant}
              onChange={setVariant}
              ariaLabel="Inline edit variant"
            />
            <div className="flex items-center gap-2 text-xs text-muted-foreground select-none">
              <Switch
                id={asyncSwitchId}
                checked={asyncDelay}
                onCheckedChange={setAsyncDelay}
                aria-label="Simulate async save delay"
              />
              <label htmlFor={asyncSwitchId} className="cursor-pointer">
                Async save (500ms)
              </label>
            </div>
          </div>

          <button
            type="button"
            onClick={() => form.reset(DEFAULTS)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <RotateCcw className="size-3" />
            Reset
          </button>
        </header>

        {/* Two-column mini app workspace */}
        <div className="grid flex-1 min-h-0 md:grid-cols-[minmax(0,1.5fr)_minmax(16rem,0.9fr)]">
          <div className="overflow-y-auto px-6 py-6 md:px-8">
            <FormProvider {...form}>
              <form
                onSubmit={(e) => e.preventDefault()}
                className="mx-auto flex max-w-xl flex-col gap-5"
              >
                <div className="space-y-1">
                  <InlineEditField
                    lens={lens.focus("title")}
                    size="title"
                    variant={variant}
                    placeholder="Untitled workspace"
                    asyncDelayMs={asyncDelay ? 500 : 0}
                    portalContainer={frameRef.current}
                  />
                  <InlineEditField
                    lens={lens.focus("tagline")}
                    size="sm"
                    variant={variant}
                    placeholder="Add a short tagline…"
                    asyncDelayMs={asyncDelay ? 500 : 0}
                    portalContainer={frameRef.current}
                  />
                </div>

                <div className="h-px bg-border" />

                <div className="flex flex-col gap-3.5">
                  <InlineEditField
                    lens={lens.focus("owner")}
                    label="Owner"
                    orientation="horizontal"
                    variant={variant}
                    description="Primary maintainer responsible for approving schema changes."
                    asyncDelayMs={asyncDelay ? 500 : 0}
                    portalContainer={frameRef.current}
                  />

                  <InlineEditField
                    lens={lens.focus("email")}
                    label="Contact email"
                    orientation="horizontal"
                    variant={variant}
                    description="Validated with Zod on commit. Try removing “@” to keep editing with an inline error."
                    asyncDelayMs={asyncDelay ? 500 : 0}
                    portalContainer={frameRef.current}
                  />

                  <InlineEditField
                    lens={lens.focus("workspaceId")}
                    label="Workspace ID"
                    orientation="horizontal"
                    variant={variant}
                    canEdit={false}
                    description="Immutable identifier (canEdit=false)."
                    portalContainer={frameRef.current}
                  />
                </div>

                <div className="h-px bg-border" />

                <InlineEditField
                  lens={lens.focus("bio")}
                  label="Team summary (multiline textarea)"
                  input="textarea"
                  variant={variant}
                  placeholder="Describe what this workspace owns…"
                  asyncDelayMs={asyncDelay ? 500 : 0}
                  portalContainer={frameRef.current}
                />
              </form>
            </FormProvider>
          </div>

          {/* Right live RHF form state rail */}
          <aside className="hidden flex-col gap-3 border-l bg-muted/40 p-5 md:flex">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                RHF Form State
              </span>
              <span
                className={
                  isDirty
                    ? "rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-300"
                    : "rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300"
                }
              >
                {isDirty ? "Modified" : "Clean"}
              </span>
            </div>
            <pre className="flex-1 overflow-auto rounded-lg border bg-background p-3 font-mono text-[11px] leading-relaxed text-muted-foreground">
              {JSON.stringify(watched, null, 2)}
            </pre>
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Click any field to edit. Press <kbd className="rounded border px-1 py-0.5 font-mono text-[10px]">Enter</kbd> or blur to commit via RHF + Zod; press <kbd className="rounded border px-1 py-0.5 font-mono text-[10px]">Esc</kbd> to cancel.
            </p>
          </aside>
        </div>
      </div>
    </div>
  )
}
