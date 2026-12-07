// 来源：https://uselayouts.com/docs/components/multi-step-form ｜ 许可证：MIT（iurvish/uselayouts）
// 移植改动：外层包入 560px 迷你应用框；将 Base UI PopoverTrigger/Select 语法适配为 Radix 原语，
// Popover 改为非模态并 portal 到框内；用 date-fns 本地实现 Calendar；
// 将提交时的 sonner toast 改为框内右下角 JSON 预览浮层；保留 react-use-measure 平滑高度变形与方向滑入过渡。

import { useMemo, useRef, useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { format } from "date-fns"
import { CalendarIcon, Check, ChevronLeft, ChevronRight, X } from "lucide-react"
import { AnimatePresence, MotionConfig, motion } from "motion/react"
import { FormProvider as Form, useForm } from "react-hook-form"
import useMeasure from "react-use-measure"
import { z } from "zod"

import { cn } from "@/lib/utils"
import { Badge } from "@/ui/badge"
import { Button } from "@/ui/button"
import { Input } from "@/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select"
import { Textarea } from "@/ui/textarea"
import { Calendar } from "./calendar"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./card"
import { Field, FieldError, FieldLabel } from "./field"
import { Popover, PopoverContent, PopoverTrigger } from "./popover"

const TEAM_SIZE_OPTIONS = [
  { label: "1-5 Members", value: "1-5" },
  { label: "5-10 Members", value: "5-10" },
  { label: "10+ Members", value: "10+" },
]

const PRIORITY_OPTIONS = [
  { label: "Low", value: "Low" },
  { label: "Medium", value: "Medium" },
  { label: "High", value: "High" },
  { label: "Critical", value: "Critical" },
]

const formSchema = z.object({
  "project-name": z.string().optional(),
  "due-date": z.date().optional(),
  description: z.string().optional(),
  "team-size": z.string().nullable().optional(),
  priority: z.string().nullable().optional(),
  tag: z.array(z.string()).optional(),
  mood: z.string().optional(),
  comment: z.string().optional(),
})

type FormValues = z.infer<typeof formSchema>

const stepTitles = [
  {
    title: "Create New Project",
    description: "Start by providing the essential details for your workspace.",
  },
  {
    title: "Configuration",
    description: "Define team access and project priority settings.",
  },
  {
    title: "Project Kickoff Mood",
    description: "How confident do you feel about this new project?",
  },
]

export default function UseLayoutsMultiStepFormDemo() {
  const frameRef = useRef<HTMLDivElement>(null)
  const [currentStep, setCurrentStep] = useState(0)
  const [direction, setDirection] = useState<number>(1)
  const [calendarOpen, setCalendarOpen] = useState(false)
  const [submittedPayload, setSubmittedPayload] = useState<FormValues | null>(null)
  const [ref, bounds] = useMeasure()

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      "project-name": "",
      "due-date": undefined,
      description: "",
      "team-size": null,
      priority: null,
      tag: [],
      mood: "",
      comment: "",
    },
  })

  function onSubmit(values: FormValues) {
    setSubmittedPayload(values)
  }

  const nextStep = () => {
    if (currentStep === 2) {
      form.handleSubmit(onSubmit)()
      return
    }
    if (currentStep < 2) {
      setDirection(1)
      setCurrentStep((prev) => prev + 1)
    }
  }

  const prevStep = () => {
    if (currentStep > 0) {
      setDirection(-1)
      setCurrentStep((prev) => prev - 1)
    }
  }

  const watchedValues = form.watch()

  const content = useMemo(() => {
    switch (currentStep) {
      case 0:
        return (
          <div className="space-y-5 py-4">
            <Field>
              <FieldLabel htmlFor="ul-project-name">Project Name</FieldLabel>
              <Input
                id="ul-project-name"
                placeholder="e.g Website Design"
                {...form.register("project-name")}
              />
              <FieldError>{form.formState.errors["project-name"]?.message}</FieldError>
            </Field>

            <Field>
              <FieldLabel htmlFor="ul-due-date">Due Date</FieldLabel>
              <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                <PopoverTrigger asChild>
                  <Button
                    id="ul-due-date"
                    type="button"
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !watchedValues["due-date"] && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {watchedValues["due-date"] ? (
                      format(watchedValues["due-date"] as Date, "PPP")
                    ) : (
                      <span>Pick a date</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent
                  className="w-auto p-0"
                  align="start"
                  container={frameRef.current}
                >
                  <Calendar
                    selected={watchedValues["due-date"]}
                    onSelect={(date) => {
                      form.setValue("due-date", date)
                      setCalendarOpen(false)
                    }}
                  />
                </PopoverContent>
              </Popover>
              <FieldError>{form.formState.errors["due-date"]?.message}</FieldError>
            </Field>

            <Field>
              <FieldLabel htmlFor="ul-description">Description</FieldLabel>
              <Textarea
                id="ul-description"
                placeholder="Describe the project goals and scope..."
                className="min-h-[96px]"
                {...form.register("description")}
              />
              <FieldError>{form.formState.errors.description?.message}</FieldError>
            </Field>
          </div>
        )
      case 1:
        return (
          <div className="space-y-6 py-4">
            <div className="grid grid-cols-2 gap-4">
              <Field>
                <FieldLabel htmlFor="ul-team-size">Team Size</FieldLabel>
                <Select
                  value={watchedValues["team-size"] ?? undefined}
                  onValueChange={(val) => form.setValue("team-size", val)}
                >
                  <SelectTrigger id="ul-team-size" className="w-full">
                    <SelectValue placeholder="Select team size" />
                  </SelectTrigger>
                  <SelectContent>
                    {TEAM_SIZE_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldError>{form.formState.errors["team-size"]?.message}</FieldError>
              </Field>

              <Field>
                <FieldLabel htmlFor="ul-priority">Priority</FieldLabel>
                <Select
                  value={watchedValues["priority"] ?? undefined}
                  onValueChange={(val) => form.setValue("priority", val)}
                >
                  <SelectTrigger id="ul-priority" className="w-full">
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    {PRIORITY_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldError>{form.formState.errors.priority?.message}</FieldError>
              </Field>
            </div>

            <Field>
              <FieldLabel htmlFor="ul-tag">Tags</FieldLabel>
              <div className="space-y-2">
                {(watchedValues["tag"]?.length ?? 0) > 0 && (
                  <div className="mb-2 flex flex-wrap gap-2">
                    {watchedValues["tag"]?.map((t, i) => (
                      <Badge key={i} variant="secondary" className="gap-1">
                        {t}
                        <button
                          type="button"
                          onClick={() => {
                            const tags = form.getValues("tag") || []
                            form.setValue(
                              "tag",
                              tags.filter((_, index) => index !== i)
                            )
                          }}
                          className="cursor-pointer hover:text-destructive"
                        >
                          ×
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
                <Input
                  id="ul-tag"
                  placeholder="Type a tag and press Enter (e.g. Design, Marketing)"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault()
                      const val = e.currentTarget.value.trim()
                      if (val) {
                        const tags = form.getValues("tag") || []
                        if (!tags.includes(val)) {
                          form.setValue("tag", [...tags, val])
                        }
                        e.currentTarget.value = ""
                      }
                    }
                  }}
                />
              </div>
              <FieldError>{form.formState.errors.tag?.message}</FieldError>
            </Field>
          </div>
        )
      case 2:
        return (
          <div className="space-y-4 py-4">
            <div className="relative overflow-hidden rounded-xl border bg-background">
              <div className="flex w-full divide-x border-b bg-muted/5">
                {[
                  { emoji: "😰", value: "anxious", label: "Anxious" },
                  { emoji: "😟", value: "worried", label: "Worried" },
                  { emoji: "😐", value: "neutral", label: "Neutral" },
                  { emoji: "🙂", value: "good", label: "Good" },
                  { emoji: "🤩", value: "excited", label: "Excited" },
                ].map((option) => (
                  <button
                    key={option.value}
                    className={cn(
                      "flex-1 cursor-pointer p-3 text-2xl transition-all hover:bg-muted focus:outline-none md:p-4 md:text-3xl",
                      watchedValues["mood"] === option.value
                        ? "bg-primary/10 grayscale-0"
                        : "grayscale hover:grayscale-0"
                    )}
                    type="button"
                    title={option.label}
                    onClick={() => form.setValue("mood", option.value)}
                  >
                    {option.emoji}
                  </button>
                ))}
              </div>
              <Textarea
                id="ul-comment"
                placeholder="Add a comment..."
                className="min-h-[130px] resize-none rounded-none border-0 bg-transparent p-4 placeholder:text-muted-foreground/60 focus-visible:ring-0"
                {...form.register("comment")}
              />
            </div>
            <p className="text-sm text-muted-foreground">
              Your feedback helps us understand the project kickoff vibe.
            </p>
          </div>
        )
      default:
        return null
    }
  }, [currentStep, form, watchedValues, calendarOpen])

  const variants = {
    initial: (dir: number) => ({ x: `${110 * dir}%`, opacity: 0 }),
    animate: { x: "0%", opacity: 1 },
    exit: (dir: number) => ({ x: `${-110 * dir}%`, opacity: 0 }),
  }

  return (
    <div
      ref={frameRef}
      className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background"
    >
      <div className="h-full overflow-y-auto bg-muted/15 px-4 py-6">
        <Form {...form}>
          <MotionConfig
            transition={{
              duration: 0.5,
              type: "spring",
              bounce: 0,
            }}
          >
            <div className="flex min-h-full w-full items-center justify-center">
              <Card className="w-full max-w-xl gap-0 overflow-hidden border bg-background py-0 shadow-none">
                <motion.div layout>
                  <CardHeader className="flex flex-row items-start justify-between space-y-0 px-6 py-4">
                    <div className="flex flex-col gap-1">
                      <CardTitle className="text-xl">{stepTitles[currentStep].title}</CardTitle>
                      <CardDescription>{stepTitles[currentStep].description}</CardDescription>
                    </div>
                    <div className="flex items-center gap-1.5 pt-1">
                      {stepTitles.map((_, index) => (
                        <div
                          key={index}
                          className={cn(
                            "h-2 rounded-full transition-all duration-300",
                            currentStep === index ? "w-8 bg-primary" : "w-2 bg-primary/20"
                          )}
                        />
                      ))}
                    </div>
                  </CardHeader>

                  <motion.div
                    animate={{ height: bounds.height > 0 ? bounds.height : "auto" }}
                    className="relative overflow-hidden"
                    transition={{ type: "spring", bounce: 0, duration: 0.5 }}
                  >
                    <div ref={ref}>
                      <CardContent className="relative px-6 py-2">
                        <AnimatePresence mode="popLayout" initial={false} custom={direction}>
                          <motion.div
                            key={currentStep}
                            variants={variants}
                            initial="initial"
                            animate="animate"
                            exit="exit"
                            className="w-full"
                            custom={direction}
                          >
                            {content}
                          </motion.div>
                        </AnimatePresence>
                      </CardContent>
                    </div>
                  </motion.div>

                  <CardFooter className="flex items-center justify-between border-t py-4 [.border-t]:pt-4">
                    <Button
                      variant="secondary"
                      type="button"
                      onClick={prevStep}
                      disabled={currentStep === 0}
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Back
                    </Button>
                    <Button type="button" onClick={nextStep}>
                      {currentStep === stepTitles.length - 1 ? (
                        <>
                          Finish <Check className="h-4 w-4" />
                        </>
                      ) : (
                        <>
                          Continue <ChevronRight className="h-4 w-4" />
                        </>
                      )}
                    </Button>
                  </CardFooter>
                </motion.div>
              </Card>
            </div>
          </MotionConfig>
        </Form>
      </div>

      {submittedPayload && (
        <div
          role="status"
          className="absolute right-4 bottom-4 z-30 w-80 rounded-xl border bg-popover p-4 text-popover-foreground shadow-lg"
        >
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="text-xs font-semibold">Project created payload</p>
            <button
              type="button"
              aria-label="Close"
              onClick={() => setSubmittedPayload(null)}
              className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          </div>
          <pre className="max-h-44 overflow-auto rounded-md bg-slate-950 p-3 text-xs text-white">
            <code>{JSON.stringify(submittedPayload, null, 2)}</code>
          </pre>
        </div>
      )}
    </div>
  )
}
