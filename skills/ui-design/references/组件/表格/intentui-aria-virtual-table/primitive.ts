import { composeRenderProps } from "react-aria-components/composeRenderProps";
import { type ClassNameValue, twJoin, twMerge } from "tailwind-merge";
import { cn } from "@/lib/utils";

/** Intent UI's cx helper: merges static Tailwind classes with React Aria render-prop className. */
export function cx<T = unknown>(
  ...args: [...ClassNameValue[], string | ((v: T) => string) | undefined]
): string | ((v: T) => string) {
  let resolvedArgs = args;
  if (args.length === 1 && Array.isArray(args[0])) {
    resolvedArgs = args[0] as typeof args;
  }

  const className = resolvedArgs.pop() as
    | string
    | ((v: T) => string)
    | undefined;
  const tailwinds = resolvedArgs as ClassNameValue[];
  const fixed = twMerge(...tailwinds);

  return composeRenderProps(className, (cnValue) => twMerge(fixed, cnValue));
}

export { cn, twJoin };
