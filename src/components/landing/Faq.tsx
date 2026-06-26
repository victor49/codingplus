import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const FAQS = [
  { q: "¿Qué es la Ley 1581?", a: "Es la ley colombiana que regula la protección de datos personales y establece obligaciones para las organizaciones que tratan datos." },
  { q: "¿Cuánto tarda un diagnóstico?", a: "Entre 20 y 40 minutos, según el tamaño y madurez de la organización." },
  { q: "¿Puedo realizar varios diagnósticos?", a: "Sí. Cada diagnóstico se guarda como histórico para comparar avances en el tiempo." },
  { q: "¿Mis datos están seguros?", a: "Sí. Aplicamos cifrado en tránsito y reposo, y políticas estrictas de acceso por rol." },
];

export function Faq() {
  return (
    <section className="border-b bg-muted/20 py-24">
      <div className="mx-auto max-w-3xl px-6">
        <div className="text-center">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Preguntas frecuentes</h2>
        </div>
        <Accordion type="single" collapsible className="mt-12">
          {FAQS.map((f, i) => (
            <AccordionItem key={i} value={`item-${i}`}>
              <AccordionTrigger className="text-left">{f.q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
