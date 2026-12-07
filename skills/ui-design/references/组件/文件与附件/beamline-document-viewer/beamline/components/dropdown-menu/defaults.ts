/** Pure allowed presentation defaults for DropdownMenu; no component or runtime imports. */
export interface DropdownMenuDefaults {
  /** Shared variant setting; omit to inherit the surrounding scope or the component default. */
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger" | "accent";
  /** Shared size setting; omit to inherit the surrounding scope or the component default. */
  size?: "sm" | "md" | "lg" | "touch";
  /** Shared align setting; omit to inherit the surrounding scope or the component default. */
  align?: "start" | "center" | "end";
}
