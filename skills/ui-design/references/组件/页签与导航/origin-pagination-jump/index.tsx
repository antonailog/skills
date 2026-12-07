// Source: https://coss.com/origin/pagination (comp-465 & comp-463) | License: MIT (origin-space/originui)
// Ported: wired comp-465 (ellipsis + Go to page input) and comp-463 (rows per page select + range + first/prev/next/last) to live React state without mutating URL hash; reused @/ui/input, @/ui/label, @/ui/select.
"use client";

import {
  ChevronFirstIcon,
  ChevronLastIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
} from "./pagination";
import { usePagination } from "./use-pagination";

const VARIANTS = [
  { key: "jump", label: "页码 + 跳页输入 (comp-465)" },
  { key: "rows", label: "每页条数 + 范围 (comp-463)" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

function Comp465({
  totalPages = 10,
  paginationItemsToDisplay = 5,
}: {
  totalPages?: number;
  paginationItemsToDisplay?: number;
}) {
  const id = useId();
  const [currentPage, setCurrentPage] = useState(1);
  const [inputValue, setInputValue] = useState("1");

  const { pages, showLeftEllipsis, showRightEllipsis } = usePagination({
    currentPage,
    paginationItemsToDisplay,
    totalPages,
  });

  const go = (page: number) => {
    const clamped = Math.min(totalPages, Math.max(1, page));
    setCurrentPage(clamped);
    setInputValue(String(clamped));
  };

  const commitInput = () => {
    const parsed = parseInt(inputValue.trim(), 10);
    if (!Number.isNaN(parsed)) {
      go(parsed);
    } else {
      setInputValue(String(currentPage));
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    commitInput();
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationLink
                aria-disabled={currentPage === 1 ? true : undefined}
                aria-label="Go to previous page"
                className="aria-disabled:pointer-events-none aria-disabled:opacity-50"
                href={currentPage === 1 ? undefined : `#/page/${currentPage - 1}`}
                role={currentPage === 1 ? "link" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  if (currentPage > 1) go(currentPage - 1);
                }}
              >
                <ChevronLeftIcon aria-hidden="true" size={16} />
              </PaginationLink>
            </PaginationItem>

            {showLeftEllipsis && (
              <PaginationItem>
                <PaginationEllipsis />
              </PaginationItem>
            )}

            {pages.map((page) => (
              <PaginationItem key={page}>
                <PaginationLink
                  href={`#/page/${page}`}
                  isActive={page === currentPage}
                  onClick={(e) => {
                    e.preventDefault();
                    go(page);
                  }}
                >
                  {page}
                </PaginationLink>
              </PaginationItem>
            ))}

            {showRightEllipsis && (
              <PaginationItem>
                <PaginationEllipsis />
              </PaginationItem>
            )}

            <PaginationItem>
              <PaginationLink
                aria-disabled={currentPage === totalPages ? true : undefined}
                aria-label="Go to next page"
                className="aria-disabled:pointer-events-none aria-disabled:opacity-50"
                href={
                  currentPage === totalPages
                    ? undefined
                    : `#/page/${currentPage + 1}`
                }
                role={currentPage === totalPages ? "link" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  if (currentPage < totalPages) go(currentPage + 1);
                }}
              >
                <ChevronRightIcon aria-hidden="true" size={16} />
              </PaginationLink>
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>

      <form onSubmit={onSubmit} className="flex items-center gap-3">
        <Label className="whitespace-nowrap" htmlFor={id}>
          Go to page
        </Label>
        <Input
          className="w-14 text-center tabular-nums"
          id={id}
          inputMode="numeric"
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onBlur={commitInput}
        />
      </form>
    </div>
  );
}

function Comp463({ totalItems = 100 }: { totalItems?: number }) {
  const id = useId();
  const [pageSize, setPageSize] = useState(25);
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const start = (currentPage - 1) * pageSize + 1;
  const end = Math.min(currentPage * pageSize, totalItems);

  const handleSizeChange = (val: string) => {
    const nextSize = Number(val);
    setPageSize(nextSize);
    setCurrentPage(1);
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 sm:gap-6">
      <div className="flex items-center gap-3">
        <Label htmlFor={id} className="whitespace-nowrap">
          Rows per page
        </Label>
        <Select value={String(pageSize)} onValueChange={handleSizeChange}>
          <SelectTrigger className="w-fit whitespace-nowrap" id={id}>
            <SelectValue placeholder="Select number of results" />
          </SelectTrigger>
          <SelectContent className="[&_*[role=option]>span]:start-auto [&_*[role=option]>span]:end-2 [&_*[role=option]]:ps-2 [&_*[role=option]]:pe-8">
            <SelectItem value="10">10</SelectItem>
            <SelectItem value="25">25</SelectItem>
            <SelectItem value="50">50</SelectItem>
            <SelectItem value="100">100</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex grow justify-end text-sm whitespace-nowrap text-muted-foreground tabular-nums">
        <p
          aria-live="polite"
          className="text-sm whitespace-nowrap text-muted-foreground"
        >
          <span className="text-foreground">
            {start}-{end}
          </span>{" "}
          of <span className="text-foreground">{totalItems}</span>
        </p>
      </div>

      <div>
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationLink
                aria-disabled={currentPage === 1 ? true : undefined}
                aria-label="Go to first page"
                className="aria-disabled:pointer-events-none aria-disabled:opacity-50"
                href={currentPage === 1 ? undefined : "#/page/1"}
                role={currentPage === 1 ? "link" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  if (currentPage > 1) setCurrentPage(1);
                }}
              >
                <ChevronFirstIcon aria-hidden="true" size={16} />
              </PaginationLink>
            </PaginationItem>

            <PaginationItem>
              <PaginationLink
                aria-disabled={currentPage === 1 ? true : undefined}
                aria-label="Go to previous page"
                className="aria-disabled:pointer-events-none aria-disabled:opacity-50"
                href={
                  currentPage === 1 ? undefined : `#/page/${currentPage - 1}`
                }
                role={currentPage === 1 ? "link" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  if (currentPage > 1) setCurrentPage((p) => p - 1);
                }}
              >
                <ChevronLeftIcon aria-hidden="true" size={16} />
              </PaginationLink>
            </PaginationItem>

            <PaginationItem>
              <PaginationLink
                aria-disabled={currentPage === totalPages ? true : undefined}
                aria-label="Go to next page"
                className="aria-disabled:pointer-events-none aria-disabled:opacity-50"
                href={
                  currentPage === totalPages
                    ? undefined
                    : `#/page/${currentPage + 1}`
                }
                role={currentPage === totalPages ? "link" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  if (currentPage < totalPages) setCurrentPage((p) => p + 1);
                }}
              >
                <ChevronRightIcon aria-hidden="true" size={16} />
              </PaginationLink>
            </PaginationItem>

            <PaginationItem>
              <PaginationLink
                aria-disabled={currentPage === totalPages ? true : undefined}
                aria-label="Go to last page"
                className="aria-disabled:pointer-events-none aria-disabled:opacity-50"
                href={
                  currentPage === totalPages
                    ? undefined
                    : `#/page/${totalPages}`
                }
                role={currentPage === totalPages ? "link" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  if (currentPage < totalPages) setCurrentPage(totalPages);
                }}
              >
                <ChevronLastIcon aria-hidden="true" size={16} />
              </PaginationLink>
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </div>
  );
}

export default function OriginPaginationJumpDemo() {
  const [variant, setVariant] = useState<Variant>("jump");

  return (
    <div className="mx-auto flex w-full max-w-[560px] flex-col items-center gap-6">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      <div className="w-full rounded-xl border bg-background px-5 py-6 shadow-xs">
        {variant === "jump" ? (
          <Comp465 totalPages={10} paginationItemsToDisplay={5} />
        ) : (
          <Comp463 totalItems={100} />
        )}
      </div>
    </div>
  );
}
