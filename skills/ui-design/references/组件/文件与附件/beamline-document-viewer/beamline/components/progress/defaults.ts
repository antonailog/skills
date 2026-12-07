/** Pure allowed presentation defaults for Progress; no component or runtime imports. */
export interface ProgressDefaults {
  /** Shared tone setting; omit to inherit the surrounding scope or the component default. */
  tone?: "danger" | "accent" | "success" | "warning";
  /** Shared size setting; omit to inherit the surrounding scope or the component default. */
  size?: "sm" | "md";
}
