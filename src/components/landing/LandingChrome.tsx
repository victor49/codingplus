import { Link } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { APP_CONFIG } from "@/constants/app";
import { ROUTES } from "@/constants/routes";

export function LandingNav() {
  return (
    <header className="sticky top-0 z-30 border-b bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <span className="font-semibold">{APP_CONFIG.name}</span>
        </Link>
        <nav className="flex items-center gap-2">
          <Button asChild variant="ghost" size="sm">
            <Link to={ROUTES.login}>Iniciar sesión</Link>
          </Button>
          <Button asChild size="sm">
            <Link to={ROUTES.signup}>Crear cuenta</Link>
          </Button>
        </nav>
      </div>
    </header>
  );
}

export function LandingFooter() {
  return (
    <footer className="py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 text-sm text-muted-foreground sm:flex-row">
        <p>
          © {APP_CONFIG.year} {APP_CONFIG.company}. Todos los derechos reservados.
        </p>
        <p>{APP_CONFIG.supportEmail}</p>
      </div>
    </footer>
  );
}
