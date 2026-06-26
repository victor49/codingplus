/**
 * Tipos de la base de datos.
 *
 * Genera este archivo una vez conectes Supabase con:
 *   npx supabase gen types typescript --project-id <id> > src/types/database.types.ts
 *
 * Mientras tanto, dejamos un placeholder permisivo para que el proyecto compile.
 */
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: Record<string, { Row: Record<string, unknown>; Insert: Record<string, unknown>; Update: Record<string, unknown> }>;
    Views: Record<string, { Row: Record<string, unknown> }>;
    Functions: Record<string, { Args: Record<string, unknown>; Returns: unknown }>;
    Enums: Record<string, string>;
    CompositeTypes: Record<string, Record<string, unknown>>;
  };
}
