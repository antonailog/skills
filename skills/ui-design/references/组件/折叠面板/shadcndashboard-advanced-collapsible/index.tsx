// 来源: https://shadcndashboard.dev/components/collapsible | 许可证: MIT
// 移植说明: 保留原作 collapsible-07 表单与动效；因原作使用 Base UI 的 data-panel-open / --collapsible-panel-height / data-starting-style，在本地以 @base-ui/react/collapsible 封装原语，其余复用 @/ui/* 并用 useId 避免表单 id 冲突

"use client"

import { useId } from "react"
import { ChevronRight, Settings2 } from "lucide-react"

import { Button } from "@/ui/button"
import { Input } from "@/ui/input"
import { Label } from "@/ui/label"
import { Switch } from "@/ui/switch"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "./base-collapsible"

export default function ShadcnDashboardAdvancedCollapsibleDemo() {
  const uid = useId()
  const urlId = `${uid}-webhook-url`
  const secretId = `${uid}-webhook-secret`
  const retriesId = `${uid}-webhook-retries`

  return (
    <div className="flex w-full justify-center">
      <form
        onSubmit={(event) => event.preventDefault()}
        className="flex w-full max-w-sm flex-col gap-4 rounded-lg border border-border bg-background p-5"
      >
        <div>
          <p className="text-base font-medium text-foreground">
            Create webhook
          </p>
          <p className="text-sm text-muted-foreground">
            Send events to your endpoint as they happen.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor={urlId}>Endpoint URL</Label>
          <Input
            id={urlId}
            type="url"
            placeholder="https://api.acme.com/webhooks"
          />
        </div>

        <Collapsible className="rounded-md border border-border">
          <CollapsibleTrigger className="group flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2.5 text-left text-sm font-medium text-foreground transition-colors hover:bg-muted/50 focus-visible:outline-2 focus-visible:outline-ring">
            <Settings2
              className="size-4 text-muted-foreground"
              aria-hidden="true"
            />
            <span className="flex-1">Advanced options</span>
            <ChevronRight
              className="size-4 text-muted-foreground transition-transform group-data-panel-open:rotate-90 motion-reduce:transition-none"
              aria-hidden="true"
            />
          </CollapsibleTrigger>
          <CollapsibleContent className="h-(--collapsible-panel-height) overflow-hidden transition-all duration-200 data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none">
            <div className="flex flex-col gap-4 border-t border-border p-3">
              <div className="flex flex-col gap-2">
                <Label htmlFor={secretId}>Signing secret</Label>
                <Input
                  id={secretId}
                  placeholder="whsec_..."
                  className="font-mono"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor={retriesId}>Max retries</Label>
                <Input
                  id={retriesId}
                  type="number"
                  min={0}
                  max={10}
                  defaultValue={3}
                />
              </div>
              <Label className="justify-between font-normal">
                <span className="flex flex-col gap-0.5">
                  <span className="font-medium text-foreground">
                    Batch events
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Group up to 100 events per request.
                  </span>
                </span>
                <Switch />
              </Label>
            </div>
          </CollapsibleContent>
        </Collapsible>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline">
            Cancel
          </Button>
          <Button type="submit">Create</Button>
        </div>
      </form>
    </div>
  )
}
