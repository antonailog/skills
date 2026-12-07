import * as React from "react";
import { ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export function PolicyCard({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="uipkge-policy-card"
      className={cn("bg-card text-card-foreground rounded-xl border shadow-xs", className)}
      {...props}
    />
  );
}

export function PolicyCardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="uipkge-policy-card-header"
      className={cn("flex flex-col gap-1.5", className)}
      {...props}
    />
  );
}

export function PolicyCardTitle({ className, ...props }: React.ComponentProps<"h3">) {
  return (
    <h3
      data-slot="uipkge-policy-card-title"
      className={cn("leading-none font-semibold tracking-tight", className)}
      {...props}
    />
  );
}

export function PolicyCardDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="uipkge-policy-card-description"
      className={cn("text-muted-foreground text-sm", className)}
      {...props}
    />
  );
}

export function PolicyCardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="uipkge-policy-card-content"
      className={cn(className)}
      {...props}
    />
  );
}

export const tableOfContents = [
  { id: "introduction", label: "1. Introduction & Scope" },
  { id: "information-collected", label: "2. Information We Collect" },
  { id: "data-usage", label: "3. How We Use Your Data" },
  { id: "third-parties", label: "4. Data Sharing & Third Parties" },
  { id: "your-rights", label: "5. Your Rights & Choices" },
  { id: "contact-dpo", label: "6. Contact & Data Protection Officer" },
] as const;

export interface PolicyTableOfContentsProps {
  activeSection: string;
  onSelectSection: (id: string) => void;
}

export function PolicyTableOfContents({
  activeSection,
  onSelectSection,
}: PolicyTableOfContentsProps) {
  return (
    <aside className="space-y-6 lg:sticky lg:top-8 lg:col-span-4 lg:self-start xl:col-span-3">
      <div className="border-border bg-card rounded-lg border p-4 shadow-xs">
        <p className="text-muted-foreground px-2 pb-2 text-xs font-semibold tracking-wider uppercase">
          Table of Contents
        </p>
        <nav aria-label="Table of contents">
          <ul className="space-y-1">
            {tableOfContents.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onSelectSection(item.id)}
                  className={cn(
                    "focus-visible:ring-ring w-full cursor-pointer rounded-md px-2.5 py-1.5 text-left text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none",
                    activeSection === item.id
                      ? "bg-primary/10 text-primary font-semibold"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                  )}
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <PolicyCard className="bg-muted/30 border-border">
        <PolicyCardHeader className="p-4 pb-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="text-primary size-4" aria-hidden="true" />
            <PolicyCardTitle className="text-xs font-semibold">Privacy Questions?</PolicyCardTitle>
          </div>
        </PolicyCardHeader>
        <PolicyCardContent className="text-muted-foreground space-y-2 p-4 pt-0 text-xs">
          <p>Need clarification on our data handling practices or DPAs?</p>
          <a
            href="mailto:privacy@acmecorp.com"
            onClick={(e) => e.preventDefault()}
            className="text-primary flex min-h-6 items-center font-medium hover:underline"
          >
            privacy@acmecorp.com
          </a>
        </PolicyCardContent>
      </PolicyCard>
    </aside>
  );
}
