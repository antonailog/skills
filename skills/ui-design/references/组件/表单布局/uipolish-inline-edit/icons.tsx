import { useId, type ComponentProps } from "react"
import styles from "./icons.module.css"

type Stroke = {
  d: string
  cut?: boolean
  block?: boolean
  pip?: boolean
  solid?: boolean
}

const RING = "M14.25 8a6.25 6.25 0 1 1-12.5 0a6.25 6.25 0 1 1 12.5 0"

const ICONS = {
  alert: {
    ring: { d: RING },
    stem: { d: "M8 4.75 L8 8.5" },
    dot: { d: "M8 11.25 L8 11.26" },
  },
  "check-circle": {
    ring: { d: RING },
    tick: { d: "M5.5 8.25 L7.25 10 L10.5 6.25" },
  },
  pencil: {
    body: { d: "M10.25 3.25a1.5 1.5 0 0 1 2.12 0l.38.38a1.5 1.5 0 0 1 0 2.12L6.5 12 3 13l1-3.5Z" },
    edge: { d: "M9.25 4.25 L11.75 6.75" },
  },
  retry: {
    arc: { d: "M13.5 8a5.5 5.5 0 1 1-5.5-5.5c1.54 0 3.01.61 4.12 1.67L13.5 5.5" },
    head: { d: "M13.5 2.44 L13.5 5.5 L10.44 5.5" },
  },
  settings: {
    rails: { d: "M2.75 4.5h4.5M10.25 4.5h3M2.75 11.5h1.5M7.25 11.5h6" },
    knobs: { d: "M8.75 3v3M5.75 10v3" },
  },
  file: {
    sheet: { d: "M4.25 3.75A1.5 1.5 0 0 1 5.75 2.25h3.5l3.5 3.5v6.5a1.5 1.5 0 0 1-1.5 1.5h-5.5a1.5 1.5 0 0 1-1.5-1.5Z" },
    fold: { d: "M9.25 2.5v3.25h3.25" },
  },
} satisfies Record<string, Record<string, Stroke>>

export type IconName = keyof typeof ICONS

export type IconProps = Omit<ComponentProps<"svg">, "children"> & {
  name: IconName
}

export function Icon({ name, className, ...props }: IconProps) {
  const maskId = `uipolish-icon-cut-${useId()}`
  const strokes = ICONS[name] as Record<string, Stroke>
  const entries = Object.entries(strokes)
  const cuts = entries.filter(([, s]) => s.cut)

  return (
    <svg
      viewBox="0 0 16 16"
      width="16"
      height="16"
      aria-hidden="true"
      data-icon={name}
      className={className ? `${styles.icon} ${className}` : styles.icon}
      {...props}
    >
      {cuts.length > 0 && (
        <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16">
          <rect width="16" height="16" fill="white" stroke="none" />
          {cuts.map(([key, s]) => (
            <path key={key} d={s.d} pathLength={1} className={`${styles.stroke} ${styles.cut}`} />
          ))}
        </mask>
      )}
      <g mask={cuts.length > 0 ? `url(#${maskId})` : undefined}>
        {entries.map(([key, s]) =>
          s.cut ? null : (
            <path
              key={key}
              d={s.d}
              className={[
                styles.strand,
                s.solid && styles.solid,
                s.block && styles.block,
                s.pip && styles.pip,
              ]
                .filter(Boolean)
                .join(" ")}
            />
          )
        )}
      </g>
      {cuts.map(([key, s]) => (
        <path key={key} d={s.d} pathLength={1} className={styles.stroke} />
      ))}
    </svg>
  )
}
