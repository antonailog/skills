// 移植自 steven-tey/novel generative/* (Apache-2.0)
// 去除 ai/react 后端依赖，用本地流式生成器还原 Ask AI 改写、续写、预览与落盘交互。

import type { Editor } from "@tiptap/core";
import {
  ArrowDownWideNarrow,
  ArrowUp,
  Check,
  CheckCheck,
  RefreshCcwDot,
  Sparkles,
  StepForward,
  TextQuote,
  Trash2,
  WrapText,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { Button } from "@/ui/button";
import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/ui/command";
import { ScrollArea } from "@/ui/scroll-area";

const AI_OPTIONS = [
  { value: "improve", label: "Improve writing", icon: RefreshCcwDot },
  { value: "fix", label: "Fix grammar", icon: CheckCheck },
  { value: "shorter", label: "Make shorter", icon: ArrowDownWideNarrow },
  { value: "longer", label: "Make longer", icon: WrapText },
] as const;

function buildMockAIResponse(
  sourceText: string,
  option: string,
  customPrompt?: string,
): string {
  const clean = sourceText.trim() || "Novel is a Notion-style WYSIWYG editor with AI-powered autocompletion.";
  switch (option) {
    case "improve":
      return `**Refined:** ${clean.replace(/\.$/, "")} — combining distraction-free block editing with instant inline AI assistance so teams ship sharper drafts in half the time.`;
    case "fix":
      return `${clean.charAt(0).toUpperCase()}${clean.slice(1).replace(/\s+/g, " ")}${clean.endsWith(".") ? "" : "."}`;
    case "shorter": {
      const words = clean.split(/\s+/);
      const trimmed = words.slice(0, Math.max(8, Math.ceil(words.length * 0.55))).join(" ");
      return `${trimmed.replace(/[.,;:]$/, "")}.`;
    }
    case "longer":
      return `${clean}\n\nIn practice, writers can invoke the **Ask AI** menu directly from any text selection, iterate on tone or conciseness, preview the streamed output inline, and either replace the original passage or insert the suggestion right below.`;
    case "continue":
      return `Next, trigger the slash menu with \`/\` to insert structured blocks like task lists, highlighted code snippets, or inline KaTeX formulas without leaving the keyboard.`;
    default:
      return `**Applied "${customPrompt || "Custom edit"}":** ${clean} *(tailored for clarity, scannable rhythm, and crisp editorial tone).*`;
  }
}

export function AISelector({
  editor,
  onOpenChange,
}: {
  editor: Editor;
  onOpenChange: (open: boolean) => void;
}) {
  const [inputValue, setInputValue] = useState("");
  const [completion, setCompletion] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    // 选中区域挂紫色高亮标示正在被 AI 处理
    editor.chain().setHighlight({ color: "#e9d5ff" }).run();
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [editor]);

  const runStream = (sourceText: string, option: string, customPrompt?: string) => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    const fullText = buildMockAIResponse(sourceText, option, customPrompt);
    setCompletion("");
    setIsLoading(true);

    // 模拟 320ms 思考后流式吐字
    const thinkTimer = window.setTimeout(() => {
      let idx = 0;
      timerRef.current = window.setInterval(() => {
        idx += 4;
        if (idx >= fullText.length) {
          setCompletion(fullText);
          setIsLoading(false);
          if (timerRef.current) window.clearInterval(timerRef.current);
          timerRef.current = null;
        } else {
          setCompletion(fullText.slice(0, idx));
        }
      }, 24);
    }, 320);

    return () => window.clearTimeout(thinkTimer);
  };

  const getSelectedText = () => {
    const { from, to } = editor.state.selection;
    return editor.state.doc.textBetween(from, to, " ");
  };

  const hasCompletion = completion.length > 0;

  return (
    <Command className="w-[350px] rounded-md bg-popover text-popover-foreground">
      {hasCompletion && (
        <div className="flex max-h-[200px] border-b">
          <ScrollArea className="w-full">
            <div className="p-3 text-xs leading-relaxed [&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_p+p]:mt-2">
              <Markdown remarkPlugins={[remarkGfm]}>{completion}</Markdown>
            </div>
          </ScrollArea>
        </div>
      )}

      {isLoading && (
        <div className="flex h-11 w-full items-center px-4 text-sm font-medium text-purple-600 dark:text-purple-400">
          <Sparkles className="mr-2 size-4 shrink-0" />
          <span>AI is thinking</span>
          <span className="ml-2 inline-flex items-center gap-1">
            <span className="novel-ai-dot-1 size-1.5 rounded-full bg-purple-500" />
            <span className="novel-ai-dot-2 size-1.5 rounded-full bg-purple-500" />
            <span className="novel-ai-dot-3 size-1.5 rounded-full bg-purple-500" />
          </span>
        </div>
      )}

      {!isLoading && (
        <>
          <div className="relative">
            <CommandInput
              value={inputValue}
              onValueChange={setInputValue}
              placeholder={
                hasCompletion
                  ? "Tell AI what to do next..."
                  : "Ask AI to edit or generate..."
              }
              onKeyDown={(e) => {
                if (e.key === "Enter" && inputValue.trim()) {
                  e.preventDefault();
                  const base = completion || getSelectedText();
                  runStream(base, "zap", inputValue.trim());
                  setInputValue("");
                }
              }}
            />
            <Button
              type="button"
              size="icon"
              className="absolute right-2 top-1/2 size-6 -translate-y-1/2 rounded-full bg-purple-500 text-white hover:bg-purple-700"
              onClick={() => {
                const base = completion || getSelectedText();
                runStream(base, "zap", inputValue.trim() || "Polish writing");
                setInputValue("");
              }}
            >
              <ArrowUp className="size-3.5" />
            </Button>
          </div>

          <CommandList>
            {hasCompletion ? (
              <>
                <CommandGroup>
                  <CommandItem
                    className="gap-2 px-3"
                    value="replace"
                    onSelect={() => {
                      const { from, to } = editor.state.selection;
                      editor
                        .chain()
                        .focus()
                        .unsetHighlight()
                        .insertContentAt({ from, to }, completion.replace(/\*\*/g, ""))
                        .run();
                      onOpenChange(false);
                    }}
                  >
                    <Check className="size-4 text-muted-foreground" />
                    Replace selection
                  </CommandItem>
                  <CommandItem
                    className="gap-2 px-3"
                    value="insert"
                    onSelect={() => {
                      const { to } = editor.state.selection;
                      editor
                        .chain()
                        .focus()
                        .unsetHighlight()
                        .insertContentAt(to, {
                          type: "paragraph",
                          content: [{ type: "text", text: completion.replace(/\*\*/g, "") }],
                        })
                        .run();
                      onOpenChange(false);
                    }}
                  >
                    <TextQuote className="size-4 text-muted-foreground" />
                    Insert below
                  </CommandItem>
                </CommandGroup>
                <CommandSeparator />
                <CommandGroup>
                  <CommandItem
                    value="discard"
                    className="gap-2 px-3"
                    onSelect={() => {
                      editor.chain().unsetHighlight().focus().run();
                      onOpenChange(false);
                    }}
                  >
                    <Trash2 className="size-4 text-muted-foreground" />
                    Discard
                  </CommandItem>
                </CommandGroup>
              </>
            ) : (
              <>
                <CommandGroup heading="Edit or review selection">
                  {AI_OPTIONS.map((opt) => (
                    <CommandItem
                      key={opt.value}
                      value={opt.value}
                      className="flex gap-2 px-3"
                      onSelect={() => runStream(getSelectedText(), opt.value)}
                    >
                      <opt.icon className="size-4 text-purple-500" />
                      {opt.label}
                    </CommandItem>
                  ))}
                </CommandGroup>
                <CommandSeparator />
                <CommandGroup heading="Use AI to do more">
                  <CommandItem
                    value="continue"
                    className="gap-2 px-3"
                    onSelect={() => {
                      const { from } = editor.state.selection;
                      const prevText = editor.state.doc.textBetween(
                        Math.max(0, from - 300),
                        from,
                        "\n",
                      );
                      runStream(prevText, "continue");
                    }}
                  >
                    <StepForward className="size-4 text-purple-500" />
                    Continue writing
                  </CommandItem>
                </CommandGroup>
              </>
            )}
          </CommandList>
        </>
      )}
    </Command>
  );
}
