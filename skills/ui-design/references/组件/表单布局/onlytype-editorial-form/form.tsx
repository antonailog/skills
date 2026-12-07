import * as React from "react"
import { cn } from "@/lib/utils"
import { FieldErrorsProvider } from "./field"

type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement

const Busy = React.createContext(false)
const Sent = React.createContext(false)

/** Words for a control that fails: its data-error if it has one, else the browser's own message. */
const problem = (el: Control) => el.dataset.error || el.validationMessage

type StatementButtonProps = React.ComponentProps<"button"> & {
  variant?: "statement" | "quiet"
  busy?: boolean | string
  isSent?: boolean
}

function StatementButton({
  variant = "statement",
  busy = false,
  isSent = false,
  className,
  disabled,
  children,
  ...props
}: StatementButtonProps) {
  const isBusy = Boolean(busy)
  const label = typeof busy === "string" ? busy : children
  return (
    <button
      data-slot="button"
      data-variant={variant}
      data-busy={isBusy || undefined}
      data-sent={isSent && !isBusy ? "true" : undefined}
      aria-busy={isBusy || undefined}
      disabled={disabled || isBusy}
      className={cn("otef-btn", className)}
      {...props}
    >
      {isBusy ? <span className="otef-btn-dot" aria-hidden="true" /> : null}
      <span>{label}</span>
    </button>
  )
}

type FormProps = Omit<React.ComponentProps<"form">, "onSubmit"> & {
  onSubmit: (data: FormData) => Promise<void> | void
  variant?: "grid" | "letter" | "postmark"
}

function Form({
  onSubmit,
  onInput,
  variant = "grid",
  className,
  children,
  ...props
}: FormProps) {
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [busy, setBusy] = React.useState(false)
  const [sent, setSent] = React.useState<Date | null>(null)
  const running = React.useRef(false)

  return (
    <FieldErrorsProvider value={errors}>
      <Busy.Provider value={busy}>
        <Sent.Provider value={Boolean(sent)}>
          <form
            data-slot="form"
            data-variant={variant === "grid" ? undefined : variant}
            noValidate
            aria-busy={busy || undefined}
            className={cn("otef-form", className)}
            onInput={(e) => {
              onInput?.(e)
              setSent(null)
              const el = e.target as Control
              if (!el.id) return
              setErrors((prev) => {
                if (!(el.id in prev)) return prev
                const next = { ...prev }
                if (el.validity.valid) delete next[el.id]
                else next[el.id] = problem(el)
                return next
              })
            }}
            onReset={() => {
              setErrors({})
              setSent(null)
            }}
            onSubmit={async (e) => {
              e.preventDefault()
              const form = e.currentTarget
              if (running.current) return
              const bad = (Array.from(form.elements) as Control[]).filter(
                (el) => el.willValidate && el.validity && !el.validity.valid
              )
              setErrors(
                Object.fromEntries(
                  bad
                    .filter((el) => el.id)
                    .map((el) => [el.id, problem(el)])
                )
              )
              if (bad.length) return bad[0].focus()
              running.current = true
              setBusy(true)
              setSent(null)
              try {
                await onSubmit(new FormData(form))
                setSent(new Date())
              } finally {
                running.current = false
                setBusy(false)
              }
            }}
            {...props}
          >
            {children}
            {variant === "letter" ? <FormPostscript errors={errors} /> : null}
            {variant === "postmark" && sent ? (
              <FormPostmark date={sent} locale="en-US" />
            ) : null}
          </form>
        </Sent.Provider>
      </Busy.Provider>
    </FieldErrorsProvider>
  )
}

type FormSubmitProps = Omit<StatementButtonProps, "busy" | "isSent"> & {
  busy?: string
  sent?: string
}

function FormSubmit({
  busy,
  sent,
  variant = "statement",
  children,
  ...props
}: FormSubmitProps) {
  const sending = React.useContext(Busy)
  const done = React.useContext(Sent)
  return (
    <StatementButton
      type="submit"
      variant={variant}
      busy={sending ? (busy ?? true) : false}
      isSent={done}
      {...props}
    >
      {done && sent ? sent : children}
    </StatementButton>
  )
}

function FormPostscript({
  errors,
  className,
  ...props
}: React.ComponentProps<"div"> & { errors: Record<string, string> }) {
  const entries = Object.entries(errors)
  if (!entries.length) return null
  return (
    <div
      data-slot="form-postscript"
      className={cn("otef-form-ps", className)}
      {...props}
    >
      <span className="otef-form-ps-mark">P.S.</span>{" "}
      {entries.map(([id, message], i) => (
        <React.Fragment key={id}>
          {i ? " " : null}
          <a
            href={`#${id}`}
            className="otef-form-ps-fix"
            onClick={(e) => {
              e.preventDefault()
              document.getElementById(id)?.focus()
            }}
          >
            {message}
          </a>
        </React.Fragment>
      ))}
    </div>
  )
}

function FormPostmark({
  date,
  locale,
  timeZone,
  className,
  ...props
}: React.ComponentProps<"p"> & {
  date: Date
  locale?: string
  timeZone?: string
}) {
  const f = (o: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { ...o, timeZone }).format(date)
  return (
    <p
      data-slot="form-postmark"
      role="status"
      className={cn("otef-form-postmark", className)}
      {...props}
    >
      <span>Sent</span>{" "}
      <time dateTime={date.toISOString()}>
        <span className="otef-form-postmark-day">{f({ day: "numeric" })}</span>{" "}
        <span>{f({ month: "short", year: "numeric" })}</span>{" "}
        <span>{f({ hour: "numeric", minute: "2-digit" })}</span>
      </time>
    </p>
  )
}

export {
  Form,
  FormSubmit,
  FormPostscript,
  FormPostmark,
  StatementButton,
  type FormProps,
}
