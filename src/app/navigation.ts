import { FilePenLine, Files, LayoutTemplate, Link2, Settings, type LucideIcon } from "lucide-react";
import type { NavId } from "../types/navigation";

export interface NavItemDef {
  id: NavId;
  label: string;
  description: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItemDef[] = [
  {
    id: "editor",
    label: "Editor",
    description: "Compose a webhook message and preview it before sending.",
    icon: FilePenLine,
  },
  {
    id: "messages",
    label: "Messages",
    description: "Saved messages and drafts stored on this device.",
    icon: Files,
  },
  {
    id: "templates",
    label: "Templates",
    description: "Reusable message starters for common announcements.",
    icon: LayoutTemplate,
  },
  {
    id: "webhooks",
    label: "Webhooks",
    description: "Manage Discord webhook destinations and labels.",
    icon: Link2,
  },
  {
    id: "settings",
    label: "Settings",
    description: "Application preferences and local storage options.",
    icon: Settings,
  },
];

export function getNavItem(id: NavId): NavItemDef {
  const item = NAV_ITEMS.find((entry) => entry.id === id);
  if (!item) {
    throw new Error(`Unknown navigation id: ${id}`);
  }
  return item;
}
