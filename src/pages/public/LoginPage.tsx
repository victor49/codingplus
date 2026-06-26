import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useState } from "react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authService } from "@/services/auth.service";
import { loginSchema, type LoginInput } from "@/schemas/auth.schema";
import { ROUTES } from "@/constants/routes";
import { isSupabaseConfigured } from "@/lib/supabase";

export default function LoginPage() {
  const navigate = useNavigate();
  const [loadingGoogle, setLoadingGoogle] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  async function onSubmit(values: LoginInput) {
    try {
      await authService.login(values.email, values.password);
      toast.success("Bienvenido");
      navigate(ROUTES.dashboard, { replace: true });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "No se pudo iniciar sesión");
    }
  }

  async function handleGoogle() {
    setLoadingGoogle(true);
    try {
      await authService.loginWithGoogle();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error con Google");
      setLoadingGoogle(false);
    }
  }

  return (
    <AuthLayout
      title="Iniciar sesión"
      subtitle="Accede a tu cuenta para continuar"
      footer={
        <>
          ¿No tienes cuenta? <Link to={ROUTES.signup} className="font-medium text-foreground hover:underline">Crear cuenta</Link>
        </>
      }
    >
      {!isSupabaseConfigured && (
        <div className="mb-4 rounded-md border border-dashed bg-muted/50 p-3 text-xs text-muted-foreground">
          Backend no configurado. Conecta Supabase para habilitar el inicio de sesión.
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="email">Correo</Label>
          <Input id="email" type="email" autoComplete="email" {...register("email")} />
          {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Contraseña</Label>
            <Link to={ROUTES.forgotPassword} className="text-xs text-muted-foreground hover:underline">
              ¿Olvidaste tu contraseña?
            </Link>
          </div>
          <Input id="password" type="password" autoComplete="current-password" {...register("password")} />
          {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
        </div>
        <Button type="submit" className="w-full" disabled={isSubmitting || !isSupabaseConfigured}>
          {isSubmitting ? "Ingresando..." : "Iniciar sesión"}
        </Button>
      </form>

      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center"><span className="w-full border-t" /></div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-background px-2 text-muted-foreground">o</span>
        </div>
      </div>

      <Button variant="outline" className="w-full" onClick={handleGoogle} disabled={loadingGoogle || !isSupabaseConfigured}>
        Continuar con Google
      </Button>
    </AuthLayout>
  );
}
