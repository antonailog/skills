import * as React from "react"
import {
  ArrowLeftRightIcon,
  BookUserIcon,
  Building2Icon,
  CheckIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  CircleAlertIcon,
  CircleDotIcon,
  CopyIcon,
  CornerDownRightIcon,
  EllipsisVerticalIcon,
  FolderGit2Icon,
  FolderPlusIcon,
  GripVerticalIcon,
  HashIcon,
  LayersIcon,
  ListFilterIcon,
  ListFilterPlusIcon,
  PlusIcon,
  RefreshCwIcon,
  SignalIcon,
  SlidersHorizontalIcon,
  TagsIcon,
  Trash2Icon,
  TypeIcon,
  UngroupIcon,
  UserRoundCheckIcon,
  XIcon,
  type LucideProps,
} from "lucide-react"

const ICONS: Record<string, React.ComponentType<LucideProps>> = {
  ArrowLeftRightIcon,
  BookUserIcon,
  Building2Icon,
  CheckIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  CircleAlertIcon,
  CircleDotIcon,
  CopyIcon,
  CornerDownRightIcon,
  EllipsisVerticalIcon,
  FolderGit2Icon,
  FolderPlusIcon,
  GripVerticalIcon,
  HashIcon,
  LayersIcon,
  ListFilterIcon,
  ListFilterPlusIcon,
  PlusIcon,
  RefreshCwIcon,
  SignalIcon,
  SlidersHorizontalIcon,
  TagsIcon,
  Trash2Icon,
  TypeIcon,
  UngroupIcon,
  UserRoundCheckIcon,
  XIcon,
}

export interface IconPlaceholderProps extends LucideProps {
  lucide: string
  tabler?: string
  hugeicons?: string
  phosphor?: string
  remixicon?: string
}

export function IconPlaceholder({
  lucide,
  tabler: _tabler,
  hugeicons: _hugeicons,
  phosphor: _phosphor,
  remixicon: _remixicon,
  ...props
}: IconPlaceholderProps) {
  const Icon = ICONS[lucide]
  if (!Icon) return null
  return <Icon {...props} />
}
