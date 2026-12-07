// 来源：https://reui.io/docs/checkbox（c-checkbox-11.json、c-checkbox-15.json）｜许可证：MIT（keenthemes/reui）
// 移植说明：复用项目内 @/ui/checkbox、@/ui/avatar、@/ui/separator，将缺失的 Card 与 Field 族原语放进本地 field.tsx；合并 c-checkbox-11 卡片分隔多选列表与 c-checkbox-15 头像多选卡片（补充可选与禁用成员以展示完整多选态），并用离线可用的本地 SVG 头像兜底。

import { useState } from "react";
import { BellIcon, MailIcon, MessageSquareIcon } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/ui/avatar";
import { Checkbox } from "@/ui/checkbox";
import { Separator } from "@/ui/separator";
import { Card, Field, FieldGroup, FieldLabel, FieldTitle } from "./field";

const VARIANTS = [
  { key: "card-rows", label: "卡片列表 (c-checkbox-11)" },
  { key: "avatar-cards", label: "头像卡片 (c-checkbox-15)" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

function makeAvatarDataUri(bg: string, fg: string, initials: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" rx="40" fill="${bg}"/><text x="50%" y="53%" dominant-baseline="middle" text-anchor="middle" fill="${fg}" font-family="ui-sans-serif,system-ui,sans-serif" font-size="28" font-weight="600">${initials}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const NOTIFICATION_CHANNELS = [
  { id: "push", label: "Push notifications", icon: BellIcon, defaultChecked: true },
  { id: "email", label: "Email notifications", icon: MailIcon, defaultChecked: false },
  { id: "sms", label: "SMS notifications", icon: MessageSquareIcon, defaultChecked: false },
] as const;

const MEMBERS = [
  {
    id: "emma",
    name: "Emma Wilson",
    handle: "@emmawilson",
    initials: "EW",
    avatar: makeAvatarDataUri("#fde68a", "#92400e", "EW"),
    defaultChecked: true,
    disabled: false,
  },
  {
    id: "liam",
    name: "Liam Chen",
    handle: "@liamchen",
    initials: "LC",
    avatar: makeAvatarDataUri("#bfdbfe", "#1e3a8a", "LC"),
    defaultChecked: false,
    disabled: false,
  },
  {
    id: "sofia",
    name: "Sofia Alvarez",
    handle: "@sofia_a · Pending invite",
    initials: "SA",
    avatar: makeAvatarDataUri("#e5e7eb", "#4b5563", "SA"),
    defaultChecked: false,
    disabled: true,
  },
] as const;

function CardRowsPattern() {
  return (
    <Card className="w-full max-w-xs overflow-hidden p-0">
      <FieldGroup className="gap-0">
        {NOTIFICATION_CHANNELS.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div key={item.id}>
              {idx > 0 && <Separator />}
              <Field>
                <FieldLabel className="px-4 py-3">
                  <Checkbox defaultChecked={item.defaultChecked} />
                  <FieldTitle>
                    <Icon className="size-4 text-muted-foreground" />
                    <span>{item.label}</span>
                  </FieldTitle>
                </FieldLabel>
              </Field>
            </div>
          );
        })}
      </FieldGroup>
    </Card>
  );
}

function AvatarCardsPattern() {
  return (
    <FieldGroup className="w-full max-w-xs">
      {MEMBERS.map((member) => (
        <FieldLabel key={member.id} className="relative p-0">
          <Field orientation="horizontal">
            <FieldTitle className="flex items-center gap-2.5">
              <Avatar>
                <AvatarImage src={member.avatar} alt={member.name} />
                <AvatarFallback>{member.initials}</AvatarFallback>
              </Avatar>
              <div className="flex flex-col items-start">
                <span className="text-sm font-semibold">{member.name}</span>
                <span className="text-xs font-normal text-muted-foreground">
                  {member.handle}
                </span>
              </div>
            </FieldTitle>
            <Checkbox
              defaultChecked={member.defaultChecked}
              disabled={member.disabled}
            />
          </Field>
        </FieldLabel>
      ))}
    </FieldGroup>
  );
}

export default function ReuiCheckboxCardsDemo() {
  const [variant, setVariant] = useState<Variant>("card-rows");

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      {variant === "card-rows" ? <CardRowsPattern /> : <AvatarCardsPattern />}
    </div>
  );
}
