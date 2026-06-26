import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";

export function CtaSection() {
  return (
    <section className="border-b py-24">
      <div className="mx-auto max-w-3xl px-6 text-center">
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Empieza a cumplir hoy</h2>
        <p className="mt-4 text-muted-foreground">
          Crea tu cuenta gratis y realiza tu primer diagnóstico en minutos.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg">
            <Link to={ROUTES.signup}>Crear cuenta</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to={ROUTES.login}>Iniciar sesión</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
