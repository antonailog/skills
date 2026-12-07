// Source: https://uipkge.dev/blocks/content-calendar-matrix | License: MIT (uday-a/uipkge-registry)
// Ported into 560px mini-app frame; mapped info/warning/success/chart-1 semantic tokens to Tailwind colors; wired local CRUD, month switching, pagination, and in-frame create modal.

import * as React from "react";
import {
  Calendar,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  Clock,
  FileText,
  Layers,
  Mail,
  MoreHorizontal,
  Pencil,
  PenLine,
  Plus,
  RotateCcw,
  Search,
  Share2,
  Trash2,
  UserCheck,
  Video,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/ui/avatar";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/ui/dropdown-menu";
import { Input } from "@/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";
import {
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui";

export type ContentChannel = "all" | "blog" | "newsletter" | "youtube" | "social";
export type ContentStatus = "published" | "scheduled" | "in_review" | "draft";

export interface ContentItem {
  id: string;
  title: string;
  channel: "blog" | "newsletter" | "youtube" | "social";
  channelLabel: string;
  publishDate: string;
  publishTime: string;
  month: string;
  author: {
    name: string;
    role: string;
    avatar: string;
  };
  status: ContentStatus;
  statusLabel: string;
  keywords: string[];
  format: string;
}

const MONTH_META: Record<string, { label: string; short: string }> = {
  "2026-08": { label: "August 2026", short: "Aug" },
  "2026-09": { label: "September 2026", short: "Sep" },
  "2026-10": { label: "October 2026", short: "Oct" },
  "2026-11": { label: "November 2026", short: "Nov" },
};

const channelConfig: Record<
  "blog" | "newsletter" | "youtube" | "social",
  { label: string; badgeClass: string; icon: React.ComponentType<{ className?: string }> }
> = {
  blog: {
    label: "Blog",
    badgeClass:
      "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20",
    icon: FileText,
  },
  newsletter: {
    label: "Newsletter",
    badgeClass:
      "bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20",
    icon: Mail,
  },
  youtube: {
    label: "YouTube",
    badgeClass: "bg-destructive/10 text-destructive border-destructive/20",
    icon: Video,
  },
  social: {
    label: "Social",
    badgeClass:
      "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20",
    icon: Share2,
  },
};

const statusConfig: Record<
  ContentStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  published: {
    label: "Published",
    badgeClass:
      "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
    dotClass: "bg-emerald-500",
  },
  scheduled: {
    label: "Scheduled",
    badgeClass:
      "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20",
    dotClass: "bg-sky-500",
  },
  in_review: {
    label: "In Review",
    badgeClass:
      "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    dotClass: "bg-amber-500",
  },
  draft: {
    label: "Draft",
    badgeClass: "bg-muted text-muted-foreground border-border",
    dotClass: "bg-muted-foreground",
  },
};

const STATUS_CYCLE: ContentStatus[] = [
  "draft",
  "in_review",
  "scheduled",
  "published",
];

const INITIAL_ITEMS: ContentItem[] = [
  {
    id: "cnt-01",
    title: "Deep Dive: Headless Reka UI Primitives in Vue 3.5",
    channel: "blog",
    channelLabel: "Blog",
    publishDate: "Sep 04",
    publishTime: "10:00 AM EST",
    month: "2026-09",
    author: {
      name: "Sarah Chen",
      role: "Lead Developer Advocate",
      avatar: "SC",
    },
    status: "published",
    statusLabel: "Published",
    keywords: ["#vue3", "#reka-ui", "#frontend"],
    format: "Technical Guide",
  },
  {
    id: "cnt-02",
    title: "Building Zero-Runtime Design Systems with Tailwind CSS v4",
    channel: "youtube",
    channelLabel: "YouTube",
    publishDate: "Sep 08",
    publishTime: "02:00 PM EST",
    month: "2026-09",
    author: {
      name: "Marcus Vance",
      role: "Senior UI Engineer",
      avatar: "MV",
    },
    status: "scheduled",
    statusLabel: "Scheduled",
    keywords: ["#tailwindcss", "#design-systems", "#webdev"],
    format: "Video Tutorial",
  },
  {
    id: "cnt-03",
    title: "Frontend Weekly #142: Subgrid Mastery & CSS Anchor Positioning",
    channel: "newsletter",
    channelLabel: "Newsletter",
    publishDate: "Sep 12",
    publishTime: "09:00 AM EST",
    month: "2026-09",
    author: {
      name: "Elena Rostova",
      role: "Technical Editor",
      avatar: "ER",
    },
    status: "scheduled",
    statusLabel: "Scheduled",
    keywords: ["#css", "#newsletter", "#subgrid"],
    format: "Email Dispatch",
  },
  {
    id: "cnt-04",
    title: "Accessible Command Palettes & Keyboard Shortcuts Architecture",
    channel: "blog",
    channelLabel: "Blog",
    publishDate: "Sep 16",
    publishTime: "11:30 AM EST",
    month: "2026-09",
    author: {
      name: "David Kim",
      role: "Accessibility Specialist",
      avatar: "DK",
    },
    status: "in_review",
    statusLabel: "In Review",
    keywords: ["#a11y", "#cmdk", "#keyboard-nav"],
    format: "Deep Dive",
  },
  {
    id: "cnt-05",
    title: "Product Drop: 12 New Enterprise Blocks for Nuxt 4 & React",
    channel: "social",
    channelLabel: "Social",
    publishDate: "Sep 21",
    publishTime: "04:00 PM EST",
    month: "2026-09",
    author: {
      name: "Aisha Patel",
      role: "Product Marketing Lead",
      avatar: "AP",
    },
    status: "in_review",
    statusLabel: "In Review",
    keywords: ["#changelog", "#uipkge", "#react", "#vue"],
    format: "Social Campaign",
  },
  {
    id: "cnt-06",
    title: "Micro-Interactions & Spring Physics in Modern Web Applications",
    channel: "youtube",
    channelLabel: "YouTube",
    publishDate: "Sep 26",
    publishTime: "01:15 PM EST",
    month: "2026-09",
    author: {
      name: "Lucas Meyer",
      role: "Motion Designer",
      avatar: "LM",
    },
    status: "draft",
    statusLabel: "Draft",
    keywords: ["#animation", "#spring-physics", "#ui-motion"],
    format: "Interactive Workshop",
  },
];

const channelFilters: Array<{
  value: ContentChannel;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { value: "all", label: "All Channels", icon: Layers },
  { value: "blog", label: "Blog", icon: FileText },
  { value: "newsletter", label: "Newsletter", icon: Mail },
  { value: "youtube", label: "YouTube", icon: Video },
  { value: "social", label: "Social", icon: Share2 },
];

export function ContentCalendarMatrix({
  title = "Editorial Content Calendar",
  subtitle = "Schedule, organize, and track cross-channel editorial pipelines and publishing milestones.",
  className,
}: {
  title?: string;
  subtitle?: string;
  className?: string;
}) {
  const [items, setItems] = React.useState<ContentItem[]>(INITIAL_ITEMS);
  const [selectedMonth, setSelectedMonth] = React.useState("2026-09");
  const [selectedChannel, setSelectedChannel] =
    React.useState<ContentChannel>("all");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [createOpen, setCreateOpen] = React.useState(false);
  const [newTitle, setNewTitle] = React.useState("");
  const [newChannel, setNewChannel] =
    React.useState<ContentItem["channel"]>("blog");
  const [newDateDay, setNewDateDay] = React.useState("28");
  const [newStatus, setNewStatus] = React.useState<ContentStatus>("scheduled");
  const [toastMsg, setToastMsg] = React.useState<string | null>(null);

  const monthMeta = MONTH_META[selectedMonth] ?? MONTH_META["2026-09"];

  const showNotice = React.useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  React.useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(null), 2400);
    return () => clearTimeout(t);
  }, [toastMsg]);

  const monthAdjustedItems = React.useMemo(() => {
    return items.map((item) => {
      if (selectedMonth === "2026-09") return item;
      const dayPart = item.publishDate.split(" ")[1] ?? "10";
      return {
        ...item,
        publishDate: `${monthMeta.short} ${dayPart}`,
      };
    });
  }, [items, selectedMonth, monthMeta.short]);

  const filteredItems = React.useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return monthAdjustedItems.filter((item) => {
      const matchesChannel =
        selectedChannel === "all" || item.channel === selectedChannel;
      const matchesQuery =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.author.name.toLowerCase().includes(query) ||
        item.keywords.some((k) => k.toLowerCase().includes(query));
      return matchesChannel && matchesQuery;
    });
  }, [monthAdjustedItems, selectedChannel, searchQuery]);

  // Preserve original baseline KPI numbers (24 / 8 / 12 / 4) and reflect live deltas
  const kpiStats = React.useMemo(() => {
    const baseScheduled = INITIAL_ITEMS.filter(
      (i) => i.status === "scheduled",
    ).length;
    const baseReviewOrDraft = INITIAL_ITEMS.filter(
      (i) => i.status === "in_review" || i.status === "draft",
    ).length;
    const basePublished = INITIAL_ITEMS.filter(
      (i) => i.status === "published",
    ).length;

    const curScheduled = items.filter((i) => i.status === "scheduled").length;
    const curReview = items.filter((i) => i.status === "in_review").length;
    const curDraft = items.filter((i) => i.status === "draft").length;
    const curPublished = items.filter((i) => i.status === "published").length;

    const total = Math.max(0, 24 + (items.length - INITIAL_ITEMS.length));
    const scheduled = Math.max(0, 8 + (curScheduled - baseScheduled));
    const inProgress = Math.max(
      0,
      12 + (curReview + curDraft - baseReviewOrDraft),
    );
    const published = Math.max(0, 4 + (curPublished - basePublished));

    return [
      {
        id: "planned",
        title: "Total Planned Content",
        value: String(total),
        unit: "Pieces this month",
        subtext: "+6 pieces vs previous month",
        icon: Layers,
        colorClass: "text-primary bg-primary/10",
      },
      {
        id: "scheduled",
        title: "Scheduled for Publish",
        value: String(scheduled),
        unit: "items ready",
        subtext: `Next drop: ${monthMeta.short} 08 · 02:00 PM EST`,
        icon: CalendarCheck,
        colorClass: "text-sky-600 dark:text-sky-400 bg-sky-500/10",
      },
      {
        id: "in-review",
        title: "In Review / Drafting",
        value: String(inProgress),
        unit: "in progress",
        subtext: `${5 + curReview} in editorial review · ${4 + curDraft} in drafting`,
        icon: PenLine,
        colorClass: "text-amber-600 dark:text-amber-400 bg-amber-500/10",
      },
      {
        id: "published",
        title: "Published this Month",
        value: String(published),
        unit: "live",
        subtext: "100% on-schedule publishing rate",
        icon: CheckCircle2,
        colorClass: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10",
      },
    ];
  }, [items, monthMeta.short]);

  const handleCycleStatus = (id: string) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextStatus =
          STATUS_CYCLE[
            (STATUS_CYCLE.indexOf(item.status) + 1) % STATUS_CYCLE.length
          ];
        showNotice(`Updated "${item.title.slice(0, 28)}…" → ${statusConfig[nextStatus].label}`);
        return {
          ...item,
          status: nextStatus,
          statusLabel: statusConfig[nextStatus].label,
        };
      }),
    );
  };

  const handleReschedule = (id: string) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const [m, d] = item.publishDate.split(" ");
        const nextDay = Math.min(28, (parseInt(d ?? "10", 10) || 10) + 2);
        const nextDate = `${m} ${String(nextDay).padStart(2, "0")}`;
        showNotice(`Rescheduled to ${nextDate}`);
        return { ...item, publishDate: nextDate };
      }),
    );
  };

  const handleDelete = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
    showNotice("Removed content item");
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTitle.trim();
    if (!trimmed) return;
    const dayStr = String(
      Math.max(1, Math.min(30, parseInt(newDateDay, 10) || 28)),
    ).padStart(2, "0");
    const created: ContentItem = {
      id: `cnt-${Date.now()}`,
      title: trimmed,
      channel: newChannel,
      channelLabel: channelConfig[newChannel].label,
      publishDate: `${monthMeta.short} ${dayStr}`,
      publishTime: "10:00 AM EST",
      month: selectedMonth,
      author: {
        name: "Maya Lin",
        role: "Managing Editor",
        avatar: "ML",
      },
      status: newStatus,
      statusLabel: statusConfig[newStatus].label,
      keywords: [`#${newChannel}`, "#editorial"],
      format:
        newChannel === "youtube"
          ? "Video Tutorial"
          : newChannel === "newsletter"
            ? "Email Dispatch"
            : newChannel === "social"
              ? "Social Campaign"
              : "Technical Guide",
    };
    setItems((prev) => [created, ...prev]);
    setNewTitle("");
    setCreateOpen(false);
    showNotice(`Scheduled "${trimmed.slice(0, 28)}"`);
  };

  const monthKeys = Object.keys(MONTH_META);
  const currentMonthIdx = monthKeys.indexOf(selectedMonth);

  return (
    <div
      data-slot="content-calendar-matrix"
      className={cn("w-full space-y-5", className)}
    >
      {/* Header Section */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
              {title}
            </h2>
            <Badge variant="outline" className="hidden sm:inline-flex">
              Editorial Desk
            </Badge>
          </div>
          <p className="text-muted-foreground mt-1 text-sm">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {items.length !== INITIAL_ITEMS.length && (
            <Button
              variant="ghost"
              size="sm"
              className="gap-1.5 text-xs"
              onClick={() => {
                setItems(INITIAL_ITEMS);
                showNotice("Restored sample editorial items");
              }}
            >
              <RotateCcw className="size-3.5" />
              Reset
            </Button>
          )}

          {/* Month Selector */}
          <Select value={selectedMonth} onValueChange={setSelectedMonth}>
            <SelectTrigger className="w-[196px] shadow-xs">
              <CalendarDays className="text-muted-foreground size-4 shrink-0" />
              <SelectValue placeholder="Select month" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="2026-08">August 2026</SelectItem>
              <SelectItem value="2026-09">September 2026</SelectItem>
              <SelectItem value="2026-10">October 2026</SelectItem>
              <SelectItem value="2026-11">November 2026</SelectItem>
            </SelectContent>
          </Select>

          {/* New Content Item Primary Button */}
          <Button
            className="gap-2 shadow-xs"
            onClick={() => setCreateOpen(true)}
          >
            <Plus className="size-4" />
            New Content Item
          </Button>
        </div>
      </div>

      {/* 4 Editorial Pacing KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpiStats.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.id} className="gap-0 shadow-xs">
              <CardContent className="space-y-3 p-4 sm:p-5">
                <div className="flex items-center justify-between">
                  <p className="text-muted-foreground text-sm font-medium">
                    {kpi.title}
                  </p>
                  <div
                    className={cn(
                      "flex size-8 items-center justify-center rounded-md",
                      kpi.colorClass,
                    )}
                  >
                    <Icon className="size-4" />
                  </div>
                </div>

                <div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-2xl font-bold tracking-tight tabular-nums">
                      {kpi.value}
                    </span>
                    <span className="text-muted-foreground text-xs font-medium">
                      {kpi.unit}
                    </span>
                  </div>
                  <p className="text-muted-foreground mt-1 text-xs">
                    {kpi.subtext}
                  </p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Pipeline & Matrix Controls Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Channel Filters */}
        <div className="flex flex-wrap items-center gap-1.5">
          {channelFilters.map((filter) => {
            const Icon = filter.icon;
            return (
              <Button
                key={filter.value}
                variant={selectedChannel === filter.value ? "default" : "outline"}
                size="sm"
                className="h-8 gap-1.5 text-xs shadow-xs"
                onClick={() => setSelectedChannel(filter.value)}
              >
                <Icon className="size-3.5" />
                <span>{filter.label}</span>
              </Button>
            );
          })}
        </div>

        {/* Keyword / Title Search Input */}
        <div className="relative w-full sm:w-64">
          <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            type="text"
            placeholder="Filter by keyword or title..."
            className="h-8 pl-8 text-xs shadow-xs"
          />
        </div>
      </div>

      {/* Content Publishing Pipeline Table */}
      <div className="bg-card overflow-x-auto rounded-lg border shadow-xs">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[180px] pl-4">
                Publish Date &amp; Time
              </TableHead>
              <TableHead className="min-w-[280px]">Content Title</TableHead>
              <TableHead className="w-[120px]">Channel</TableHead>
              <TableHead className="min-w-[180px]">Author</TableHead>
              <TableHead className="w-[130px]">Status</TableHead>
              <TableHead className="min-w-[200px]">SEO / Keywords</TableHead>
              <TableHead className="w-12 pr-4 text-right">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredItems.map((item) => {
              const ChannelIcon = channelConfig[item.channel].icon;
              return (
                <TableRow
                  key={item.id}
                  className="hover:bg-muted/50 transition-colors"
                >
                  {/* Publish Date & Time */}
                  <TableCell className="pl-4 align-middle">
                    <div className="flex items-center gap-1.5">
                      <Clock className="text-muted-foreground size-3.5 shrink-0" />
                      <span className="text-xs font-medium tabular-nums">
                        {item.publishDate} · {item.publishTime}
                      </span>
                    </div>
                  </TableCell>

                  {/* Content Title */}
                  <TableCell className="align-middle whitespace-normal">
                    <div className="space-y-0.5">
                      <p className="text-foreground text-sm leading-snug font-semibold">
                        {item.title}
                      </p>
                      <p className="text-muted-foreground text-xs font-normal">
                        {item.format}
                      </p>
                    </div>
                  </TableCell>

                  {/* Channel Badge */}
                  <TableCell className="align-middle">
                    <Badge
                      variant="outline"
                      className={cn(
                        "gap-1 text-xs font-medium",
                        channelConfig[item.channel].badgeClass,
                      )}
                    >
                      <ChannelIcon className="size-3" />
                      {channelConfig[item.channel].label}
                    </Badge>
                  </TableCell>

                  {/* Author (Avatar + Name) */}
                  <TableCell className="align-middle">
                    <div className="flex items-center gap-2.5">
                      <Avatar className="size-7">
                        <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                          {item.author.avatar}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="text-foreground truncate text-xs font-medium">
                          {item.author.name}
                        </p>
                        <p className="text-muted-foreground truncate text-xs">
                          {item.author.role}
                        </p>
                      </div>
                    </div>
                  </TableCell>

                  {/* Status Badge (clickable to cycle) */}
                  <TableCell className="align-middle">
                    <button
                      type="button"
                      onClick={() => handleCycleStatus(item.id)}
                      title="Click to cycle status"
                      className="cursor-pointer"
                    >
                      <Badge
                        variant="outline"
                        className={cn(
                          "gap-1.5 text-xs font-medium transition-opacity hover:opacity-80",
                          statusConfig[item.status].badgeClass,
                        )}
                      >
                        <span
                          className={cn(
                            "size-1.5 rounded-full",
                            statusConfig[item.status].dotClass,
                          )}
                        />
                        {statusConfig[item.status].label}
                      </Badge>
                    </button>
                  </TableCell>

                  {/* SEO / Target Keywords */}
                  <TableCell className="align-middle">
                    <div className="flex flex-wrap gap-1">
                      {item.keywords.map((keyword) => (
                        <span
                          key={keyword}
                          className="bg-muted/60 border-border/50 text-muted-foreground inline-flex items-center rounded-md border px-1.5 py-0.5 font-mono text-xs"
                        >
                          {keyword}
                        </span>
                      ))}
                    </div>
                  </TableCell>

                  {/* Actions Dropdown */}
                  <TableCell className="pr-4 text-right align-middle">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="text-muted-foreground size-8"
                        >
                          <MoreHorizontal className="size-4" />
                          <span className="sr-only">
                            Open actions for {item.title}
                          </span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-48">
                        <DropdownMenuLabel className="text-xs">
                          Manage Content
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className="gap-2 text-xs"
                          onClick={() => handleCycleStatus(item.id)}
                        >
                          <Pencil className="size-3.5" />
                          <span>Advance status</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="gap-2 text-xs"
                          onClick={() => handleReschedule(item.id)}
                        >
                          <Calendar className="size-3.5" />
                          <span>Reschedule (+2d)</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="gap-2 text-xs"
                          onClick={() =>
                            showNotice(`Assigned reviewer to ${item.author.name}`)
                          }
                        >
                          <UserCheck className="size-3.5" />
                          <span>Assign reviewer</span>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className="text-destructive focus:text-destructive gap-2 text-xs"
                          onClick={() => handleDelete(item.id)}
                        >
                          <Trash2 className="size-3.5" />
                          <span>Delete item</span>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              );
            })}

            {filteredItems.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="text-muted-foreground h-28 text-center text-sm"
                >
                  No content items found matching the selected channel filter or
                  search query.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Publishing Matrix Footer */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-muted-foreground text-xs">
          Showing{" "}
          <span className="text-foreground font-semibold tabular-nums">
            {filteredItems.length}
          </span>{" "}
          of{" "}
          <span className="text-foreground font-semibold tabular-nums">
            {items.length}
          </span>{" "}
          scheduled content pieces for{" "}
          <span className="text-foreground font-medium">{monthMeta.label}</span>
        </p>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="h-8 text-xs shadow-xs"
            disabled={currentMonthIdx <= 0}
            onClick={() => {
              if (currentMonthIdx > 0) {
                setSelectedMonth(monthKeys[currentMonthIdx - 1]);
              }
            }}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-8 text-xs shadow-xs"
            disabled={currentMonthIdx >= monthKeys.length - 1}
            onClick={() => {
              if (currentMonthIdx < monthKeys.length - 1) {
                setSelectedMonth(monthKeys[currentMonthIdx + 1]);
              }
            }}
          >
            Next
          </Button>
        </div>
      </div>

      {/* Subtle in-frame toast notice */}
      {toastMsg && (
        <div className="bg-foreground text-background pointer-events-none absolute right-5 bottom-5 z-30 rounded-md px-3 py-1.5 text-xs font-medium shadow-md">
          {toastMsg}
        </div>
      )}

      {/* In-frame create modal (non-Radix Dialog so it stays scoped inside the mini-app box) */}
      {createOpen && (
        <div
          className="absolute inset-0 z-40 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[1px]"
          onClick={() => setCreateOpen(false)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleCreate}
            className="bg-background w-full max-w-md space-y-4 rounded-xl border p-5 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold">New Content Item</h3>
                <p className="text-muted-foreground text-xs">
                  Add a scheduled piece to {monthMeta.label}.
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => setCreateOpen(false)}
              >
                <X className="size-4" />
              </Button>
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-medium">Title</label>
                <Input
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Shipping Multi-Agent Workflows in React"
                  required
                />
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div className="space-y-1">
                  <label className="text-xs font-medium">Channel</label>
                  <select
                    value={newChannel}
                    onChange={(e) =>
                      setNewChannel(e.target.value as ContentItem["channel"])
                    }
                    className="border-input bg-background h-9 w-full rounded-md border px-2 text-xs"
                  >
                    <option value="blog">Blog</option>
                    <option value="newsletter">Newsletter</option>
                    <option value="youtube">YouTube</option>
                    <option value="social">Social</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium">Status</label>
                  <select
                    value={newStatus}
                    onChange={(e) =>
                      setNewStatus(e.target.value as ContentStatus)
                    }
                    className="border-input bg-background h-9 w-full rounded-md border px-2 text-xs"
                  >
                    <option value="scheduled">Scheduled</option>
                    <option value="in_review">In Review</option>
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium">
                    Day ({monthMeta.short})
                  </label>
                  <Input
                    type="number"
                    min={1}
                    max={30}
                    value={newDateDay}
                    onChange={(e) => setNewDateDay(e.target.value)}
                    className="h-9 text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setCreateOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm">
                Add to Pipeline
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default function Demo() {
  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
      <div className="h-full overflow-y-auto p-5 sm:p-6">
        <ContentCalendarMatrix />
      </div>
    </div>
  );
}
