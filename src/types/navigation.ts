import type { LucideIcon } from "lucide-react";

export type NavId = "editor" | "messages" | "templates" | "webhooks" | "settings";

export interface NavItemDef {
  id: NavId;
  label: string;
  description: string;
  icon: LucideIcon;
}
