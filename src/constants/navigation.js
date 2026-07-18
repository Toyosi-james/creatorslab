import {
  Library,
  Link2,
  Settings,
  Sparkles,
  User,
} from "lucide-react";

import { ROUTES } from "@/constants/routes";

export const NAV_ITEMS = [
  { label: "Create", href: ROUTES.create, icon: Sparkles },
  { label: "Library", href: ROUTES.library, icon: Library },
  { label: "Accounts", href: ROUTES.accounts, icon: Link2 },
  { label: "Settings", href: ROUTES.settings, icon: Settings },
];
