interface CspOptions {
  nonce: string;
  supabaseUrl?: string;
  isDev?: boolean;
}

function getSupabaseSources(supabaseUrl?: string): string[] {
  if (!supabaseUrl) return [];
  try {
    const { origin } = new URL(supabaseUrl);
    return [origin, origin.replace(/^http/, "ws")];
  } catch {
    return [];
  }
}

export function buildContentSecurityPolicy({ nonce, supabaseUrl, isDev = false }: CspOptions): string {
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    // 'unsafe-eval' é exigido apenas pelo React Refresh em desenvolvimento.
    "script-src": [
      "'self'",
      `'nonce-${nonce}'`,
      "'strict-dynamic'",
      ...(isDev ? ["'unsafe-eval'"] : []),
    ],
    // Recharts, Radix e Sonner aplicam estilos inline.
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": ["'self'", "data:", "blob:", "https://*.googleusercontent.com"],
    "font-src": ["'self'"],
    "connect-src": ["'self'", ...getSupabaseSources(supabaseUrl), ...(isDev ? ["ws:"] : [])],
    "worker-src": ["'self'"],
    "manifest-src": ["'self'"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
  };

  return Object.entries(directives)
    .map(([name, values]) => `${name} ${values.join(" ")}`)
    .join("; ");
}
