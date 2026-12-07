import {
  useState,
  createContext,
  useContext,
  type ComponentProps,
  type ReactNode,
  type ChangeEvent,
  useDeferredValue,
  useMemo,
} from "react";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import { ZxcvbnFactory, type Score } from "@zxcvbn-ts/core";

import { cn } from "@/lib/utils";
import { Input } from "@/ui/input";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/ui/tooltip";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/ui/input-group";
import {
  commonDictionary,
  englishTranslations,
  qwertyAdjacencyGraph,
} from "./zxcvbn-data";

const zxcvbnInstance = new ZxcvbnFactory({
  translations: englishTranslations,
  graphs: qwertyAdjacencyGraph,
  maxLength: 50,
  dictionary: commonDictionary,
});

const PasswordInputContext = createContext<{ password: string } | null>(null);

export function PasswordInput({
  children,
  onChange,
  value,
  defaultValue,
  ...props
}: Omit<ComponentProps<typeof Input>, "type"> & {
  children?: ReactNode;
}) {
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState(defaultValue ?? "");

  const Icon = showPassword ? EyeOffIcon : EyeIcon;
  const currentValue = value ?? password;

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value);
    onChange?.(e);
  };

  return (
    <PasswordInputContext value={{ password: currentValue.toString() }}>
      <div className="space-y-3">
        <InputGroup>
          <InputGroupInput
            {...props}
            value={value}
            defaultValue={defaultValue}
            type={showPassword ? "text" : "password"}
            onChange={handleChange}
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              size="icon-xs"
              onClick={() => setShowPassword((p) => !p)}
            >
              <Icon className="size-4.5" />
              <span className="sr-only">
                {showPassword ? "Hide password" : "Show password"}
              </span>
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
        {children}
      </div>
    </PasswordInputContext>
  );
}

export function PasswordInputStrengthChecker() {
  const { password } = usePasswordInput();
  const deferredPassword = useDeferredValue(password);

  const strengthResult = useMemo(() => {
    if (deferredPassword.length === 0) {
      return {
        score: 0 as Score,
        feedback: {
          warning: undefined as string | null | undefined,
          suggestions: [] as string[],
        },
      };
    }

    return zxcvbnInstance.check(deferredPassword);
  }, [deferredPassword]);

  function getLabel() {
    if (deferredPassword.length === 0) return "Password strength";

    const score = strengthResult.score;
    switch (score) {
      case 0:
      case 1:
        return "Very weak";
      case 2:
        return "Weak";
      case 3:
        return "Strong";
      case 4:
        return "Very strong";
      default:
        throw new Error(`Invalid score: ${score satisfies never}`);
    }
  }

  const label = getLabel();
  const warningText =
    strengthResult.feedback.warning ||
    (strengthResult.score <= 2 && strengthResult.feedback.suggestions.length > 0
      ? strengthResult.feedback.suggestions[0]
      : null);

  return (
    <div className="space-y-0.5">
      <div
        role="progressbar"
        aria-label="Password Strength"
        aria-valuenow={strengthResult.score}
        aria-valuemin={0}
        aria-valuemax={4}
        aria-valuetext={label}
        className="flex gap-1"
      >
        {Array.from({ length: 4 }).map((_, i) => {
          const color =
            strengthResult.score >= 3 ? "bg-primary" : "bg-destructive";

          return (
            <div
              key={i}
              className={cn(
                "h-1 flex-1 rounded-full transition-colors duration-200",
                strengthResult.score > i ? color : "bg-secondary",
              )}
            />
          );
        })}
      </div>
      <div className="flex justify-end text-sm text-muted-foreground">
        {warningText == null ? (
          label
        ) : (
          <Tooltip>
            <TooltipTrigger className="cursor-help underline underline-offset-1">
              {label}
            </TooltipTrigger>
            <TooltipContent
              side="bottom"
              sideOffset={4}
              className="max-w-xs text-sm"
            >
              {warningText}
            </TooltipContent>
          </Tooltip>
        )}
      </div>
    </div>
  );
}

const usePasswordInput = () => {
  const context = useContext(PasswordInputContext);
  if (context == null) {
    throw new Error(
      "usePasswordInput must be used within a PasswordInputContext",
    );
  }
  return context;
};
