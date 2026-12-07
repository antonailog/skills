// 来源: https://ui.shadcn.com/docs/components/collapsible | 许可证: MIT
// 移植说明: 保留官方 CollapsibleDemo 结构与交互，使用项目共享的 @/ui/collapsible 与 @/ui/button，宽度改为响应式 max-w-[350px] 并居中展示

"use client"

import * as React from "react"
import { ChevronsUpDown } from "lucide-react"

import { Button } from "@/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/ui/collapsible"

export default function ShadcnCollapsibleDemo() {
  const [isOpen, setIsOpen] = React.useState(false)

  return (
    <div className="flex w-full justify-center">
      <Collapsible
        open={isOpen}
        onOpenChange={setIsOpen}
        className="flex w-full max-w-[350px] flex-col gap-2"
      >
        <div className="flex items-center justify-between gap-4 px-4">
          <h4 className="text-sm font-semibold">
            @peduarte starred 3 repositories
          </h4>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="icon" className="size-8">
              <ChevronsUpDown />
              <span className="sr-only">Toggle</span>
            </Button>
          </CollapsibleTrigger>
        </div>
        <div className="rounded-md border px-4 py-2 font-mono text-sm">
          @radix-ui/primitives
        </div>
        <CollapsibleContent className="flex flex-col gap-2">
          <div className="rounded-md border px-4 py-2 font-mono text-sm">
            @radix-ui/colors
          </div>
          <div className="rounded-md border px-4 py-2 font-mono text-sm">
            @stitches/react
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  )
}
