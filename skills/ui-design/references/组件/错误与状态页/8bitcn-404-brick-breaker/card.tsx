import { type VariantProps, cva } from "class-variance-authority";
import { cn } from "@/lib/utils";
import {
  Card as ShadcnCard,
  CardAction as ShadcnCardAction,
  CardContent as ShadcnCardContent,
  CardDescription as ShadcnCardDescription,
  CardFooter as ShadcnCardFooter,
  CardHeader as ShadcnCardHeader,
  CardTitle as ShadcnCardTitle,
} from "./shadcn-card";
import "./retro.css";

export const cardVariants = cva("", {
  variants: {
    font: {
      normal: "",
      retro: "bitcn-404-retro",
    },
  },
  defaultVariants: {
    font: "retro",
  },
});

export interface BitCardProps
  extends React.ComponentProps<"div">,
    VariantProps<typeof cardVariants> {
  asChild?: boolean;
}

function Card({ className, font, ...props }: BitCardProps) {
  return (
    <div
      className={cn(
        "relative border-y-6 border-foreground bg-card p-0! text-card-foreground dark:border-ring",
        className,
      )}
    >
      <ShadcnCard
        {...props}
        className={cn(
          "flex h-full w-full! flex-col gap-0 rounded-none border-0 bg-card py-0 text-card-foreground shadow-none",
          font !== "normal" && "bitcn-404-retro",
          className,
        )}
      />

      <div
        className={cn(
          "pointer-events-none absolute inset-0 -mx-1.5 border-x-6 border-inherit",
        )}
        aria-hidden="true"
      />
    </div>
  );
}

function CardHeader({ className, font, ...props }: BitCardProps) {
  return (
    <ShadcnCardHeader
      className={cn(font !== "normal" && "bitcn-404-retro", className)}
      {...props}
    />
  );
}

function CardTitle({ className, font, ...props }: BitCardProps) {
  return (
    <ShadcnCardTitle
      className={cn(font !== "normal" && "bitcn-404-retro", className)}
      {...props}
    />
  );
}

function CardDescription({ className, font, ...props }: BitCardProps) {
  return (
    <ShadcnCardDescription
      className={cn(font !== "normal" && "bitcn-404-retro", className)}
      {...props}
    />
  );
}

function CardAction({ className, font, ...props }: BitCardProps) {
  return (
    <ShadcnCardAction
      className={cn(font !== "normal" && "bitcn-404-retro", className)}
      {...props}
    />
  );
}

function CardContent({ className, font, ...props }: BitCardProps) {
  return (
    <ShadcnCardContent
      className={cn("flex-1", font !== "normal" && "bitcn-404-retro", className)}
      {...props}
    />
  );
}

function CardFooter({ className, font, ...props }: BitCardProps) {
  return (
    <ShadcnCardFooter
      data-slot="card-footer"
      className={cn(font !== "normal" && "bitcn-404-retro", className)}
      {...props}
    />
  );
}

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
};
