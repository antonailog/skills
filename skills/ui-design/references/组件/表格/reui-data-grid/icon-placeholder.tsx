import type { ComponentProps } from "react";
import {
  ArrowDownIcon,
  ArrowLeftIcon,
  ArrowLeftToLineIcon,
  ArrowRightIcon,
  ArrowRightToLineIcon,
  ArrowUpIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsUpDownIcon,
  CirclePlusIcon,
  DownloadIcon,
  FunnelIcon,
  GripHorizontalIcon,
  GripVerticalIcon,
  MoreHorizontalIcon,
  PinOffIcon,
  PlusIcon,
  SearchIcon,
  Settings2Icon,
  UserPlusIcon,
  XIcon,
  type LucideIcon,
} from "lucide-react";

const LUCIDE_MAP: Record<string, LucideIcon> = {
  ArrowDownIcon,
  ArrowLeftIcon,
  ArrowLeftToLineIcon,
  ArrowRightIcon,
  ArrowRightToLineIcon,
  ArrowUpIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsUpDownIcon,
  CirclePlusIcon,
  DownloadIcon,
  FunnelIcon,
  GripHorizontalIcon,
  GripVerticalIcon,
  MoreHorizontalIcon,
  PinOffIcon,
  PlusIcon,
  SearchIcon,
  Settings2Icon,
  UserPlusIcon,
  XIcon,
};

export function IconPlaceholder({
  lucide,
  tabler: _tabler,
  hugeicons: _hugeicons,
  phosphor: _phosphor,
  remixicon: _remixicon,
  ...props
}: {
  lucide: string;
  tabler?: string;
  hugeicons?: string;
  phosphor?: string;
  remixicon?: string;
} & Omit<ComponentProps<"svg">, "ref">) {
  const Icon = LUCIDE_MAP[lucide] ?? MoreHorizontalIcon;
  return <Icon {...props} />;
}
