export interface SubmenuActionItem {
  type: "item";
  id: string;
  label: string;
  shortcut?: string;
  disabled?: boolean;
}

export interface MenuSeparator {
  type: "separator";
  id: string;
}

export type SubmenuEntry = SubmenuActionItem | MenuSeparator;

export interface MainActionItem {
  type: "item";
  id: string;
  label: string;
  shortcut?: string;
  disabled?: boolean;
  destructive?: boolean;
  isToggle?: boolean;
}

export interface MainSubmenuItem {
  type: "submenu";
  id: string;
  label: string;
  children: SubmenuEntry[];
}

export type MainMenuEntry = MainActionItem | MainSubmenuItem | MenuSeparator;

export const ARRANGE_ITEMS: SubmenuEntry[] = [
  { type: "item", id: "bring-to-front", label: "Bring to Front", shortcut: "⌘]" },
  { type: "item", id: "bring-forward", label: "Bring Forward", shortcut: "⌘⇧]" },
  { type: "separator", id: "sep-arrange-1" },
  { type: "item", id: "send-to-back", label: "Send to Back", shortcut: "⌘[" },
  { type: "item", id: "send-backward", label: "Send Backward", shortcut: "⌘⇧[" },
];

export const TRANSFORM_ITEMS: SubmenuEntry[] = [
  { type: "item", id: "rotate-cw", label: "Rotate 90° CW", shortcut: "⌘R" },
  { type: "item", id: "rotate-ccw", label: "Rotate 90° CCW", shortcut: "⇧⌘R" },
  { type: "separator", id: "sep-transform-1" },
  { type: "item", id: "flip-horizontal", label: "Flip Horizontal", shortcut: "⇧H" },
  { type: "item", id: "flip-vertical", label: "Flip Vertical", shortcut: "⇧V" },
];

export function buildMainMenuEntries(canRedo: boolean): MainMenuEntry[] {
  return [
    { type: "item", id: "undo", label: "Undo", shortcut: "⌘Z" },
    { type: "item", id: "redo", label: "Redo", shortcut: "⇧⌘Z", disabled: !canRedo },
    { type: "separator", id: "sep-1" },
    { type: "item", id: "cut", label: "Cut", shortcut: "⌘X" },
    { type: "item", id: "copy", label: "Copy", shortcut: "⌘C" },
    { type: "item", id: "paste", label: "Paste", shortcut: "⌘V" },
    { type: "item", id: "duplicate", label: "Duplicate", shortcut: "⌘D" },
    { type: "separator", id: "sep-2" },
    { type: "submenu", id: "arrange", label: "Arrange", children: ARRANGE_ITEMS },
    { type: "submenu", id: "transform", label: "Transform", children: TRANSFORM_ITEMS },
    { type: "separator", id: "sep-3" },
    { type: "item", id: "visualise-safe-cone", label: "Visualise Safe Cone", isToggle: true },
    { type: "separator", id: "sep-4" },
    { type: "item", id: "delete", label: "Delete", shortcut: "⌫", destructive: true },
  ];
}
