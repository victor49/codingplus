export const ROUTES = {
  // Públicas
  landing: "/",
  login: "/login",
  signup: "/signup",
  forgotPassword: "/forgot-password",
  resetPassword: "/reset-password",

  // App
  app: "/app",
  dashboard: "/app/dashboard",

  // Admin
  adminCompanies: "/app/admin/empresas",
  adminUsers: "/app/admin/usuarios",
  adminQuestionnaires: "/app/admin/cuestionarios",
  adminDiagnostics: "/app/admin/diagnosticos",
  adminAI: "/app/admin/ia",
  adminSettings: "/app/admin/configuracion",

  // Evaluador
  evaluatorCompanies: "/app/evaluador/empresas",
  evaluatorDiagnostics: "/app/evaluador/diagnosticos",

  // Cliente
  clientDiagnostics: "/app/cliente/diagnosticos",
  clientDocuments: "/app/cliente/documentos",
  clientCompany: "/app/cliente/empresa",
} as const;

export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES];
