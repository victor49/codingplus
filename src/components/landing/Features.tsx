import { motion } from "framer-motion";
import { ShieldCheck, BarChart3, FileText, Sparkles, History, Users } from "lucide-react";

const FEATURES = [
  { icon: ShieldCheck, title: "Diagnóstico de cumplimiento", desc: "Evalúa tu nivel frente a la Ley 1581 con cuestionarios estructurados." },
  { icon: BarChart3, title: "Resultados claros", desc: "Visualiza brechas y prioridades con métricas accionables." },
  { icon: Sparkles, title: "Apoyo de IA", desc: "Recomendaciones personalizadas según tu sector y tamaño." },
  { icon: FileText, title: "Planes de mejora", desc: "Genera planes ejecutables descargables en PDF." },
  { icon: History, title: "Histórico de evaluaciones", desc: "Compara diagnósticos a lo largo del tiempo." },
  { icon: Users, title: "Multiempresa", desc: "Gestiona múltiples empresas y usuarios bajo una sola cuenta." },
];

export function Features() {
  return (
    <section className="border-b bg-muted/20 py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Todo lo que necesitas para cumplir</h2>
          <p className="mt-4 text-muted-foreground">Una plataforma diseñada para responsables de protección de datos.</p>
        </div>
        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              className="rounded-xl border bg-background p-6"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-medium">{f.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
