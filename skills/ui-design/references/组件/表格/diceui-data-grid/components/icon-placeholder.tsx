import type { ComponentProps } from "react";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  Check,
  ChevronDown,
  ChevronDownIcon,
  ChevronUp,
  ChevronUpIcon,
  CopyIcon,
  EraserIcon,
  EyeOffIcon,
  MoreHorizontalIcon,
  PinIcon,
  PinOffIcon,
  Plus,
  ScissorsIcon,
  Trash2Icon,
  Upload,
  X,
  XIcon,
  type LucideIcon,
} from "lucide-react";

const LUCIDE_MAP: Record<string, LucideIcon> = {
  ArrowLeftIcon,
  ArrowRightIcon,
  Check,
  ChevronDown,
  ChevronDownIcon,
  ChevronUp,
  ChevronUpIcon,
  CopyIcon,
  EraserIcon,
  EyeOffIcon,
  PinIcon,
  PinOffIcon,
  Plus,
  ScissorsIcon,
  Trash2Icon,
  Upload,
  X,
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
