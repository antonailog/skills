import * as React from "react"
import { cn } from "@/lib/utils"

function setRef<T>(ref: React.Ref<T> | undefined, node: T | null) {
  if (typeof ref === "function") return ref(node)
  if (ref) ref.current = node
}

function useComposedRefs<T>(
  own: React.Ref<T> | undefined,
  forwarded: React.Ref<T> | undefined
) {
  return React.useMemo<React.RefCallback<T>>(
    () => (node) => {
      const refs = [own, forwarded]
      const cleanups = refs.map((ref) => setRef(ref, node))
      return () => {
        refs.forEach((ref, i) => {
          const cleanup = cleanups[i]
          if (typeof cleanup === "function") cleanup()
          else setRef(ref, null)
        })
      }
    },
    [own, forwarded]
  )
}

function useFormPresentation(
  root: React.RefObject<HTMLElement | null>,
  sync: () => void
) {
  React.useLayoutEffect(sync)
  React.useEffect(() => {
    const el = root.current
    if (!el) return
    let resetTimer = 0
    const watch = new MutationObserver(sync)
    watch.observe(el, {
      childList: true,
      characterData: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["value", "checked", "type"],
    })
    const reset = (event: Event) => {
      if (
        ![
          ...el.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
            "input, textarea"
          ),
        ].some((control) => control.form === event.target)
      ) {
        return
      }
      window.clearTimeout(resetTimer)
      resetTimer = window.setTimeout(sync, 0)
    }
    el.ownerDocument.addEventListener("reset", reset, true)
    return () => {
      window.clearTimeout(resetTimer)
      watch.disconnect()
      el.ownerDocument.removeEventListener("reset", reset, true)
    }
  }, [root, sync])
}

/** Errors a Form found, keyed by the id of the control they belong to. */
const FieldErrors = React.createContext<Record<string, string>>({})
const FieldErrorsProvider = FieldErrors.Provider

type FieldContext = {
  id: string
  hintId?: string
  errorId?: string
  invalid: boolean
  maxLength?: number
  sync: () => void
}
const FieldCtx = React.createContext<FieldContext | null>(null)

function useFieldControl() {
  const ctx = React.useContext(FieldCtx)
  React.useLayoutEffect(() => {
    ctx?.sync()
  })
  return {
    id: ctx?.id,
    maxLength: ctx?.maxLength,
    "aria-invalid": ctx?.invalid ? (true as const) : undefined,
    "aria-describedby":
      [ctx?.hintId, ctx?.errorId].filter(Boolean).join(" ") || undefined,
  }
}

type FieldProps = Omit<React.ComponentProps<"div">, "id"> & {
  label?: React.ReactNode
  hint?: React.ReactNode
  error?: React.ReactNode
  count?: boolean
  maxLength?: number
  id?: string
  variant?: "line" | "overprint" | "signature"
}

function Field({
  label,
  hint,
  error,
  count,
  maxLength,
  id,
  variant = "line",
  className,
  children,
  onInput,
  ref: forwardedRef,
  ...props
}: FieldProps) {
  const made = React.useId()
  const controlId = id ?? made
  const formErrors = React.useContext(FieldErrors)
  const message = error ?? formErrors[controlId]
  const root = React.useRef<HTMLDivElement>(null)
  const composedRef = useComposedRefs(root, forwardedRef)
  const [typed, setTyped] = React.useState(0)
  const sync = React.useCallback(() => {
    const el = root.current?.querySelector<
      HTMLInputElement | HTMLTextAreaElement
    >('input:not([type="hidden"]), textarea')
    setTyped(el?.value.length ?? 0)
  }, [])
  useFormPresentation(root, sync)

  const ctx: FieldContext = {
    id: controlId,
    hintId: hint ? `${controlId}-hint` : undefined,
    errorId: message ? `${controlId}-error` : undefined,
    invalid: Boolean(message),
    maxLength,
    sync,
  }

  return (
    <FieldCtx.Provider value={ctx}>
      <div
        ref={composedRef}
        data-slot="field"
        data-variant={variant}
        data-filled={typed > 0 ? "" : undefined}
        className={cn("otef-field", className)}
        onInput={(e) => {
          onInput?.(e)
          if (
            e.target instanceof HTMLInputElement ||
            e.target instanceof HTMLTextAreaElement
          ) {
            setTyped(e.target.value.length)
          }
        }}
        {...props}
      >
        {label ? (
          <label
            data-slot="field-label"
            className="otef-label"
            htmlFor={controlId}
          >
            {label}
          </label>
        ) : null}
        {count ? (
          <span
            data-slot="field-count"
            className="otef-field-count"
            aria-hidden="true"
          >
            {typed}
            {maxLength ? ` / ${maxLength}` : null}
          </span>
        ) : null}
        {variant === "signature" ? (
          <span className="otef-field-mark" aria-hidden="true" />
        ) : null}
        {children}
        {hint ? (
          <p data-slot="field-hint" id={ctx.hintId} className="otef-field-hint">
            {hint}
          </p>
        ) : null}
        {message ? <FieldError id={ctx.errorId}>{message}</FieldError> : null}
      </div>
    </FieldCtx.Provider>
  )
}

function FieldError({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="field-error"
      className={cn("otef-field-error", className)}
      {...props}
    />
  )
}

type Control<T extends HTMLElement> = React.ComponentProps<
  T extends HTMLTextAreaElement ? "textarea" : "input"
>

function useLineOrigin<T extends HTMLInputElement | HTMLTextAreaElement>(
  line: (el: T) => HTMLElement,
  { onPointerDown, onFocus }: Control<T>
) {
  const touched = React.useRef(false)
  return {
    onPointerDown(e: React.PointerEvent<T>) {
      onPointerDown?.(e as never)
      const r = e.currentTarget.getBoundingClientRect()
      line(e.currentTarget).style.setProperty(
        "--o",
        `${Math.round(((e.clientX - r.left) / r.width) * 100)}%`
      )
      touched.current = true
    },
    onFocus(e: React.FocusEvent<T>) {
      onFocus?.(e as never)
      if (!touched.current) {
        line(e.currentTarget).style.setProperty(
          "--o",
          getComputedStyle(e.currentTarget).direction === "rtl" ? "100%" : "0%"
        )
      }
      touched.current = false
    },
  }
}

function Input({ className, ...props }: React.ComponentProps<"input">) {
  const field = useFieldControl()
  const origin = useLineOrigin<HTMLInputElement>((el) => el, props)
  return (
    <input
      data-slot="input"
      className={cn("otef-input", className)}
      {...props}
      id={props.id ?? field.id}
      maxLength={props.maxLength ?? field.maxLength}
      aria-invalid={props["aria-invalid"] ?? field["aria-invalid"]}
      aria-describedby={props["aria-describedby"] ?? field["aria-describedby"]}
      {...origin}
    />
  )
}

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  const field = useFieldControl()
  const origin = useLineOrigin<HTMLTextAreaElement>((el) => el, props)
  return (
    <textarea
      data-slot="textarea"
      className={cn("otef-input", className)}
      {...props}
      id={props.id ?? field.id}
      maxLength={props.maxLength ?? field.maxLength}
      aria-invalid={props["aria-invalid"] ?? field["aria-invalid"]}
      aria-describedby={props["aria-describedby"] ?? field["aria-describedby"]}
      {...origin}
    />
  )
}

export {
  Field,
  FieldError,
  FieldErrorsProvider,
  Input,
  Textarea,
  useFieldControl,
  useLineOrigin,
  type FieldProps,
}
