// 来源：https://ui.shadcn.com/docs/components/input-group（shadcn-ui/ui input-group-demo.tsx & kbd-input-group.tsx），许可证 MIT
// 移植：复用工程内置的官方 @/ui/input-group、dropdown-menu、separator、tooltip、kbd；补齐交互状态（实时搜索计数、模式切换菜单、输入框内容驱动发送按钮、Kbd 快捷键与错误/禁用态对照）。
import { useState } from "react";
import { IconCheck, IconInfoCircle, IconPlus } from "@tabler/icons-react";
import { ArrowUpIcon, Search, SearchIcon } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/ui/dropdown-menu";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "@/ui/input-group";
import { Kbd } from "@/ui/kbd";
import { Separator } from "@/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/ui/tooltip";

const VARIANTS = [
  { key: "demo", label: "官方组合示例" },
  { key: "kbd-states", label: "快捷键与状态" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

const MODES = ["Auto", "Agent", "Manual"] as const;

export default function Demo() {
  const [variant, setVariant] = useState<Variant>("demo");
  const [search, setSearch] = useState("");
  const [prompt, setPrompt] = useState("");
  const [mode, setMode] = useState<(typeof MODES)[number]>("Auto");
  const [sentNote, setSentNote] = useState(false);
  const [username, setUsername] = useState("@shadcn");
  const [invalidEmail, setInvalidEmail] = useState("invalid-email");

  const resultCount = search.trim()
    ? Math.max(1, 12 - Math.min(11, search.trim().length * 2))
    : 12;
  const usedPct = Math.min(100, 52 + Math.round(prompt.length / 3));

  const handleSend = () => {
    if (!prompt.trim()) return;
    setPrompt("");
    setSentNote(true);
    window.setTimeout(() => setSentNote(false), 1600);
  };

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      <div className="w-full rounded-2xl border bg-background p-6 shadow-xs">
        {variant === "demo" ? (
          <div key="demo" className="mx-auto grid w-full max-w-sm gap-5">
            <InputGroup>
              <InputGroupInput
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search..."
              />
              <InputGroupAddon>
                <Search />
              </InputGroupAddon>
              <InputGroupAddon align="inline-end">
                {resultCount === 1 ? "1 result" : `${resultCount} results`}
              </InputGroupAddon>
            </InputGroup>

            <InputGroup>
              <InputGroupInput placeholder="example.com" className="pl-1!" />
              <InputGroupAddon>
                <InputGroupText>https://</InputGroupText>
              </InputGroupAddon>
              <InputGroupAddon align="inline-end">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <InputGroupButton
                      className="rounded-full"
                      size="icon-xs"
                      aria-label="More info"
                    >
                      <IconInfoCircle />
                    </InputGroupButton>
                  </TooltipTrigger>
                  <TooltipContent>
                    This is content in a tooltip.
                  </TooltipContent>
                </Tooltip>
              </InputGroupAddon>
            </InputGroup>

            <InputGroup>
              <InputGroupTextarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ask, Search or Chat..."
                rows={3}
              />
              <InputGroupAddon align="block-end">
                <InputGroupButton
                  variant="outline"
                  className="rounded-full"
                  size="icon-xs"
                  aria-label="Add attachment"
                  onClick={() =>
                    setPrompt((p) =>
                      p ? `${p} [file]` : "Summarize this design spec",
                    )
                  }
                >
                  <IconPlus />
                </InputGroupButton>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <InputGroupButton variant="ghost">{mode}</InputGroupButton>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    side="top"
                    align="start"
                    className="[--radius:0.95rem]"
                  >
                    {MODES.map((m) => (
                      <DropdownMenuItem key={m} onSelect={() => setMode(m)}>
                        {m}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
                <InputGroupText className="ml-auto">
                  {sentNote ? "Sent" : `${usedPct}% used`}
                </InputGroupText>
                <Separator orientation="vertical" className="h-4!" />
                <InputGroupButton
                  variant="default"
                  className="rounded-full"
                  size="icon-xs"
                  disabled={!prompt.trim()}
                  onClick={handleSend}
                >
                  <ArrowUpIcon />
                  <span className="sr-only">Send</span>
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>

            <InputGroup>
              <InputGroupInput
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="@shadcn"
              />
              <InputGroupAddon align="inline-end">
                <div className="flex size-4 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <IconCheck className="size-3" />
                </div>
              </InputGroupAddon>
            </InputGroup>
          </div>
        ) : (
          <div key="kbd-states" className="mx-auto flex w-full max-w-sm flex-col gap-5">
            <InputGroup>
              <InputGroupInput placeholder="Search..." />
              <InputGroupAddon>
                <SearchIcon />
              </InputGroupAddon>
              <InputGroupAddon align="inline-end">
                <Kbd>⌘</Kbd>
                <Kbd>K</Kbd>
              </InputGroupAddon>
            </InputGroup>

            <div className="space-y-1.5">
              <InputGroup>
                <InputGroupInput
                  value={invalidEmail}
                  onChange={(e) => setInvalidEmail(e.target.value)}
                  aria-invalid={!invalidEmail.includes("@")}
                  placeholder="name@company.com"
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupText className="text-xs">
                    {invalidEmail.includes("@") ? "Valid" : "Invalid"}
                  </InputGroupText>
                </InputGroupAddon>
              </InputGroup>
              {!invalidEmail.includes("@") && (
                <p className="text-xs text-destructive">
                  aria-invalid=true 自动触发外框红边与错误环
                </p>
              )}
            </div>

            <InputGroup data-disabled="true">
              <InputGroupInput disabled placeholder="Disabled input group" />
              <InputGroupAddon>
                <SearchIcon />
              </InputGroupAddon>
              <InputGroupAddon align="inline-end">
                <Kbd>⌘</Kbd>
                <Kbd>K</Kbd>
              </InputGroupAddon>
            </InputGroup>
          </div>
        )}
      </div>
    </div>
  );
}
