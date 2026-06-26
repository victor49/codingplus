const STEPS = [
  { n: "01", title: "Crea tu cuenta", desc: "Registra tu empresa en menos de un minuto." },
  { n: "02", title: "Responde el diagnóstico", desc: "Completa el cuestionario guiado de cumplimiento." },
  { n: "03", title: "Revisa tus resultados", desc: "Conoce tu nivel y las brechas detectadas." },
  { n: "04", title: "Implementa mejoras", desc: "Sigue el plan generado y mide tu progreso." },
];

export function Process() {
  return (
    <section className="border-b py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Cómo funciona</h2>
          <p className="mt-4 text-muted-foreground">Un proceso simple para comenzar a cumplir hoy.</p>
        </div>
        <ol className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s) => (
            <li key={s.n} className="rounded-xl border p-6">
              <span className="text-sm font-mono text-muted-foreground">{s.n}</span>
              <h3 className="mt-3 font-medium">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
