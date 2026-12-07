// 来源：https://coss.com/ui/docs/components/input-group（cosscom/ui input-group.tsx 及 p-input-8/10/11/12.tsx），许可证 MIT
// 移植：基于 @base-ui/react 还原 Coss UI 的 InputGroup、Input、Button、Kbd、Spinner 与非模态 Popover（portal 至 Demo 容器内），完整展示 p-input-8/10/11/12 四组配方及错误/加载/禁用状态切换。
import { InfoIcon, SearchIcon, StarIcon } from "lucide-react";
import { useRef, useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "./input-group";
import {
  Button,
  Kbd,
  Popover,
  PopoverDescription,
  PopoverPopup,
  PopoverTitle,
  PopoverTrigger,
  Spinner,
} from "./ui-primitives";

const VARIANTS = [
  { key: "recipes", label: "四组官方配方" },
  { key: "states", label: "加载 / 报错 / 禁用" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function Demo() {
  const [variant, setVariant] = useState<Variant>("recipes");
  const [isFavorite, setIsFavorite] = useState(false);
  const [loading, setLoading] = useState(true);
  const [domain, setDomain] = useState("bad domain!");
  const containerRef = useRef<HTMLDivElement>(null);

  const isInvalid = /\s|!/.test(domain);

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      <div
        ref={containerRef}
        className="relative w-full rounded-2xl border bg-background p-6 shadow-xs"
      >
        {variant === "recipes" ? (
          <div key="recipes" className="mx-auto flex w-full max-w-sm flex-col gap-5">
            {/* p-input-8: 前缀 + 尾端 hover Tooltip 风格 Popover */}
            <InputGroup>
              <InputGroupInput
                aria-label="Set your URL"
                className="*:[input]:ps-0!"
                placeholder="coss.com"
                type="text"
              />
              <InputGroupAddon className="text-muted-foreground">
                https://
              </InputGroupAddon>
              <InputGroupAddon align="inline-end">
                <Popover modal={false}>
                  <PopoverTrigger
                    openOnHover
                    render={
                      <Button
                        aria-label="More info"
                        size="icon-xs"
                        variant="ghost"
                      />
                    }
                  >
                    <InfoIcon />
                  </PopoverTrigger>
                  <PopoverPopup
                    portalContainer={containerRef}
                    side="top"
                    tooltipStyle
                  >
                    <p>The URL of your website</p>
                  </PopoverPopup>
                </Popover>
              </InputGroupAddon>
            </InputGroup>

            {/* p-input-10: 胶囊地址栏 + 安全提示 Popover + 收藏星标 */}
            <InputGroup className="[--radius-lg:9999px] [--radius-md:9999px] [--radius:9999rem]">
              <Popover modal={false}>
                <InputGroupAddon>
                  <PopoverTrigger
                    render={
                      <Button
                        aria-label="Connection info"
                        size="icon-xs"
                        variant="secondary"
                      />
                    }
                  >
                    <InfoIcon />
                  </PopoverTrigger>
                </InputGroupAddon>
                <PopoverPopup
                  align="start"
                  alignOffset={-5}
                  className="w-64"
                  portalContainer={containerRef}
                  sideOffset={6}
                >
                  <PopoverTitle className="text-sm">
                    Your connection is not secure.
                  </PopoverTitle>
                  <PopoverDescription>
                    You should not enter any sensitive information on this site.
                  </PopoverDescription>
                </PopoverPopup>
              </Popover>
              <InputGroupAddon className="pl-1.5 text-muted-foreground">
                https://
              </InputGroupAddon>
              <InputGroupInput
                aria-label="Url"
                className="*:[input]:ps-1!"
                defaultValue="coss.com/ui"
                type="text"
              />
              <InputGroupAddon align="inline-end">
                <Button
                  aria-label={isFavorite ? "Remove favorite" : "Add favorite"}
                  onClick={() => setIsFavorite(!isFavorite)}
                  size="icon-xs"
                  variant="ghost"
                >
                  <StarIcon
                    className="data-[favorite=true]:fill-primary data-[favorite=true]:stroke-primary"
                    data-favorite={isFavorite}
                  />
                </Button>
              </InputGroupAddon>
            </InputGroup>

            {/* p-input-11: 搜索框 + 快捷键提示 */}
            <InputGroup>
              <InputGroupInput
                aria-label="Search"
                placeholder="Search…"
                type="search"
              />
              <InputGroupAddon align="inline-end">
                <Kbd>/</Kbd>
              </InputGroupAddon>
            </InputGroup>

            {/* p-input-12: 前导加载转圈 */}
            <InputGroup>
              <InputGroupInput
                disabled
                placeholder="Processing…"
                type="search"
              />
              <InputGroupAddon>
                <Spinner />
              </InputGroupAddon>
            </InputGroup>
          </div>
        ) : (
          <div key="states" className="mx-auto flex w-full max-w-sm flex-col gap-5">
            <div className="flex flex-col gap-2">
              <InputGroup>
                <InputGroupInput
                  disabled={loading}
                  placeholder={loading ? "Processing…" : "Type to search…"}
                  type="search"
                />
                <InputGroupAddon>
                  {loading ? <Spinner /> : <SearchIcon />}
                </InputGroupAddon>
                <InputGroupAddon align="inline-end">
                  <Button
                    size="xs"
                    variant="ghost"
                    onClick={() => setLoading((v) => !v)}
                  >
                    {loading ? "完成" : "加载中"}
                  </Button>
                </InputGroupAddon>
              </InputGroup>
            </div>

            <div className="space-y-1.5">
              <InputGroup>
                <InputGroupAddon className="text-muted-foreground">
                  https://
                </InputGroupAddon>
                <InputGroupInput
                  aria-invalid={isInvalid || undefined}
                  className="*:[input]:ps-0!"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                />
              </InputGroup>
              {isInvalid && (
                <p className="text-xs text-destructive">
                  包含空格或非法字符（删除后恢复正常边框）
                </p>
              )}
            </div>

            <InputGroup>
              <InputGroupInput
                disabled
                defaultValue="Locked workspace"
                type="text"
              />
              <InputGroupAddon align="inline-end">
                <Kbd>⌘L</Kbd>
              </InputGroupAddon>
            </InputGroup>
          </div>
        )}
      </div>
    </div>
  );
}
