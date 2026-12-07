// 来源：https://thedirectors.agency/ui/docs/form/ ｜ 许可证：MIT（luv-jeri/0nlyType）
// 移植改动：全部 CSS 变量、类名与关键帧加 onlytype-editorial-form / otef- 前缀并限定在容器内，
// 避免污染全局 body/root；外层包入 560px 迷你应用框并支持在 Grid（悬挂批注）、Letter（附言 P.S.）
// 与 Postmark（邮戳回执）三种原作变体之间切换，补充配色方案切换（Cotton / Blueprint / Silence）。

import * as React from "react"
import { VariantTabs } from "@/lib/variant-tabs"
import { Field, Input, Textarea } from "./field"
import { Form, FormSubmit, StatementButton } from "./form"
import "./onlytype.css"

type FormVariant = "grid" | "letter" | "postmark"
type Scheme = "cotton" | "blueprint" | "silence"

const FORM_VARIANTS = [
  { key: "grid", label: "Grid · 悬挂批注" },
  { key: "letter", label: "Letter · 附言 P.S." },
  { key: "postmark", label: "Postmark · 邮戳回执" },
] as const

const SCHEMES: { key: Scheme; label: string }[] = [
  { key: "cotton", label: "Cotton" },
  { key: "blueprint", label: "Blueprint" },
  { key: "silence", label: "Silence" },
]

function wait(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms))
}

export default function OnlyTypeEditorialFormDemo() {
  const [variant, setVariant] = React.useState<FormVariant>("grid")
  const [scheme, setScheme] = React.useState<Scheme>("cotton")
  const [resetKey, setResetKey] = React.useState(0)
  const [lastSubmission, setLastSubmission] = React.useState<{
    variant: FormVariant
    summary: string
  } | null>(null)

  async function handleSubmit(data: FormData) {
    await wait(750)
    const name = String(data.get("name") || "").trim()
    const email = String(data.get("email") || "").trim()
    setLastSubmission({
      variant,
      summary: `${name || "Anonymous"} · ${email || "recorded"}`,
    })
  }

  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
      <div
        className="otef-root flex h-full flex-col"
        data-scheme={scheme === "cotton" ? undefined : scheme}
      >
        {/* Top Editorial Studio Bar */}
        <header
          className="flex shrink-0 flex-wrap items-center justify-between gap-3 px-6 py-3"
          style={{ borderBottom: "1px solid var(--otef-rule)" }}
        >
          <div className="flex items-center gap-3">
            <span
              className="text-xs font-semibold tracking-wider uppercase"
              style={{ color: "var(--otef-ink)" }}
            >
              0nlyType
            </span>
            <span className="text-xs" style={{ color: "var(--otef-pencil)" }}>
              Movement VI · Form &amp; Field
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <VariantTabs
              items={FORM_VARIANTS}
              value={variant}
              onChange={(next) => {
                setVariant(next)
                setLastSubmission(null)
              }}
              ariaLabel="表单排印变体"
            />
            <div
              className="hidden items-center gap-1 rounded-md px-1.5 py-1 text-xs md:flex"
              style={{ border: "1px solid var(--otef-rule)" }}
            >
              {SCHEMES.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setScheme(item.key)}
                  className="cursor-pointer rounded px-2 py-0.5 text-[11px] transition-colors"
                  style={{
                    background:
                      scheme === item.key ? "var(--otef-ink)" : "transparent",
                    color:
                      scheme === item.key
                        ? "var(--otef-paper)"
                        : "var(--otef-pencil)",
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </header>

        {/* Scrollable Editorial Canvas */}
        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-7 md:px-12">
          <div className="mx-auto grid max-w-4xl gap-8 md:grid-cols-[220px_minmax(0,1fr)]">
            {/* Left Editorial Index Column */}
            <aside className="flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <div className="otef-meta">
                  <span>01</span>
                  <hr />
                  <span>
                    {variant === "grid"
                      ? "Callout"
                      : variant === "letter"
                        ? "Postscript"
                        : "Postmark"}
                  </span>
                </div>
                <h2
                  className="text-2xl leading-tight font-normal tracking-tight"
                  style={{ color: "var(--otef-ink)" }}
                >
                  {variant === "grid" && "Commission inquiry"}
                  {variant === "letter" && "A note to the studio"}
                  {variant === "postmark" && "Dispatch brief"}
                </h2>
                <p
                  className="text-xs leading-relaxed"
                  style={{ color: "var(--otef-pencil)" }}
                >
                  {variant === "grid" &&
                    "直接点 Send 触发校验：每个无效基线下方都会挂出红色胶囊批注，并自动聚焦首个错误字段；修正后实时消退。"}
                  {variant === "letter" &&
                    "输入项嵌入连贯正文之中；提交失败时所有报错汇总为文末红色 P.S.，点击任意句子直跳对应空白处。"}
                  {variant === "postmark" &&
                    "带签名栏（+ 聚焦旋为 ×）与压印标题；合法提交后右下角盖下倾斜双环邮戳，改动任意字符邮戳即抬起。"}
                </p>
              </div>

              <div className="space-y-2 text-xs">
                <div className="otef-meta">
                  <span>Status</span>
                  <hr />
                  <span style={{ color: "var(--otef-ink)" }}>
                    {lastSubmission ? "Dispatched" : "Draft"}
                  </span>
                </div>
                {lastSubmission ? (
                  <p style={{ color: "var(--otef-accent)" }}>
                    Recorded: {lastSubmission.summary}
                  </p>
                ) : (
                  <p style={{ color: "var(--otef-pencil)" }}>
                    Browser bubbles off · custom callouts active
                  </p>
                )}
              </div>
            </aside>

            {/* Right Active Form Surface */}
            <main className="min-w-0 pb-10">
              {variant === "grid" && (
                <Form
                  key={`grid-${resetKey}`}
                  variant="grid"
                  onSubmit={handleSubmit}
                >
                  <Field
                    id="otef-grid-name"
                    label="Your name"
                    count
                    maxLength={40}
                  >
                    <Input
                      name="name"
                      required
                      placeholder="Clara Schumann"
                      data-error="Tell us who is writing."
                    />
                  </Field>

                  <Field
                    id="otef-grid-email"
                    label="Reply address"
                    hint="Used only to answer this inquiry."
                  >
                    <Input
                      name="email"
                      type="email"
                      required
                      placeholder="clara@atelier.press"
                      data-error="Leave a valid email address so we can reply."
                    />
                  </Field>

                  <Field
                    id="otef-grid-note"
                    label="What are we making?"
                    count
                    maxLength={240}
                  >
                    <Textarea
                      name="note"
                      required
                      minLength={12}
                      placeholder="A monograph, an identity, an exhibition catalogue…"
                      data-error="Write at least a short sentence (12+ characters)."
                    />
                  </Field>

                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    <FormSubmit busy="Sending…" sent="Sent">
                      Send inquiry
                    </FormSubmit>
                    <StatementButton
                      type="button"
                      variant="quiet"
                      onClick={() => {
                        setResetKey((k) => k + 1)
                        setLastSubmission(null)
                      }}
                    >
                      Clear draft
                    </StatementButton>
                  </div>
                </Form>
              )}

              {variant === "letter" && (
                <Form
                  key={`letter-${resetKey}`}
                  variant="letter"
                  onSubmit={handleSubmit}
                >
                  <div>
                    Dear Directors, my name is{" "}
                    <Field id="otef-letter-name" label="Your name">
                      <Input
                        name="name"
                        required
                        placeholder="Wolfgang"
                        data-error="Sign your name in the first line."
                      />
                    </Field>{" "}
                    and you can write back at{" "}
                    <Field id="otef-letter-email" label="Email address">
                      <Input
                        name="email"
                        type="email"
                        required
                        placeholder="studio@basel.ch"
                        data-error="Add a return email address."
                      />
                    </Field>
                    . I am writing about{" "}
                    <Field id="otef-letter-subject" label="Subject">
                      <Input
                        name="subject"
                        required
                        placeholder="the autumn monograph"
                        data-error="Name the subject of your letter."
                      />
                    </Field>
                    :
                  </div>

                  <Field id="otef-letter-body" label="Letter body">
                    <Textarea
                      name="note"
                      required
                      minLength={10}
                      placeholder="Tell us the schedule, the print run, and what matters most…"
                      data-error="Include a brief body of at least 10 characters."
                    />
                  </Field>

                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    <FormSubmit busy="Posting…" sent="Posted">
                      Post letter
                    </FormSubmit>
                    <StatementButton
                      type="button"
                      variant="quiet"
                      onClick={() => {
                        setResetKey((k) => k + 1)
                        setLastSubmission(null)
                      }}
                    >
                      Fresh sheet
                    </StatementButton>
                  </div>
                </Form>
              )}

              {variant === "postmark" && (
                <Form
                  key={`postmark-${resetKey}`}
                  variant="postmark"
                  onSubmit={handleSubmit}
                  className="pb-6"
                >
                  <Field
                    id="otef-pm-title"
                    label="EDITION"
                    variant="overprint"
                    count
                    maxLength={32}
                  >
                    <Input
                      name="name"
                      required
                      defaultValue="Issue No. 14 — Zurich"
                      placeholder="Issue title"
                      data-error="Name the edition before stamping."
                    />
                  </Field>

                  <Field
                    id="otef-pm-email"
                    label="Recipient address"
                    hint="The double-ring postmark stamps upon dispatch and lifts on any edit."
                  >
                    <Input
                      name="email"
                      type="email"
                      required
                      defaultValue="editors@thedirectors.agency"
                      placeholder="editors@press.org"
                      data-error="Provide a valid recipient email."
                    />
                  </Field>

                  <Field
                    id="otef-pm-sign"
                    label="Signed by (press focus to ink the cross)"
                    variant="signature"
                  >
                    <Input
                      name="signature"
                      required
                      defaultValue="L. Jeri"
                      placeholder="Sign here"
                      data-error="Signature is required to stamp this dispatch."
                    />
                  </Field>

                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    <FormSubmit busy="Stamping…" sent="Stamped">
                      Dispatch &amp; stamp
                    </FormSubmit>
                    <StatementButton
                      type="button"
                      variant="quiet"
                      onClick={() => {
                        setResetKey((k) => k + 1)
                        setLastSubmission(null)
                      }}
                    >
                      Reset sheet
                    </StatementButton>
                  </div>
                </Form>
              )}
            </main>
          </div>
        </div>
      </div>
    </div>
  )
}
