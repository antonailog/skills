import type * as React from "react";

export function assignMotionRef<T>(
  ref: React.Ref<T> | undefined,
  value: T | null,
): () => void {
  if (typeof ref === "function") {
    const cleanup = ref(value);
    return () => {
      if (typeof cleanup === "function") cleanup();
      else ref(null);
    };
  }
  if (ref) ref.current = value;
  return () => {
    if (ref) ref.current = null;
  };
}
