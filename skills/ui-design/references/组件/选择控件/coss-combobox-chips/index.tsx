// 来源：https://coss.com/ui/r/combobox.json、p-combobox-19.json、p-combobox-20.json（演示页 https://coss.com/ui/docs/components/combobox）| 许可证：MIT（cosscom/ui）
// 移植说明：完整移植 Coss UI Base UI Combobox 与本地 ScrollArea，通过 VariantTabs 演示原生多选标签芯片（支持 Backspace 删除）、堆叠成员列表（p-combobox-19）与分隔成员列表（p-combobox-20）；弹层 portal 进 Demo 容器。

"use client";

import { SearchIcon, XIcon } from "lucide-react";
import { useRef, useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/ui/avatar";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxPopup,
  ComboboxValue,
} from "./combobox";

const VARIANTS = [
  { key: "chips", label: "内联芯片（退格删除）" },
  { key: "stacked", label: "堆叠成员（p-19）" },
  { key: "divided", label: "分隔成员（p-20）" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

type TagItem = {
  label: string;
  value: string;
};

const TAG_ITEMS: TagItem[] = [
  { label: "Apple", value: "apple" },
  { label: "Banana", value: "banana" },
  { label: "Orange", value: "orange" },
  { label: "Pineapple", value: "pineapple" },
  { label: "Grape", value: "grape" },
  { label: "Mango", value: "mango" },
  { label: "Strawberry", value: "strawberry" },
  { label: "Blueberry", value: "blueberry" },
  { label: "Raspberry", value: "raspberry" },
  { label: "Blackberry", value: "blackberry" },
  { label: "Cherry", value: "cherry" },
  { label: "Peach", value: "peach" },
];

type TeamMember = {
  avatar: string;
  initials: string;
  label: string;
  priority: "Lowest" | "Low" | "Medium" | "High" | "Highest";
  value: string;
  weight: number;
};

const teamMembers: TeamMember[] = [
  {
    avatar:
      "https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?w=72&h=72&dpr=2&q=80",
    initials: "JH",
    label: "Jenny Hamilton",
    priority: "Highest",
    value: "jenny",
    weight: 200,
  },
  {
    avatar:
      "https://images.unsplash.com/photo-1628157588553-5eeea00af15c?w=72&h=72&dpr=2&q=80",
    initials: "PS",
    label: "Paul Smith",
    priority: "Medium",
    value: "paul",
    weight: 100,
  },
  {
    avatar:
      "https://images.unsplash.com/photo-1655874819398-c6dfbec68ac7?w=72&h=72&dpr=2&q=80",
    initials: "LW",
    label: "Luna Wyen",
    priority: "High",
    value: "luna",
    weight: 150,
  },
  {
    avatar:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=72&h=72&dpr=2&q=80",
    initials: "AC",
    label: "Alex Chen",
    priority: "Low",
    value: "alex",
    weight: 100,
  },
  {
    avatar:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=72&h=72&dpr=2&q=80",
    initials: "SJ",
    label: "Sarah Johnson",
    priority: "Medium",
    value: "sarah",
    weight: 50,
  },
  {
    avatar:
      "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=72&h=72&dpr=2&q=80",
    initials: "ED",
    label: "Emma Davis",
    priority: "Lowest",
    value: "emma",
    weight: 100,
  },
];

function InlineChipsDemo({
  containerRef,
}: {
  containerRef: React.RefObject<HTMLDivElement | null>;
}) {
  return (
    <div className="w-full max-w-sm">
      <Combobox
        defaultValue={[TAG_ITEMS[0], TAG_ITEMS[4]]}
        items={TAG_ITEMS}
        multiple
      >
        <ComboboxChips>
          <ComboboxValue>
            {(value: TagItem[]) => (
              <>
                {value?.map((item) => (
                  <ComboboxChip aria-label={item.label} key={item.value}>
                    {item.label}
                  </ComboboxChip>
                ))}
                <ComboboxChipsInput
                  aria-label="Select items"
                  placeholder={value.length > 0 ? undefined : "Select a item..."}
                />
              </>
            )}
          </ComboboxValue>
        </ComboboxChips>
        <ComboboxPopup portalProps={{ container: containerRef }}>
          <ComboboxEmpty>No items found.</ComboboxEmpty>
          <ComboboxList>
            {(item: TagItem) => (
              <ComboboxItem key={item.value} value={item}>
                {item.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxPopup>
      </Combobox>
    </div>
  );
}

function TeamMembersDemo({
  style,
  containerRef,
}: {
  style: "stacked" | "divided";
  containerRef: React.RefObject<HTMLDivElement | null>;
}) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<TeamMember[]>(
    teamMembers.slice(0, 2),
  );

  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Combobox
        autoHighlight
        items={teamMembers}
        multiple
        onOpenChange={setOpen}
        onValueChange={(value) => {
          setSelected(value);
          setOpen(false);
        }}
        open={open}
        value={selected}
      >
        <ComboboxInput
          aria-label="Add team members"
          placeholder="Add team members…"
          startAddon={<SearchIcon />}
        />
        <ComboboxPopup portalProps={{ container: containerRef }}>
          <ComboboxEmpty>No team members found.</ComboboxEmpty>
          <ComboboxList>
            {(item: TeamMember) => (
              <ComboboxItem key={item.value} value={item}>
                {item.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxPopup>
      </Combobox>
      {selected.length > 0 && (
        <ul
          className={
            style === "stacked"
              ? "flex flex-col gap-2"
              : "divide-y rounded-lg border bg-background"
          }
        >
          {selected.map((member) => (
            <li
              className={
                style === "stacked"
                  ? "flex items-center gap-2 rounded-lg border border-input bg-background p-1 ps-2 text-base sm:text-sm"
                  : "flex items-center gap-2 p-1 ps-2 text-base sm:text-sm"
              }
              key={member.value}
            >
              <Avatar className="size-5">
                <AvatarImage alt={member.label} src={member.avatar} />
                <AvatarFallback className="text-[10px]">
                  {member.initials}
                </AvatarFallback>
              </Avatar>
              <span className="truncate font-medium">{member.label}</span>
              <Badge
                className={
                  style === "divided" ? "ms-auto px-1.5 py-0 text-[11px]" : "ms-auto"
                }
                variant="outline"
              >
                {member.priority}
              </Badge>
              <span
                className={
                  style === "divided"
                    ? "text-xs text-muted-foreground tabular-nums"
                    : "text-muted-foreground tabular-nums"
                }
              >
                {member.weight}%
              </span>
              <Button
                aria-label={`Remove ${member.label}`}
                onClick={() =>
                  setSelected((current) =>
                    current.filter((item) => item.value !== member.value),
                  )
                }
                size="icon-xs"
                variant="ghost"
              >
                <XIcon />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function CossComboboxChipsDemo() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [variant, setVariant] = useState<VariantKey>("chips");

  return (
    <div
      ref={containerRef}
      className="relative flex min-h-[290px] w-full flex-col items-center gap-5"
    >
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      {variant === "chips" ? (
        <InlineChipsDemo containerRef={containerRef} />
      ) : (
        <TeamMembersDemo style={variant} containerRef={containerRef} />
      )}
    </div>
  );
}
