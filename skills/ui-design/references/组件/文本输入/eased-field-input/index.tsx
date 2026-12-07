// 来源：https://eased.dev/components/input （MIT，easedui/ui，input.json / eased-field.json / input-demo.json / eased-auto-height.json / eased-motion.json）
// 移植改动：将 Eased 全局 token 作用域化到 .eased-field-input-scope（跟随 html.dark），完整保留 Base UI Field + AutoHeight 同槽说明/报错切换、6px 横向错误抖动、官方 Workspace Settings 演示，并增加三尺寸与独立 invalid 切换标签。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Field } from "./field";
import { Input } from "./input";
import "./eased-field-input.css";

const VIEWS = [
  { key: "workspace", label: "官方场景 (Workspace)" },
  { key: "sizes", label: "三尺寸 & 独立校验" },
] as const;

type View = (typeof VIEWS)[number]["key"];

const RESERVED = ["admin", "api", "app", "eased", "www"];

const validateSlug = (value: unknown) => {
  const v = String(value ?? "");
  if (!v) return "Pick a URL for your workspace.";
  if (/[^a-z0-9-]/.test(v)) return "Use lowercase letters, numbers and hyphens.";
  if (v.length < 3) return "Use at least 3 characters.";
  if (RESERVED.includes(v)) return `“${v}” is reserved. Try another.`;
  return null;
};

function WorkspaceDemo() {
  const [name, setName] = useState("Northwind Traders");
  const [slug, setSlug] = useState("northwind");

  return (
    <div className="relative flex w-full max-w-[28rem] min-w-0 flex-col overflow-hidden rounded-(--efi-radius-panel) border border-(--efi-line-subtle) bg-(--efi-surface) efi-text-ui text-(--efi-text) [--pad:16px]">
      <div className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-(--efi-line-subtle) px-(--pad)">
        <p className="truncate font-medium text-(--efi-text)">Workspace</p>
        <span className="shrink-0 efi-text-ui-xs text-(--efi-text-muted)">Settings</span>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-4 p-4">
        <Field label="Name">
          <Input value={name} onValueChange={setName} placeholder="Acme Inc." />
        </Field>

        <div className="flex flex-col gap-2">
          <Field
            label="URL"
            description="Changing it breaks links people have saved."
            validate={validateSlug}
            validationMode="onChange"
          >
            <Input
              value={slug}
              onValueChange={setSlug}
              start={<span className="-mr-2 efi-text-ui text-(--efi-text-muted)">eased.dev/</span>}
              spellCheck={false}
              autoCapitalize="off"
            />
          </Field>

          <div className="flex flex-wrap gap-1.5 pt-0.5">
            <button
              type="button"
              onClick={() => setSlug("admin")}
              className="cursor-pointer rounded-md border border-(--efi-line) bg-(--efi-surface-sunken) px-2 py-1 efi-text-ui-xs text-(--efi-text-secondary) transition-colors hover:bg-(--efi-surface-hover)"
            >
              测试保留词 “admin”
            </button>
            <button
              type="button"
              onClick={() => setSlug("My App!")}
              className="cursor-pointer rounded-md border border-(--efi-line) bg-(--efi-surface-sunken) px-2 py-1 efi-text-ui-xs text-(--efi-text-secondary) transition-colors hover:bg-(--efi-surface-hover)"
            >
              测试非法字符
            </button>
            <button
              type="button"
              onClick={() => setSlug("northwind")}
              className="cursor-pointer rounded-md border border-(--efi-line) bg-(--efi-surface-sunken) px-2 py-1 efi-text-ui-xs text-(--efi-text-secondary) transition-colors hover:bg-(--efi-surface-hover)"
            >
              恢复有效值
            </button>
          </div>
        </div>

        <Field label="Region" description="Data residency is set when the workspace is created." disabled>
          <Input
            defaultValue="Frankfurt (eu-central-1)"
            start={
              <svg viewBox="0 0 16 16" fill="none" aria-hidden>
                <path
                  d="M4.5 7V5.5a3.5 3.5 0 0 1 7 0V7m-7.75 0h8.5c.41 0 .75.34.75.75v5c0 .41-.34.75-.75.75h-8.5a.75.75 0 0 1-.75-.75v-5c0-.41.34-.75.75-.75Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            }
          />
        </Field>
      </div>
    </div>
  );
}

function SizesDemo() {
  const [invalid, setInvalid] = useState(false);

  return (
    <div className="flex w-full max-w-[28rem] flex-col gap-4 rounded-(--efi-radius-panel) border border-(--efi-line-subtle) bg-(--efi-surface) p-4 efi-text-ui text-(--efi-text)">
      <Field label="Small (32px)">
        <Input size="sm" defaultValue="480" end={<span className="efi-text-ui-xs">px</span>} />
      </Field>
      <Field label="Medium (36px · Default)">
        <Input
          size="md"
          defaultValue="https://eased.dev"
          end={<kbd className="rounded border border-(--efi-line) px-1.5 py-0.5 efi-text-ui-xs">⌘K</kbd>}
        />
      </Field>
      <Field label="Large (40px)">
        <Input
          size="lg"
          placeholder="Search documentation…"
          start={
            <svg viewBox="0 0 16 16" fill="none" aria-hidden>
              <circle cx="7.25" cy="7.25" r="4.5" stroke="currentColor" strokeWidth="1.5" />
              <path d="M10.5 10.5L13.5 13.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          }
        />
      </Field>

      <div className="flex flex-col gap-2 border-t border-(--efi-line-subtle) pt-3">
        <div className="flex items-center justify-between">
          <span className="font-medium text-(--efi-text)">独立 Invalid（6px 横向抖动）</span>
          <button
            type="button"
            onClick={() => setInvalid((v) => !v)}
            className="cursor-pointer rounded-md border border-(--efi-line) bg-(--efi-surface-hover) px-2.5 py-1 efi-text-ui-xs text-(--efi-text) transition-colors hover:bg-(--efi-surface-active)"
          >
            {invalid ? "恢复正常" : "触发 Invalid"}
          </button>
        </div>
        <Input invalid={invalid} defaultValue="invalid-token" placeholder="API key" />
      </div>
    </div>
  );
}

export default function EasedFieldInputDemo() {
  const [view, setView] = useState<View>("workspace");

  return (
    <div className="eased-field-input-scope flex w-full flex-col items-center gap-4">
      <VariantTabs items={VIEWS} value={view} onChange={setView} />
      {view === "workspace" ? <WorkspaceDemo /> : <SizesDemo />}
    </div>
  );
}
