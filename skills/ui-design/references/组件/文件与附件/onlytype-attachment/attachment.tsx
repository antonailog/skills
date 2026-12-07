"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type OnlyTypeButtonProps = React.ComponentProps<"button"> & {
  variant?: "bracket" | "quiet";
};

function textOf(node: React.ReactNode) {
  let text = "";
  let plain = true;
  React.Children.forEach(node, (c) => {
    if (typeof c === "string" || typeof c === "number") text += c;
    else if (c != null && typeof c !== "boolean") plain = false;
  });
  return plain ? text : null;
}

function OnlyTypeButton({
  className,
  variant = "bracket",
  children,
  ...props
}: OnlyTypeButtonProps) {
  return (
    <button
      type="button"
      data-slot="button"
      data-variant={variant}
      className={cn("onlytype-attachment-btn", className)}
      {...props}
    >
      <span
        className="onlytype-attachment-btn-label"
        data-text={textOf(children) ?? undefined}
      >
        <span>{children}</span>
      </span>
    </button>
  );
}

type AttachmentListProps = React.ComponentProps<"ul"> & {
  /**
   * reverse: the extension is reversed out of an ink block that prints across it as the file arrives.
   * enclosure: the files written as a letter's enclosure line, "Encl. (2)", run on in one sentence.
   */
  variant?: "default" | "reverse" | "enclosure";
  /** The word before the enclosure count. */
  enclosureLabel?: string;
};

/** The list the files sit in. */
function AttachmentList({
  variant = "default",
  enclosureLabel = "Encl.",
  className,
  children,
  ...props
}: AttachmentListProps) {
  return (
    <ul
      data-slot="attachment-list"
      data-variant={variant === "default" ? undefined : variant}
      data-count={variant === "enclosure" ? React.Children.count(children) : undefined}
      data-enclosure-label={variant === "enclosure" ? enclosureLabel : undefined}
      aria-label={variant === "enclosure" ? "Enclosures" : undefined}
      className={cn("onlytype-attachment-list", className)}
      {...props}
    >
      {children}
    </ul>
  );
}

type AttachmentProps = Omit<React.ComponentProps<"li">, "children"> & {
  name: string;
  /** The size, as it should read: "2.4 MB". Set in tabular figures. */
  size?: string;
  /** Says what is happening or what went wrong, in place of the size: "Checking", "The connection dropped." */
  status?: string;
  state?: "idle" | "uploading" | "processing" | "done" | "error";
  /** How far an upload has got, 0 to 1. The ring counts it in. */
  progress?: number;
  /** Shows a Remove button, labelled with the file's name. */
  onRemove?: () => void;
  /** The button's word, also followed by the file name in its accessible name. */
  removeLabel?: string;
};

/** A file: its extension is its picture, a ring counts it in and fills to a dot when it's safe. */
function Attachment({
  name,
  size,
  status,
  state = "done",
  progress,
  onRemove,
  removeLabel = "Remove",
  className,
  style,
  ...props
}: AttachmentProps) {
  const ext = name.includes(".") ? name.slice(name.lastIndexOf(".") + 1) : "";
  return (
    <li
      data-slot="attachment"
      data-state={state}
      className={cn("onlytype-attachment-item", className)}
      style={
        progress === undefined
          ? style
          : ({ "--onlytype-attachment-p": progress, ...style } as React.CSSProperties)
      }
      {...props}
    >
      <span className="onlytype-attachment-ext" data-ext={ext} aria-hidden="true">
        {ext}
      </span>
      <span className="onlytype-attachment-body">
        <span className="onlytype-attachment-name">{name}</span>{" "}
        <span className="onlytype-attachment-meta">{status ?? size}</span>
      </span>
      <svg className="onlytype-attachment-ring" viewBox="0 0 22 22" aria-hidden="true">
        <circle className="onlytype-attachment-track" cx="11" cy="11" r="9.5" />
        <circle className="onlytype-attachment-arc" cx="11" cy="11" r="9.5" pathLength="1" />
        <circle className="onlytype-attachment-fill" cx="11" cy="11" />
      </svg>
      {onRemove ? (
        <OnlyTypeButton
          variant="bracket"
          aria-label={`${removeLabel} ${name}`}
          onClick={onRemove}
        >
          {removeLabel}
        </OnlyTypeButton>
      ) : null}
    </li>
  );
}

export {
  Attachment,
  AttachmentList,
  OnlyTypeButton,
  type AttachmentProps,
  type AttachmentListProps,
};
