/**
 * Tipos de la base de datos.
 *
 * Genera este archivo una vez conectes Supabase con:
 *   npx supabase gen types typescript --project-id <id> > src/types/database.types.ts
 *
 * Mientras tanto, dejamos un esquema permisivo para que supabase-js
 * acepte cualquier tabla del proyecto sin romper la compilación.
 * El dominio se sigue tipando vía `src/types/domain.ts`.
 */
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>;

export interface Database {
  public: {
    Tables: {
      [key: string]: {
        Row: Row;
        Insert: Row;
        Update: Row;
        Relationships: [];
      };
    };
    Views: {
      [key: string]: { Row: Row; Relationships: [] };
    };
    Functions: {
      [key: string]: { Args: Row; Returns: unknown };
    };
    Enums: { [key: string]: string };
    CompositeTypes: { [key: string]: Row };
  };
}
