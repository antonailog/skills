import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react"
import {
  AlertCircle,
  Building2,
  ChevronDown,
  Globe2,
  Lock,
  Mail,
} from "lucide-react"
import { Popover as RadixPopover } from "radix-ui"

import { cn } from "@/lib/utils"
import {
  BsdAvatar,
  BsdBadge,
  BsdButton,
  BsdCheckbox,
  BsdCopyButton,
  BsdDropdownMenu,
  BsdFieldChip,
  BsdFieldFrame,
  BsdListbox,
  BsdSelect,
  BsdTextarea,
  type BsdMenuItem,
  type ListOption,
} from "./primitives"
import {
  filterRanked,
  formatList,
  useControllable,
  useExpiring,
  useFlip,
  usePortalContainer,
} from "./runtime"

export interface SharePerson {
  id: string
  name: string
  email: string
  src?: string
  team?: string
}

export interface ShareMember extends SharePerson {
  role: string
  owner?: boolean
  you?: boolean
  pending?: boolean
}

export interface ShareRole {
  value: string
  label: string
  description?: string
}

export type ShareLinkAccess = "restricted" | "organization" | "anyone"

export interface ShareInvite {
  people: SharePerson[]
  role: string
  notify: boolean
  message: string
}

export const SHARE_ROLES: ShareRole[] = [
  { value: "view", label: "Can view", description: "Read and download" },
  {
    value: "comment",
    label: "Can comment",
    description: "Read and leave comments",
  },
  {
    value: "edit",
    label: "Can edit",
    description: "Change, share and delete",
  },
]

const EMAIL = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]{2,}$/
const domainOf = (email: string) => email.split("@")[1]?.toLowerCase() ?? ""

const ACCESS_ICON: Record<ShareLinkAccess, ReactNode> = {
  restricted: <Lock />,
  organization: <Building2 />,
  anyone: <Globe2 />,
}

export interface SharePanelProps {
  people: ShareMember[]
  directory?: SharePerson[]
  roles?: ShareRole[]
  defaultRole?: string
  organization?: { name: string; domain: string }
  onInvite?: (invite: ShareInvite) => void | Promise<unknown>
  onRoleChange?: (member: ShareMember, role: string) => void | Promise<unknown>
  onRemove?: (member: ShareMember) => void | Promise<unknown>
  onRestore?: (member: ShareMember) => void
  link?: string
  linkAccess?: ShareLinkAccess
  defaultLinkAccess?: ShareLinkAccess
  onLinkAccessChange?: (access: ShareLinkAccess) => void
  linkRole?: string
  defaultLinkRole?: string
  onLinkRoleChange?: (role: string) => void
  canManage?: boolean
  done?: ReactNode
  onStepChange?: (step: "list" | "invite") => void
}

export function SharePanel({
  people,
  directory = [],
  roles = SHARE_ROLES,
  defaultRole,
  organization,
  onInvite,
  onRoleChange,
  onRemove,
  onRestore,
  link,
  linkAccess: linkAccessProp,
  defaultLinkAccess = "restricted",
  onLinkAccessChange,
  linkRole: linkRoleProp,
  defaultLinkRole,
  onLinkRoleChange,
  canManage = true,
  done,
  onStepChange,
}: SharePanelProps) {
  const listed = (names: string[]) =>
    names.length <= 2
      ? formatList(names)
      : `${formatList(names.slice(0, 2))} and ${names.length - 2} more`
  const roleOf = (v: string) => roles.find((r) => r.value === v)?.label ?? v
  const firstRole =
    defaultRole ??
    (roles.length > 1 ? roles[roles.length - 2].value : roles[0]?.value) ??
    "view"

  const [invitees, setInvitees] = useState<SharePerson[]>([])
  const [query, setQuery] = useState("")
  const [inviteRole, setInviteRole] = useState(firstRole)
  const [notify, setNotify] = useState(true)
  const [message, setMessage] = useState("")
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [statusState, setStatus] = useExpiring<{
    names: string[]
    role: string
  }>(5000)
  const status = statusState
    ? `Invited ${listed(statusState.names)} · ${roleOf(statusState.role)}`
    : ""
  const [marked, setMarked] = useState(false)
  const [listOpen, setListOpen] = useState(false)

  const [roleOverride, setRoleOverride] = useState<Record<string, string>>({})
  const [rowError, setRowError] = useState<Record<string, string>>({})
  const [removed, setRemoved] = useState<{ member: ShareMember; at: number }[]>(
    []
  )
  const [seenPeople, setSeenPeople] = useState(people)
  if (seenPeople !== people) {
    setSeenPeople(people)
    setRoleOverride({})
  }

  const [access, setAccess] = useControllable(
    linkAccessProp,
    defaultLinkAccess,
    onLinkAccessChange
  )
  const [linkRole, setLinkRole] = useControllable(
    linkRoleProp,
    defaultLinkRole ?? roles[0]?.value ?? "view",
    onLinkRoleChange
  )

  const step = invitees.length ? "invite" : "list"
  useEffect(() => {
    onStepChange?.(step)
  }, [step, onStepChange])

  const input = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const chipsRef = useRef<HTMLDivElement>(null)
  const listId = useId()
  const container = usePortalContainer()
  useFlip(listRef)
  useFlip(chipsRef, { ghost: false })

  const back = () => {
    setInvitees([])
    setQuery("")
    setError(null)
    setMessage("")
    setMarked(false)
    requestAnimationFrame(() => input.current?.focus())
  }

  const taken = useMemo(
    () =>
      new Set([
        ...people.map((p) => p.email.toLowerCase()),
        ...invitees.map((p) => p.email.toLowerCase()),
      ]),
    [people, invitees]
  )

  const options = useMemo<ListOption[]>(
    () =>
      directory
        .filter((p) => !taken.has(p.email.toLowerCase()))
        .map((p) => ({
          value: p.id,
          label: p.name,
          description: [p.email, p.team].filter(Boolean).join(" · "),
          keywords: [p.email, p.team ?? ""],
          icon: <BsdAvatar name={p.name} src={p.src} size="xs" />,
        })),
    [directory, taken]
  )

  const typed = query.trim()
  const typedEmail =
    EMAIL.test(typed) && !taken.has(typed.toLowerCase()) ? typed : null
  const filtered = useMemo(
    () => filterRanked(options, typed, (o) => o),
    [options, typed]
  )
  const matches = useMemo<ListOption[]>(
    () =>
      typedEmail &&
      !filtered.some(
        (o) =>
          directory
            .find((p) => p.id === o.value)
            ?.email.toLowerCase() === typedEmail.toLowerCase()
      )
        ? [
            {
              value: `email:${typedEmail}`,
              label: typedEmail,
              description:
                organization && domainOf(typedEmail) !== organization.domain
                  ? `Invite by email · outside ${organization.name}`
                  : "Invite by email",
              icon: <Mail className="size-4" />,
            },
            ...filtered,
          ]
        : filtered,
    [typedEmail, filtered, directory, organization]
  )

  const [active, setActive] = useState(0)
  const [askedFor, setAskedFor] = useState(typed)
  if (askedFor !== typed) {
    setAskedFor(typed)
    setActive(0)
  }
  const at = Math.max(0, Math.min(active, matches.length - 1))
  const activeMatch = matches[at]
  const move = (delta: number) => {
    if (!matches.length) return
    setActive((at + delta + matches.length) % matches.length)
  }
  const showList = listOpen && !!typed && canManage

  const outside = (p: SharePerson) =>
    !!organization && domainOf(p.email) !== organization.domain

  const add = (o: ListOption | undefined) => {
    if (!o) return
    const person = o.value.startsWith("email:")
      ? { id: o.value, name: o.label, email: o.label }
      : directory.find((p) => p.id === o.value)
    if (!person) return
    setInvitees((list) => [...list, person])
    setQuery("")
    setError(null)
    setMarked(false)
    setListOpen(false)
  }

  const addTyped = () => {
    if (typedEmail) add({ value: `email:${typedEmail}`, label: typedEmail })
    else if (typed)
      setError(`“${typed}” is not an email address or anyone in your directory.`)
  }

  const onFieldKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!showList) return
      e.preventDefault()
      move(e.key === "ArrowDown" ? 1 : -1)
    } else if (
      e.key === "Enter" ||
      (e.key === "Tab" && showList && activeMatch) ||
      e.key === ","
    ) {
      if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && step === "invite") {
        e.preventDefault()
        void send()
        return
      }
      if (!typed) return
      e.preventDefault()
      if (showList && activeMatch && e.key !== ",") add(activeMatch)
      else addTyped()
    } else if (e.key === "Backspace" && !query && invitees.length) {
      e.preventDefault()
      if (marked) {
        setInvitees((list) => list.slice(0, -1))
        setMarked(false)
      } else setMarked(true)
    } else if (e.key === "Escape") {
      if (showList) {
        e.preventDefault()
        e.stopPropagation()
        setListOpen(false)
      } else if (step === "invite" && !sending) {
        e.preventDefault()
        e.stopPropagation()
        back()
      }
    } else if (marked) {
      setMarked(false)
    }
  }

  const send = async () => {
    if (!invitees.length || sending) return
    if (typed) {
      addTyped()
      return
    }
    setError(null)
    const invite: ShareInvite = {
      people: invitees,
      role: inviteRole,
      notify,
      message: notify ? message : "",
    }
    const result = onInvite?.(invite)
    if (result && typeof (result as Promise<unknown>).then === "function") {
      setSending(true)
      try {
        await result
      } catch (e) {
        setSending(false)
        setError(e instanceof Error ? e.message : String(e))
        return
      }
      setSending(false)
    }
    setStatus({ names: invitees.map((p) => p.name), role: inviteRole })
    back()
  }

  const changeRole = async (m: ShareMember, role: string) => {
    setRoleOverride((o) => ({ ...o, [m.id]: role }))
    setRowError(({ [m.id]: _, ...rest }) => rest)
    try {
      await onRoleChange?.(m, role)
    } catch (e) {
      setRoleOverride(({ [m.id]: _, ...rest }) => rest)
      setRowError((r) => ({
        ...r,
        [m.id]: e instanceof Error ? e.message : String(e),
      }))
    }
  }

  const remove = async (m: ShareMember) => {
    setRemoved((r) => [
      ...r,
      { member: m, at: people.findIndex((p) => p.id === m.id) },
    ])
    setRowError(({ [m.id]: _, ...rest }) => rest)
    try {
      await onRemove?.(m)
    } catch (e) {
      setRemoved((r) => r.filter((x) => x.member.id !== m.id))
      setRowError((r) => ({
        ...r,
        [m.id]: e instanceof Error ? e.message : String(e),
      }))
    }
  }

  useEffect(() => {
    if (!removed.length) return
    const t = window.setTimeout(() => setRemoved((r) => r.slice(1)), 6000)
    return () => window.clearTimeout(t)
  }, [removed])

  const gone = new Set(removed.map((r) => r.member.id))
  const rows: (
    | { kind: "person"; m: ShareMember }
    | { kind: "removed"; m: ShareMember }
  )[] = people
    .filter((p) => !gone.has(p.id))
    .map((m) => ({ kind: "person" as const, m }))
  for (const r of removed)
    rows.splice(Math.min(Math.max(0, r.at), rows.length), 0, {
      kind: "removed",
      m: r.member,
    })

  const roleMenu = (
    label: string,
    value: string,
    onChoose: (v: string) => void,
    extra: BsdMenuItem[] = []
  ) => (
    <BsdDropdownMenu
      label={label}
      align="end"
      trigger={
        <BsdButton
          variant="ghost"
          size="sm"
          aria-label={`${label}: ${roleOf(value)}`}
          className="bsd-role-btn"
        >
          {roleOf(value)}
          <ChevronDown
            aria-hidden
            className="!size-3.5 text-(--pui-ink-3)"
          />
        </BsdButton>
      }
      items={[
        ...roles.map(
          (r): BsdMenuItem => ({
            id: r.value,
            type: "radio",
            checked: r.value === value,
            label: r.description ? (
              <span className="grid py-1">
                <span>{r.label}</span>
                <span className="text-xs text-(--pui-ink-3)">
                  {r.description}
                </span>
              </span>
            ) : (
              r.label
            ),
            onSelect: () => onChoose(r.value),
          })
        ),
        ...extra,
      ]}
    />
  )

  const field = canManage && (
    <RadixPopover.Root
      modal={false}
      open={showList}
      onOpenChange={(o) => !o && setListOpen(false)}
    >
      <RadixPopover.Anchor asChild>
        <div data-slot="share-panel-invite" className="min-w-0">
          <BsdFieldFrame
            invalid={!!error}
            disabled={sending}
            className="bsd-invite-frame"
            trailing={
              step === "invite"
                ? roleMenu("Invite as", inviteRole, setInviteRole)
                : undefined
            }
          >
            <div ref={chipsRef} className="bsd-chips">
              {invitees.map((p, i) => (
                <BsdFieldChip
                  key={p.id}
                  flip={p.id}
                  active={marked && i === invitees.length - 1}
                  disabled={sending}
                  removeLabel={`Remove ${p.name}`}
                  onRemove={() =>
                    setInvitees((list) => list.filter((x) => x.id !== p.id))
                  }
                >
                  <span className="bsd-chip-body">
                    <BsdAvatar
                      name={p.name}
                      src={p.src}
                      size="xs"
                      className="bsd-chip-avatar"
                    />
                    {p.name}
                    {outside(p) && (
                      <span className="bsd-outside">Outside</span>
                    )}
                  </span>
                </BsdFieldChip>
              ))}
              <input
                ref={input}
                role="combobox"
                aria-label={
                  invitees.length
                    ? "Add more people"
                    : "Add people by name or email"
                }
                aria-expanded={showList}
                aria-controls={showList ? listId : undefined}
                aria-autocomplete="list"
                aria-activedescendant={
                  showList && activeMatch ? `${listId}-${at}` : undefined
                }
                aria-invalid={error ? true : undefined}
                autoComplete="off"
                spellCheck={false}
                disabled={sending}
                placeholder={
                  invitees.length ? "" : "Add people by name or email"
                }
                value={query}
                className="bsd-field-control bsd-input"
                onChange={(e) => {
                  setQuery(e.target.value.replace(/,/g, ""))
                  setListOpen(true)
                  setError(null)
                  setMarked(false)
                }}
                onPaste={(e) => {
                  const parts = e.clipboardData
                    .getData("text")
                    .split(/[\s,;]+/)
                    .filter(Boolean)
                  if (parts.length < 2) return
                  e.preventDefault()
                  const fresh = parts.filter(
                    (x) => EMAIL.test(x) && !taken.has(x.toLowerCase())
                  )
                  setInvitees((list) => [
                    ...list,
                    ...fresh.map(
                      (x) =>
                        directory.find(
                          (p) => p.email.toLowerCase() === x.toLowerCase()
                        ) ?? {
                          id: `email:${x}`,
                          name: x,
                          email: x,
                        }
                    ),
                  ])
                  const bad = parts.filter((x) => !EMAIL.test(x))
                  if (bad.length)
                    setError(
                      `Not added: ${bad.join(", ")} (not an email address).`
                    )
                }}
                onKeyDown={onFieldKey}
                onBlur={() => setListOpen(false)}
              />
            </div>
          </BsdFieldFrame>
        </div>
      </RadixPopover.Anchor>

      {showList && (
        <RadixPopover.Portal container={container ?? undefined}>
          <RadixPopover.Content
            sideOffset={6}
            align="start"
            collisionPadding={8}
            onOpenAutoFocus={(e) => e.preventDefault()}
            onCloseAutoFocus={(e) => e.preventDefault()}
            onInteractOutside={(e) => {
              if (
                e.target instanceof Node &&
                input.current
                  ?.closest("[data-slot=share-panel-invite]")
                  ?.contains(e.target)
              )
                e.preventDefault()
            }}
            className={cn(
              "bsd-overlay-surface bsd-m-overlay w-[var(--radix-popover-trigger-width)] min-w-[240px]"
            )}
          >
            <BsdListbox
              id={listId}
              label="People"
              options={matches}
              query={typed}
              active={at}
              onActive={setActive}
              onPick={add}
              emptyText={
                <>
                  No one matches “{typed}”. Type a full email to invite anyone.
                </>
              }
            />
          </RadixPopover.Content>
        </RadixPopover.Portal>
      )}
    </RadixPopover.Root>
  )

  return (
    <div data-slot="share-panel" data-step={step} className="bsd-panel-root">
      {field}
      {error && (
        <p role="alert" className="bsd-error">
          <AlertCircle aria-hidden />
          {error}
        </p>
      )}

      {step === "invite" ? (
        <div className="bsd-invite-body">
          <BsdCheckbox
            label="Notify people"
            checked={notify}
            onCheckedChange={setNotify}
            disabled={sending}
          />
          {notify && (
            <BsdTextarea
              label="Note"
              rows={3}
              placeholder="Add a note (optional)"
              value={message}
              disabled={sending}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                  e.preventDefault()
                  void send()
                }
              }}
            />
          )}
          {invitees.some(outside) && organization && (
            <p className="bsd-note">
              {listed(invitees.filter(outside).map((p) => p.name))}{" "}
              {invitees.filter(outside).length === 1 ? "is" : "are"} outside{" "}
              {organization.name}.
            </p>
          )}
          <div className="bsd-footer">
            <BsdButton
              variant="ghost"
              onClick={back}
              disabled={sending}
              className="ms-auto"
            >
              Cancel
            </BsdButton>
            <BsdButton onClick={() => void send()} loading={sending}>
              {invitees.length === 1
                ? "Send invite"
                : `Send ${invitees.length} invites`}
            </BsdButton>
          </div>
        </div>
      ) : (
        <>
          <section className="bsd-section" aria-labelledby={`${listId}-people`}>
            <div className="bsd-section-head">
              <h3 id={`${listId}-people`} className="bsd-heading">
                People with access
              </h3>
              <span role="status" className="bsd-status">
                {status}
              </span>
            </div>
            <ul ref={listRef} className="bsd-people">
              {rows.map(({ kind, m }) =>
                kind === "removed" ? (
                  <li
                    key={`removed-${m.id}`}
                    data-flip={`removed-${m.id}`}
                    className="bsd-removed"
                  >
                    <span className="min-w-0 truncate">
                      {m.name} no longer has access
                    </span>
                    {onRestore && (
                      <BsdButton
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setRemoved((r) =>
                            r.filter((x) => x.member.id !== m.id)
                          )
                          onRestore(m)
                        }}
                      >
                        Undo
                      </BsdButton>
                    )}
                  </li>
                ) : (
                  <li key={m.id} data-flip={m.id} className="bsd-person">
                    <BsdAvatar name={m.name} src={m.src} size="sm" />
                    <span className="bsd-who">
                      <span className="bsd-name">
                        <span className="truncate">{m.name}</span>
                        {m.you && (
                          <span className="shrink-0 text-(--pui-ink-3)">
                            (you)
                          </span>
                        )}
                        {m.pending && (
                          <BsdBadge className="shrink-0">Pending</BsdBadge>
                        )}
                        {outside(m) && (
                          <span className="bsd-outside">Outside</span>
                        )}
                      </span>
                      <span className="bsd-email">
                        {rowError[m.id] ? (
                          <span className="text-(--pui-red)">
                            {rowError[m.id]}
                          </span>
                        ) : (
                          m.email
                        )}
                      </span>
                    </span>
                    {m.owner ? (
                      <span className="bsd-fixed-role">Owner</span>
                    ) : canManage && !m.you ? (
                      roleMenu(
                        `Access for ${m.name}`,
                        roleOverride[m.id] ?? m.role,
                        (r) => void changeRole(m, r),
                        [
                          {
                            id: "remove",
                            label: "Remove access",
                            tone: "danger",
                            separatorBefore: true,
                            onSelect: () => void remove(m),
                          },
                        ]
                      )
                    ) : (
                      <span className="bsd-fixed-role">
                        {roleOf(roleOverride[m.id] ?? m.role)}
                      </span>
                    )}
                  </li>
                )
              )}
            </ul>
          </section>

          {link && (
            <section className="bsd-section" aria-labelledby={`${listId}-access`}>
              <h3 id={`${listId}-access`} className="bsd-heading">
                General access
              </h3>
              <div data-access={access} className="bsd-access">
                <span aria-hidden className="bsd-access-icon">
                  <span key={access} className="bsd-access-glyph">
                    {ACCESS_ICON[access]}
                  </span>
                </span>
                <div className="bsd-access-who">
                  {canManage ? (
                    <BsdSelect
                      label="Who the link opens for"
                      value={access}
                      onValueChange={(v) => setAccess(v as ShareLinkAccess)}
                      options={[
                        { value: "restricted", label: "Restricted" },
                        ...(organization
                          ? [{ value: "organization", label: organization.name }]
                          : []),
                        { value: "anyone", label: "Anyone with the link" },
                      ]}
                    />
                  ) : (
                    <span className="text-sm text-(--pui-ink)">
                      {access === "restricted"
                        ? "Restricted"
                        : access === "organization"
                          ? organization?.name
                          : "Anyone with the link"}
                    </span>
                  )}
                  <span className="bsd-access-line">
                    {access === "restricted"
                      ? "Only people with access can open the link"
                      : access === "organization"
                        ? `Anyone at ${organization?.name ?? "your organisation"} with the link`
                        : "Anyone on the internet with the link"}
                  </span>
                </div>
                {access !== "restricted" &&
                  (canManage ? (
                    roleMenu("Link access", linkRole, setLinkRole)
                  ) : (
                    <span className="bsd-fixed-role">{roleOf(linkRole)}</span>
                  ))}
              </div>
            </section>
          )}

          {(link || done) && (
            <div className="bsd-footer">
              {link && (
                <BsdCopyButton
                  value={link}
                  label="Copy link"
                  variant="secondary"
                />
              )}
              {done && <span className="ms-auto">{done}</span>}
            </div>
          )}
        </>
      )}
    </div>
  )
}
