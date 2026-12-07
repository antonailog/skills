// Source: https://shadcndashboard.dev/components/alert | License: MIT (shadcndashboard/shadcndashboard)
// Port notes: Added local shadcn v4 Alert/AlertTitle/AlertDescription primitives; scoped input DOM ids with useId and used preventScroll focus refs so error summary jumps stay inside the 560px layout mini app frame without scrolling the host page.

import { useId, useRef, useState, type FormEvent } from "react"
import { OctagonAlert, RotateCcw } from "lucide-react"

import { Button } from "@/ui/button"
import { Input } from "@/ui/input"
import { Label } from "@/ui/label"
import { Alert, AlertDescription, AlertTitle } from "./alert"

type Field = "name" | "email" | "company"

const labels: Record<Field, string> = {
  name: "Full name",
  email: "Work email",
  company: "Company",
}

const INITIAL_VALUES: Record<Field, string> = {
  name: "",
  email: "jane@",
  company: "",
}

const validate = (values: Record<Field, string>) => {
  const errors: Partial<Record<Field, string>> = {}
  if (!values.name.trim()) errors.name = "Enter your full name"
  if (!/^\S+@\S+\.\S+$/.test(values.email))
    errors.email = "Enter a valid email address"
  if (!values.company.trim()) errors.company = "Enter your company name"
  return errors
}

function ErrorSummaryForm() {
  const prefix = useId()
  const [values, setValues] = useState<Record<Field, string>>(INITIAL_VALUES)
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const [sent, setSent] = useState(false)
  const summaryRef = useRef<HTMLDivElement>(null)
  const inputRefs = useRef<Partial<Record<Field, HTMLInputElement | null>>>({})

  const activeErrors = (Object.entries(errors) as [Field, string][]).filter(
    ([, message]) => Boolean(message)
  )

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const next = validate(values)
    setErrors(next)
    setSent(Object.keys(next).length === 0)
    if (Object.keys(next).length) {
      requestAnimationFrame(() =>
        summaryRef.current?.focus({ preventScroll: true })
      )
    }
  }

  const update = (field: Field, value: string) => {
    const nextValues = { ...values, [field]: value }
    setValues(nextValues)
    if (errors[field]) {
      setErrors((current) => ({
        ...current,
        [field]: validate(nextValues)[field],
      }))
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex w-full flex-col gap-3.5"
    >
      {activeErrors.length > 0 && (
        <Alert
          ref={summaryRef}
          tabIndex={-1}
          variant="destructive"
          className="border-destructive/40 outline-none focus-visible:ring-2 focus-visible:ring-destructive/40"
        >
          <OctagonAlert />
          <AlertTitle>
            Fix {activeErrors.length}{" "}
            {activeErrors.length === 1 ? "error" : "errors"} to continue
          </AlertTitle>
          <AlertDescription>
            <ul className="mt-1 flex list-disc flex-col gap-0.5 pl-4">
              {activeErrors.map(([field, message]) => (
                <li key={field}>
                  <a
                    href={`#${prefix}-${field}`}
                    onClick={(event) => {
                      event.preventDefault()
                      inputRefs.current[field]?.focus({ preventScroll: true })
                    }}
                  >
                    {message}
                  </a>
                </li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}

      {sent && (
        <p
          role="status"
          className="rounded-lg border border-teal-400/40 bg-teal-400/10 px-3 py-2 text-sm text-foreground"
        >
          Thanks, we will be in touch.
        </p>
      )}

      {(Object.keys(labels) as Field[]).map((field) => {
        const fieldId = `${prefix}-${field}`
        return (
          <div key={field} className="flex flex-col gap-2">
            <Label htmlFor={fieldId}>{labels[field]}</Label>
            <Input
              ref={(el) => {
                inputRefs.current[field] = el
              }}
              id={fieldId}
              type={field === "email" ? "email" : "text"}
              value={values[field]}
              onChange={(event) => update(field, event.target.value)}
              aria-invalid={!!errors[field] || undefined}
              aria-describedby={errors[field] ? `${fieldId}-error` : undefined}
            />
            {errors[field] && (
              <p id={`${fieldId}-error`} className="text-xs text-destructive">
                {errors[field]}
              </p>
            )}
          </div>
        )
      })}

      <Button type="submit">Request demo</Button>
    </form>
  )
}

export default function ShadcnDashboardErrorSummaryDemo() {
  const [resetKey, setResetKey] = useState(0)

  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
      <div className="flex h-full flex-col">
        <header className="flex shrink-0 items-center justify-between border-b bg-background px-5 py-2.5">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="font-medium text-foreground">Request Demo</span>
            <span>·</span>
            <span>
              Submit to trigger WCAG error summary → click any error link to focus its input
            </span>
          </div>
          <button
            type="button"
            onClick={() => setResetKey((k) => k + 1)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <RotateCcw className="size-3" />
            Reset
          </button>
        </header>

        <div className="flex flex-1 justify-center overflow-y-auto bg-muted/20 px-6 py-5">
          <div className="my-auto w-full max-w-md rounded-xl border bg-card p-5 shadow-xs">
            <ErrorSummaryForm key={resetKey} />
          </div>
        </div>
      </div>
    </div>
  )
}
