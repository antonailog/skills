// Source: https://www.diceui.com/docs/components/mention | License: MIT (sadmann7/diceui)
// Ported from ui/mention.tsx & examples/mention-demo.tsx: cn -> @/lib/utils, Textarea -> @/ui/textarea,
// non-modal Mention with Portal scoped to Demo container, plus VariantTabs for @ users and # channels (with disabled item).
"use client";

import * as React from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Textarea } from "@/ui/textarea";
import { Badge } from "@/ui/badge";
import {
  Mention,
  MentionContent,
  MentionInput,
  MentionItem,
  MentionLabel,
} from "./mention";

const users = [
  {
    id: "1",
    name: "Olivia Martin",
    email: "olivia@email.com",
  },
  {
    id: "2",
    name: "Isabella Nguyen",
    email: "isabella@email.com",
  },
  {
    id: "3",
    name: "Emma Wilson",
    email: "emma@email.com",
  },
  {
    id: "4",
    name: "Jackson Lee",
    email: "jackson@email.com",
  },
  {
    id: "5",
    name: "William Kim",
    email: "will@email.com",
  },
];

const topics = [
  { id: "t1", name: "design-tokens", desc: "Color & spacing variables" },
  { id: "t2", name: "accessibility", desc: "Keyboard & ARIA specs" },
  { id: "t3", name: "release-v2", desc: "Frozen branch", disabled: true },
  { id: "t4", name: "performance", desc: "Bundle & runtime metrics" },
];

const VARIANTS = [
  { key: "users", label: "基础 @提及" },
  { key: "topics", label: "自定义 #触发 + 禁用项" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function DiceuiMentionDemo() {
  const [variant, setVariant] = React.useState<Variant>("users");
  const [selectedUsers, setSelectedUsers] = React.useState<string[]>([]);
  const [userInput, setUserInput] = React.useState("");
  const [selectedTopics, setSelectedTopics] = React.useState<string[]>([]);
  const [topicInput, setTopicInput] = React.useState("");
  const containerRef = React.useRef<HTMLDivElement>(null);

  return (
    <div className="w-full space-y-3" ref={containerRef}>
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      <div className="relative rounded-xl border bg-card p-5 shadow-xs text-card-foreground space-y-4">
        {variant === "users" ? (
          <div className="space-y-3">
            <Mention
              value={selectedUsers}
              onValueChange={setSelectedUsers}
              inputValue={userInput}
              onInputValueChange={setUserInput}
              className="w-full max-w-[440px] space-y-1.5"
              loop
            >
              <MentionLabel>Mention users</MentionLabel>
              <MentionInput
                placeholder="Type @ to mention someone..."
                asChild
              >
                <Textarea rows={3} />
              </MentionInput>
              <MentionContent container={containerRef.current}>
                {users.map((user) => (
                  <MentionItem
                    key={user.id}
                    value={user.name}
                    className="flex-col items-start gap-0.5 py-1.5"
                  >
                    <span className="text-sm font-medium">{user.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {user.email}
                    </span>
                  </MentionItem>
                ))}
              </MentionContent>
            </Mention>

            <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground pt-1">
              <span>已提及：</span>
              {selectedUsers.length === 0 ? (
                <span className="italic">
                  输入 <code className="rounded bg-muted px-1">@</code> 后用方向键与回车选中
                </span>
              ) : (
                selectedUsers.map((name) => (
                  <Badge key={name} variant="secondary" className="text-xs">
                    @{name}
                  </Badge>
                ))
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <Mention
              trigger="#"
              value={selectedTopics}
              onValueChange={setSelectedTopics}
              inputValue={topicInput}
              onInputValueChange={setTopicInput}
              className="w-full max-w-[440px] space-y-1.5"
              loop
            >
              <MentionLabel>Reference topics (trigger: #)</MentionLabel>
              <MentionInput
                placeholder="Type # to link a topic (release-v2 is disabled)..."
                asChild
              >
                <Textarea rows={3} />
              </MentionInput>
              <MentionContent container={containerRef.current}>
                {topics.map((topic) => (
                  <MentionItem
                    key={topic.id}
                    value={topic.name}
                    disabled={topic.disabled}
                    className="justify-between py-1.5"
                  >
                    <span className="text-sm font-medium">#{topic.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {topic.desc}
                    </span>
                  </MentionItem>
                ))}
              </MentionContent>
            </Mention>

            <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground pt-1">
              <span>已关联主题：</span>
              {selectedTopics.length === 0 ? (
                <span className="italic">
                  输入 <code className="rounded bg-muted px-1">#</code> 测试键盘导航与禁用项跳过
                </span>
              ) : (
                selectedTopics.map((name) => (
                  <Badge key={name} variant="secondary" className="text-xs">
                    #{name}
                  </Badge>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
