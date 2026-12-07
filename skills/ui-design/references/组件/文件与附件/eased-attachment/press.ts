const base =
  "[transition:color_150ms_var(--eased-ease-standard),background-color_150ms_var(--eased-ease-standard),border-color_150ms_var(--eased-ease-standard),opacity_150ms_var(--eased-ease-standard),scale_var(--eased-duration-spring-snappy)_var(--eased-spring-snappy),box-shadow_var(--eased-duration-focus)_var(--eased-ease-standard)] active:duration-(--eased-duration-instant) eased-attachment-focus-ring";

export const press = `${base} active:scale-(--eased-press-scale)`;
export const pressIcon = `${base} active:scale-(--eased-press-scale-icon)`;
export const pressWide = `${base} active:scale-(--eased-press-scale-wide)`;
