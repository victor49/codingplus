import { LayoutDashboard, Building2, Users, ClipboardList, FileSearch, Sparkles, Settings, FileText, Briefcase } from "lucide-react";
import type { ComponentType } from "react";
import type { AppRole } from "@/types/enums";
import { ROUTES } from "./routes";

export interface NavItem {
  label: string;
  to: string;
  icon: ComponentType<{ className?: string }>;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const NAVIGATION_BY_ROLE: Record<AppRole, NavGroup[]> = {
  admin: [
    {
      label: "General",
      items: [{ label: "Dashboard", to: ROUTES.dashboard, icon: LayoutDashboard }],
    },
    {
      label: "Administración",
      items: [
        { label: "Empresas", to: ROUTES.adminCompanies, icon: Building2 },
        { label: "Usuarios", to: ROUTES.adminUsers, icon: Users },
        { label: "Cuestionarios", to: ROUTES.adminQuestionnaires, icon: ClipboardList },
        { label: "Diagnósticos", to: ROUTES.adminDiagnostics, icon: FileSearch },
      ],
    },
    {
      label: "Sistema",
      items: [
        { label: "IA", to: ROUTES.adminAI, icon: Sparkles },
        { label: "Configuración", to: ROUTES.adminSettings, icon: Settings },
      ],
    },
  ],
  evaluador: [
    {
      label: "General",
      items: [
        { label: "Dashboard", to: ROUTES.dashboard, icon: LayoutDashboard },
        { label: "Empresas", to: ROUTES.evaluatorCompanies, icon: Building2 },
        { label: "Diagnósticos", to: ROUTES.evaluatorDiagnostics, icon: FileSearch },
      ],
    },
  ],
  cliente: [
    {
      label: "General",
      items: [
        { label: "Dashboard", to: ROUTES.dashboard, icon: LayoutDashboard },
        { label: "Mis diagnósticos", to: ROUTES.clientDiagnostics, icon: FileSearch },
        { label: "Documentos", to: ROUTES.clientDocuments, icon: FileText },
        { label: "Mi empresa", to: ROUTES.clientCompany, icon: Briefcase },
      ],
    },
  ],
};
