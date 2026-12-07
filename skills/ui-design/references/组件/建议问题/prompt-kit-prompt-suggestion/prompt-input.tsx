import * as React from "react";
import { cn } from "@/lib/utils";

type PromptInputContextValue = {
  value: string;
  onValueChange: (value: string) => void;
  onSubmit?: () => void;
};

const PromptInputContext = React.createContext<PromptInputContextValue | null>(
  null,
);

function usePromptInput() {
  const ctx = React.useContext(PromptInputContext);
  if (!ctx) {
    throw new Error("PromptInput subcomponents must be inside PromptInput");
  }
  return ctx;
}

export function PromptInput({
  value,
  onValueChange,
  onSubmit,
  className,
  children,
}: {
  value: string;
  onValueChange: (value: string) => void;
  onSubmit?: () => void;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <PromptInputContext.Provider value={{ value, onValueChange, onSubmit }}>
      <div
        className={cn(
          "border-input bg-background rounded-3xl border p-2 shadow-xs",
          className,
        )}
      >
        {children}
      </div>
    </PromptInputContext.Provider>
  );
}

export function PromptInputTextarea({
  className,
  onKeyDown,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const { value, onValueChange, onSubmit } = usePromptInput();

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    onKeyDown?.(e);
    if (!e.defaultPrevented && e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      onSubmit?.();
    }
  };

  return (
    <textarea
      value={value}
      onChange={(e) => onValueChange(e.target.value)}
      onKeyDown={handleKeyDown}
      rows={1}
      className={cn(
        "text-primary min-h-[44px] w-full resize-none border-none bg-transparent shadow-none outline-none focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

export function PromptInputActions({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return <div className={cn("flex items-center gap-2", className)}>{children}</div>;
}
