// 来源：https://ui.shadcn.com/docs/forms/react-hook-form ｜ 许可证：MIT（shadcn-ui/ui）
// 移植改动：外层包入 560px 迷你应用框并支持内部滚动；将提交时的 sonner toast
// 改为框内右下角浮层卡片展示 JSON 结果，避免依赖全局 Toaster。

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { X, XIcon } from "lucide-react"
import { Controller, useFieldArray, useForm } from "react-hook-form"
import * as z from "zod"

import { Button } from "@/ui/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/ui/input-group"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./card"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLegend,
  FieldSet,
} from "./field"

const formSchema = z.object({
  emails: z
    .array(
      z.object({
        address: z.string().email("Enter a valid email address."),
      })
    )
    .min(1, "Add at least one email address.")
    .max(5, "You can add up to 5 email addresses."),
})

type FormValues = z.infer<typeof formSchema>

export default function ShadcnRhfFieldArrayDemo() {
  const [submittedData, setSubmittedData] = React.useState<FormValues | null>(
    null
  )

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      emails: [{ address: "" }, { address: "" }],
    },
  })

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "emails",
  })

  function onSubmit(data: FormValues) {
    setSubmittedData(data)
  }

  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
      <div className="flex h-full flex-col">
        <header className="flex h-12 shrink-0 items-center justify-between border-b bg-background/95 px-6">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="font-semibold text-foreground">Workspace</span>
            <span>/</span>
            <span>Account</span>
            <span>/</span>
            <span className="text-foreground">Contact emails</span>
          </div>
          <span className="text-xs text-muted-foreground">
            useFieldArray · {fields.length} / 5 rows
          </span>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto bg-muted/20 px-4 py-8">
          <div className="mx-auto flex justify-center">
            <Card className="w-full sm:max-w-md">
              <CardHeader className="border-b">
                <CardTitle>Contact Emails</CardTitle>
                <CardDescription>
                  Manage your contact email addresses.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form
                  id="shadcn-rhf-field-array-form"
                  onSubmit={form.handleSubmit(onSubmit)}
                >
                  <FieldSet className="gap-4">
                    <FieldLegend variant="label">Email Addresses</FieldLegend>
                    <FieldDescription>
                      Add up to 5 email addresses where we can contact you.
                    </FieldDescription>
                    <FieldGroup className="gap-4">
                      {fields.map((field, index) => (
                        <Controller
                          key={field.id}
                          name={`emails.${index}.address`}
                          control={form.control}
                          render={({ field: controllerField, fieldState }) => (
                            <Field
                              orientation="horizontal"
                              data-invalid={fieldState.invalid}
                            >
                              <FieldContent>
                                <InputGroup>
                                  <InputGroupInput
                                    {...controllerField}
                                    id={`shadcn-rhf-array-email-${index}`}
                                    aria-invalid={fieldState.invalid}
                                    placeholder="name@example.com"
                                    type="email"
                                    autoComplete="email"
                                  />
                                  {fields.length > 1 && (
                                    <InputGroupAddon align="inline-end">
                                      <InputGroupButton
                                        type="button"
                                        variant="ghost"
                                        size="icon-xs"
                                        onClick={() => remove(index)}
                                        aria-label={`Remove email ${index + 1}`}
                                      >
                                        <XIcon />
                                      </InputGroupButton>
                                    </InputGroupAddon>
                                  )}
                                </InputGroup>
                                {fieldState.invalid && (
                                  <FieldError errors={[fieldState.error]} />
                                )}
                              </FieldContent>
                            </Field>
                          )}
                        />
                      ))}
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => append({ address: "" })}
                        disabled={fields.length >= 5}
                      >
                        Add Email Address
                      </Button>
                    </FieldGroup>
                    {form.formState.errors.emails?.root && (
                      <FieldError
                        errors={[form.formState.errors.emails.root]}
                      />
                    )}
                  </FieldSet>
                </form>
              </CardContent>
              <CardFooter className="border-t">
                <Field orientation="horizontal">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      form.reset()
                      setSubmittedData(null)
                    }}
                  >
                    Reset
                  </Button>
                  <Button type="submit" form="shadcn-rhf-field-array-form">
                    Save
                  </Button>
                </Field>
              </CardFooter>
            </Card>
          </div>
        </div>
      </div>

      {submittedData && (
        <div
          role="status"
          className="absolute right-4 bottom-4 z-30 w-80 rounded-xl border bg-popover p-4 text-popover-foreground shadow-lg"
        >
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="text-xs font-semibold">
              You submitted the following values:
            </p>
            <button
              type="button"
              onClick={() => setSubmittedData(null)}
              aria-label="Close"
              className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          </div>
          <pre className="overflow-x-auto rounded-md bg-neutral-950 p-3 text-xs text-neutral-100">
            <code>{JSON.stringify(submittedData, null, 2)}</code>
          </pre>
        </div>
      )}
    </div>
  )
}
