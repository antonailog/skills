// 照原作 push-button.tsx，只把 cn 换成工程的 @/lib/utils（原作 cn 的 tailwind-merge 扩展只管 radius/shadow 主题名，这里用不到）
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import "./push-button.css";

export type PushButtonProps = ComponentProps<"button"> & {
  /** Ink for the main action, accent for the one moment that should stand out, neutral for the rest. */
  variant?: "default" | "accent" | "secondary";
  size?: "sm" | "md" | "lg";
};

/**
 * A chunky button with visible depth: the face sits on its own edge, lifts a pixel on hover and travels down onto
 * the edge when pressed, springing back when let go. For playful, game-like flows (onboarding, lessons, rewards);
 * use `Button` for ordinary product actions.
 */
export function PushButton({ variant = "default", size = "md", className, children, type = "button", ...props }: PushButtonProps) {
  return (
    <button data-slot="push-button" data-variant={variant} data-size={size} type={type} className={cn("group", className)} {...props}>
      <span data-slot="pb-edge" aria-hidden="true" />
      <span data-slot="pb-face">{children}</span>
    </button>
  );
}
