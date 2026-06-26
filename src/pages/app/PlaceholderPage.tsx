import { Construction } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { PageHeader } from "@/components/common/PageHeader";

interface PlaceholderPageProps {
  title: string;
  description?: string;
}

export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <div className="space-y-8">
      <PageHeader title={title} description={description} />
      <EmptyState
        icon={Construction}
        title="Módulo en preparación"
        description="Esta sección estará disponible una vez se completen las siguientes fases del proyecto."
      />
    </div>
  );
}
