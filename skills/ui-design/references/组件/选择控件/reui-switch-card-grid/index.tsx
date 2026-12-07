// 来源：https://reui.io/docs/switch（c-switch-14.json、c-switch-6.json、c-switch-7.json）｜许可证：MIT（keenthemes/reui）
// 移植说明：将文档占位组件 IconPlaceholder 替换为对应 lucide-react 图标，在同目录补齐 shadcn Field / Card 原语，用 VariantTabs 切换三套原作形态。

import { useId, useState } from "react";
import {
  BarChart3Icon,
  BellIcon,
  BugIcon,
  DatabaseIcon,
  GlobeIcon,
  MailIcon,
  SmartphoneIcon,
} from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Separator } from "@/ui/separator";
import { Switch } from "@/ui/switch";
import {
  Card,
  Field,
  FieldContent,
  FieldGroup,
  FieldLabel,
  FieldTitle,
} from "./field";

const VARIANTS = [
  { key: "card-grid", label: "卡片网格" },
  { key: "settings-list", label: "分隔列表" },
  { key: "icon-list", label: "图标列表" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

const features = [
  {
    id: "feat-analytics",
    title: "Analytics",
    description: "Track page views and user interactions",
    checked: true,
    icon: <BarChart3Icon aria-hidden="true" className="size-4" />,
  },
  {
    id: "feat-logging",
    title: "Error Logging",
    description: "Capture and report runtime errors",
    checked: true,
    icon: <BugIcon aria-hidden="true" className="size-4" />,
  },
  {
    id: "feat-cdn",
    title: "CDN Caching",
    description: "Serve static assets from edge network",
    checked: false,
    icon: <GlobeIcon aria-hidden="true" className="size-4" />,
  },
  {
    id: "feat-backup",
    title: "Auto Backup",
    description: "Daily snapshots of your database",
    checked: false,
    icon: <DatabaseIcon aria-hidden="true" className="size-4" />,
  },
];

function SwitchCardGrid() {
  const prefix = useId();

  return (
    <FieldGroup className="grid w-full max-w-md grid-cols-1 gap-4 sm:grid-cols-2">
      {features.map((feature) => {
        const inputId = `${prefix}-${feature.id}`;
        return (
          <FieldLabel key={feature.id} htmlFor={inputId} className="p-0!">
            <Field orientation="horizontal">
              <FieldContent>
                <FieldTitle className="flex items-start gap-2">
                  <div className="flex shrink-0 items-center justify-center rounded-md border border-border bg-background p-1.5 shadow-xs shadow-black/5">
                    {feature.icon}
                  </div>
                  <div className="flex flex-col items-start gap-0.5">
                    <span className="text-sm font-semibold">{feature.title}</span>
                    <span className="text-xs font-normal text-muted-foreground">
                      {feature.description}
                    </span>
                  </div>
                </FieldTitle>
              </FieldContent>
              <Switch
                id={inputId}
                defaultChecked={feature.checked}
                size="sm"
              />
            </Field>
          </FieldLabel>
        );
      })}
    </FieldGroup>
  );
}

function SwitchSettingsList() {
  return (
    <Card className="w-full max-w-xs p-0">
      <FieldGroup className="gap-0">
        <Field>
          <FieldLabel className="w-full justify-between px-4 py-3 has-data-[state=checked]:border-transparent has-data-[state=checked]:bg-transparent dark:has-data-[state=checked]:bg-transparent">
            <FieldTitle>Push notifications</FieldTitle>
            <Switch defaultChecked />
          </FieldLabel>
        </Field>
        <Separator />
        <Field>
          <FieldLabel className="w-full justify-between px-4 py-3 has-data-[state=checked]:border-transparent has-data-[state=checked]:bg-transparent dark:has-data-[state=checked]:bg-transparent">
            <FieldTitle>Email notifications</FieldTitle>
            <Switch />
          </FieldLabel>
        </Field>
        <Separator />
        <Field>
          <FieldLabel className="w-full justify-between px-4 py-3 has-data-[state=checked]:border-transparent has-data-[state=checked]:bg-transparent dark:has-data-[state=checked]:bg-transparent">
            <FieldTitle>SMS notifications</FieldTitle>
            <Switch />
          </FieldLabel>
        </Field>
      </FieldGroup>
    </Card>
  );
}

function SwitchIconList() {
  return (
    <Card className="w-full max-w-xs p-0">
      <FieldGroup className="gap-0">
        <Field>
          <FieldLabel className="w-full justify-between px-4 py-3 has-data-[state=checked]:border-transparent has-data-[state=checked]:bg-transparent dark:has-data-[state=checked]:bg-transparent">
            <FieldTitle className="flex items-center gap-2">
              <BellIcon aria-hidden="true" className="size-4 opacity-60" />
              Push notifications
            </FieldTitle>
            <Switch defaultChecked />
          </FieldLabel>
        </Field>
        <Separator />
        <Field>
          <FieldLabel className="w-full justify-between px-4 py-3 has-data-[state=checked]:border-transparent has-data-[state=checked]:bg-transparent dark:has-data-[state=checked]:bg-transparent">
            <FieldTitle className="flex items-center gap-2">
              <MailIcon aria-hidden="true" className="size-4 opacity-60" />
              Email notifications
            </FieldTitle>
            <Switch />
          </FieldLabel>
        </Field>
        <Separator />
        <Field>
          <FieldLabel className="w-full justify-between px-4 py-3 has-data-[state=checked]:border-transparent has-data-[state=checked]:bg-transparent dark:has-data-[state=checked]:bg-transparent">
            <FieldTitle className="flex items-center gap-2">
              <SmartphoneIcon aria-hidden="true" className="size-4 opacity-60" />
              SMS notifications
            </FieldTitle>
            <Switch />
          </FieldLabel>
        </Field>
      </FieldGroup>
    </Card>
  );
}

export default function ReuiSwitchCardGridDemo() {
  const [variant, setVariant] = useState<Variant>("card-grid");

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      {variant === "card-grid" && <SwitchCardGrid />}
      {variant === "settings-list" && <SwitchSettingsList />}
      {variant === "icon-list" && <SwitchIconList />}
    </div>
  );
}
