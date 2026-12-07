// 来源：https://beamline.io/components/share-dialog（dprvda/beamline · 免费 MIT 样本），许可证 MIT
// 移植：将 Beamline Prism 主题 token 与 look 角色样式隔离至 .bsd-scope（移除 CSS Modules composes 以适配单文件打包，全部 keyframes 加 bsd- 前缀）；
// 默认视图在卡片内直接呈现 ShareDialog 面板而不挂 Radix Dialog 避免抢占 Esc 与焦点，另提供「触发弹窗演示」与「只读权限」变体，所有弹层 portal 进 .bsd-scope 容器内。
import { useCallback, useRef, useState } from "react"
import { FileText, Share2, X } from "lucide-react"

import { VariantTabs } from "@/lib/variant-tabs"
import { BsdButton } from "./primitives"
import {
  SharePanel,
  type ShareInvite,
  type ShareLinkAccess,
  type ShareMember,
  type SharePerson,
} from "./share-panel"
import { PortalContainerContext, useHeightMorph } from "./runtime"
import "./prism-scope.css"

const ORG = { name: "Acme Corp", domain: "acme.com" }

const INITIAL_PEOPLE: ShareMember[] = [
  {
    id: "m-1",
    name: "Clara Jensen",
    email: "clara@acme.com",
    role: "edit",
    owner: true,
    you: true,
  },
  {
    id: "m-2",
    name: "Mateo Silva",
    email: "mateo@acme.com",
    role: "edit",
  },
  {
    id: "m-3",
    name: "Hana Sato",
    email: "hana@acme.com",
    role: "comment",
    pending: true,
  },
  {
    id: "m-4",
    name: "Devon Park",
    email: "devon@studio-north.io",
    role: "view",
  },
]

const DIRECTORY: SharePerson[] = [
  {
    id: "d-1",
    name: "Noah Lindqvist",
    email: "noah@acme.com",
    team: "Design Systems",
  },
  {
    id: "d-2",
    name: "Priya Nair",
    email: "priya@acme.com",
    team: "Platform",
  },
  {
    id: "d-3",
    name: "Lucas Meyer",
    email: "lucas@acme.com",
    team: "Product",
  },
  {
    id: "d-4",
    name: "Amara Okafor",
    email: "amara@acme.com",
    team: "Engineering",
  },
  {
    id: "d-5",
    name: "Chloe Martin",
    email: "chloe@partner.co",
    team: "External Agency",
  },
]

const DOC_LINK = "https://acme.beamline.app/docs/q3-launch-roadmap"

const VARIANTS = [
  { key: "panel", label: "完整分享面板" },
  { key: "modal", label: "触发弹窗演示" },
  { key: "readonly", label: "只读视图" },
] as const

type VariantKey = (typeof VARIANTS)[number]["key"]

function ShareDialogCard({
  title,
  people,
  linkAccess,
  onLinkAccessChange,
  linkRole,
  onLinkRoleChange,
  onInvite,
  onRoleChange,
  onRemove,
  onRestore,
  canManage = true,
  onClose,
  animated = false,
}: {
  title: string
  people: ShareMember[]
  linkAccess: ShareLinkAccess
  onLinkAccessChange: (a: ShareLinkAccess) => void
  linkRole: string
  onLinkRoleChange: (r: string) => void
  onInvite: (invite: ShareInvite) => Promise<void>
  onRoleChange: (member: ShareMember, role: string) => void
  onRemove: (member: ShareMember) => void
  onRestore: (member: ShareMember) => void
  canManage?: boolean
  onClose?: () => void
  animated?: boolean
}) {
  const [step, setStep] = useState<"list" | "invite">("list")
  const trayRef = useRef<HTMLDivElement>(null)
  useHeightMorph(trayRef, step)

  return (
    <div
      className={`bsd-dialog-card bsd-m-overlay ${animated ? "bsd-dialog-animated" : ""}`}
    >
      <div ref={trayRef} className="flex min-h-0 flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <div className="grid gap-0.5 pe-6">
            <h2 className="text-[15px] leading-snug font-semibold text-(--pui-ink)">
              {title}
            </h2>
          </div>
          {onClose && (
            <BsdButton
              variant="ghost"
              size="sm"
              iconOnly
              aria-label="Close"
              onClick={onClose}
              className="-me-1.5 -mt-1.5"
            >
              <X className="size-4" />
            </BsdButton>
          )}
        </div>

        <SharePanel
          people={people}
          directory={DIRECTORY}
          organization={ORG}
          link={DOC_LINK}
          linkAccess={linkAccess}
          onLinkAccessChange={onLinkAccessChange}
          linkRole={linkRole}
          onLinkRoleChange={onLinkRoleChange}
          onInvite={onInvite}
          onRoleChange={onRoleChange}
          onRemove={onRemove}
          onRestore={onRestore}
          canManage={canManage}
          onStepChange={setStep}
          done={
            onClose ? (
              <BsdButton onClick={onClose}>Done</BsdButton>
            ) : (
              <BsdButton
                onClick={() => {
                  /* Inline preview Done button */
                }}
              >
                Done
              </BsdButton>
            )
          }
        />
      </div>
    </div>
  )
}

export default function BeamlineShareDialogDemo() {
  const [variant, setVariant] = useState<VariantKey>("panel")
  const [people, setPeople] = useState<ShareMember[]>(INITIAL_PEOPLE)
  const [linkAccess, setLinkAccess] = useState<ShareLinkAccess>("organization")
  const [linkRole, setLinkRole] = useState("comment")
  const [modalOpen, setModalOpen] = useState(false)
  const [portalEl, setPortalEl] = useState<HTMLDivElement | null>(null)

  const handleInvite = useCallback(async (invite: ShareInvite) => {
    await new Promise((r) => window.setTimeout(r, 420))
    setPeople((prev) => [
      ...prev,
      ...invite.people
        .filter(
          (p) =>
            !prev.some(
              (m) => m.email.toLowerCase() === p.email.toLowerCase()
            )
        )
        .map((p) => ({
          ...p,
          role: invite.role,
          pending: true,
        })),
    ])
  }, [])

  const handleRoleChange = useCallback(
    (member: ShareMember, nextRole: string) => {
      setPeople((prev) =>
        prev.map((m) => (m.id === member.id ? { ...m, role: nextRole } : m))
      )
    },
    []
  )

  const handleRemove = useCallback((member: ShareMember) => {
    setPeople((prev) => prev.filter((m) => m.id !== member.id))
  }, [])

  const handleRestore = useCallback((member: ShareMember) => {
    setPeople((prev) =>
      prev.some((m) => m.id === member.id) ? prev : [...prev, member]
    )
  }, [])

  return (
    <div
      ref={setPortalEl}
      className="bsd-scope relative flex w-full flex-col items-center gap-4 py-2"
    >
      <PortalContainerContext.Provider value={portalEl}>
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

        {variant === "panel" && (
          <ShareDialogCard
            title="Share “Q3 Launch Roadmap”"
            people={people}
            linkAccess={linkAccess}
            onLinkAccessChange={setLinkAccess}
            linkRole={linkRole}
            onLinkRoleChange={setLinkRole}
            onInvite={handleInvite}
            onRoleChange={handleRoleChange}
            onRemove={handleRemove}
            onRestore={handleRestore}
          />
        )}

        {variant === "modal" && (
          <div className="relative flex min-h-[520px] w-full max-w-[540px] flex-col overflow-hidden rounded-2xl border border-border/80 bg-(--pui-page) p-4">
            <div className="flex items-center justify-between gap-3 rounded-xl border border-(--pui-line) bg-(--pui-surface) px-4 py-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-(--pui-hover) text-(--pui-ink-2)">
                  <FileText className="size-4" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-(--pui-ink)">
                    Q3 Launch Roadmap
                  </p>
                  <p className="truncate text-xs text-(--pui-ink-3)">
                    {people.length} people ·{" "}
                    {linkAccess === "restricted"
                      ? "Restricted"
                      : linkAccess === "organization"
                        ? ORG.name
                        : "Public link"}
                  </p>
                </div>
              </div>
              <BsdButton
                variant="primary"
                size="sm"
                onClick={() => setModalOpen(true)}
              >
                <Share2 className="size-3.5" />
                Share
              </BsdButton>
            </div>

            <div className="mt-4 flex-1 space-y-2.5 rounded-xl border border-dashed border-(--pui-line) p-4 text-xs text-(--pui-ink-3)">
              <div className="h-3 w-1/3 rounded bg-(--pui-hover)" />
              <div className="h-2.5 w-full rounded bg-(--pui-hover)" />
              <div className="h-2.5 w-5/6 rounded bg-(--pui-hover)" />
              <div className="h-2.5 w-2/3 rounded bg-(--pui-hover)" />
              <p className="pt-3 text-center">
                Click <strong className="text-(--pui-ink)">Share</strong> above
                to open the dialog overlay inside this stage.
              </p>
            </div>

            {modalOpen && (
              <div
                className="bsd-dialog-scrim absolute inset-0 z-40 flex items-center justify-center p-4"
                onPointerDown={(e) => {
                  if (e.target === e.currentTarget) setModalOpen(false)
                }}
              >
                <ShareDialogCard
                  animated
                  title="Share “Q3 Launch Roadmap”"
                  people={people}
                  linkAccess={linkAccess}
                  onLinkAccessChange={setLinkAccess}
                  linkRole={linkRole}
                  onLinkRoleChange={setLinkRole}
                  onInvite={handleInvite}
                  onRoleChange={handleRoleChange}
                  onRemove={handleRemove}
                  onRestore={handleRestore}
                  onClose={() => setModalOpen(false)}
                />
              </div>
            )}
          </div>
        )}

        {variant === "readonly" && (
          <ShareDialogCard
            title="Share “Q3 Launch Roadmap”"
            people={people}
            linkAccess={linkAccess}
            onLinkAccessChange={setLinkAccess}
            linkRole={linkRole}
            onLinkRoleChange={setLinkRole}
            onInvite={handleInvite}
            onRoleChange={handleRoleChange}
            onRemove={handleRemove}
            onRestore={handleRestore}
            canManage={false}
          />
        )}
      </PortalContainerContext.Provider>
    </div>
  )
}
