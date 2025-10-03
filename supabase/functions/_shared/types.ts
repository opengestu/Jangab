// Types Deno pour les Edge Functions Supabase
// Ce fichier aide VSCode à comprendre l'environnement Deno

declare global {
  namespace Deno {
    export namespace env {
      export function get(name: string): string | undefined;
    }
  }
}

// Types pour les Edge Functions (compatibles VS Code)
export interface ServeHandler {
  (request: Request): Response | Promise<Response>;
}

export interface ServeOptions {
  port?: number;
  hostname?: string;
  signal?: AbortSignal;
}

export interface SupabaseClient {
  from: (table: string) => any;
  auth: any;
  storage: any;
}
